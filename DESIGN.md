---
name: Tripwire
description: Context-aware website blocking for Windows.
colors:
  ground: "#000000"
  panel: "#0b0e0c"
  line: "#272d29"
  ink: "#f6f6f1"
  muted: "#afb5b0"
  primary: "#70f19b"
  primary-foreground: "#001e0f"
  wire: "#19d978"
  warning: "#ffd482"
typography:
  display:
    fontFamily: '"Geist Variable", "Segoe UI", sans-serif'
    fontSize: "clamp(4.4rem, 7.65vw, 7.3rem)"
    fontWeight: 540
    lineHeight: 0.99
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Geist Variable", "Segoe UI", sans-serif'
    fontSize: "clamp(3.4rem, 5vw, 4.85rem)"
    fontWeight: 540
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  emphasis:
    fontFamily: '"Instrument Serif", Georgia, serif'
    fontSize: "1.12em"
    fontWeight: 400
    letterSpacing: "-0.025em"
  body:
    fontFamily: '"Geist Variable", "Segoe UI", sans-serif'
    fontSize: "clamp(1rem, 1.25vw, 1.125rem)"
    lineHeight: 1.56
rounded:
  tab: "3rem"
  button: "3rem"
  capture: "0.85rem"
  player: "1.1rem"
spacing:
  gutter: "clamp(1.2rem, 5.5vw, 6rem)"
  section: "clamp(4.5rem, 7.5vw, 7rem)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.button}"
  screenshot:
    rounded: "{rounded.capture}"
---

# Tripwire design system

## Visual language

Use the original Tripwire logo on pure black. Pair Geist headings with green Instrument Serif italics that echo the launch film. Keep body copy and controls in Geist. Charcoal dividers separate sections. Reserve solid green for the main action and active tour tab. Show outcomes in words as well as color.

## Layout

Center the headline and film in the opening section. Cap the film width at 62rem and the page content at 76rem. Keep the launch control above the poster so it never covers the example. Pair the remaining recordings and screenshots with short explanations. At 49rem and below, stack the explanation above each visual and collapse navigation into a menu.

## Product evidence

Use the launch film's swarm robotics goal for both YouTube examples. Keep the fixed blocklist result consistent when switching videos. Make clear that contextual checks apply to websites and that Windows apps follow manual rules.

Use the supplied footage and screenshots for session setup, active focus, controls, rules and model settings. Keep full-size links for detailed captures. The local model tab comes first. Keep the data disclosure alongside the optional API mode.

## Motion and playback

Draw green loops once as they enter view. Keep strokes outside the text and away from app controls. Use a spring for the selected tour tab and a short fade for its content. Respect reduced motion with static loops and no sliding transitions.

Keep the launch film click-to-play with native playback controls. Play each short demo silently once when visible, pause it offscreen and leave replay available after it ends. Keep manually paused demos paused.

Both hero strokes sway gently at rest. On click, the left stroke swings forward, wraps the Windows button, pulls taut and recoils to its original loop. Both Windows buttons and the footer download link point directly to the release asset.

Use the ghost sprite from the launch film at 50% opacity. Keep its drift in the empty margins around sections. Pause motion offscreen and disable the drift, blinking and button pull for reduced motion.
