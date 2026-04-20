import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  List,
  Tabs,
  Badge,
  InfiniteScroll,
  SpinLoading
} from 'antd-mobile'
import { LeftOutline } from 'antd-mobile-icons'
import { useWalletStore } from '../stores/walletStore'
import { formatPrice, formatDate, getStatusBadge } from '../utils/helpers'

export default function Transactions() {
  const navigate = useNavigate()
  const { transactions, fetchTransactions, isLoading } = useWalletStore()
  const [activeTab, setActiveTab] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    loadTransactions(1)
  }, [activeTab])

  const loadTransactions = async (pageNum = 1) => {
    const type = activeTab === 'all' ? undefined : activeTab
    const result = await fetchTransactions({ type, page: pageNum, limit: 20 })
    
    if (result?.data?.totalPages) {
      setHasMore(pageNum < result.data.totalPages)
    }
  }

  const loadMore = async () => {
    const nextPage = page + 1
    await loadTransactions(nextPage)
    setPage(nextPage)
  }

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit': return '💰'
      case 'withdraw': return '💸'
      case 'trade': return '📈'
      case 'fee': return '💳'
      default: return '💵'
    }
  }

  const filteredTransactions = transactions.transactions || []

  return (
    <div className="page-container" style={{ padding: 0, background: '#fff' }}>
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
      >
        Transaction History
      </NavBar>

      <Tabs
        activeKey={activeTab}
        onChange={(key) => {
          setActiveTab(key)
          setPage(1)
        }}
        style={{ '--title-font-size': '14px' }}
      >
        <Tabs.Tab title="All" key="all" />
        <Tabs.Tab title="Deposit" key="deposit" />
        <Tabs.Tab title="Withdraw" key="withdraw" />
      </Tabs>

      <div style={{ background: '#fff' }}>
        {isLoading ? (
          <div className="loading-container">
            <SpinLoading style={{ '--size': '48px' }} />
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No transactions found</div>
          </div>
        ) : (
          <List>
            {filteredTransactions.map((tx) => (
              <List.Item
                key={tx.transactionId}
                prefix={
                  <div style={{ fontSize: '24px' }}>
                    {getTransactionIcon(tx.type)}
                  </div>
                }
                extra={
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: tx.type === 'deposit' ? '#00b578' : tx.type === 'withdraw' ? '#ff4d4f' : '#333'
                      }}
                    >
                      {tx.type === 'deposit' ? '+' : tx.type === 'withdraw' ? '-' : ''}
                      {formatPrice(tx.amount, 4)} {tx.currency}
                    </div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      {formatDate(tx.createdAt, 'short')}
                    </div>
                  </div>
                }
                onClick={() => {}}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500, textTransform: 'capitalize' }}>
                    {tx.type}
                  </div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge
                      content={getStatusBadge(tx.status).text}
                      style={{
                        '--background-color': 
                          tx.status === 'completed' ? '#e6f7e6' :
                          tx.status === 'pending' ? '#fff7e6' : '#fff1f0',
                        color: 
                          tx.status === 'completed' ? '#00b578' :
                          tx.status === 'pending' ? '#fa8c16' : '#ff4d4f'
                      }}
                    />
                  </div>
                </div>
              </List.Item>
            ))}
          </List>
        )}
        
        <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
      </div>
    </div>
  )
}
