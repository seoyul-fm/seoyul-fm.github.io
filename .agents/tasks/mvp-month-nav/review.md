# Review — MVP calendar month navigation

## Scope
Uncommitted working-tree change in `c:\Users\kieseoyo\Downloads\seoyul-site`. Task: add month navigation to the MVP calendar (prev/next + month label, default = current month, today highlight only in the real current month), without altering the broadcast schedule calendar, the responsive CSS fix, or `data/` files, and without committing.

## Evidence examined
- `git -C ... diff` — the only index.html change is a 45-line edit (35 insertions, 10 deletions) inside the MVP calendar IIFE (index.html ~765–860). `git diff --stat` confirms index.html is the only source file with feature changes.
- `git status` — branch `main`, up to date with `origin/main`; `data/site-data.js` and `index.html` modified (uncommitted), plus two untracked asset files. No new commit (`git log` HEAD still `1daefe6`).
- Read index.html 758–868 (full MVP block) and CSS region (lines 123–140, 210, 292–300).

## Findings against requirements

1. **Month navigation added, MVP-only.** A `.sch-nav` bar with `‹` / `›` buttons and a `.sch-nav-lbl` month label is created in the MVP IIFE and inserted via `cal.parentNode.insertBefore(navBar, cal)` (index.html 850–861). `prevBtn`/`nextBtn` adjust `vm`/`vy` with correct year rollover and re-run `buildCal()` + `showSpot(defaultKey())`. Default view is current month (`vy=realY, vm=realM`). ✓

2. **Grid + highlights re-render per selected month from existing data.** `buildCal()` now derives `startDow`/`dim` from `vy/vm`, keys cells with `isoOf(vy,vm,d)`, and reads `sets[kind]` (from `DATA.mvp`, i.e. `window.SEOYUL`). The month label is refreshed inside `buildCal()`. ✓

3. **Today highlight only in the real current month.** `isCur = (vy===realY && vm===realM)`, and `today` class applies only when `isCur && d===realD` (index.html 790). ✓

4. **Schedule calendar unchanged.** The diff touches nothing in the schedule rendering block (~630–700); its own `.sch-nav` nav is independent. No shared JS function was modified — the two calendars share only the pre-existing `.sch-nav` CSS classes, which the MVP nav reuses for a consistent look (matches the "consistent with existing controls" requirement). ✓

5. **Responsive CSS fix preserved.** The schedule mobile fix `@media(max-width:600px){.cal-grid…/.cal-cell…/.cal-ev…}` (line 210) and the MVP `@media(max-width:480px)` block (line 292) are present and unchanged (diff shows no CSS edits; `@media` count 5 in both HEAD and working tree). Not reverted. ✓

6. **`data/` untouched by the feature; no `data/` rendering logic changed.** `data/site-data.js` carries only a pre-existing uncommitted content change (heart entry tag/image, firstspoon season, `updatedAt`) unrelated to month nav; no feature logic was added there. `spoon.html` not touched. ✓

7. **No commit / git state intact.** Still on `main`, no new commit, changes remain uncommitted; untracked assets only. `spoon-bot` directory is outside this repo and not involved. ✓

## Correctness spot-checks
- `defaultKey()` returns `todayISO` for the current month, otherwise the latest winning day in the viewed month (or day 1 if none) — sensible selection on navigation.
- `navLbl` is created before the first `buildCal()` call, so the label populates on load and on every tab/nav interaction.
- Empty-state copy ("오늘은 아직 MVP가 없어요") is gated on `key === todayISO`, so it cannot appear in other months.

No blockers found.

## Verdict
APPROVED.
