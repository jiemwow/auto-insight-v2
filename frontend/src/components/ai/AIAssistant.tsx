import React, { useState } from 'react'
import { Card, Input, Button, List, Tag, message } from 'antd'
import { SendOutlined, BulbOutlined } from '@ant-design/icons'

interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  data?: any
}

const SUGGESTIONS = [
  '显示比亚迪各车型平均指导价',
  '过去12个月MPV销量前十',
  '新能源汽车市场份额变化趋势',
  'SUV和轿车销量对比',
]

export function AIAssistant() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: '你好！我是 AI 数据助手。你可以用自然语言描述你的分析需求，我会帮你生成相应的图表和数据。',
    },
  ])
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/v1/ai/parse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: input }),
      })

      if (response.ok) {
        const data = await response.json()
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: `已理解您的需求：${data.description || '生成数据查询'}`,
          data: data,
        }
        setMessages((prev) => [...prev, aiMessage])
      } else {
        message.error('解析失败，请重试')
      }
    } catch (error) {
      message.error('网络错误')
    } finally {
      setLoading(false)
    }
  }

  const applySuggestion = (suggestion: string) => {
    setInput(suggestion)
  }

  return (
    <div className="h-full flex flex-col">
      <Card title="AI 数据助手" className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto mb-4">
          <List
            dataSource={messages}
            renderItem={(item) => (
              <List.Item
                className={item.type === 'user' ? 'text-right' : 'text-left'}
              >
                <div
                  className={`inline-block max-w-[80%] p-3 rounded-lg ${
                    item.type === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  {item.content}
                  {item.data && (
                    <div className="mt-2">
                      <Button type="primary" size="small">
                        应用此查询
                      </Button>
                    </div>
                  )}
                </div>
              </List.Item>
            )}
          />
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-500 mb-2"><BulbOutlined /> 你可以这样问：</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <Tag
                key={suggestion}
                className="cursor-pointer"
                onClick={() => applySuggestion(suggestion)}
              >
                {suggestion}
              </Tag>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Input.TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="描述你的分析需求..."
            autoSize={{ minRows: 2, maxRows: 4 }}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={sendMessage}
            loading={loading}
          >
            发送
          </Button>
        </div>
      </Card>
    </div>
  )
}
