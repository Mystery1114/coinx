import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  Card,
  List,
  Button,
  SafeArea
} from 'antd-mobile'
import {
  LeftOutline,
  CustomerServiceOutline,
  MessageOutline,
  PhoneOutline,
  MailOutline,
  RightOutline
} from 'antd-mobile-icons'

export default function Support() {
  const navigate = useNavigate()

  const supportOptions = [
    {
      icon: <MessageOutline />,
      title: 'Live Chat',
      description: 'Chat with our support team',
      onClick: () => window.open('https://t.me/support', '_blank')
    },
    {
      icon: <MailOutline />,
      title: 'Email Support',
      description: 'support@cryptoexchange.com',
      onClick: () => window.location.href = 'mailto:support@cryptoexchange.com'
    },
    {
      icon: <PhoneOutline />,
      title: 'Phone Support',
      description: '+1 (555) 123-4567',
      onClick: () => window.location.href = 'tel:+15551234567'
    }
  ]

  const faqItems = [
    {
      question: 'How do I deposit funds?',
      answer: 'You can deposit funds via crypto wallet or bank transfer. Go to Assets > Deposit to get started.'
    },
    {
      question: 'What are the trading fees?',
      answer: 'We charge a 0.1% fee per trade. There are no hidden fees or minimum deposit requirements.'
    },
    {
      question: 'How long do withdrawals take?',
      answer: 'Crypto withdrawals typically process within 30 minutes. Bank withdrawals may take 1-3 business days.'
    },
    {
      question: 'Is KYC required?',
      answer: 'KYC is recommended to unlock all features, but you can start trading with basic verification.'
    }
  ]

  return (
    <div className="page-container" style={{ background: '#fff', minHeight: '100vh' }}>
      <SafeArea position="top" />
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
      >
        Customer Support
      </NavBar>

      <div style={{ padding: '12px' }}>
        {/* Support Options */}
        <Card title="Contact Us" style={{ marginBottom: '16px' }}>
          <List>
            {supportOptions.map((option, index) => (
              <List.Item
                key={index}
                prefix={
                  <div style={{ fontSize: '24px', color: '#1677ff' }}>
                    {option.icon}
                  </div>
                }
                extra={<RightOutline style={{ color: '#999' }} />}
                onClick={option.onClick}
                description={option.description}
              >
                {option.title}
              </List.Item>
            ))}
          </List>
        </Card>

        {/* FAQ */}
        <Card title="Frequently Asked Questions">
          {faqItems.map((item, index) => (
            <div
              key={index}
              style={{
                padding: '16px 0',
                borderBottom: index < faqItems.length - 1 ? '1px solid #f0f0f0' : 'none'
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
                {item.question}
              </div>
              <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                {item.answer}
              </div>
            </div>
          ))}
        </Card>

        {/* Working Hours */}
        <Card style={{ marginTop: '16px' }}>
          <div style={{ textAlign: 'center' }}>
            <CustomerServiceOutline style={{ fontSize: '32px', color: '#1677ff', marginBottom: '12px' }} />
            <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
              24/7 Customer Support
            </div>
            <div style={{ fontSize: '14px', color: '#666' }}>
              Our team is available around the clock to assist you
            </div>
          </div>
        </Card>
      </div>

      <SafeArea position="bottom" />
    </div>
  )
}
