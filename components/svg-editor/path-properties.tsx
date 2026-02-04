"use client"

import { useEffect, useState, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Ruler, Palette, Hash } from "lucide-react"

interface PathElement {
  tagName: string
  index: number
  length: string
  id: string
  className: string
  stroke: string
  strokeWidth: string
  fill: string
  strokeDasharray: string
  strokeDashoffset: string
}

interface PathPropertiesProps {
  svgCode: string
  onSvgUpdate: (newSvg: string) => void
}

export function PathProperties({ svgCode, onSvgUpdate }: PathPropertiesProps) {
  const [pathElements, setPathElements] = useState<PathElement[]>([])
  const [editedProperties, setEditedProperties] = useState<Record<number, Partial<PathElement>>>({})

  const parsePathElements = useCallback(() => {
    if (!svgCode) {
      setPathElements([])
      return
    }

    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(svgCode, "image/svg+xml")
      const svg = doc.querySelector("svg")

      if (!svg) {
        setPathElements([])
        return
      }

      const elements = svg.querySelectorAll(
        "path, circle, ellipse, rect, line, polyline, polygon"
      )

      const parsed: PathElement[] = Array.from(elements).map((el, index) => {
        // Create a temporary element to get the total length
        let length = "N/A"
        try {
          // Create a temporary invisible SVG to calculate path length
          const tempSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
          tempSvg.style.position = "absolute"
          tempSvg.style.visibility = "hidden"
          const clonedEl = el.cloneNode(true) as SVGGeometryElement
          tempSvg.appendChild(clonedEl)
          document.body.appendChild(tempSvg)
          
          if (typeof clonedEl.getTotalLength === "function") {
            length = clonedEl.getTotalLength().toFixed(2)
          }
          
          document.body.removeChild(tempSvg)
        } catch {
          // getTotalLength not available for this element
        }

        return {
          tagName: el.tagName,
          index,
          length,
          id: el.getAttribute("id") || "",
          className: el.getAttribute("class") || "",
          stroke: el.getAttribute("stroke") || "none",
          strokeWidth: el.getAttribute("stroke-width") || "1",
          fill: el.getAttribute("fill") || "black",
          strokeDasharray: el.getAttribute("stroke-dasharray") || "none",
          strokeDashoffset: el.getAttribute("stroke-dashoffset") || "0",
        }
      })

      setPathElements(parsed)
      setEditedProperties({})
    } catch {
      setPathElements([])
    }
  }, [svgCode])

  useEffect(() => {
    parsePathElements()
  }, [parsePathElements])

  const handlePropertyChange = (
    index: number,
    property: keyof PathElement,
    value: string
  ) => {
    setEditedProperties((prev) => ({
      ...prev,
      [index]: {
        ...prev[index],
        [property]: value,
      },
    }))
  }

  const applyChanges = (index: number) => {
    const changes = editedProperties[index]
    if (!changes) return

    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(svgCode, "image/svg+xml")
      const svg = doc.querySelector("svg")

      if (!svg) return

      const elements = svg.querySelectorAll(
        "path, circle, ellipse, rect, line, polyline, polygon"
      )
      const element = elements[index]

      if (!element) return

      // Apply each changed property
      Object.entries(changes).forEach(([prop, value]) => {
        if (prop === "className") {
          if (value) {
            element.setAttribute("class", value)
          } else {
            element.removeAttribute("class")
          }
        } else if (prop !== "tagName" && prop !== "index" && prop !== "length") {
          if (value && value !== "none") {
            element.setAttribute(prop === "strokeWidth" ? "stroke-width" : 
              prop === "strokeDasharray" ? "stroke-dasharray" : 
              prop === "strokeDashoffset" ? "stroke-dashoffset" : prop, value)
          } else if (value === "none" || value === "") {
            element.removeAttribute(prop === "strokeWidth" ? "stroke-width" : 
              prop === "strokeDasharray" ? "stroke-dasharray" : 
              prop === "strokeDashoffset" ? "stroke-dashoffset" : prop)
          }
        }
      })

      const serializer = new XMLSerializer()
      const newSvgCode = serializer.serializeToString(svg)
      onSvgUpdate(newSvgCode)

      // Clear edited properties for this element
      setEditedProperties((prev) => {
        const updated = { ...prev }
        delete updated[index]
        return updated
      })
    } catch {
      // Error updating SVG
    }
  }

  const getCurrentValue = (index: number, property: keyof PathElement) => {
    const edited = editedProperties[index]?.[property]
    if (edited !== undefined) return edited
    return pathElements[index]?.[property] || ""
  }

  if (pathElements.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No stroke elements detected</p>
        <p className="text-sm mt-1">
          (path, circle, ellipse, rect, line, polyline, polygon)
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {pathElements.map((element, index) => (
        <div
          key={index}
          className="bg-card border border-border rounded-lg p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono uppercase">
                {element.tagName}
              </Badge>
              <span className="text-sm text-muted-foreground">#{index + 1}</span>
            </div>
            {element.length !== "N/A" && (
              <div className="flex items-center gap-1.5 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                <Ruler className="w-3 h-3" />
                <span className="font-mono">{element.length}</span>
              </div>
            )}
          </div>

          {/* ID & Class */}
          <div className="space-y-3 p-3 bg-secondary/30 rounded-md">
            <div className="flex items-center gap-2 text-xs text-primary mb-2">
              <Hash className="w-3 h-3" />
              <span>Selectors</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-muted-foreground">id</Label>
                <Input
                  value={getCurrentValue(index, "id")}
                  onChange={(e) =>
                    handlePropertyChange(index, "id", e.target.value)
                  }
                  placeholder="myElement"
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">class</Label>
                <Input
                  value={getCurrentValue(index, "className")}
                  onChange={(e) =>
                    handlePropertyChange(index, "className", e.target.value)
                  }
                  placeholder="animated spin"
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Stroke Properties */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-primary">
              <Palette className="w-3 h-3" />
              <span>Stroke Properties</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-muted-foreground">stroke</Label>
                <Input
                  value={getCurrentValue(index, "stroke")}
                  onChange={(e) =>
                    handlePropertyChange(index, "stroke", e.target.value)
                  }
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">stroke-width</Label>
                <Input
                  value={getCurrentValue(index, "strokeWidth")}
                  onChange={(e) =>
                    handlePropertyChange(index, "strokeWidth", e.target.value)
                  }
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">fill</Label>
                <Input
                  value={getCurrentValue(index, "fill")}
                  onChange={(e) =>
                    handlePropertyChange(index, "fill", e.target.value)
                  }
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">stroke-dasharray</Label>
                <Input
                  value={getCurrentValue(index, "strokeDasharray")}
                  onChange={(e) =>
                    handlePropertyChange(index, "strokeDasharray", e.target.value)
                  }
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="col-span-2">
                <Label className="text-xs text-muted-foreground">stroke-dashoffset</Label>
                <Input
                  value={getCurrentValue(index, "strokeDashoffset")}
                  onChange={(e) =>
                    handlePropertyChange(index, "strokeDashoffset", e.target.value)
                  }
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {editedProperties[index] && Object.keys(editedProperties[index]).length > 0 && (
            <Button
              onClick={() => applyChanges(index)}
              size="sm"
              className="w-full gap-2"
            >
              <Check className="w-4 h-4" />
              Apply Changes
            </Button>
          )}
        </div>
      ))}
    </div>
  )
}
