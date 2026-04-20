import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  Tabs,
  Button,
  Input,
  Toast,
  Card,
  SafeArea,
  QRCode
} from 'antd-mobile'
import { LeftOutline, CopyOutline } from 'antd-mobile-icons'
import { walletAPI } from '../utils/api'
import { useWalletStore } from '../stores/walletStore'
import { copyToClipboard, generateQRCode } from '../utils/helpers'

export default function Deposit() {
  const navigate = useNavigate()
  const { depositAddress, fetchDepositAddress } = useWalletStore()
  const [activeTab, setActiveTab] = useState('crypto')
  const [amount, setAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    fetchDepositAddress('USDT')
  }, [])

  const handleCopyAddress = async () => {
    if (depositAddress?.address) {
      const success = await copyToClipboard(depositAddress.address)
      if (success) {
        Toast.show({ icon: 'success', content: 'Address copied' })
      }
    }
  }

  const handleBankDeposit = () => {
    navigate('/support')
    Toast.show({
      icon: 'success',
      content: 'Redirecting to customer support'
    })
  }

  const handleCryptoDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Toast.show({ icon: 'fail', content: 'Please enter amount' })
      return
    }

    setIsLoading(true)
    try {
      const response = await walletAPI.deposit({
        amount: parseFloat(amount),
        method: 'crypto',
        currency: 'USDT'
      })
      
      if (response.success) {
        Toast.show({ icon: 'success', content: 'Deposit initiated' })
        setAmount('')
      }
    } catch (error) {
      Toast.show({ icon: 'fail', content: error.message || 'Deposit failed' })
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
        Deposit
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
            {/* QR Code */}
            {depositAddress?.address && (
              <Card style={{ marginBottom: '20px', textAlign: 'center' }}>
                <div style={{ marginBottom: '16px' }}>
                  <img
                    src={generateQRCode(depositAddress.address)}
                    alt="QR Code"
                    style={{ width: '200px', height: '200px' }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px',
                    background: '#f5f5f5',
                    borderRadius: '8px'
                  }}
                >
                  <span
                    style={{
                      fontSize: '14px',
                      fontFamily: 'monospace',
                      wordBreak: 'break-all'
                    }}
                  >
                    {depositAddress.address}
                  </span>
                  <CopyOutline
                    style={{ fontSize: '20px', color: '#1677ff', cursor: 'pointer' }}
                    onClick={handleCopyAddress}
                  />
                </div>
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#999' }}>
                  Network: {depositAddress.network || 'TRC20'}
                </div>
              </Card>
            )}

            {/* Amount Input */}
            <Card title="Deposit Amount">
              <Input
                placeholder="Enter amount"
                type="number"
                value={amount}
                onChange={setAmount}
                style={{ '--font-size': '16px' }}
              />
              <Button
                block
                type="primary"
                size="large"
                loading={isLoading}
                onClick={handleCryptoDeposit}
                style={{ marginTop: '16px' }}
              >
                Confirm Deposit
              </Button>
            </Card>

            <Card style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                <p style={{ fontWeight: 600, marginBottom: '8px' }}>Important Notes:</p>
                <ul style={{ paddingLeft: '16px' }}>
                  <li>Only send USDT to this address</li>
                  <li>Double-check the address before sending</li>
                  <li>Deposits typically confirm within 10-30 minutes</li>
                  <li>Minimum deposit: No minimum</li>
                </ul>
              </div>
            </Card>
          </>
        ) : (
          <Card>
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏦</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '12px' }}>
                Bank Deposit
              </h3>
              <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
                For bank deposits, please contact our customer support team for assistance with the transfer process.
              </p>
              <Button
                block
                type="primary"
                size="large"
                onClick={handleBankDeposit}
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
