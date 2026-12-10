# RC5 release gate

2026-12-08: RC5 safety wording and source revisions. Final edition not approved.

See [RC5 desk review](CONTENT_REVIEW_RC5.md). Independent review remains 0/49; the candidate is not approved.

- [x] All 18 runtime files verified against local RC4 Git blob hashes and SHA-256 manifest.
- [x] Local unit QA 31/31; 10/11 local integration suites passed (local HTTP restricted).
- [x] GitHub Actions integrity and real HTTP/PWA smoke test succeeded: https://github.com/Kou-no1/bosai-mission/actions/runs/47971782332 (commit 495e29e79c0a6a8afe8b143083dd76a1af0bd982). The earlier ubuntu-latest failure was fixed by pinning Ubuntu 24.04. Real localStorage, offline reload and images/guide/storm, waiting worker update, scope isolation and history preservation all passed.
- [x] RC5 GitHub Actions integrity / question data / real HTTP and PWA passed: https://github.com/Kou-no1/bosai-mission/actions/runs/47974241697
- [ ] Review all 49 questions with a qualified disaster-preparedness reviewer and resolve findings.
- [ ] Verify regional official links, real school/device audio/printing/PWA/accessibility.
- [ ] Final release decision and Pages configuration/deployment.

## Production workflow

The manual workflow `.github/workflows/pages.yml` is deliberately blocked for RC5. It does not run on push. Before enabling publication, complete the human review and real-device checks, apply any corrections, change all version labels and cache version to the approved final version, regenerate the SHA-256 manifest with status approved-release, and run the complete local and GitHub QA again. The release owner must record the actual approval against that exact manifest in release-approval.json, using docs/release-approval.example.json as field reference. Do not create false approval records or include student or reviewer personal information.

Set Settings → Pages → Source to GitHub Actions (not branch publication). After approval, manually dispatch Bosai approved production release (manual) on main. The staging script fails before upload if approval is absent, stale, incomplete, the release is still a candidate, or a hash does not match. It stages only the 18 allowlisted files and manifest. It never publishes the repository tree, review records, or developer documents. Then it reruns the PWA HTTP smoke test before Pages deployment. Configure the github-pages environment with appropriate deployment protections. Verify the actual published URL and real devices before registering it in the Manabitane portal.

The original full 11-suite local QA package remains separate; GitHub currently runs integrity/syntax and HTTP/PWA checks, not the complete local suite. The CI pass is not a substitute for independent safety review or device QA.

## Supervised public trial — 2026-12-08

The owner requested publication. The separate `.github/workflows/preview.yml` attempts a public trial deployment of the exact RC5 manifest, NOT an approved final release. No independent reviews are being marked complete. `tools/stage_preview.py` verifies the source hashes, adds persistent Japanese warnings on both pages, adds noindex/nofollow metadata (not access control), changes the SW cache version, and generates a trial manifest. The staged site is tested over HTTP before deployment. Only the 18 runtime files and trial manifest can be uploaded.

If Pages is not enabled, the repository administrator must select Settings → Pages → Source → GitHub Actions, then rerun the failed deployment job or manually run the trial workflow. Verify the real live URL in the successful deployment output. Do not register a final release in the portal or claim that the independent review or real-device check has passed. The existing reviewed-final-production workflow and release gate remain unchanged.

## RC6 purpose-first home — 2026-12-08
User requested easier goal-based navigation. Six purpose groups expose 16 direct destinations; existing age/grade paths remain optional. RC5 safety content and review status are unchanged. Preview staging binds the exact RC6 manifest, retains warnings/noindex, and uses a separate RC6 cache. The staged trial must pass the existing content/PWA checks plus the new home routing, keyboard and viewport checks before deployment. The final-reviewed gate remains unchanged.

## RC7 supervised trial update
User requested movable color tiles and favicon. RC7 uses 19 runtime files; the exact staged preview and source manifest are hash-verified, and the added 12 optional timeline cards are not counted as independently reviewed. RC5's 49-question review remains 0/49. Do not treat placement feedback as an actual evacuation decision. Final release gate remains closed. References checked 2026-12-08: https://www.jma.go.jp/jma/kishou/know/bosai/keiho-update2026/ and https://www.cgr.mlit.go.jp/kasen/mytimeline/index.htm and https://www.gov-online.go.jp/article/202607/entry-11422.html .

RC8: fix immediate navigation scroll after RC7 UI test failure; align level 2/3/4/5 heading colors to yellow/red/purple/black per https://www.jma.go.jp/jma/kishou/know/bosai/alertlevel.html ; action card category colors remain independent. Candidate approval status unchanged.

RC9: disable scroll anchoring and reset after the next animation frame on route transitions; verify the final scroll position after rendering. RC8 deployment was blocked by the scroll assertion. All deployment gates retained.

RC10: root cause of RC7–RC9 guide-navigation failure identified: teacherGuide() was accidentally deleted during replacement of timelineView. Restored verbatim from RC6; checked that no other named functions from RC6 are missing. Added actual render and uncaught JS error assertions; timeline and home are exercised separately, both required to pass.

RC11: grade-first recommendation UI for grades 1–6, junior high, family, teacher; persistent non-identifying choice, all free routes preserved. Existing questions and safety rules unchanged. Recommendations informed by MEXT 2017 curriculum commentary (https://www.mext.go.jp/content/20211020-mxt_kyoiku02-100002607_05.pdf and https://www.mext.go.jp/content/20230308-mxt_kyoiku02-100002607_001.pdf). Replaced unreliable native drag with pointer-based movement. Final approval remains blocked.

RC11 CI and preview deploy passed: https://github.com/Kou-no1/bosai-mission/actions/runs/48036195247 . RC12 adds derived grade-course progress and next-activity guidance, explicit self-confirmation for open-ended tasks, and a timeline-reviewed flag invalidated upon plan edits. No question or safety instruction changes. Final release gate remains closed. Existing device and independent content review requirements remain.

## RC23: expanded final-release review gate (development branch only)
RC22 CI 48246987102 passed both integrity and PWA; the runtime remains RC22. Independent review of the 85 questions and supplementary review items, real-device testing, physical printing, rights verification, official link verification and owner approval remain pending. The earlier 49-question gate is superseded on this development branch by the exact-inventory schema v2 in [RC23_REVIEW_GATE.md](RC23_REVIEW_GATE.md). No approval record or deployment is created. Main/RC12 trial is unchanged.

## RC28.2 — verified development baseline, no deployment (2026-12-10)
Runtime v1.0.0-rc28.2-dev, exact tested commit `b7024773ca7bdb9a65820bf50d90be8eed6630dc`. Both jobs of [48462538561](https://github.com/Kou-no1/bosai-mission/actions/runs/48462538561) succeeded: 28 unit tests, existing UI, HTTP/PWA, storage/upgrade, and 16 actual A4/A3 print regression PDFs. [48462538797](https://github.com/Kou-no1/bosai-mission/actions/runs/48462538797) succeeded: all 96 one-page PDFs validated, every expected source URL retained, 4 bookmarked 24-page preview booklets, and 16 raster previews. Artifacts: [print pack](https://github.com/Kou-no1/bosai-mission/actions/runs/48462538797/artifacts/16361522597) and [review inventory](https://github.com/Kou-no1/bosai-mission/actions/runs/48462538561/artifacts/16362112359). The real RC28.2 inventory has 354 items, all pending independent review. RC29 projected source/data QA (29 tests, 360 planned items) passed; its binary is missing and its actual browser/asset/gate tests were not run. Main remains RC12 `d79dd3f2c3c2a77392a05d024a0335eddd25513b`. No approval, production release, or sale. See [RC28_2_REVIEW_HANDOFF.md](RC28_2_REVIEW_HANDOFF.md).
