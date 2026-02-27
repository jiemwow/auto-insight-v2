import React, { useState } from 'react'
import { Form, Input, Button, Card, Steps, message } from 'antd'
import { useNavigate } from 'react-router-dom'

export function ForgotPassword() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const sendResetEmail = async (values: { email: string }) => {
    setLoading(true)
    try {
      // TODO: 调用发送重置邮件 API
      setEmail(values.email)
      message.success('重置邮件已发送，请查收')
      setCurrentStep(1)
    } catch (error) {
      message.error('发送失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (values: { password: string; confirmPassword: string }) => {
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }
    setLoading(true)
    try {
      // TODO: 调用重置密码 API
      message.success('密码重置成功，请登录')
      navigate('/login')
    } catch (error) {
      message.error('重置失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    {
      title: '验证邮箱',
      content: (
        <Form onFinish={sendResetEmail} layout="vertical">
          <Form.Item
            label="邮箱"
            name="email"
            rules={[{ required: true, type: 'email', message: '请输入有效的邮箱' }]}
          >
            <Input placeholder="请输入注册邮箱" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            发送重置邮件
          </Button>
        </Form>
      ),
    },
    {
      title: '重置密码',
      content: (
        <Form onFinish={resetPassword} layout="vertical">
          <Form.Item
            label="新密码"
            name="password"
            rules={[{ required: true, min: 8, message: '密码至少8位' }]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item
            label="确认密码"
            name="confirmPassword"
            rules={[{ required: true, message: '请确认密码' }]}
          >
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            重置密码
          </Button>
        </Form>
      ),
    },
  ]

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <Card title="忘记密码" className="w-full max-w-md">
        <Steps current={currentStep} className="mb-8">
          {steps.map((item) => (
            <Steps.Step key={item.title} title={item.title} />
          ))}
        </Steps>
        {steps[currentStep].content}
      </Card>
    </div>
  )
}
