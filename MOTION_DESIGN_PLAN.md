# KOTONOHA Motion Design Plan

Status: Phases 1–3 implemented and CI-verified; Phase 4 device/performance acceptance pending
Created: 2026-12-09
Scope: iOS-inspired, brand-led motion and interaction quality for 言和 · ことのは

## Product intent

Build a calm, tactile, polished interaction language that feels at home on iPhone while retaining KOTONOHA's own warm, literary visual identity. Motion should clarify state, continuity, and feedback—not decorate every action. Learning content, input responsiveness, data integrity, and accessibility take priority over animation.

## Existing implementation inventory

- The app loads a dedicated `assets/motion.css` after `assets/app.css`; the dedicated file already contained button/tile feedback, page entrance, modal/sheet entrance, focus styling, and a reduced-motion rule. The two stylesheets previously had overlapping interaction rules and independent timing values.
- Page changes still hide the outgoing section immediately; there is no coordinated exit/entry transition.
- The modal has a blurred scrim and entrance animation, but closing remains immediate because the modal is hidden directly.
- Flashcard front/back content currently switches with the `.hide` class; there is no 3D flip.
- Quiz answers already receive correct/incorrect color styling and textual explanations, but no consistent feedback motion.
- Progress bars previously changed width without a dedicated transition; Phase 1 now gives them a shared emphasis token.
- `prefers-reduced-motion: reduce` was present but only shortened durations. Phase 1 now disables nonessential animations/transitions and touch transforms, with a dedicated Playwright emulation test.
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

- Fast interaction: 140 ms.
- Standard state transition: 200 ms.
- Emphasized surface transition: 280 ms.
- Standard easing: `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Gentle spring-like easing: `cubic-bezier(0.2, 0.85, 0.25, 1)`; use sparingly for surface entry, not every control.
- Touch response: scale 0.985 with a restrained color/background shift.
- Page/sheet movement: small vertical offsets (roughly 6–12 px) combined with opacity.
- Motion should use transform and opacity wherever practical. Do not claim a guaranteed 60 fps; profile on representative devices and treat 60 fps as a target.

Exact values may be tuned after device testing, but components should consume tokens rather than invent per-component timings.

## Delivery phases

### Phase 1 — Motion foundation <done>
- Added semantic tokens (140/200/280 ms), standard and gentle easing, and a shared 0.985 press scale in `assets/motion.css`.
- Consolidated the existing dedicated motion stylesheet as the single source of truth; removed the duplicate Phase 1 motion block from `assets/app.css`.
- Applied shared timings to buttons, tiles, page/sheet entrance, tabs, fields, vocabulary rows, and progress bars.
- Kept hover elevation restricted to fine pointer devices and aligned touch press feedback across buttons, tiles, words, lessons, and tabs.
- Strengthened `prefers-reduced-motion: reduce` to disable nonessential animation and transitions and suppress press transforms.
- Added Playwright checks for shared token values and reduced-motion behavior. Existing iPhone-width overflow checks remain in the same browser suite.

### Phase 2 — Navigation and modal continuity <done>
- Added coordinated page exit/entry while preserving page IDs, tab state, section rendering, and existing navigation cleanup (including speech and shadowing teardown).
- Added a short page-exit animation; outgoing sections are hidden after the visual transition, while rapid navigation cancels stale exit timers and settles on exactly one visible page.
- Added modal fade/sheet dismissal. Closing begins immediately and does not delay save or learning logic; reopening cancels the pending close timer so a stale callback cannot hide the reopened modal.
- Reduced-motion mode bypasses page and modal exit delays and hides surfaces immediately.
- Added Playwright coverage for rapid page switching, modal close/reopen during dismissal, final hidden state, and reduced-motion navigation/modal behavior.

### Phase 3 — Learning interactions <done>
- Rebuilt the vocabulary card faces as a single 3D rotating surface. Front/back visibility is conveyed with `aria-hidden`, while the flip uses transform and preserves the existing vocabulary content and controls.
- Added one shared answer-feedback helper and applied it across all 12 course, exam, listening, roleplay, and food-manufacturing answer handlers. Correct and selected-incorrect choices receive restrained, distinct feedback motion and retain the existing explanatory text.
- Progress-bar width already consumes the shared emphasis timing token introduced in Phase 1.
- Preserved all current question IDs, scoring, resumable checkpoints, save/rollback behavior, vocabulary mastery state, and backup structure.
- Added Playwright coverage for forward/reverse flashcard flips, accessible face state, and both correct and incorrect answer feedback.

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

Phases 1–3 are implemented on the existing Draft PR branch. Phase 1 runtime commit `7ac1186a4a70320345d069ec8c15395dec866d21` passed JavaScript/data validation (run `48129113594`) and Chromium browser smoke (run `48129113611`). Phase 2 final commit `b7095b8b121e38d5419c4ebfb327eb955505b8da` passed JavaScript/data validation (push run `48130802789`, PR run `48130816311`) and Chromium browser smoke (push run `48130802784`, PR run `48130816384`). Phase 3 final runtime commit `dc5acccd50d8c67ac09bcb939bec5c2a57fabcc2` passed JavaScript/data validation (run `48132032548`) and Chromium browser smoke (run `48132032578`). Browser tests cover reduced motion, rapid page changes, modal close/reopen, flashcard forward/reverse flips, accessible face state, and correct/incorrect answer feedback. Validation caught and corrected a flip-state binding and a test fixture that bypassed the modal lifecycle. No application data schema, lesson/question IDs, storage keys, backup format, or learner records were changed. Physical iPhone Safari/Chrome testing and real-device frame profiling have not yet been performed; 60 fps remains a target, not a verified guarantee. PR #1 remains open, Draft, and unmerged.
