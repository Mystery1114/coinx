import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  Tabs,
  Card,
  Button,
  Toast,
  InfiniteScroll,
  SpinLoading,
  Dialog
} from 'antd-mobile'
import { LeftOutline } from 'antd-mobile-icons'
import { useTradingStore } from '../stores/tradingStore'
import { formatPrice, formatDate, getStatusBadge, getPnLColor } from '../utils/helpers'

export default function Orders() {
  const navigate = useNavigate()
  const { orders, positions, fetchOrders, fetchPositions, cancelOrder, closePosition } = useTradingStore()
  const [activeTab, setActiveTab] = useState('open')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [activeTab])

  const loadData = async () => {
    setIsLoading(true)
    if (activeTab === 'open') {
      await fetchPositions()
    } else {
      const status = activeTab === 'history' ? undefined : activeTab
      const result = await fetchOrders({ status, page: 1, limit: 20 })
      if (result?.data?.totalPages) {
        setHasMore(1 < result.data.totalPages)
      }
    }
    setIsLoading(false)
  }

  const loadMore = async () => {
    if (activeTab === 'open') return
    
    const nextPage = page + 1
    const status = activeTab === 'history' ? undefined : activeTab
    const result = await fetchOrders({ status, page: nextPage, limit: 20 })
    
    if (result?.data?.totalPages) {
      setHasMore(nextPage < result.data.totalPages)
    }
    setPage(nextPage)
  }

  const handleCancelOrder = async (orderId) => {
    const result = await Dialog.confirm({
      content: 'Are you sure you want to cancel this order?'
    })
    
    if (result) {
      try {
        await cancelOrder(orderId)
        Toast.show({ icon: 'success', content: 'Order cancelled' })
      } catch (error) {
        Toast.show({ icon: 'fail', content: error.message || 'Failed to cancel order' })
      }
    }
  }

  const handleClosePosition = async (orderId) => {
    const result = await Dialog.confirm({
      content: 'Are you sure you want to close this position?'
    })
    
    if (result) {
      try {
        await closePosition(orderId)
        Toast.show({ icon: 'success', content: 'Position closed' })
      } catch (error) {
        Toast.show({ icon: 'fail', content: error.message || 'Failed to close position' })
      }
    }
  }

  const displayData = activeTab === 'open' ? positions : (orders.orders || [])

  return (
    <div className="page-container" style={{ padding: 0, background: '#fff' }}>
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
      >
        Orders
      </NavBar>

      <Tabs
        activeKey={activeTab}
        onChange={(key) => {
          setActiveTab(key)
          setPage(1)
        }}
        style={{ '--title-font-size': '14px' }}
      >
        <Tabs.Tab title="Open" key="open" />
        <Tabs.Tab title="History" key="history" />
        <Tabs.Tab title="Filled" key="filled" />
        <Tabs.Tab title="Cancelled" key="cancelled" />
      </Tabs>

      <div style={{ padding: '12px', background: '#f5f5f5', minHeight: 'calc(100vh - 100px)' }}>
        {isLoading ? (
          <div className="loading-container">
            <SpinLoading style={{ '--size': '48px' }} />
          </div>
        ) : displayData.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No orders found</div>
          </div>
        ) : (
          <>
            {displayData.map((order) => (
              <Card key={order.orderId || order.id} style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <span
                      style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: order.type === 'buy' ? '#00b578' : '#ff4d4f'
                      }}
                    >
                      {order.type?.toUpperCase()}
                    </span>
                    <span style={{ marginLeft: '8px', color: '#666' }}>
                      {order.symbol}
                    </span>
                  </div>
                  <Badge
                    content={getStatusBadge(order.status).text}
                    style={{
                      '--background-color':
                        order.status === 'filled' || order.status === 'closed' ? '#e6f7e6' :
                        order.status === 'open' ? '#fff7e6' : '#fff1f0',
                      color:
                        order.status === 'filled' || order.status === 'closed' ? '#00b578' :
                        order.status === 'open' ? '#fa8c16' : '#ff4d4f'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#999' }}>Price</div>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>
                      {formatPrice(order.price)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#999' }}>Amount</div>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>
                      {formatPrice(order.amount, 4)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#999' }}>Leverage</div>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>
                      {order.leverage}x
                    </div>
                  </div>
                </div>

                {order.unrealizedPnL !== undefined && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#f5f5f5',
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }}
                  >
                    <span style={{ fontSize: '12px', color: '#666' }}>Unrealized PnL</span>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        color: getPnLColor(order.unrealizedPnL)
                      }}
                    >
                      {order.unrealizedPnL >= 0 ? '+' : ''}
                      {formatPrice(order.unrealizedPnL, 2)} USDT
                      ({order.unrealizedPnLPercent?.toFixed(2)}%)
                    </span>
                  </div>
                )}

                {order.pnl !== undefined && order.pnl !== null && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#f5f5f5',
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }}
                  >
                    <span style={{ fontSize: '12px', color: '#666' }}>Realized PnL</span>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        color: getPnLColor(order.pnl)
                      }}
                    >
                      {order.pnl >= 0 ? '+' : ''}
                      {formatPrice(order.pnl, 2)} USDT
                    </span>
                  </div>
                )}

                <div style={{ fontSize: '12px', color: '#999', marginBottom: '12px' }}>
                  {formatDate(order.createdAt, 'long')}
                </div>

                {/* Action Buttons */}
                {order.status === 'open' && (
                  <Button
                    block
                    size="small"
                    color="danger"
                    onClick={() => handleCancelOrder(order.orderId)}
                  >
                    Cancel Order
                  </Button>
                )}

                {(order.status === 'filled' || activeTab === 'open') && order.status !== 'closed' && (
                  <Button
                    block
                    size="small"
                    color="primary"
                    onClick={() => handleClosePosition(order.orderId)}
                  >
                    Close Position
                  </Button>
                )}
              </Card>
            ))}
            
            {activeTab !== 'open' && <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />}
          </>
        )}
      </div>
    </div>
  )
}
