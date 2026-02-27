import React, { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface BarChartProps {
  data: Array<{
    name: string
    value: number
  }>
  title?: string
  horizontal?: boolean
}

export function BarChart({ data, title, horizontal = false }: BarChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (chartRef.current) {
      chartInstance.current = echarts.init(chartRef.current)
    }
    return () => chartInstance.current?.dispose()
  }, [])

  useEffect(() => {
    if (!chartInstance.current) return

    const option: EChartsOption = {
      title: title ? { text: title, left: 'center' } : undefined,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      grid: {
        left: horizontal ? '15%' : '3%',
        right: '4%',
        bottom: horizontal ? '3%' : '15%',
        top: title ? '15%' : '10%',
        containLabel: true,
      },
      xAxis: {
        type: horizontal ? 'value' : 'category',
        data: horizontal ? undefined : data.map((d) => d.name),
      },
      yAxis: {
        type: horizontal ? 'category' : 'value',
        data: horizontal ? data.map((d) => d.name) : undefined,
      },
      series: [
        {
          type: 'bar',
          data: data.map((d) => d.value),
          itemStyle: {
            borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0],
          },
          label: {
            show: true,
            position: horizontal ? 'right' : 'top',
          },
        },
      ],
      dataZoom: horizontal
        ? [{ type: 'inside', yAxisIndex: 0 }]
        : [{ type: 'inside', xAxisIndex: 0 }],
    }

    chartInstance.current.setOption(option)
  }, [data, title, horizontal])

  useEffect(() => {
    const handleResize = () => chartInstance.current?.resize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
}
