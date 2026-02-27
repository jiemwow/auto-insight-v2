import React, { useState, useEffect } from 'react'
import { Button, Dropdown, Space } from 'antd'
import {
  BgColorsOutlined,
  DesktopOutlined,
  MobileOutlined,
  TabletOutlined,
} from '@ant-design/icons'

const THEMES = [
  { key: 'techBlue', label: '科技蓝', color: '#1677ff' },
  { key: 'dark', label: '深邃黑', color: '#141414' },
  { key: 'warm', label: '暖色调', color: '#fa8c16' },
  { key: 'highContrast', label: '高对比', color: '#000000' },
]

export function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState('techBlue')

  useEffect(() => {
    // 应用主题
    const theme = THEMES.find((t) => t.key === currentTheme)
    if (theme) {
      document.documentElement.style.setProperty('--primary-color', theme.color)
    }
    localStorage.setItem('theme', currentTheme)
  }, [currentTheme])

  useEffect(() => {
    // 加载保存的主题
    const saved = localStorage.getItem('theme')
    if (saved) {
      setCurrentTheme(saved)
    }
  }, [])

  const themeItems = THEMES.map((theme) => ({
    key: theme.key,
    label: (
      <Space>
        <div
          style={{
            width: 16,
            height: 16,
            backgroundColor: theme.color,
            borderRadius: 4,
          }}
        />
        {theme.label}
      </Space>
    ),
    onClick: () => setCurrentTheme(theme.key),
  }))

  return (
    <Dropdown menu={{ items: themeItems }} placement="bottomRight">
      <Button icon={<BgColorsOutlined />}>主题</Button>
    </Dropdown>
  )
}

export function DevicePreview() {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  const deviceItems = [
    {
      key: 'desktop',
      icon: <DesktopOutlined />,
      label: '桌面端',
      onClick: () => setDevice('desktop'),
    },
    {
      key: 'tablet',
      icon: <TabletOutlined />,
      label: '平板',
      onClick: () => setDevice('tablet'),
    },
    {
      key: 'mobile',
      icon: <MobileOutlined />,
      label: '手机',
      onClick: () => setDevice('mobile'),
    },
  ]

  return (
    <Dropdown menu={{ items: deviceItems }} placement="bottomRight">
      <Button>
        {device === 'desktop' && <DesktopOutlined />}
        {device === 'tablet' && <TabletOutlined />}
        {device === 'mobile' && <MobileOutlined />}
      </Button>
    </Dropdown>
  )
}
