'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface HeatmapData {
  date: string
  value: number
  label?: string
}

interface HeatmapProps {
  title: string
  description: string
  data: HeatmapData[]
  colorScale: 'green' | 'blue' | 'red' | 'purple'
  showLabels?: boolean
}

export function Heatmap({ title, description, data, colorScale, showLabels = true }: HeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapData | null>(null)

  const getColor = (value: number, max: number) => {
    const intensity = value / max
    switch (colorScale) {
      case 'green':
        return `rgba(34, 197, 94, ${intensity})`
      case 'blue':
        return `rgba(59, 130, 246, ${intensity})`
      case 'red':
        return `rgba(239, 68, 68, ${intensity})`
      case 'purple':
        return `rgba(168, 85, 247, ${intensity})`
      default:
        return `rgba(34, 197, 94, ${intensity})`
    }
  }

  const maxValue = Math.max(...data.map(d => d.value), 1)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Heatmap Grid */}
          <div className="grid grid-cols-7 gap-1">
            {data.map((cell, index) => (
              <div
                key={index}
                className="aspect-square rounded cursor-pointer transition-transform hover:scale-110"
                style={{
                  backgroundColor: getColor(cell.value, maxValue),
                  minHeight: '40px'
                }}
                onMouseEnter={() => setHoveredCell(cell)}
                onMouseLeave={() => setHoveredCell(null)}
              >
                {showLabels && (
                  <div className="h-full flex items-center justify-center">
                    <span className="text-xs font-medium text-white drop-shadow">
                      {cell.value}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Tooltip */}
          {hoveredCell && (
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-gray-900 text-white px-3 py-2 rounded-lg text-sm z-10 shadow-lg">
              <div className="font-medium">{hoveredCell.date}</div>
              <div>Value: {hoveredCell.value}</div>
              {hoveredCell.label && <div className="text-gray-300">{hoveredCell.label}</div>}
            </div>
          )}

          {/* Legend */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: getColor(0, maxValue) }} />
              <span className="text-xs text-gray-600">Low</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">High</span>
              <div className="w-4 h-4 rounded" style={{ backgroundColor: getColor(maxValue, maxValue) }} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
