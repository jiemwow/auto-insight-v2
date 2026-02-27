import React, { useState, useEffect } from 'react'
import { Card, Button, Input, Modal, Form, message, List, Space } from 'antd'
import { SaveOutlined, FolderOutlined, ShareOutlined } from '@ant-design/icons'

interface Project {
  id: number
  name: string
  description?: string
  updated_at: string
}

export function ProjectManager() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/v1/projects', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setProjects(data.data || [])
      }
    } catch (error) {
      console.error('获取项目失败', error)
    }
  }

  const saveProject = async (values: { name: string; description?: string }) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('access_token')
      // 获取当前筛选和图表配置
      const config = {
        filters: {}, // TODO: 从状态获取
        chart: {}, // TODO: 从状态获取
      }

      const response = await fetch('/api/v1/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: values.name,
          description: values.description,
          config,
        }),
      })

      if (response.ok) {
        message.success('保存成功')
        setIsModalOpen(false)
        form.resetFields()
        fetchProjects()
      } else {
        message.error('保存失败')
      }
    } catch (error) {
      message.error('网络错误')
    } finally {
      setLoading(false)
    }
  }

  const loadProject = async (projectId: number) => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(`/api/v1/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        // TODO: 恢复筛选和图表配置
        message.success('加载成功')
      }
    } catch (error) {
      message.error('加载失败')
    }
  }

  const shareProject = async (projectId: number) => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(`/api/v1/projects/${projectId}/share`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        // 复制分享链接到剪贴板
        navigator.clipboard.writeText(data.share_url)
        message.success('分享链接已复制')
      }
    } catch (error) {
      message.error('分享失败')
    }
  }

  return (
    <div>
      <Card
        title="我的分析项目"
        extra={
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={() => setIsModalOpen(true)}
          >
            保存当前分析
          </Button>
        }
      >
        <List
          dataSource={projects}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button key="load" onClick={() => loadProject(item.id)}>加载</Button>,
                <Button
                  key="share"
                  icon={<ShareOutlined />}
                  onClick={() => shareProject(item.id)}
                >
                  分享
                </Button>,
              ]}
            >
              <List.Item.Meta
                title={item.name}
                description={<span>{item.description} · {item.updated_at}</span>}
              />
            </List.Item>
          )}
        />
      </Card>

      <Modal
        title="保存分析项目"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form form={form} onFinish={saveProject} layout="vertical">
          <Form.Item
            label="项目名称"
            name="name"
            rules={[{ required: true, message: '请输入项目名称' }]}
          >
            <Input placeholder="请输入项目名称" />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input.TextArea placeholder="可选：添加项目描述" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
              </Button>
              <Button onClick={() => setIsModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
