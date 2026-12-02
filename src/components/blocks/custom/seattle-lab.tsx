import { useMemo, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { SeattlePostcard } from "@/components/lab/seattle-postcard"
import { generateSeattle } from "@/components/lab/seattle-scene"
import { FadeInUp } from "@/components/ui/fade-in-up"
import { JustifiedParagraph } from "@/components/ui/justified-paragraph"
import { RoughBox } from "@/components/ui/rough-ink"

const SEATTLE_INITIAL = {
  aspectRatio: 44 / 64,
  glyph: (
    <svg viewBox="0 0 44 64" width="100%" height="100%" focusable="false" aria-hidden="true">
      <path fill="currentColor" d="M4 1 C14 -0.5 31 0 40 1 Q44 1 43 5 L42 10 Q42 13 38 13 L30 13 C29 24 30 40 29 51 L39 51 Q43 51 43 55 L44 60 Q44 64 40 64 C28 63 15 64 4 63 Q0 63 1 59 L1 55 Q1 51 5 51 L14 51 C15 39 14 25 15 13 L5 13 Q1 13 1 9 L0 5 Q0 1 4 1 Z" />
    </svg>
  ),
}

export function SeattleLab({ index }: { index: number; props?: Record<string, unknown> }) {
  const [seed, setSeed] = useState(1)
  const scene = useMemo(() => generateSeattle(seed), [seed])
  const reducedMotion = useReducedMotion()

  return (
    <article aria-label="Seattle: generative postcards" className="seattle-page">
     <div className="seattle-editorial">
       <FadeInUp i={index}>
         <h1 className="sr-only">A little Seattle</h1>
         <JustifiedParagraph deferred dropCap dropCapArtwork={SEATTLE_INITIAL} className="seattle-story">
           I started with the Space Needle and a little drizzle. Now I am drawing
           small postcards from Seattle. Every click brings a different skyline,
           a different mood, and more often than not, more rain.
         </JustifiedParagraph>
         <JustifiedParagraph deferred className="seattle-story">
           Brick shops, old towers and glass buildings gather around the Needle.
           There are striped awnings, little trees and someone who remembered
           an umbrella. The windows warm up as the day gets darker.
         </JustifiedParagraph>
         <motion.button
           type="button"
           onClick={() => setSeed((value) => value + 1)}
           whileTap={reducedMotion ? undefined : { scale: 0.97 }}
           className="seattle-generate"
           style={{ backgroundColor: scene.atmosphere.accent, color: scene.atmosphere.paper }}
         >
           <RoughBox seed={141} />
           <span>Draw me a little Seattle</span>
         </motion.button>
         <span className="sr-only" role="status">
           Postcard {seed}: {scene.atmosphere.name}, {scene.buildings.length} buildings.
         </span>
       </FadeInUp>
     </div>
     <FadeInUp i={index + 1}>
       <SeattlePostcard scene={scene} />
     </FadeInUp>
    </article>
  )
}
