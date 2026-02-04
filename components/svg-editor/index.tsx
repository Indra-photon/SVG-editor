"use client"

import { useState, useCallback } from "react"
import { SvgCodeEditor } from "./svg-code-editor"
import { CssEditor } from "./css-editor"
import { PreviewPanel } from "./preview-panel"
import { PathProperties } from "./path-properties"
import { 
  Code2, 
  Eye, 
  Paintbrush, 
  Layers,
  Sparkles,
  Github,
  Zap
} from "lucide-react"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

const defaultSvg = [
  '<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">',
  '  <circle cx="100" cy="100" r="80"',
  '          fill="none"',
  '          stroke="#61dafb"',
  '          strokeWidth="4"',
  '          strokeDasharray="502.65"',
  '          strokeDashoffset="0"/>',
  '</svg>'
].join('\n')

const defaultCss = `/* Stroke Draw Animation */
circle {
  stroke-dasharray: 502.65;
  stroke-dashoffset: 502.65;
  animation: draw 2s ease-out forwards;
}

@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}

/* Target by class: Add class="spin" to your SVG element */
.spin {
  transform-origin: center;
  animation: rotate 3s infinite linear;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}`

const cssExamples: Record<string, string> = {
  stroke: `/* Stroke Draw Animation */
/* Add class="draw-me" to elements you want to animate */
.draw-me, circle, path {
  stroke-dasharray: 502.65;
  stroke-dashoffset: 502.65;
  animation: draw 3s ease-out forwards;
}

@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}`,
  rotate: `/* Rotate Animation */
/* Add class="spinner" or target all SVG children */
.spinner {
  transform-origin: center;
  animation: rotate 3s infinite linear;
}

svg > * {
  transform-origin: center;
  animation: rotate 3s infinite linear;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}`,
  pulse: `/* Pulse Animation */
/* Add id="pulse-element" or use class="pulse" */
#pulse-element, .pulse, circle, path {
  transform-origin: center;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
}`,
  morph: `/* Stroke Width Morph */
circle, path, .morph {
  animation: morph 2s ease-in-out infinite alternate;
}

@keyframes morph {
  from {
    stroke-width: 2;
    stroke: #61dafb;
  }
  to {
    stroke-width: 10;
    stroke: #f48771;
  }
}`,
}

export function SvgAnimationEditor() {
  const [svgCode, setSvgCode] = useState(defaultSvg)
  const [cssCode, setCssCode] = useState(defaultCss)
  const [appliedCss, setAppliedCss] = useState(defaultCss)
  const [speed, setSpeed] = useState(1)
  const [showGrid, setShowGrid] = useState(true)
  const [gridSize, setGridSize] = useState(20)
  const [bgColor, setBgColor] = useState("#ffffff")
  const [restartKey, setRestartKey] = useState(0)

  const handleApplyCss = useCallback(() => {
    setAppliedCss(cssCode)
  }, [cssCode])

  const handleRestart = useCallback(() => {
    setRestartKey((k) => k + 1)
  }, [])

  const handleClearCss = useCallback(() => {
    setCssCode("")
    setAppliedCss("")
  }, [])

  const handleLoadExample = useCallback((type: string) => {
    const example = cssExamples[type]
    if (example) {
      setCssCode(example)
      setAppliedCss(example)
    }
  }, [])

  const handleSvgUpdate = useCallback((newSvg: string) => {
    setSvgCode(newSvg)
  }, [])

  // Apply speed to animations via CSS variable
  const speedCss = `
    .svg-container * {
      animation-duration: calc(var(--base-duration, 1s) / ${speed}) !important;
    }
  `

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">SVG Animator</h1>
                <p className="text-xs text-muted-foreground">Live Animation Editor</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <Github className="w-5 h-5 text-muted-foreground" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Info Banner */}
      <div className="bg-primary/5 border-b border-primary/10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap className="w-4 h-4 text-primary" />
            <span>
              Paste your SVG code, write CSS animations, and see them in action in real-time!
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <style>{speedCss}</style>
        
        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-2 gap-6 mb-6">
          {/* Left Column - Editors */}
          <div className="space-y-6">
            {/* SVG Code Panel */}
            <div className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Code2 className="w-4 h-4 text-primary" />
                </div>
                <h2 className="font-semibold text-foreground">SVG Code</h2>
              </div>
              <SvgCodeEditor
                value={svgCode}
                onChange={setSvgCode}
                className="h-[300px]"
              />
            </div>

            {/* CSS Animation Panel */}
            <div className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Paintbrush className="w-4 h-4 text-primary" />
                </div>
                <h2 className="font-semibold text-foreground">CSS Animation Playground</h2>
              </div>
              <CssEditor
                value={cssCode}
                onChange={setCssCode}
                speed={speed}
                onSpeedChange={setSpeed}
                onApply={handleApplyCss}
                onRestart={handleRestart}
                onClear={handleClearCss}
                onLoadExample={handleLoadExample}
              />
            </div>
          </div>

          {/* Right Column - Preview */}
          <div className="bg-card border border-border rounded-xl p-4 h-fit sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Eye className="w-4 h-4 text-primary" />
              </div>
              <h2 className="font-semibold text-foreground">Live Preview</h2>
            </div>
            <PreviewPanel
              svgCode={svgCode}
              cssCode={appliedCss}
              showGrid={showGrid}
              onShowGridChange={setShowGrid}
              gridSize={gridSize}
              onGridSizeChange={setGridSize}
              bgColor={bgColor}
              onBgColorChange={setBgColor}
              restartKey={restartKey}
            />
          </div>
        </div>

        {/* Mobile Layout - Tabs */}
        <div className="lg:hidden">
          <Tabs defaultValue="svg" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="svg" className="gap-2">
                <Code2 className="w-4 h-4" />
                <span className="hidden sm:inline">SVG</span>
              </TabsTrigger>
              <TabsTrigger value="css" className="gap-2">
                <Paintbrush className="w-4 h-4" />
                <span className="hidden sm:inline">CSS</span>
              </TabsTrigger>
              <TabsTrigger value="preview" className="gap-2">
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Preview</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="svg" className="mt-0">
              <div className="bg-card border border-border rounded-xl p-4">
                <SvgCodeEditor
                  value={svgCode}
                  onChange={setSvgCode}
                  className="h-[400px]"
                />
              </div>
            </TabsContent>

            <TabsContent value="css" className="mt-0">
              <div className="bg-card border border-border rounded-xl p-4">
                <CssEditor
                  value={cssCode}
                  onChange={setCssCode}
                  speed={speed}
                  onSpeedChange={setSpeed}
                  onApply={handleApplyCss}
                  onRestart={handleRestart}
                  onClear={handleClearCss}
                  onLoadExample={handleLoadExample}
                />
              </div>
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <div className="bg-card border border-border rounded-xl p-4">
                <PreviewPanel
                  svgCode={svgCode}
                  cssCode={appliedCss}
                  showGrid={showGrid}
                  onShowGridChange={setShowGrid}
                  gridSize={gridSize}
                  onGridSizeChange={setGridSize}
                  bgColor={bgColor}
                  onBgColorChange={setBgColor}
                  restartKey={restartKey}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Path Properties Panel */}
        <div className="bg-card border border-border rounded-xl p-4 mt-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Layers className="w-4 h-4 text-primary" />
            </div>
            <h2 className="font-semibold text-foreground">Path Properties</h2>
            <span className="text-xs text-muted-foreground ml-2">
              Edit element attributes for animation
            </span>
          </div>
          <PathProperties svgCode={svgCode} onSvgUpdate={handleSvgUpdate} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 mt-8">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Built with Next.js, Tailwind CSS, and shadcn/ui
          </p>
        </div>
      </footer>
    </div>
  )
}
