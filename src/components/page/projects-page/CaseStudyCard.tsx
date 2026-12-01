"use client"

import type { IconDefinition } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { useReducedMotion } from "framer-motion"
import { useState, type ReactNode } from "react"

const CaseStudyCard = ({
  title,
  children,
  icon,
  description,
}: {
  title: string
  children: ReactNode
  icon: IconDefinition
  description: string
}) => {
  const [hovered, setHovered] = useState(false)
  const reduceMotion = useReducedMotion()

  return (
    <article
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      className="relative overflow-hidden rounded-3xl border border-slate-600/50 bg-linear-to-b from-black/20 to-black/30 p-6"
    >
      {hovered && !reduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
        >
          {children}
        </div>
      )}
      <div className="relative">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
          <FontAwesomeIcon icon={icon} aria-hidden="true" />
          {title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed">{description}</p>
      </div>
    </article>
  )
}

export default CaseStudyCard
