import styles from "./BackgroundBeams.module.css"

export function BackgroundBeams() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      <div className={styles.beams}>
        {Array.from({ length: 18 }, (_, index) => {
          // Highlight every third curve. Each is offset by (7, -8) in beams.svg.
          const line = 2 + index * 3
          return (
            <span
              key={line}
              style={{
                left: `${((7 * line) / 696) * 100}%`,
                top: `${((-8 * line) / 316) * 100}%`,
                animationDuration: `${7 + (index % 5)}s`,
                animationDelay: `${-index * 2.317}s`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
