"use client"

import Link from "next/link"
import { useState, type ComponentProps } from "react"

// Visible navigation and project grids can otherwise prefetch most of the site.
export default function IntentLink({
  onPointerEnter,
  onFocus,
  prefetch,
  ...props
}: ComponentProps<typeof Link>) {
  const [interested, setInterested] = useState(false)

  return (
    <Link
      {...props}
      prefetch={prefetch ?? (interested ? null : false)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        setInterested(true)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        setInterested(true)
      }}
    />
  )
}
