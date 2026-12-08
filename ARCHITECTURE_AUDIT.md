# KOTONOHA Architecture Audit

**Audit baseline:** `839eaa4105076f0f70acefa54396a476f7a70a3e`  
**Scope:** static source inspection only; no runtime code or learner data was changed.

## Current structure

- The application is delivered from one `index.html` file (about 224.7 KB).
- The file contains one inline application script (about 197.1 KB) and one inline stylesheet (about 13.1 KB).
- The application script contains 128 named function declarations.
- The HTML contains 116 inline event-handler attributes and 106 unique element IDs.
- The current source has no duplicate DOM IDs.
- Application behavior is exposed through classic-script global functions because markup calls functions such as `go()`, `closeModal()`, `startMockExam()`, and the practice-module handlers directly.
- Vocabulary and curriculum data are represented both in JSON files and embedded JavaScript arrays. The current validator compares these copies; that consistency check must be retained during any data extraction.
- Persistence is already concentrated around a shared state object and save/backup helpers, but feature functions still live in the same script.
- The browser smoke server currently serves only `index.html`. The syntax workflow and data validator also inspect the inline script in `index.html`; moving assets without updating these test tools would create false-green or broken CI.

## Main architectural risks

1. A large shared script makes changes harder to isolate and review.
2. Inline event handlers couple HTML markup to global function names.
3. Embedded and JSON data copies can drift if the existing validation is weakened.
4. Storage, progress, and practice completion are cross-feature concerns; moving them independently without preserving their contracts could damage existing learner records.
5. The current CI tooling assumes inline source and a single-file test server, so a mechanical extraction alone is not a complete migration.

## Safe migration sequence

### Stage A — Separate presentation assets without changing behavior

- Move the existing stylesheet to `assets/app.css`.
- Move the existing classic application script to `assets/app.js`.
- Keep the script as a classic script initially; do not switch to ES modules while inline handlers still depend on global function declarations.
- Update the browser smoke server to serve static files safely with correct MIME types.
- Update the syntax workflow to check `assets/app.js`.
- Update the data validator to read application source from the new asset while continuing to inspect actual HTML markup separately.
- Require the existing browser smoke and data validation workflows to pass before proceeding.

### Stage B — Establish data ownership

- Choose one canonical source for vocabulary and curriculum data.
- Keep explicit consistency checks during the transition.
- Avoid changing vocabulary IDs, lesson IDs, question IDs, or persisted state keys.
- Keep old backup schema migration behavior unchanged.

### Stage C — Extract shared application services

- Isolate state initialization, storage reads/writes, backup migration/merge, active-practice checkpoints, and completion transactions.
- Preserve the current storage key and serialized field names.
- Add focused tests for legacy backup restore and failed-write rollback before moving feature code.

### Stage D — Split feature areas incrementally

Recommended boundaries:
- course and lesson progression;
- vocabulary and flashcards;
- grammar knowledge base;
- listening and shadowing/recording;
- food-manufacturing learning and assessments;
- progress reports and wrong-answer review.

Move one boundary at a time and keep the browser smoke suite green after each change.

### Stage E — Reduce global coupling

- Replace inline event-handler attributes with registered event listeners.
- Only after global coupling is removed should the project consider ES modules or a build step.
- Keep GitHub Pages deployment static unless a demonstrated requirement justifies a build pipeline.

## Non-negotiable compatibility rules

- Do not change the existing localStorage key or silently discard unknown learner data.
- Do not rename persisted fields or practice-module identifiers without a versioned migration.
- Do not alter scoring, question ordering, or lesson unlocking as part of a structural-only change.
- Do not remove the vocabulary/curriculum consistency checks.
- Keep the current pull request as draft and unmerged until device checks and owner approval are complete.

## Audit conclusion

The safest next implementation step is Stage A: extract CSS and JavaScript as static assets while updating the test server, syntax workflow, and data validator in the same change. Feature-level modularization should follow only after that compatibility-preserving boundary is proven by CI.
