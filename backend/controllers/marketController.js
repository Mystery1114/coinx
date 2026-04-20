const binanceService = require('../services/binanceService');

// Get all tickers
exports.getAllTickers = async (req, res) => {
  try {
    const tickers = await binanceService.getAll24hrTickers();
    
    // Filter and format USDT pairs
    const usdtPairs = tickers
      .filter(t => 
        t.symbol.endsWith('USDT') && 
        !t.symbol.includes('UP') && 
        !t.symbol.includes('DOWN')
      )
      .map(t => binanceService.formatTicker(t))
      .sort((a, b) => b.quoteVolume - a.quoteVolume);

    res.json({
      success: true,
      data: usdtPairs
    });
  } catch (error) {
    console.error('Get all tickers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get market data'
    });
  }
};

// Get ticker by symbol
exports.getTicker = async (req, res) => {
  try {
    const { symbol } = req.params;
    
    const ticker = await binanceService.get24hrTicker(symbol);
    
    res.json({
      success: true,
      data: binanceService.formatTicker(ticker)
    });
  } catch (error) {
    console.error('Get ticker error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get ticker data'
    });
  }
};

// Get current price
exports.getCurrentPrice = async (req, res) => {
  try {
    const { symbol } = req.params;
    
    const price = await binanceService.getCurrentPrice(symbol);
    
    res.json({
      success: true,
      data: {
        symbol: binanceService.formatSymbol(price.symbol),
        price: parseFloat(price.price)
      }
    });
  } catch (error) {
    console.error('Get current price error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get current price'
    });
  }
};

// Get order book
exports.getOrderBook = async (req, res) => {
  try {
    const { symbol } = req.params;
    const { limit = 100 } = req.query;
    
    const orderBook = await binanceService.getOrderBook(symbol, parseInt(limit));
    
    res.json({
      success: true,
      data: {
        symbol: binanceService.formatSymbol(symbol.replace('/', '')),
        lastUpdateId: orderBook.lastUpdateId,
        bids: orderBook.bids.map(b => ({
          price: parseFloat(b[0]),
          quantity: parseFloat(b[1])
        })),
        asks: orderBook.asks.map(a => ({
          price: parseFloat(a[0]),
          quantity: parseFloat(a[1])
        }))
      }
    });
  } catch (error) {
    console.error('Get order book error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get order book'
    });
  }
};

// Get recent trades
exports.getRecentTrades = async (req, res) => {
  try {
    const { symbol } = req.params;
    const { limit = 100 } = req.query;
    
    const trades = await binanceService.getRecentTrades(symbol, parseInt(limit));
    
    res.json({
      success: true,
      data: trades.map(t => ({
        id: t.id,
        price: parseFloat(t.price),
        quantity: parseFloat(t.qty),
        quoteQuantity: parseFloat(t.quoteQty),
        time: t.time,
        isBuyerMaker: t.isBuyerMaker,
        isBestMatch: t.isBestMatch
      }))
    });
  } catch (error) {
    console.error('Get recent trades error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recent trades'
    });
  }
};

// Get klines/candlestick data
exports.getKlines = async (req, res) => {
  try {
    const { symbol } = req.params;
    const { interval = '1h', limit = 500 } = req.query;
    
    const klines = await binanceService.getKlines(symbol, interval, parseInt(limit));
    
    res.json({
      success: true,
      data: klines
    });
  } catch (error) {
    console.error('Get klines error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get kline data'
    });
  }
};

// Get top gainers and losers
exports.getTopMovers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const movers = await binanceService.getTopMovers(parseInt(limit));
    
    res.json({
      success: true,
      data: movers
    });
  } catch (error) {
    console.error('Get top movers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get top movers'
    });
  }
};

// Get popular pairs
exports.getPopularPairs = async (req, res) => {
  try {
    const pairs = await binanceService.getPopularPairs();
    
    res.json({
      success: true,
      data: pairs
    });
  } catch (error) {
    console.error('Get popular pairs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get popular pairs'
    });
  }
};

// Get exchange info
exports.getExchangeInfo = async (req, res) => {
  try {
    const info = await binanceService.getExchangeInfo();
    
    // Filter and format symbols
    const symbols = info.symbols
      .filter(s => s.status === 'TRADING' && s.quoteAsset === 'USDT')
      .map(s => ({
        symbol: `${s.baseAsset}/${s.quoteAsset}`,
        baseAsset: s.baseAsset,
        quoteAsset: s.quoteAsset,
        filters: s.filters
      }));

    res.json({
      success: true,
      data: {
        timezone: info.timezone,
        serverTime: info.serverTime,
        symbols
      }
    });
  } catch (error) {
    console.error('Get exchange info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get exchange info'
    });
  }
};
