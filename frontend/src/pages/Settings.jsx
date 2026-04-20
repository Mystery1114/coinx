import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  List,
  Form,
  Input,
  Button,
  Toast,
  Card,
  SafeArea
} from 'antd-mobile'
import { LeftOutline, RightOutline } from 'antd-mobile-icons'
import { useAuthStore } from '../stores/authStore'
import { userAPI } from '../utils/api'

export default function Settings() {
  const navigate = useNavigate()
  const { user, updateUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: user?.username || '',
    phoneNumber: user?.phoneNumber || '',
    permanentAddress: user?.permanentAddress || ''
  })

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const response = await userAPI.updateProfile(formData)
      if (response.success) {
        updateUser(response.data)
        Toast.show({ icon: 'success', content: 'Profile updated' })
        setIsEditing(false)
      }
    } catch (error) {
      Toast.show({ icon: 'fail', content: error.message || 'Update failed' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="page-container" style={{ background: '#fff', minHeight: '100vh' }}>
      <SafeArea position="top" />
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
      >
        Settings
      </NavBar>

      <div style={{ padding: '12px' }}>
        <Card title="Account Information" style={{ marginBottom: '16px' }}>
          {!isEditing ? (
            <List>
              <List.Item
                extra={user?.username}
                onClick={() => setIsEditing(true)}
              >
                Username
              </List.Item>
              <List.Item extra={user?.email}>
                Email
              </List.Item>
              <List.Item
                extra={user?.phoneNumber || 'Not set'}
                onClick={() => setIsEditing(true)}
              >
                Phone Number
              </List.Item>
              <List.Item
                extra={user?.permanentAddress ? 'Set' : 'Not set'}
                onClick={() => setIsEditing(true)}
              >
                Address
              </List.Item>
              <List.Item
                extra={<RightOutline style={{ color: '#999' }} />}
                onClick={() => navigate('/kyc')}
              >
                KYC Status
              </List.Item>
            </List>
          ) : (
            <Form layout="vertical">
              <Form.Item label="Username">
                <Input
                  value={formData.username}
                  onChange={(val) => setFormData({ ...formData, username: val })}
                />
              </Form.Item>
              <Form.Item label="Phone Number">
                <Input
                  value={formData.phoneNumber}
                  onChange={(val) => setFormData({ ...formData, phoneNumber: val })}
                  placeholder="Enter phone number"
                />
              </Form.Item>
              <Form.Item label="Permanent Address">
                <Input.TextArea
                  value={formData.permanentAddress}
                  onChange={(val) => setFormData({ ...formData, permanentAddress: val })}
                  placeholder="Enter your address"
                  rows={3}
                />
              </Form.Item>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Button
                  block
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button
                  block
                  type="primary"
                  loading={isLoading}
                  onClick={handleSave}
                >
                  Save
                </Button>
              </div>
            </Form>
          )}
        </Card>

        <Card title="Security">
          <List>
            <List.Item
              extra={<RightOutline style={{ color: '#999' }} />}
              onClick={() => Toast.show({ content: 'Coming soon' })}
            >
              Change Password
            </List.Item>
            <List.Item
              extra={<RightOutline style={{ color: '#999' }} />}
              onClick={() => Toast.show({ content: 'Coming soon' })}
            >
              Two-Factor Authentication
            </List.Item>
          </List>
        </Card>

        <Card title="Preferences" style={{ marginTop: '16px' }}>
          <List>
            <List.Item
              extra={<RightOutline style={{ color: '#999' }} />}
              onClick={() => Toast.show({ content: 'Coming soon' })}
            >
              Language
            </List.Item>
            <List.Item
              extra={<RightOutline style={{ color: '#999' }} />}
              onClick={() => Toast.show({ content: 'Coming soon' })}
            >
              Notifications
            </List.Item>
          </List>
        </Card>
      </div>

      <SafeArea position="bottom" />
    </div>
  )
}
