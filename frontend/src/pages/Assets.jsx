import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, List, Button, Badge, SpinLoading } from 'antd-mobile'
import {
  PayCircleOutline,
  ReceivePaymentOutline,
  ClockCircleOutline,
  FileOutline
} from 'antd-mobile-icons'
import { useWalletStore } from '../stores/walletStore'
import { formatPrice, formatCurrency } from '../utils/helpers'

const quickActions = [
  { icon: <PayCircleOutline />, label: 'Deposit', path: '/deposit', color: '#1677ff' },
  { icon: <ReceivePaymentOutline />, label: 'Withdraw', path: '/withdraw', color: '#00b578' },
  { icon: <ClockCircleOutline />, label: 'History', path: '/transactions', color: '#fa8c16' },
  { icon: <FileOutline />, label: 'Orders', path: '/orders', color: '#722ed1' }
]

export default function Assets() {
  const navigate = useNavigate()
  const { wallets, stats, fetchWallets, fetchStats, isLoading } = useWalletStore()

  useEffect(() => {
    fetchWallets()
    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="loading-container">
        <SpinLoading style={{ '--size': '48px' }} />
      </div>
    )
  }

  return (
    <div className="page-container">
      {/* Total Assets Card */}
      {stats && (
        <div className="asset-card">
          <div className="asset-card-title">Total Assets (USDT)</div>
          <div className="asset-card-balance">
            {formatPrice(stats.totalBalance, 2)}
          </div>
          <div style={{ display: 'flex', gap: '24px', marginTop: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Available</div>
              <div style={{ fontSize: '16px', fontWeight: 500 }}>
                {formatPrice(stats.totalAvailable, 2)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Frozen</div>
              <div style={{ fontSize: '16px', fontWeight: 500 }}>
                {formatPrice(stats.totalFrozen, 2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="quick-actions">
        {quickActions.map((action, index) => (
          <div
            key={index}
            className="quick-action-item touchable"
            onClick={() => navigate(action.path)}
          >
            <div
              className="quick-action-icon"
              style={{ background: `${action.color}15`, color: action.color }}
            >
              {action.icon}
            </div>
            <span className="quick-action-label">{action.label}</span>
          </div>
        ))}
      </div>

      {/* Wallet List */}
      <Card title="My Wallets" className="card">
        {wallets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No wallets found</div>
          </div>
        ) : (
          wallets.map((wallet) => (
            <div
              key={wallet.currency}
              className="list-item touchable"
              onClick={() => navigate('/transactions')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: '#1677ff15',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#1677ff'
                  }}
                >
                  {wallet.currency.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                    {wallet.currency}
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    Available: {formatPrice(wallet.getAvailableBalance?.() || wallet.balance - wallet.frozenBalance, 4)}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                  {formatPrice(wallet.balance, 4)}
                </div>
                <div style={{ fontSize: '12px', color: '#999' }}>
                  ≈ ${formatPrice(wallet.balance, 2)}
                </div>
              </div>
            </div>
          ))
        )}
      </Card>

      {/* Statistics */}
      {stats && (
        <Card title="Statistics" className="card">
          <div className="list-item">
            <span style={{ color: '#666' }}>Total Deposited</span>
            <span style={{ fontWeight: 500, color: '#00b578' }}>
              +{formatPrice(stats.totalDeposited, 2)} USDT
            </span>
          </div>
          <div className="list-item">
            <span style={{ color: '#666' }}>Total Withdrawn</span>
            <span style={{ fontWeight: 500, color: '#ff4d4f' }}>
              -{formatPrice(stats.totalWithdrawn, 2)} USDT
            </span>
          </div>
          <div className="list-item">
            <span style={{ color: '#666' }}>Net Flow</span>
            <span
              style={{
                fontWeight: 500,
                color: stats.totalDeposited - stats.totalWithdrawn >= 0 ? '#00b578' : '#ff4d4f'
              }}
            >
              {formatPrice(stats.totalDeposited - stats.totalWithdrawn, 2)} USDT
            </span>
          </div>
        </Card>
      )}
    </div>
  )
}
