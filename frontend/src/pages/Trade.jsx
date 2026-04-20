import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  NavBar,
  Tabs,
  Button,
  Input,
  Stepper,
  Toast,
  Card,
  SpinLoading,
  Popup
} from 'antd-mobile'
import { LeftOutline } from 'antd-mobile-icons'
import { createChart } from 'lightweight-charts'
import { useMarketStore } from '../stores/marketStore'
import { useTradingStore } from '../stores/tradingStore'
import { useSocketStore } from '../stores/socketStore'
import { formatPrice, formatPercentage, getPriceChangeBg } from '../utils/helpers'

export default function Trade() {
  const { symbol = 'BTC/USDT' } = useParams()
  const navigate = useNavigate()
  const chartContainerRef = useRef(null)
  const chartRef = useRef(null)
  
  const { currentTicker, klines, fetchTicker, fetchKlines } = useMarketStore()
  const { createOrder, isLoading } = useTradingStore()
  const { joinSymbolRoom, leaveSymbolRoom, priceUpdates } = useSocketStore()
  
  const [orderType, setOrderType] = useState('buy')
  const [tradeType, setTradeType] = useState('market')
  const [amount, setAmount] = useState('')
  const [price, setPrice] = useState('')
  const [leverage, setLeverage] = useState(1)
  const [showLeveragePopup, setShowLeveragePopup] = useState(false)

  useEffect(() => {
    fetchTicker(symbol)
    fetchKlines(symbol, '1h', 100)
    joinSymbolRoom(symbol)
    
    return () => {
      leaveSymbolRoom(symbol)
    }
  }, [symbol])

  // Initialize chart
  useEffect(() => {
    if (chartContainerRef.current && klines.length > 0 && !chartRef.current) {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { color: '#ffffff' },
          textColor: '#333'
        },
        grid: {
          vertLines: { color: '#f0f0f0' },
          horzLines: { color: '#f0f0f0' }
        },
        crosshair: {
          mode: 1
        },
        rightPriceScale: {
          borderColor: '#f0f0f0'
        },
        timeScale: {
          borderColor: '#f0f0f0',
          timeVisible: true
        },
        width: chartContainerRef.current.clientWidth,
        height: 280
      })

      const candleSeries = chart.addCandlestickSeries({
        upColor: '#00b578',
        downColor: '#ff4d4f',
        borderUpColor: '#00b578',
        borderDownColor: '#ff4d4f',
        wickUpColor: '#00b578',
        wickDownColor: '#ff4d4f'
      })

      const chartData = klines.map(k => ({
        time: k.openTime / 1000,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close
      }))

      candleSeries.setData(chartData)
      chart.timeScale().fitContent()

      chartRef.current = chart

      const handleResize = () => {
        if (chartContainerRef.current) {
          chart.applyOptions({
            width: chartContainerRef.current.clientWidth
          })
        }
      }

      window.addEventListener('resize', handleResize)

      return () => {
        window.removeEventListener('resize', handleResize)
        chart.remove()
        chartRef.current = null
      }
    }
  }, [klines])

  const currentPrice = priceUpdates[symbol]?.lastPrice || currentTicker?.lastPrice || 0
  const priceChange = currentTicker?.priceChangePercent || 0

  const handleSubmitOrder = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Toast.show({ icon: 'fail', content: 'Please enter amount' })
      return
    }

    if (tradeType === 'limit' && (!price || parseFloat(price) <= 0)) {
      Toast.show({ icon: 'fail', content: 'Please enter price' })
      return
    }

    try {
      const orderData = {
        type: orderType,
        orderType: tradeType,
        symbol,
        amount: parseFloat(amount),
        price: tradeType === 'limit' ? parseFloat(price) : undefined,
        leverage
      }

      await createOrder(orderData)
      Toast.show({ icon: 'success', content: 'Order created successfully' })
      setAmount('')
      setPrice('')
    } catch (error) {
      Toast.show({ icon: 'fail', content: error.message || 'Failed to create order' })
    }
  }

  return (
    <div className="page-container" style={{ padding: 0, background: '#fff' }}>
      {/* Header */}
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
        right={
          <span style={{ fontSize: '14px', color: '#1677ff' }}>
            {symbol}
          </span>
        }
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 600 }}>
            {formatPrice(currentPrice)}
          </div>
          <div
            style={{
              fontSize: '12px',
              color: priceChange >= 0 ? '#00b578' : '#ff4d4f'
            }}
          >
            {formatPercentage(priceChange)}
          </div>
        </div>
      </NavBar>

      {/* Chart */}
      <div
        ref={chartContainerRef}
        style={{ width: '100%', height: '280px' }}
      />

      {/* Trading Panel */}
      <div style={{ padding: '16px' }}>
        {/* Buy/Sell Tabs */}
        <Tabs
          activeKey={orderType}
          onChange={setOrderType}
          style={{ marginBottom: '16px' }}
        >
          <Tabs.Tab
            title="Buy"
            key="buy"
            style={{
              '--active-line-color': '#00b578',
              '--active-title-color': '#00b578'
            }}
          />
          <Tabs.Tab
            title="Sell"
            key="sell"
            style={{
              '--active-line-color': '#ff4d4f',
              '--active-title-color': '#ff4d4f'
            }}
          />
        </Tabs>

        {/* Order Type */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <Button
            size="small"
            color={tradeType === 'market' ? 'primary' : 'default'}
            onClick={() => setTradeType('market')}
          >
            Market
          </Button>
          <Button
            size="small"
            color={tradeType === 'limit' ? 'primary' : 'default'}
            onClick={() => setTradeType('limit')}
          >
            Limit
          </Button>
        </div>

        {/* Leverage */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            padding: '12px',
            background: '#f5f5f5',
            borderRadius: '8px'
          }}
          onClick={() => setShowLeveragePopup(true)}
        >
          <span style={{ fontSize: '14px', color: '#666' }}>Leverage</span>
          <span style={{ fontSize: '14px', fontWeight: 500, color: '#1677ff' }}>
            {leverage}x
          </span>
        </div>

        {/* Price Input (for limit orders) */}
        {tradeType === 'limit' && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
              Price (USDT)
            </div>
            <Input
              placeholder="Enter price"
              type="number"
              value={price}
              onChange={setPrice}
              style={{ '--font-size': '16px' }}
            />
          </div>
        )}

        {/* Amount Input */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
            Amount
          </div>
          <Input
            placeholder="Enter amount"
            type="number"
            value={amount}
            onChange={setAmount}
            style={{ '--font-size': '16px' }}
          />
        </div>

        {/* Total */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '12px 0',
            borderTop: '1px solid #f0f0f0',
            marginBottom: '16px'
          }}
        >
          <span style={{ fontSize: '14px', color: '#666' }}>Total</span>
          <span style={{ fontSize: '16px', fontWeight: 600 }}>
            {formatPrice((tradeType === 'limit' ? parseFloat(price || 0) : currentPrice) * parseFloat(amount || 0))} USDT
          </span>
        </div>

        {/* Submit Button */}
        <Button
          block
          size="large"
          color={orderType === 'buy' ? 'success' : 'danger'}
          loading={isLoading}
          onClick={handleSubmitOrder}
        >
          {orderType === 'buy' ? 'Buy' : 'Sell'} {symbol.split('/')[0]}
        </Button>
      </div>

      {/* Leverage Popup */}
      <Popup
        visible={showLeveragePopup}
        onMaskClick={() => setShowLeveragePopup(false)}
        bodyStyle={{ height: '40vh' }}
      >
        <div style={{ padding: '16px' }}>
          <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px', textAlign: 'center' }}>
            Select Leverage
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
            {[1, 2, 5, 10, 20, 50, 75, 100].map((lev) => (
              <Button
                key={lev}
                color={leverage === lev ? 'primary' : 'default'}
                onClick={() => {
                  setLeverage(lev)
                  setShowLeveragePopup(false)
                }}
              >
                {lev}x
              </Button>
            ))}
          </div>
        </div>
      </Popup>
    </div>
  )
}
