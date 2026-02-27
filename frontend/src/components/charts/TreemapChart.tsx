import React, { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface TreemapChartProps {
  data: Array<{
    name: string
    value: number
    children?: Array<{ name: string; value: number }>
  }>
  title?: string
}

export function TreemapChart({ data, title }: TreemapChartProps) {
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
        formatter: (info: any) => {
          const value = info.value
          const treePathInfo = info.treePathInfo
          const treePath = treePathInfo.map((item: any) => item.name).join(' / ')
          return `${treePath}<br/>销量: ${value.toLocaleString()}`
        },
      },
      series: [
        {
          type: 'treemap',
          data: data,
          breadcrumb: { show: true },
          label: {
            show: true,
            formatter: '{b}<br/>{c}',
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 2,
            gapWidth: 2,
          },
          levels: [
            {
              itemStyle: {
                borderWidth: 0,
                gapWidth: 2,
              },
            },
            {
              itemStyle: {
                gapWidth: 1,
              },
            },
          ],
        },
      ],
    }

    chartInstance.current.setOption(option)
  }, [data, title])

  useEffect(() => {
    const handleResize = () => chartInstance.current?.resize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
}
