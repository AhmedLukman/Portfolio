"use client"
import { MovingBorder } from "@/components/ui/MovingBorder"
import { cn } from "@heroui/react"
import type { ReactNode } from "react"

export function BorderContainer({
  borderRadius = "1.75rem",
  children,
  containerClassName,
  borderClassName,
  duration,
  className,
}: {
  borderRadius?: string
  children: ReactNode
  containerClassName?: string
  borderClassName?: string
  duration?: number
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-transparent p-px text-xl md:col-span-2 md:row-span-1",
        containerClassName,
      )}
      style={{
        borderRadius,
      }}
    >
      <div
        className="absolute inset-0"
        style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}
      >
        <MovingBorder duration={duration}>
          <div
            className={cn(
              "h-20 w-20 bg-[radial-gradient(#CBACF9_40%,transparent_60%)] opacity-[0.8]",
              borderClassName,
            )}
          />
        </MovingBorder>
      </div>

      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center border border-slate-800 bg-slate-900/0 text-sm text-white antialiased backdrop-blur-xl",
          className,
        )}
        style={{
          borderRadius: `calc(${borderRadius} * 0.96)`,
        }}
      >
        {children}
      </div>
    </div>
  )
}
