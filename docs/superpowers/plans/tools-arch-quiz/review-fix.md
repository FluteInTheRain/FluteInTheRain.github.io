# Review-and-fix task

1. Do the review described in `<tools>/review-brief.md` (including "v2 additions") for the post named in your task
   message. `<tools>` = `/private/tmp/claude-502/-Users-nguyennhatkhang-Downloads-learning-FluteInTheRain-github-io/498e0b60-84d1-4185-a60b-78916711a07c/scratchpad/tools`.
2. Then FIX every Critical and Important finding you have verified (re-derive it from the text before changing
   anything), EN and VI together. Fix Minor ones only when the fix is a small, clear wording change. Same file limits as
   the author: only that post's `.mdx` (its last three sections), its `src/data/quiz/<slug>/set-*.json`, and its
   `Saq<NN>*` figures. No stage/commit, no build, no dev server.
3. Keep every check clean afterwards (run them all):
   `node <tools>/mp.ts <slug>`, `node scripts/quiz/validate.ts src/data/quiz/<slug>/set-*.json`,
   `npm run check:quiz-mix <slug>`, `python3 <tools>/longest.py <slug>`, `node <tools>/anchors.mjs <slug>`.
   (`node --test` failures in OTHER posts are other agents' work in progress; ignore them.)
4. Report: the findings table with a "fixed / left" column, the check outputs, and anything left for the controller.
   Under ~60 lines.
