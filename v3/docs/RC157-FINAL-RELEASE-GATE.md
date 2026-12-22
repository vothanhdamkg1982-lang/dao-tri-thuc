# ĐƯỜNG ĐUA TRI THỨC — RC15.7 FINAL RELEASE GATE
Date: 22/12/2026 (VN). Target branch: rc15-tri-adventure; PR #2. No merge without teacher approval.

## Evidence before RC15.7
- RC15.5 commit 8f339558: Actions #10 verified 19/19 Unit/DOM and 8/8 Chromium (mock REST). 27 live API checks; teacher's real CSV has 5 unique run IDs, 5 completed, 1 retry, 225s; no real pupil data.
- RC15.6 commit 4e9c524: workspace 20/20 Unit/DOM; teacher supplied `RC156_SQL_UAT_PASSED`, authenticated read and CSV of the isolated fixture, Auth disabled screenshot. The SQL UAT tests mandatory/correct proof, incorrect/missing proof rejection, 30 starts/hour, existing replay allowed after quota, owner/anon restrictions and close. Fixtures rollback.
- CORRECTION: Actions #11 ran main SHA a55d6278 (17/17 unit, 6/6 browser), not RC15.6. It is not evidence of RC15.6 Chromium. Main ref remains unchanged.
- RC15.7 live negative gate: 10/10 at dedicated Supabase project, public signup disabled (HTTP 200), anon reads of four tables denied (401/42501), teacher check/register/enable denied (401/42501), closed RC155 fixture and unknown assignment rejected (400/P0001). The invalid probe cannot insert a row even if the assignment is open. No successful writes attempted. The closed response alone does not distinguish disabled from absent; earlier CSV/SQL confirms fixture existed and was disabled. No deletion performed.
- Proof and 30/hour cap: actual database SQL transaction UAT reported by teacher, not repeated over live HTTP. Daily 1500 and total 25000 guards reviewed in source, not stress-tested. Request rate limiting and identity/content verification are not implemented.

## Compatibility audit
- Compare main a55d6278 to RC15.6: 30 changed paths, all under v3, none removed; no changes to storage/deployment, catalog or published JSON. V2 untouched. Keep old URL `/dao-tri-thuc/v3/lesson.html?a=...` and unchanged assignment ID/version.
- IndexedDB remains `dtt-rc13:daoTriThucV3` v1 and legacy localStorage retained. RC13 browser regression covers migration, >5MiB, backup/restore, dedup, stale tab and quota failure.
- RC15.7 changes SW activation to carry public published lesson JSON into the replacement cache, retain old cache if copy fails, delete only own obsolete scoped caches. Unit VM and Chromium isolated fixtures verify behavior; test status recorded in PR CI, not assumed here.
- RC15.7 also adds opt-in live negative gate (no actual student writes). No database migration in RC15.7, no change to proof or quotas.

## Gate and rollout
1. Confirm source ref and exact CI checkout SHA, all Unit/DOM and Chromium pass. Do not reuse #11 as RC15.6 evidence.
2. Confirm user has approved release and understands remaining self-declared identity, client-computed progress, no global request-rate cap. This is formative practice only, not an official exam.
3. Before publishing, use the existing V3 backup/export if available; preserve current JSON assets and assignment links. Do not clear browser data or clone student records. Record prior main SHA a55d6278579cc0266a02d50998cd66d68954258b.
4. Merge PR #2 only with separate approval. Verify Pages deploy exact merge SHA, open V3 and a known public link online, open existing teacher workspace without creating or modifying records. Keep V2 untouched.
5. If regression, stop accepting affected assignments using owner control if necessary; revert only release merge on a dedicated rollback branch (review/check before merge). Redeploy prior V3 source, preserving IndexedDB and published assets. Never reset hard/force-push main, drop security migration, disable RLS, or restore over student data. Existing Supabase migration is additive: keep it, public signup off; do not re-enable fixture. If old client had no proof, new proof-required assignments may not submit through old code; inform teachers and students, use local result receipt while fixing forward. Verify online and cached links, data access and assignment state after rollback. A cache operation may be required to refresh the app shell, never delete IndexedDB/localStorage.

Status: awaiting exact commit CI result and teacher approval. No release yet.

### CI #12 follow-up
Exact RC15.7 SHA f7900a7: source/Unit step succeeded. The offline Chromium case reached cached lesson and pressed Start, then timed out waiting for a multiple-choice option. The original fixture included shuffled essay questions (first question can be essay). Fixed test fixture to one MCQ per level and strengthened assertion to actually answer the first question offline, advancing position to 1. No runtime changes in this follow-up. Await exact new SHA CI.

### CI #13 follow-up
Exact SHA 522037a: offline cached lesson reached the MCQ options and returned its correct option ID; the test then failed because a literal malformed CSS selector `[data-option=+correct+]` was introduced in the test source. Fixed the selector with JSON.stringify (actual selector e.g. `[data-option="A"]`). No runtime change; new CI must verify answer progression. Do not count #12 or #13 as fully passed.
