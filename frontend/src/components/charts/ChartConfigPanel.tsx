import React, { useState } from 'react'
import { Card, Select, Radio, Space, Button } from 'antd'

const { Option } = Select

interface ChartConfig {
  type: 'bubble' | 'trend' | 'bar' | 'treemap' | 'pie'
  xAxis?: string
  yAxis?: string
  size?: string
  color?: string
  groupBy?: string
  aggregation: 'sum' | 'avg' | 'count' | 'max' | 'min'
  sortBy?: string
  sortOrder: 'asc' | 'desc'
}

interface ChartConfigPanelProps {
  config: ChartConfig
  onChange: (config: ChartConfig) => void
}

const FIELDS = [
  { value: 'sales_volume', label: '销量' },
  { value: 'insurance_volume', label: '上险量' },
  { value: 'price_avg', label: '平均价格' },
  { value: 'price_min', label: '最低价格' },
  { value: 'price_max', label: '最高价格' },
  { value: 'yoy_growth', label: '同比增长' },
  { value: 'mom_growth', label: '环比增长' },
]

const DIMENSIONS = [
  { value: 'brand', label: '品牌' },
  { value: 'model', label: '车型' },
  { value: 'manufacturer', label: '厂商' },
  { value: 'body_type', label: '车身形式' },
  { value: 'fuel_type', label: '能源类型' },
  { value: 'year', label: '年份' },
  { value: 'month', label: '月份' },
]

export function ChartConfigPanel({ config, onChange }: ChartConfigPanelProps) {
  const handleChange = (key: keyof ChartConfig, value: any) => {
    onChange({ ...config, [key]: value })
  }

  return (
    <Card title="图表配置" className="mb-4">
      <Space direction="vertical" className="w-full" size="middle">
        {/* 图表类型 */}
        <div>
          <label className="block text-sm font-medium mb-2">图表类型</label>
          <Radio.Group
            value={config.type}
            onChange={(e) => handleChange('type', e.target.value)}
            buttonStyle="solid"
          >
            <Radio.Button value="bubble">气泡图</Radio.Button>
            <Radio.Button value="trend">趋势图</Radio.Button>
            <Radio.Button value="bar">柱状图</Radio.Button>
            <Radio.Button value="treemap">树状图</Radio.Button>
            <Radio.Button value="pie">饼图</Radio.Button>
          </Radio.Group>
        </div>

        {/* X 轴 (气泡图、柱状图) */}
        {(config.type === 'bubble' || config.type === 'bar') && (
          <div>
            <label className="block text-sm font-medium mb-2">X 轴</label>
            <Select
              className="w-full"
              value={config.xAxis}
              onChange={(value) => handleChange('xAxis', value)}
              placeholder="选择 X 轴字段"
            >
              {FIELDS.map((field) => (
                <Option key={field.value} value={field.value}>{field.label}</Option>
              ))}
            </Select>
          </div>
        )}

        {/* Y 轴 (气泡图) */}
        {config.type === 'bubble' && (
          <div>
            <label className="block text-sm font-medium mb-2">Y 轴</label>
            <Select
              className="w-full"
              value={config.yAxis}
              onChange={(value) => handleChange('yAxis', value)}
              placeholder="选择 Y 轴字段"
            >
              {FIELDS.map((field) => (
                <Option key={field.value} value={field.value}>{field.label}</Option>
              ))}
            </Select>
          </div>
        )}

        {/* 气泡大小 (气泡图) */}
        {config.type === 'bubble' && (
          <div>
            <label className="block text-sm font-medium mb-2">气泡大小</label>
            <Select
              className="w-full"
              value={config.size}
              onChange={(value) => handleChange('size', value)}
              placeholder="选择气泡大小字段"
            >
              {FIELDS.map((field) => (
                <Option key={field.value} value={field.value}>{field.label}</Option>
              ))}
            </Select>
          </div>
        )}

        {/* 分组维度 */}
        <div>
          <label className="block text-sm font-medium mb-2">数据分组</label>
          <Select
            className="w-full"
            value={config.groupBy}
            onChange={(value) => handleChange('groupBy', value)}
            placeholder="选择分组维度"
          >
            {DIMENSIONS.map((dim) => (
              <Option key={dim.value} value={dim.value}>{dim.label}</Option>
            ))}
          </Select>
        </div>

        {/* 聚合方式 */}
        <div>
          <label className="block text-sm font-medium mb-2">聚合方式</label>
          <Radio.Group
            value={config.aggregation}
            onChange={(e) => handleChange('aggregation', e.target.value)}
          >
            <Radio.Button value="sum">求和</Radio.Button>
            <Radio.Button value="avg">平均</Radio.Button>
            <Radio.Button value="count">计数</Radio.Button>
            <Radio.Button value="max">最大</Radio.Button>
            <Radio.Button value="min">最小</Radio.Button>
          </Radio.Group>
        </div>

        {/* 排序 */}
        <div>
          <label className="block text-sm font-medium mb-2">排序</label>
          <Space>
            <Select
              value={config.sortBy}
              onChange={(value) => handleChange('sortBy', value)}
              placeholder="排序字段"
              style={{ width: 150 }}
            >
              {FIELDS.map((field) => (
                <Option key={field.value} value={field.value}>{field.label}</Option>
              ))}
            </Select>
            <Radio.Group
              value={config.sortOrder}
              onChange={(e) => handleChange('sortOrder', e.target.value)}
            >
              <Radio.Button value="desc">降序</Radio.Button>
              <Radio.Button value="asc">升序</Radio.Button>
            </Radio.Group>
          </Space>
        </div>
      </Space>
    </Card>
  )
}
