"use client"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Play, RotateCcw, Trash2, Sparkles, RefreshCw, Heart, Wand2 } from "lucide-react"

interface CssEditorProps {
  value: string
  onChange: (value: string) => void
  speed: number
  onSpeedChange: (speed: number) => void
  onApply: () => void
  onRestart: () => void
  onClear: () => void
  onLoadExample: (type: string) => void
}

const examples = [
  { id: "stroke", label: "Stroke Draw", icon: Wand2 },
  { id: "rotate", label: "Rotate", icon: RefreshCw },
  { id: "pulse", label: "Pulse", icon: Heart },
  { id: "morph", label: "Path Morph", icon: Sparkles },
]

export function CssEditor({
  value,
  onChange,
  speed,
  onSpeedChange,
  onApply,
  onRestart,
  onClear,
  onLoadExample,
}: CssEditorProps) {
  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex-1 relative">
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <div className="w-3 h-3 rounded-full bg-destructive/80" />
          <div className="w-3 h-3 rounded-full bg-chart-5/80" />
          <div className="w-3 h-3 rounded-full bg-chart-2/80" />
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Write your CSS animations here...
Example:
.animated {
  animation: rotate 2s infinite linear;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}`}
          spellCheck={false}
          className="w-full h-full min-h-[250px] bg-input border border-border rounded-lg p-4 pt-10 font-mono text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={onApply} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
          <Play className="w-4 h-4" />
          Apply
        </Button>
        <Button onClick={onRestart} variant="secondary" className="gap-2">
          <RotateCcw className="w-4 h-4" />
          Restart
        </Button>
        <Button onClick={onClear} variant="destructive" className="gap-2">
          <Trash2 className="w-4 h-4" />
          Clear
        </Button>
      </div>

      <div className="space-y-3 p-4 bg-secondary/50 rounded-lg border border-border">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Animation Speed</span>
          <span className="text-sm font-mono text-primary">{speed}x</span>
        </div>
        <Slider
          value={[speed]}
          onValueChange={([v]) => onSpeedChange(v)}
          min={0.25}
          max={3}
          step={0.25}
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-muted-foreground">Quick Examples</span>
        <div className="grid grid-cols-2 gap-2">
          {examples.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              onClick={() => onLoadExample(id)}
              variant="outline"
              size="sm"
              className="gap-2 justify-start border-border hover:bg-primary/10 hover:text-primary hover:border-primary/50"
            >
              <Icon className="w-4 h-4" />
              {label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
