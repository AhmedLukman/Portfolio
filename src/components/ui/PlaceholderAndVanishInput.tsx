"use client"

import { Button, cn } from "@heroui/react"
import type { ChatStatus } from "ai"
import { AnimatePresence, motion } from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"

type Particle = { x: number; y: number; r: number; color: string }

export function PlaceholdersAndVanishInput({
  placeholders,
  onSubmitAction,
  status,
}: {
  placeholders: string[]
  onSubmitAction: (input: string) => void
  status: ChatStatus
}) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0)

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startAnimation = useCallback(() => {
    if (intervalRef.current) return
    intervalRef.current = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length)
    }, 3000)
  }, [placeholders.length])
  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState !== "visible" && intervalRef.current) {
      clearInterval(intervalRef.current) // Clear the interval when the tab is not visible
      intervalRef.current = null
    } else if (document.visibilityState === "visible") {
      startAnimation() // Restart the interval when the tab becomes visible
    }
  }, [startAnimation])

  useEffect(() => {
    startAnimation()
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [handleVisibilityChange, startAnimation])

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState("")
  const [animating, setAnimating] = useState(false)

  const isSubmitDisabled =
    !value || animating || status === "streaming" || status === "submitted"

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitDisabled) return
    onSubmitAction(value)

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || !inputRef.current) {
      setValue("")
      return
    }

    // Only sample the single line of text when the vanish effect starts.
    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)
    const computedStyles = getComputedStyle(inputRef.current)

    const fontSize = parseFloat(computedStyles.getPropertyValue("font-size"))
    ctx.font = `${fontSize * 2}px ${computedStyles.fontFamily}`
    const headingColor = computedStyles.getPropertyValue("--color-heading")
    ctx.fillStyle = headingColor
    ctx.fillText(value, 16, 40)

    const pixels = ctx.getImageData(0, 0, width, height).data
    const particles: Particle[] = []
    let pos = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (!pixels[i + 3]) continue
      const x = (i / 4) % width
      pos = Math.max(pos, x)
      particles.push({
        x,
        y: Math.floor(i / 4 / width),
        r: 1,
        color: `rgba(${pixels[i]}, ${pixels[i + 1]}, ${pixels[i + 2]}, ${pixels[i + 3]})`,
      })
    }

    setAnimating(true)
    const animateFrame = () => {
      if (!canvasRef.current) return
      ctx.clearRect(pos, 0, width, height)
      let remaining = 0
      for (const particle of particles) {
        if (particle.x >= pos) {
          if (particle.r <= 0) continue
          particle.x += Math.random() > 0.5 ? 1 : -1
          particle.y += Math.random() > 0.5 ? 1 : -1
          particle.r -= 0.05 * Math.random()
          if (particle.x > pos) {
            ctx.strokeStyle = particle.color
            ctx.strokeRect(particle.x, particle.y, particle.r, particle.r)
          }
        }
        particles[remaining++] = particle
      }
      particles.length = remaining
      if (remaining > 0) {
        pos -= 8
        requestAnimationFrame(animateFrame)
      } else {
        setValue("")
        setAnimating(false)
      }
    }
    requestAnimationFrame(animateFrame)
  }

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (animating) return

    setValue(e.currentTarget.value)
  }

  return (
    <form
      className={cn(
        "relative mx-auto h-12 w-full max-w-xl overflow-hidden rounded-full border-2 border-blue-500 p-[1px] shadow-[0px_8px_25px_-5px_rgba(59,130,246,0.3),_0px_4px_12px_-2px_rgba(147,51,234,0.2)] transition-all duration-300 hover:shadow-[0px_12px_35px_-5px_rgba(59,130,246,0.4),_0px_6px_16px_-2px_rgba(147,51,234,0.3)]",
      )}
      onSubmit={handleSubmit}
    >
      <div
        className={cn(
          "relative h-full w-full rounded-2xl border border-white/10 backdrop-blur-xl transition-all duration-300",
          "bg-gradient-to-r from-slate-900/80 via-slate-800/80 to-slate-900/80",
          "shadow-[0_8px_32px_rgba(59,130,246,0.12),_0_4px_16px_rgba(147,51,234,0.08)]",
          value && "bg-slate-800/95",
        )}
      >
        {/* Subtle inner glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5" />

        <canvas
          width={800}
          height={80}
          className={cn(
            "pointer-events-none absolute top-[20%] left-2 origin-top-left scale-50 transform pr-20 text-base sm:left-8",
            !animating ? "opacity-0" : "opacity-100",
          )}
          ref={canvasRef}
        />
        <input
          onChange={handleInput}
          ref={inputRef}
          value={value}
          type="text"
          className={cn(
            "relative z-50 h-full w-full rounded-full border-none bg-transparent pr-20 pl-4 text-sm text-heading focus:ring-0 focus:outline-none sm:pl-10 sm:text-base",
            animating && "text-transparent",
          )}
        />

        <Button
          isDisabled={isSubmitDisabled}
          isIconOnly
          size="sm"
          type="submit"
          variant="tertiary"
          className={cn(
            "absolute top-1/2 right-2 z-50 flex h-8! w-8! min-w-8! -translate-y-1/2 items-center justify-center gap-0! overflow-hidden rounded-full bg-transparent! p-0! shadow-none transition-all duration-200 hover:scale-105 hover:bg-transparent! disabled:hover:scale-100",
            !isSubmitDisabled &&
              "bg-gradient-to-r from-blue-500/80 to-purple-600/80 shadow-lg!",
          )}
        >
          <motion.svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-0! h-4 w-4 text-heading"
          >
            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
            <motion.path
              d="M5 12l14 0"
              initial={{
                strokeDasharray: "50%",
                strokeDashoffset: "50%",
              }}
              animate={{
                strokeDashoffset: value ? 0 : "50%",
              }}
              transition={{
                duration: 0.3,
                ease: "linear",
              }}
            />
            <path d="M13 18l6 -6" />
            <path d="M13 6l6 6" />
          </motion.svg>
        </Button>

        <div className="pointer-events-none absolute inset-0 flex items-center rounded-full">
          <AnimatePresence mode="wait">
            {!value && (
              <motion.p
                initial={{
                  y: 5,
                  opacity: 0,
                }}
                key={`current-placeholder-${currentPlaceholder}`}
                animate={{
                  y: 0,
                  opacity: 1,
                }}
                exit={{
                  y: -15,
                  opacity: 0,
                }}
                transition={{
                  duration: 0.3,
                  ease: "linear",
                }}
                className="w-[calc(100%-2rem)] truncate pl-4 text-left text-sm font-normal !text-gray-400 sm:pl-12 sm:text-base"
              >
                {placeholders[currentPlaceholder]}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </form>
  )
}
