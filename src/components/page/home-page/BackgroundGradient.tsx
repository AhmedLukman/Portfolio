"use client"

import { cn } from "@heroui/react"
import { motion, useReducedMotion } from "motion/react"
import React from "react"
import { useInView } from "react-intersection-observer"

export const BackgroundGradient = ({
  children,
  className,
  containerClassName,
  animate = true,
}: {
  children?: React.ReactNode
  className?: string
  containerClassName?: string
  animate?: boolean
}) => {
  const { ref, inView } = useInView()
  const reduceMotion = useReducedMotion()
  const gradientClassName = cn(
    "h-full bg-[radial-gradient(circle_farthest-side_at_0_100%,#7b61ff,transparent),radial-gradient(circle_farthest-side_at_100%_0,#7b61ff,transparent),radial-gradient(circle_farthest-side_at_100%_100%,#ffc414,transparent),radial-gradient(circle_farthest-side_at_0_0,#1ca0fb,#141316)]",
    animate && "w-[400%] bg-size-[100%_400%] bg-position-[0%_50%]",
  )

  // Slide the pre-painted gradient instead of repainting its background every frame.
  const gradient =
    animate && inView && !reduceMotion ? (
      <motion.div
        className={gradientClassName}
        animate={{
          transform: ["translateX(0%)", "translateX(-75%)", "translateX(0%)"],
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
    ) : (
      <div className={gradientClassName} />
    )

  return (
    <div ref={ref} className={cn("group relative p-[4px]", containerClassName)}>
      <div className="absolute inset-0 z-1 overflow-hidden rounded-3xl opacity-60 blur-xl transition-opacity duration-500 group-hover:opacity-100">
        {gradient}
      </div>
      <div className="absolute inset-0 z-1 overflow-hidden rounded-3xl">
        {gradient}
      </div>

      <div className={cn("relative z-10", className)}>{children}</div>
    </div>
  )
}
