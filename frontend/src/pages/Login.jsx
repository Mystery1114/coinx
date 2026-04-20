import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Form, Input, Button, Toast, NavBar, SafeArea } from 'antd-mobile'
import { EyeInvisibleOutline, EyeOutline } from 'antd-mobile-icons'
import { useAuthStore } from '../stores/authStore'

export default function Login() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)

  const onFinish = async (values) => {
    const result = await login(values)
    
    if (result.success) {
      Toast.show({
        icon: 'success',
        content: 'Login successful'
      })
      navigate('/')
    } else {
      Toast.show({
        icon: 'fail',
        content: result.error || 'Login failed'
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
            Welcome Back
          </h1>
          <p style={{ color: '#999', fontSize: '14px' }}>
            Login to your account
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
              Login
            </Button>
          }
        >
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
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <div style={{ position: 'relative' }}>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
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
        </Form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#1677ff', fontWeight: 500 }}>
              Register
            </Link>
          </p>
        </div>
      </div>
      
      <SafeArea position="bottom" />
    </div>
  )
}
