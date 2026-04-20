import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Tabs, SearchBar, Card, Badge, SpinLoading, PullToRefresh } from 'antd-mobile'
import { useMarketStore } from '../stores/marketStore'
import { useSocketStore } from '../stores/socketStore'
import { formatPrice, formatPercentage, getPriceChangeBg } from '../utils/helpers'

export default function Market() {
  const navigate = useNavigate()
  const { tickers, fetchAllTickers, updateTickerPrice } = useMarketStore()
  const { priceUpdates, subscribe, unsubscribe } = useSocketStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    fetchAllTickers()
    
    // Subscribe to price updates
    const symbols = ['BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'SOL/USDT', 'XRP/USDT']
    subscribe(symbols)
    
    return () => {
      unsubscribe(symbols)
    }
  }, [])

  // Update prices from socket
  useEffect(() => {
    Object.entries(priceUpdates).forEach(([symbol, data]) => {
      updateTickerPrice(symbol, data.lastPrice, data.priceChangePercent)
    })
  }, [priceUpdates])

  const onRefresh = async () => {
    setIsRefreshing(true)
    await fetchAllTickers()
    setIsRefreshing(false)
  }

  const filteredTickers = tickers.filter(ticker => {
    const matchesSearch = ticker.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (activeTab === 'all') return matchesSearch
    if (activeTab === 'gainers') return matchesSearch && ticker.priceChangePercent > 0
    if (activeTab === 'losers') return matchesSearch && ticker.priceChangePercent < 0
    if (activeTab === 'favorites') return false // Would need favorites store
    
    return matchesSearch
  })

  return (
    <div className="page-container" style={{ padding: 0 }}>
      {/* Search Bar */}
      <div style={{ padding: '12px 16px', background: '#fff' }}>
        <SearchBar
          placeholder="Search trading pairs"
          value={searchQuery}
          onChange={setSearchQuery}
        />
      </div>

      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        style={{ '--title-font-size': '14px' }}
      >
        <Tabs.Tab title="All" key="all" />
        <Tabs.Tab title="Gainers" key="gainers" />
        <Tabs.Tab title="Losers" key="losers" />
        <Tabs.Tab title="Favorites" key="favorites" />
      </Tabs>

      {/* Market List */}
      <PullToRefresh onRefresh={onRefresh}>
        <div style={{ background: '#fff' }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              padding: '12px 16px',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '12px',
              color: '#999'
            }}
          >
            <div style={{ flex: 1 }}>Pair</div>
            <div style={{ flex: 1, textAlign: 'right' }}>Price</div>
            <div style={{ flex: 1, textAlign: 'right' }}>24h Change</div>
          </div>

          {/* List */}
          {filteredTickers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-text">No trading pairs found</div>
            </div>
          ) : (
            filteredTickers.map((ticker) => (
              <div
                key={ticker.symbol}
                className="market-item touchable"
                onClick={() => navigate(`/trade/${ticker.symbol}`)}
                style={{ padding: '16px' }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: '#333' }}>
                    {ticker.symbol}
                  </div>
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                    Vol: {formatPrice(ticker.quoteVolume, 0)}
                  </div>
                </div>
                <div style={{ flex: 1, textAlign: 'right' }}>
                  <div style={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                    {formatPrice(ticker.lastPrice)}
                  </div>
                </div>
                <div style={{ flex: 1, textAlign: 'right' }}>
                  <Badge
                    content={formatPercentage(ticker.priceChangePercent)}
                    style={{
                      '--background-color': getPriceChangeBg(ticker.priceChangePercent).background,
                      color: getPriceChangeBg(ticker.priceChangePercent).color
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </PullToRefresh>
    </div>
  )
}
