"use client"

import type { ReactNode } from "react"
import { useInView } from "react-intersection-observer"

export function MovingBorder({
  children,
  duration = 2000,
}: {
  children: ReactNode
  duration?: number
}) {
  const { ref, inView } = useInView()

  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0">
      <div
        className="absolute top-0 left-0 motion-safe:animate-[trace-border_linear_infinite]"
        style={{
          offsetPath: "inset(0 round 30%)",
          offsetRotate: "0deg",
          animationDuration: `${duration}ms`,
          animationPlayState: inView ? "running" : "paused",
        }}
      >
        {children}
      </div>
    </div>
  )
}
