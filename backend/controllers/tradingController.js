const tradingService = require('../services/tradingService');
const { Order, Trade } = require('../models');

// Create order
exports.createOrder = async (req, res) => {
  try {
    const { type, orderType, symbol, amount, price, leverage, stopLoss, takeProfit } = req.body;

    const order = await tradingService.createOrder(req.user.id, {
      type,
      orderType,
      symbol,
      amount,
      price,
      leverage: leverage || 1,
      stopLoss,
      takeProfit
    });

    res.json({
      success: true,
      message: 'Order created successfully',
      data: {
        orderId: order.orderId,
        type: order.type,
        orderType: order.orderType,
        symbol: order.symbol,
        price: parseFloat(order.price),
        amount: parseFloat(order.amount),
        leverage: order.leverage,
        margin: parseFloat(order.margin),
        status: order.status,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create order'
    });
  }
};

// Cancel order
exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await tradingService.cancelOrder(req.user.id, orderId);

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: {
        orderId: order.orderId,
        status: order.status,
        cancelledAt: order.closedAt
      }
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to cancel order'
    });
  }
};

// Close position
exports.closePosition = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { closePrice } = req.body;

    const result = await tradingService.closePosition(req.user.id, orderId, closePrice);

    res.json({
      success: true,
      message: 'Position closed successfully',
      data: {
        orderId: result.order.orderId,
        pnl: parseFloat(result.pnl),
        status: result.order.status,
        closedAt: result.order.closedAt
      }
    });
  } catch (error) {
    console.error('Close position error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to close position'
    });
  }
};

// Get user orders
exports.getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const result = await tradingService.getUserOrders(req.user.id, {
      status,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        total: result.count,
        page: parseInt(page),
        totalPages: Math.ceil(result.count / parseInt(limit)),
        orders: result.rows.map(o => ({
          orderId: o.orderId,
          type: o.type,
          orderType: o.orderType,
          symbol: o.symbol,
          price: parseFloat(o.price),
          amount: parseFloat(o.amount),
          filledAmount: parseFloat(o.filledAmount),
          leverage: o.leverage,
          margin: parseFloat(o.margin),
          status: o.status,
          stopLoss: o.stopLoss ? parseFloat(o.stopLoss) : null,
          takeProfit: o.takeProfit ? parseFloat(o.takeProfit) : null,
          pnl: o.pnl ? parseFloat(o.pnl) : null,
          createdAt: o.createdAt,
          closedAt: o.closedAt
        }))
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get orders'
    });
  }
};

// Get user trades
exports.getTrades = async (req, res) => {
  try {
    const { symbol, page = 1, limit = 20 } = req.query;

    const result = await tradingService.getUserTrades(req.user.id, {
      symbol,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        total: result.count,
        page: parseInt(page),
        totalPages: Math.ceil(result.count / parseInt(limit)),
        trades: result.rows.map(t => ({
          tradeId: t.tradeId,
          orderId: t.orderId,
          symbol: t.symbol,
          side: t.side,
          price: parseFloat(t.price),
          amount: parseFloat(t.amount),
          total: parseFloat(t.total),
          fee: parseFloat(t.fee),
          pnl: t.pnl ? parseFloat(t.pnl) : null,
          leverage: t.leverage,
          createdAt: t.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Get trades error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get trades'
    });
  }
};

// Get open positions
exports.getOpenPositions = async (req, res) => {
  try {
    const positions = await tradingService.getOpenPositions(req.user.id);

    res.json({
      success: true,
      data: positions.map(p => ({
        orderId: p.orderId,
        type: p.type,
        symbol: p.symbol,
        entryPrice: parseFloat(p.price),
        currentPrice: p.currentPrice,
        amount: parseFloat(p.amount),
        leverage: p.leverage,
        margin: parseFloat(p.margin),
        unrealizedPnL: p.unrealizedPnL,
        unrealizedPnLPercent: p.unrealizedPnLPercent,
        stopLoss: p.stopLoss ? parseFloat(p.stopLoss) : null,
        takeProfit: p.takeProfit ? parseFloat(p.takeProfit) : null,
        createdAt: p.createdAt
      }))
    });
  } catch (error) {
    console.error('Get open positions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get open positions'
    });
  }
};

// Get trading statistics
exports.getTradingStats = async (req, res) => {
  try {
    const stats = await tradingService.getTradingStats(req.user.id);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get trading stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get trading statistics'
    });
  }
};
