import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  Tabs,
  Button,
  Input,
  Toast,
  Card,
  SafeArea,
  Form
} from 'antd-mobile'
import { LeftOutline } from 'antd-mobile-icons'
import { walletAPI } from '../utils/api'
import { useWalletStore } from '../stores/walletStore'

export default function Withdraw() {
  const navigate = useNavigate()
  const { wallets, fetchWallets } = useWalletStore()
  const [activeTab, setActiveTab] = useState('crypto')
  const [form] = Form.useForm()
  const [isLoading, setIsLoading] = useState(false)

  const handleBankWithdraw = () => {
    navigate('/support')
    Toast.show({
      icon: 'success',
      content: 'Redirecting to customer support'
    })
  }

  const handleCryptoWithdraw = async (values) => {
    if (!values.amount || parseFloat(values.amount) <= 0) {
      Toast.show({ icon: 'fail', content: 'Please enter amount' })
      return
    }

    if (!values.address) {
      Toast.show({ icon: 'fail', content: 'Please enter wallet address' })
      return
    }

    setIsLoading(true)
    try {
      const response = await walletAPI.withdraw({
        amount: parseFloat(values.amount),
        method: 'crypto',
        address: values.address,
        currency: 'USDT'
      })
      
      if (response.success) {
        Toast.show({ icon: 'success', content: 'Withdrawal initiated' })
        form.resetFields()
        fetchWallets()
      }
    } catch (error) {
      Toast.show({ icon: 'fail', content: error.message || 'Withdrawal failed' })
    } finally {
      setIsLoading(false)
    }
  }

  const usdtWallet = wallets.find(w => w.currency === 'USDT')
  const availableBalance = usdtWallet?.getAvailableBalance?.() || usdtWallet?.balance || 0

  return (
    <div className="page-container" style={{ background: '#fff', minHeight: '100vh' }}>
      <SafeArea position="top" />
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
      >
        Withdraw
      </NavBar>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        style={{ '--title-font-size': '14px' }}
      >
        <Tabs.Tab title="Crypto" key="crypto" />
        <Tabs.Tab title="Bank" key="bank" />
      </Tabs>

      <div style={{ padding: '20px' }}>
        {activeTab === 'crypto' ? (
          <>
            {/* Balance Card */}
            <Card style={{ marginBottom: '20px', background: '#f5f5f5' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#666' }}>Available Balance</span>
                <span style={{ fontSize: '18px', fontWeight: 600 }}>
                  {parseFloat(availableBalance).toFixed(4)} USDT
                </span>
              </div>
            </Card>

            {/* Withdraw Form */}
            <Form
              form={form}
              layout="vertical"
              onFinish={handleCryptoWithdraw}
              footer={
                <Button
                  block
                  type="primary"
                  size="large"
                  loading={isLoading}
                  htmlType="submit"
                  style={{ marginTop: '24px' }}
                >
                  Confirm Withdrawal
                </Button>
              }
            >
              <Form.Item
                name="address"
                label="Wallet Address"
                rules={[{ required: true, message: 'Please enter wallet address' }]}
              >
                <Input.TextArea
                  placeholder="Enter USDT wallet address (TRC20)"
                  rows={2}
                />
              </Form.Item>

              <Form.Item
                name="amount"
                label="Amount"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <Input
                  placeholder="Enter amount"
                  type="number"
                  style={{ '--font-size': '16px' }}
                />
              </Form.Item>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderTop: '1px solid #f0f0f0'
                }}
              >
                <span style={{ color: '#666' }}>Network Fee</span>
                <span>1 USDT</span>
              </div>
            </Form>

            <Card style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                <p style={{ fontWeight: 600, marginBottom: '8px' }}>Important Notes:</p>
                <ul style={{ paddingLeft: '16px' }}>
                  <li>Double-check the wallet address</li>
                  <li>Only withdraw to TRC20 addresses</li>
                  <li>Withdrawals typically process within 30 minutes</li>
                  <li>Network fee: 1 USDT</li>
                </ul>
              </div>
            </Card>
          </>
        ) : (
          <Card>
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏦</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '12px' }}>
                Bank Withdrawal
              </h3>
              <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
                For bank withdrawals, please contact our customer support team for assistance with the transfer process.
              </p>
              <Button
                block
                type="primary"
                size="large"
                onClick={handleBankWithdraw}
              >
                Contact Support
              </Button>
            </div>
          </Card>
        )}
      </div>

      <SafeArea position="bottom" />
    </div>
  )
}
