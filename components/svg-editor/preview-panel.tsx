"use client"

import { useEffect, useRef, useCallback } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Grid3X3 } from "lucide-react"

interface PreviewPanelProps {
  svgCode: string
  cssCode: string
  showGrid: boolean
  onShowGridChange: (show: boolean) => void
  gridSize: number
  onGridSizeChange: (size: number) => void
  bgColor: string
  onBgColorChange: (color: string) => void
  restartKey: number
}

const bgColors = [
  { value: "#ffffff", label: "White" },
  { value: "#f0f0f0", label: "Light Gray" },
  { value: "#1a1a2e", label: "Dark Blue" },
  { value: "#0d0d0d", label: "Black" },
  { value: "transparent", label: "Transparent" },
]

export function PreviewPanel({
  svgCode,
  cssCode,
  showGrid,
  onShowGridChange,
  gridSize,
  onGridSizeChange,
  bgColor,
  onBgColorChange,
  restartKey,
}: PreviewPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const drawGrid = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = container.offsetWidth
    canvas.height = container.offsetHeight

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (!showGrid) return

    // Grid lines
    ctx.strokeStyle = "rgba(97, 218, 251, 0.15)"
    ctx.lineWidth = 1

    // Vertical lines
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()

      if (x > 0 && x % (gridSize * 2) === 0) {
        ctx.fillStyle = "rgba(97, 218, 251, 0.5)"
        ctx.font = "10px monospace"
        ctx.fillText(x.toString(), x + 2, 12)
      }
    }

    // Horizontal lines
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()

      if (y > 0 && y % (gridSize * 2) === 0) {
        ctx.fillStyle = "rgba(97, 218, 251, 0.5)"
        ctx.font = "10px monospace"
        ctx.fillText(y.toString(), 2, y + 12)
      }
    }

    // Axis lines
    ctx.strokeStyle = "rgba(97, 218, 251, 0.4)"
    ctx.lineWidth = 2

    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, canvas.height)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(canvas.width, 0)
    ctx.stroke()
  }, [showGrid, gridSize])

  useEffect(() => {
    drawGrid()
    window.addEventListener("resize", drawGrid)
    return () => window.removeEventListener("resize", drawGrid)
  }, [drawGrid])

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Switch
            id="show-grid"
            checked={showGrid}
            onCheckedChange={onShowGridChange}
          />
          <Label htmlFor="show-grid" className="text-sm flex items-center gap-1.5 cursor-pointer">
            <Grid3X3 className="w-4 h-4" />
            Grid
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <Label htmlFor="grid-size" className="text-sm text-muted-foreground">
            Size:
          </Label>
          <Input
            id="grid-size"
            type="number"
            value={gridSize}
            onChange={(e) => onGridSizeChange(Number(e.target.value))}
            min={5}
            max={100}
            className="w-16 h-8 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Label htmlFor="bg-color" className="text-sm text-muted-foreground">
            Background:
          </Label>
          <Select value={bgColor} onValueChange={onBgColorChange}>
            <SelectTrigger className="w-32 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {bgColors.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded border border-border"
                      style={{ backgroundColor: value === "transparent" ? "transparent" : value }}
                    />
                    {label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Preview Container */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-[300px] rounded-lg border border-border overflow-hidden"
        style={{ 
          backgroundColor: bgColor === "transparent" ? "transparent" : bgColor,
          backgroundImage: bgColor === "transparent" 
            ? "repeating-conic-gradient(#1a1a2e 0% 25%, #252540 0% 50%) 50% / 20px 20px" 
            : "none"
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none z-10"
        />
        <div 
          className="relative z-0 w-full h-full flex items-center justify-center p-4"
        >
          <style>{cssCode}</style>
          {svgCode ? (
            <div 
              key={restartKey}
              dangerouslySetInnerHTML={{ __html: svgCode }} 
              className="svg-container"
            />
          ) : (
            <div className="text-muted-foreground text-sm">
              Paste SVG code to preview
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
