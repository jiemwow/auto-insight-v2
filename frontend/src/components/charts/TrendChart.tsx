import React, { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface TrendChartProps {
  data: Array<{
    date: string
    value: number
    name: string
  }>
  title?: string
}

export function TrendChart({ data, title }: TrendChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (chartRef.current) {
      chartInstance.current = echarts.init(chartRef.current)
    }

    return () => {
      chartInstance.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!chartInstance.current || data.length === 0) return

    // 按名称分组数据
    const names = [...new Set(data.map((d) => d.name))]
    const dates = [...new Set(data.map((d) => d.date))].sort()

    const series = names.map((name) => ({
      name,
      type: 'line',
      smooth: true,
      data: dates.map((date) => {
        const item = data.find((d) => d.date === date && d.name === name)
        return item?.value || 0
      }),
      emphasis: {
        focus: 'series',
      },
    }))

    const option: EChartsOption = {
      title: title ? { text: title, left: 'center' } : undefined,
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: names,
        bottom: 0,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: title ? '15%' : '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates,
      },
      yAxis: {
        type: 'value',
      },
      series,
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
        },
        {
          start: 0,
          end: 100,
        },
      ],
    }

    chartInstance.current.setOption(option)
  }, [data, title])

  useEffect(() => {
    const handleResize = () => {
      chartInstance.current?.resize()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
}
