import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Card, Button, Badge, Toast, NavBar, SafeArea } from 'antd-mobile'
import {
  SetOutline,
  ,
  FileOutline,
  CustomerServiceOutline,
  RightOutline,
  LogoutOutline,
  UserOutline,
  PhonebookOutline,
  MailOutline
} from 'antd-mobile-icons'
import { useAuthStore } from '../stores/authStore'
import { userAPI } from '../utils/api'

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    Toast.show({ icon: 'success', content: 'Logged out successfully' })
    navigate('/login')
  }

  const menuItems = [
    {
      icon: < />,
      title: 'KYC Verification',
      badge: user?.kycStatus === 'not_submitted' ? 'Pending' : null,
      onClick: () => navigate('/kyc')
    },
    {
      icon: <FileOutline />,
      title: 'My Orders',
      onClick: () => navigate('/orders')
    },
    {
      icon: <PhonebookOutline />,
      title: 'Referral Program',
      onClick: () => navigate('/profile')
    },
    {
      icon: <SetOutline />,
      title: 'Settings',
      onClick: () => navigate('/settings')
    },
    {
      icon: <CustomerServiceOutline />,
      title: 'Customer Support',
      onClick: () => navigate('/support')
    }
  ]

  return (
    <div className="page-container" style={{ padding: 0 }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1677ff 0%, #0056b3 100%)',
          padding: '24px 20px',
          color: '#fff'
        }}
      >
        <SafeArea position="top" />
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              color: '#1677ff'
            }}
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt="Avatar"
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <UserOutline />
            )}
          </div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: 600 }}>
              {user?.username || 'User'}
            </div>
            <div style={{ fontSize: '14px', opacity: 0.8, marginTop: '4px' }}>
              {user?.email}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>
              ID: {user?.userId?.substring(0, 8)}...
            </div>
          </div>
        </div>

        {/* Verification Status */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <Badge
            content={user?.isVerified ? 'Verified' : 'Unverified'}
            style={{
              '--background-color': user?.isVerified ? '#00b578' : '#fa8c16',
              padding: '4px 12px'
            }}
          />
          <Badge
            content={`KYC: ${user?.kycStatus || 'Not Submitted'}`}
            style={{
              '--background-color': user?.kycStatus === 'approved' ? '#00b578' : '#fa8c16',
              padding: '4px 12px'
            }}
          />
        </div>
      </div>

      {/* Menu List */}
      <div style={{ padding: '12px' }}>
        <Card style={{ borderRadius: '12px' }}>
          <List>
            {menuItems.map((item, index) => (
              <List.Item
                key={index}
                prefix={
                  <div style={{ fontSize: '20px', color: '#1677ff' }}>
                    {item.icon}
                  </div>
                }
                extra={<RightOutline style={{ color: '#999' }} />}
                onClick={item.onClick}
                arrow={false}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {item.title}
                  {item.badge && (
                    <Badge
                      content={item.badge}
                      style={{ '--background-color': '#ff4d4f' }}
                    />
                  )}
                </div>
              </List.Item>
            ))}
          </List>
        </Card>

        {/* Logout Button */}
        <Button
          block
          size="large"
          style={{ marginTop: '24px' }}
          onClick={handleLogout}
        >
          <LogoutOutline style={{ marginRight: '8px' }} />
          Logout
        </Button>
      </div>

      <SafeArea position="bottom" />
    </div>
  )
}
