const axios = require('axios');

const BINANCE_API_URL = process.env.BINANCE_API_URL || 'https://api.binance.com';

class BinanceService {
  constructor() {
    this.client = axios.create({
      baseURL: BINANCE_API_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Get 24hr ticker statistics
  async get24hrTicker(symbol) {
    try {
      const params = symbol ? { symbol: symbol.replace('/', '') } : {};
      const response = await this.client.get('/api/v3/ticker/24hr', { params });
      return response.data;
    } catch (error) {
      console.error('Binance 24hr ticker error:', error.message);
      throw error;
    }
  }

  // Get all 24hr tickers
  async getAll24hrTickers() {
    try {
      const response = await this.client.get('/api/v3/ticker/24hr');
      return response.data;
    } catch (error) {
      console.error('Binance all tickers error:', error.message);
      throw error;
    }
  }

  // Get current price
  async getCurrentPrice(symbol) {
    try {
      const response = await this.client.get('/api/v3/ticker/price', {
        params: { symbol: symbol.replace('/', '') }
      });
      return response.data;
    } catch (error) {
      console.error('Binance price error:', error.message);
      throw error;
    }
  }

  // Get order book
  async getOrderBook(symbol, limit = 100) {
    try {
      const response = await this.client.get('/api/v3/depth', {
        params: {
          symbol: symbol.replace('/', ''),
          limit
        }
      });
      return response.data;
    } catch (error) {
      console.error('Binance order book error:', error.message);
      throw error;
    }
  }

  // Get recent trades
  async getRecentTrades(symbol, limit = 100) {
    try {
      const response = await this.client.get('/api/v3/trades', {
        params: {
          symbol: symbol.replace('/', ''),
          limit
        }
      });
      return response.data;
    } catch (error) {
      console.error('Binance trades error:', error.message);
      throw error;
    }
  }

  // Get klines/candlestick data
  async getKlines(symbol, interval = '1h', limit = 500) {
    try {
      const response = await this.client.get('/api/v3/klines', {
        params: {
          symbol: symbol.replace('/', ''),
          interval,
          limit
        }
      });
      return response.data.map(kline => ({
        openTime: kline[0],
        open: parseFloat(kline[1]),
        high: parseFloat(kline[2]),
        low: parseFloat(kline[3]),
        close: parseFloat(kline[4]),
        volume: parseFloat(kline[5]),
        closeTime: kline[6],
        quoteVolume: parseFloat(kline[7]),
        trades: kline[8],
        takerBuyBaseVolume: parseFloat(kline[9]),
        takerBuyQuoteVolume: parseFloat(kline[10])
      }));
    } catch (error) {
      console.error('Binance klines error:', error.message);
      throw error;
    }
  }

  // Get exchange info
  async getExchangeInfo() {
    try {
      const response = await this.client.get('/api/v3/exchangeInfo');
      return response.data;
    } catch (error) {
      console.error('Binance exchange info error:', error.message);
      throw error;
    }
  }

  // Get top gainers and losers
  async getTopMovers(limit = 10) {
    try {
      const tickers = await this.getAll24hrTickers();
      
      // Filter USDT pairs and sort by price change percent
      const usdtPairs = tickers.filter(t => 
        t.symbol.endsWith('USDT') && 
        !t.symbol.includes('UP') && 
        !t.symbol.includes('DOWN') &&
        parseFloat(t.quoteVolume) > 1000000 // Minimum volume filter
      );

      const sorted = usdtPairs.sort((a, b) => 
        parseFloat(b.priceChangePercent) - parseFloat(a.priceChangePercent)
      );

      return {
        gainers: sorted.slice(0, limit).map(t => this.formatTicker(t)),
        losers: sorted.slice(-limit).reverse().map(t => this.formatTicker(t))
      };
    } catch (error) {
      console.error('Binance top movers error:', error.message);
      throw error;
    }
  }

  // Format ticker data
  formatTicker(ticker) {
    return {
      symbol: this.formatSymbol(ticker.symbol),
      lastPrice: parseFloat(ticker.lastPrice),
      priceChange: parseFloat(ticker.priceChange),
      priceChangePercent: parseFloat(ticker.priceChangePercent),
      highPrice: parseFloat(ticker.highPrice),
      lowPrice: parseFloat(ticker.lowPrice),
      volume: parseFloat(ticker.volume),
      quoteVolume: parseFloat(ticker.quoteVolume),
      openPrice: parseFloat(ticker.openPrice),
      prevClosePrice: parseFloat(ticker.prevClosePrice),
      weightedAvgPrice: parseFloat(ticker.weightedAvgPrice)
    };
  }

  // Format symbol for display
  formatSymbol(symbol) {
    if (symbol.endsWith('USDT')) {
      return `${symbol.replace('USDT', '')}/USDT`;
    }
    return symbol;
  }

  // Get popular trading pairs
  async getPopularPairs() {
    const popularSymbols = [
      'BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT',
      'ADAUSDT', 'DOGEUSDT', 'DOTUSDT', 'MATICUSDT', 'LTCUSDT'
    ];
    
    try {
      const tickers = await this.getAll24hrTickers();
      const filtered = tickers.filter(t => popularSymbols.includes(t.symbol));
      return filtered.map(t => this.formatTicker(t));
    } catch (error) {
      console.error('Binance popular pairs error:', error.message);
      throw error;
    }
  }
}

module.exports = new BinanceService();
