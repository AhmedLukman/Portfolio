"use client"
import { Link, cn } from "@heroui/react"
import * as HoverCardPrimitive from "@radix-ui/react-hover-card"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react"
import Image, { getImageProps } from "next/image"
import React from "react"
import { preload } from "react-dom"

type Props = {
  children: React.ReactNode
  url: string
  className?: string
}

export const LinkPreview = ({ children, url, className }: Props) => {
  const width = 200
  const height = 125
  const params = new URLSearchParams({
    url,
    screenshot: "true",
    meta: "false",
    embed: "screenshot.url",
    colorScheme: "dark",
    "viewport.isMobile": "true",
    "viewport.deviceScaleFactor": "1",
    "viewport.width": String(width * 3),
    "viewport.height": String(height * 3),
  })
  const thumbnail = {
    src: `https://api.microlink.io/?${params}`,
    width,
    height,
  }
  const { props } = getImageProps({ ...thumbnail, alt: "preview image" })
  preload(props.src, {
    as: "image",
    imageSrcSet: props.srcSet,
    imageSizes: props.sizes,
    fetchPriority: "low",
  })
  const [isOpen, setOpen] = React.useState(false)

  const springConfig = { stiffness: 100, damping: 15 }
  const x = useMotionValue(0)

  const translateX = useSpring(x, springConfig)

  const handleMouseMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const targetRect = event.currentTarget.getBoundingClientRect()
    const eventOffsetX = event.clientX - targetRect.left
    const offsetFromCenter = (eventOffsetX - targetRect.width / 2) / 2 // Reduce the effect to make it subtle
    x.set(offsetFromCenter)
  }

  return (
    <HoverCardPrimitive.Root
      openDelay={50}
      closeDelay={100}
      onOpenChange={setOpen}
    >
      <HoverCardPrimitive.Trigger
        onMouseMove={handleMouseMove}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("text-black dark:text-white", className)}
        href={url}
      >
        {children}
      </HoverCardPrimitive.Trigger>

      <HoverCardPrimitive.Content
        className="origin-(--radix-hover-card-content-transform-origin)"
        side="top"
        align="center"
        sideOffset={10}
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.6 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                },
              }}
              exit={{ opacity: 0, y: 20, scale: 0.6 }}
              className="rounded-xl shadow-xl"
              style={{
                x: translateX,
              }}
            >
              <Link
                href={url}
                className="block! h-auto! w-fit! rounded-xl! border-2 border-transparent bg-white p-1 text-[0px]! no-underline! shadow-sm hover:border-neutral-200 dark:hover:border-neutral-800"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  {...thumbnail}
                  alt={props.alt}
                  loading="eager"
                  className="rounded-lg"
                />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Root>
  )
}
