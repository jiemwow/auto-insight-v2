import React, { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface BubbleChartProps {
  data: Array<{
    x: number
    y: number
    size: number
    name: string
    color?: string
  }>
  xAxisName?: string
  yAxisName?: string
  title?: string
}

export function BubbleChart({ data, xAxisName = 'X轴', yAxisName = 'Y轴', title }: BubbleChartProps) {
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
    if (!chartInstance.current) return

    const option: EChartsOption = {
      title: title ? { text: title, left: 'center' } : undefined,
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          return `${params.data.name}<br/>${xAxisName}: ${params.data.value[0]}<br/>${yAxisName}: ${params.data.value[1]}<br/>大小: ${params.data.value[2]}`
        },
      },
      grid: {
        left: '10%',
        right: '10%',
        bottom: '10%',
        top: title ? '15%' : '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        name: xAxisName,
        nameLocation: 'middle',
        nameGap: 30,
        splitLine: {
          lineStyle: {
            type: 'dashed',
          },
        },
      },
      yAxis: {
        type: 'value',
        name: yAxisName,
        nameLocation: 'middle',
        nameGap: 40,
        splitLine: {
          lineStyle: {
            type: 'dashed',
          },
        },
      },
      series: [
        {
          type: 'scatter',
          symbolSize: function (data: number[]) {
            return Math.sqrt(data[2]) * 2
          },
          data: data.map((item) => ({
            name: item.name,
            value: [item.x, item.y, item.size],
            itemStyle: {
              color: item.color,
              opacity: 0.7,
            },
          })),
          emphasis: {
            focus: 'series',
            itemStyle: {
              opacity: 1,
              borderColor: '#333',
              borderWidth: 2,
            },
          },
        },
      ],
      dataZoom: [
        { type: 'inside', xAxisIndex: 0 },
        { type: 'inside', yAxisIndex: 0 },
      ],
    }

    chartInstance.current.setOption(option)
  }, [data, xAxisName, yAxisName, title])

  // 响应式
  useEffect(() => {
    const handleResize = () => {
      chartInstance.current?.resize()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
}
