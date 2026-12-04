"use client"
import { MovingBorder } from "@/components/ui/MovingBorder"
import { RippleSurface } from "@/components/ui/Ripple"
import { cn } from "@heroui/react"
import Link from "next/link"
import type { ReactNode } from "react"

export function BorderButton({
  borderRadius = "1.75rem",
  children,
  containerClassName,
  borderClassName,
  duration,
  className,
  file,
}: {
  borderRadius?: string
  children: ReactNode
  containerClassName?: string
  borderClassName?: string
  duration?: number
  className?: string
  file: string
}) {
  return (
    <Link
      href={`/assets/files/${file}`}
      download={file}
      className={cn(
        "relative h-10 w-32 overflow-hidden bg-transparent p-px text-xl",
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
              "h-20 w-20 bg-[radial-gradient(var(--color-sky-500)_40%,transparent_60%)] opacity-[0.8]",
              borderClassName,
            )}
          />
        </MovingBorder>
      </div>

      <RippleSurface
        className={cn(
          "flex h-full w-full items-center justify-center overflow-hidden border border-slate-800 bg-slate-900/80 text-sm text-white antialiased backdrop-blur-xl",
          className,
        )}
        style={{
          borderRadius: `calc(${borderRadius} * 0.96)`,
        }}
      >
        {children}
      </RippleSurface>
    </Link>
  )
}
