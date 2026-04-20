import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Form, Input, Button, Toast, NavBar, SafeArea } from 'antd-mobile'
import { EyeInvisibleOutline, EyeOutline } from 'antd-mobile-icons'
import { useAuthStore } from '../stores/authStore'

export default function Register() {
  const navigate = useNavigate()
  const { register, isLoading } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)

  const onFinish = async (values) => {
    const result = await register(values)
    
    if (result.success) {
      Toast.show({
        icon: 'success',
        content: 'Registration successful'
      })
      navigate('/')
    } else {
      Toast.show({
        icon: 'fail',
        content: result.error || 'Registration failed'
      })
    }
  }

  return (
    <div className="page-container" style={{ background: '#fff', minHeight: '100vh' }}>
      <SafeArea position="top" />
      
      <NavBar back={null} style={{ '--height': '44px' }} />
      
      <div style={{ padding: '24px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
            Create Account
          </h1>
          <p style={{ color: '#999', fontSize: '14px' }}>
            Sign up to get started
          </p>
        </div>

        <Form
          layout="vertical"
          onFinish={onFinish}
          footer={
            <Button
              block
              type="primary"
              size="large"
              loading={isLoading}
              htmlType="submit"
              style={{ marginTop: '24px' }}
            >
              Register
            </Button>
          }
        >
          <Form.Item
            name="username"
            label="Username"
            rules={[
              { required: true, message: 'Please enter a username' },
              { min: 3, message: 'Username must be at least 3 characters' }
            ]}
          >
            <Input
              placeholder="Choose a username"
              style={{ '--font-size': '16px' }}
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input
              placeholder="Enter your email"
              style={{ '--font-size': '16px' }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter a password' },
              { min: 6, message: 'Password must be at least 6 characters' }
            ]}
          >
            <div style={{ position: 'relative' }}>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                style={{ '--font-size': '16px' }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  cursor: 'pointer'
                }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOutline /> : <EyeInvisibleOutline />}
              </div>
            </div>
          </Form.Item>

          <Form.Item
            name="referralCode"
            label="Referral Code (Optional)"
          >
            <Input
              placeholder="Enter referral code"
              style={{ '--font-size': '16px' }}
            />
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#1677ff', fontWeight: 500 }}>
              Login
            </Link>
          </p>
        </div>
      </div>
      
      <SafeArea position="bottom" />
    </div>
  )
}
