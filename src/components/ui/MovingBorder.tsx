"use client"

import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
} from "motion/react"
import { useRef, type ReactNode } from "react"

export function MovingBorder({
  children,
  duration = 2000,
}: {
  children: ReactNode
  duration?: number
}) {
  const path = useRef<SVGRectElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const transform = useMotionTemplate`translate(${x}px, ${y}px) translate(-50%, -50%)`

  useAnimationFrame((time) => {
    if (!path.current) return
    const length = path.current.getTotalLength()
    if (!length) return
    const point = path.current.getPointAtLength(
      ((time % duration) / duration) * length,
    )
    x.set(point.x)
    y.set(point.y)
  })

  return (
    <>
      <svg
        aria-hidden="true"
        preserveAspectRatio="none"
        className="absolute h-full w-full"
        width="100%"
        height="100%"
      >
        <rect
          ref={path}
          fill="none"
          width="100%"
          height="100%"
          rx="30%"
          ry="30%"
        />
      </svg>
      <motion.div
        className="absolute top-0 left-0 inline-block"
        style={{ transform }}
      >
        {children}
      </motion.div>
    </>
  )
}
