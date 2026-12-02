import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Droplets, Shuffle, Undo2 } from "lucide-react"
import { RoughBox } from "@/components/ui/rough-ink"
import { RoughSlider } from "@/components/lab/rough-slider"
import { JustifiedParagraph } from "@/components/ui/justified-paragraph"
import { roughPathInfos, ROUGH_OPTIONS } from "@/components/lab/rough"
import { WatercolorCanvas } from "@/components/lab/watercolor-canvas"
import { useBloomVisibility } from "@/hooks/use-bloom-visibility"
import { useBoilSeed } from "@/hooks/use-boil-seed"
import {
  generateWatercolorScene, MAX_WATERCOLOR_DABS, watercolorOutline, WATERCOLOR_PALETTES,
  WATERCOLOR_SIZE, WATERCOLOR_STUDIES, type WatercolorDab, type WatercolorStudy,
} from "@/components/lab/watercolor-scene"
import type { WatercolorResponse } from "@/components/lab/watercolor-paint"
import { createWatercolorClient } from "@/components/lab/watercolor-client"
import "@/components/lab/watercolor.css"

export function WatercolorLab() {
  const [seed, setSeed] = useState(1)
  const [study, setStudy] = useState<WatercolorStudy>("Petal party")
  const [water, setWater] = useState(60)
  const [pigment, setPigment] = useState(62)
  const [palette, setPalette] = useState(0)
  const [ink, setInk] = useState(true)
  const [dabs, setDabs] = useState<WatercolorDab[]>([])
  const [response, setResponse] = useState<WatercolorResponse>()
  const [canvasError, setCanvasError] = useState<string>()
  const clientRef = useRef<ReturnType<typeof createWatercolorClient> | null>(null)
  const nextDab = useRef(0)
  const currentKey = useRef("")
  const scene = useMemo(() => generateWatercolorScene(seed, study, dabs), [seed, study, dabs])
  const paintedScene = response && "paint" in response ? response.scene : scene
  const key = useMemo(() => JSON.stringify({ seed, study, water, pigment, dabs }), [seed, study, water, pigment, dabs])
  const { ref, active } = useBloomVisibility()
  const inkSeed = useBoilSeed(seed * 19, active && ink)
  const linework = useMemo(() => {
    const paths = [...paintedScene.ink, ...paintedScene.shapes.filter((shape) => shape.outline).map((shape) => watercolorOutline(shape.points, false))]
    return paths.flatMap((d, i) => roughPathInfos(d, {
      ...ROUGH_OPTIONS, seed: inkSeed + i, roughness: 0.65, bowing: 0.4, strokeWidth: 1.25,
      stroke: "currentColor", fill: "none", disableMultiStroke: true,
    }))
  }, [paintedScene, inkSeed])

  useEffect(() => {
    const worker = new Worker(new URL("../../lab/watercolor.worker.ts", import.meta.url), { type: "module" })
    const client = createWatercolorClient(worker, (data) => {
      if (data.key === currentKey.current) setResponse(data)
    })
    clientRef.current = client
    return () => {
      client.close()
      clientRef.current = null
    }
  }, [])

  useEffect(() => {
    currentKey.current = key
    const timer = window.setTimeout(() => clientRef.current?.submit({ key, scene, water, pigment }), 90)
    return () => window.clearTimeout(timer)
  }, [key, scene, water, pigment])

  const reportCanvasError = useCallback((error: Error) => setCanvasError(error.message), [])
  const ready = response?.key === key && "paint" in response
  const error = canvasError || (response?.key === key && "error" in response ? response.error : undefined)
  const paint = response && "paint" in response ? response.paint : undefined

  const remix = () => {
    setSeed((value) => value + 1)
    setDabs([])
  }
  return (
    <article className="watercolor-page" aria-label="Watercolor Lab">
      <header className="watercolor-intro">
        <div>
          <span className="watercolor-eyebrow"><Droplets size={15} aria-hidden="true" /> Watercolor Lab</span>
          <h1>Just add water.</h1>
          <JustifiedParagraph justify={false} className="watercolor-story">
            A little pigment. A lot of lovely accidents. Let the colour wander,
            then give it a line to hold on to.
          </JustifiedParagraph>
        </div>
        <button type="button" onClick={remix} className="watercolor-remix ink-boil-parent">
          <RoughBox seed={216} /><Shuffle size={17} aria-hidden="true" />
          <span>Make a happy accident</span>
        </button>
      </header>

      <div className="watercolor-toolbar">
        <div className="watercolor-tabs" role="group" aria-label="Painting study">
          {WATERCOLOR_STUDIES.map((name) => (
            <button type="button" key={name} aria-pressed={study === name} onClick={() => { setStudy(name); setDabs([]) }}>
              {name}
            </button>
          ))}
        </div>
        <div className="watercolor-palettes" role="group" aria-label="Pigment palette">
          {WATERCOLOR_PALETTES.map((colors, i) => (
            <button type="button" key={colors.name} aria-label={colors.name} title={colors.name}
              aria-pressed={palette === i} onClick={() => setPalette(i)}>
              <svg viewBox="0 0 64 26" width="64" height="26" aria-hidden="true">
                {[colors.petal, colors.sun, colors.leaf].map((color, j) =>
                  <path key={j} fill={color} opacity={0.8} d={`M${j * 19 + 4} 6 q8 -5 14 2 q6 7 -2 12 q-10 5 -15 -3 q-3 -6 3 -11`} />)}
              </svg>
              <span className="watercolor-palette-name">{colors.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={ref} className="watercolor-paper-wrap">
        <button type="button" className="watercolor-paper" aria-label="Add a splash to the painting"
          aria-describedby="watercolor-hint" aria-busy={!ready && !error}
          onClick={(event) => {
            const id = nextDab.current++
            if (event.detail === 0) {
              setDabs((previous) => [...previous.slice(-(MAX_WATERCOLOR_DABS - 1)), { x: 480, y: 320, id }])
            } else {
              const box = event.currentTarget.getBoundingClientRect()
              const point = {
                id,
                x: Math.max(35, Math.min(925, (event.clientX - box.left) / box.width * WATERCOLOR_SIZE.width)),
                y: Math.max(35, Math.min(605, (event.clientY - box.top) / box.height * WATERCOLOR_SIZE.height)),
              }
              setDabs((previous) => [...previous.slice(-(MAX_WATERCOLOR_DABS - 1)), point])
            }
          }}>
          <WatercolorCanvas paint={paint} palette={palette} seed={paintedScene.seed} onError={reportCanvasError} />
          <svg viewBox={`0 0 ${WATERCOLOR_SIZE.width} ${WATERCOLOR_SIZE.height}`} className="watercolor-ink"
            aria-hidden="true" style={{ opacity: ink ? 0.55 : 0 }}>
            <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              {linework.map((path, i) => <path key={i} d={path.d} strokeWidth={path.strokeWidth} />)}
            </g>
          </svg>
          <span className="watercolor-paper-note" aria-hidden="true">a study in letting go</span>
          <span className="watercolor-number" aria-hidden="true">no. {String(seed).padStart(3, "0")}</span>
        </button>
        {!ready && !error && <span role="status" className="watercolor-working">Mixing a little colour...</span>}
      </div>
      <div className="watercolor-caption">
        <p id="watercolor-hint">Tap the paper. Leave a little colour behind.</p>
        <button type="button" disabled={!dabs.length} onClick={() => setDabs((previous) => previous.slice(0, -1))}>
          <Undo2 size={14} aria-hidden="true" /> Undo splash
        </button>
      </div>
      {error && <p role="alert" className="watercolor-error">{error}</p>}

      <div className="watercolor-controls">
        <RoughSlider label="Water" value={water} min={0} max={100} onChange={setWater}
          format={(value) => value < 30 ? "Almost dry" : value < 70 ? "A little loose" : "Let it wander"} seed={220} />
        <RoughSlider label="Pigment" value={pigment} min={0} max={100} onChange={setPigment}
          format={(value) => value < 30 ? "A whisper" : value < 70 ? "Just enough" : "Feeling bold"} seed={221} />
        <button type="button" aria-pressed={ink} onClick={() => setInk((value) => !value)} className="watercolor-ink-toggle">
          <span className="watercolor-toggle-mark" aria-hidden="true">{ink ? "+" : "-"}</span>
          <span>{ink ? "With a little ink" : "Just the colour"}</span>
        </button>
      </div>
      <footer className="watercolor-credit">
        Translucent layers, not a blur. Inspired by{" "}
        <a href="https://www.tylerxhobbs.com/words/a-guide-to-simulating-watercolor-paint-with-generative-art"
          target="_blank" rel="noopener noreferrer">Tyler Hobbs</a>, painted with{" "}
        <a href="https://github.com/32bitkid/watercolorizer" target="_blank" rel="noopener noreferrer">Watercolorizer</a>.
      </footer>
      <span className="sr-only" role="status">{ready ? `${study}, painting ${seed}, ${WATERCOLOR_PALETTES[palette].name}, ${dabs.length} added splashes.` : ""}</span>
    </article>
  )
}
