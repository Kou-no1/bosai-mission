# RC5 release gate

2026-12-08: RC5 safety wording and source revisions. No Pages deployment.

See [RC5 desk review](CONTENT_REVIEW_RC5.md). Independent review remains 0/49; the candidate is not approved.

- [x] All 18 runtime files verified against local RC4 Git blob hashes and SHA-256 manifest.
- [x] Local unit QA 31/31; 10/11 local integration suites passed (local HTTP restricted).
- [x] GitHub Actions integrity and real HTTP/PWA smoke test succeeded: https://github.com/Kou-no1/bosai-mission/actions/runs/47971782332 (commit 495e29e79c0a6a8afe8b143083dd76a1af0bd982). The earlier ubuntu-latest failure was fixed by pinning Ubuntu 24.04. Real localStorage, offline reload and images/guide/storm, waiting worker update, scope isolation and history preservation all passed.
- [ ] Confirm RC5 GitHub Actions after content and cache changes.
- [ ] Review all 49 questions with a qualified disaster-preparedness reviewer and resolve findings.
- [ ] Verify regional official links, real school/device audio/printing/PWA/accessibility.
- [ ] Final release decision and Pages configuration/deployment.

## Production workflow

The manual workflow `.github/workflows/pages.yml` is deliberately blocked for RC5. It does not run on push. Before enabling publication, complete the human review and real-device checks, apply any corrections, change all version labels and cache version to the approved final version, regenerate the SHA-256 manifest with status approved-release, and run the complete local and GitHub QA again. The release owner must record the actual approval against that exact manifest in release-approval.json, using docs/release-approval.example.json as field reference. Do not create false approval records or include student or reviewer personal information.

Set Settings → Pages → Source to GitHub Actions (not branch publication). After approval, manually dispatch Bosai approved production release (manual) on main. The staging script fails before upload if approval is absent, stale, incomplete, the release is still a candidate, or a hash does not match. It stages only the 18 allowlisted files and manifest. It never publishes the repository tree, review records, or developer documents. Then it reruns the PWA HTTP smoke test before Pages deployment. Configure the github-pages environment with appropriate deployment protections. Verify the actual published URL and real devices before registering it in the Manabitane portal.

The original full 11-suite local QA package remains separate; GitHub currently runs integrity/syntax and HTTP/PWA checks, not the complete local suite. The CI pass is not a substitute for independent safety review or device QA.
