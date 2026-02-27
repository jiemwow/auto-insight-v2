import React, { useState, useEffect } from 'react'
import { Form, Input, Button, Card, message, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'

interface UserProfile {
  email: string
  name: string
  phone?: string
  avatar_url?: string
}

export function Profile() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<UserProfile | null>(null)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/v1/users/profile', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data)
        form.setFieldsValue(data)
      }
    } catch (error) {
      message.error('获取用户信息失败')
    }
  }

  const onFinish = async (values: Partial<UserProfile>) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/v1/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      })
      if (response.ok) {
        message.success('更新成功')
      } else {
        message.error('更新失败')
      }
    } catch (error) {
      message.error('网络错误')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card title="个人资料">
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item label="头像">
            <Upload name="avatar" listType="picture-circle" showUploadList={false}>
              <div>
                <UploadOutlined />
                <div className="mt-2">上传头像</div>
              </div>
            </Upload>
          </Form.Item>

          <Form.Item label="邮箱" name="email">
            <Input disabled />
          </Form.Item>

          <Form.Item
            label="昵称"
            name="name"
            rules={[{ max: 50, message: '昵称最多50个字符' }]}
          >
            <Input placeholder="请输入昵称" />
          </Form.Item>

          <Form.Item
            label="手机号"
            name="phone"
            rules={[{ pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存修改
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
