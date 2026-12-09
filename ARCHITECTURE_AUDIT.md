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


## Implementation status — 2026-12-09

The Stage A extraction described above is now implemented on the development branch. This section supersedes the earlier statement that Stage A is the next implementation step.

### Verified repository state

- Branch: `codex/upgrade-japanese-learning-assistant-2026-12-08`
- Verified head at audit time: `537657e8ab574b4448eabc31c40f3c11726052bd`
- `index.html`: 19,073 bytes; application stylesheet and script are external assets.
- `assets/app.css`: 13,059 bytes.
- `assets/app.js`: 271,458 bytes.
- The app remains a classic script so existing inline event handlers can continue to resolve global functions.
- The browser smoke server serves HTML, CSS, and JavaScript with explicit MIME types and rejects paths outside the repository root.
- The data validator reads the extracted application assets and still compares embedded vocabulary/curriculum data with their JSON counterparts.

### CI evidence

For the verified head above, the GitHub Actions PR checks completed successfully:

- Check application JavaScript — run `48108242529`, conclusion `success`; both the JavaScript syntax check and data/question-bank validation steps passed.
- Browser smoke test — run `48108242466`, conclusion `success`; Playwright Chromium browser smoke step passed.

These are hosted CI results, not physical-device results. iPhone Safari/Chrome, real microphone permission behavior, and lock-screen/background behavior remain pending manual device acceptance.

### Next safe sequence

1. Treat Stage A as complete; do not repeat the extraction.
2. Before moving shared persistence code, finish reviewing the existing backup schema, migration, merge, rollback, and active-practice checkpoint contracts in `assets/app.js` and `scripts/validate-data.cjs`.
3. Add focused regression fixtures for storage-key preservation, unknown-field handling, legacy backup restoration, merge idempotency, and failed-write rollback where coverage is not already explicit.
4. Only then begin Stage C by extracting one persistence boundary at a time. Keep `jpStudyApp_v1`, serialized field names, lesson/question/session IDs, and unknown learner data behavior compatible.
5. For every code change, require both CI workflows to pass before the next extraction. Do not treat a documentation-only update as proof of runtime behavior.
6. Keep PR #1 open and Draft. Do not merge, mark ready, or publish Pages without explicit owner approval.

### Current decision

Stage A is complete and CI-green at the recorded commit. The next implementation task is a persistence-compatibility review, not further mechanical asset splitting. No learner data or production deployment was modified by this audit update.

## Persistence compatibility review — 2026-12-09

This review is based on source inspection of `assets/app.js` and the behavioral/static contracts in `scripts/validate-data.cjs`. It does not claim physical-device validation.

### Confirmed contracts

- The storage key remains `jpStudyApp_v1`.
- Startup overlays saved data onto defaults with `state={...state,...saved}`, retaining extension properties not known to the current build.
- Normal saves serialize the complete in-memory `state` object.
- Backup import migrates and validates the payload, prepares a merged state, writes that merged state to localStorage, and only then swaps the in-memory `state`. A failed import write therefore leaves the current in-memory state unchanged.
- Practice completion uses a transaction-like helper: it appends the result and clears the active checkpoint, then restores both in-memory values if `save()` reports failure.
- Merge behavior has substantial existing regression coverage for legacy schema migration, timestamp conflicts, tombstones, duplicate attempts, reviewed wrong answers, and resumable practice checkpoints.
- The importer intentionally rejects state keys outside its explicit allowlist rather than silently discarding them.

### Compatibility risks to resolve before extraction

1. **Forward-added local fields versus backup allowlist.** Startup and ordinary saves preserve unknown local fields, and export serializes the full state. However, the backup migration allowlist rejects fields it does not recognize. If a later application version adds a persisted field and an older version opens that data and exports it, that older version may produce a backup that its own importer rejects. This is a forward-compatibility risk, not evidence that current known-schema backups are broken. Before changing the policy, define a versioned rule for extension fields, unsafe property names, and validation of unknown values; do not simply remove the allowlist.
2. **General save failure semantics.** `save()` reports a failed localStorage write but does not generically roll back every preceding in-memory mutation. The practice-completion helper and backup-import handler provide explicit rollback/order guarantees for their own transactions. Each other write path must be reviewed before moving persistence behind a service facade.
3. **Startup recovery side effects.** State normalization and active-practice validation occur during initialization, and recovery may save a corrected checkpoint. A storage-service extraction must preserve the current no-overwrite behavior when initial storage parsing fails.

### Stage C entry criteria

- Add behavioral tests for startup with a valid legacy record, malformed storage JSON, unavailable/throwing storage reads, and throwing writes.
- Add an explicit compatibility decision and fixtures for an exported payload containing a future extension field; preserve current rejection behavior until the migration policy is deliberately changed.
- Exercise failed-write behavior for both transactional practice completion and backup import, asserting that the original in-memory state and persisted value remain unchanged where promised.
- Only after those contracts are tested, extract the smallest storage adapter boundary. Keep the classic-script global interface, `jpStudyApp_v1`, serialized field names, lesson/question/session IDs, and existing UI callbacks unchanged.

### Latest hosted CI evidence

At branch head `eb4c256dddd7cb3f0869d9f628d55d59523ccc3b`:

- JavaScript syntax and data validation run `48112063598`: success.
- Playwright Chromium browser smoke run `48112063534`: success.

These are hosted CI results only. iPhone Safari/Chrome, microphone permissions, and lock-screen/background behavior remain unverified on physical devices. This review changed no runtime code and no learner data.

### Startup corruption regression coverage — 2026-12-09

- Extended `scripts/browser-smoke.cjs` with browser-level fixtures for three malformed persisted values: invalid JSON (`{`), an array (`[]`), and a JSON string primitive.
- For each fixture, the browser test verifies that the storage warning is visible, the exact original localStorage value remains unchanged after page startup, and a normal vocabulary mastery interaction cannot overwrite the damaged source record.
- Hosted CI for commit `151647b06685e1cf16915c3eefbc5a5b461bd377`:
  - JavaScript syntax and curriculum/data validation run `48114325762`: success.
  - Playwright Chromium browser smoke run `48114341808`: success.
- This verifies the malformed-storage protection in the automated Chromium environment. It does not establish iPhone Safari/Chrome or physical-device storage behavior.


## Stage C implementation — backup service extraction (2026-12-09)

- Added `assets/backup.js` as a dedicated classic-script service for `migrateBackupPayload()` and `mergeBackupState()`.
- Loaded the backup service after `assets/storage.js` and before `assets/app.js`; the application continues to call the same global function names from its existing import handler.
- Removed the migration and merge implementations from `assets/app.js`; backup schema allowlists, supported schema versions, timer-pausing behavior, conflict resolution, deduplication, and tombstone semantics were moved without intentional behavior changes.
- Extended `scripts/validate-data.cjs` to verify service ownership and script order. Existing behavioral fixtures continue to exercise legacy schema migration, unknown-field rejection, cross-device merges, repeat-import idempotency, reviewed mistakes, resumable practice, and all nine practice-result collections.
- Verified head for this extraction: `f6e3a0625561f6a8cbec04884dd809341adf2cf0`.
- CI: JavaScript syntax + curriculum/data validation — run `48121618211`, success; Playwright Chromium browser smoke — run `48121618125`, success.
- Scope remains deliberately narrow: backup schema validation still depends on application question-bank constants and remains in `assets/app.js`; only migration and merge policy have been extracted. The storage adapter remains a thin I/O boundary. No learner-data format, storage key, or backup schema version was changed.
- These are hosted CI checks, not physical-device acceptance. iPhone Safari/Chrome, microphone permission, and lock-screen/background behavior remain unverified on real devices.

### Next safe Stage C step

Before extracting progress/session services, add explicit browser-level fault-injection coverage for storage read/write failures and failed practice-completion persistence. Keep transaction rollback behavior unchanged, then extract only a boundary whose dependencies and recovery contract are covered by tests.


## Stage C implementation — practice completion transaction (2026-12-09)

- Added `assets/progress.js` containing the shared `persistPracticeCompletion()` transaction. The helper still appends one result and clears the active checkpoint before saving; if persistence fails, it removes the tentative result and restores the exact prior checkpoint. The existing success/failure contract is unchanged.
- Loaded `progress.js` after storage and backup services and before `app.js`. This preserves the classic-script global function contract; the state, save function, and resume-notice renderer are resolved when the transaction is called.
- Extended the data validator to verify service ownership and script order. Its behavioral regression fixture continues to prove failed-write rollback and successful commit semantics.
- Browser smoke coverage now also injects denied localStorage reads and writes, verifies the warning UI, and asserts that the original persisted bytes remain unchanged. Existing browser scenarios still cover failed lesson and practice completion writes, including retryable checkpoints.
- Verified head: `b2ddefd35fc146324236e525025f4928a45e85b0`.
- CI: JavaScript syntax + vocabulary/curriculum/question-bank and service validation — run `48122909777`, success; Playwright Chromium browser smoke — run `48122909813`, success. The storage read/write fault-injection suite also passed in the same browser run.
- No persisted state fields, storage key, backup schema version, lesson IDs, question IDs, or practice-module identifiers were changed.

### Next safe Stage C step

Review startup state initialization and timer recovery as a single dependency boundary before extracting either. Keep the malformed-storage preservation, denied-read/no-write behavior, legacy state compatibility, and idle-timer recovery tests as mandatory regression gates. Do not move feature modules until this shared state boundary is explicit.


## Stage C implementation — study timer service extraction (2026-12-09)

- Added `assets/timer.js` as a classic-script service containing local-day session segmentation, daily elapsed-time calculation, display formatting, and start/pause controls.
- Loaded the timer service after storage, backup, and practice-progress services and before `assets/app.js`. Existing application event wiring, startup recovery trigger, idle timeout, visibility/page-exit hooks, and DOM IDs remain in the application script and call the same global timer function names.
- Kept `today()` in the application because it is also used by unrelated date and backup UI; the timer service calls that existing helper at runtime. The service likewise retains the existing shared `state`, `save()`, and DOM callback contract.
- Extended data validation with runtime fixtures for cross-midnight splitting, local date attribution, duplicate interval idempotency, timer start/pause persistence, and display formatting. Existing Chromium startup-recovery test remains the end-to-end gate for last-activity cutoff and reload idempotency.
- No persisted field names, storage key, session ID format, backup schema, course IDs, or question IDs were changed. No learner records were modified.
- Extraction commit sequence: timer service `ba513e6eb833afbdf3720367b7499ae49b1cab34`; application, script-order, and validator updates follow on the same Draft PR branch. Hosted CI must pass before treating the extraction as complete.
- Physical iPhone Safari/Chrome, microphone permissions, and lock-screen/background behavior remain unverified; Chromium CI is not device acceptance.
