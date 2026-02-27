import React, { useState } from 'react'
import { Row, Col, Card } from 'antd'
import { FilterPanel } from '../components/filters/FilterPanel'
import { ChartConfigPanel } from '../components/charts/ChartConfigPanel'
import { BubbleChart } from '../components/charts/BubbleChart'
import { TrendChart } from '../components/charts/TrendChart'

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

interface FilterState {
  year?: number
  month?: number
  brand?: string[]
  bodyType?: string[]
  fuelType?: string[]
  priceRange?: [number, number]
}

// 模拟数据
const mockBubbleData = [
  { x: 20, y: 5000, size: 10000, name: '比亚迪 汉' },
  { x: 25, y: 8000, size: 15000, name: '特斯拉 Model 3' },
  { x: 15, y: 3000, size: 5000, name: '大众 朗逸' },
  { x: 30, y: 6000, size: 12000, name: '宝马 3系' },
  { x: 18, y: 4000, size: 8000, name: '丰田 凯美瑞' },
  { x: 22, y: 7000, size: 14000, name: '奔驰 C级' },
  { x: 12, y: 2000, size: 4000, name: '日产 轩逸' },
  { x: 28, y: 5500, size: 11000, name: '奥迪 A4L' },
]

const mockTrendData = [
  { date: '2024-01', value: 1000, name: '比亚迪' },
  { date: '2024-02', value: 1200, name: '比亚迪' },
  { date: '2024-03', value: 1100, name: '比亚迪' },
  { date: '2024-04', value: 1300, name: '比亚迪' },
  { date: '2024-01', value: 800, name: '特斯拉' },
  { date: '2024-02', value: 900, name: '特斯拉' },
  { date: '2024-03', value: 850, name: '特斯拉' },
  { date: '2024-04', value: 950, name: '特斯拉' },
]

export function Workbench() {
  const [filters, setFilters] = useState<FilterState>({})
  const [chartConfig, setChartConfig] = useState<ChartConfig>({
    type: 'bubble',
    xAxis: 'price_avg',
    yAxis: 'sales_volume',
    size: 'insurance_volume',
    aggregation: 'sum',
    sortOrder: 'desc',
  })

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters)
    // TODO: 根据筛选条件获取数据
  }

  const renderChart = () => {
    switch (chartConfig.type) {
      case 'bubble':
        return (
          <BubbleChart
            data={mockBubbleData}
            xAxisName="平均价格 (万元)"
            yAxisName="销量"
            title="车型销量气泡图"
          />
        )
      case 'trend':
        return <TrendChart data={mockTrendData} title="销量趋势" />
      default:
        return <div>图表类型开发中...</div>
    }
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
        {/* 左侧筛选面板 */}
        <Col xs={24} lg={6}>
          <FilterPanel onFilterChange={handleFilterChange} />
        </Col>

        {/* 中间图表区域 */}
        <Col xs={24} lg={12}>
          <Card title="数据可视化">{renderChart()}</Card>
        </Col>

        {/* 右侧配置面板 */}
        <Col xs={24} lg={6}>
          <ChartConfigPanel config={chartConfig} onChange={setChartConfig} />
        </Col>
      </Row>
    </div>
  )
}
