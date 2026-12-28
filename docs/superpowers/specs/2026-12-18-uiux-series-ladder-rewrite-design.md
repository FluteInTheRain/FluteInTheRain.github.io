# UI/UX series (Refactoring UI): rewrite the 9 posts as ladder chapters

Date: 2026-12-18. Status: **design approved in chat; pilot `spacing-is-a-system` first, roll out the other 8 only after
Khang approves the pilot.** Branch `feat/uiux-ladder` (worktree `../portfolio-uiux-ladder`), cut from `main`.

## Why

Khang (2026-12-18): after the series a reader must be able to (1) **answer UI/UX interview questions** and (2) **judge a
real UI at work**: look at a screen and say what is wrong, why, and what to fix first. The current posts teach the book
chapter by chapter, framed as "a dev using AI needs design sense to steer it", end with "Key takeaways" + "Review
questions", and their quizzes are 40 or 20 questions. Every other series has already moved to the ladder format
(Go, Arch, DDIA, stocks, backend-go, net); UI/UX is the last one besides AI trading.

## Goals

- Each post reads as a chain of reasoning: every idea is explained by **why it exists, what problem it solves, how it
  works inside, and when not to use it** (Khang's four questions).
- A reader finishing a post can say the idea in an interview and can check a real screen for it.
- Same end block and quiz size as the other ladder series.

## Non-goals

- No change to series order, slugs, `src/data/series.ts` parts/acts, or the cover page.
- No new dependency, no change to shared MDX components (`AnimatedFlow`, `DemoFrame`, `DiagramIcon`...).
- Not merging or splitting posts (approach B, rejected below).

## Anti-goals (fails even if it "works")

- **Bullet-label templates.** No "- Problem: ..." style lists and no fixed sub-headings per section. The four questions
  appear only as the bold lead-ins of the four paragraphs.
- Long, flowing essay prose. Khang tried a smoother, longer version and asked to go back to the shorter one. Target the
  voice in "Voice sample" below.
- Book framing ("Chapter N", "the book says"); References already credit the book.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Keep 9 posts, slugs and order; rewrite each post around one running screen that improves section by section | Anchors and links mostly survive; posts can be done in parallel like net. Still follows book chapter order. |
| B | Re-cut the series around one product improved across all posts | Most continuous, but new slugs, quizzes and series page; 2-3x the work |
| C | Keep content, only swap in the end block + 25-question quiz | Fast, but not the ladder Khang asked for |

Khang picked A (2026-12-18).

## Post shape

- **Opening:** one or two plain sentences, then a small table of the post's ideas (one row per numbered section). The
  columns carry the four questions in short form, e.g. `| Idea | Why it is needed | How it works | When not to use it |`.
- **One running screen per post** (a booking page, a settings form, a pricing card...), different per post, chosen by
  the writer. Each numbered section starts from what the previous section left wrong on that screen and fixes exactly
  one thing. (See the next point for headings.)
- **Inside a section (Khang, 2026-12-18, after the first pilot):** heading = the concept's name (`## 2. Spacing scale`).
  Exactly four short paragraphs in this order, each opened by a bold lead-in: **Why it exists.** / **What it solves.** /
  **How it works.** / **When to use it, when not.** (VI: **Vì sao nó tồn tại.** / **Nó giải quyết gì.** / **Bên trong nó
  chạy thế nào.** / **Khi nào dùng, khi nào không.**). Figures go after the paragraph they illustrate. The running screen
  supplies the examples, with no story or timeline. No bullets, no "Label: text" lists.
- **Bridge (Khang, 2026-12-28):** from section 2 on, one or two plain sentences before the first lead-in say what the
  previous section left unsolved on the running screen, so the sections read as one chain. The post opening names the screen
  and what is wrong with it.
- **Section closer:** exactly one fixed element, `> **Say it in an interview:** ...` (one or two sentences).
- **Every idea has its own visual** (existing rule for UI/UX posts): mock, SVG, real screenshot or demo. A table, code
  block or callout alone does not count. Keep every existing figure and real sourced case that still fits the running
  screen; drop the rest.
- **AI framing removed as the frame.** The "Keep AI-written CSS on the scale"-type sections go. AI may still appear as
  one realistic context ("a screen an AI tool generated"). `design-before-you-prompt` keeps its slug; its content
  becomes "design before you build".
- **End block** (as in net/backend-go): `## Remember this / Cần nhớ` (5-6 points) and
  `## Asked in interviews / Câu hỏi phỏng vấn` with 5 `<InterviewQ>` (3-point hint each). "Key takeaways" and "Review
  questions" are removed.
- EN and VI mirror each other (same sections, same order, VI headings translated); site rules unchanged (tokens only,
  light + dark, works without JS, real numbers or stated assumptions, no "illustrative" labels).
- Length: prose **EN + VI together** 2,400-3,400 words (current posts are ~4,800; the four-paragraph sections need a bit more
  than the net range). Measure with `node scripts/go/prose-words.ts <file> --min 2400 --max 3400`.

### Voice sample (approved tone, Vietnamese side)

> **3. Vì sao khoảng cách nào trông cũng hơi lệch?**
>
> Trang đặt lịch giờ đã có thứ bậc rõ, nhưng nhìn lâu vẫn thấy gợn. Lý do là mỗi khoảng trống được chọn lúc gõ code: chỗ
> này 13px, chỗ kia 14px, nút bên cạnh 18px. Không số nào sai hẳn. Chỉ là chẳng có hai chỗ nào giống nhau, và mắt người
> nhận ra điều đó trước khi kịp gọi tên.
>
> Cách chữa là quyết định trước một **thang khoảng cách** (spacing scale), rồi chỉ chọn số trong thang. Thang không chia
> đều: 4, 8, 12, 16, 24, 32, 48. Càng lên cao bước càng giãn, vì giữa 4 và 8px mắt thấy chênh gấp đôi, còn giữa 44 và
> 48px thì gần như không thấy gì. *[hình: trước / sau]*
>
> Thang cũng có lúc phải phá. Icon tam giác "play" đặt đúng tâm toán học lại trông lệch trái, nên người ta đẩy nó sang
> phải 1–2px. Đó là căn theo mắt, không theo số.
>
> Khi duyệt một màn hình, mở DevTools ra đếm các khoảng cách. Nếu thấy hơn chục giá trị lẻ, màn đó chưa có hệ thống.

## Ladder rule

No term is used before the post that teaches it. Add `scripts/uiux/ladder.ts` (+ `ladder.test.ts`) modelled on
`scripts/net/ladder.ts`: a concept ledger (term → post that teaches it, EN + VI spellings) and `--all --strict`.
The ledger is written during the pilot from the 9 posts' existing content and stays the authority.

## Quiz

- 25 questions, 5 sets, like net: sets 01-02 = 10 direct interview questions (no scenario, no figure); sets 03-05 = 15
  "look at this screen" scenarios, each set opened by a screen mock, asking what is wrong / what to fix first / when the
  rule should be broken. Include "when not to use it" questions.
- No AI-output questions. Domain: `interview` in `QUIZ_DOMAIN` (as net); `QUIZ_MATRIX` stays `v2`; bump the post's
  `QUIZ_APPLIED` version to 3 so saved progress starts fresh.
- Scenarios are outside the post: no running screen of the post, no case from the post renamed. Old `Uxq*` figures may be
  reused if they fit; orphaned ones are deleted.
- Check: `npm run check:quiz-mix <slug>`, `node --test`; read each option's text against `answer`/`whyRight`/`whyWrong`.

## Anchors

Renamed headings change anchors. Before finishing a post: `grep -rn "<slug>#" src` and fix quiz `reread.anchor`, links
from other posts and `series.ts` hooks. `node --test` must pass.

## Rollout

1. Pilot `spacing-is-a-system` (post 3) + `scripts/uiux/ladder.ts` with the full ledger. Khang reviews on the dev server.
2. After approval: one Sonnet agent per post for the other 8, waves of at most 8, same brief (this spec + pilot as model).
   Lead runs mechanical checks (build, `node --test`, ladder `--all --strict`, quiz-mix, prose words).
3. One PR into `main`; CHANGELOG entry; update AGENTS.md "Chưa: UI/UX" line.

## Left to the builder

Running screen per post; section count per post (follow the post's ideas, typically 5-7); which old sections merge or
drop; ledger contents.

## Calls made by the AI (check these)

- The first plan covers the pilot only (post 3 + `scripts/uiux/ladder.ts` with test and full ledger + pilot quiz), ending
  at Khang's review. Rollout of the other 8 posts gets its own plan after approval.
- Ledger owners follow series order. The pilot (post 3) must not use terms taught in posts 4-9 (type scale, palette,
  shades, elevation, shadow...).
- Quiz domain switches from `human` to `interview`, as net (no AI questions either way).
