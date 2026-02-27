import React, { useState } from 'react'
import { Button, Dropdown, message } from 'antd'
import { DownloadOutlined, FileExcelOutlined, FileImageOutlined } from '@ant-design/icons'

interface ExportButtonProps {
  chartInstance?: any
  data?: any[]
}

export function ExportButton({ chartInstance, data }: ExportButtonProps) {
  const [loading, setLoading] = useState(false)

  const exportPNG = () => {
    if (!chartInstance) {
      message.error('图表未加载')
      return
    }

    const url = chartInstance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#fff',
    })

    const link = document.createElement('a')
    link.download = `chart_${Date.now()}.png`
    link.href = url
    link.click()

    message.success('图片已导出')
  }

  const exportExcel = async () => {
    if (!data || data.length === 0) {
      message.error('没有数据可导出')
      return
    }

    setLoading(true)
    try {
      // 调用后端导出 API
      const token = localStorage.getItem('access_token')
      const response = await fetch('/api/v1/export/excel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.download = `data_${Date.now()}.xlsx`
        link.href = url
        link.click()
        window.URL.revokeObjectURL(url)
        message.success('Excel 已导出')
      } else {
        message.error('导出失败')
      }
    } catch (error) {
      message.error('网络错误')
    } finally {
      setLoading(false)
    }
  }

  const items = [
    {
      key: 'png',
      icon: <FileImageOutlined />,
      label: '导出 PNG 图片',
      onClick: exportPNG,
    },
    {
      key: 'excel',
      icon: <FileExcelOutlined />,
      label: '导出 Excel',
      onClick: exportExcel,
    },
  ]

  return (
    <Dropdown menu={{ items }} placement="bottomRight">
      <Button icon={<DownloadOutlined />} loading={loading}>
        导出
      </Button>
    </Dropdown>
  )
}
