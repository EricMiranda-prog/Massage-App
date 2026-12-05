---
name: Alívio
description: An anatomical atlas plate on sand paper; touch where it hurts, read the muscle's name, get the massage.
colors:
  terra: "oklch(0.58 0.15 38)"
  terra-deep: "oklch(0.49 0.14 36)"
  terra-hover: "oklch(0.44 0.13 36)"
  terra-wash: "oklch(0.90 0.05 45)"
  on-terra: "oklch(0.985 0.008 80)"
  cloth: "oklch(0.38 0.035 145)"
  cloth-ink: "oklch(0.95 0.02 100)"
  sage: "oklch(0.58 0.05 140)"
  sage-wash: "oklch(0.88 0.035 135)"
  sage-ink: "oklch(0.40 0.05 140)"
  paper: "oklch(0.945 0.022 82)"
  paper-sunk: "oklch(0.915 0.028 80)"
  paper-raised: "oklch(0.965 0.016 85)"
  rule: "oklch(0.80 0.03 70)"
  ink: "oklch(0.26 0.03 50)"
  ink-soft: "oklch(0.43 0.035 55)"
  flesh: "oklch(0.885 0.035 65)"
  muscle: "oklch(0.79 0.05 66)"
  muscle-quiet: "oklch(0.82 0.045 62)"
  alert: "oklch(0.50 0.16 28)"
  alert-wash: "oklch(0.93 0.035 35)"
typography:
  display:
    fontFamily: "'Libre Caslon Text', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(2rem, 8vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.15
  headline:
    fontFamily: "'Libre Caslon Text', 'Iowan Old Style', Georgia, serif"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: "'Libre Caslon Text', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.15
  title-sm:
    fontFamily: "'Libre Caslon Text', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.15
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.5
  technical:
    fontFamily: "'Libre Caslon Text', 'Iowan Old Style', Georgia, serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "'Libre Caslon Text', 'Iowan Old Style', Georgia, serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    letterSpacing: "0.06em"
    fontFeature: "'smcp'"
  timer:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "clamp(3.5rem, 18vw, 5.5rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
rounded:
  plate: "2px"
  tag: "4px"
  check: "5px"
  control: "8px"
  notice: "10px"
  action-block: "12px"
  pill: "999px"
  circle: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
  4xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.terra-deep}"
    textColor: "{colors.on-terra}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.terra-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.rule}"
    textColor: "{colors.ink-soft}"
  button-secondary:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "48px"
  button-secondary-hover:
    backgroundColor: "{colors.paper-sunk}"
  button-text:
    textColor: "{colors.sage-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "40px"
  button-text-hover:
    backgroundColor: "{colors.sage-wash}"
  round-button-main:
    backgroundColor: "{colors.terra-deep}"
    textColor: "{colors.on-terra}"
    rounded: "{rounded.circle}"
    size: "68px"
  round-button:
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    size: "52px"
  guided-self:
    backgroundColor: "{colors.terra-deep}"
    textColor: "{colors.on-terra}"
    rounded: "{rounded.action-block}"
    padding: "14px 16px"
  guided-partner:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.cloth-ink}"
    rounded: "{rounded.action-block}"
    padding: "14px 16px"
  topbar:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.cloth-ink}"
    typography: "{typography.title}"
    padding: "8px 12px 8px 16px"
    height: "56px"
  segmented-on:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "34px"
  filter-pill:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  filter-pill-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  chip:
    backgroundColor: "{colors.terra-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 6px 0 12px"
    height: "32px"
  mode-tag-self:
    backgroundColor: "{colors.terra-wash}"
    textColor: "{colors.terra-deep}"
    rounded: "{rounded.tag}"
    padding: "2px 8px"
  mode-tag-partner:
    backgroundColor: "{colors.sage-wash}"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.tag}"
    padding: "2px 8px"
  legend-row:
    typography: "{typography.body}"
    padding: "8px 4px"
    height: "60px"
  legend-number-selected:
    backgroundColor: "{colors.terra}"
    textColor: "{colors.on-terra}"
    rounded: "{rounded.circle}"
    size: "26px"
  tray:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    padding: "10px 12px 10px 16px"
    height: "76px"
  plate:
    backgroundColor: "{colors.paper-raised}"
    rounded: "{rounded.plate}"
  alert-strip:
    backgroundColor: "{colors.alert-wash}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.notice}"
    padding: "12px 14px"
---

# Design System: Alívio

## Overview

**Creative North Star: "The Atlas Plate"**

The body is a printed anatomical plate. The screen is a sheet of sand-toned atlas paper, the figure is drawn in dark brown ink with fine fiber hatching, and when a region is opened the muscles take their names through hairline leader lines ending in numbered tags, the way a bound atlas labels a printed plate. Everything around the plate is the book's binding: a sage cloth top bar, sage outlines for structural actions, ruled hairline lists for the legend and the technique entries. Terracotta is the only warm accent, and it means one thing: what the person has marked as theirs, and the one action that takes them forward.

Density is calm and reading-led. Lists are ruled rows, not stacked cards; text holds to 60 to 65 characters; touch targets never drop below 44px because the phone is often held in one hand or propped up during a routine. The serif carries names and titles like an atlas caption; the working sans carries the operation. Motion is one signature: on zoom the plate's viewBox eases in (520ms, exponential ease-out) and then each leader line draws itself from the muscle out to its number, staggered 45ms apart.

The system refuses the default health-app look: rounded card stacks, tiled glyph icons, gradients.

**Key Characteristics:**
- Sand atlas paper and brown ink; the plate is a ruled, near-square-cornered sheet.
- Sage cloth for structure, terracotta only for selection and the primary action.
- Libre Caslon Text for titles, names, numbers and captions; system sans for UI.
- 1px leader lines with an anchor dot, numbered circular tags, small-caps plate captions ("Prancha II · Costas").
- Ruled hairline lists instead of cards; one ambient shadow in the whole system (the tray).

## Colors

A warm, low-chroma paper-and-ink palette with one sage structural family and one terracotta accent family, all authored in OKLCH (the frontmatter values are canonical).

### Primary
- **Atlas Terracotta** (`terra`): fill of a selected muscle on the plate, selected tag circles and legend numbers, the routine's progress bar. The visible mark of "this one hurts".
- **Burnt Terracotta** (`terra-deep`): the primary action (pill button, guided "em mim" block, main play button), stroke of selected muscles, the checked checkbox, current step number, favorites on, focus ring. Chosen over `terra` wherever text sits on it, for contrast.
- **Pressed Terracotta** (`terra-hover`): hover state of every terracotta action.
- **Terracotta Wash** (`terra-wash`): selected-muscle chips, the "em mim" mode tag, text selection.
- **Paper White on Terracotta** (`on-terra`): text and icons on terracotta fills.

### Secondary
- **Bookcloth Sage** (`cloth`): the top bar and the "em outra pessoa" guided block. The binding of the atlas.
- **Cloth Ink** (`cloth-ink`): text and icons on cloth.
- **Sage** (`sage`): outline of text buttons; a 16% sage veil is the hover on plate zones.
- **Sage Wash** (`sage-wash`): text-button hover, the "em outra pessoa" mode tag.
- **Sage Ink** (`sage-ink`): links, text-button labels, the "Como fazer" disclosure.

### Tertiary
- **Warning Red** (`alert`): contraindication and warning icons only.
- **Warning Wash** (`alert-wash`): background of the safety alert strip.

### Neutral
- **Atlas Paper** (`paper`): page background everywhere.
- **Sunk Paper** (`paper-sunk`): row and quiet-button hover.
- **Raised Paper** (`paper-raised`): the plate sheet, the tray, the player controls bar, the resume notice.
- **Hairline** (`rule`): every 1px rule, plate border, list divider, disabled primary fill, progress track.
- **Brown Ink** (`ink`): body text, plate outlines, leader lines, tag strokes, the selected filter pill.
- **Faded Ink** (`ink-soft`): secondary text, technical names, captions, meta.
- **Flesh** (`flesh`), **Muscle** (`muscle`), **Quiet Muscle** (`muscle-quiet`): the drawing's own pigments: body fill, muscles of the focused region, muscles outside focus.

### Named Rules
**The Terracotta Means Mine Rule.** Terracotta marks only what the person selected and the single primary action that moves them forward. Never decoration, never a heading color, never a second competing button.

**The Bookcloth Rule.** Structure is sage: the bar, text buttons, links, disclosures, the "outra pessoa" mode. Sage never marks a selection.

## Typography

**Display Font:** Libre Caslon Text (with Iowan Old Style, Georgia, serif), self-hosted at 400, 400 italic and 700.
**Body Font:** system-ui (with -apple-system, Segoe UI, Roboto, Helvetica Neue, sans-serif).

**Character:** A book serif for everything an atlas would print (titles, muscle names on the plate, numbers, captions, technical Latin names in italic), paired with the phone's own sans for everything the person operates.

### Hierarchy
- **Display** (400, clamp(2rem, 8vw, 2.75rem), 1.15): the first-run safety title; max 14ch.
- **Headline** (400, 2rem, 1.15): page titles (routine, safety, done). The player's technique title scales clamp(1.625rem, 6vw, 2.25rem).
- **Title** (400, 1.375rem, 1.15): top bar product name and safety section heads; region legend title at 1.5rem, technique entry titles at 1.3125rem.
- **Title Small** (400, 1.125rem): list section titles, tray count (1.0625rem).
- **Body** (400, 1rem, 1.5): muscle popular names, steps (1.0625rem in the player), prose held to 60 to 65ch.
- **Body Small** (400, 0.9375rem): hints, ledes in context, back link, alert text.
- **Label** (600, 0.875rem): button, chip and filter labels; mode tags at 0.75rem with 0.02em tracking.
- **Technical** (400 italic serif, 0.875rem, `ink-soft`): technical muscle names under the popular name.
- **Caption** (400 serif small caps, 0.8125rem, 0.06em): plate numbering, "Prancha II · Costas"; region map labels on the plate use the same small caps at 0.04em.
- **Timer** (300, clamp(3.5rem, 18vw, 5.5rem), 1, -0.02em, tabular): the countdown, legible at arm's length.

### Named Rules
**The Book and Bench Rule.** If an atlas would print it (a name, a title, a number, a caption), it is serif. If the person operates it (a button, a filter, a count of selected items in meta), it is sans. Headings are always serif at regular weight; 700 appears only on the current step number.

**The Popular First Rule.** The popular muscle name leads in body sans; the technical name follows in italic serif, smaller and faded.

## Layout

Single column, mobile first. Reading pages cap at 680px (routine, safety), the legend and region index at 640px, padded 16 to 20px at the sides. The atlas screen stacks the plate over the region list; the plate takes min(64dvh, 620px), shrinking to min(46dvh, 460px) once a region is opened so the legend shows below. A fixed tray (76px plus safe area) sits at the bottom with the primary action at thumb reach; the atlas pads its bottom by the tray height.

At 900px and up the atlas becomes two columns (plate minmax(380px, 1fr), list minmax(360px, 520px), 24px gap, max 1200px) and the plate goes sticky under the 56px top bar, sized to the viewport minus bar and tray. Guided-routine blocks pair into two columns from 520px.

Spacing rhythm runs on 4px steps, mostly 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48; section breaks inside a reading page are 28 to 32px. All honor safe-area insets top and bottom.

## Elevation & Depth

Flat paper. Depth comes from tone (paper, sunk paper, raised paper) and hairline rules, not shadow. The one shadow is the tray's upward ambient shadow, which separates the fixed bar from the scrolling sheet beneath it.

### Shadow Vocabulary
- **Tray lift** (`box-shadow: 0 -6px 18px oklch(0.3 0.03 60 / 0.08)`): the fixed bottom tray only.

### Named Rules
**The Flat Paper Rule.** Surfaces are printed, not stacked. Use a raised-paper tone and a 1px hairline before ever reaching for a shadow; the tray is the only exception.

## Shapes

Two shape families. The atlas itself is square: the plate is a 1px-ruled sheet with a 2px corner, lists are full-width hairline rows, mode tags have 4px corners. Controls are round: every button, chip, filter and segmented switch is a full pill (999px), player controls and numbered tags are circles. A small middle band exists for the few standalone blocks: 8px icon-button hovers, 10px for the resume and alert notices, 12px for the two guided-routine blocks. Strokes on the drawing are non-scaling so lines keep their hairline weight at any zoom.

### Named Rules
**The Hairline Leader Rule.** Labels attach to the drawing by a thin ink leader (0.8 to 1 unit) that starts at a filled anchor dot on the muscle and ends at a numbered circular tag or a small-caps label. No callout boxes, no pins, no tooltips on the plate.

## Components

### Buttons
Calm, pill-shaped, thumb-sized.
- **Shape:** full pill (999px); 48px tall for primary and secondary.
- **Primary:** burnt terracotta fill, paper-white 600 label, 20px side padding. Hover darkens to pressed terracotta; active scales to 0.98; disabled drops to hairline fill with faded ink. Transitions 160ms ease-out.
- **Secondary:** transparent with a 1px faded-ink outline, ink label; hover fills sunk paper.
- **Text button:** 40px, 1px sage outline, sage-ink 600 label (e.g. "Selecionar todos"); hover sage wash.
- **Round player buttons:** 52px circles with a hairline outline; the main play/pause is a 68px burnt-terracotta circle.
- **Guided routine blocks:** two 12px-cornered action blocks with label and meta lines: "em mim" in burnt terracotta, "em outra pessoa" in bookcloth sage.
- **Focus:** a 2px burnt-terracotta outline, 2px offset, on every focusable element.

### Chips and Tags
- **Selected-muscle chips:** terracotta wash pills, 32px, with a 28px circular remove button.
- **Filter pills:** 36px, hairline outline; the pressed one inverts to an ink fill with paper text.
- **Mode tags:** 4px-cornered labels at 0.75rem 600: terracotta wash with burnt terracotta for "em mim", sage wash with sage ink for "em outra pessoa".

### Lists and Rows
- **Ruled lists:** region index, legend, technique entries and safety list are rows between 1px hairlines; no card backgrounds. Rows are 52 to 60px; hover fills sunk paper.
- **Legend row:** a 26px numbered circle (serif numeral, ink outline) that turns terracotta when selected, the popular name over the italic technical name, and a 22px checkbox (5px corners) that fills burnt terracotta when checked.
- **Technique entry:** mode tag and meta line (duration, a five-dot dose meter in faded ink), serif title, a favorite toggle, then a sage "Como fazer" disclosure whose chevron rotates 90 degrees.

### Navigation
- **Top bar:** sticky 56px bookcloth bar with the serif product name, a back link in cloth ink, 44px icon buttons, and a Frente/Costas segmented pill (dark veil track, active segment in paper with ink text).
- **Tray:** fixed raised-paper bar with a hairline top rule and the tray lift shadow. Empty it teaches "Toque onde dói"; with selection it shows a serif count, the faded names, a "Limpar" text link and the primary pill "Ver massagens (N)".

### Notices
- **Alert strip:** warning wash, 1px warm-red hairline, 10px corners, red warning icon; for contraindications and warning signs. Warnings never hide behind a disclosure.
- **Resume notice:** raised paper, hairline, 10px corners.

### The Atlas Plate (signature)
An inline SVG sheet on raised paper with a hairline border. The body silhouette is flesh with an ink outline; muscles are washes with fiber hatching angled to the real fiber direction (finer hatching when focused). Outside the focused region muscles fade to 35% fill; in focus they take muscle pigment and darken on hover; selected they turn terracotta with a burnt-terracotta 1.6px stroke. On the body map, regions are invisible tap zones that show a 16% sage veil on hover, each with a small-caps label on a leader. On zoom, the viewBox eases in over 520ms, then leaders draw from muscle to tag (420ms each, 45ms stagger) and the numbered tags fade in after them. Under reduced motion, everything snaps.

### Routine Player
Paper page with a 3px terracotta progress line at the top, the serif technique title, the large tabular timer with a serif "Agora o outro lado" cue in burnt terracotta, a 2px ink time rule draining linearly, numbered steps (the current one in ink with a bold terracotta numeral, others faded), and a sticky raised-paper control bar.

## Do's and Don'ts

### Do:
- **Do** keep terracotta for selection and the single primary action per view (The Terracotta Means Mine Rule).
- **Do** set titles, names, numbers and captions in Libre Caslon Text at regular weight; keep operational UI in the system sans.
- **Do** attach labels to the drawing with 1px ink leaders, an anchor dot and a numbered circular tag.
- **Do** separate list content with 1px hairline rules on paper, not with card backgrounds.
- **Do** keep every touch target at 44px or more, primary actions at 48px, and the main player button at 68px.
- **Do** show the popular muscle name first and the technical name in faded italic serif beneath it.
- **Do** honor prefers-reduced-motion: the zoom and leader drawing snap to their end state.

### Don't:
- **Don't** build screens from stacks of rounded cards; rounded corners above 4px are for controls and the few standalone notices only.
- **Don't** use tiled glyph icons or icon-in-a-colored-square tiles.
- **Don't** use gradients on paper, cloth, the plate or any control.
- **Don't** add shadows beyond the tray lift; depth is paper tone and hairline.
- **Don't** use sage for selection or terracotta for structure.
- **Don't** put warnings or contraindications in a muted or collapsed style; they keep the alert red icon in view.
