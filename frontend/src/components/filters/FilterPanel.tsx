import React, { useState, useEffect } from 'react'
import { Card, Select, DatePicker, Slider, Button, Space, Tag } from 'antd'
import type { Dayjs } from 'dayjs'

const { Option } = Select
const { RangePicker } = DatePicker

interface FilterState {
  year?: number
  month?: number
  brand?: string[]
  bodyType?: string[]
  fuelType?: string[]
  priceRange?: [number, number]
}

interface FilterPanelProps {
  onFilterChange: (filters: FilterState) => void
}

export function FilterPanel({ onFilterChange }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterState>({})
  const [options, setOptions] = useState({
    brands: ['比亚迪', '特斯拉', '大众', '丰田', '本田', '日产', '宝马', '奔驰'],
    bodyTypes: ['轿车', 'SUV', 'MPV', '跑车'],
    fuelTypes: ['纯电', '插混', '增程', '燃油'],
  })

  const handleChange = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const clearFilters = () => {
    setFilters({})
    onFilterChange({})
  }

  const activeFilterCount = Object.values(filters).filter(v => v && (Array.isArray(v) ? v.length > 0 : true)).length

  return (
    <Card title="数据筛选" className="mb-4">
      <Space direction="vertical" className="w-full" size="middle">
        {/* 年份选择 */}
        <div>
          <label className="block text-sm font-medium mb-2">年份</label>
          <Select
            placeholder="选择年份"
            allowClear
            className="w-full"
            value={filters.year}
            onChange={(value) => handleChange('year', value)}
          >
            {[2024, 2023, 2022].map((year) => (
              <Option key={year} value={year}>{year}年</Option>
            ))}
          </Select>
        </div>

        {/* 月份选择 */}
        <div>
          <label className="block text-sm font-medium mb-2">月份</label>
          <Select
            placeholder="选择月份"
            allowClear
            className="w-full"
            value={filters.month}
            onChange={(value) => handleChange('month', value)}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
              <Option key={month} value={month}>{month}月</Option>
            ))}
          </Select>
        </div>

        {/* 品牌多选 */}
        <div>
          <label className="block text-sm font-medium mb-2">品牌</label>
          <Select
            mode="multiple"
            placeholder="选择品牌"
            allowClear
            className="w-full"
            value={filters.brand}
            onChange={(value) => handleChange('brand', value)}
          >
            {options.brands.map((brand) => (
              <Option key={brand} value={brand}>{brand}</Option>
            ))}
          </Select>
        </div>

        {/* 车身形式 */}
        <div>
          <label className="block text-sm font-medium mb-2">车身形式</label>
          <Select
            mode="multiple"
            placeholder="选择车身形式"
            allowClear
            className="w-full"
            value={filters.bodyType}
            onChange={(value) => handleChange('bodyType', value)}
          >
            {options.bodyTypes.map((type) => (
              <Option key={type} value={type}>{type}</Option>
            ))}
          </Select>
        </div>

        {/* 能源类型 */}
        <div>
          <label className="block text-sm font-medium mb-2">能源类型</label>
          <Select
            mode="multiple"
            placeholder="选择能源类型"
            allowClear
            className="w-full"
            value={filters.fuelType}
            onChange={(value) => handleChange('fuelType', value)}
          >
            {options.fuelTypes.map((type) => (
              <Option key={type} value={type}>{type}</Option>
            ))}
          </Select>
        </div>

        {/* 价格区间 */}
        <div>
          <label className="block text-sm font-medium mb-2">价格区间 (万元)</label>
          <Slider
            range
            min={0}
            max={100}
            value={filters.priceRange || [0, 100]}
            onChange={(value) => handleChange('priceRange', value)}
          />
          <div className="text-sm text-gray-500">
            {filters.priceRange ? `${filters.priceRange[0]} - ${filters.priceRange[1]} 万` : '0 - 100 万'}
          </div>
        </div>

        {/* 清除筛选 */}
        {activeFilterCount > 0 && (
          <Button onClick={clearFilters} block>
            清除全部筛选 ({activeFilterCount})
          </Button>
        )}
      </Space>
    </Card>
  )
}
