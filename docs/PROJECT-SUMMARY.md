# Sketch Lab: project report and agent handoff

Updated: October 7, 2026.

## Executive summary

Sketch Lab is Bharat Nag's collection of experiments in hand-drawn interfaces, not a portfolio. Its most developed experiment, Bloom, evolved from a configurable flower into a flat 2D generative garden presented as an interactive magazine spread.

The approved garden, editorial experience and code consolidation are published in commit `f1cf6e0` on `main`. GitHub Pages deployment completed successfully on October 2, 2026. This report records the current product and the decisions behind it; earlier experiments are not instructions to restore removed features.

| Reference | Location |
| --- | --- |
| Repository | https://github.com/nagbharat92/sketch-lab |
| Live site | https://nagbharat92.github.io/sketch-lab/ |
| Live Bloom | https://nagbharat92.github.io/sketch-lab/#/flower-lab |
| Local development | `http://localhost:5190/` |
| Published release | `f1cf6e0` - Build a tokenized generative Bloom garden |

The repository was renamed from `portfolio`, retaining its history. Do not assume the old Pages URL redirects. This expanded handoff is a subsequent documentation update, not part of the published commit above.

## Local Bloom play-panel update (October 7)

The current local Bloom build treats plant editing as a playful toy rather than
an explanatory inspector. Each plant panel has a short name, visual choices,
sliders, Surprise, and Reset when edited. Clicking outside or pressing Escape
returns to the garden; there is no Done button. Instructional hints, inspector
explanations and composition-role labels are removed; the opening prose and
drawn slab initial remain.

The measured intro stays mounted, including while invisible, so returning and
resizing do not rebuild the drop cap. Panel entry uses a 220ms fade/lift with a
20ms lead-in; the heading, controls and actions enter with a small stagger,
finishing within 240ms. Outgoing content fades/lifts over 120ms and becomes inert
immediately. Exit retention follows the opacity transition, including
interruption and reduced-motion cancellation. Plant zoom, return and sticker
transitions remain 240ms.

Panels are content-sized and centred, with actions 20px below the controls
instead of stretched to the bottom of the column. Short desktop windows scroll
the controls while keeping the heading and actions visible. Small screens use
the existing stacked page layout. Choice feedback is limited to small lifts,
presses and selected-state settling; Surprise retains its existing animation.

The shared wind value no longer inherits through individual SVG paths.
`useGardenGust` distributes it only to swaying groups, preserving the wind,
selected-plant tracking and ink motion without whole-garden restyling.
These changes are local only; they are not part of the published release above.

## What changed at the project level

The project moved away from portfolio identity and case-study content toward an approachable sketchbook of experiments. Portfolio biography, the old social-links row, email-copy interaction and Browser Notifications case study were removed. Historical material remains in `docs/archive/`.

The eight labs are Strokes, Type, Colour, Motion, Bloom, Controls, Wobble and Seattle. Most remain control-driven experiments; Bloom deliberately follows a different, editorial interaction model.

Home now has a personal introduction, a prominent invitation to Bloom and eight illustrated lab cards. It does not show the Explore menu. Lab pages use an illustrated Explore drawer with a Home row, concise hints and active-preview motion.

Seattle supplies the personal signature: a rough-drawn Space Needle, quiet skyline, animated drizzle, heart credit and profile links. Home retains the repository link. The drawer uses a compact version and runs its signature animation only while open. Light/dark themes and the established Chango/Cause font pairing remain.

## How Bloom evolved

| Phase | Main outcome |
| --- | --- |
| Single-flower playground | Shape choices, colour selection, precise controls, reset and surprise made the original bloom explorable. |
| Illustrated spread | The framed preview became an unboxed botanical scene beside the page content. Existing site fonts replaced experimental editorial typography. |
| Connected garden | Leaves, buds and flower heads were attached to actual stem curves. Supporting flowers, monsteras, variegated foliage, grasses, rocks and a ladybird gave the scene character. |
| Living-garden variation | Seeded leaf silhouettes, stem growth, petal families, pollen textures, variegation, lighting moods, motion and ground accents replaced repeated identical primitives. |
| Generative composition | Fixed flower/monstera counts and anchors became variable casts, bounded planting zones and king/general/soldier/commoner proportions. |
| Readability refinement | Larger, closer supporting flowers; fuller regular leaves; fewer monsteras with stronger height contrast; and foliage budgets improved the silhouette. |
| Botanical vein refinement | Several rejected vein experiments led to shape-guided, curved, tapered venation and monstera openings positioned between major veins. |
| Interactive magazine | All visible tuning controls were removed. Two personal paragraphs, a slab-serif initial and one generation button became the experience. |
| Consolidation and release | Tokens, composition, geometry, state and rendering were separated while preserving approved seeded output, then committed and published. |

The process was deliberately visual and iterative. More randomness did not consistently improve the art; coherent relationships and readable silhouettes did.

## Current garden system

### Cast and composition

Each generated scene contains **4-6 flowers and 4-5 monsteras**. One flower remains the focal king. Generals, soldiers and commoners establish supporting size and height tiers. These are internal composition roles, not visible UI labels.

Role ranges couple bloom size, stem height/thickness, monstera length/fullness and maturity. Position searches operate within planting zones rather than scattering plants over the entire canvas.

| Role | Flower diameter | Flower stem height | Monstera length |
| --- | --- | --- | --- |
| King | 290-340 | 330-370 | 245-270 |
| General | 190-220 | 245-285 | 190-215 |
| Soldier | 150-180 | 180-220 | 145-165 |
| Commoner | 115-140 | 85-150 | 125-140 |

These are internal drawing units, not CSS pixels. Generated king starting diameters are 306, 323 or 340. The scene uses a 540 by 620 coordinate system; CSS scales the complete illustration together, with a maximum artwork width of 680px.

The target is a **full bouquet, not isolated tiny companions**. Petal overlap is intentional. Crown spacing and conservative leaf envelopes reduce unreadable pile-ups, but the generator is not a universal collision-free packing system.

Regular foliage has a budget: up to four leaves on the king, two on a general, and one on other flower stems. Crowding is reduced through attachment spacing, angle alternatives and proportional shortening rather than making leaves unnaturally thin.

Monsteras retain substantial small leaves but visibly distinct height tiers. A temporary 5-7-monstera jungle was too crowded; the final 4-5 cast has one of every role and an optional extra soldier.

### Anatomy and surface detail

Regular leaves vary between broad, lance, heart and oval forms. Monsteras use rounded lobes rather than prickly sawtooth edges; younger forms are intact and mature forms have splits and fenestrations.

The final regular-leaf veins sweep outward and tipward, with staggered attachments and faint connecting tertiary veins. They are **tapered filled ribbons**, not constant-width straight strokes. Monstera primaries follow their lobes, including the upper shoulders; openings are placed between neighbouring primaries and follow the available gaps.

Variegation has four families: marbling, cream tips, streaks and irregular patches. Coverage varies and patterns stay constrained to the blade. Flowers have rounded, pointed, curled and ruffled petal families and spiral, ringed or speckled pollen textures.

The **original small buds are retained**. King branch-bud scale is 0.50-0.70; general branch-bud scale is 0.35-0.50. Their original placements, counts and seed-derived appearance remain. The later large-bud experiment was fully reverted.

Ground details are also procedural: curved, tapered grass clumps; individual pebble contours; small soil marks and grains; and sparse sprigs. Restrained dew, fallen petals and occasional seed pods remain part of the existing scene character.

### Randomness, colour and motion

Labelled seeded streams keep scene anatomy stable. Generation is separate from animated ink: a wiggle frame must never change leaf shapes, holes, branches, plant counts or ground scatter.

The generation sequence also preserves unique flower hues within each cast and avoids immediately repeating surviving flowers' previous colours. Seed labels and random draw order are part of the current artwork identity; changing them can change existing scenes.

Motion combines gentle rooted sway, delayed leaf follow-through and a shared gust envelope. Flowers and monstera outlines use the existing hand-drawn ink cadence: 200ms per frame, eight frames. Monstera vein ribbons and variegation share a subtle displacement filter, currently 1.5 drawing units.

Reduced motion stops the garden's animated treatments. It does not remove the illustration or interaction. There is **no flower-change pop, cascading fade, simulated growth emergence or 3D pose**.

A leaf-shaped cursor is scoped to Bloom in fine-pointer environments and restores normal cursors on other routes. The heartbroken ladybird remains an Easter egg, with changing short jokes, hover/keyboard interaction and a focus treatment. Its joke selection is interaction randomness, not part of seeded scene generation.

## Opening-spread editorial and interaction decisions

Bloom is an **interactive magazine page**, not a dashboard of parameters. The opening garden's only generation control is **Grow me a garden**. The ladybird remains a discoverable secondary interaction; site navigation/theme controls remain available.

The button is a 60px-tall sketchy pill. It shares the king bloom's colour, has no icon, and presses inward/downward before returning: 96% scale, 2px down, 160ms, no outward overshoot.

Copy uses **I**, not **we**. It is direct rather than poetic or repetitive. Two short paragraphs provide progressive disclosure through reading order: first the origin and what clicking does, then how the garden works. There is no accordion or extra reveal control.

The initial **I** is original slab-serif SVG artwork with Chango's chunky, gently irregular character. No additional font was introduced.

Justice fits the paragraph as a whole. The first two lines use a narrower measure beside the initial; line three resumes the full width. The cap occupies only those two lines, avoiding an empty exclusion beneath it. Text selection preserves the source wording and spaces rather than inserting hard line breaks.

The columns use optical balance, not just identical bounding-box centres. The garden remains large, bounded and centred, with breathing room between the illustration and text.

On direct Bloom visits, the body font is prepared **before React mounts**, allowing the fitted text and garden to appear together. Hiding the text and revealing it after the flowers was explicitly rejected.

## Local botanical magazine (unpublished, October 3)

Six interactive spreads now follow the opening garden: **flower, monstera, leaf,
buds/branches, ground, and ladybird**. The standalone centre/pollen chapter and duplicate
closing garden have been removed; flower centres and the opening garden remain
intact. Each has one short paragraph, a generation button and a large unboxed
drawing. All six share the same art-forward two-column magazine composition.

The user rejected the first flower chapter's excess copy, specimen captions, visible
shape names, helper notes and construction UI. These are removed. Shape choices are
illustrated with accessible names; short slider labels remain, but numeric readouts
are hidden visually. The flower retains petal count/length/centre controls; other
chapters use at most two sliders, or just their generation button.

In the subsequent flower-only refinement, the heading is replaced by a drop-cap
paragraph whose initial is a **plain letter "O"** in the existing display font.
The flower-shaped initial was rejected; keep the letter simple. Four petal glyphs
are named Rounded, Pointed, Curled and Ruffled, with the selected one filled in the
specimen colour. Three rows pair **Petal count, Petal length and Centre size** labels
with their sliders horizontally, using the petal names' font style and size.
Illustrated range ends were rejected and removed. The left column
reads **paragraph, controls, generation button**. The right has just the flower;
**Show connections** was subsequently removed. The flower now shares the monstera's
art-forward desktop column proportions and unpadded drawing stage, giving the bloom
roughly 21% more linear size without changing its anatomy or cropping its petals.
Slider rows have tighter spacing. The flower
keeps living ink but no longer sways or bounces on generation. The monstera uses
the same editorial approach: a plain **A** drop cap, short paragraph and controls, then its
button on the left; a slightly larger leaf on the right. The old misleading
**Age/Cream** controls were replaced with recipe choices, then Whole/Split was
replaced at the user's request by a precisely defined, stepped **Age** slider:
**0** is whole; each integer step adds one split per side, up to **5**. This is an
illustrative stage, not a biological age or simulation. Holes are revealed from the
study's generated set, positioned between veins with geometric clearance.
**Plain / Marbled / Tips / Streaks / Patches** remain independent illustrated choices
with names underneath. Selected previews retain botanical colour; unselected ones
are muted. Previews reuse the real specimen renderer with a fixed seed.
At the latest request, **every pattern click (including reselection) remixes the
specimen, while Age ages the currently selected drawing**. Age preserves the seed,
blade shape, petiole, pose, framing and seeded material fields; the age-dependent
green, splits, holes and subtle marking development change. Pattern clicks retain the selected age and pattern
rather than randomly replacing the user's settings; ink frames remain stable.
Pattern geometry is now seeded rather than static. The approved material pass
uses layered gradient noise, low-frequency domain warping and coverage thresholds:
**Marbled** mixes connected mottling with finer edge detail; **Patches** favors broad
asymmetric sectors; **Streaks** follows curved, noise-modulated lanes tapering at
both ends; **Tips** localizes an uneven pale boundary near the upper blade.
The pure TypeScript generator in `bloom-monstera-variegation.ts` samples a scalar
field, extracts closed marching-squares contours, and gently smooths them into SVG
paths. Even-odd fill retains green islands within cream. Tiny isolated components
are filtered, coverage is bounded by family, and all paths share the leaf/slit mask.
No new library or raster/noise-filter dependency was introduced; ink frames do not
recompute the markings. Closed contours are simplified before fitting longer,
rounded curves shared by the fills and outlines, rather than tracing every sampled
noise bump. A second related, warped cloud field is thresholded into solid pink
regions clipped inside the exact ivory paths. Conditional quantiles control pink
coverage inside the rounded ivory region rather than across the whole blade.
Seeds produce all-ivory, mixed and all-pink markings; there is no pigment gradient.
Both materials stay stable during ink frames and follow the same leaf/slit mask.
Age now gently lowers the ivory field's threshold, expanding coverage by up to 8%
relative between stages 0 and 5. Mixed pink coverage targets increase by up to 4%
relative, anchored to the juvenile ivory region so new ivory cannot relocate pink.
Noise, warp, phase and patch locations stay seeded and
fixed; returning to an earlier age restores its exact contours. Plain stays plain,
and all-ivory/all-pink pigment modes remain intact. Age 0 retains the approved mask
baseline. The same age-aware material generator supplies the study and both gardens,
with no per-animation-frame material generation. This is illustrative development,
not a biological variegation-growth model.
Fine muted olive and rose outlines follow the two material contours,
using the existing rough.js ink frames and leaf/slit mask; reduced motion keeps
the outlines still. This is an illustrative approximation, not simulated
chimeral cell growth. Both gardens now share these materials.
The large study now pairs the leaf with a seeded, curved, tapered petiole drawn
behind it. A hanging leaf pose varies around a half-turn about its basal attachment;
root position, stalk bend, length and thickness vary without changing the approved
blade or material geometry. A small joint marks the connection. Pattern previews
stay leaf-only and upright; study controls and garden composition are unchanged.
The October 4 framing pass gives the artwork more of the desktop spread and fits a
centred portrait viewport to each seed's complete blade and petiole, with a margin
for ink and motion. Framing is generated with the specimen and displayed atomically
with its prepared artwork. The section now reuses the garden's seeded monstera sway,
root pivot, gust envelope and basal leaf follow-through, rather than rotating the
whole presentation around an arbitrary centre. Offscreen/hidden-tab motion pauses,
and reduced motion disables it. Generation bounce remains off; leaf-only previews
remain still. The approved anatomy, materials and existing controls are unchanged.
The generation button chooses a fresh drawing and excludes the currently selected
age and marking type, so both settings change on every press. Manual controls
retain the user's selected settings; only pattern choices remix the drawing.
Explicit study split counts and garden role-derived maturity feed the same age stages.

The approved monstera shape began as a section-only experiment and is now shared.
Its geometry lives in `bloom-monstera-study-geometry.ts`; `bloom-monstera-drawing.tsx`
renders the reusable artwork and `bloom-monstera-study.tsx` supplies the study frame.
It retains the approved whole-leaf construction and subtracts smooth curved slits with
rounded mouths/tips through a luminance mask. A fixed seed defines persistent cut
identities; user control actions now deliberately choose a new seed. Veins stay tied to
the blade; enclosed holes must clear all planned cuts, veins and the blade edge.
Slits now have exaggerated widths and rounded ends, with reserved spacing bands
and a shared bend to prevent crossings. Each side now has its own nonuniform gap
plan and staggered landmarks, with coherent regional depth/sweep/rounding variation.
Widths vary slightly while retaining the approved chunky minimum; available space
is allocated after reserving tissue bridges. Veins follow the retained regions.
Cuts near the narrow distal tip have bounded
handles and rounding. Ink follows one continuous contour, spliced into the actual
blade curves, rather than drawing overlapping closed cut outlines. Marking previews
use this local renderer.
The opening garden (and the closing garden before its later removal) uses the approved leaves,
hard-mask materials and tapered petioles. Flowers, cast counts, role sizes and the
composition seed stream remain unchanged.

The October 4 **monstera base-shape pass** now varies the blade itself by seed:
coupled broad/compact versus slender/tall proportions, shoulder fullness/position,
heart-lobe fullness, notch depth, tip taper, bend and bounded left/right imbalance.
Low-frequency noise adds subtle contour individuality to the same four-curve
construction rather than replacing it with arbitrary blobs. Base and midrib share
landmarks; existing slit/vein routines use the resulting margins. Color, marking
families, controls and animation are unchanged; shadows remain off. Evaluate whole
silhouettes at Age 0 / Plain, including the 12-seed `bloom-monstera-base-shapes.png`
contact sheet. This is separate from the rejected ordinary-leaf rewrite below.

The following **slit-to-blade fitting pass** derives cut penetration from the local
rim-to-midrib span and the blade's width/height character, rather than a fixed inner
x-coordinate. Broad blades permit deeper central cuts; slender blades get more
flowing sweeps. Divisions near the pointed end and upper shoulders are gentler,
retaining fuller fingers. Curve handles scale to each cut's available length, and
midrib protection, cut-count stages, chunkiness and collision spacing remain.
The underlying base, pigments, marking field and UI were not redesigned.

The subsequent **vein-only pass** uses the actual retained margin between active
slits. Each side finger gets one tapered, curved primary originating on the
generated midrib and ending just inside its rim; the pointed end remains served by
the midrib. Origins and curve tension are fitted within retained tissue, avoiding
slits and enclosed holes. A few safe, faint tertiary connections join primaries.
The unsplit specimen retains a finer vein arrangement. Veins respond
to the current split stage; fixed-seed outline/cut/hole identities remain unchanged.
No palette, variegation, control or main-garden behavior was changed in this pass.

The later **orientation/anatomy correction** fixes the reversed attachment/tip
foundation: the heart notch is now the origin at the lower attachment, the pointed
tip is above, and the midrib runs from notch to tip with its thick end at the notch.
The same authored curves and bounded variation are reanchored and retraced in that
frame, not merely rotated by CSS. Slit stages are refitted to the corrected margins:
inner cut ends curve baseward, distal divisions are gentler, and basal cuts protect
the attachment/lobes. Supporting veins sweep outward and tipward (basal lobe veins
appropriately fan into the lower lobes). Unsplit secondary handles no longer loop
around the narrow tip. Hole placements follow the corrected vein frame.
Noise-marking coordinates follow the actual midrib/length: Tips is localized near
the upper pointed end, streaks taper between the true endpoints, and the sampling
grid covers the lower heart lobes. Main artwork, five thumbnails, clip/mask bounds,
centering and retained optional shadow transform all use the corrected frame.
The palette, UI, split counts and asymmetric chunky style remain. Shadows stay off;
this earlier frame correction was study-only before the subsequent garden migration.

Reference-led refinement now gives the central slits a substantially stronger
tipward outer sweep, with supporting veins starting lower on the midrib rather
than extending sideways. Inner slit ends are ordered with clearance so steep
curves do not overlap. Basal divisions are shallower, with monotone handles that
avoid loops/detached-looking ink chips. Veins in the basal lobes are shorter and
lighter; connecting tertiary veins do not join those basal details. Most primary
veins fit one curve; unusually narrow swept fingers use two smoothly joined curves
around slit ends/holes, preserving continuous taper and attachment. Shapes,
palettes, noise-marking families and controls otherwise retain the approved design.

### Final reference-led correction after visual rejection

The user rejected the sparse young-leaf venation and chopped, squared mature crown.
**Do not restore the one-vein-per-split/finger count rule.** The current prototype
builds a complete seven-secondary-veins-per-side scaffold at every age, plus subtle
connecting detail. Veins follow the midrib and are tapered, ordered and independent
of slit activation. Seven is an illustration tuning choice, not a botanical law.

Divisions are constructed within the gaps between neighbouring vein curves. Their
mouth widths fit available tissue, depths and gap balance vary by seed, and rim
tangents produce smooth transitions. The upper 20% of the blade is reserved for
an intact pointed apical lobe; lower heart lobes remain full. This replaces the
fixed-row, oversized cuts and expensive curve-routing search from earlier passes.
Hole openings are varied, oblong, unpaired and safely placed between veins; they
appear only after the earliest split stage, avoiding the paired-eye look.
The renderer uses the actual final silhouette for fill/masking/ink, rather than
clipping newly rounded margins against the older envelope and creating bevels.
The approved base-shape variation, pastel age palette, markings, UI, independent
section state and shadow-off setting remain.

After approving that anatomy, the user requested the exaggerated **chunky slits**
back. Mouths now use more of each vein gap, bodies stay wider along their sweep,
and inward caps are rounder. A bounded width fit protects the unchanged adjacent
veins instead of reviving the old fixed oversized cuts. Fixed-seed comparisons
show roughly 29% more slit-body area at age 1 and 36% at age 5. Regression fixtures
preserve the approved blade, complete primary venation, division centres and depths;
200-seed checks protect vein clearance, cut spacing and the intact crown/base.
Only local monstera-study geometry changed; shadows remain off.

Real photographs were visually inspected from the
[NC State Monstera gallery](https://plants.ces.ncsu.edu/plants/monstera-deliciosa/):
David J. Stang's mature leaf close-up (CC BY-SA 4.0), the public-domain underside
close-up, and Hope Duckworth's plant/leaf close-up (CC BY 4.0). They were used for
anatomy comparison, not traced or incorporated into the artwork. Local review
artifacts include `monstera-real-reference-comparison.png`,
`bloom-monstera-final-structure-review.png` (24 seed/stage combinations), and
`bloom-monstera-final-age-one.png` / `bloom-monstera-final-mature.png`.
Full existing garden tests, types/lint and all six stages/five markings/light-dark/
responsive browser review passed. That review preceded the garden migration;
the new garden renderer remains local and unpublished.
The copy describes authored recipes plus variation, not fractal or growth simulation.

Variegation research references: [UF/IFAS chimeras](https://propg.ifas.ufl.edu/03-genetic-selection/04-genetic-chimera.html),
[NC State Monstera cultivars](https://plants.ces.ncsu.edu/plants/monstera-deliciosa/),
[fBM explanation](https://thebookofshaders.com/13/),
[domain warping](https://iquilezles.org/articles/warp/), and
[scalar-field contours](https://d3js.org/d3-contour).
Monstera ink initially stayed alive without sway or generation bounce; the later
framing pass restores rooted sway only, as described above. Remaining chapters retain
their existing layout and motion. The opening scroll hint is removed; a carousel is
a later idea, not implemented.

The user subsequently approved a **cheap, section-only cast shadow**. It is one
cached compound silhouette (the exact slit contour plus rotated enclosed holes),
instanced with SVG `<use>` behind the leaf at a small offset. It duplicates no
variegation, veins, gradients or animated ink. Normal tinted transparency is used
instead of multiply blending. At the user's subsequent request it now has one
**bounded, shadow-only Gaussian blur**. Shadow noise/grain was tried and subsequently
removed at the user's request; leaf variegation noise and living ink remain.
No extra silhouette mask or canvas is introduced.
The instance is outside the leaf's existing ink-displacement group.
Blur settings and light/dark opacity are tokenized in
`MONSTERA_STUDY_SHADOW`; thumbnails and the main garden remain shadow-free.
This follows the approximate sprite/blob-shadow principle rather than physical
lighting: [Godot blob shadows](https://docs.godotengine.org/en/stable/tutorials/3d/using_decals.html#blob-shadows),
[SVG reuse](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/use),
and [evenodd cut-outs](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/fill-rule).
It is not a blanket approval to restore the earlier garden-wide shadow system.
The shadow is currently **disabled at the monstera section's call site**. Its
silhouette, blur and styling code remain available for later use.

Monstera study colour now progresses from pale juvenile green to richer, deeper
mature green at every Age step. One hue (140 degrees) keeps highlight, middle,
deep and shadow tones coherent; midpoint lightness falls from 64% to 34% while
saturation rises from 18% to 28%, softened at the user's request for a more pastel
palette. The shadow uses that same hue at lower lightness and 22% saturation.
Ivory/pink material colours remain independent of age; pale vein pigments are
unchanged. The button and Age
slider thumb follow the study palette. Tokens live in `MONSTERA_STUDY_COLOR`;
`monsteraStudyPalette` is pure and memoized by age in the renderer.

This is an expressive juvenile-to-healthy-mature palette, not biological colour
measurement or senescence simulation. The pale-to-dark trend is informed by
[grower observations](https://www.beangrowing.com/why-are-my-monstera-leaves-turning-light-green/);
[RHS reversion guidance](https://www.rhs.org.uk/problems/reversion) distinguishes
greener chlorophyll-rich tissue from variegated tissue. Exact HSL values are art
direction, and HSL steps are not perceptually uniform. Gardens now reuse this
palette while retaining coherent scene light direction and background shade offsets.

Each specimen has living ink, gentle sway and an explicitly requested short
generation settle, except for the flower and monstera, which do not bounce on
generation. The flower remains still; the monstera now has rooted sway. Ink pauses offscreen, when the document is hidden, and under
reduced motion. Animation never regenerates anatomy. Study counters are avalanched
before entering the existing labelled random streams: this fixes the flower centre's
correlated shrinking sequence without changing the published garden RNG.

### October 4 optimization and garden migration (local)

The approved blade, full vein network, chunky divisions, ivory/pink masks and
behind-leaf petioles now render in both gardens. Garden placement adapts the
existing 116-unit attachment height within the 132-unit leaf frame; petioles join
the basal notch, not the pointed tip. Garden composition data and flower geometry
retain their existing seeded identities.

Noise directions are precomputed, rendered-material masks are classified by
scanline, empty marching-squares cells avoid transient edge objects, and repeated
primary-curve sampling is reused. Fifty captured anatomy/material cases retained
their exact hashes. Measured Node CPU generation for a marbled specimen fell from
about 130ms to 54ms; these are generator timings, not browser frame timings.

One shared module worker prepares both gardens and the monstera study. Each
consumer queues only its latest request; superseded results cannot replace newer
artwork. The current complete drawing stays visible while its replacement is
prepared. The initial introduction also waits for complete garden artwork before
revealing the opening spread. Payloads omit sampling/clearance diagnostics,
fixed previews transfer
only when needed, and bounded artwork caches share their leaf anatomy. The worker
is terminated when its final consumer unmounts; generation errors surface explicitly.

Static definitions, material fills, veins and hole outlines are memoized separately
from ink. Each artwork/pose caches at most eight ink frames through weak references.
Monsteras keep hand-drawn outline motion without whole-leaf displacement filters.
Both gardens pause timers and all descendant CSS animations while offscreen,
hidden or under reduced motion. Inactive gardens have no filter references; the
default active garden uses two, versus seven before migration.

Garden blades now rotate independently at their basal joints. Reusing the old
stalk-placement angle after rotating the blades into a hanging frame made their
tips consistently point inward. A separate seeded posture stream now varies
14-36 degree lean, while an alternating, seed-phased facing plan gives both sides
inward and outward leaves. Attachment heads adjust only as needed to retain
whole-blade canvas clearance; planting roots, sizes, flowers, masks and cast data
stay unchanged. The shared renderer applies this to both gardens.

The subsequent **core-model correction** makes that behavior authoritative in
the generated data, rather than a renderer adaptation. A `MonsteraPlant` stores
its `anatomySeed` and `pose`: `pose.blade` owns attachment, absolute rotation and
scale; `pose.petiole` owns curve, endpoint and widths. The petiole endpoint and
blade attachment are the same joint. Ambiguous `base`/`angle` fields are removed;
their original composition intent remains explicitly named
`placement.tipTarget`/`placement.stalkLean`, never used as a render-time blade pose.
`makeMonstera` constructs the complete pose once through `bloom-monstera-pose.ts`.

The standalone specimen generator also stores its study pose. The shared drawing
API accepts a typed blade frame, not an arbitrary transform string, and rejects
a blade attachment that differs from its petiole endpoint. All views use the
same blade-frame transform contract; none derives direction from a stalk angle or
adds a context-specific half-turn. The shared local blade remains rooted at its
basal notch. Seed/curve utilities moved unchanged to dependency-free
`bloom-math.ts`, avoiding circular scene/geometry imports and preserving RNG math.
Worker requests carry only recipe fields, not the new pose or placement diagnostics.

Historical composition checks project the new schema onto the original published
field names, while separate tests assert the new pose contract and direction
invariants. Six captured pre-refactor scenes retain their original composition
values and rendered poses (within floating-point tolerance); mask fingerprints
remain exact. Changing blade rotation leaves the petiole and joint unchanged.

Non-settling studies no longer remount their complete SVG on generation. Whole
chapters remain mounted to preserve page height and scroll behavior: a chapter
deferral prototype was removed after it introduced blank gaps and layout shifts.
No fresh Dia profile was launched; the existing Bharat's profile was used for
native review of the study and both gardens. No changes have been published.

The earlier October 4 noise-driven **ordinary-leaf rewrite was rejected and fully
reverted**. Its original broad/lance/heart/oval geometry, veins, folds, highlights,
dew, pigments and Width/Cream controls remain the baseline. The later requested
leaf pass changes only the cream-material recipe and magazine composition:
**Plain / Marbled / Tips / Streaks / Patches** are listed with illustrated previews,
and Cream selects material coverage through thresholds on the same seeded noise
field rather than horizontally scaling static markings. Changing Cream is
reversible and does not regenerate anatomy or shift the pattern. Plain stays
plain, 0% produces no cream and 100% fills the exact existing silhouette. No pink
pigment or age control was added to ordinary leaves.

The leaf study reuses the monstera contour engine with cream-only coverage and
a leaf-specific, lower-frequency field profile. Patches are four seeded,
spine-relative rounded islands, not the monstera's side-biased sector recipe.
Marbled, Tips and Streaks have reduced fine-frequency detail. Simplified contours
use bounded, shared-tangent cubic curves without short straight segments or
angular joins, preserving narrow streak coverage while smoothing the borders. A tiny
coherent tie-break resolves constant streak-end values for direct coverage ranks.
Default monstera masks and age behavior are unchanged. Leaf materials are memoized
independently of living ink; cream contours do not regenerate on ink frames.
The existing garden and sprig foliage keep their original material recipes.

The leaf spread now shares the flower/monstera art-forward columns: copy, named
shape choices, marking choices, Width/Cream sliders and generation button on the
left; a larger leaf drawing on the right. Its tighter viewport preserves all four
silhouettes at maximum Width and existing basal lean. The renderer, vein geometry,
palette, shape controls, seeded generation and gentle motion remain intact.
Changes are local and unpublished.

The subsequent controls pass removes the ordinary leaf's entry fade and generation
settle/bounce while retaining gentle sway and living ink. Shape and marking choices
now share the same coloured-filled selected / muted unselected treatment, with no
shape underline. Width is no longer a visible control; its seeded 85-120% generation
range remains intact. Cream is labelled **Coverage**. Every marking click, including
reselection, changes a dedicated material seed without changing leaf anatomy,
generated width, shape selection, palette or coverage. The leaf's initial uses the
same drawn slab I as the opening paragraph.

The monstera study also exposes Coverage, with its value carried through the shared
generation worker and included in artwork cache identity. Until manually changed,
coverage retains the original seeded, age-developed recipe. A manual Coverage value
controls the material area explicitly; Age continues to develop green, divisions,
holes and mixed pink pigment without reseeding the selected leaf. Coverage and Age
changes preserve the blade and petiole pose. Full coverage retains pink-within-ivory
pigment rather than replacing it with a flat cream leaf. Garden recipes are unchanged.
Ordinary-leaf Age research recommends a 0-5 illustrative **leaf maturity** scale:
emergence, expansion/opening, then established mature colour. Size is the strongest
developmental cue; any fold or vein-contrast treatment is modest art direction.
The seeded outline/family, vein architecture and variegation coordinates remain
fixed, and Coverage stays independent. Individual-leaf maturation must not be
confused with juvenile/adult changes across successive leaves. Senescence should
be separate rather than automatically yellowing a leaf at the top of the maturity
slider. A six-stage ordinary-leaf maturity control was tried, then **rejected and
fully removed at the user's request**. Its state, model, renderer overrides and
slider are gone; ordinary leaves retain their full-size, established appearance.
The separate monstera Age control remains intact. Research is retained here as
background, not permission to reintroduce ordinary-leaf Age.
Sources: [leaf development](https://pmc.ncbi.nlm.nih.gov/articles/PMC4116805/),
[leaf ontogeny versus heteroblasty](https://pmc.ncbi.nlm.nih.gov/articles/PMC10868772/),
and [variegation/chimeras](https://propg.ifas.ufl.edu/03-genetic-selection/04-genetic-chimera.html).

Coverage is disabled and muted whenever **Plain** is selected in the leaf or
monstera study. The shared slider blocks pointer/keyboard changes, skips the tab
order, exposes `aria-disabled` and suppresses hover boil. Returning to a patterned
recipe re-enables Coverage without discarding a previously chosen value.

The bud study now owns seeded anatomy and a complete flowing pose in
`bloom-bud-study-geometry.ts`: curved tapered stalks, branch departures matching the
main stem's tangent, and bud axes matching each stalk's endpoint tangent. Buds vary
in proportions, asymmetry and size, with curved seams, a wrapping calyx and one
coherent pigment per sprig. Each cast deliberately includes tight slender buds,
fuller swollen buds and half-open petals. The first single-outline crown treatment
was rejected for its deep valleys, chunky green collar and decorative centre dot.
The revised drawing uses a reference-informed, separate study renderer:
half-open flowers are four overlapping smooth petal panels, closed stages are a
tapered oval with fine seams, and slender pointed sepals replace the green collar.
No centre dot or crown cut-outs remain. Petals use a few long cubic curves and
restrained thin ink, with flat tonal differences rather than simulated 3D depth.
The study's buds remain distinct from the original garden buds.
Visual reference: NC State's [lisianthus gallery](https://plants.ces.ncsu.edu/plants/eustoma-grandiflorum/)
(closed buds and overlapping opening petals), with
[tulip forms](https://plants.ces.ncsu.edu/plants/tulipa/) as secondary context.
Reference photos were viewed for anatomy, not copied into the project.
The bud study's main stalk, shoots and leaf petioles now share one continuous
user-space pigment fill. Each stalk's ink and highlight are masked wherever another
stalk overlaps it, so closed root caps and interior outlines do not create rectangular
seams at the joints. Exterior ink still follows the original tapered silhouettes;
the tangent-aligned fork geometry and approved bud/leaf artwork are unchanged.
Supporting leaves alternate along staggered main-stem nodes, with a smaller leaf
on a lower branch node. Curved tapered petioles connect each blade; lengths and
widths vary, and terminal bud stalks stay clear of foliage.
Viewports frame the whole seeded sprig; anatomy is prepared once per
generation/branch-count change, never rebuilt on ink ticks.

Bud and underfoot chapters no longer fade or settle/bounce on arrival or generation.
Their copy/controls/buttons sit beside the larger illustration, matching the flower,
monstera and leaf spreads. Ground details and the opening garden retain their
existing geometry. The duplicate final garden chapter has been removed.

Two top-down ground passes were **rejected**: a flat beige soil blob with evenly
scattered "sticker" grass, leaves and stones read as a map, and mixed a side-on
grass view with top-down litter. Do not reintroduce top-down ground studies.

The ground study is now **one minimal side-on soil strip** on the garden's own
baseline (y = 566), in garden coordinates, so it can go straight back into the
garden. A three-row terraced bed was tried next and **rejected as too much ground**;
keep it minimal. The strip is a thin lens (about 8 units deep) with tapered ends and
a quiet crest. Each grass tuft raises a small mud mound into the crest and roots behind
it, so grass never has a cut edge:
- **Grass**: 5-8 tufts of 7-12 tapered blades in 2-3 tight drifts, with short, medium
  and tall growth, leaving open soil between drifts.
- **Fallen leaves** (2-6) reuse random broad/lance/heart/oval anatomy with complete veins
  in yellow/ochre/orange/light-brown/dark-brown, lying flat on the soil line.
  **Pebbles** (0-2) sit a little sunk into the crest; at most one forked **twig**.
- **Collision**: grass blades reserve per-segment footprints; leaves, pebbles and twigs
  never overlap grass or each other. Leaves are placed before pebbles.
Rough ink is fixed per generation; the stage's displacement filter supplies the living
wiggle. Tokens live in `GROUND_STUDY`; geometry in `bloom-ground-study-geometry.ts`,
rendering in `bloom-ground-study.tsx`.
Visual references: NC State's
[blue fescue gallery](https://plants.ces.ncsu.edu/plants/festuca-glauca/)
for compact bases and upward/outward fanning blades; supporting references include
[Pennsylvania sedge](https://plants.ces.ncsu.edu/plants/carex-pensylvanica/)
and [red maple](https://plants.ces.ncsu.edu/plants/acer-rubrum/).
Real-life material references: RHS [mulches](https://www.rhs.org.uk/soil-composts-mulches/mulch)
and [leaf mould](https://www.rhs.org.uk/soil-composts-mulches/leaf-mould).
The opening garden retains its original ground generator and renderer.

A separate ladybird spread now follows the ground. **Find me a leaf** generates a
new ordinary-leaf seed/family and an independent insect landing position, heading
and scale. Candidate positions are tested against the actual leaf silhouette with
clearance for the bug's feet and antennae; the bug follows the leaf's pose and sway.
The original ladybird artwork, tooltip jokes and keyboard interaction are reused.
No extra full garden is created. Natural-history reference:
[University of Minnesota lady beetles](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/lady-beetles).

Tweaks retain seed and colour; generation updates drawings and controls together.
Chapters do not change one another or the opening garden. Enlarged buds in the
educational sprig do not change the garden's original small-bud proportions.

The actual garden renderer and geometry are reused, including veins, markings,
monstera masks, pollen, buds and ground details. Shared chapter layout/motion live in
`bloom-study-spread.tsx`, `bloom-study-stage.tsx`, `bloom-study.css` and
`use-bloom-study-motion.ts`; seeded helpers live in `bloom-study-state.ts` and
`bloom-flower-study-state.ts`. The flower and remaining spreads live in
`bloom-flower-study.tsx` and `bloom-botanical-studies.tsx`.

The compact loader and shadow-free opening from `ef359e0` remain. These magazine
changes have not been committed or published.

## Decisions that future agents must preserve

| Decision | Reason |
| --- | --- |
| Keep the garden visibly flat and 2D | Turned/cupped flowers, compressed perspective and added depth shadows looked wrong and were reverted. |
| Use coherent bounded variation | Related anatomy and composition matter more than independent random effects. |
| Preserve attached geometry | Stem endpoints, leaf bases, branches and buds must agree and remain rooted during motion. |
| Keep supporting blooms substantial | Earlier companions were repeatedly judged too small relative to the king. |
| Balance fullness with shape readability | More leaves are not automatically better; monsteras need distinct height tiers. |
| Preserve the original small buds | Requests for larger buds did not authorize redesigning their stages or placement; the whole experiment was later reverted. |
| Keep refined tapered veins | Random-walk recursion became tangled; earlier simplified lines looked rigid and unbotanical. |
| Maintain the magazine interaction | Keep the opening garden one-click; the newly approved educational chapters have sparse, illustrated controls, not settings panels. |
| Keep personal concise copy and existing fonts | The page should be readable and recognizably Bharat's, not generic promotional prose. |
| Keep generation separate from ink | Continuous motion must not replant or regenerate the scene. |
| Prefer scoped tokens and focused helpers | Consolidation should preserve the art, not spread experimental styles across the entire site. |
| Work quickly on small iterations | Use proportionate investigation and targeted checks; avoid repeating full release work for a small visual tweak. |

### Rejected approaches and lessons

Recursive noise-driven veins, despite using plausible procedural techniques, produced distracting tangles. Subsequent sparse curves still looked too straight. The retained solution is geometry-guided botanical venation, informed by research but not an implementation of full space colonization.

The latest posture/depth pass introduced turned and cupped flowers, front/back petal painting, shifted centres, contact/root shadows and quieter depth-layer foliage. **All of that pass was reverted.** Existing older pigment gradients and illustrative detail were not removed; the rejection concerns simulated 3D styling.

Earlier opening-garden pop/settle experiments and cascading changes were removed.
The button presses down rather than popping out. On October 3 the user explicitly
requested movement for the educational specimens; their gentle generation settle
is an approved local interaction, not permission to restore the old garden effects.

Density experiments went in both directions. The final result combines a substantial bouquet with fewer, differently sized monsteras, not a wall of equally large leaves.

## Current code organization

React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI, roughjs, Framer Motion and Justice form the existing stack. No new botanical rendering library was added.

| File or area | Responsibility |
| --- | --- |
| `src/components/lab/bloom-tokens.ts` | Pigments, role ranges, budgets, variation limits, outline/motion settings and shared scene dimensions |
| `src/components/lab/bloom-garden.ts` | Pure seeded cast, planting geometry, attachments and composition rules |
| `src/components/lab/bloom-geometry.ts` | Leaf/monstera anatomy, tapered veins, variegation, petals, pollen and ground geometry |
| `src/components/lab/bloom-state.ts` | Atomic scene generation and palette matching/non-repeats |
| `src/components/lab/bloom-illustration.tsx` | React SVG renderer, shared ink/filter integration and ladybird interaction |
| `src/components/lab/bloom-illustration.css` | Scoped page sizing, typography, cursor and motion variables |
| `src/components/blocks/custom/flower-lab.tsx` | Two-paragraph magazine page, custom initial and generation button |
| `src/components/ui/justified-paragraph.tsx` | Shared paragraph fitting, optional cap/artwork and policy support |
| `src/main.tsx` | Direct-Bloom font readiness before first mount |
| `src/tokens.css`, `src/index.css`, `src/lib/ink.ts` | Existing site theme, typography/layout and shared rough ink |
| `tests/bloom-garden.test.mjs` | Native Node regression coverage for generation, anatomy and palette behavior |

Botanical pigments intentionally stay independent of theme-dependent UI colours. Meaningful design values are tokens; literal SVG control points remain geometry. Internal dimensions are shared with CSS through `BLOOM_SCENE_STYLE`, not duplicated as a second coordinate system.

Cleanup replaced many independent page states with an atomic scene state, extracted pure anatomy, removed abandoned paths and consolidated tokens. The approved output was compared against the pre-cleanup version, not intentionally redesigned.

The rest of the site retains Markdown-driven lab registration through `plugins/content-plugin.js`, hash navigation through `FolderTreeProvider`, and typed rendering through `Canvas`/`ProjectCanvas`. Historical design-system PRDs may describe old paths or requirements; current source and this report take precedence.

## Release and development workflow

Use Node 22.12 or newer. `npm run dev` serves port 5190 with hot reload and a strict port.

```sh
npm run lint
npx tsc --noEmit
npm run test:garden
npm run build
```

The published release passed the existing commands and a production-browser review. Seven garden regressions cover 2,000 casts, approved anatomy snapshots, 250 sequential generation steps, palette uniqueness/non-repeats, original bud sizes and stable anatomy across ink frames. Browser review included light/dark, responsive layouts, keyboard generation, ladybird interaction, reduced motion, source-text copying and delayed-font first paint.

Existing Fast Refresh warnings and the production bundle-size warning were retained rather than triggering unrelated refactoring. These are not claims of zero future issues.

GitHub Actions uses Node 22 and runs lint, TypeScript and garden regressions before build/deployment. A push to `main` publishes through GitHub Pages under `/sketch-lab/`. The approved release was committed as `f1cf6e0`, pushed and deployed; do not describe the garden as merely a local prototype.

Future edits remain local unless publishing is requested. Preserve unrelated work, review the intended change set, and do not treat earlier publication approval as permanent permission to publish subsequent experiments.

## Future work: ideas, not commitments

The user wants to continue developing Bloom as a generative-art project. The next exploration should remain **2D**.

Unimplemented ideas include stronger variation in whole-garden silhouettes, more deliberate palette stories and better integration of cream patches with leaf anatomy. The earlier proposed flower posture/depth direction was tried and rejected, not deferred.

No dedicated export/download, saved-gallery, seed-sharing interface or animated plant-growth feature has been approved or shipped. Mobile received responsive review and overflow fixes, not a separate full mobile redesign. A longer process article was discussed; the current two-paragraph page is not that article.

## Quick briefing for another agent

> Sketch Lab is Bharat's hand-drawn UI playground. Bloom is now a published, tokenized, flat 2D generative garden with 4-6 flowers and 4-5 monsteras, role-based proportions, refined tapered veins, variegation, parametric ground and gentle ink motion. Its magazine UI has two direct first-person paragraphs, a drawn slab-serif I fitted with Justice, and one icon-free Grow me a garden button that presses down. Keep original small buds and seeded anatomy stable; ink ticks must not regenerate geometry. Do not restore 3D poses/shadows, noisy recursive veins, flower pops, removed controls or delayed text hiding. Tune existing Bloom tokens and pure helpers rather than adding a framework. Work locally, keep small changes fast, and publish only when requested. Published baseline: f1cf6e0.
