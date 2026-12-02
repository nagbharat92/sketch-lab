import { memo, useId, useMemo, useSyncExternalStore } from "react"
import type { CSSProperties, PointerEvent } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import { useBoilSeed } from "@/hooks/use-boil-seed"
import { roughPathInfos, ROUGH_OPTIONS } from "./rough"
import type { RoughPathInfo } from "./rough"
import { sceneRandom } from "./bloom-garden"
import { buildingArtwork, postcardNeedle, streetArtwork } from "./seattle-geometry"
import type { SeattleMark } from "./seattle-geometry"
import type { SeattleScene } from "./seattle-scene"
import "./seattle-postcard.css"

const motionQuery = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
const motionSnapshot = () => window.matchMedia(motionQuery).matches
function subscribeMotion(callback: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener("change", callback)
  return () => query.removeEventListener("change", callback)
}

function Paths({ paths }: { paths: RoughPathInfo[] }) {
  return paths.map((path, i) => (
    <path key={i} d={path.d} stroke={path.stroke} fill={path.fill ?? "none"} strokeWidth={path.strokeWidth} />
  ))
}

type PrintedMark = { paths: RoughPathInfo[]; opacity: number }

function printMarks(marks: SeattleMark[], seed: number): PrintedMark[] {
  return marks.map((mark, i) => ({
    opacity: mark.opacity,
    paths: mark.sketch
      ? roughPathInfos(mark.d, {
        ...ROUGH_OPTIONS, seed: seed + i * 17, stroke: mark.stroke, fill: mark.fill,
        strokeWidth: mark.weight, fillStyle: "solid", roughness: 0.75,
        bowing: 0.35, disableMultiStroke: true, preserveVertices: true,
      })
      : [{ d: mark.d, stroke: mark.stroke, fill: mark.fill, strokeWidth: mark.weight }],
  }))
}

function Marks({ marks }: { marks: PrintedMark[] }) {
  return marks.map((mark, i) => <g key={i} opacity={mark.opacity}><Paths paths={mark.paths} /></g>)
}

function Needle({ scene, animated }: { scene: SeattleScene; animated: boolean }) {
  const seed = useBoilSeed(81, animated)
  const frames = useMemo(() => Array.from({ length: 8 }, (_, i) =>
    printMarks(postcardNeedle(scene.atmosphere), 81 + i),
  ), [scene.atmosphere])
  return (
    <g transform={`translate(${scene.needleX} 0)`} strokeLinecap="round" strokeLinejoin="round" data-postcard-needle="">
      <Marks marks={frames[seed - 81]} />
    </g>
  )
}

const City = memo(function City({ scene, layer }: { scene: SeattleScene; layer: "city" | "street" }) {
  const buildings = useMemo(() => scene.buildings.filter((building) => building.layer === layer).map((building, i) => ({
    building,
    marks: printMarks(buildingArtwork(building, scene.atmosphere, scene.seed), scene.seed + 310 + i),
  })), [scene, layer])
  return (
    <g strokeLinecap="round" strokeLinejoin="round" data-postcard-city={layer}>
      {buildings.map(({ building, marks }) => (
        <g key={building.id} data-building={building.family}>
          <Marks marks={marks} />
          {building.shop && (
            <text x={building.x + building.width / 2} y={building.base - 30} textAnchor="middle"
              className="postcard-shop-sign" fill={scene.atmosphere.ink}>{building.shop}</text>
          )}
        </g>
      ))}
    </g>
  )
})

const Street = memo(function Street({ scene }: { scene: SeattleScene }) {
  const marks = useMemo(() => printMarks(streetArtwork(scene), scene.seed + 1300), [scene])
  return <g strokeLinecap="round" strokeLinejoin="round" data-postcard-street=""><Marks marks={marks} /></g>
})

const Backdrop = memo(function Backdrop({ scene }: { scene: SeattleScene }) {
  const marks = useMemo(() => {
    const random = sceneRandom(scene.seed, "seattle-distant-ink")
    return printMarks(scene.distant.map(({ x, width: w, top: y, step: r }) => ({
      d: `M${x} 349 V${y + r} h${w * 0.23} V${y} h${w * 0.46} v${r} h${w * 0.31} V349 Z`,
      fill: scene.atmosphere.distant, stroke: scene.atmosphere.ink,
      weight: 0.6, opacity: 0.4 + random() * 0.2, sketch: true,
    })), scene.seed + 1100)
  }, [scene])
  return <g data-postcard-horizon=""><Marks marks={marks} /></g>
})

const Rain = memo(function Rain({ scene, clipId }: { scene: SeattleScene; clipId: string }) {
  const paths = useMemo(() => scene.drops.map((drop, i) => roughPathInfos(
    `M0 0 l${scene.wind * drop.length} ${drop.length}`,
    { ...ROUGH_OPTIONS, seed: scene.seed + 610 + i, stroke: scene.atmosphere.rain,
      fill: "none", strokeWidth: 1, roughness: 0.65, disableMultiStroke: true },
  )), [scene])
  return (
    <g strokeLinecap="round">
      <g clipPath={`url(#${clipId})`}>
        {scene.drops.map((drop, i) => (
          <g key={i} transform={`translate(${drop.x} 54)`}>
            <g className="postcard-rain" style={{
              animationDuration: `${drop.duration}s`, animationDelay: `${drop.delay}s`,
              "--drop-drift": `${scene.wind * 343}px`, "--drop-opacity": drop.opacity,
              "--drop-rest-x": `${scene.wind * drop.y}px`, "--drop-rest-y": `${drop.y}px`,
            } as CSSProperties}>
              <Paths paths={paths[i]} />
            </g>
          </g>
        ))}
      </g>
      {scene.drops.filter((_, i) => i % 8 === 0).map((drop, i) => (
        <g key={i} transform={`translate(${Math.max(58, Math.min(660, drop.x + scene.wind * 343))} 403)`}>
          <ellipse className="postcard-splash" rx="5" ry="1.6" fill="none" stroke={scene.atmosphere.rain}
            style={{ animationDuration: `${drop.duration}s`, animationDelay: `${drop.delay}s` }} />
        </g>
      ))}
    </g>
  )
})

export function SeattlePostcard({ scene }: { scene: SeattleScene }) {
  const animated = useSyncExternalStore(subscribeMotion, motionSnapshot, () => false)
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const rotateX = useSpring(tiltX, { stiffness: 100, damping: 22 })
  const rotateY = useSpring(tiltY, { stiffness: 100, damping: 22 })
  const id = useId().replace(/:/g, "")
  const palette = scene.atmosphere
  const paper = useMemo(() => roughPathInfos("M10 12 L708 9 L711 487 L12 491 Z", {
    ...ROUGH_OPTIONS, seed: 910, stroke: palette.ink, fill: palette.paper,
    fillStyle: "solid", roughness: 1.3, strokeWidth: 0.65, disableMultiStroke: true,
  }), [palette])
  const fibers = useMemo(() => {
    const random = sceneRandom(91, "seattle-paper-fibres")
    return Array.from({ length: 150 }, () => {
      const x = 18 + random() * 680, y = 17 + random() * 465
      return `M${x} ${y} l${0.4 + random() * 1.2} ${random() * 0.7}`
    }).join(" ")
  }, [])
  const wash = "M40 53 Q136 49 209 52 T384 50 T569 54 L676 51 L673 149 Q678 207 674 275 L676 394 Q638 401 585 398 T456 400 T319 397 T173 399 L43 397 Q39 349 43 294 L40 198 Q44 120 40 53 Z"
  const rest = () => { tiltX.set(0); tiltY.set(0) }
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (!animated || event.pointerType !== "mouse") return
    const bounds = event.currentTarget.getBoundingClientRect()
    tiltX.set(Math.max(-7, Math.min(7, (0.5 - (event.clientY - bounds.top) / bounds.height) * 14)))
    tiltY.set(Math.max(-7, Math.min(7, ((event.clientX - bounds.left) / bounds.width - 0.5) * 14)))
  }
  return (
    <figure className="seattle-postcard" onPointerMove={follow} onPointerLeave={rest} onPointerCancel={rest}>
      <motion.div style={{ rotateX: animated ? rotateX : 0, rotateY: animated ? rotateY : 0 }}>
        <svg viewBox="0 0 720 500" role="img" aria-labelledby={`postcard-title-${id} postcard-description-${id}`}
          className="seattle-postcard-art" data-animated={animated} data-scene-seed={scene.seed}>
          <title id={`postcard-title-${id}`}>A little Seattle: {palette.name.toLowerCase()}</title>
          <desc id={`postcard-description-${id}`}>A detailed Space Needle above layered brick shops, stepped towers and glass buildings. Street trees, a bicycle and a tiny umbrella in the rain. A warm-paper Seattle postcard.</desc>
          <defs>
            <clipPath id={`postcard-clip-${id}`}><path d={wash} /></clipPath>
          </defs>
          <Paths paths={paper} />
          <path d={wash} fill={palette.sky} />
          <g clipPath={`url(#postcard-clip-${id})`}>
            <path d="M42 339 Q178 317 320 336 T678 326 V402 H42 Z" fill={palette.paper} opacity="0.25" />
            <Backdrop scene={scene} />
            <City scene={scene} layer="city" />
            <Needle scene={scene} animated={animated} />
            <City scene={scene} layer="street" />
          </g>
          <Street scene={scene} />
          <Rain scene={scene} clipId={`postcard-clip-${id}`} />
          <g transform="rotate(-3 61 110)">
            <text x="62" y="78" className="postcard-greeting" fill={palette.ink}>GREETINGS FROM</text>
            <text x="58" y="137" className="postcard-lettering" fill={palette.accent}>Seattle</text>
            <path d="M62 149 Q150 145 260 149" stroke={palette.accent} strokeWidth="1.3" fill="none" />
            <text x="66" y="166" className="postcard-location" fill={palette.ink}>THE EMERALD CITY</text>
          </g>
          <path d={fibers} stroke={palette.ink} strokeWidth="0.6" opacity="0.12" fill="none" />
          <g fill={palette.ink}>
            <text x="52" y="444" className="postcard-caption">Wish you were here.</text>
            <text x="54" y="465" className="postcard-note">{palette.name.toLowerCase()} / Washington / no. {String(scene.seed).padStart(3, "0")}</text>
          </g>
          <g transform="rotate(5 640 444) translate(615 417)" stroke={palette.accent} fill="none" strokeWidth="1">
            <path d="M0 0 H49 V56 H0 Z" strokeDasharray="2 3" strokeWidth="2" />
            <path d="M4 4 H45 V52 H4 Z" />
            <path d="M23 11 v5 M11 21 Q24 16 38 21 Q24 27 11 21 Z M17 26 Q24 38 17 46 M32 26 Q25 38 32 46 M24 27 V46" />
            <text x="25" y="12" textAnchor="middle" className="postcard-stamp-label" fill={palette.accent} stroke="none">PNW</text>
            <path d="M-42 18 a17 17 0 1 0 34 0 a17 17 0 1 0 -34 0 M-39 18 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 M-32 11 Q-8 3 15 11 M-32 18 Q-8 10 15 18 M-32 25 Q-8 17 15 25" opacity="0.45" />
          </g>
        </svg>
      </motion.div>
    </figure>
  )
}
