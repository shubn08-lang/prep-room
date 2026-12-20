# Verve – project rules (follow always)
- Product: AI interview/job practice app. Feel: premium, calm, confident.
- Stack: Next.js, TypeScript, Tailwind CSS, Supabase. Do NOT rewrite from scratch. Do NOT break any feature.
- Never touch Supabase data, API keys or .env.local.

## PROTECTED: the landing page hero
- The landing page (hero, navbar, stats, sample debrief card, its background and glows) is FINAL.
  Do NOT edit the landing page component(s), hero styles, or the global theme variables it uses.
- If a new feature needs new colours or styles, ADD new scoped classes or tokens. Never change existing ones.
- Before AND after every task, check with `git diff --stat` that no landing page file changed.

## Quality rules
- Every interactive element needs hover, focus-visible, active, disabled and loading states.
- Every page needs loading (skeleton), empty and error states.
- Must work at 390px, 768px, 1440px, in both dark and light mode. No horizontal scrollbar anywhere.
- Text must always have enough contrast against its background (WCAG AA) in both themes.
- Never say a task is done until you ran `npm run build`, opened the page in Playwright,
  screenshotted it at 1440px and 390px in dark AND light mode, and looked at the screenshots.
- Work on ONE task at a time. Commit after each task. Keep PROGRESS.md updated.