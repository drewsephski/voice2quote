"use client"

import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react"
import { cn } from "cn"

export type SignaturePadHandle = { toDataURL: () => string; clear: () => void }
type Point = { x: number; y: number }

export function SignaturePad({ ref, onInkChange, disabled, className }: {
  ref?: Ref<SignaturePadHandle>
  onInkChange: (hasInk: boolean) => void
  disabled?: boolean
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Point[][]>([])
  const drawing = useRef(false)

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const ratio = canvas.clientWidth ? canvas.width / canvas.clientWidth : 1
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.lineWidth = 2.5
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.strokeStyle = "#111827"
    for (const stroke of strokes.current) {
      ctx.beginPath()
      stroke.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      if (stroke.length === 1) ctx.lineTo(stroke[0].x + 0.1, stroke[0].y)
      ctx.stroke()
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      redraw()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [redraw])

  useImperativeHandle(ref, () => ({
    toDataURL: () => canvasRef.current!.toDataURL("image/png"),
    clear: () => {
      strokes.current = []
      redraw()
      onInkChange(false)
    },
  }), [onInkChange, redraw])

  const point = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  return <canvas
    ref={canvasRef}
    role="img"
    aria-label="Signature box. Draw your signature with your finger or mouse."
    className={cn("h-44 w-full cursor-crosshair touch-none rounded-xl border-2 border-dashed border-border bg-white data-disabled:opacity-60", className)}
    data-disabled={disabled || undefined}
    onPointerDown={(event) => {
      if (disabled) return
      event.currentTarget.setPointerCapture(event.pointerId)
      drawing.current = true
      strokes.current.push([point(event)])
      redraw()
      onInkChange(true)
    }}
    onPointerMove={(event) => {
      if (!drawing.current) return
      strokes.current.at(-1)!.push(point(event))
      redraw()
    }}
    onPointerUp={() => { drawing.current = false }}
    onPointerCancel={() => { drawing.current = false }}
  />
}
