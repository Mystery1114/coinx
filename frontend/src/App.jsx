import React, { useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { TabBar, NavBar, SafeArea } from 'antd-mobile'
import {
  HomeOutline,
  HistogramOutline,
  ShopbagOutline,
  WalletOutline,
  UserOutline
} from 'antd-mobile-icons'
import { useAuthStore } from './stores/authStore'
import { useSocketStore } from './stores/socketStore'

// Pages
import Home from './pages/Home'
import Market from './pages/Market'
import Trade from './pages/Trade'
import Assets from './pages/Assets'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import KYC from './pages/KYC'
import Deposit from './pages/Deposit'
import Withdraw from './pages/Withdraw'
import Transactions from './pages/Transactions'
import Orders from './pages/Orders'
import Settings from './pages/Settings'
import Support from './pages/Support'

// Styles
import './styles/global.css'

const tabs = [
  { key: '/', title: 'Home', icon: <HomeOutline /> },
  { key: '/market', title: 'Market', icon: <HistogramOutline /> },
  {key: '/trade', title: 'Trade', icon: <ShopbagOutline />},
  { key: '/assets', title: 'Assets', icon: <WalletOutline /> },
  { key: '/profile', title: 'Profile', icon: <UserOutline /> },
]

function App() {
  const location = useLocation()
  const { isAuthenticated, checkAuth } = useAuthStore()
  const { connect, disconnect } = useSocketStore()

  const hideTabBar = ['/login', '/register'].includes(location.pathname)
  const isAuthPage = hideTabBar

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      connect()
    }
    return () => {
      disconnect()
    }
  }, [isAuthenticated])

  // Protected route wrapper
  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />
    }
    return children
  }

  return (
    <div className="app-container">
      <SafeArea position="top" />
      
      <div className="main-content">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes */}
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/market" element={<ProtectedRoute><Market /></ProtectedRoute>} />
          <Route path="/trade" element={<ProtectedRoute><Trade /></ProtectedRoute>} />
          <Route path="/trade/:symbol" element={<ProtectedRoute><Trade /></ProtectedRoute>} />
          <Route path="/assets" element={<ProtectedRoute><Assets /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/kyc" element={<ProtectedRoute><KYC /></ProtectedRoute>} />
          <Route path="/deposit" element={<ProtectedRoute><Deposit /></ProtectedRoute>} />
          <Route path="/withdraw" element={<ProtectedRoute><Withdraw /></ProtectedRoute>} />
          <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {!hideTabBar && (
        <TabBar
          activeKey={location.pathname}
          onChange={(key) => {
            window.location.href = key
          }}
          className="bottom-tab-bar"
        >
          {tabs.map((item) => (
            <TabBar.Item
              key={item.key}
              icon={item.icon}
              title={item.title}
            />
          ))}
        </TabBar>
      )}
      
      <SafeArea position="bottom" />
    </div>
  )
}

export default App
