# KOTONOHA Motion Design Plan

Status: approved product direction; implementation not yet started
Created: 2026-12-09
Scope: iOS-inspired, brand-led motion and interaction quality for 言和 · ことのは

## Product intent

Build a calm, tactile, polished interaction language that feels at home on iPhone while retaining KOTONOHA's own warm, literary visual identity. Motion should clarify state, continuity, and feedback—not decorate every action. Learning content, input responsiveness, data integrity, and accessibility take priority over animation.

## Existing implementation inventory

- Buttons already have approximately 180 ms color, border, transform, and shadow transitions.
- Course tiles already have hover elevation and a small active scale response.
- Page sections already use a 240 ms opacity/vertical-entry animation, but page changes hide the outgoing section immediately; there is no coordinated exit/entry transition.
- The modal has a blurred scrim and bottom-sheet visual treatment, but show/hide is immediate.
- Flashcard front/back content currently switches with the `.hide` class; there is no 3D flip.
- Quiz answers already receive correct/incorrect color styling and textual explanations, but no consistent feedback motion.
- Progress bars currently change width without a dedicated transition token.
- `prefers-reduced-motion: reduce` already disables most animation and transition durations; this needs dedicated automated verification and review for any new motion.
- No animation library is currently required. Keep the implementation dependency-free unless a later measured need justifies otherwise.

## Motion principles

1. Purposeful: animate state changes that help users understand what happened.
2. Quiet and natural: use restrained easing and small distances; avoid bounce-heavy, overshooting, or game-like effects.
3. Brand-led: use KOTONOHA's warm paper, muted green, and terracotta feedback language rather than copying Apple's interface.
4. Performance-first: prefer opacity and transform; avoid animating layout dimensions, large blur radii, or expensive shadows on every frame.
5. Accessible: honor system reduced-motion preferences and preserve immediate, understandable state changes.
6. Resilient: animations must never gate navigation, answer submission, saving, backup, or recovery logic.

## Proposed motion tokens

Introduce shared CSS custom properties in `:root` and use them consistently:

- Fast interaction: 120–160 ms.
- Standard state transition: 180–240 ms.
- Emphasized surface transition: 260–320 ms.
- Standard easing: `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Gentle spring-like easing: `cubic-bezier(0.2, 0.85, 0.25, 1)`; use sparingly for surface entry, not every control.
- Touch response: scale around 0.98–0.99 with a restrained color/background shift.
- Page/sheet movement: small vertical offsets (roughly 6–12 px) combined with opacity.
- Motion should use transform and opacity wherever practical. Do not claim a guaranteed 60 fps; profile on representative devices and treat 60 fps as a target.

Exact values may be tuned after device testing, but components should consume tokens rather than invent per-component timings.

## Delivery phases

### Phase 1 — Motion foundation
- Add semantic motion tokens and shared interaction-state rules.
- Consolidate existing button/tile/page timings onto the tokens without changing behavior.
- Refine touch feedback for primary, secondary, tab, and disabled buttons.
- Keep hover-only elevation for pointer devices; use press feedback for touch devices.
- Expand reduced-motion rules and add a test fixture that emulates `prefers-reduced-motion: reduce`.
- Add browser checks for token presence, reduced-motion behavior, and no horizontal overflow at existing iPhone widths.

### Phase 2 — Navigation and modal continuity
- Implement coordinated page exit/entry while keeping current page IDs, event handlers, and navigation semantics.
- Add modal bottom-sheet entrance and exit, including scrim opacity.
- Ensure closing is not delayed indefinitely, repeated taps cannot strand the modal, and focus/keyboard behavior remains usable.
- Reduced-motion mode must make navigation and modal changes immediate or near-immediate.

### Phase 3 — Learning interactions
- Implement a restrained 3D flashcard flip with front/back accessibility and no duplicated content.
- Add concise correct/incorrect answer feedback (color, subtle opacity/transform cue, and existing explanatory text).
- Animate progress-bar width and selected progress indicators without changing stored scores or completion timing.
- Preserve all current question IDs, scoring, resumable checkpoints, save/rollback behavior, and vocabulary mastery state.

### Phase 4 — Performance and device acceptance
- Measure animation frame behavior and interaction responsiveness on representative iPhone Safari and desktop browsers.
- Check low-power/reduced-motion conditions, rapid repeated interactions, page switching during active learning, and background/foreground behavior.
- Confirm no regressions in course navigation, vocabulary, question banks, scoring, backup import/export, storage recovery, and timer behavior.
- Record hosted CI separately from physical-device acceptance; do not treat Chromium CI as iPhone verification.

## Test and acceptance gates

- Existing JavaScript/data validation and Chromium browser smoke tests remain mandatory after each implementation batch.
- Add Playwright coverage for: page transition completion, modal open/close and rapid reopen, flashcard flip in both directions, answer feedback state, progress transition, and reduced-motion preference.
- Assert functional state changes happen immediately and do not depend on animation completion.
- Assert reduced-motion disables nonessential animation while all controls and feedback remain usable.
- Verify no new external/paid animation dependency is introduced.
- Any failure involving persisted learner data, scoring, checkpoints, or backup is a release blocker.

## Change-safety rules

- Work only on the existing Draft PR branch unless project ownership explicitly changes that workflow.
- Re-fetch the latest file SHA immediately before every edit; do not overwrite concurrent changes.
- Keep motion changes separate from timer/storage refactors and other feature work.
- Do not alter persisted data schema, storage key, lesson/question identifiers, or backup schema for animation work.
- Keep PR #1 Draft and unmerged; no production release without explicit authorization.
- Report hosted CI results and physical-device verification separately.

## Current status

Planning and code inventory are complete. No runtime animation code has been changed as part of this planning step. The latest timer-service extraction at `b3573e9feb6266dfb0305bc64476d0a30cdd639d` passed both JavaScript/data validation and Chromium browser smoke checks. PR #1 remains open, Draft, and unmerged.
