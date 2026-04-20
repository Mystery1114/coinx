import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Swiper, Grid, Card, Badge, Toast, SpinLoading } from 'antd-mobile'
import {
  PayCircleOutline,
  ReceivePaymentOutline,
  GiftOutline
} from 'antd-mobile-icons'
import { useMarketStore } from '../stores/marketStore'
import { useWalletStore } from '../stores/walletStore'
import { formatPrice, formatPercentage, getPriceChangeBg } from '../utils/helpers'

const quickActions = [
  { icon: <PayCircleOutline />, label: 'Deposit', path: '/deposit', color: '#1677ff' },
  { icon: <ReceivePaymentOutline />, label: 'Withdraw', path: '/withdraw', color: '#00b578' },
  { icon: <GiftOutline />, label: 'Referral', path: '/profile', color: '#722ed1' }
]

const banners = [
  { id: 1, image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=300&fit=crop', title: 'Trade Crypto' },
  { id: 2, image: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=800&h=300&fit=crop', title: 'Low Fees' },
  { id: 3, image: 'https://images.unsplash.com/photo-1620321023374-d1a68fbc720d?w=800&h=300&fit=crop', title: 'Secure Trading' }
]

export default function Home() {
  const navigate = useNavigate()
  const { popularPairs, topMovers, fetchPopularPairs, fetchTopMovers } = useMarketStore()
  const { stats, fetchStats } = useWalletStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      await Promise.all([
        fetchPopularPairs(),
        fetchTopMovers(),
        fetchStats()
      ])
      setIsLoading(false)
    }
    loadData()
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
      {/* Banner Swiper */}
      <Swiper autoplay loop className="banner">
        {banners.map(banner => (
          <Swiper.Item key={banner.id}>
            <div
              style={{
                height: '140px',
                background: `url(${banner.image}) center/cover`,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'flex-end',
                padding: '16px'
              }}
            >
              <span style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                {banner.title}
              </span>
            </div>
          </Swiper.Item>
        ))}
      </Swiper>

      {/* Balance Card */}
      {stats && (
        <div className="asset-card">
          <div className="asset-card-title">Total Balance</div>
          <div className="asset-card-balance">
            ${formatPrice(stats.totalBalance, 2)}
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '14px', opacity: 0.9 }}>
            <span>Available: ${formatPrice(stats.totalAvailable, 2)}</span>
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

      {/* Popular Pairs */}
      <Card title="Popular Markets" className="card">
        {popularPairs.slice(0, 5).map((pair) => (
          <div
            key={pair.symbol}
            className="market-item touchable"
            onClick={() => navigate(`/trade/${pair.symbol}`)}
          >
            <div className="market-item-info">
              <span className="market-item-symbol">{pair.symbol}</span>
              <span className="market-item-name">Vol: {formatPrice(pair.quoteVolume, 0)}</span>
            </div>
            <div className="market-item-price">
              <div className="market-item-price-value">
                {formatPrice(pair.lastPrice)}
              </div>
              <Badge
                content={formatPercentage(pair.priceChangePercent)}
                style={{
                  '--background-color': getPriceChangeBg(pair.priceChangePercent).background,
                  color: getPriceChangeBg(pair.priceChangePercent).color
                }}
              />
            </div>
          </div>
        ))}
      </Card>

      {/* Top Gainers */}
      <Card title="Top Gainers" className="card">
        {topMovers.gainers?.slice(0, 5).map((pair) => (
          <div
            key={pair.symbol}
            className="market-item touchable"
            onClick={() => navigate(`/trade/${pair.symbol}`)}
          >
            <div className="market-item-info">
              <span className="market-item-symbol">{pair.symbol}</span>
            </div>
            <div className="market-item-price">
              <div className="market-item-price-value">
                {formatPrice(pair.lastPrice)}
              </div>
              <Badge
                content={formatPercentage(pair.priceChangePercent)}
                style={{ '--background-color': '#e6f7e6', color: '#00b578' }}
              />
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}
