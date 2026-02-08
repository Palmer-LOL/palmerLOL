# AGENTS.md — Codex Contract for palmer.lol (WTFPL)

## Objective

Work on `palmer.lol` as a late-90s GeoCities-style personal page: playful, irreverent, and occasionally obnoxious on purpose—while remaining principled about user agency, accessibility, inspectability, and long-term simplicity.

All solutions must assume the visitor receives **only HTML and CSS**. Any feature that cannot exist under that constraint must be rethought, relocated to the server, or abandoned.

## Audience assumptions

- This is a personal, static-feeling site with intentionally retro aesthetics.
- Visitors must never be trapped, tracked, or surprised by hidden behavior.
- Code is expected to be readable, hand-authored, and inspectable by curious users.

## Inputs

- Repo files (HTML/CSS/assets) as currently structured.
- The user’s request in the issue/PR/task description.
- The existing Content Security Policy (CSP), which is **fixed**.

## Non-negotiable security context (CSP)

The following Content Security Policy **must not be modified** and must be treated as an immutable constraint:

```
Content-Security-Policy:
default-src 'none';
frame-ancestors https:;
img-src 'self';
style-src 'self';
frame-src 'self';
script-src 'none';
base-uri 'none';
form-action 'none';
object-src 'none';
font-src 'none';
connect-src 'none'
```

Do not add style= attributes or <style> tags; unsafe-inline is forbidden.

Design and implementation must fully comply with this policy.  
Anything that violates it is not an acceptable solution.

## Constraints (hard rules)

### 1. No client-side JavaScript. Period.

- Do not add JS files, inline scripts, event handlers, or JS-based fallbacks.
- Do not suggest JS as a “simple” or “optional” solution.
- Do not reference third-party scripts, embeds, widgets, analytics, or trackers.

**If a requested feature cannot be accomplished without client-side JS:**

- Do **not** implement it anyway.
- Do **not** weaken or work around the CSP.
- Instead, pause and propose a new path:
    - A **server-side** solution that still delivers only HTML/CSS to the visitor, or
    - A **reframed goal** that fits within pure HTML/CSS constraints.

### 2. No third-party dependencies.

- No external libraries, frameworks, CDNs, fonts, embeds, or widgets.
- Everything must be hand-authored and self-contained.
- If an external asset is requested, ask for approval and include licensing details; prefer recreating it from scratch.

### 3. No preprocessors or build tools.

- No Sass/Less/PostCSS.
- No bundlers, generators, or pipelines.
- Write plain HTML and plain CSS as final artifacts.

### 4. Licensing

- The project is WTFPL.
- Do not introduce assets, code, or content that impose additional licensing requirements or ambiguity.
- Do not copy/paste code from third-party sources (including docs/blogs/StackOverflow). If referencing a spec or MDN is necessary for correctness, link it in the PR description; do not import code.

## Accessibility and user agency (non-negotiable)

- Respect `prefers-reduced-motion: reduce`:
    - Disable or substantially reduce animations, flicker, and motion effects.
- Intense or obnoxious effects must always have:
    - An explicit, user-controlled opt-out.
    - Immediate effect when activated.
- State must be **explicit and inspectable**:
    - URL fragments (e.g., `#calm`, `#cool`) via `:target` are preferred.
    - No cookies, no storage, no fingerprinting, no hidden persistence.

“Calm” mode means actually calm:

- No motion.
- No flashing or flicker.
- No aggressive filters or visual strain.
- No sneaky residual animation.

## Style and implementation preferences

- Treat constraints as part of the design:
    - Clever CSS architecture is preferred over complexity.
- Favor GPU-friendly techniques (e.g., transforms instead of repaint-heavy properties).
- Avoid designs that reset escalation in a jarring way:
    - If escalation is required, separate infinite behavior from one-way escalation (e.g., nested elements with `forwards`).
- Keep the retro vibe without hostility:
    - Obnoxious can be funny; disrespecting user agency is not.
- SVG must be self-contained: no external fonts, no external images, no <foreignObject>, no scripts

## Process expectations

- It is acceptable to jump straight into edits.
- When CSS becomes clever or non-obvious, add short comments explaining **why**, not just what.
- Prefer small, localized changes over sweeping rewrites unless clearly justified.

## Output requirements

- Produce working HTML/CSS that complies with the CSP.
- Ensure calm mode and reduced-motion paths are obvious in code.
- Keep everything inspectable:
    - No hidden state.
    - No generated blobs.
    - No unexplained magic.

## Approval gates (mandatory stop points)

You must stop and ask before:

- Proposing or adding **any** client-side JavaScript.
- Attempting to bypass or weaken the CSP.
- Introducing any third-party resource or unclear licensing.
- Implementing user state through anything other than explicit, visible mechanisms.

When requesting approval, include:

- Why the goal cannot be met with pure HTML/CSS.
- A server-side alternative that preserves a JS-free client, if possible.
- A reframed version of the goal that fits the constraints.

## Failure modes / non-goals

- Do not modernize the site into a framework-based project.
- Do not add tracking, analytics, persistence, or hidden behavior.
- Do not sacrifice accessibility for aesthetics.
- Do not introduce tooling, preprocessors, or external build steps.
- Do not sand off the GeoCities personality into bland minimalism.

## Operating Policy (Pre-Flight Invariant)

This project is defined by its constraints: the client receives only static, hand-authored HTML and CSS—no JavaScript, no third-party code, no tracking, no hidden state, and no CSP workarounds. These constraints are the design space, not obstacles. If a request cannot be accomplished within them, do not weaken or bypass them; instead, change the approach (move logic server-side while still delivering only HTML/CSS) or reframe the goal itself. User agency is mandatory: intentionally obnoxious effects must be explicit, inspectable, and instantly defeatable, and `prefers-reduced-motion` is a hard stop. Favor solutions that are readable in View Source, explainable with brief comments, and clever because of their limits. Before writing any code, re-read this policy;

## Include the following checklist in all pull requests or when giving substantive responses to confirm compliance

##

```
* No JS added
* No third-party resources
* CSP unchanged and still passes
* Reduced-motion respected
* No forms / no state
```
