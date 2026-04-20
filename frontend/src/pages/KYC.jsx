import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  NavBar,
  Form,
  Input,
  Button,
  Uploader,
  Toast,
  Card,
  SafeArea,
  SpinLoading
} from 'antd-mobile'
import { LeftOutline, PictureOutline } from 'antd-mobile-icons'
import { kycAPI } from '../utils/api'

export default function KYC() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [idCardFront, setIdCardFront] = useState([])
  const [idCardBack, setIdCardBack] = useState([])
  const [selfie, setSelfie] = useState([])
  const [kycStatus, setKycStatus] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchKYCStatus()
  }, [])

  const fetchKYCStatus = async () => {
    try {
      const response = await kycAPI.getStatus()
      if (response.success) {
        setKycStatus(response.data.status)
      }
    } catch (error) {
      console.error('Fetch KYC status error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const onFinish = async (values) => {
    if (idCardFront.length === 0 || idCardBack.length === 0 || selfie.length === 0) {
      Toast.show({ icon: 'fail', content: 'Please upload all required documents' })
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('idCardNumber', values.idCardNumber)
      formData.append('idCardAddress', values.idCardAddress)
      formData.append('idCardFront', idCardFront[0].file)
      formData.append('idCardBack', idCardBack[0].file)
      formData.append('selfie', selfie[0].file)

      const response = await kycAPI.submit(formData)
      
      if (response.success) {
        Toast.show({ icon: 'success', content: 'KYC submitted successfully' })
        setKycStatus('pending')
      }
    } catch (error) {
      Toast.show({ icon: 'fail', content: error.message || 'Failed to submit KYC' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="loading-container">
        <SpinLoading style={{ '--size': '48px' }} />
      </div>
    )
  }

  // Show status if already submitted or approved
  if (kycStatus === 'pending' || kycStatus === 'approved') {
    return (
      <div className="page-container" style={{ background: '#fff', minHeight: '100vh' }}>
        <SafeArea position="top" />
        <NavBar
          back={<LeftOutline />}
          onBack={() => navigate(-1)}
          style={{ '--height': '44px' }}
        >
          KYC Verification
        </NavBar>

        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: kycStatus === 'approved' ? '#e6f7e6' : '#fff7e6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              fontSize: '40px',
              color: kycStatus === 'approved' ? '#00b578' : '#fa8c16'
            }}
          >
            {kycStatus === 'approved' ? '✓' : '⏳'}
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>
            KYC {kycStatus === 'approved' ? 'Approved' : 'Under Review'}
          </h2>
          <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
            {kycStatus === 'approved'
              ? 'Your KYC has been approved. You now have full access to all features.'
              : 'Your KYC submission is being reviewed. This usually takes 1-2 business days.'}
          </p>
          <Button
            block
            style={{ marginTop: '32px' }}
            onClick={() => navigate('/profile')}
          >
            Back to Profile
          </Button>
        </div>

        <SafeArea position="bottom" />
      </div>
    )
  }

  return (
    <div className="page-container" style={{ background: '#fff', minHeight: '100vh' }}>
      <SafeArea position="top" />
      <NavBar
        back={<LeftOutline />}
        onBack={() => navigate(-1)}
        style={{ '--height': '44px' }}
      >
        KYC Verification
      </NavBar>

      <div style={{ padding: '20px' }}>
        <Card style={{ marginBottom: '20px' }}>
          <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
            Please complete KYC verification to unlock all features. Upload clear photos of your ID documents.
          </p>
        </Card>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          footer={
            <Button
              block
              type="primary"
              size="large"
              loading={isSubmitting}
              htmlType="submit"
              style={{ marginTop: '24px' }}
            >
              Submit KYC
            </Button>
          }
        >
          <Form.Item
            name="idCardNumber"
            label="ID Card Number"
            rules={[{ required: true, message: 'Please enter ID card number' }]}
          >
            <Input placeholder="Enter your ID card number" />
          </Form.Item>

          <Form.Item
            name="idCardAddress"
            label="ID Card Address"
            rules={[{ required: true, message: 'Please enter ID card address' }]}
          >
            <Input.TextArea
              placeholder="Enter address as shown on ID card"
              rows={3}
            />
          </Form.Item>

          <Form.Item label="ID Card Front" required>
            <Uploader
              value={idCardFront}
              onChange={setIdCardFront}
              upload={() => {}}
              maxCount={1}
              accept="image/*"
            >
              <div
                style={{
                  width: '100%',
                  height: '150px',
                  border: '2px dashed #d9d9d9',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999'
                }}
              >
                <PictureOutline style={{ fontSize: '32px', marginBottom: '8px' }} />
                <span>Upload ID Front</span>
              </div>
            </Uploader>
          </Form.Item>

          <Form.Item label="ID Card Back" required>
            <Uploader
              value={idCardBack}
              onChange={setIdCardBack}
              upload={() => {}}
              maxCount={1}
              accept="image/*"
            >
              <div
                style={{
                  width: '100%',
                  height: '150px',
                  border: '2px dashed #d9d9d9',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999'
                }}
              >
                <PictureOutline style={{ fontSize: '32px', marginBottom: '8px' }} />
                <span>Upload ID Back</span>
              </div>
            </Uploader>
          </Form.Item>

          <Form.Item label="Selfie with ID" required>
            <Uploader
              value={selfie}
              onChange={setSelfie}
              upload={() => {}}
              maxCount={1}
              accept="image/*"
            >
              <div
                style={{
                  width: '100%',
                  height: '150px',
                  border: '2px dashed #d9d9d9',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999'
                }}
              >
                <PictureOutline style={{ fontSize: '32px', marginBottom: '8px' }} />
                <span>Upload Selfie</span>
              </div>
            </Uploader>
          </Form.Item>
        </Form>
      </div>

      <SafeArea position="bottom" />
    </div>
  )
}
