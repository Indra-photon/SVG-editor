"use client"

import { cn } from "@/lib/utils"

interface SvgCodeEditorProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export function SvgCodeEditor({ value, onChange, className }: SvgCodeEditorProps) {
  return (
    <div className={cn("relative h-full", className)}>
      <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
        <div className="w-3 h-3 rounded-full bg-destructive/80" />
        <div className="w-3 h-3 rounded-full bg-chart-5/80" />
        <div className="w-3 h-3 rounded-full bg-chart-2/80" />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste your SVG code here..."
        spellCheck={false}
        className="w-full h-full bg-input border border-border rounded-lg p-4 pt-10 font-mono text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
      />
    </div>
  )
}
