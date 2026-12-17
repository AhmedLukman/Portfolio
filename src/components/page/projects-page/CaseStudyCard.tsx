"use client"

import type { Project } from "@/lib/types"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { useReducedMotion } from "motion/react"
import dynamic from "next/dynamic"
import { useState } from "react"

const CanvasRevealEffect = dynamic(
  () => import("./CanvasRevealEffect").then((mod) => mod.CanvasRevealEffect),
  { ssr: false },
)

const CaseStudyCard = ({
  title,
  colors,
  icon,
  description,
}: Project["caseStudy"][number]) => {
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
          <CanvasRevealEffect
            animationSpeed={4}
            containerClassName="rounded-3xl overflow-hidden"
            colors={colors}
            dotSize={2}
          />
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
