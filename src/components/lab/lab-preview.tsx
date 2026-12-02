import { Bloom } from "@/components/lab/color-swatch"
import { SeattleSketch } from "@/components/lab/seattle-sketch"
import { circlePaths, linePaths, roughPathInfos, roundedPolygonPath, ROUGH_OPTIONS } from "@/components/lab/rough"
import { RoughBox, RoughLine } from "@/components/ui/rough-ink"
import { DEFAULT_BLOOM } from "@/lib/bloom"
import { cn } from "@/lib/utils"

const homePaths = roughPathInfos(
  "M22 52 L68 14 L114 52 M32 46 L32 94 L56 94 L56 68 L80 68 L80 94 L104 94 L104 46",
  { ...ROUGH_OPTIONS, seed: 17, fill: "none", stroke: "currentColor" },
)
const folderPaths = roughPathInfos(
  roundedPolygonPath([
    { x: 12, y: 18 }, { x: 48, y: 18 }, { x: 62, y: 34 },
    { x: 124, y: 34 }, { x: 124, y: 94 }, { x: 12, y: 94 },
  ], 8),
  { ...ROUGH_OPTIONS, seed: 7, fill: "none", stroke: "currentColor" },
)
const controlPaths = [
  ...linePaths(14, 38, 126, 38, 41),
  ...circlePaths(82, 38, 20, 42),
  ...linePaths(46, 77, 88, 77, 43),
]

export function LabPreview({ id, active, compact = false }: { id: string; active: boolean; compact?: boolean }) {
  switch (id) {
    case "home":
      return (
        <svg width={compact ? 40 : 136} height={compact ? 32 : 108} viewBox="0 0 136 108" className={cn(active && compact && "ink-boil-on")}>
          <g fill="none" stroke="currentColor" strokeWidth={compact ? 3 : ROUGH_OPTIONS.strokeWidth} strokeLinecap="round">
            {homePaths.map((path, i) => <path key={i} d={path.d} />)}
          </g>
        </svg>
      )
    case "seattle":
      return <SeattleSketch raining={active} className={cn("w-40 [--lab-surface:var(--surface-raised)]", compact && "w-11 [--lab-surface:var(--surface)]")} />
    case "folder-lab":
      return (
        <svg width={compact ? 40 : 136} height={compact ? 32 : 108} viewBox="0 0 136 108" className={cn(active && compact && "ink-boil-on")}>
          <g fill="none" stroke="currentColor" strokeWidth={compact ? 3 : ROUGH_OPTIONS.strokeWidth} strokeLinecap="round">
            {folderPaths.map((path, i) => <path key={i} d={path.d} />)}
          </g>
        </svg>
      )
    case "type-pairing":
      return (
        <div className="flex items-baseline gap-2">
          <span className={cn("font-display text-6xl", compact && "text-xl", active && compact && "ink-boil-on")}>Aa</span>
          {!compact && <span className="text-4xl text-muted-foreground">Bb</span>}
        </div>
      )
    case "backgrounds":
      return (
        <div className={cn("flex gap-3", compact && "gap-1")}>
          {["var(--accent-yellow)", "var(--accent-blue)", "var(--accent-green)"].map((color, i) => (
            <div key={color} style={{ backgroundColor: color }} className={cn("relative size-12 rounded-lg", compact && "size-2.5 rounded-full", compact && active && "ink-boil-on")}>
              {!compact && <RoughBox seed={51 + i} />}
            </div>
          ))}
        </div>
      )
    case "motion":
      return (
        <div className={cn("flex w-32 flex-col gap-3", compact && "w-8 gap-0.5")}>
          {[61, 62, 63].map((seed) => <RoughLine key={seed} seed={seed} boil={active} bowing={2} />)}
        </div>
      )
    case "flower-lab":
      return <Bloom size={compact ? 36 : 112} radius={compact ? 15 : 46} shape={DEFAULT_BLOOM} fill="var(--accent-primary)" seed={7} centerHole spin={active} />
    case "watercolor-lab":
      return (
        <svg width={compact ? 40 : 136} height={compact ? 32 : 108} viewBox="0 0 136 108"
          className={cn(active && compact && "ink-boil-on")}>
          <path fill="var(--accent-rose)" opacity={0.6} d="M25 32 Q51 10 73 32 Q95 55 67 75 Q33 83 20 61 Q12 48 25 32" />
          <path fill="var(--accent-blue-wheel)" opacity={0.55} d="M61 43 Q81 24 105 44 Q123 65 99 85 Q73 97 58 71 Q48 53 61 43" />
          <path fill="var(--accent-yellow)" opacity={0.65} d="M50 28 Q77 12 91 34 Q103 53 83 67 Q60 78 45 58 Q35 40 50 28" />
          <path fill="none" stroke="currentColor" strokeWidth={0.8} opacity={0.6} d="M27 35 Q18 51 30 66 M93 80 Q105 76 109 62" />
        </svg>
      )
    case "text-boil":
      return <span className={cn("text-4xl font-bold", compact && "text-xl", active && "ink-boil-on")}>{compact ? "Aa" : "Hello."}</span>
    case "controls":
      return (
        <svg width={compact ? 40 : 140} height={compact ? 32 : 108} viewBox="0 0 140 108" className={cn(active && compact && "ink-boil-on")}>
          <g fill="none" stroke="currentColor" strokeWidth={compact ? 3 : ROUGH_OPTIONS.strokeWidth} strokeLinecap="round">
            {controlPaths.map((d, i) => <path key={i} d={d} />)}
          </g>
        </svg>
      )
    default:
      return <RoughLine className={compact ? "w-8" : "w-32"} />
  }
}
