const { Order, Trade, Wallet } = require('../models');
const { generateOrderId, generateTradeId, calculatePnL } = require('../utils/helpers');
const binanceService = require('./binanceService');

class TradingService {
  // Create new order
  async createOrder(userId, orderData) {
    const transaction = await require('../config/database').sequelize.transaction();
    
    try {
      const { type, orderType, symbol, amount, price, leverage = 1, stopLoss, takeProfit } = orderData;
      
      // Get current price for market orders
      let orderPrice = price;
      if (orderType === 'market') {
        const ticker = await binanceService.getCurrentPrice(symbol);
        orderPrice = parseFloat(ticker.price);
      }

      // Calculate margin required
      const margin = (parseFloat(amount) * orderPrice) / leverage;

      // Check wallet balance
      const wallet = await Wallet.findOne({
        where: { userId, currency: 'USDT' }
      });

      if (!wallet || wallet.getAvailableBalance() < margin) {
        throw new Error('Insufficient balance for this order');
      }

      // Create order
      const order = await Order.create({
        userId,
        orderId: generateOrderId(),
        type,
        orderType,
        symbol,
        price: orderPrice,
        amount,
        leverage,
        margin,
        stopLoss,
        takeProfit,
        status: 'open'
      }, { transaction });

      // Freeze margin amount
      await wallet.freezeBalance(margin);

      // For market orders, execute immediately
      if (orderType === 'market') {
        await this.executeOrder(order, transaction);
      }

      await transaction.commit();
      return order;
    } catch (error) {
      await transaction.rollback();
      console.error('Create order error:', error);
      throw error;
    }
  }

  // Execute order (for market orders or when limit order is triggered)
  async executeOrder(order, transaction) {
    try {
      const trade = await Trade.create({
        userId: order.userId,
        tradeId: generateTradeId(),
        orderId: order.id,
        symbol: order.symbol,
        side: order.type,
        price: order.price,
        amount: order.amount,
        total: order.price * order.amount,
        leverage: order.leverage,
        fee: (order.price * order.amount) * 0.001 // 0.1% fee
      }, { transaction });

      // Update order status
      order.filledAmount = order.amount;
      order.status = 'filled';
      order.closedAt = new Date();
      await order.save({ transaction });

      // Unfreeze and deduct margin
      const wallet = await Wallet.findOne({
        where: { userId: order.userId, currency: 'USDT' }
      });
      
      await wallet.unfreezeBalance(order.margin);
      await wallet.subtractBalance(order.margin);

      return trade;
    } catch (error) {
      console.error('Execute order error:', error);
      throw error;
    }
  }

  // Cancel order
  async cancelOrder(userId, orderId) {
    const transaction = await require('../config/database').sequelize.transaction();
    
    try {
      const order = await Order.findOne({
        where: { orderId, userId, status: 'open' }
      });

      if (!order) {
        throw new Error('Order not found or already filled/cancelled');
      }

      // Unfreeze margin
      const wallet = await Wallet.findOne({
        where: { userId, currency: 'USDT' }
      });

      await wallet.unfreezeBalance(order.margin);

      // Update order status
      order.status = 'cancelled';
      order.closedAt = new Date();
      await order.save({ transaction });

      await transaction.commit();
      return order;
    } catch (error) {
      await transaction.rollback();
      console.error('Cancel order error:', error);
      throw error;
    }
  }

  // Close position (for futures-style trading)
  async closePosition(userId, orderId, closePrice = null) {
    const transaction = await require('../config/database').sequelize.transaction();
    
    try {
      const order = await Order.findOne({
        where: { orderId, userId, status: 'filled' }
      });

      if (!order) {
        throw new Error('Position not found');
      }

      // Get current price if not provided
      const exitPrice = closePrice || await this.getCurrentPrice(order.symbol);

      // Calculate PnL
      const pnl = calculatePnL(
        order.price,
        exitPrice,
        order.amount,
        order.type,
        order.leverage
      );

      // Update order with PnL
      order.pnl = pnl;
      order.status = 'closed';
      await order.save({ transaction });

      // Update wallet with PnL
      const wallet = await Wallet.findOne({
        where: { userId, currency: 'USDT' }
      });

      if (pnl > 0) {
        await wallet.addBalance(pnl);
      } else if (pnl < 0) {
        const absPnl = Math.abs(pnl);
        if (wallet.getAvailableBalance() >= absPnl) {
          await wallet.subtractBalance(absPnl);
        } else {
          // Liquidation scenario
          wallet.balance = 0;
          await wallet.save({ transaction });
        }
      }

      await transaction.commit();
      return { order, pnl };
    } catch (error) {
      await transaction.rollback();
      console.error('Close position error:', error);
      throw error;
    }
  }

  // Get user orders
  async getUserOrders(userId, options = {}) {
    try {
      const { status, limit = 20, offset = 0 } = options;
      
      const where = { userId };
      if (status) where.status = status;

      const orders = await Order.findAndCountAll({
        where,
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return orders;
    } catch (error) {
      console.error('Get user orders error:', error);
      throw error;
    }
  }

  // Get user trades
  async getUserTrades(userId, options = {}) {
    try {
      const { symbol, limit = 20, offset = 0 } = options;
      
      const where = { userId };
      if (symbol) where.symbol = symbol;

      const trades = await Trade.findAndCountAll({
        where,
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return trades;
    } catch (error) {
      console.error('Get user trades error:', error);
      throw error;
    }
  }

  // Get current price
  async getCurrentPrice(symbol) {
    try {
      const ticker = await binanceService.getCurrentPrice(symbol);
      return parseFloat(ticker.price);
    } catch (error) {
      console.error('Get current price error:', error);
      throw error;
    }
  }

  // Get open positions
  async getOpenPositions(userId) {
    try {
      const orders = await Order.findAll({
        where: { 
          userId, 
          status: ['open', 'filled'] 
        },
        order: [['createdAt', 'DESC']]
      });

      // Calculate current PnL for each position
      const positionsWithPnL = await Promise.all(
        orders.map(async (order) => {
          const currentPrice = await this.getCurrentPrice(order.symbol);
          const unrealizedPnL = calculatePnL(
            order.price,
            currentPrice,
            order.amount,
            order.type,
            order.leverage
          );

          return {
            ...order.toJSON(),
            currentPrice,
            unrealizedPnL,
            unrealizedPnLPercent: (unrealizedPnL / order.margin) * 100
          };
        })
      );

      return positionsWithPnL;
    } catch (error) {
      console.error('Get open positions error:', error);
      throw error;
    }
  }

  // Get trading statistics
  async getTradingStats(userId) {
    try {
      const { sequelize } = require('../config/database');

      const stats = await Order.findAll({
        where: { userId },
        attributes: [
          [sequelize.fn('COUNT', sequelize.col('id')), 'totalOrders'],
          [sequelize.fn('SUM', sequelize.col('pnl')), 'totalPnL'],
          [sequelize.fn('AVG', sequelize.col('pnl')), 'avgPnL'],
          [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('symbol'))), 'tradedPairs']
        ],
        raw: true
      });

      const winCount = await Order.count({
        where: { 
          userId, 
          pnl: { [sequelize.Op.gt]: 0 } 
        }
      });

      const lossCount = await Order.count({
        where: { 
          userId, 
          pnl: { [sequelize.Op.lt]: 0 } 
        }
      });

      return {
        totalOrders: parseInt(stats[0].totalOrders) || 0,
        totalPnL: parseFloat(stats[0].totalPnL) || 0,
        avgPnL: parseFloat(stats[0].avgPnL) || 0,
        tradedPairs: parseInt(stats[0].tradedPairs) || 0,
        winCount,
        lossCount,
        winRate: stats[0].totalOrders > 0 
          ? (winCount / parseInt(stats[0].totalOrders)) * 100 
          : 0
      };
    } catch (error) {
      console.error('Get trading stats error:', error);
      throw error;
    }
  }
}

module.exports = new TradingService();
