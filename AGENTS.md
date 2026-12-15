# AGENTS.md — Quy ước làm việc cho AI agent trong repo portfolio

File này là mặc định cho mọi AI agent (OpenCode, Claude Code, ...) làm việc trong repo.
Trạng thái công việc đang chạy: xem `CHANGELOG.md` (authoritative) và `docs/superpowers/{plans,specs}/`.

## Project

- Portfolio cá nhân (Khang Nguyen). Astro 7 (static) + React 19 + MDX, deploy GitHub Pages qua `.github/workflows/deploy.yml` — push vào `main` là tự động lên site.
- **Site song ngữ EN/VI:** nội dung ở `src/data/content.json` (EN) + `src/data/content-vi.json` (VI); chuỗi UI ở object `ui` trong `src/data/content.ts`. Mỗi chuỗi hiện ra người đọc phải có cả `{ en, vi }` — sửa content là sửa cả hai file. Blog MDX chuyển ngôn ngữ qua span `data-lang-en` / `data-lang-vi`.
- Blog có series theo sách (DDIA, UI/UX, Go, Backend with Go and Gin...), quiz review (`/blog/<post>/quiz/`), archive, RSS. Portfolio section vẫn là one-page ở `/`.
- Test dùng `node:test` (chạy thẳng file `.ts`: `node --test src/utils/quiz.test.ts`), không thêm framework test khác. Gate mỗi bước: `npm run build` + `node --test` sạch.
- Không tự thêm dependency khi không có lý do rõ (đã có sẵn `@xyflow/react`, AG Grid, fonts noto-sans / be-vietnam-pro / jetbrains-mono).

## Quy ước code (đang được enforce trong các plan gần đây)

- Màu lấy từ CSS token (`var(--bg)`, `var(--text)`, `var(--border)`...), không hardcode hex. Light + dark phải đều đúng.
- Progressive enhancement: trang phải dùng được không cần JavaScript (ví dụ quiz không JS vẫn hiện đủ câu hỏi + đáp án).
- Không sửa component mdx dùng chung (`AnimatedFlow`, `DemoFrame`, `DiagramIcon`...). Icon chỉ lấy từ `src/data/diagram-icons.ts` qua `DiagramIcon`.
- Không stage file không liên quan tới việc đang làm (hạn chế của một số branch cũ).
- **Quiz ma trận v2 (từ 2026-11-26, áp dụng cho bài/series MỚI):** từ 2026-12-04 mọi bài 25 câu (5 bộ, từ 2026-12-04 đổi 4 → 5), xem khuôn bên dưới; mỗi câu có thêm `kind` (basic/why/predict/diagnose/whatif) độc lập với `level`. Bài opt-in bằng mục trong `QUIZ_MATRIX` (`src/data/quiz/domains.ts`); không có mục = v1 (quiz cũ giữ nguyên). Mục tiêu và bảng slot ở `src/data/quiz/matrix.ts`; kiểm bằng `npm run check:quiz-mix <slug>` + `node --test`. Chi tiết và nghiên cứu: `docs/superpowers/specs/2026-11-26-quiz-matrix-v2.md`.
- **Khuôn cuối bài + quiz vận dụng (Khang chốt 2026-12-04, áp dụng cho mọi bài mới và cho từng series khi làm lại):** cuối bài thay "Key takeaways" + "Review questions" bằng `## Remember this / Cần nhớ` (bảng thuật ngữ + quy tắc ngón tay cái), `## Check yourself / Tự ôn` (câu ôn có link về mục, được dùng case của bài) và `## Asked in interviews / Câu hỏi phỏng vấn` (5 câu trong `<InterviewQ>`, gợi ý 3 ý). Quiz 5 bộ / 25 câu (mỗi bộ mở bằng sơ đồ hệ thống của tình huống, thêm ~5 câu có hình riêng), toàn tình huống ngoài bài và ngoài series (không case của bài đổi tên, không hỏi "sách/bài nói gì"), 4 bộ 4 bối cảnh khác nhau; bài làm xong vào `QUIZ_APPLIED`. Soát đủ 25 câu + khối cuối bài, đọc chữ của phương án để chắc `answer` khớp `whyRight`/`whyWrong`. Chi tiết: `docs/superpowers/specs/2026-12-04-review-block-and-applied-quiz-template.md`; mẫu: bài `arch-thinking-like-an-architect`. Đã áp dụng: Software Architecture 01–21 (đủ 5 bộ / 25 câu từ 2026-12-11). Software Architecture (2026-12-14) dùng khuôn "chương bậc thang" như Go: bài sau đứng trên bài trước, không dùng khái niệm trước khi dạy (sổ khái niệm ở spec); kiểm bằng `node scripts/arch/ladder.ts <slug>|--all --strict`, xem `docs/superpowers/specs/2026-12-14-arch-series-ladder-rewrite-design.md`; quiz vẫn 25 câu / 5 bộ. DDIA (2026-12-14) dùng khuôn "chương bậc thang" như Arch nhưng giữ độ dài (±10%) và thứ tự sách; kiểm bằng `node scripts/ddia/ladder.ts <slug>|--all --strict`, xem `docs/superpowers/specs/2026-12-14-ddia-series-ladder-rewrite-design.md`. DDIA (2026-12-10) dùng biến thể riêng: giữ quiz 40 câu / 8 bộ, 6 bộ tình huống + 2 bộ "Asked in interviews" (bộ 07–08), bài đánh dấu trong `QUIZ_DDIA_INTERVIEW`, xem `docs/superpowers/specs/2026-12-10-ddia-series-condensed-design.md`. Go (2026-12-14) dùng khuôn "chương bậc thang" riêng: mục đánh số đi từ ý gốc lên, mỗi mục kết bằng câu phỏng vấn tiếng Anh, `Cần nhớ` là danh sách 5–8 ý, quiz giữ 25 câu `track: interview`; kiểm bằng `node scripts/go/ladder.ts <slug>` (không dùng thuật ngữ của bài sau), xem `docs/superpowers/specs/2026-12-14-go-series-ladder-rewrite-design.md`. Chứng khoán cơ bản (`stocks-basics`, 2026-12-15) dùng khuôn "chương bậc thang" dễ → khó: đẩy BCTC (5) & Định giá (6) lên trước Cổ tức & quyền (7), mỗi mục kết bằng `Rule of thumb / Quy tắc bỏ túi`, cuối bài là `Remember this / Cần nhớ` + 5 `<InterviewQ>` trong `Check yourself / Tự kiểm tra`, quiz 5 bộ / 25 câu (12 `interview` + 13 `case`, không lặp ví dụ bài); kiểm bằng `node scripts/stocks/ladder.ts --all --strict`, xem `docs/superpowers/specs/2026-12-14-stocks-basics-ladder-rewrite-design.md`. Backend with Go and Gin (`backend-go-*`, 12 bài, 2026-12-15) dùng khuôn "chương bậc thang" riêng, thay hẳn series Python FastAPI cũ: mục đánh số đi từ ý gốc lên, mỗi mục kết bằng `Say it in an interview`, bài 2.400–3.000 từ, quiz 25 câu `track: interview` gồm 10 câu "Must-know" hỏi thẳng (bộ 01–02, không tình huống, không hình) + 15 câu tình huống có sơ đồ (bộ 03–05), hỏi kiến thức backend chứ không hỏi cú pháp Go/Gin; kiểm bằng `node scripts/backend/ladder.ts <slug>` và `node scripts/backend/codecheck.ts <bài>`, xem `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md`. Chưa: UI/UX, AI trading.
- **Quiz ôn tập:** câu hỏi đánh giá kết quả AI (`track: ai`, type `ai-review` / `ai-advice`) chỉ dành cho bài về code / hệ thống. Bài về kỹ năng của con người (cổ phiếu, UX/UI...) không có câu nào về AI; thay bằng 20 câu `track: case` (tình huống thật, tự đánh giá bằng kỹ năng đó). Mỗi bài có quiz phải khai báo `code` hoặc `human` trong `src/data/quiz/domains.ts`; `node --test` kiểm tra. Chi tiết: `docs/superpowers/specs/2026-11-24-quiz-ai-track-by-domain.md`. Tình huống (`context.text`) của quiz kỹ năng con người mở đầu bằng case thật hoặc bài toán người đọc gặp ngoài đời, viết thành các dòng ngắn (mỗi ý một dòng, danh sách bằng `• `), không viết một khối chữ dài.
- **Không dán nhãn "minh họa / illustrative"** vào đề, tình huống hay chú thích. Số bịa thì nêu giả định ngay trong câu ("Giả sử FPT giao dịch ở 60.000 đồng") để không bị đọc nhầm thành số thật. Quy tắc cũng nằm trong `.claude/skills/book-to-post/SKILL.md`.

## Flow làm việc mặc định (chuẩn Superpowers)

1. **Đọc context đầu session:** `CHANGELOG.md` → `docs/superpowers/{plans,specs}/` (mới nhất trước) → `git log --oneline -10`. Không hỏi lại user những gì đã ghi trong các file này.
2. **Brainstorm:** yêu cầu chưa rõ → hỏi user trước khi code (đưa option kèm recommendation). Việc lớn cần spec trước: `docs/superpowers/specs/YYYY-MM-DD-<slug>-design.md`.
3. **Branch mới cho việc mới:** `feat/*`, `fix/*`, `chore/*` cắt từ `main`. Không commit thẳng vào `main`.
4. **Plan trước khi code:** viết `docs/superpowers/plans/YYYY-MM-DD-<slug>.md` (tiếng Anh, theo format plan hiện có: goal, architecture, global constraints, các bước dạng checkbox `- [ ]`). Chỉ code sau khi user chốt.
5. **Implement theo bước:** mỗi bước 1 commit nhỏ độc lập, chạy `npm run build` + `node --test` sau mỗi bước.
6. **Review trước PR:** build sạch, dark mode, mobile 360px, accessibility, không console error. Có thể dùng subagent review.
7. **Kết thúc nhánh:** commit + push, mở PR vào `main`, **đợi user merge** (user bảo merge thì merge bằng `gh pr merge --merge --delete-branch` rồi dọn nhánh).
8. **Ghi `CHANGELOG.md`:** mỗi quyết định/thay đổi đáng kể → 1 entry (mới nhất trên đầu): đã làm gì, ai quyết (user/AI), còn gì chưa chốt.

## Quy ước giao tiếp

- Nói với user bằng tiếng Việt, ngắn gọn, có ví dụ cụ thể, ưu tiên sơ đồ/bảng hơn văn dài.
- Plan/spec viết tiếng Anh; CHANGELOG tiếng Việt.
- Commit message tiếng Anh, xem git log để bấm tone (`content: ...`, `fix: ...`, `Add/Build ...`).
- Mọi trang mới phải có `title`/`description` riêng truyền qua `Layout.astro`, canonical đúng.
