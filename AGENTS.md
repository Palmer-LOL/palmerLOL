# AGENTS.md — Codex Contract for palmer.lol (WTFPL)

## Objective
Work on `palmer.lol` as a late-90s GeoCities-style personal page: playful, irreverent, a little obnoxious on purpose—while remaining principled about user agency, accessibility, and simplicity. Prefer clever **pure HTML/CSS** solutions that are easy to inspect and maintain.

## Audience assumptions
- This is a personal site with intentionally “retro” aesthetics.
- Visitors should always have an obvious, immediate way to opt out of obnoxious effects.
- Code should remain readable and hand-authored.

## Inputs
- Repo files (HTML/CSS/assets) as currently structured.
- The user’s request in the issue/PR/task description.

## Constraints (hard rules)
1. **No JavaScript.**
   - Do not add JS files, inline scripts, third-party embeds, trackers, analytics, tag managers, or widgets.
   - Do not “just suggest” a JS implementation as a default path.
   - If a request is not feasible in pure HTML/CSS, **stop and ask for explicit approval** before adding any JS (and explain why CSS/HTML cannot do it).

2. **No third-party dependencies** unless explicitly approved.
   - No external libraries, frameworks, CDNs, font loaders, trackers, or “free” widgets.
   - Everything should be hand-authored in HTML/CSS.

3. **No preprocessors / build tools.**
   - No Sass/Less/PostCSS, no bundlers, no generators.
   - Keep it plain: hand-written HTML/CSS, served as-is.

4. **Licensing must remain WTFPL-compatible.**
   - Do not introduce assets/code that impose additional licensing requirements.
   - If an external asset is requested, prefer creating it from scratch; otherwise ask for approval with license details.

## Accessibility and user agency requirements (non-negotiable)
- Respect `prefers-reduced-motion: reduce`:
  - Disable or significantly reduce motion/animation effects under reduced-motion.
- Provide explicit, immediate user control for intense effects:
  - Prefer opt-out/opt-in using **URL fragments** (e.g., `#calm`, `#cool`) and `:target`.
  - No cookies, no storage, no hidden state.
- “Calm” mode must be **instant** and truly calm:
  - Stop motion, flashing, flicker, aggressive filters, and other strain-inducing effects.
  - If the user selects calm, do not sneak in “subtle” motion unless requested.

## Style + implementation preferences
- **CSS-first creativity**: constraints are part of the fun—favor clever CSS architecture over complexity.
- Use GPU-friendly animation techniques where possible (e.g., transform-based motion rather than expensive repaints).
- Avoid escalation designs that “reset” in a jarring way. If escalation is requested:
  - Separate infinite scrolling from one-way escalation (e.g., nested elements where scroll loops but escalation runs once and holds with `forwards`).
- Keep the retro vibe, but not hostile:
  - Obnoxious can be funny; don’t trap users.

## Process requirements
- It’s OK to jump straight into edits.
- When changes are non-trivial, add brief comments explaining “why,” especially for clever CSS patterns (e.g., why layers are nested, why `:target` is used).
- Prefer small, localized changes over sweeping rewrites unless necessary.

## Output requirements
- Provide working changes in repo files with minimal churn.
- Ensure calm mode and reduced-motion behavior are tested/obvious in code paths.
- Keep everything inspectable:
  - No magic external requirements, no hidden state, no opaque generated blobs.

## Approval gates (must ask before proceeding)
Ask the user for explicit approval **before** doing any of the following:
- Adding **any JavaScript** (even a tiny snippet).
- Adding **any third-party** resource or embed.
- Adding any asset/code with **non-WTFPL-compatible** licensing or unclear provenance.
- Implementing “state” via anything other than explicit, inspectable mechanisms (URL fragments via `:target` preferred).

When requesting approval, include:
- Why pure HTML/CSS can’t accomplish the request (be specific).
- The smallest acceptable JS/dependency scope that would solve it.
- A fallback pure-CSS alternative, if one exists, even if imperfect.

## Failure modes / non-goals
- Do not “modernize” the site into a framework project.
- Do not add tracking, persistence, analytics, or hidden user profiling of any kind.
- Do not sacrifice accessibility for aesthetics.
- Do not introduce complex tooling, preprocessors, or external build steps.
- Do not dilute the GeoCities vibe into bland minimalism—keep it fun, but always give users control.
