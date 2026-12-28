# CHANGELOG

Running context cho AI agent, mới nhất trên đầu. Mỗi entry: **đã làm** / **ai quyết** / **chưa chốt**.
Không cần đọc lại toàn bộ chat history — file này là nguồn sự thật cho trạng thái repo.

## 2026-12-28 — Bỏ hẳn blog khỏi portfolio (nhánh `chore/remove-blog-links`)

- **Đã làm:** gỡ link "Blog" trên menu và mục "Series on the blog" ở trang chủ. Blog là trang riêng https://learnwithkhang.github.io.
- **Ai quyết:** Khang (hai trang web tách hẳn).

## 2026-12-28 — Chuyển blog và quiz sang repo `FluteInTheRain/blog` (nhánh `chore/move-blog-out`)

- **Đã làm:** xóa khỏi repo này bài viết, series, quiz, demo, Worker đồng bộ, script và spec của blog; tất cả nằm ở repo `blog` cùng đủ lịch sử git. Địa chỉ `/blog/...` không đổi. Trang chủ thay "Bài viết mới nhất" bằng ba series chọn tay. RSS chuyển từ `/rss.xml` sang `/blog/rss.xml`.
- **Ai quyết:** Khang (tách blog, xóa ở repo này sau khi chuyển). AI: chọn ba series trên trang chủ.
- **Đọc lại changelog cũ:** các mục bên dưới nói về blog là lịch sử trước khi tách.

## 2026-12-28 — Xóa bốn bài lẻ không thuộc series (nhánh `chore/remove-standalone-posts`)

- **Đã làm:** xóa bốn bài `ag-grid-realtime-streaming`, `event-sourced-order-view`, `fix-gateway-trading-system-architecture`, `nautilus-trader-trading-system-architecture`, cùng demo, hình, ảnh, CSS và thư viện AG Grid chỉ phục vụ các bài đó. Hai bài kiến trúc từng link sang bài Event-sourced đã bỏ link. Test ảnh bìa không còn ngoại lệ. Bài mẫu giọng văn trong skill `book-to-post` đổi sang `arch-event-driven-broker-mediator`.
- **Ai quyết:** Khang yêu cầu xóa. AI: dọn phần đi kèm, chọn bài mẫu giọng văn mới.
- **Chưa chốt:** URL cũ của bốn bài trả về 404, chưa đặt redirect.

## 2026-12-28 — Frontend: mỗi mục mở bằng một định nghĩa ngắn (nhánh `feat/concept-lines-frontend`)

- **Đã làm:** thêm định nghĩa 1–2 câu dưới tiêu đề của 71 mục trong 8 bài `fe-*`, đủ EN và VI. Tới đây mọi bài thuộc series có mục đánh số đều đã có định nghĩa. Nội dung cũ, tiêu đề, anchor và quiz không đổi.
- **Ai quyết:** Khang duyệt làm nốt series Frontend. AI: câu chữ.
- **Chưa chốt:** Khang chưa đọc lại câu chữ.

## 2026-12-28 — Backend, DSA, Mạng, Go: cân lại độ dài phương án quiz của 53 bài (nhánh `fix/quiz-option-length-rest`)

- **Đã làm:** viết lại hơn 850 phương án (Anh hoặc Việt) để đáp án đúng không còn lộ vì dài nhất, như đã làm với Database. Mỗi bài còn tối đa 5 trên 22 câu.
- **Kết quả (đáp án đúng là câu dài nhất, bản Việt):** Backend 59% còn 17%, DSA 53% còn 17%, Mạng 48% còn 18%, Go 46% còn 18%. Bản Anh từ 43–57% còn 15–19%.
- **Chặn tái phát:** `validateSet` đo thêm bản tiếng Việt cho quiz thuộc nhóm `interview`, cùng ngưỡng 10 ký tự như bản Anh. Khi gộp `main`, luật này bắt thêm 9 câu ở 4 quiz Frontend, đã sửa một phương án sai ở mỗi câu.
- **Sửa kiến thức:** luật CNAME nằm ở RFC 1034 (trước ghi 1035); HTTP/2 không có giới hạn stream cho tới khi nhận SETTINGS, 100 chỉ là mức tối thiểu được khuyên (RFC 9113), sửa ở cả bài và quiz; câu "1% chậm" ở `backend-go-performance-p99` nay có số tính được. Sửa thêm vài lỗi chữ trong phương án và một từ tiếng Nga lạc ở `net-server-io-epoll`.
- **Ai quyết:** Khang duyệt làm tiếp bốn series này. AI: chữ của từng phương án, các chỗ sửa kiến thức.
- **Chưa chốt:** quiz ngoài nhóm `interview` (AI trading, kiến trúc, chứng khoán) chưa được đo ở bản Việt.

## 2026-12-28 — Sửa 10 chỗ sai trong nội dung cũ (nhánh `fix/post-facts-found-in-review`, xếp chồng trên `feat/concept-lines-all-series`)

- **Đã làm:**
  - `net-http-2-http-3-quic`: QUIC giữ thứ tự theo stream, còn kiểm soát tắc nghẽn tính cho cả kết nối (RFC 9002).
  - `db-normalization` và quiz: BCNF đòi superkey, không phải candidate key.
  - `ai-trading-data` và quiz: cổ tức tiền mặt có làm giảm giá trị công ty; cổ đông thì không mất.
  - `ai-trading-factors`: 4,55% và 1/370 là xác suất tính cả hai chiều.
  - `ai-trading-graphs`: bỏ đoạn văn và hình bị lặp ở cả hai ngôn ngữ.
  - `arch-quantum-scope`: demo chỉ đếm phần phải triển khai cùng nhau; lời gọi phải chờ vẫn buộc hai quantum lúc chạy.
  - `vietnam-order-types-order-book-ato-atc`, `ai-trading-the-market`, quiz và hình: từ 5/5/2025 lệnh `MP` của HOSE đổi tên thành `MTL`; `MAK`, `MOK` chỉ có ở HNX; `MTL` không có giá tối đa; ATO/ATC không còn xếp trước LO mua trần, bán sàn đã nhập trước. Quiz chọn loại lệnh chuyển sang một mã HNX (bước giá 100 đồng).
  - Series Mạng: bắt tay TLS 1.2 mô tả theo ECDHE thay cho RSA cũ; datagram UDP quá lớn có thể bị IP phân mảnh; quy tắc "trừ 2" không áp dụng cho `/31`, `/32`.
- **Ai quyết:** Khang đồng ý sửa. Cách viết do AI chọn.
- **Đã đối chiếu:** ưu tiên ATO/ATC và cách `MTL` chuyển phần dư theo văn bản "Quy định giao dịch đăng website HOSE" (26/4/2025). Chưa đọc được toàn văn Quyết định 22/QĐ-HĐTV. `PLO` nay là lệnh LO không ghi giá, tên `PLO` vẫn phổ biến.

## 2026-12-28 — Mọi series còn lại: mỗi mục mở bằng một định nghĩa ngắn (nhánh `feat/concept-lines-all-series`, xếp chồng trên `feat/go-concept-lines`)

- **Đã làm:** thêm định nghĩa 1–2 câu dưới tiêu đề của 837 mục trong 130 bài: AI trading, Software Architecture, DDIA, Database, Mạng, Backend Go và Gin, DSA, UI/UX, Chứng khoán cơ bản. Nội dung cũ, tiêu đề, anchor và quiz không đổi.
- **Không làm:** System Design và các bài phỏng vấn thử của DSA, Database (không có mục đánh số); series Frontend (`fe-*`) đang ở nhánh khác chưa merge.
- **Ai quyết:** Khang yêu cầu áp dụng như series Go. AI: 10 agent Sonnet viết, lead đọc soát toàn bộ.
- **Chưa chốt:** không còn; 7 chỗ nghi sai trong nội dung cũ được sửa ở nhánh `fix/post-facts-found-in-review`.

## 2026-12-28 — Go: mỗi mục mở bằng một định nghĩa ngắn (nhánh `feat/go-concept-lines`)

- **Đã làm:** thêm định nghĩa 1–2 câu ngay dưới tiêu đề của cả 134 mục trong 13 bài (blockquote không nhãn, viết bằng ngôn ngữ của từng bản; Khang bảo bỏ nhãn "Khái niệm:"). Nội dung cũ, tiêu đề, anchor và quiz không đổi.
- **Ai quyết:** Khang yêu cầu để học thuộc và trả lời phỏng vấn, đưa mẫu ở mục Generics. AI: vị trí, câu chữ.
- **Chưa chốt:** Khang chưa đọc lại câu chữ.

## 2026-12-28 — Frontend: làm lại series phỏng vấn, viết xong đủ 8 bài (nhánh `feat/frontend-foundations`)

- **Đã làm:** khung mới 8 bài: 5 bài nền tảng (Web, HTML, CSS, JavaScript ngôn ngữ, JavaScript trong trình duyệt) rồi 3 bài React; bài sau bắt đầu từ chỗ bài trước chưa giải quyết được. Xong `fe-how-the-web-works` (4 hình, 6 demo) và `fe-html` (viết lại thành bài ôn toàn bộ HTML, 10 phần, 4 hình, 7 demo, 15 câu phỏng vấn), mỗi bài 25 câu quiz, 3 sơ đồ tình huống. Thêm series `frontend`, `src/styles/fe-figures.css`, `scripts/fe/ladder.ts`. Spec: `docs/superpowers/specs/2026-12-28-frontend-foundations-react-design.md`.
- **Bài 3–5:** `fe-css` (4 hình, 6 demo), `fe-javascript-language` (4 hình, 7 demo), `fe-javascript-browser` (4 hình, 6 demo): mỗi bài 10 phần, bảng tra nhanh, 15 câu phỏng vấn, 25 câu quiz. Ba agent Sonnet viết song song, mỗi agent một bài; AI chính đọc lại toàn bộ tiếng Việt, quiz, từng hình và sửa 6 chỗ (nhãn trục flex bị ngược, demo flex không cắt chữ trên màn hình rộng, sơ đồ scope sai tầng, chữ "thread" gây nhầm trong quiz, cỡ chữ hai demo).
- **Bài 6–8 (React):** `fe-react-rendering` (4 hình, 7 demo), `fe-react-hooks` (5 hình, 8 demo, 9 phần, 16 câu phỏng vấn; Khang yêu cầu thêm phần 4 về vòng đời component), `fe-react-state-performance` (4 hình, 7 demo, kèm bảng "câu hay hỏi nằm ở bài nào" cho cả series): hai bài kia 8 phần, 15 câu phỏng vấn; mỗi bài 25 câu quiz, theo React 19. Demo là React chạy thật; riêng demo thứ tự hook và cache dữ liệu là mô phỏng, có ghi rõ. AI chính sửa mũi tên "tải lại" bị lẫn vào viền ở hình cache.
- **Kiểm kiểu:** repo không cài TypeScript, `npx tsc` chỉ in banner chứ không kiểm gì. Chạy bằng bản TypeScript ngoài repo thì lộ 2 lỗi ở `src/utils/fe-js-language-demos.ts`, đã sửa; các file `fe-*` giờ sạch, các series khác còn lỗi có từ trước.
- **Tên bài:** Khang yêu cầu bỏ cụm "để đi phỏng vấn" / "for interviews" khỏi tên bài, mô tả, trang series và bìa. Sau đó bỏ tiếp các cụm kiểu "ôn trọn kiến thức" / "the full review". Ô "Nói khi phỏng vấn" và mục "Câu hỏi phỏng vấn" trong bài vẫn giữ.
- **Cổng:** test, build, ladder, `check:quiz-mix` sạch; demo chạy thử trong Chrome EN/VI, nền tối, 360px; demo bàn phím thử bằng phím thật.
- **Ai quyết:** Khang chia 2 phần, chốt khung 8 bài, bỏ Next.js và phỏng vấn thử ở đợt này, yêu cầu thêm sơ đồ và tương tác, đổi bài 2–5 thành dạng ôn toàn bộ kiến thức. AI: ví dụ của từng bài, bối cảnh quiz, ảnh bìa (NASA, public domain).
- **Chưa chốt:** cả tám bài đã bỏ nháp, chờ Khang xem PR rồi merge. Bản thử cũ ở nhánh `feat/frontend-series` không dùng nữa. Chưa thử bằng screen reader thật.

## 2026-12-28 — Database: cân lại độ dài phương án quiz của 14 bài (nhánh `fix/db-quiz-option-length`)

- **Đã làm:** viết lại 304 phương án (Anh hoặc Việt) để đáp án đúng không còn lộ vì dài nhất. Câu hỏi, đáp án, lời giải thích và hình giữ nguyên, nên tiến độ của người đọc không đổi.
- **Kết quả:** đáp án đúng là câu dài nhất ở bản Việt từ 69% còn khoảng 18%, bản Anh từ 51% còn khoảng 21% (308 câu một đáp án).
- **Vì sao lọt trước đây:** `validateSet` chỉ đo độ dài bản tiếng Anh, và chỉ chặn khi lệch quá 10 ký tự; bản Việt không được đo.
- **Ai quyết:** Khang duyệt cách sửa (chỉ đổi độ dài phương án). AI: chữ của từng phương án.
- **Chưa chốt:** Backend, DSA, Mạng, Go còn lệch 46–59% ở bản Việt (đã sửa ở mục trên).

## 2026-12-28 — DDIA: viết lại bộ câu hỏi của cả 14 bài (nhánh `feat/ddia-quiz-25`)

- **Đã làm:** mỗi bài từ 40 câu / 8 bộ còn 25 câu / 5 bộ, toàn `track: interview`: 10 câu hỏi thẳng, 15 câu tình huống có sơ đồ hệ thống. 42 tình huống mới, không lấy từ bài. Bỏ các câu chấm câu trả lời của AI. Xóa 72 hình của quiz cũ không còn chỗ dùng và luật riêng `QUIZ_DDIA_INTERVIEW`. Bài viết không đổi.
- **Vì sao:** quiz cũ lộ đáp án (câu đúng là câu dài nhất ở khoảng 11–22 trên 36 câu một đáp án mỗi bài).
- **Cổng:** test, build, `check:quiz-mix` cả 14 bài, `scripts/ddia/ladder.ts --all --strict`; quét trình duyệt 42 hình ở hai ngôn ngữ không có chữ đè hay tràn.
- **Ai quyết:** Khang yêu cầu làm lại và duyệt bài mẫu Replication (thay quyết định giữ 40 câu ngày 2026-12-10). AI: chọn tình huống.
- **Lưu ý:** `QUIZ_APPLIED` của 14 bài lên 4, nên tiến độ quiz cũ của người đọc bắt đầu lại.

## 2026-12-28 — UI/UX: viết lại trọn 9 bài theo khuôn "chương bậc thang" (nhánh `feat/uiux-ladder`)

- **Đã làm:** cả 9 bài Refactoring UI viết lại: mỗi bài một màn hình chạy xuyên suốt, mỗi mục mở bằng câu nối nói màn hình còn sai gì, rồi vì sao / giải quyết gì / bên trong / khi nào dùng, kết bằng câu phỏng vấn; cuối bài `Cần nhớ` + 5 `<InterviewQ>`. Quiz viết lại còn 5 bộ / 25 câu mỗi bài, toàn `track: interview`. Bỏ góc nhìn AI/prompt ở bài và ở trang series. Xóa 73 file hình, demo và ảnh không còn bài nào dùng.
- **Cổng:** 877 test, build sạch, `scripts/uiux/ladder.ts --all --strict` 0 lỗi, nhãn quiz khớp tên mục, `check:quiz-mix` đạt cả 9 bài; hình chụp VI tối 1000px và EN sáng 360px không tràn ngang trang.
- **Ai quyết:** Khang duyệt bài mẫu (`spacing-is-a-system`), câu nối, độ dài 3.000–4.200 từ và bảo làm nốt 8 bài. AI: màn hình ví dụ của từng bài, chữ mới ở trang series.
- **Đăng:** Khang đồng ý đổi tên bài 1 thành "Thiết kế trước khi dựng" (giữ nguyên đường dẫn), mở PR và merge.
- **Chưa chốt:** `scripts/quiz/verify/*.js` của 6 bài tính lại số của quiz cũ, nay không còn dùng tới.

## 2026-12-25 — Database: đọc mượt lại tiếng Việt trong quiz của 14 bài đầu (nhánh `content/db-quiz-vi-polish`)

- **Đã làm:** viết lại tiếng Việt của 350 câu quiz (đề, phương án, giải thích, câu trả lời mẫu, mô tả hình) cho đọc tự nhiên, dùng cùng từ với bài: "page" cho page của database, "trang" cho trang web, "quy tắc" thay "luật". Đáp án và tiếng Anh giữ nguyên, trừ một chỗ sai số ở `db-storage-pages`: 800 dòng một page là gấp mười, không phải gấp tám.
- **Cổng:** 870 test, build sạch, `check:quiz-mix` đạt cả 14 bài; so với `main` chỉ khác chữ tiếng Việt và chỗ sửa số ở trên.
- **Ai quyết:** Khang bảo làm tiếp phần quiz.
- **Chưa chốt:** nhãn "đọc lại mục" ở khoảng 40 câu (`db-storage-pages`, `db-concurrency`, `db-indexes`) chưa khớp hẳn với tên mục trong bài.

## 2026-12-24 — Thiết kế hệ thống: series phỏng vấn mới, đủ 6 buổi (nhánh `feat/system-design-interview`)

- **Đã làm:** series `system-design` trên khung phỏng vấn sẵn có, 6 buổi 45 phút có đồng hồ, tổng 80 lượt hỏi: rút gọn link, giới hạn request, gửi thông báo, thanh toán, bảng giá trực tiếp, và buổi thử đề kín (ứng dụng nhắn tin, tiêu đề không tiết lộ đề). Mỗi lượt có mẹo cách trả lời; mỗi buổi có sơ đồ để so với bản tự vẽ, một hình cho ý khó nhất và bảng tổng kết. Spec: `docs/superpowers/specs/2026-12-24-system-design-interview-rounds-design.md`.
- **Cổng:** test, build sạch; chơi thử tự động trong Chrome 3 kiểu trả lời × EN/VI × 1000 và 360px; link đọc lại không hỏng; số liệu tính lại, SQL chạy trên PostgreSQL 17, script Lua của token bucket chạy trên Redis 7.4 (kể cả 4 luồng song song).
- **Ai quyết:** Khang chọn làm system design trước trong các phần còn thiếu để đi phỏng vấn. Khang đồng ý viết tiếp buổi 2–6. AI: đề của 6 buổi, bìa tạm dùng chung ảnh với Software Architecture.
- **Đăng:** Khang duyệt đăng cả 6 buổi (2026-12-25), đã bỏ `draft`.
- **Chưa chốt:** chưa thử với trình đọc màn hình; ảnh bìa series còn mượn của Software Architecture.

## 2026-12-24 — Database: đọc mượt lại tiếng Việt 14 bài đầu, sửa số phút bài phỏng vấn (nhánh `content/db-vi-polish`)

- **Đã làm:** viết lại toàn bộ phần tiếng Việt của bài 1–14 (văn, bảng, chú thích, gợi ý phỏng vấn) và các chú thích, nhãn còn sượng trong hình; bản tiếng Anh giữ nguyên. Thống nhất dùng "page" thay "trang" khi nói về page của database, "quy tắc" thay "luật". Bài phỏng vấn (Database và DSA) hiện độ dài buổi, ví dụ "45 phút", thay vì "2 phút đọc".
- **Cổng:** test, build, link, codecheck, ladder 20/20 bài; đo chữ tràn/đè trong hình tiếng Việt của 14 bài; không tràn ngang ở 360px.
- **Ai quyết:** Khang bảo viết lại cho mượt và sửa số phút.
- **Chưa chốt:** tiếng Việt trong quiz của 14 bài chưa đọc lại.

## 2026-12-24 — Database: đăng công khai cả 20 bài (nhánh `content/db-publish`)
- **Đã làm:** bỏ `draft: true` ở 14 bài kiến thức và 6 bài phỏng vấn; sửa chú thích một hình index có chữ "minh họa". Chuyển 20 bài sang mục Database (trước để System Design); cột "Cũng mới" ở trang Blog hiện tên tình huống thay vì chỉ "Phỏng vấn thử".
- **Ai quyết:** Khang cho đăng.
- **Chưa chốt:** đọc mượt lại tiếng Việt của 14 bài đầu.

## 2026-12-24 — DSA: 6 buổi phỏng vấn thử, bài 15–20 (nhánh `feat/dsa-interview`)

- **Đã làm:** người phỏng vấn hỏi, người đọc tự trả lời rồi mới mở câu mẫu, chọn mức, câu tiếp theo rẽ theo mức đó. Mỗi buổi một đề code, lý thuyết xen trước và sau: 15 mảng & hash table (hai món vừa thẻ quà tặng), 16 chuỗi (đoạn không lặp ký tự), 17 sắp xếp & heap (100 điểm cao nhất), 18 cây & đồ thị (đếm đảo), 19 quy hoạch động (ít tờ tiền nhất), 20 phỏng vấn trọn buổi 45 phút (tải trọng xe). Cả 6 buổi có đồng hồ (bài 15–19 khoảng 30 phút). Tổng 78 lượt hỏi, lượt nào cũng có mẹo "Cách trả lời". Code Python có test ở `demo-dsa/p15`–`p20`. `scripts/dsa/codecheck.ts` kiểm được cả code trong JSON. Series DSA thành 20 bài. Trình chạy lấy từ nhánh `feat/interview-player`, dùng chung với series Database.
- **Cổng:** test, build, ladder, codecheck sạch; chơi thử tự động trong Chrome 6 bài × 3 kiểu trả lời × EN/VI × 1000 và 360px.
- **Ai quyết:** Khang: kiểu đóng vai, một đề mỗi buổi xen lý thuyết, danh sách bài 16–20, thêm phần dạy cách trả lời, bỏ ô nhập câu trả lời, bật đồng hồ cho mọi buổi, bỏ đoạn giới thiệu đầu bài (góp ý về đoạn giới thiệu nói ở phiên Database). AI: mỗi buổi nhấn một kỹ năng trả lời, không có quiz 25 câu cho các bài này.
- **Lên site:** Khang đồng ý bỏ `draft: true` cả 6 bài và mở PR; chờ Khang merge.
- **Chưa chốt:** chưa thử với trình đọc màn hình.

## 2026-12-24 — Database: buổi phỏng vấn tương tác, bài mẫu 15 (nhánh `feat/db-interview-rounds`, khung ở `feat/interview-player`)

- **Đã làm:** khung phỏng vấn dùng chung (`src/components/interview/`, `src/scripts/interview.ts`, `src/utils/interview.ts`, kịch bản JSON ở `src/data/interviews/`): người phỏng vấn hỏi, người đọc trả lời, xem câu mẫu, tự chọn mức gần nhất, câu hỏi tiếp rẽ theo mức đó; cuối buổi gợi ý phần nên đọc lại. Bài mẫu 15 `db-interview-duplicate-signups`: một đề (đăng ký trùng) hỏi lan sang lý thuyết: khóa, race condition, isolation, index, WAL, khôi phục; 18 lượt hỏi, SQL và demo hai phiên chạy thật trên `demo-db`. Mỗi câu có thêm phần "Cách trả lời" dạy kỹ thuật trả lời phỏng vấn (Khang yêu cầu). Đủ 6 bài 15–20: đăng ký trùng, đặt vé xem phim, trang chậm dù không deploy, doanh thu gấp đôi, số dư sai, flash sale. Cả 6 bài có đồng hồ 45 phút (`timed: true`, Khang yêu cầu). Khang chốt thêm: không có đoạn giới thiệu đầu bài, không có ô gõ câu trả lời. Cả 6 bài còn `draft: true`, chờ Khang đọc. Đăng ký bài 15–20 vào ladder và series (phần "Luyện phỏng vấn"). `codecheck.ts` kiểm cả SQL trong kịch bản.
- **Ai quyết:** Khang: 6 bài (3 thực hành, 3 tổng hợp), dạng phỏng vấn hỏi xoáy, kịch bản có sẵn trên blog, mỗi buổi một đề và lồng lý thuyết như phỏng vấn thật, tiếng Việt phải mượt. AI: bỏ quiz 25 câu cho bài 15–20, chọn đề đăng ký trùng, dùng chung khung với series DSA.
- **Chưa chốt:** Khang chưa duyệt bài mẫu; bài 16–20 chưa viết. Đồng hồ đếm giờ cho vòng phỏng vấn thử chưa làm. Bài vẫn `draft: true`.

## 2026-12-24 — DSA: soát hình và chốt series (nhánh `fix/dsa-visual-pass`)

- **Đã làm:** đo chữ đè/tràn cho toàn bộ 70 hình bài (EN/VI, rộng 1000 và 360px) và 42 sơ đồ quiz (EN/VI), xem bằng mắt bản tối/VI. Sửa: nhãn "có trong memo" đè nhau (`Dsa07Memo`), ô "2" dính hàng trên (`Dsa03Insert`), dòng lỗi lệch hàng (`Dsa05Brackets`), chữ và số kiểu Anh trong bản VI (`Dsa04Load`, `Dsa13Dfs`, `Dsa14Sheet`, bài `dsa-tries` kèm chú thích chưa dịch). Quiz bài đệ quy bộ 03: "báo cáo viên" (dịch sai *direct reports*) thành "cấp dưới".
- **Cổng:** 800 test pass; build sạch; ladder và codecheck đạt 14/14; check:quiz-mix đạt hai bài có sửa.
- **Ai quyết:** Khang bảo làm tiếp DSA. AI: giữ bảng tóm tắt trong bài 14 (spec 2026-12-18 đã đặt nó ở bài cuối), không tách trang.
- **Chưa chốt:** Khang chưa đọc bài 6–14. Ở 360px hình cuộn ngang trong khung (thiết kế sẵn có), không làm tràn trang.

## 2026-12-21 — Database đợt C: bài 10–14, đủ 14 bài (nhánh `feat/db-wave-c`, xếp chồng trên `feat/db-wave-b`)

- **Đã làm:** 5 bài cuối, mỗi bài quiz 25 câu: 10 `db-query-processing` (cây plan, đọc EXPLAIN ANALYZE, nested loop / hash / merge join, sort tràn đĩa, aggregate), 11 `db-query-optimization` (cost, pg_stats, ước lượng sai, thứ tự join, vì sao planner bỏ qua index, N+1, phân trang keyset; case Neon 16/5/2025), 12 `db-transactions` (ACID, schedule, serializable, các lỗi đọc sai, mức isolation, thử lại khi lỗi serialize; case Flexcoin 2014), 13 `db-concurrency` (lock shared/exclusive, 2PL, deadlock, FOR UPDATE, MVCC xmin/xmax, VACUUM, write skew, lạc quan/bi quan; case GoCardless migration chờ lock), 14 `db-recovery` (WAL, redo/undo, checkpoint, fsync/synchronous_commit, PITR, replica không phải backup; case GitLab 31/1/2017).
- **Demo:** thêm `demo-db/capture2.sh` chạy hai phiên A/B đan xen từ file `.steps` (bài 12–13), kết quả lặp lại y hệt; bài 14 có `demo-db/capture-14.sh` dựng container riêng, `docker kill` giữa chừng rồi khởi động lại để thấy redo, không đụng container chung.
- **Cổng:** ladder, codecheck, check:quiz-mix đạt cả 5 bài; 840 test pass; build sạch (cả khi bỏ draft); lead xem hình tối/VI từng bài và sơ đồ quiz, gửi sửa (số kiểu Anh trong bản VI, chữ trong plan bị đổi định dạng, nhãn đè đường kẻ).
- **Ai quyết:** Khang bảo làm tiếp; AI viết bằng 5 agent Sonnet song song, không agent review.
- **Chưa chốt:** Khang chưa đọc bài 2–14, chưa soát ở 360px. Bài 14: cấu hình PITR chỉ là đoạn trích tài liệu, không chạy thật. Bài 13: `SKIP LOCKED` chỉ nhắc, không có demo. Cả 14 bài vẫn `draft: true`.

## 2026-12-21 — Database đợt B: bài 6–9 (nhánh `feat/db-wave-b`, xếp chồng trên `feat/db-wave-a`)

- **Đã làm:** 4 bài, mỗi bài quiz 25 câu: 6 `db-er-design` (thực thể, thuộc tính, quan hệ 1-1/1-N/N-M, bảng trung gian, thực thể yếu; case số an sinh xã hội 078-05-1120 in trên ví mẫu năm 1938), 7 `db-normalization` (ba bất thường, phụ thuộc hàm, 1NF→BCNF, tách không mất dữ liệu, khi nào phá chuẩn; không có case thật vì không tìm được nguồn chắc), 8 `db-storage-pages` (độ trễ đĩa/RAM, page 8 kB, heap, ctid, buffer pool, lưu theo dòng/cột; case Foursquare 10/2010), 9 `db-indexes` (B+tree, range scan, hash, index nhiều cột, index phủ, cái giá khi ghi, selectivity; case GitHub 12/3/2021). Thêm `demo-db/bulk.sql`: 1 triệu order sinh cố định (seed), bài nào cần thì ghi `-- needs: bulk` ở dòng đầu.
- **Cổng:** ladder, codecheck, check:quiz-mix đạt cả 4 bài; 830 test pass; build sạch (cả khi bỏ draft); lead xem hình tối/VI từng bài, gửi sửa (dữ liệu hình index ghép không khớp chú thích, chữ chưa dịch, nhãn đè đường kẻ).
- **Ai quyết:** Khang bảo làm tiếp; AI viết bằng 4 agent Sonnet song song, không agent review.
- **Chưa chốt:** Khang chưa đọc bài 6–9. Bài 9 nêu "nạp vào bảng có 4 index lâu hơn 4–7 lần" từ lần đo tay của agent (đã ghi rõ thời gian thay đổi theo máy). Số giờ sập của Foursquare lấy theo TechCrunch (11 giờ), nguồn khác ghi 17.

## 2026-12-21 — Database đợt A: bài 2–5 (nhánh `feat/db-wave-a`, xếp chồng trên `feat/db-series`)

- **Đã làm:** 4 bài, mỗi bài có quiz 25 câu: 2 `db-sql-basics` (DDL/DML, thứ tự logic của câu lệnh, NULL và logic ba giá trị; case The Register "Who, Me?" UPDATE quên WHERE), 3 `db-joins-aggregates` (inner/left join, GROUP BY/HAVING, window function, subquery/EXISTS; case Cloudflare 18/11/2025 truy vấn metadata không lọc theo database làm mỗi cột trả về hai lần), 4 `db-constraints-views` (ràng buộc, ON DELETE, kiểu cho tiền/thời gian, view/materialized view, GRANT; case chỉ số Vancouver Stock Exchange 1982–83), 5 `db-sql-from-code` (kết nối và pool, SQL injection, prepared statement, function, trigger; demo Go + pgx; case TalkTalk 2015). `capture.sh` giờ dùng một database riêng cho mỗi bài để chạy song song.
- **Cổng:** ladder, codecheck, check:quiz-mix đạt cả 4 bài; 822 test pass; build sạch (cả khi bỏ draft); lead xem hình tối/VI từng bài và một bộ quiz mỗi bài, gửi sửa chữ đè, chữ tràn, câu VI chưa tự nhiên.
- **Ai quyết:** Khang duyệt bài 1 và bảo làm tiếp, không dùng agent review. 4 agent Sonnet viết song song, lead tự kiểm.
- **Chưa chốt:** Khang chưa đọc bài 2–5. Số liệu TalkTalk đối chiếu qua Wikipedia (trang ICO trả 403). Một số khẳng định ở bài 4 lấy từ tài liệu PostgreSQL, không có demo (RESTRICT vs NO ACTION, REFRESH CONCURRENTLY).

## 2026-12-21 — Series mới: Cơ sở dữ liệu (Database), công cụ + bài 1 (nhánh `feat/db-series`)

- **Đã làm:** series `db` 14 bài dựa trên sách "Database System Concepts" (bản 7, Silberschatz, Korth, Sudarshan): phần lõi ch. 2–7 (SQL, thiết kế) và 12–19 (lưu trữ, index, truy vấn, transaction, đồng thời, khôi phục), chỉ trên một máy; phân tán để cho series DDIA. Thêm `scripts/db/ladder.ts`, `scripts/db/codecheck.ts` (SQL/Go trong bài phải trùng byte với `demo-db/`), thư mục `demo-db/` (PostgreSQL 17 trong Docker, `capture.sh` chụp kết quả chạy lại giống hệt; cổng chỉ mở ở 127.0.0.1), mục series `db` (ảnh bìa ngăn tủ thẻ thư viện, public domain). Bài 1 `db-relational-model` (vì sao dùng database thay file với case Public Health England 10/2020 mất 15.841 ca vì giới hạn dòng của `.xls`, bảng/dòng/cột, schema vs instance, các loại khóa, foreign key, sơ đồ bộ phận của database) + quiz 25 câu (10 hỏi thẳng + 15 tình huống có sơ đồ). Spec: `docs/superpowers/specs/2026-12-21-db-series-design.md`, plan: `docs/superpowers/plans/2026-12-21-db-series.md`.
- **Cổng:** ladder, codecheck, check:quiz-mix đạt; 814 test pass; build sạch; lead tự xem hình sáng/tối, EN/VI.
- **Ai quyết:** Khang: mục tiêu (cốt lõi, áp dụng thực tế, phỏng vấn middle), cách A (cả hai nửa, góc thực hành), bốn câu hỏi chỉ là khung ngầm (không nhãn, không hỏi đáp), bỏ mục "tra ở đâu", không giới hạn số từ, không dùng agent review, duyệt bài 1. AI: ví dụ xuyên suốt là công ty môi giới nhỏ, bài 5 dùng Go + pgx, dời window function sang bài 3, bỏ recursive CTE.
- **Chưa chốt:** bài 1 chưa xem ở màn hình 360px. Bài 2–14 làm theo 3 đợt (2–5, 6–9, 10–14).

## 2026-12-21 — DSA bài 6–14: hoàn tất series (nhánh `feat/dsa-posts-6-14`)

- **Đã làm:** viết nốt 9 bài còn lại (đệ quy, quy hoạch động, quicksort/quickselect, linked list, BST, heap, trie, đồ thị, space complexity + tối ưu), mỗi bài có quiz 25 câu (10 hỏi thẳng + 15 tình huống có sơ đồ), demo Python và test trong `demo-dsa/`. Bài 14 có thêm bảng tóm tắt cả series (Big O của bài 1–13 + "cấu trúc nào cho việc nào"). Bài 10–14 do 5 agent Sonnet làm song song (bài 13 nối tiếp phần dở của lần trước); lead tự xem hình và sửa 3 chỗ chữ đè (nhãn heap, chỉ số trong hình heap-list, giá `$40` trong hình Dijkstra).
- **Cổng:** `codecheck`, `ladder`, `check:quiz-mix` đạt cả 5 bài; 800 test pass; build sạch.
- **Ai quyết:** Khang bảo "làm tiếp toàn bộ"; AI viết.
- **Chưa chốt:** bài 14 dài 3.537 từ, vượt trần 2.600 vì bảng tóm tắt (~1.100 từ), phần còn lại ~2.450; Khang quyết giữ hay tách bảng ra trang riêng. Chế độ tối và tiếng Việt của hình mới chỉ kiểm qua code (không có hex), chưa xem bằng mắt; lead chỉ xem hình sáng/EN của bài. Hình quiz (bộ 3–5) chưa ai xem bằng mắt. Khang chưa đọc bài 6–14.

## 2026-12-18 — Series mới: Cấu trúc dữ liệu và giải thuật (DSA), bài 1–5 (nhánh `feat/dsa-series`)

- **Đã làm:** series `dsa` 14 bài, dựa trên sách "A Common-Sense Guide to Data Structures and Algorithms" (bản 2, Jay Wengrow), code Python. Bài 1–5 đã đăng: mảng/set/tìm nhị phân, Big O, sắp xếp đơn giản, hash table, stack và queue. Mỗi bài 5 mục theo khuôn bốn câu hỏi nối nhân quả (vì sao có nó → vậy cần → muốn vậy → vì vậy nên dùng/không dùng), mỗi mục có hình, cuối bài `Remember this` + 5 `<InterviewQ>`, quiz 25 câu (10 hỏi thẳng + 15 tình huống có sơ đồ). Thêm mục series `dsa` vào `src/data/series.ts` (bài 6–14 hiện "soon"). Kiểm bằng `scripts/dsa/ladder.ts` và `scripts/dsa/codecheck.ts` (code trong bài phải là trích đoạn của `demo-dsa/*.py`). Spec: `docs/superpowers/specs/2026-12-18-dsa-series-design.md`.
- **Ai quyết:** Khang chọn sách, Python, ~14 bài gộp chương, quiz 10+15, khuôn bốn câu hỏi có quan hệ nhân quả, độ dài tới ~2.600 từ, phạm vi giữ đúng sách (chưa thêm pattern phỏng vấn). AI viết bài 1, agent Sonnet viết bài 2–5.
- **Chưa chốt:** hình bài 2–5 chưa ai xem bằng mắt. Ảnh bìa mượn từ series DDIA. Bài 5 ghi số đo thời gian thật, chạy lại demo thì phải sửa số.

## 2026-12-18 — Khuôn "bốn câu hỏi" cho mỗi khái niệm: series Backend (nhánh `feat/four-questions`)

- **Đã làm:** mỗi mục đánh số của cả 12 bài `backend-go-*` giờ trả lời bốn câu hỏi theo thứ tự: `Why it exists` / `Vì sao có nó`, `What it solves` / `Nó giải quyết gì`, `How it works` / `Bên trong chạy thế nào`, `When to use it, when not` / `Khi nào dùng, khi nào không` (2 gạch đầu dòng: dùng khi / không dùng khi). Cuối mỗi mục có dòng `Left open →` / `Còn bỏ ngỏ →` nối sang "Vì sao có nó" của mục sau. Bỏ dòng "core idea". Bài mẫu `backend-go-caching-queues` do AI viết; 11 bài còn lại mỗi bài một agent Sonnet. Spec: `docs/superpowers/specs/2026-12-18-four-questions-design.md`. Sửa thêm một lỗi có từ trước: bản VI mục 2 bài database hiện nhầm hình `BeG06Gorm` thay vì `BeG06Stack`.
- **Độ dài (EN+VI):** tăng còn 133–152% so với bản cũ (3.706–4.235 từ), Khang chấp nhận bài dài hơn.
- **Cổng:** `codecheck` 12/12, `ladder` 12/12, `check:quiz-mix` 12/12, 300 neo quiz trỏ đúng, mọi khối code/output y nguyên so với trước, hình EN/VI khớp, 761 test, build sạch.
- **Ai quyết:** Khang chọn khuôn bốn câu hỏi, câu thứ tư là "khi nào dùng / không dùng", cần nối các mục, chấp nhận bài dài hơn. Khang thử kiểu kể chuyện theo ngày trong tuần rồi bỏ vì khó hiểu hơn.
- **Chưa chốt:** Khang chưa đọc 11 bài. Các câu "không dùng khi" là lời khuyên chung do agent viết, chưa đối chiếu nguồn. Khang duyệt và merge (PR #167), rồi chốt chỉ áp dụng cho series Backend; Net, Go, Arch, DDIA giữ khuôn hiện tại.

## 2026-12-18 — UI/UX: viết lại series thành "chương bậc thang", bản thử bài `spacing-is-a-system` (nhánh `feat/uiux-ladder`)

- **Đã làm:** spec `docs/superpowers/specs/2026-12-18-uiux-series-ladder-rewrite-design.md`, plan `docs/superpowers/plans/2026-12-18-uiux-ladder-pilot.md`. Script `scripts/uiux/ladder.ts` (+ test) kiểm bài trước không dùng thuật ngữ bài sau. Bài 3 viết lại: một trang đặt lịch phòng khám sửa dần qua 6 mục, mỗi mục kết bằng `Say it in an interview`, cuối bài `Remember this` + 5 `<InterviewQ>`; bỏ khung "dev dùng AI", "Key takeaways", "Review questions"; 2.750 chữ EN+VI (cũ 4.836). Quiz 40 → 25 câu (10 hỏi thẳng + 15 tình huống, 3 hình mới `Uxq03MealCart/AdminPage/PhoneLanding`), domain `human` → `interview`, `QUIZ_APPLIED` = 3.
- **Kiểm tra:** ladder `--strict` sạch, `node --test` 768/768, `check:quiz-mix` on target, build sạch. Đã gộp `main` (2026-12-28), chụp hình tiếng Việt sáng/tối ở 1000 và 360px: không tràn ngang, không lỗi console; sửa chữ bị cắt trong `RelativeSizing`. Trang quiz: không tràn ngang, không lỗi console ở cả hai ngôn ngữ. Sau đó thêm câu nối ở đầu mục 2–6 và viết lại tiếng Việt cho mượt (Khang đồng ý 2026-12-28); bài dài 3.918 chữ, vượt mức 3.400 của spec, chờ Khang quyết.
- **Ai quyết:** Khang chọn mục tiêu (trả lời phỏng vấn + đánh giá UI khi đi làm), cách A (giữ 9 bài, viết lại từng bài), 4 câu hỏi tư duy (vì sao có, giải quyết gì, chạy thế nào, khi nào không dùng) viết thành văn ngắn liền mạch, không in nhãn. AI quyết: khoảng chữ theo series Mạng, domain `interview`.
- **Chưa chốt:** Khang duyệt bài thử rồi mới làm 8 bài còn lại (plan riêng). `ladder --all` hiện báo bài 1 có 5 chỗ dùng thuật ngữ bài sau.

## 2026-12-18 — Backend with Go and Gin: viết lại 11 bài còn lại theo kiểu "bài toán lớn dần" (nhánh `feat/backend-go-simplify`)

- **Đã làm:** 11 bài `backend-go-*` còn lại viết theo khuôn của bài mẫu `backend-go-layered-architecture` (spec `docs/superpowers/specs/2026-12-16-backend-go-simplify-design.md`): bảng "ý | vấn đề nó giải" ở đầu, mỗi mục một vấn đề + một khái niệm, dòng `The core idea`, bẫy dạng gạch đầu dòng, câu phỏng vấn. Thêm 9 hình mới (`BeG01Handler`, `BeG02Idem`, `BeG02Version`, `BeG03Bind`, `BeG03Echo`, `BeG06Gorm`, `BeG08Scopes`, `BeG09Down`, `BeG12Signal`). Quiz giữ 25 câu; chỉ sửa câu chữ/neo ở bài auth và concurrency.
- **Độ dài (EN+VI):** 10 bài giảm còn 94–95% bản cũ. Bài `validation-schemas` lúc đầu dài 3.661 từ (vượt trần 3.000) vì thêm khung mới mà không cắt chỗ khác. Đã cắt song song EN/VI còn 2.836 (96%), giữ case Heartbleed, mọi output thật và mọi hình.
- **Cổng:** `codecheck` 12/12 khớp `demo-go/`, `ladder.ts` 12/12 (chỉ còn 2 cảnh báo `gloss` nằm trong trích dẫn, đã có từ trước), `check:quiz-mix` 12/12 đúng mục tiêu, 300 neo "đọc lại" của quiz đều trỏ tới tiêu đề còn tồn tại, 761 test pass, build 251 trang.
- **Ai quyết:** Khang duyệt bài mẫu và bảo làm nốt; AI viết, không dùng agent review (theo quy ước của series).
- **Chưa chốt:** Khang chưa đọc 11 bài trên dev server. Dark mode của 9 hình mới chưa ai xem bằng mắt (chỉ kiểm không có màu hex). 7 mục đánh số vẫn không có hình, đã thiếu từ bản cũ: database 6, lifecycle 6, layered 5 và 7, observability 2, testing 3 và 7.

## 2026-12-17 — CV + portfolio: thêm thành tích tải danh sách lệnh nhanh ~60 lần (Kafi)

- **Đã làm (nhánh `content/cv-order-list-perf`):** thêm 1 bullet vào mục Kafi Securities ở `content.json`, `content-vi.json` và `cv/Khang-Nguyen-CV.tex` (4 s → 60 ms, 7.6 MB → 12 KB; keyset SQL, gzip chỉ JSON, tune query plan/index PostgreSQL, kiểm trên UAT). Build lại PDF (vẫn 1 trang), chép ra `public/assets`. `npm run build`, `node --test` (761) sạch.
- **Ai quyết:** Khang đưa nội dung; AI chọn chỗ đặt (bullet riêng ngay sau bullet sổ lệnh).
- **Chưa chốt:** không.

## 2026-12-16 — Go bài 3 (structs/methods/interfaces) viết lại cho dễ hiểu (mẫu thử)

- **Đã làm (nhánh `feat/go-post3-simplify`):** viết lại bài `go-structs-methods-interfaces` theo flow Khang đưa: mỗi khái niệm trả lời một câu hỏi (struct gom dữ liệu → method gắn hành vi → interface dùng chung nhiều kiểu → composition → polymorphism → dependency injection → typed nil → `any`/type switch → generics). Từ 10 mục còn 9 mục, EN+VI 5.728 từ (trước ~8.500). Giữ mọi bẫy, ca thực tế (issue #79392), 9 hình, Cần nhớ, 5 `InterviewQ`; ví dụ mới (`User`, `Dog`/`Cat`, `Car`, thanh toán, `UserService`) đã chạy trên Go 1.27.1. Quiz không đổi câu, chỉ cập nhật neo "đọc lại" sang mục mới. `npm run build`, `node --test` (753), `ladder.ts` sạch.
- **Ai quyết:** Khang chọn hướng và flow; AI viết.
- **Mở rộng (cùng ngày, Khang bảo "áp dụng cho tất cả"):** 12 bài còn lại viết lại theo cùng khuôn, mỗi bài một agent Sonnet theo brief chung (bỏ đoạn mở chương, mỗi mục một câu hỏi + "Bản chất" + bẫy dạng bullet + câu phỏng vấn, giữ mọi bẫy/ca thật/hình/số đo). Prose EN+VI còn 71–89% bản cũ (bài 13 chỉ giảm 11% vì là tập câu hỏi phỏng vấn). Bài đổi số mục: 1 (13→11), 2 (17→13), 4 (còn 13), 5 (10), 6 (14→12), 8 (11→9), 10 (11→9), 11 (11→10); quiz đã đổi neo "đọc lại". Bài 7, 9, 12, 13 giữ nguyên số mục. `npm run build`, `node --test` (753) và `ladder.ts` cả 13 bài sạch.
- **Chưa chốt:** Khang đọc rồi quyết có cần cắt thêm (hầu hết bài chưa xuống tới mức 60–70% đặt ra, vì phần còn lại là bẫy/ca thật/câu phỏng vấn).

## 2026-12-16 — Series Mạng máy tính (`net`): viết lại 14 bài theo kiểu "bài toán lớn dần" (nhánh `feat/net-simplify`)

- **Đã làm:** viết lại nội dung cả 14 bài `net-*` theo khuôn bài 3 của Go (spec `docs/superpowers/specs/2026-12-16-net-series-simplify-design.md`): mở bằng bảng "ý | vấn đề nó giải", một tình huống chạy xuyên bài và lớn dần, mỗi mục một câu hỏi + một khái niệm, dòng `The core idea`, bẫy dạng gạch đầu dòng, câu phỏng vấn. Giữ case thật, số đo thật và hình. Bài 4 là bài mẫu (thêm hình `Net04Sockets`, đổi thứ tự mục "Đóng" trước "Trạng thái"); bài 6 đổi chỗ mục pooling và keep-alive; 12 bài còn lại giữ nguyên tiêu đề mục.
- **Độ dài (EN+VI):** bài 4 tăng 6% (2.621 → 2.785), 13 bài còn lại giảm 3–7% (ví dụ bài 14: 2.576 → 2.454).
- **Quiz:** giữ nguyên 25 câu mỗi bài; chỉ đổi anchor ở bài 4 và bài 6. Phần lớn agent chỉ grep tìm chữ lỗi thời, chưa đọc từng lời giải thích quiz so với chữ mới.
- **Cổng:** `ladder.ts --all --strict` 14/14, `check:quiz-mix` đúng mục tiêu, 761 test pass, build 251 trang; script kiểm mọi link `net-*#anchor` trong `src` đều trỏ tới tiêu đề còn tồn tại.
- **Ai quyết:** Khang chọn hướng "viết lại nội dung bài", duyệt bài mẫu 4; AI viết, mỗi bài một agent Sonnet.
- **Chưa chốt:** Khang chưa đọc 13 bài còn lại trên dev server; chưa mở PR; dark mode chỉ đo bằng script.

## 2026-12-16 — Series Mạng máy tính (`net`): public cả 14 bài

- **Đã làm:** gỡ `draft: true` khỏi 14 bài `net-*`, thêm series vào `AGENTS.md` (khuôn cuối bài), mở PR gộp đợt 4 + bài 14 vào `main`.
- **Ai quyết:** Khang bảo merge và public ngay sau khi bài 14 xong (chưa review dark mode bằng mắt).
- **Chưa chốt:** dark mode của hình bài 11–14 chỉ đo overflow bằng script, chưa ai xem; `Net14Capture` là hình bố cục, không phải capture sống.

## 2026-12-16 — Series Mạng máy tính (`net`): bài 14 cuối series (chưa lên site)

- **Đã làm (nhánh `feat/net-wave4`):**
  - Bài 14 `net-debugging-and-mock-interview` (EN 1.209 + VI 1.367 từ): cây quyết định theo tầng, `dig`/`ping`/`traceroute`/`curl -w`/`netstat` (Linux: `ss`), hành trình "gõ một URL" với 8 bước, mỗi bước link về bài và mục dạy nó, cách một vòng senior diễn ra. Quiz 25 câu (kèm `NetQ14Set3`..`5`), đăng ký `domains.ts`.
  - Case thật: sự cố DNS của AWS DynamoDB ở us-east-1 (19–20/10/2025), nguồn `aws.amazon.com/message/101925/`, ghi ở `docs/superpowers/notes/net-cases.md`.
  - Số liệu `dig`, `ping`, `traceroute`, `curl -w`, `netstat` là chạy thật trên máy tác giả (macOS, 16/12/2026).
  - Cổng: `ladder.ts --all --strict` 14/14 sạch, `check:quiz-mix` đúng mục tiêu, 761 test pass, build 223 trang; 8 link anchor trong hình hành trình đã đối chiếu với tiêu đề bài đích.
- **Ai quyết:** Khang giao bài 14; AI chọn case AWS vì Facebook 10/2021 đã được bài 3 link tới.
- **Chưa chốt:**
  - Không bắt được gói tin sống: `tcpdump` cần root nên `Net14Capture` là hình bố cục dòng theo man page, dùng địa chỉ RFC 5737 và ghi rõ trên trang.
  - Phần "vòng phỏng vấn senior" là phương pháp 5 bước của series, không phải khảo sát vòng thật của công ty nào.
  - Số trong quiz set 3–5 là giả định nêu trong đề, không đo.
  - Dark mode chưa xem bằng mắt; 14 bài vẫn `draft: true`; chưa mở PR đợt 4, chưa gỡ draft, chưa cập nhật `AGENTS.md`.

## 2026-12-16 — Series Mạng máy tính (`net`): đợt 4 (bài 11–13, chưa lên site)

- **Đã làm (nhánh `feat/net-wave4`):**
  - Nguồn thực tế đã kiểm chứng ở `docs/superpowers/notes/net-cases.md` (commit `45929369`), gồm lần chạy SSE thật.
  - Bài 11 `net-websocket-sse-grpc`, bài 12 `net-server-io-epoll`, bài 13 `net-reliable-systems-on-unreliable-networks`, mỗi bài kèm quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm hình `NetQ11..13Set3`..`5`) và hình trong bài (`Net12*`, `Net13*`).
  - Đăng ký bài 12–13 vào `domains.ts` (`interview`, `v2`, content version 2).
  - Cổng: `ladder.ts --all --strict` 13/13 sạch (0 early, 0 parity), `check:quiz-mix` đúng mục tiêu, 759 test pass, build 223 trang.
- **Ai quyết:** Khang giao đợt 4; AI giữ khuôn bài 1–10.
- **Chưa chốt:** Khang chưa review bài 12–13 trên dev server; 13 bài vẫn `draft: true`; còn bài 14 (debug + mock interview, link về mọi câu trả lời).

## 2026-12-15 — Series Mạng máy tính (`net`): đợt 3 (bài 8–10, chưa lên site)

- **Đã làm (nhánh `feat/net-wave3`):**
  - Kiểm chứng nguồn thực tế tại `docs/superpowers/notes/net-cases.md`: Let's Encrypt DST Root CA X3 hết hạn (30/09/2021) + RFC 8446 + RFC 6066 + chuỗi chứng chỉ thật của `example.com` và timing curl thật (~+90 ms ≈ 1 RTT) cho bài 8; Rapid Reset CVE-2023-44487 (Cloudflare 10/2023, botnet ~20.000 máy, >201 triệu req/s) + RFC 9113/9114/9000 + `http_version=2`, `HTTP/2 103`, `alt-svc: h3` chạy thật cho bài 9; sự cố regex Cloudflare 02/07/2019 (27 phút, 502 từ frontline, p99 triển khai 2,29 s) + `cf-ray` SIN→HKG và `cf-cache-status`/`age` thật (anycast + edge cache) + PROXY protocol (HAProxy) cho bài 10.
  - Viết 3 bài bậc thang (`draft: true`, mỗi bài 6 mục + 6 hình SVG `Net08*`..`Net10*`, khối cuối bài 2 mục `Remember this / Cần nhớ` + 5 `<InterviewQ>`):
    - Bài 8 `net-tls-and-https` (2.722 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm `NetQ08Set3`..`5`).
    - Bài 9 `net-http-2-http-3-quic` (2.798 từ EN+VI) + quiz 25 câu (kèm `NetQ09Set3`..`5`).
    - Bài 10 `net-proxies-and-load-balancers` (2.797 từ EN+VI) + quiz 25 câu (kèm `NetQ10Set3`..`5`).
  - Đăng ký cả 3 slug vào `src/data/quiz/domains.ts` (`interview`, `v2`, `QUIZ_APPLIED: 2`). Mỗi bài một agent viết song song; parent soát sự kiện, đồng bộ `type: "scenario"` cho câu tình huống của bài 8 theo khuôn series, và siết description bài 9–10 về đúng giới hạn 180 ký tự của schema.
- **Ai quyết:** Khang yêu cầu chạy tiếp đợt 3 ngay sau khi merge đợt 2 (vẫn mỗi lần 3 bài), duyệt 3 bài + quiz trên local dev server và bảo merge (PR #160, hòa giải xung đột CHANGELOG với các nhánh backend-go #158–#161 cùng ngày). AI chọn chia một agent owning mỗi bài theo plan, nguồn kiểm chứng trước khi viết.
- **Chưa chốt:** 10 bài đã vào main nhưng vẫn `draft: true`, chưa lên site; chạy tiếp đợt 4 (bài 11–13).

## 2026-12-15 — Chuyển series Backend: bỏ Python FastAPI, thay bằng Backend with Go and Gin

- **Đã làm (nhánh `feat/backend-go-cutover`):**
  - `src/data/series.ts`: series `backend` (id giữ nguyên, trang `/blog/series/backend/`) giờ là "Backend with Go and Gin": 12 bài `backend-go-*`, ba act (Nền tảng 1–3, Dựng service 4–7, Vận hành 8–12), thứ tự bậc thang (testing đứng thứ 5, concurrency thứ 7), bốn lộ trình: đọc cả 12, cần cho junior (1–8), lên mid-level (concurrency + 9–12), sự cố 3 giờ sáng. Giữ ảnh bìa cũ (rack server), đổi tagline, pitch, credit, outcomes.
  - Xoá series Python: 12 bài `backend-*.mdx`, 12 thư mục bìa `src/assets/blog/backend-*`, 129 hình `BeP*`, 40 hình quiz `Bq*`, 12 thư mục quiz `src/data/quiz/backend-*`, 12 mục trong `domains.ts`, toàn bộ file Python trong `demo/` (kể cả `p12/`, `tests_p09/`, `pytest.ini`, README). **Giữ `demo/ai-trading/`** vì thuộc series AI trading.
  - `astro.config.mjs`: 24 redirect, mỗi URL `/blog/backend-<chủ đề>/` và `/blog/backend-<chủ đề>/quiz/` chuyển sang `backend-go-<chủ đề>` (bài async → `backend-go-concurrency-in-a-service`).
  - Sửa chỗ khác trỏ vào bài Python: `arch-layered-and-modular-monolith` (link sang bài Go tương ứng), `net-dns` (bỏ link tới bài phân tích sự cố BGP/DNS 10/2021 vì bài Go không có phần đó, giữ câu chữ), `README.md`, `AGENTS.md` (dòng series và khuôn quiz Backend Go), comment mồ côi trong `domains.ts`.
  - Kiểm tra: build ok; `node --test` 747 pass (giảm vì quiz Python đã xoá); bản build có 12 bài Go, 12 trang redirect; 11.219 link nội bộ, 0 hỏng; bài hiện "Part N of 12".
- **Ai quyết:** Khang ("series Python backend xóa đi, không cần nữa, thay bằng Series Go Backend"). AI chọn tên act, hook từng bài, bốn lộ trình, và giữ id `backend`.
- **Chưa chốt:** hình, ảnh bìa, tiếng Việt chưa ai xem bằng mắt; lịch sử bài Python còn trong git và trong `docs/superpowers/` (không xoá tài liệu cũ); `public/icons/flow/README.md` còn nhắc icon logo `fastapi` (chỉ là danh sách logo); bài hiệu năng trích nguồn có chữ "Python" trong tiêu đề (SoundCloud), đây là tiêu đề nguồn thật; ảnh bìa series vẫn là ảnh rack server cũ.

## 2026-12-15 — Backend với Go và Gin: mở 12 bài lên site (bỏ `draft: true`)

- **Đã làm (nhánh `feat/backend-go-publish`):** bỏ `draft: true` ở cả 12 bài `backend-go-*` nên chúng được build và hiện trên site cùng 12 trang quiz `/blog/backend-go-<chủ đề>/quiz/`. Khi mở ra, build phát hiện một lỗi mà lúc còn nháp không ai thấy: nhãn VI "Cổng ngân hàng" trong hình quiz `BeGQ12Set4` quá dài cho ô rộng 150 (`Saq02Node` ném lỗi lúc build); đã rút thành "Ngân hàng". Quét mọi hình quiz `BeGQ*` bằng công thức của `Saq02Node`: không còn nhãn nào vượt. Kiểm tra bản build: 12 bài và 12 trang quiz có đủ, 928 link nội bộ không hỏng.
- **Ai quyết:** Khang ("mở tất cả các bài luôn"). AI chỉ làm việc này, không động tới series Python.
- **Chưa chốt:** series Python `backend-*` vẫn còn và vẫn là series "Backend" trên trang chủ blog; 12 bài Go hiện là bài lẻ (chưa nằm trong `series.ts`), nên chưa có trang series, chưa có thứ tự đọc và chưa có redirect từ URL cũ. Bước chuyển hẳn (series.ts, redirect, xoá bài Python/`demo/`/`BeP*`/quiz cũ, AGENTS.md, work-log) chưa làm, chờ Khang duyệt. Hình, bìa, tiếng Việt chưa ai xem bằng mắt.

## 2026-12-15 — Backend với Go và Gin: đợt 4 (bài 11–12, chưa lên site, chưa chuyển series)

- **Đã làm (nhánh `feat/backend-go-wave4`, plan `docs/superpowers/plans/2026-12-15-backend-go-wave4.md`):** hai bài `backend-go-performance-p99` (2.931 từ) và `backend-go-production-deploy` (2.926 từ) (EN + VI), demo `demo-go/p11_performance` (kèm bộ tạo tải vòng lặp đóng/mở viết bằng stdlib) và `demo-go/p12_deploy` (Dockerfile multi-stage, `k8s/*.yaml`), 11 + 6 hình, ảnh bìa là capture thật, quiz 25 câu mỗi bài (bộ 01–02 Must-know, bộ 03–05 tình huống có sơ đồ). Từ đây cả 12 bài của series Go đã có bản nháp; chưa chuyển series.
- **Số đo thật:** bài 11 (một laptop): 5.000 request ở 250/s cho trung bình 7,3 ms nhưng p99 120,5 ms; trong lúc DB đứng 1 s, test vòng đóng đo p99 6,8 ms còn vòng mở đo 967 ms; `regexp.MustCompile` chiếm 33,5% mẫu pprof, biên dịch một lần đưa 12.164/s lên 99.993/s; N+1 10.500 so với 1.000 truy vấn cho 500 request. Bài 12: image một giai đoạn 1,02 GB (uid 0), multi-stage 32,7 MB (uid 10001), nhỏ hơn khoảng 31 lần.
- **Ai quyết:** Khang giao đợt 4 và quyết định bài 12 **không chạy Kubernetes**, chỉ dùng số liệu tham khảo; mọi số của Kubernetes (maxSurge/maxUnavailable 25%, grace period 30 s...) lấy từ tài liệu Kubernetes và bài ghi rõ là giá trị tham khảo, không có capture cluster. AI chọn không đụng `kubectl` vì context duy nhất trên máy là cluster công ty.
- **Chưa chốt:** chưa ai xem hình, bìa, chế độ tối, 360px bằng mắt; tiếng Việt chưa có người đọc; hình quiz bài 11 chưa render/đo trình duyệt, hình quiz bài 12 chưa đo `getBBox`; database của demo bài 11 là mô phỏng có pool và thời gian truy vấn cố định, không phải Postgres (bài nói rõ); capture bài 12 dùng cổng host 4354 vì 4334 đang bị agent khác chiếm; chi tiết "một trong tám máy chủ" của Knight Capital bị bỏ vì không kiểm được nguồn; **việc chuyển series Python → Go (series.ts, redirect, xoá bài Python/demo/BeP/quiz cũ) chưa làm, chờ Khang duyệt**.

## 2026-12-15 — Backend với Go và Gin: đợt 3 (bài 8–10, chưa lên site)

- **Đã làm (nhánh `feat/backend-go-wave3`, plan `docs/superpowers/plans/2026-12-15-backend-go-wave3.md`):** ba bài `backend-go-auth-oauth2-jwt` (2.784 từ), `backend-go-caching-queues` (2.890 từ), `backend-go-observability` (2.945 từ) (EN + VI), mỗi bài có demo trong `demo-go/` (`p08_auth`, `p09_cache`, `p10_observability`), 6 hình, ảnh bìa là capture thật, quiz 25 câu (bộ 01–02 "Must-know", bộ 03–05 tình huống có sơ đồ). Bài 9 thêm service Redis (`redis:7.4.6-alpine`, cổng 6390) vào `demo-go/docker-compose.yml`. Thư viện mới: `golang-jwt/jwt/v5`, `go-redis/v9`, `prometheus/client_golang`, OpenTelemetry (đã `go mod tidy`).
- **Số đo thật trong bài:** bcrypt cost 10 khoảng 61 ms, cost 12 khoảng 250 ms, argon2id 26 ms (một laptop); stampede 20 request miss cùng lúc gây 20 lần đọc DB, còn 1 lần khi có singleflight; `kill -9` giữa lúc xử lý làm outbox nhận 2 tin, 1 tin khi có dedupe.
- **Ai quyết:** Khang giao đợt 3 ("làm tiếp 3 bài tiếp theo") và giữ các quy tắc: bài ngắn, quiz hỏi kiến thức backend không hỏi cú pháp Go, 10 câu cốt lõi + 15 câu tình huống, không dùng agent review (tự review). AI chọn cổng demo 4329/4330/4332 và ba bối cảnh quiz mỗi bài.
- **Chưa chốt:** chưa ai xem hình, ảnh bìa, chế độ tối, 360px bằng mắt; tiếng Việt chưa có người đọc; hai agent dùng chung thư mục scratchpad và chạy nhầm file sinh của nhau (bài 8 → hình bài 10, bài 9 → mdx bài 10), bài 10 đã kiểm lại nguyên vẹn; một agent bật OrbStack để chạy Docker; tên project compose cứng `beg-demo-go-p06` nên `docker compose down -v` ở `demo-go/` cũng xoá volume Postgres (dùng `-p`); nguồn W3C Trace Context trả 403, đối chiếu qua tài liệu OpenTelemetry; khối terminal của bài 8 (token sai, BOLA) ghép dòng từ các lần chạy riêng.
## 2026-12-15 — Series Mạng máy tính (`net`): đợt 2 (bài 5–7, chưa lên site)

- **Đã làm (nhánh `feat/net-wave2`):**
  - Kiểm chứng nguồn thực tế tại `docs/superpowers/notes/net-cases.md`: RFC 5681 + RFC 896 (Nagle) cho bài 5, Cloudflare `syn-packet-handling-in-the-wild` (2018) + Cloudflare ephemeral ports (2022) cho bài 6, RFC 9110/9112 + MDN CORS + `curl -si http://example.com/` chạy thật cho bài 7.
  - Viết 3 bài bậc thang (`draft: true`, mỗi bài 6 mục + 6 hình SVG `Net05*`..`Net07*`, khối cuối bài 2 mục `Remember this / Cần nhớ` + 5 `<InterviewQ>`):
    - Bài 5 `net-tcp-reliability` (2.187 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm `NetQ05Set3`..`5`).
    - Bài 6 `net-tcp-in-production` (2.311 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm `NetQ06Set3`..`5`).
    - Bài 7 `net-http-1-1` (2.275 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm `NetQ07Set3`..`5`).
  - Đăng ký cả 3 slug vào `src/data/quiz/domains.ts` (`interview`, `v2`, `QUIZ_APPLIED: 2`).
- **Ai quyết:** Khang yêu cầu merge đợt 1 (bài 2–4) và làm tiếp đợt 2 (bài 5–7) theo chuẩn hiện tại; Khang duyệt 3 bài + quiz trên local dev server và bảo merge (PR #155, hòa giải xung đột CHANGELOG với PR #154 backend-go wave 2 cùng ngày).
- **Chưa chốt:** 7 bài đã vào main nhưng vẫn `draft: true`, chưa lên site; chạy tiếp đợt 3 (bài 8–10).

## 2026-12-15 — Backend với Go và Gin: rút ngắn bài 1–7, quiz 10 câu cốt lõi + 15 câu tình huống

- **Đã làm (nhánh `feat/backend-go-wave2`, spec `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md`, mục "Quiz and interview focus" và "Quiz shape: 10 must-know + 15 applied"):**
  - Rút bài 2–7 còn 2.926–2.978 từ (EN+VI; khoảng mới 2.400–3.000, bài 1 là 2.720); giữ 7 mục, mọi code, capture và nguồn.
  - Quiz và `InterviewQ` hỏi kiến thức backend cốt lõi, không hỏi cú pháp Go/Gin: các câu thiên về tên API được viết lại thành quyết định backend đứng sau.
  - Quiz 25 câu theo khuôn series Mạng máy tính: bộ 01–02 (10 câu) là "Must-know" hỏi thẳng, không tình huống, không hình; bộ 03–05 (15 câu) là tình huống vận dụng có sơ đồ. Đã xoá 14 hình `BeGQ<NN>Set1/Set2`.
- **Ai quyết:** Khang ("rút ngắn một xíu", "ưu tiên kiến thức backend hơn cú pháp Go", "10 câu đầu ôn kiến thức cốt lõi, 15 câu sau vận dụng, giống series Mạng"; "tôi tự review" nên không dùng agent reviewer). AI chia việc cho 14 lượt agent Sonnet (7 bài × 2 đợt) và gộp.
- **Chưa chốt:** Khang chưa đọc các bộ Must-know mới; hình, ảnh bìa và tiếng Việt chưa ai xem bằng mắt; bài 1 tăng từ 2.573 lên 2.720 từ.

## 2026-12-15 — Backend với Go và Gin: đợt 2 (bài 5–7, chưa lên site)

- **Đã làm (nhánh `feat/backend-go-wave2`, plan `docs/superpowers/plans/2026-12-15-backend-go-wave2.md`):** ba bài `backend-go-testing-strategy`, `backend-go-database-access-layer`, `backend-go-concurrency-in-a-service` (EN + VI, mỗi bài 5 hình, cover, quiz 25 câu / 5 bộ; demo `demo-go/p05_testing`, `p06_database` có `docker-compose.yml` Postgres 17.6 + pgx v5.13.0 + GORM v1.31.2, `p07_concurrency`). Quy trình như đợt 1: một agent Sonnet viết, một reviewer kiểm sự kiện, agent sửa một lượt. Vẫn `draft: true`.
- **Reviewer bắt được:** capture shutdown của bài 7 sai dấu thời gian và thiếu cờ; capture loạt 8 request không thể ra từ code theo thứ tự đó; bài 5 kiểm cùng một luật 409 ở ba tầng test trái với luận điểm của bài, `spyRepo` thực ra là spy chứ không phải mock; bài 6 giải thích sai bộ đếm `waited` của pgxpool và vài câu quiz sai chi tiết.
- **Ai quyết:** Khang duyệt đợt 1 và cho tiếp. AI chọn Postgres chạy ở cổng host 5543 để không đụng DB của máy, và thay "queue" bằng "bounded channel" ở bài 7 vì `queue` thuộc bài 9.
- **Chưa chốt:** chưa ai xem hình bằng mắt; tiếng Việt chưa có người đọc; agent bài 6 đã chạy lệnh nói chuyện với Postgres bằng `dangerouslyDisableSandbox` vì sandbox chặn loopback; prose bài 7 (3.447) và bài 6 (3.363) cao hơn mục tiêu 3.000–3.300 nhưng dưới trần 3.500.
## 2026-12-15 — Series Mạng máy tính (`net`): đợt 1 (bài 2–4, chưa lên site)

- **Đã làm (nhánh `feat/net-wave1`):**
  - Kiểm chứng nguồn thực tế tại `docs/superpowers/notes/net-cases.md`: Cloudflare Path MTU Discovery (2015) + RFC 1918 cho bài 2, Dyn DNS outage (10/2016) + RFC 1035 + kết quả `dig` thật trên máy cho bài 3, RFC 9293 cho bài 4.
  - Viết 3 bài bậc thang (`draft: true`, mỗi bài 6 mục + 6 hình SVG `Net02*`..`Net04*`, khối cuối bài 2 mục `Remember this / Cần nhớ` + 5 `<InterviewQ>`):
    - Bài 2 `net-ip-subnets-nat` (2.395 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng kiến thức bắt buộc, `set-03`..`05` tình huống kèm `NetQ02Set3`..`5`).
    - Bài 3 `net-dns` (2.356 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm `NetQ03Set3`..`5`).
    - Bài 4 `net-udp-and-tcp-connections` (2.621 từ EN+VI) + quiz 25 câu (`set-01`..`02` hỏi thẳng, `set-03`..`05` tình huống kèm `NetQ04Set3`..`5`).
  - Đăng ký cả 3 slug vào `src/data/quiz/domains.ts` (`interview`, `v2`, `QUIZ_APPLIED: 2`).
- **Ai quyết:** Khang yêu cầu làm tiếp mỗi lần 3 bài theo chuẩn bài mẫu số 1.
- **Chưa chốt:** chờ Khang xem 3 bài 2–4 và quiz trên local trước khi merge PR và chạy tiếp đợt 2 (bài 5–7).

## 2026-12-15 — Series Mạng máy tính (`net`): công cụ bậc thang, khung series và bài mẫu số 1

- **Đã làm (nhánh `feat/network-series`, worktree `.claude/worktrees/network-series`):**
  - Rebase nhánh `feat/network-series` lên `main` mới nhất; cập nhật spec (`docs/superpowers/specs/2026-12-14-network-series-design.md`) và plan (`docs/superpowers/plans/2026-12-14-network-series.md`) theo quyết định mới của Khang.
  - Thêm `scripts/net/ladder.ts` + `scripts/net/ladder.test.ts` (7 test kiểm sổ khái niệm 14 bài và đối xứng EN/VI + khuôn 2 mục cuối bài), khung series `net` 14 phần trong `src/data/series.ts`, và ghi chú nguồn kiểm chứng ở `docs/superpowers/notes/net-cases.md`.
  - Viết bài mẫu số 1 `net-what-the-network-is-for-a-programmer` (`draft: true`, 6 mục, 6 hình SVG `Net01*`, output thật chạy bằng Go 1.27.1 `net.Listen`/`net.Dial`, case thật Cloudflare 2022 về cạn ephemeral port, khối cuối bài 2 mục `Remember this / Cần nhớ` + 5 `<InterviewQ>`).
  - Tạo quiz 5 bộ / 25 câu (`src/data/quiz/net-what-the-network-is-for-a-programmer/`, gồm **2 bộ đầu — 10 câu hỏi thẳng kiến thức bắt buộc nắm** ở `set-01`..`02` + **3 bộ tình huống ngoài bài** ở `set-03`..`05` kèm 3 sơ đồ `NetQ01Set3`..`5`), đăng ký `domain: 'interview'`, `QUIZ_MATRIX: 'v2'`, `QUIZ_APPLIED: 2` trong `src/data/quiz/domains.ts`. Toàn bộ 25 câu thuần kiến thức mạng và socket của OS, không phụ thuộc ngôn ngữ Go.
- **Ai quyết:** Khang chốt dùng **Go** cho code mẫu minh họa trong bài (không kiểm tra API Go trong quiz), khối cuối bài **2 mục** (`Remember this` + `Asked in interviews`, bỏ `Check yourself`), quiz domain **`interview`** (10 câu đầu hỏi thẳng kiến thức bắt buộc nắm + 3 bộ tình huống thuần mạng), và làm **riêng bài 1** trước để duyệt.
- **Chưa chốt:** chờ Khang xem bài 1 và quiz trên local dev server trước khi viết tiếp các bài 2–14; chưa chụp/xem bằng mắt các hình `Net01*` và `NetQ01Set*` ở 360px và dark mode.

## 2026-12-15 — Backend với Go và Gin: đợt 1 (bài 2–4, chưa lên site)

- **Đã làm (nhánh `feat/backend-go-wave1`, plan `docs/superpowers/plans/2026-12-14-backend-go-wave1.md`):** ba bài `backend-go-rest-api-design`, `backend-go-validation-schemas`, `backend-go-layered-architecture` (EN + VI, mỗi bài 5 hình, cover, quiz 25 câu / 5 bộ, demo `demo-go/p02_rest`, `p03_validation`, `p04_layers`). Mỗi bài do một agent Sonnet viết, một reviewer Sonnet kiểm sự kiện (nguồn, RFC, hành vi Gin/validator), agent sửa một lượt. Vẫn `draft: true`, `series.ts` chưa đụng tới.
- **Reviewer bắt được:** hai câu không có trong nguồn (Stripe, GitHub `per_page`), 304 xếp sai hàng trong hình, `instance` của RFC 9457 mô tả sai, câu Heartbleed quá lời, một lời giải thích nói có log trong khi code không log, bối cảnh quiz trùng giữa các bài (bài đứng trước giữ bối cảnh).
- **Ai quyết:** Khang duyệt bài mẫu và đợt 1. AI chọn quy tắc 400 (không đọc được body) / 422 (luật sai) / 413 (quá cỡ) làm lựa chọn của series, và để mỗi bài chụp demo ở cổng riêng.
- **Chưa chốt:** chưa ai xem hình bằng mắt (môi trường chặn đọc PNG; hình chỉ được đo bằng `getBBox`); tiếng Việt của bài và quiz chưa có người đọc; cổng demo lệch nhau (4324 / 4343 / 4326); bài 3 và bài 4 sát trần 3.500 từ.

## 2026-12-15 — Chứng khoán cơ bản (`stocks-basics`): viết lại 10 bài thành bậc thang, quiz 5 bộ / 25 câu

- **Đã làm (nhánh `feat/stocks-ladder`, spec `docs/superpowers/specs/2026-12-14-stocks-basics-ladder-rewrite-design.md`, plan `docs/superpowers/plans/2026-12-14-stocks-basics-ladder-rewrite.md`):**
  - Đổi thứ tự bậc thang trong `src/data/series.ts`: đẩy Đọc BCTC (bài 5) và P/E, P/B, ROE (bài 6) lên trước Cổ tức & quyền cổ đông (bài 7) để người đọc hiểu vốn chủ, EPS, giá trị sổ sách trước khi học mệnh giá, ngày GDKHQ, cổ tức cổ phiếu, quyền mua và ESOP.
  - Viết lại cả 10 bài ngắn gọn, đi từ dễ → khó (giữ nguyên số liệu thật HOSE/HNX/VSDC, ảnh và demo tương tác). Mỗi mục đánh số có câu nối từ mục trước và kết bằng `> **Rule of thumb:**` / `> **Quy tắc bỏ túi:**`. Cuối mỗi bài thay `Key takeaways` + `Review questions` bằng `Remember this / Cần nhớ` (5–8 ý đánh số) và `Check yourself / Tự kiểm tra` (5 `<InterviewQ>` trộn lý thuyết + tình huống mới, không lặp ví dụ trong bài).
  - Thêm `scripts/stocks/ladder.ts` (+ test) kiểm sổ khái niệm (loại trừ `gross/net/operating/profit margin` khỏi `margin` giao dịch), đồng bộ mục EN/VI, `Rule of thumb` và khối cuối bài.
  - Đổi toàn bộ 10 quiz từ 8 bộ / 40 câu sang chuẩn **5 bộ / 25 câu** (`MATRIX_V2[25]`, `domain: 'human'`: 12 `interview` lý thuyết/cơ chế + 13 `case` tình huống thực tế, 3 `multi`), không lấy lại ví dụ trong bài. Thêm `SbqFrame.astro` và 100 hình SVG (`Sbq01*`..`Sbq10*`, mỗi bài 5 sơ đồ bối cảnh + 5 hình câu hỏi). Đăng ký cả 10 slug vào `QUIZ_APPLIED` (v2).
- **Ai quyết:** Khang chốt đổi thứ tự bài 5–7, khuôn `Quy tắc bỏ túi` + `Tự kiểm tra`, quiz 5 bộ / 25 câu, rút gọn bài cho dễ đọc dễ nhớ, và duyệt bài mẫu số 1 trên local (sau khi sửa 4 lỗi SVG từ vòng kiểm tra trình duyệt).
- **Chưa chốt:** chưa mở trình duyệt kiểm tra mắt cho các bài 2–10 và 90 hình SVG `Sbq02*`..`Sbq10*`; chờ Khang xem và merge PR vào `main`.

## 2026-12-14 — Series Mạng máy tính (Senior SWE): spec và plan, chưa viết bài

- **Đã làm (nhánh `feat/network-series`, spec `docs/superpowers/specs/2026-12-14-network-series-design.md`, plan `docs/superpowers/plans/2026-12-14-network-series.md`):** khảo sát tài liệu tiếng Việt (Viblo, ITViec, KungFuTech, GitBook `come-to-senior-backend`) rồi viết spec và plan cho series 14 bài `net-*` theo khuôn bậc thang: socket, IP/NAT, DNS, UDP/TCP, độ tin cậy TCP, TCP trong production, HTTP/1.1, TLS, HTTP/2-3/QUIC, proxy và load balancer, WebSocket/SSE/gRPC, I/O server và epoll, hệ thống tin cậy trên mạng không tin cậy, debug và phỏng vấn tổng hợp. Có sổ khái niệm (mỗi khái niệm dạy đúng một bài), checker `scripts/net/ladder.ts` dự kiến, quiz 25 câu / 5 bộ theo chuẩn 2026-12-04.
- **Ai quyết:** Khang chọn cách A (một series 14 bài, giao thức và vận hành chung), yêu cầu mỗi bài ngắn gọn dễ học dễ nhớ và mỗi mục có hình/sơ đồ minh họa (spec: 1.800–2.800 từ, mỗi mục đánh số có ít nhất một hình). AI chọn slug `net-`, Python cho mẫu socket, domain quiz `code`, phạm vi loại trừ (không routing/BGP, wireless, firewall, tấn công).
- **Chưa chốt:** chưa viết bài nào; các case thật (ví dụ AWS us-east-1 DNS 10/2025) chưa kiểm chứng nguồn; chưa khảo sát câu hỏi thực tế của từng công ty Việt Nam. Phiên sau làm theo plan, bắt đầu từ Task 1.

## 2026-12-14 — Backend với Go và Gin: công cụ, demo và bài mẫu số 1 (chưa lên site)

- **Đã làm (nhánh `feat/backend-go`, spec `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md`, plan `docs/superpowers/plans/2026-12-14-backend-go-ladder.md`):** module `demo-go/` (Go 1.27.1, Gin v1.12.0, service bài 1), `scripts/backend/ladder.ts` (sổ thuật ngữ 12 bài) và `codecheck.ts` (code trong bài khớp từng byte với `demo-go/`), bài mẫu `backend-go-http-request-lifecycle` (EN + VI, 5 hình, cover chụp terminal, quiz 25 câu / 5 bộ, đăng ký trong `domains.ts`). Bài để `draft: true`; `series.ts` chưa đụng tới, Python series vẫn là bản live.
- **Kế hoạch tiếp:** `docs/superpowers/plans/2026-12-14-backend-go-wave1.md` (bài 2–4, mỗi bài một agent Sonnet + một reviewer sự kiện).
- **Ai quyết:** Khang chốt dùng Go + Gin, khuôn bậc thang, duyệt bài mẫu và cho merge. AI chọn slug `backend-go-*` để sống song song với bài Python tới lúc cutover.
- **Chưa chốt:** chưa ai xem hình bằng mắt (môi trường chặn đọc PNG); quiz do agent soạn, phần tiếng Việt chưa có người đọc; vài câu quiz dựa vào ý ngoài bài (data race, `c.Abort`, 404 khi sai method).

## 2026-12-14 — DDIA: viết lại 14 bài thành bậc thang (bài sau đứng trên bài trước)

- **Đã làm (nhánh `feat/ddia-ladder`, spec `docs/superpowers/specs/2026-12-14-ddia-series-ladder-rewrite-design.md`, plan `docs/superpowers/plans/2026-12-14-ddia-series-ladder-rewrite.md`):** cả 14 bài theo khuôn "chương bậc thang" như Go và Architecture: mục đánh số, câu đầu mỗi mục nối với mục trước, cuối mỗi mục một câu phỏng vấn tiếng Anh (cả EN và VI), `Cần nhớ` là danh sách 5–8 ý, giữ 5 `InterviewQ`, bỏ `Tự ôn`, bảng Remember, Rules of thumb, TL;DR. Giữ nguyên thứ tự sách và URL (không dời bài nào). Mỗi ý có thêm vì sao có, giúp gì, dùng thế nào, chữ thường trước thuật ngữ sau. Idempotence / exactly-once do bài 8 sở hữu, các bài khác chỉ nhắc một mệnh đề và link về. `builds` và pitch trong `src/data/series.ts` khớp thứ tự.
- **Công cụ:** `scripts/ddia/ladder.ts` (+ test) kiểm khái niệm dùng trước khi dạy và EN/VI ngang nhau (`node scripts/ddia/ladder.ts <slug>|--all [--strict]`). Các dòng "early" còn lại là mệnh đề một câu hoặc slug trong link, không phải lỗi.
- **Độ dài:** giữ gần nguyên theo lựa chọn A của Khang (±10%): tổng 93.007 → 100.848 từ (+8,4%). Bài 5 (+10,0%), bài 14 (+10,1%) sát trần; bài 6 dài nhất, 10.063 từ.
- **Quiz:** giữ 40 câu / 8 bộ mỗi bài. Chỉ đổi anchor `reread` ở bài 2, 3, 8; sửa chữ một câu (bài 2, s03q5, bỏ từ "idempotent" vì là thuật ngữ bài 8). Nhiều câu cần suy luận hoặc công thức nằm trong đề chứ không có trong bài; danh sách theo từng bài nằm trong báo cáo `post-NN-report.md` của lần chạy.
- **Ai quyết:** Khang chốt "làm tương tự Arch", chọn giữ độ dài (A), bỏ đoạn mở nêu ý gốc, nâng lên 3 bài song song mỗi đợt và bỏ bước reviewer (Khang tự review). AI chọn giữ thứ tự sách sau audit (dời bài 9 lên trước bài 6 tạo 31 chỗ dùng sớm).
- **Chưa chốt:** chưa ai đọc độc lập các bài 2–14 (không reviewer), chưa xem hình/demo bằng mắt; câu quiz không trả lời được chỉ từ bài; bài 6 dài hơn mục tiêu 8.000–9.000 từ.

## 2026-12-14 — Software Architecture: viết lại 21 bài thành bậc thang (bài sau đứng trên bài trước)

- **Đã làm (nhánh `feat/arch-ladder`, spec `docs/superpowers/specs/2026-12-14-arch-series-ladder-rewrite-design.md`, plan `docs/superpowers/plans/2026-12-14-arch-series-ladder-rewrite.md`):** cả 21 bài `arch-*` viết lại theo khuôn "chương bậc thang" của series Go: đoạn mở nêu ý gốc và bài nó dựa vào, mục đánh số mở bằng câu nối, mỗi mục kết bằng một câu phỏng vấn tiếng Anh, `Cần nhớ` là danh sách 5–8 ý, giữ 5 `<InterviewQ>`; bỏ `Tự ôn`, các hộp `<Concepts>` và TL;DR. Chỉ đổi **một thứ tự**: Fitness functions từ bài 5 xuống bài 7 (sau Quantum 5, Components 6); bài 8–21 giữ số. Tổng chữ (EN+VI) 149.893 → 119.823 (-20,1%); từng bài -13% đến -23%. Quiz giữ 25 câu / 5 bộ, chỉ đổi `reread.anchor` sang slug mục đánh số, vài câu sửa chữ khi bài đã bỏ ý mà câu dựa vào (bài 4), và khôi phục mệnh đề bài còn thiếu khi reviewer thấy đáp án mất chỗ dựa (bài 6, 8, 17, 19).
- **Công cụ:** `scripts/arch/ladder.ts` (+ test) kiểm "không dùng khái niệm trước khi dạy" và EN/VI ngang nhau (`node scripts/arch/ladder.ts <slug>|--all [--strict]`). `series.ts` (thứ tự, `builds`, câu giới thiệu), `SwaSeriesMap`, mô hình demo `swa-summary-model.ts` (bài 21) cập nhật theo thứ tự mới. Bài 21 thêm mục "bậc thang" liệt kê 20 bài kèm link.
- **Ai quyết:** Khang chốt hướng (sắp xếp lại + nối + bổ sung chỗ thiếu, không viết series mới), duyệt bài mẫu số 1, duyệt spec/plan và chọn chạy subagent-driven, tối đa 2 bài song song. AI chọn mức cắt, thứ tự bậc thang, sổ khái niệm (ai dạy khái niệm nào) và sửa các phát hiện của reviewer (mỗi bài một owner + một reviewer).
- **Chưa chốt:** 6 bài cắt dưới 20% vì nhiều demo/số liệu/câu phỏng vấn (bài 3: 18,4%, 10: 18,1%, 13: 17,1%, 19: 16,8%, 21: 13,0%; bài 2, 4, 5 sát 19%); Khang quyết có cắt thêm không. Trình duyệt chỉ kiểm bằng script trên localhost: cấu trúc mục của bài 1, 7, 12, 16, 21, trang series đúng thứ tự, 21 bài × 50 link "đọc lại" của quiz không hỏng, không tràn ngang ở 360px (đo bằng iframe), giao diện tối của bài 21 chụp được; chưa xem từng hình/demo bằng mắt và chưa soát console toàn bộ. Còn vài chỗ dùng sớm một mệnh đề đã chấp nhận (ví dụ ADR của GitLab ở bài 6, bounded context ở bài 3 và 5). Chưa publish: Khang xem trên local rồi bảo merge.
## 2026-12-14 — Series Go: viết lại 13 bài thành các chương "bậc thang"

- **Đã làm (nhánh `feat/go-ladder-rewrite`; spec `docs/superpowers/specs/2026-12-14-go-series-ladder-rewrite-design.md`, plan `docs/superpowers/plans/2026-12-14-go-series-ladder-rewrite.md`):** mỗi bài Go viết lại như một chương sách: đi từ một ý gốc lên tới các cái bẫy, mục đánh số (EN/VI cùng số), mỗi mục mở bằng câu nối với mục trước và kết bằng `> **Say it in an interview:**` (VI `> **Điểm cần nhớ khi phỏng vấn:**`, giữ câu tiếng Anh). Bỏ nhãn "Short answer"; `Remember this / Cần nhớ` thành danh sách đánh số 5–8 ý; giữ 5 `<InterviewQ>`. Giữ đủ độ sâu cũ (case thật, số đo, TerminalOutput, hình) và thêm bậc cơ bản bên dưới. Đổi thứ tự series: Testing thành bài 8, HTTP bài 9, Runtime bài 10 (slug không đổi; `series.ts` đổi `parts`, `builds`, act, hook và đoạn giới thiệu). Thêm `scripts/go/ladder.ts` (+ test): kiểm bài không dùng thuật ngữ của bài sau (quá 1 lần mỗi nửa EN/VI là FAIL) và EN/VI cùng số mục. Nội dung được chuyển về đúng bài sở hữu: WaitGroup, khóa Mutex hai lần, nhúng `sync.Mutex`, `concurrent map writes` (bản đầy đủ, bài 2 giữ bản ngắn) về bài 6; tìm goroutine rò (`debug=2`, `goroutineleak`) về bài 11; test handler bằng `httptest` về bài 9; bẫy `sync.Pool` về bài 12. Quiz: 25 câu mỗi bài giữ id, mọi `reread.anchor` trỏ lại mục mới; vài câu thay hẳn vì cần khái niệm của bài sau (bài 1: s01q4, s03q1, s05q2, s05q3; bài 8: s03q2; bài 10: s04q3), một số câu khác ở bài 1–5 đổi chữ đề hoặc phương án (có câu đổi đáp án: bài 2 s04q3, bài 4 s04q3, bài 5 s01q3 và s05q4) để không dựa vào bài sau; nhiều mục được thêm một câu để mỗi anchor trỏ đúng chỗ dạy đáp án. Hình: thêm `GoP03EmbeddingHazard`, sửa nhãn `GoP01DependencyGraph`, `GoP07Wait`, `GoP11RetentionLeaks`, `GoMapBucketRetentionDemo`; xóa `GoP12EmbeddingPromo` (không còn dùng). Chữ cả series (EN+VI, không tính code) khoảng 76.950 từ (trước khi viết lại khoảng 60.300); bài dài nhất là runtime (6.962, dưới mức 7.000). Kiểm: ladder 13/13 sạch, quiz-mix 13/13 on target, 698 test, build sạch; quét 2.649 nhãn SVG (EN+VI) còn 0 chữ tràn; xem bài 3 ở 360px dark mode.
- **Ai quyết:** Khang yêu cầu kiến thức đi theo hệ thống (cái sau dựa vào cái trước), không dùng hộp "cần biết trước" hay câu "bài sau dùng cái này", đưa mẫu chương sách; chọn "cách 1" (giữ độ sâu, thêm bậc cơ bản), duyệt đổi thứ tự bài, giữ câu phỏng vấn tiếng Anh ở nửa VI, giữ tiêu đề "Cần nhớ" viết theo ý; bảo làm bài 2–12 mỗi lần 4 bài. AI chọn quy tắc ladder, mức chữ mềm (baseline × 1,3, không tính phần chuyển sang), nơi đặt từng phần chuyển bài, và sửa các phát hiện của agent soát (mỗi bài 1 agent viết + 1 agent soát, Sonnet).
- **Chưa chốt:** quiz của các bài đầu vẫn còn vài từ của bài sau trong phương án sai hoặc lời giải (ví dụ "scheduler" ở bài 5); `ladder.ts` chưa quét quiz JSON và chưa có từ VI riêng (khóa, kênh...). Bài 6 và bài 9 cùng dạy `WithoutCancel`; bài 4 dạy lại cặp (kiểu, giá trị) của bài 3. Vài bài vượt mức chữ mềm do nhận nội dung chuyển sang (bài 6: 6.400, bài 11: 6.104, bài 2 và 9 vượt dưới 100 từ). Hình cũ rộng vẫn cuộn ngang ở 360px như trước. PR #129 (bỏ nhãn "Short answer") thành thừa sau nhánh này; chờ Khang quyết đóng.

## 2026-12-11 — Software Architecture: 20 bài còn lại lên quiz 5 bộ / 25 câu có sơ đồ hệ thống

- **Đã làm (nhánh `feat/arch-quiz-5-sets-rollout`, plan `docs/superpowers/plans/2026-12-04-arch-quiz-5-sets-and-figures.md` bước 4–5):** 20 bài Architecture (trừ bài thử `arch-service-based`) có thêm bộ 5 (hàng 5 của `MATRIX_V2[25]`). Mỗi bộ mở bằng một sơ đồ bối cảnh `Saq<NN>Ctx*` trong `context.media`, mỗi quiz có khoảng 5 câu kèm hình riêng. Tên bộ rút về tên tình huống thuần. Bộ 5 của 20 bài dùng 20 lĩnh vực mới, không trùng nhau và không trùng bộ cũ của series (rượu vang nhập khẩu, công viên giải trí, đài phát thanh, ngân hàng thực phẩm, đường thu phí, hồ bơi, phòng leo núi, cảng container, tiệm bánh, hộp nguyên liệu nấu ăn, bãi đỗ xe, xổ số, cổng bất động sản, hành lý sân bay, rạp phim, chuyển tiền quốc tế, thu gom rác, giấy phép vườn quốc gia, cứu hộ núi, xưởng bia). `QUIZ_MATRIX` ghi `// 25 questions` cho cả 21 bài; `QUIZ_APPLIED` giữ version 2 (20 câu cũ giữ id, tiến độ người đọc còn nguyên). Mỗi bài có 1 agent viết và 1 agent soát đủ 25 câu cùng mọi hình (Sonnet). Agent soát viết lại bộ 5 của bài 19 và 21 (lặp ví dụ của series) và một số câu của 02, 08, 09, 10, 14, 16, 18 vì sát ví dụ của bài. Đã sửa các hình lộ đáp án (tô đỏ phần lỗi, nhãn "Core firewall"). Build + 657 test sạch. Đã quét tự động chữ tràn khung SVG trên 20 trang quiz (EN và VI) và sửa 1 chỗ.
- **Xuất bản (Khang bảo "cho toàn bộ các bài của series này publish"):** bài 13–15 (`arch-space-based-load-spikes`, `arch-soa-and-microservices`, `arch-choosing-a-style-and-patterns`) đổi `draft: true` → `false`, nên cả 21 bài đều lên site. Khi bật xuất bản, build mới bắt được một nhãn VI quá dài ở `Saq15CtxBaggage` (build bỏ qua bài nháp nên trước đó chưa từng render). Quét SVG lần đầu chỉ đo bộ đang mở; quét lại với mọi bộ được hiện ra (khoảng 2.660 nhãn, EN và VI, 21 trang) thì thấy thêm 13 chỗ chữ tràn hoặc đè viền, gồm 4 hình cũ đã lên site trước đó. Tất cả đã sửa, quét lại còn 0.
- **Ai quyết:** Khang yêu cầu làm xong series rồi mở local để kiểm tra, sau đó bảo push, merge và xuất bản cả series. AI chọn lĩnh vực bộ 5 và sửa các phát hiện của agent soát.
- **Chưa chốt:** Khang xem trên local trước khi merge. Vài câu cũ ở bộ 1–4 vẫn sát ví dụ của bài (bài 14: s01q2, bộ 2, s03q2), và hình cũ `Saq14SidecarDb` có nét đỏ ở chỗ lỗi; để đợt sau. Chưa chụp 360px cho từng hình mới. Hình nhiều hàng của bài 12 cuộn ngang ở 360px (`min-width:440`).

## 2026-12-10 — Series DDIA: rút gọn 14 bài cho phỏng vấn, quiz thêm câu phỏng vấn

- **Đã làm (spec `docs/superpowers/specs/2026-12-10-ddia-series-condensed-design.md`, plan `docs/superpowers/plans/2026-12-10-ddia-series-condensed.md`; PR #128 (spec + test + bài thử 06), #130–#137 (đợt 1), #138–#142 (đợt 2)):** giữ 14 bài và URL, cắt chữ còn khoảng 60% (bài 01, 13, 14 còn khoảng 50%); cả series từ khoảng 150k xuống khoảng 89k chữ (EN+VI, đo bằng `scripts/go/prose-words.ts`). Cuối mỗi bài thay Key takeaways / Review questions bằng `Cần nhớ`, `Tự ôn`, `Câu hỏi phỏng vấn` (5 `<InterviewQ>`). Quiz giữ 40 câu: bỏ 2 bộ yếu nhất, bộ 07–08 là câu phỏng vấn hỏi thẳng; các bộ tình huống kể lại case của bài hoặc ví dụ của sách DDIA được viết lại. Test: `v1Targets()` + `QUIZ_DDIA_INTERVIEW` (25 interview / 15 ai, mức 7/11/10/7/5, 4 câu multi ở bộ bất kỳ); `QUIZ_APPLIED` = 3 cho cả 14 bài (tiến độ cũ của người đọc bắt đầu lại). Bỏ nhãn "Short answer / Trả lời ngắn" khỏi 12 bài Go (PR #129).
- **Ai quyết:** Khang chọn hướng A (giữ 14 bài, cắt gọn), giữ quiz 40 câu có tình huống + thêm câu phỏng vấn, tình huống không lấy từ sách, bỏ nhãn "Câu trả lời ngắn", duyệt bài thử Replication. AI chọn mức cắt (~38% / ~50%), phân bổ mức câu mới, bộ nào bị bỏ, và chấp nhận vài chỗ sát bài nhưng khác tình huống (ghi trong PR).
- **Chưa chốt / chưa làm:** chưa kiểm dark mode, 360px, console trên trình duyệt cho 14 bài. Các PR con xếp chồng trên #128 và đều sửa `domains.ts` cùng chỗ, sẽ có xung đột nhỏ khi merge lần lượt. Bài 08 set-03 vẫn dùng txid 50 giống hình MVCC trong bài (hình quiz cố định). `BatchLaptopVsCluster` vẫn ghi "235 lần" (tỉ lệ thông lượng), chữ trong bài đã nói rõ ~130 lần thời gian.

## 2026-12-09 — Series Go: gộp 20 bài thành 13 bài hướng tới phỏng vấn

- **Đã làm (PR #113 đến #126, nhánh dọn dẹp `chore/go-interview-cleanup`; spec `docs/superpowers/specs/2026-12-09-go-series-interview-condensed-design.md`, plan `docs/superpowers/plans/2026-12-09-go-series-interview-condensed.md`):** gộp 20 bài Go thành 13 bài theo thứ tự một buổi phỏng vấn; mỗi bài viết lại thành các mục "một câu hỏi phỏng vấn" (trả lời ngắn, code nhỏ, cái bẫy), kết thúc bằng `Remember this` và `Asked in interviews`. Chữ trong bài (EN+VI, không tính code) từ khoảng 135.000 xuống còn khoảng 60.000 từ; bài dài nhất là bài 8 (5.921 từ). Quiz mỗi bài thành 25 câu ở `track: interview` (không còn câu `ai`), thêm domain quiz `'interview'` vào validator, test và `scripts/quiz/mix.ts`. Thêm `scripts/go/prose-words.ts` (đếm chữ) và `scripts/go/quiz-overlap.ts` (bắt câu quiz chép code của bài). Nhánh dọn dẹp: xóa 10 bài cũ và quiz của chúng, thêm 10 redirect trong `astro.config.mjs`, viết lại mục `golang` trong `src/data/series.ts` (13 bài, 5 chặng, 5 lộ trình), bật `draft: false` cho 3 bài mới (`go-runtime-scheduler-memory-gc`, `go-benchmarking-and-profiling`, `go-optimization-when-and-how`), sửa domain quiz của bài 13 (merge xung đột để sót `'code'`), bổ sung vào bài 3 mục "so sánh interface" (panic `comparing uncomparable type`).
- **Ai quyết:** Khang chọn hướng "mọi thứ hướng tới phỏng vấn", chọn phương án B (gộp còn 13 bài), duyệt bảng 13 bài, bài mẫu số 5, và cho AI merge các PR. AI đề xuất độ dài 4.000–5.000 từ chữ mỗi bài, domain `'interview'`, quy tắc câu tình huống không được giống ví dụ trong bài (câu kiến thức bắt buộc thì được hỏi thẳng) và việc không dùng agent review (Khang tự review).
- **Chưa chốt / chưa làm:** chưa ai kiểm dark mode, 360px, console của 13 bài (không agent nào có trình duyệt). Bài 8 dài 5.921 từ, có thể tách đôi ở ranh giới allocator/GC nếu Khang muốn. Các component `Gq*` của quiz cũ không còn dùng nhưng vẫn còn trong `src/components/quiz/figures/`; thư mục ảnh `src/assets/blog/<slug cũ>/` được giữ vì bài mới còn import. Functional options, `init()` và getter/setter của bài cũ đã bị bỏ, không có bài nào mang chúng. Series page và RSS/sitemap chưa xem bằng mắt.

## 2026-12-07 — Thêm dự án graph-semantic-image-editing vào Projects

- **Đã làm (nhánh `feat/project-graph-xai-retrieval`):** thêm mục đầu danh sách Personal projects (EN + VI) cho đồ án truy vấn ảnh bằng đồ thị có giải thích, kèm ảnh `public/assets/projects/graph-xai-retrieval.webp`. Số liệu lấy từ `results/tables/` của repo đồ án; nói rõ ablation (đồ thị xáo gần bằng đồ thị thật). Build + `node --test` sạch (694 pass).
- **Ai quyết:** Khang yêu cầu thêm dự án; AI chọn nội dung và cách nêu số liệu.
- **Chưa chốt:** Khang xem lại ảnh demo và câu chữ trước khi push/PR; chưa merge.

## 2026-12-04 — Quiz chuẩn 5 bộ / 25 câu có sơ đồ hệ thống (nền + bài thử)

- **Đã làm (nhánh `feat/arch-quiz-5-sets`, plan `docs/superpowers/plans/2026-12-04-arch-quiz-5-sets-and-figures.md`):** thêm `MATRIX_V2[25]` (test và `scripts/quiz/mix.ts` nhận 20/25/40 câu), đổi spec, `AGENTS.md`, skill `book-to-post` sang chuẩn 5 bộ, mỗi bộ mở bằng sơ đồ hệ thống của tình huống và khoảng 5 câu có hình riêng. Trang quiz bỏ đoạn giới thiệu đầu trang; tên tình huống của 45 bộ Architecture bỏ phần phụ sau dấu hai chấm. Bài thử `arch-service-based` (bài 11) có bộ 5 (bảo tàng), 5 sơ đồ bối cảnh và 5 hình câu hỏi, dùng bộ dựng chung `Saq11Frame/Node/Edge`.
- **Ai quyết:** Khang: 5 bộ là chuẩn cho mọi series, hình nghĩa là hình trong quiz, bộ "1 sơ đồ mỗi bộ + ~5 hình câu hỏi", duyệt kiểu hình bài thử, merge. AI: ma trận 25 câu, bộ dựng hình.
- **Chưa chốt:** 20 bài Architecture còn lại vẫn 4 bộ (làm đợt sau, một nhánh mới, theo plan); chữ "error" đỏ trong `Saq11PurchaseLog` có thể gợi ý đáp án.

## 2026-12-04 — Software Architecture bài 19–21 theo khuôn mới (quiz 4 bộ + khối cuối bài)

- **Đã làm (nhánh `feat/arch-posts-19-21`):** bài 19 `teams-negotiation-leadership` có quiz lần đầu (4 bộ: cổng dịch vụ công, SaaS hóa đơn, khám từ xa, startup logistics). Bài 20 `intersections-and-laws` bỏ 8 bộ cũ (đều kể lại kata, GitHub 2018), viết 4 bộ mới (drone giao hàng, ảnh vệ tinh, xe điện chia sẻ, thẻ thành viên siêu thị) với hình `Saq20LawsTraffic`, `Saq20LawsWeights`. Bài 21 `summary` viết 4 bộ mới (điều phối cứu hỏa, ký túc xá, phòng vé nhà hát, bến du thuyền) với hình `Saq21QuantaDb`, `Saq21SharedBerths`. Xóa các hình `Saq19*`, `Saq20*` không còn dùng. Cuối cả ba bài có `Cần nhớ / Tự ôn / Câu hỏi phỏng vấn`. Bài 19 thêm một câu vào mục "Developers and peer architects": làm cả hai chỉ dành cho lựa chọn khó quay lại. Mỗi bài một commit.
- **Kiểm tra:** soát toàn bộ 20 câu + khối cuối bài từng bài. Đã sửa: câu kể lại ví dụ của bài (pluralistic ignorance, chuyện error budget của Google, Silicon Sandwiches mua chuỗi), số sai (hàng đợi 6.000 vé cho nhà hát 900 ghế, "1%" thay vì "một phần mười"), gợi ý phỏng vấn trả lời sẵn câu quiz, chữ trong `Saq21SharedBerths` đè mũi tên bản VI. `node --test` 613/613, build 218 trang, ảnh chụp 4 hình mới (EN + VI) đã xem.
- **Ai quyết:** Khang yêu cầu đưa bài đã viết sang khuôn mới. AI chọn bối cảnh, verdict từng câu, thêm câu giới hạn ở bài 19.
- **Chưa chốt:** bài 13–15 vẫn là nháp (chưa kiểm ảnh bìa). Khang yêu cầu đăng bài 16–21 ("giờ cho nó hiện lên").

## 2026-12-04 — Software Architecture bài 16–18 sang khuôn mới (quiz 4 bộ + khối cuối bài)

- **Đã làm (nhánh `feat/arch-posts-16-18`, PR #103):** bài 16 `decisions-and-adrs`, 17 `risk-matrix-and-risk-storming`, 18 `diagramming-c4` bỏ 8 bộ cũ (phần lớn kể lại case của bài), viết 4 bộ / 20 câu tình huống mới, mỗi bộ một bối cảnh khác. Cuối bài có `Cần nhớ / Tự ôn / Câu hỏi phỏng vấn`. Bài 16 và 17 không còn hình trong quiz (xóa toàn bộ `Saq16*`, `Saq17*`). Bài 18 vẽ mới `Saq18Mixed`, `Saq18Tints`, giữ `Saq18Frame`. Ba slug vào `QUIZ_APPLIED`, chú thích `QUIZ_MATRIX` thành 20 câu. Mỗi bài một commit.
- **Kiểm tra:** mỗi bài một agent viết và một agent soát toàn bộ 20 câu cùng khối cuối bài. Lỗi đã sửa: 4 bộ của bài 17 có `context.text` chỉ là chữ "en"/"vi"; bảng chấm điểm câu cần mà đề không cho; vài câu là ví dụ của bài đổi tên (bài 16 s01q4, s04q1; bài 17 s01q5; bài 18 s03q1, s04q4); alt của `Saq18Tints` lộ đáp án; một câu dựa vào quy tắc bài chưa dạy (thêm một ý vào Quy tắc ngón tay cái của bài 17). `node --test` 647/647, build 218 trang, ảnh chụp hai hình mới của bài 18 đã xem.
- **Ai quyết:** Khang yêu cầu đưa các bài đã viết sang khuôn mới. AI chọn bối cảnh, verdict từng câu, giữ vài câu Minor sát ý bài nhưng khác bối cảnh.
- **Chưa chốt:** không còn; đã đăng cùng bài 19–21.

## 2026-12-04 — Khuôn cuối bài + quiz vận dụng thành quy ước chung cho mọi series

- **Đã làm (nhánh `chore/review-block-template`):** viết spec khuôn `docs/superpowers/specs/2026-12-04-review-block-and-applied-quiz-template.md` (khối `Cần nhớ / Tự ôn / Câu hỏi phỏng vấn`, quiz 4 bộ 20 câu tình huống ngoài bài, các bước kiểm tra, cách làm lại cả một series). `AGENTS.md` thêm quy ước này, bỏ quy tắc "bài lớn 40 câu". Skill `book-to-post` (SKILL.md, style-guide.md) và `_TEMPLATE.md.txt` đổi sang ba mục mới thay cho "Key takeaways" + "Review questions".
- **Ai quyết:** Khang chốt áp dụng khuôn của Software Architecture (PR #108) cho mọi bài mới và các series khác. AI soạn spec, chọn chỗ sửa.
- **Chưa chốt:** DDIA, UI/UX, Go, Backend, AI trading, cổ phiếu chưa làm lại; mỗi series một nhánh, theo § 4 của spec. Bài 19–21 của Software Architecture (đang viết ở checkout chính) cần theo khuôn trước khi đăng.

## 2026-12-04 — Software Architecture: quiz còn 4 bộ tình huống thật, cuối bài có khối ôn tập (bài 01–15)

- **Đã làm (nhánh `feat/arch-quiz-applied`, worktree `../portfolio-arch-quiz`, spec `docs/superpowers/specs/2026-12-04-arch-quiz-applied-design.md`, audit `…-audit.md`, plan `docs/superpowers/plans/2026-12-04-arch-quiz-applied.md`):**
  - Audit 120 bộ của 15 bài: 19 sạch, 48 có câu kể lại bài, 53 dựng trên case của series (3 kata, Pokémon GO, Shopify, Uber, Segment...). Từ bài 12, phần bối cảnh chỉ ghi "Four small situations", còn case nằm trong từng đề, nên phải đọc từng đề mới thấy.
  - Bản thử bài 02 (`thinking-like-an-architect`): viết lại 7 bộ, Khang duyệt. Sau đó Khang đổi hướng: mỗi quiz chỉ còn 4 bộ (20 câu, `MATRIX_V2[20]`), còn phần nhớ bài chuyển vào cuối bài viết.
  - Cả 15 bài: chọn 4 bộ (ưu tiên bộ sạch, viết mới chỗ còn thiếu), đánh số lại `set-01…04`, chỉnh cho `check:quiz-mix` đạt mục tiêu, xóa hình không còn dùng. Mỗi bài dùng 4 bối cảnh khác nhau. Đợt 2 chia sẵn bối cảnh cho từng bài để các agent chạy song song không chọn trùng (thú y, thuê xe, linter CI, nha khoa, robot kho, sàn tiền mã hóa, tòa soạn, hợp tác xã nông nghiệp...). Không bộ nào dùng nguồn ngoài (kind B), trừ bộ Etsy của bài 02.
  - Cuối mỗi bài, thay "Key takeaways" + "Review questions" bằng ba mục EN/VI: `Remember this / Cần nhớ` (bảng thuật ngữ + quy tắc ngón tay cái), `Check yourself / Tự ôn` (câu ôn cũ, mỗi câu có link về mục), `Asked in interviews / Câu hỏi phỏng vấn` (5 câu, gợi ý 3 ý trong component mới `InterviewQ.astro`, là `<details>`, không cần JS).
  - 15 slug vào `QUIZ_APPLIED` (v2), chú thích `QUIZ_MATRIX` đổi thành 20 câu. Mỗi bài một commit.
- **Kiểm tra:** mỗi bài một agent Sonnet viết, một agent Sonnet soát toàn bộ 20 câu cùng khối cuối bài rồi sửa. Lỗi hay gặp nhất là "ví dụ của chính bài đổi tên" (gần như bài nào cũng có 1–4 câu, đã viết lại). Bài 14 có 4 câu lệch đáp án: `answer` trỏ một phương án, còn `whyRight`/`whyWrong` giải thích phương án khác, nhiều khả năng do đảo thứ tự phương án. Test hiện tại không bắt được lỗi này, chỉ đọc mới thấy. Bài 06 vì vậy được soát lại toàn bộ. Các lỗi khác đã sửa: số trùng với demo của bài (3.000 / 10 s), mốc thời gian không thể xảy ra, gợi ý phỏng vấn sai (left-pad "ghim phiên bản", thứ tự hoàn tác của saga, kể lại Uber), lý do Segment gộp service ghi sai. `node --test` 567/567, build 218 trang, xem ảnh chụp 6 hình đã vẽ lại hoặc đổi nhãn (sáng EN, tối VI) và khối cuối bài ở 1280 và 360px.
- **Ai quyết:** Khang: phạm vi (Architecture trước), "sách nói gì" tính là hỏi nhớ, chạy bản thử, 4 bộ mỗi quiz, khối ôn tập + phỏng vấn có gợi ý, câu phỏng vấn phổ biến không cần nguồn, thêm phần tóm tắt cần nhớ. AI: verdict từng bộ, giới hạn kind B, danh sách bối cảnh không trùng, giữ tiêu đề "Quy tắc ngón tay cái" thống nhất (hai agent soát đã đổi sang "Quy tắc kinh nghiệm", AI đổi lại), giữ một số câu Minor sát ý bài nhưng khác bối cảnh.
- **Chưa chốt:** bài 16–21 sẽ dùng cùng khuôn khi viết. Các series khác (DDIA, UI/UX, Go, Backend, AI trading, cổ phiếu) chưa đổi sang 4 bộ + khối ôn tập. Vài câu Minor sát ý bài còn để lại (ghi trong báo cáo từng bài). Bài 15 không còn hình nào trong quiz. Một số bài có 5–6/18 câu mà đáp án đúng dài nhất ở một ngôn ngữ (trong giới hạn một phần ba). Tiêu đề "Quy tắc ngón tay cái" có thể đổi thành "Quy tắc kinh nghiệm" cho cả series nếu Khang muốn.

## 2026-12-03 — Quiz DDIA: viết lại nốt 24 bộ kể lại case của bài (11 bài)

- **Đã làm (nhánh `feat/ddia-quiz-applied-rollout`, worktree `../portfolio-ddia-rollout`, spec và plan như bản thử):**
  - Viết lại 24 bộ ở 11 bài còn lại (`reliable` 04, `data-models` 06, `storage` 03 08, `sharding` 01 06 07, `transactions` 01 06, `trouble` 02 04 06 08, `consistency` 08, `batch` 01 08, `stream` 02, `unbundling` 02 05 06 07, `ethics` 02 04 07). Mọi câu giữ nguyên slot (`id/level/track/type/difficulty`, số đáp án). Tất cả đều là tình huống tự đặt (kind A), không bộ nào dùng sự cố thật. 24 hình `Dq<NN>*` mới, 24 hình cũ đã xóa.
  - Một vài tình huống mới: watchlist của app chứng khoán (chép lúc ghi là sai), sổ đăng ký package bắt đầu từ mỗi loại liên kết một bảng, hai lệnh sort làm đầy ổ scratch, sàn xe cũ ghi giá ước tính mỗi đêm, nền tảng lương thiết kế trên ZooKeeper, job hết hạn nhả ghế mà không đổi `modified_at`, uuid4() sinh lại khi replay.
  - Đăng ký 11 bài vào `QUIZ_APPLIED` (v2): cả 12 bài DDIA đã viết lại giờ lưu tiến độ dưới `<slug>--v2`; `encoding` và `replication` giữ khóa cũ.
  - Guard `mentionsPost` không còn chặn "bài đăng" (bài đăng mạng xã hội, dùng nhiều trong DDIA); chỉ chặn "bài đăng này".
  - Sửa 3 lỗi nhỏ còn mở của bản thử `trade-offs` (đáp án dài nhất ở s03q5, "mỗi đêm" lặp ở s04q4, đáp án e dài ở s06q4).
- **Kiểm tra:** mỗi bài một agent Opus soát sự thật, 1 đến 3 vòng. Vòng đầu, 10/11 bài dính lỗi Critical "case của bài đổi tên" (TAO, Shopify, Twitter timeline, Blackbird, Starbucks, COMPAS, Venice, ví dụ LWW và lease-rồi-pause của bài `trouble`...), tất cả đã viết lại. Cách sửa hiệu quả nhất là chọn tình huống mà cách sửa của bài lại thành phương án sai. Một agent xem 72 ảnh chụp của cả 24 hình (sáng EN, sáng VI, tối VI), bắt được lỗi ở 9 hình, đã sửa hết. Lỗi chính là đặt icon: `DiagramIcon` nhận (x, y) là tâm, nên icon đặt ở góc hộp bị lệch ra viền và đĩa nền tối bị cắt. Đã xem cả 11 bài ở 360px (iframe), không hình nào bị cắt. `node --test` 567 pass, build 221 trang, `slots.ts` / `mp.ts` / `validate.ts` sạch trên 12 bài.
- **Ai quyết:** user chốt phương án A và duyệt plan từ phiên trước, phiên này bảo làm tiếp. AI quyết: dùng worktree mới (thư mục `../portfolio-ddia-quiz` cũ chỉ còn rác bị ignore), không dùng kind B, nới guard cho "bài đăng", tự sửa các lỗi Minor vòng cuối thay vì gọi thêm vòng soát, giữ kiểu bọc số trong backtick ở bài `consistency` vì các bộ cũ của bài cũng vậy.
- **Chưa chốt:** chữ trong hình quiz vẫn nhỏ ở 360px (lỗi chung từ trước). Ghi chú review AI trong đề s08q1 bài `storage` là một chuỗi code không song ngữ nên vẫn là tiếng Anh ở bản VI. `ethics` set-04 (tài xế bị gắn cờ nhầm) và `unbundling` set-02 (nhà hàng bị phạt nhầm) cùng mảng giao đồ ăn nhưng khác chuyện. Thư mục `../portfolio-ddia-quiz` cũ có thể xóa.

## 2026-12-03 — Quiz vận dụng cho 8 bài UI/UX còn lại

- **Đã làm (nhánh `feat/uiux-quiz-applied-rollout`, plan `docs/superpowers/plans/2026-12-03-uiux-quiz-applied-rollout.md`):**
  - Guard `mentionsPost` bớt chặn nhầm: "the post title", "a blog post card", "thẻ bài viết", "theo bài báo", "bài nói chuyện" giờ qua được; "the post says", "bài viết này", "bài này", "theo bài" vẫn bị chặn. `validateSet` có thêm tham số `allowAiMention`, chỉ bật cho `design-before-you-prompt` (danh sách `QUIZ_AI_MENTION_OK`). Vẫn còn bắt nhầm "this post card", "bài đăng", "thẻ bài này"; brief dặn người viết né.
  - Viết lại quiz của `design-before-you-prompt`, `visual-hierarchy-rank-before-you-style`, `typography-is-a-scale-not-a-slider`, `color-is-a-palette-not-a-picker`, `depth-is-light-not-drop-shadow`, `images-need-containers-not-hope`, `finishing-touches-that-make-ui-feel-real`, `leveling-up-your-design-eye` (220 câu). Cả 9 bài series giờ nằm trong `QUIZ_APPLIED`, tiến độ lưu dưới `<slug>--v2`.
  - Nguồn của các bộ kind B: Tailwind font-size (bài 01, 04), Carbon type sets và typography (02, 04), Primer Button (02), Radix Colors (05), Atlassian elevation và Carbon color tokens (06), Material Symbols và Carbon 2x grid (07), Primer Blankslate (08), Carbon Button usage (09).
  - 8 agent viết song song, mỗi bài một agent soát sự thật. Agent soát bắt được nhiều chỗ dùng lại ví dụ của chính bài viết dù đã đổi số (huy hiệu amber, nút danger chỉ trong dialog, toggle trong form demo, bảng gộp cột, lab copywork). Các bộ đó được viết lại, rồi soát thêm một vòng. Review cuối cả nhánh bắt 6 lỗi Important (đáp án mâu thuẫn với tình huống, phương án đúng dài hơn hẳn, đề còn chép code mẫu của bài), đã sửa ở `9ea3fd9`.
  - Script tính số nằm ở `scripts/quiz/verify/<slug>.js` cho các bài có số liệu tính ra (01, 02, 04, 05, 07).
- **Kiểm tra:** `node --test` 567/567, build 218 trang, trang quiz của cả 8 bài có `data-progress="<slug>--v2"`, không còn hình `Uxq*` mồ côi. Đã xem ảnh chụp từng bộ có hình (sáng/tối, EN/VI).
- **Ai quyết:** user chốt hướng và duyệt plan. AI quyết: tác giả không chạy build song song (8 build cùng lúc đè `dist/`), dùng dev server cổng 4392 (cổng 4391 thuộc worktree `portfolio-ddia-quiz`), soát lại riêng những bộ viết lại sau review, để nguyên nhãn reread "steering AI" ở bài 09 (lấy từ tên mục của bài).
- **Chưa chốt:** câu s02q2 bài 04 giờ cho ra 540px nên phương án c của s02q4 suy ra được; s02q5 bài 01 có phương án c hơi yếu. Chưa xem ở 360px (chữ hình quiz nhỏ là lỗi chung từ trước). Bài 04 không còn câu nào trỏ về mục AI-và-thang-cỡ của bài. Bộ 06 bài 02 (nút Primer) và bộ 04 bài 09 (nút Carbon) hỏi gần cùng một quy tắc. Bài 05 có 9/36 câu mà phương án đúng là dài nhất, vừa chạm mức một phần tư.

## 2026-12-03 — Quiz DDIA: viết lại các bộ kể lại case của chính bài (bản thử `trade-offs`)

- **Đã làm (nhánh `feat/ddia-quiz-applied`, spec `docs/superpowers/specs/2026-12-03-ddia-quiz-applied-design.md`, plan `docs/superpowers/plans/2026-12-03-ddia-quiz-applied.md`):** quét 14 quiz DDIA (560 câu): phần lớn đã là câu vận dụng, nhưng 30/112 bộ lấy chính case trong bài làm tình huống (Flexcoin, 37signals, GitHub 2018, Notion...), đọc bài là biết đáp án. Đợt này: (1) sửa 5 chỗ đề/tình huống trỏ về bài ở `consistency`, `stream`, `data-models` (thêm "bài đăng" thay "bài viết" cho bài đăng mạng xã hội); (2) bản thử: viết lại bộ 03–08 của `trade-offs-in-data-systems-architecture` thành tình huống tự đặt (slot bỏ quên, export treo trên replica, mùa thi, 26 service, công tơ serverless, app chạy bộ và GDPR), 6 hình `Dq01*` mới, xóa 6 hình cũ; (3) đăng ký `trade-offs` trong `QUIZ_APPLIED` (khóa tiến độ `:v2`, test chặn "the post / trong bài"). Commit hạ tầng `QUIZ_APPLIED` / `mentionsPost` / `quizStorageKey` được cherry-pick từ `feat/uiux-quiz-applied`.
- **Ai quyết:** user chọn phương án A (chỉ viết lại các bộ dính case, không viết lại cả 560 câu), đọc bản thử và cho merge ("tạm được"). AI quyết danh sách 30 bộ, giữ nguyên slot từng câu, tối đa nửa số bộ là sự cố thật ngoài series, làm ở worktree riêng vì phiên khác đang dùng thư mục chính.
- **Kiểm tra:** review độc lập 2 vòng (lần đầu bắt bộ 03 vẫn là chuyện Hex đổi tên, bộ 05 có tải "đều" mà chỉ chạy 6/24 giờ, đáp án đúng dài nhất ở 16/25 câu EN; giờ 8/26), mọi `verifiedBy` chạy lại khớp, khẳng định PostgreSQL đối chiếu tài liệu; `node --test` 215 pass, build 193 trang; chụp hình 6 bộ sáng/tối, EN/VI.
- **Chưa chốt / phiên sau:** 11 bài còn lại (24 bộ) chưa làm, xem mục "Next session" cuối spec. 3 lỗi nhỏ của bản thử còn mở (s03q5 đáp án dài nhất, s04q4 phương án b VI lặp "mỗi đêm", s06q4 đáp án e dài hơn). Chưa xem 360px. Nhánh đã rebase lên `main` sau PR #104 (bản thử UI/UX), bỏ commit hạ tầng cherry-pick vì `main` đã có; `QUIZ_APPLIED` giữ cả `spacing-is-a-system` lẫn `trade-offs`.
## 2026-12-03 — Quiz UI/UX chuyển từ nhớ bài sang vận dụng: làm thử bài spacing

- **Vấn đề (user nêu):** câu hỏi ôn tập series UI/UX bám bài quá sát, toàn hỏi lại số, chuyện và ví dụ trong bài (lá phiếu Palm Beach, stylesheet của blog, "Mai" chọn màu, "bài ưa cách nào"). User muốn bài chỉ là lý thuyết, còn câu hỏi bắt người học áp dụng vào tình huống thật.
- **Đã chốt (spec `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md`):** chỉ 5 câu `remember` (3 với bài 20 câu) được hỏi thẳng nguyên lý, và không hỏi chuyện trong bài. Mọi bộ mở bằng tình huống ngoài bài, trộn hai loại: việc của chính người đọc (số tự đặt, nêu giả định trong câu) và sản phẩm hoặc design system có thật (số liệu lấy từ trang đã mở, URL ghi ở `ref`, hình vẽ lại). Bài 40 câu: 6 + 2 bộ; bài 20 câu: 3 + 1 bộ. Riêng `design-before-you-prompt` được nhắc AI trong tình huống và đề (user chọn phương án A), câu hỏi vẫn chấm quyết định thiết kế.
- **Đã làm (nhánh `feat/uiux-quiz-applied`, plan `docs/superpowers/plans/2026-12-03-uiux-quiz-applied-pilot.md`):**
  - `QUIZ_APPLIED` trong `domains.ts` (slug → phiên bản). Test `mentionsPost` chặn "the post / trong bài / bài khuyên…" ở đề và tình huống, EN lẫn VI ("bài toán / bài tập" không bị chặn). Tiến độ của bài viết lại lưu và đồng bộ dưới id `<slug>--v2` (`quizProgressId`: localStorage, server đồng bộ, số câu trên trang series) để người đọc cũ không thấy đáp án cũ chấm trên câu mới.
  - Viết lại 40 câu của `spacing-is-a-system`: checkout chật, form của đồng đội, menu hành động bấm nhầm, thẻ giá viết bằng `em`, thẻ cài đặt trải 1440px, bảng hóa đơn chia cột theo %, token spacing của Atlassian, window size class của Android. 6 hình `Uxq03*` mới, xóa 5 hình cũ. Script tính số nằm ở `scripts/quiz/verify/spacing-is-a-system.js`.
  - Một agent soát sự thật bắt 12 lỗi, đều đã sửa. Bộ 06 bản đầu lặp lại ví dụ sidebar của bài nên viết lại; số câu có đáp án đúng là phương án dài nhất giảm từ 26 xuống 10/40.
- **Ai quyết:** user chốt hướng, chọn trộn hai loại tình huống, chọn làm thử một bài trước và duyệt bài thử ("OK tốt"). AI quyết: câu lý thuyết chỉ ở ô `remember`, thêm test chặn cụm từ, đổi khóa lưu tiến độ, đưa script tính số vào repo.
- **Kiểm tra:** `node --test` 215 pass, build 193 trang, `check:quiz-mix` on target; hình xem ở chế độ sáng/tối, EN/VI.
- **Đã merge:** PR #104. Lúc merge, main đã có đồng bộ tiến độ lên server (lưu theo slug) nên AI thêm `quizProgressId`: bài viết lại dùng id `<slug>--v2` cho localStorage, server và số câu ở trang series.
- **Chưa làm:** 8 bài UI/UX còn lại. Plan đã viết và user đồng ý, chưa chạy: `docs/superpowers/plans/2026-12-03-uiux-quiz-applied-rollout.md`, nhánh `feat/uiux-quiz-applied-rollout` (sửa guard để không chặn nhầm "the post title" / "thẻ bài viết", ngoại lệ AI cho `design-before-you-prompt`, 8 agent viết + 8 agent soát). Chưa xem 360px (chữ hình quiz nhỏ là lỗi chung từ trước).
## 2026-12-02 — Series Software Architecture: bài 16–18 (bản nháp)

- **Đã làm:** nhánh `feat/arch-posts-16-18` (cắt từ `main`, chưa có bài 13–15 vì PR #102 chưa merge). Proposal duyệt trong `docs/superpowers/specs/2026-12-02-arch-post-{16,17,18}-proposal.md`. Viết 3 bài `arch-decisions-and-adrs` (case Backstage ADR013 → ADR014, ngày lấy từ git history), `arch-risk-matrix-and-risk-storming` (case postmortem Cloudflare 11/2023, viết theo hướng "ma trận sẽ chấm thế nào", không nói Cloudflare bỏ qua đánh giá rủi ro), `arch-diagramming-c4` (case sơ đồ C4 của Hackney, gọi là "đóng băng" chứ không nói "lỗi thời", không chụp trang vì repo không có license). Mỗi bài 3 demo, 7 SVG, 3 ảnh thật, test model và quiz 40 câu (`human`, v2, 8 câu hình). Mỗi agent tự quét Playwright trên dev server; đáp án đúng dài nhất 0–6/36 câu, chữ cái a–d chia đều.
  - Kiểm: `node --test` 587/587, `npm run build` 218 trang (bài nháp bị bỏ qua; 6 trang bài + quiz trả 200 trên dev server).
- **Ai quyết:** user duyệt 3 case theo khuyến nghị (bài 18 quiz 40 câu). AI giữ cả 3 bài ở `draft: true`.
- **Chưa chốt:** chưa ai nhìn 9 ảnh (bìa bài 16, 17 đã cắt giữa về 16:10); tiếng Việt chưa chạy humanizer; mỗi bài khoảng 2.850–3.000 từ tiếng Anh (trên mức 2.500); bài 17 link bài 16 và 18 nên phải xuất bản cùng nhau; khi PR #102 merge phải rebase nhánh này (xung đột ở `src/data/quiz/domains.ts`); bài 18 chỉ quét trang bài ở chế độ sáng. Bài 19–21 chưa viết.

## 2026-12-02 — Series Software Architecture: bài 13–15 (bản nháp)

- **Đã làm:** nhánh `feat/arch-posts-13-15`. Proposal duyệt trong `docs/superpowers/specs/2026-12-02-arch-post-{13,14,15}-proposal.md`. Viết 3 bài `arch-space-based-load-spikes` (case China Railway 12306 + Pokémon GO), `arch-soa-and-microservices` (case Uber DOMA), `arch-choosing-a-style-and-patterns` (case Basecamp "majestic monolith"), mỗi bài có demo, test model và quiz 40 câu (`human`, v2). 3 reviewer Sonnet quét Playwright (post và quiz, EN/VI, sáng/tối, 1280/360px) trên dev server có sẵn ở cổng 5173, đối chiếu số liệu với nguồn gốc rồi sửa. Sửa được: nhãn trục bị cắt ở demo bơm (bài 13), câu Pokémon GO lẫn Datastore với cluster container (bài 13), Uber "still young and still evolving" nói quá so với bài gốc (bài 14). Cân đáp án quiz: đáp án đúng là lựa chọn dài nhất ở 0–2/36 câu, chữ cái a–d chia đều.
  - Kiểm: `node --test` 566/566, `npm run build` 218 trang (bỏ qua bài `draft: true`, nên kiểm bài nháp bằng dev server).
- **Ai quyết:** user duyệt 3 case. AI giữ cả 3 bài ở `draft: true`.
- **Chưa chốt:** đổi `draft: false` cho bài 13–15; chưa ai nhìn ảnh bìa (bài 14 tỉ lệ 1,40 sẽ bị cắt theo chiều dọc; bài 15 EXIF ghi "DAMIANEVANS" trong khi bài ghi nguồn "Norfolks disused railways, CC BY-SA 4.0", cần đối chiếu trang Commons); các component hình quiz `Saq14*` chưa được review nội dung. Bài 16–21 chưa viết.

## 2026-12-02 — Viết lại CV và portfolio cho vai trò FinTech/Trading

- **Đã làm:** nhánh `content/portfolio-refresh`. CV (`cv/Khang-Nguyen-CV.tex`, PDF ở `cv/` và `public/assets/`) viết lại còn 1 trang: thêm GitHub và portfolio vào header, bỏ Facebook, Skills thành các dòng chữ thường (không bảng) theo hướng trading, Kafi còn 4 bullet theo chủ đề (có phần cùng phát triển với đồng nghiệp), JourneyHorizon 4 bullet, Projects chỉ giữ AI Grading. Portfolio (`content.json` + `content-vi.json`): hero bio/focus, subheading Experience, bullet Kafi và JourneyHorizon khớp CV, 7 nhóm Skills, Boldly đưa bullet pricing lên đầu, bỏ icon Facebook ở hero, CTA nói rõ đang tìm vị trí FinTech, bỏ link `#` của bằng thạc sĩ. Kèm theo: `ProjectCard.astro` hỗ trợ nhiều ảnh (`images`) và 2 ảnh dự án Grading, đã có sẵn trong working tree. Build 218 trang.
- **Ai quyết:** user duyệt CV, giữ "Delivered 10+" ở bullet đầu JourneyHorizon, yêu cầu mở PR và merge. Nội dung và số liệu Kafi lấy từ work-log và git log; phần "co-developed" do user xác nhận mình có làm.
- **Chưa chốt:** link bằng cử nhân và TOEIC (đang trỏ folder Google Drive, cần kiểm tra quyền chia sẻ), demo cho 3 dự án cá nhân cuối, chưa có số đo benchmark cho bullet hiệu năng Kafi, Vennu/Boldly vẫn bullet dài, chưa có case study Kafi ẩn danh.

## 2026-12-02 — Xuất bản bài 10–12 series Software Architecture

- **Đã làm:** `draft: true` → `false` cho `arch-pipeline-and-microkernel`, `arch-service-based`, `arch-event-driven-broker-mediator`. Series giờ 12/21 bài đã xuất bản, mỗi bài có quiz 40 câu. Chữ "Post 11" ở bài 9 và bài 6 đã thành link `/blog/arch-service-based/`. Build 218 trang, `node --test` 507/507.
- **Ai quyết:** user bảo xuất bản ("xuất bản luôn") dù chưa xem 3 ảnh bìa.
- **Chưa chốt:** như mục 10–12 bên dưới (ảnh bìa chưa ai nhìn bằng mắt, aria-label tiếng Anh). Bài 13–21 chưa viết.

## 2026-12-02 — Series Software Architecture: bài 10–12 (bản nháp)

- **Đã làm:** nhánh `feat/arch-posts-10-12`. Proposal duyệt trong `docs/superpowers/specs/2026-12-02-arch-post-{10,11,12}-proposal.md`. Viết 3 bài `arch-pipeline-and-microkernel` (case Unix pipes, Jenkins kiểm ngắn), `arch-service-based` (case Datadog "unwinding a shared database", vẽ lại Going Green như bài 6 đã hứa), `arch-event-driven-broker-mediator` (case Slack job queue), mỗi bài có 2–3 demo, test model và quiz 40 câu (`human`, v2, 8 câu hình). Reviewer quét bằng Playwright trên dev server, rồi sửa từng bài (16 tổ hợp mỗi bài sạch sau khi sửa). Lỗi đáng nhớ: mô tả bài 12 vượt 180 ký tự làm hỏng build; bài 10 thiếu `cover` nên test ảnh bìa hỏng (đã thêm ảnh đường ống khí gas, CC BY-SA 4.0); hình quiz bị cắt chữ; ví dụ mediator ở bài 12 tự mâu thuẫn với demo; Datadog bị nói quá ("kết thúc bằng database riêng", bài gốc nói không phải lúc nào cũng đúng); đáp án đúng vẫn thường là lựa chọn dài nhất ở bản VI (đã cân lại, đếm bằng script); ảnh bìa bài 11 là ảnh dọc nên đã cắt ngang 16:10; lời hứa của bài 2 và bài 10 về bài 12 đã được giao.
  - Kiểm: `node --test` 507/507, `npm run build` 212 trang (build bỏ qua bài `draft: true`, nên dùng dev server để kiểm bài nháp).
- **Ai quyết:** user duyệt 3 case và các điểm nhỏ theo khuyến nghị. AI giữ cả 3 bài ở `draft: true`.
- **Chưa chốt:** đổi `draft: false` cho bài 10–12 (khi xuất bản bài 11, đổi chữ "Post 11" ở bài 9 thành link `/blog/arch-service-based/`); chưa ai nhìn ảnh bìa (bài 10 đường ống khí gas chỉ hợp lỏng lẻo với chủ đề, bài 11 bản crop từ ảnh dọc, bài 12 nhạc trưởng chỉ dựa vào mô tả Commons) vì công cụ đọc ảnh bị chặn; ảnh trong bài 10 chỉ rộng 310px nên hiển thị tối đa khoảng 320px; trích dẫn McIlroy ở bài 10 đã gọn bớt phần lặp "when it becomes"; alt hình quiz và aria-label vẫn chỉ tiếng Anh ở nhiều chỗ; chữ quiz ở 360px khoảng 7px (mẫu chung cả series). Bài 13–21 chưa viết.

## 2026-12-02 — Xuất bản bài 7–9 series Software Architecture

- **Đã làm:** `draft: true` → `false` cho `arch-component-based-thinking`, `arch-monolith-or-distributed`, `arch-layered-and-modular-monolith` (PR #98). Series giờ 9/21 bài đã xuất bản, mỗi bài có quiz 40 câu. Build 212 trang (lần đầu build biên dịch cả 3 bài), `node --test` 447/447.
- **Ai quyết:** user bảo xuất bản sau khi xem bản dev.
- **Chưa chốt:** như mục 7–9 bên dưới (ảnh bìa chưa ai nhìn bằng mắt ngoài user, aria-label quiz chỉ tiếng Anh). Bài 10–21 chưa viết.

## 2026-12-02 — Series Software Architecture: bài 7–9 (bản nháp)

- **Đã làm:** nhánh `feat/arch-posts-7-9`. Proposal duyệt trong `docs/superpowers/specs/2026-12-02-arch-post-{7,8,9}-proposal.md`. Viết 3 bài `arch-component-based-thinking` (case GitLab ADR 002), `arch-monolith-or-distributed` (case Segment 2018), `arch-layered-and-modular-monolith` (case Shopify 2020), mỗi bài có 2 demo, test model và quiz 40 câu (`human`, v2, 8 câu hình). Reviewer kiểm bằng Playwright trên dev server (post và quiz, EN/VI, sáng/tối, 1280/360px: 16 tổ hợp mỗi bài sạch sau khi sửa), rồi sửa từng bài. Lỗi đáng nhớ: tên biến có dấu gạch ngang làm hỏng build (bài 7); alt của hình quiz in ra làm caption và lộ đáp án (bài 7, 8); đáp án đúng thường là lựa chọn dài nhất (53% bài 8, 65% bài 9, đã cân lại); hình tràn khỏi viewBox; link tới bài chưa có; bài 6 hứa "Post 7 goes deeper" nên đã sửa câu đó.
  - Kiểm: `node --test` 447/447, `npm run build` 206 trang (build bỏ qua bài `draft: true`, nên dùng dev server để kiểm bài nháp).
- **Ai quyết:** user duyệt 3 case và các điểm nhỏ theo khuyến nghị. AI giữ cả 3 bài ở `draft: true`, đổi tên file model bài 8 thành `swa-distributed-model.ts` để không đè `swa-demo-model.ts` của bài 1.
- **Chưa chốt:** đổi `draft: false` cho bài 7–9 (bài 9 link tới bài 7 và 8, nên phải xuất bản cùng nhau); chưa ai nhìn ảnh bìa (bài 7 mặt bằng Pratt House, bài 8 phà cáp, bài 9 lớp đá Grand Canyon) vì công cụ đọc ảnh bị chặn, chỉ kiểm bằng OCR và metadata; alt hình quiz và nhiều aria-label vẫn chỉ có tiếng Anh; anchor "reread" của quiz chỉ có id tiếng Anh; chữ quiz ở 360px khoảng 7px (mẫu chung cả series); mỗi bài chỉ có 2 ảnh thật (skill muốn 3–5). Bài 10–21 chưa viết.

## 2026-12-02 — Xuất bản bài 2–6 series Software Architecture

- **Đã làm:** nhánh `content/publish-arch-2-6`. `draft: true` → `false` cho 5 bài `arch-thinking-like-an-architect` … `arch-quantum-scope`. Series giờ 6/21 bài đã xuất bản, mỗi bài có quiz 40 câu. Build 206 trang, `node --test` 397/397.
- **Ai quyết:** user bảo xuất bản sau khi tự xem bản dev.
- **Chưa chốt:** như mục bên dưới (aria-label tiếng Anh, danh sách hình Families bài 4, s06q4). Bài 7–9 sẽ viết tiếp, theo proposal user duyệt.

## 2026-12-02 — Series Software Architecture: bài 2–6 (bản nháp) và sửa lỗi review

- **Đã làm:** nhánh `feat/arch-posts-2-4`. Thêm 5 bài `arch-thinking-like-an-architect`, `arch-modularity-cohesion-coupling-connascence`, `arch-characteristics-defining-and-finding`, `arch-fitness-functions-governance`, `arch-quantum-scope`, mỗi bài có demo, test model và quiz 40 câu (domain `human`, v2). Review bằng 5 reviewer (`docs/superpowers/specs/2026-12-01-arch-posts-2-6-review.md`; bài 4 review thêm sau), rồi sửa từng bài (mỗi bài một commit). Lỗi logic được viết test hỏng trước: ratchet làm rơi cycle đã đóng băng khi cycle lớn thêm (bài 5), đường "slowest bid" thấp hơn p99 (bài 5), kết luận sai khi chỉ có một lời gọi đang chờ (bài 6), nhãn chồng nhau và cờ "sai" oan ở demo (bài 3, 4).
  - Kiểm: `node --test` 397/397, `npm run build` 196 trang.
- **Ai quyết:** user chốt nội dung các bài và bảo push + merge; AI chọn giữ cả 5 bài ở `draft: true` (chưa xuất bản) và bỏ qua phần aria-label chỉ có tiếng Anh (giống bài 1).
- **Chưa chốt:** đổi `draft: false` cho bài 2–6; aria-label tiếng Anh của hình quiz bài 5 và nhiều hình/demo bài 2, 4; danh sách hình Families bài 4 chưa đồng bộ; câu s06q4 (bài 6) giữ nguyên; chưa chụp ảnh kiểm sáng/tối và 360px bằng công cụ (user tự xem trong dev server). 15 bài còn lại (7–21) chưa viết.

## 2026-12-01 — Series Software Architecture (sách Fundamentals of Software Architecture, bản 2): khung series, bài mở đầu, quiz 40 câu

- **Đã làm:** nhánh `feat/software-architecture-series`. Spec: `docs/superpowers/specs/2026-12-01-software-architecture-series-design.md`; plan: `docs/superpowers/plans/2026-12-01-software-architecture-series-frame.md`; brief quiz: `docs/superpowers/specs/2026-12-01-software-architecture-quiz-brief.md`.
  - Series `software-architecture` trong `src/data/series.ts`: 21 bài, 5 act (Start, Foundations, Styles, Practice, Wrap-up), 4 lộ trình đọc, bìa ảnh Lewis Hine (Empire State, public domain), hue 180. Mạch xuyên suốt là 3 kata của sách (Silicon Sandwiches, Going Green, Going, Going, Gone), mỗi bài thêm một case thật.
  - Bài 1 `arch-big-picture` (đã xuất bản): viết cho người mới đi làm; 3 ảnh thật, 5 hình SVG tự vẽ (`Swa*.astro`), 2 demo React (`SwaPaymentTradeoffDemo`, `SwaSpectrumDemo`); logic demo tách ra `src/components/demos/swa-demo-model.ts`, có test `src/utils/swa-demo-model.test.ts`. Tiếng Việt chạy humanizer 2 lượt.
  - Quiz 40 câu (8 bộ), matrix v2, domain `human` (interview + case), 6 kiểu câu theo cách phỏng vấn kiến trúc thật, phần lớn đặt ý của bài vào tình huống mới (chỉ 2/40 câu dùng đúng ví dụ trong bài).
  - Sách được import thành skill `fosa` (`~/.agents/skills/fosa`, ngoài repo); PDF và text ở `books/fosa/` (gitignore). Bảng chấm sao 9 style đọc trực tiếp từ hình trong PDF.
  - Kiểm: `npm run build` sạch, `node --test` 296/296, quiz `mix.ts` on target; review toàn nhánh (Opus) và pr-test-analyzer: sửa đánh số bài (bài/hình đếm từ 1 cho khớp "Part 1 of 21"), nhãn demo bị cắt khi ít phiên, điểm demo spectrum chỉ tính lần chọn đầu.
- **Ai quyết:** Khang chọn mạch kata, thêm bài Intro và Summary, humanizer thêm một lượt cho tiếng Việt, ảnh bìa #6, viết lại bài cho người mới, quiz domain `human` với 6 kiểu câu, hỏi ý chứ không hỏi lại ví dụ, nâng quiz lên 40 câu, đổi `draft: false` để merge. AI chọn slug `arch-*`, cách gộp chương, 4 lộ trình đọc, không dùng hình của sách (bản quyền) dù Khang có mua sách.
- **Chưa chốt:** 20 bài còn lại chưa viết (trang series hiện "soon"); các bài sau theo brief quiz và quy tắc tiếng Việt (viết theo nghĩa, giọng rõ ràng, không dịch sát, không cố nhét khẩu ngữ). Số liệu Prime Video (~90%) lấy từ bản tóm tắt của ByteByteGo vì bài gốc chặn công cụ đọc. Một số aria-label trong demo và hình mới chỉ có tiếng Anh (giống các demo cũ).

## 2026-11-30 — Vẽ lại sơ đồ kiến trúc bằng bộ figure của site (bỏ Mermaid và Excalidraw)

- **Đã làm:** nhánh `docs/architecture-figures`. User bảo đừng vẽ bằng Mermaid mà vẽ bằng bộ vẽ hình dùng trong repo kmm-study, rồi chọn "để lên trên README". Bộ đó chính là hệ thống figure mà repo này cũng có (component SVG Astro, `DiagramIcon` + `src/data/diagram-icons.ts`, `src/styles/fig-motion.css`, token màu đỏ = lỗi / vàng = đường an toàn, chữ `{ en, vi }`, `scripts/figures/`). Vẽ 7 figure `src/components/mdx/Arch*.astro` (tổng quan, từ thay đổi đến site live, nội dung thành trang, script trong trình duyệt, mô hình quiz, đồng bộ từng bước, bên trong Worker). GitHub không chạy được Astro nên thêm `scripts/figures/readme-figs.mjs`: dựng từng figure trên trang tạm của dev server, chụp bằng Chrome ở 2x (tiếng Anh, sáng và tối), cắt đúng hình, ghi `docs/images/arch-*-{light,dark}.png`. README dùng `<picture>` để đổi theo chế độ sáng/tối: hình tổng quan làm banner, sáu hình còn lại nằm trong các mục `<details>`. Xóa `docs/architecture.md` (Mermaid), `docs/images/architecture-overview.excalidraw` và `.png`.
  - Kiểm: xem từng PNG ở cả hai chế độ (chữ không bị cắt; hai chỗ chữ chạm nhau ở hình Worker và hình trình duyệt đã sửa; thanh công cụ dev của Astro lọt vào ảnh chụp nên script giờ ẩn nó); nhãn đối chiếu với code (tên hàm, mã trạng thái, giới hạn 64 KB và 200 bài).
- **Ai quyết:** user chọn bộ figure của site và đặt hình lên README. AI chọn xuất PNG bằng script riêng (figshot.sh chụp cả trang và chỉ có bản tối tiếng Việt), đưa figure vào `src/components/mdx/` để dùng chung công cụ của kit, và gói sáu hình sau vào `<details>` cho README gọn.
- **Chưa chốt:** các figure `Arch*` chưa được trang nào của site dùng (chỉ dùng để xuất ảnh); nếu muốn có trang `/architecture/` hoặc một bài blog dùng chúng thì cần việc riêng. PNG nặng khoảng 2,2 MB tổng cộng. Số liệu (91 bài, 3.220 câu quiz) trong hình tổng quan sẽ lệch khi thêm nội dung, cần xuất lại.

## 2026-11-30 — Sơ đồ kiến trúc, gỡ ảnh cá nhân khỏi trang README

- **Đã làm:** nhánh `docs/architecture`. Thêm `docs/architecture.md` với 7 sơ đồ Mermaid (bức tranh tổng thể, từ thay đổi đến site live, nội dung thành trang, script chạy trong trình duyệt, mô hình dữ liệu quiz, đồng bộ từng bước, bên trong Worker), mỗi sơ đồ trả lời một câu hỏi; và `docs/images/architecture-overview.excalidraw` (+ `.png` xuất ra) vẽ bằng skill Excalidraw, có ví dụ request và khóa KV thật. README thay banner (trước đây là `og-image.png`, có ảnh chân dung của user) bằng sơ đồ tổng quan, thêm mục Architecture.
  - Kiểm: cả 7 khối Mermaid chạy qua Mermaid 11.4.1 trong Chrome headless, chụp ở bề rộng 880px để xem chữ có đọc được (sơ đồ 1 đến 4 ban đầu rộng 1.900–2.460px nên chữ nhỏ, đã vẽ lại theo chiều dọc); lỗi `#` trong sơ đồ tuần tự bị Mermaid nuốt chữ đã sửa bằng `#35;`; PNG Excalidraw xem lại từng nửa, chữ không bị cắt.
- **Ai quyết:** user yêu cầu gỡ ảnh của mình khỏi repo; chọn mức "chỉ trang repo" (không xóa khỏi site, không viết lại lịch sử Git). AI chọn dùng chính sơ đồ làm banner README và để Mermaid hiển thị trực tiếp trên GitHub.
- **Chưa chốt:** ảnh chân dung vẫn còn trong `public/assets/avatar.webp` (hero của site, thẻ meta) và trong `public/assets/og-image.png` (thẻ chia sẻ mạng xã hội), và vẫn nằm trong lịch sử Git (các commit `73079f6`, `9644de4`); nếu muốn gỡ hẳn thì cần đổi hero/OG image và viết lại lịch sử bằng `git filter-repo` rồi force-push. Số liệu (3.220 câu quiz, 91 bài) trong sơ đồ sẽ lệch khi thêm nội dung.

## 2026-11-30 — Viết README.md cho repo

- **Đã làm:** nhánh `docs/readme`. Repo chưa có `README.md` ở thư mục gốc, nên viết mới bằng tiếng Anh (kèm một đoạn tóm tắt tiếng Việt ở đầu): giới thiệu, bảng các phần của repo, 6 series và số liệu (91 bài, 87 quiz, 644 bộ, 3.220 câu, đếm ngày 2026-11-30), tech stack, cách chạy local, cấu trúc thư mục, cách viết bài/series/quiz, đồng bộ tiến độ, deploy, quy ước làm việc. Mọi con số và đường dẫn đối chiếu với repo; bỏ hai chỗ viết sai khi đối chiếu (không có `@media print`, series Stock Market Basics dành cho người mới). Dựng thử bằng API markdown của GitHub: các anchor mục lục đều đúng.
- **Ai quyết:** user yêu cầu viết README chuyên nghiệp. AI chọn tiếng Anh vì repo công khai cho nhà tuyển dụng và người đọc quốc tế, không dán sách vào repo, và ghi mục License là "không cấp giấy phép mã nguồn mở, bảo lưu mọi quyền" vì repo chưa có file LICENSE.
- **Chưa chốt:** user có thể đổi mục License (ví dụ MIT cho code, giữ bản quyền cho nội dung); số liệu bài/quiz sẽ lệch khi thêm bài; ảnh banner đang dùng `public/assets/og-image.png` (chưa xem lại bằng mắt).

## 2026-11-30 — Khóa đồng bộ do chính người dùng tạo (thay mật khẩu cố định của Worker)

- **Đã làm:** nhánh `feat/sync-key`, nối tiếp PR #90. Mỗi người tự tạo một khóa đồng bộ ngay trên trang quiz (nút "Create a new key", trình duyệt sinh 64 ký tự hex), rồi chuyển sang máy khác bằng link `#sync=<khóa>` hoặc mã QR ("Add another device"), hoặc dán khóa vào ô "I already have a key". Có hướng dẫn 3 bước ngay trong panel (EN/VI). Spec: `docs/superpowers/specs/2026-11-30-sync-key-design.md`; plan: `docs/superpowers/plans/2026-11-30-sync-key.md`; hướng dẫn: `docs/progress-sync-setup.md`.
  - Worker: không còn `SYNC_SECRET` và không có bước đăng ký; khóa gửi qua `Authorization: Bearer`, Worker chỉ dùng SHA-256 của khóa làm tiền tố lưu (`k:<hash>:<bài>`), nên mỗi khóa là một kho riêng và khóa gốc không nằm trên server. Thêm `GET ?post=<slug>` (trang quiz không cần `list`) và giới hạn 200 bài mỗi khóa.
  - Trình duyệt: `progress-secret.ts` (tạo, kiểm, lấy khóa từ `#sync=`, tạo link), `sync-panel.ts` + `QuizSync.astro` (panel), `qr.ts` (vẽ QR bằng thư viện mới `uqr`, nạp khi mở panel "Add another device"). Mật khẩu 64 hex cũ của PR #90 vẫn dùng được như một khóa.
  - Kiểm: `node --test` 285/285, build 193 trang; Chrome headless với Worker local: tạo khóa, mở link ở máy thứ hai (khóa được giữ, fragment bị xóa khỏi thanh địa chỉ), dán khóa sai dạng thì báo lỗi, dán khóa đúng thì thấy tiến độ, `#sync=` hỏng bị bỏ qua, Worker tắt thì hiện Offline mà đáp án vẫn lưu; mã QR giải mã bằng bộ quét của macOS ra đúng link; đo DOM ở 360px sáng/tối không tràn ngang.
  - Sau review cả nhánh đã sửa: link `#sync=` không còn tự đổi khóa của thiết bị mà hỏi xác nhận trước (cảnh báo nếu thiết bị đã có khóa khác; fragment luôn bị xóa khỏi thanh địa chỉ); 401 không còn xóa khóa (chỉ báo Offline); đã có khóa thì tắt nút Create và ô dán, muốn đổi phải bấm "Forget on this device" trước. Đã deploy Worker mới, chuyển dữ liệu cũ `p:*` sang kho của mật khẩu cũ (`k:<sha256>:*`, so sánh giống hệt) và xóa `SYNC_SECRET`.
- **Ai quyết:** user chọn cách khóa tự tạo trên trình duyệt, ai cũng tạo được (không cần mã mời), và có hướng dẫn ngắn ở chỗ tạo khóa. AI chọn `uqr` cho QR (không phụ thuộc gói nào khác, khoảng 79 KB), chỉ nạp khi mở panel, và để mã QR luôn đen trên nền trắng cả ở chế độ tối vì nhiều bộ quét không đọc được mã sáng trên nền tối.
- **Chưa chốt:** vì ai cũng tạo được khóa nên người lạ có thể dùng hết quota KV miễn phí của cả tài khoản (khoảng 1.000 lượt ghi mỗi ngày); khi đó sync báo Offline cho mọi người đến hôm sau, quiz vẫn chạy local. Hướng xử lý nếu xảy ra: rule giới hạn tần suất của Cloudflare, gói trả phí, hoặc D1. Mất khóa là mất quyền vào tiến độ cũ, không có cách khôi phục. Chưa có kiểm kiểu bằng `tsc` (repo chưa cài TypeScript).

## 2026-11-30 — Đồng bộ tiến độ quiz giữa các thiết bị (Worker + mật khẩu đồng bộ)

- **Đã làm:** nhánh `feat/quiz-progress-sync`. Làm theo tính năng đã có ở repo private `kmm-study` (nơi chạy sau Cloudflare Access), nhưng blog này công khai trên GitHub Pages nên phần server là một Cloudflare Worker + KV riêng trong `worker/`, định danh bằng một mật khẩu đồng bộ dùng chung (Bearer token) thay cho Access. Spec: `docs/superpowers/specs/2026-11-30-quiz-progress-sync-design.md`; plan: `docs/superpowers/plans/2026-11-30-quiz-progress-sync.md`; cài đặt: `docs/progress-sync-setup.md`.
  - Worker: `GET`/`PUT /api/progress`, gộp theo từng câu (`at` mới hơn thắng, câu đã xóa là `chosen: []`), CORS chỉ cho origin trong danh sách, so mật khẩu bằng SHA-256 và so sánh thời gian cố định.
  - Trình duyệt: `src/utils/progress-sync.ts` (copy từ kmm-study), `progress-client.ts`, `progress-secret.ts`; `src/scripts/quiz.ts` gộp bài đang xem khi mở trang rồi gửi từng câu trả lời; trang series hiện `done / total` từ server. Không có mật khẩu hoặc không đặt `PUBLIC_PROGRESS_API` thì quiz chạy y như trước và không có request nào.
  - Đã deploy Worker thật: `https://fluteintherain-progress.khangnguyen.workers.dev` (KV namespace riêng `FLUTEINTHERAIN_PROGRESS`, vì tài khoản đã có sẵn một namespace `PROGRESS` của dự án khác; tắt Preview URLs); biến repo `PUBLIC_PROGRESS_API` đã đặt; thử bản thật bằng curl (401 khi thiếu/sai mật khẩu, PUT/GET/CORS đúng).
  - Sau review cả nhánh đã sửa: PUT lỗi không còn bị mất (mục lỗi được gộp vào lần PUT kế tiếp) và các PUT cách nhau ít nhất 1 giây (giới hạn ghi của KV); cài đặt mật khẩu sai hoặc không lưu được thì có thông báo `{ en, vi }`; không còn hiện "Set up sync" khi trình duyệt chặn localStorage; kết quả của kết nối cũ không ghi đè kết nối mới.
  - Kiểm: `node --test` 229/229 (23 test Worker, 21 test client), build 155 trang; thử bằng Chrome headless với Worker local: máy mới thấy đáp án của máy cũ, mật khẩu sai tự bị xóa kèm thông báo, Worker tắt thì hiện "Offline" và đáp án vẫn lưu trong máy. Đo DOM ở 360px, sáng và tối: dòng đồng bộ không làm trang tràn ngang (mép phải xa nhất 344px).
- **Ai quyết:** user chọn giữ blog công khai và chỉ cần đồng bộ cho riêng mình (cách 1: Worker + mật khẩu, bỏ GitHub OAuth và Cloudflare Access). AI chọn tên Worker `fluteintherain-progress`, chỉ gộp bài đang xem khi mở trang, và đặt khối đồng bộ thành một dòng riêng dưới thanh quiz.
- **Chưa chốt:** chỉ hỗ trợ một người dùng; chưa xem ảnh chụp thật của dòng đồng bộ (công cụ đọc ảnh bị chặn, chỉ đo bằng DOM); sau khi merge cần kiểm bản build trên Pages có chứa URL của Worker (biến `env` ở cấp step của `withastro/action` chưa được kiểm trong CI); danh sách KV nhất quán muộn nên máy kia có thể thấy đáp án mới sau tối đa khoảng một phút; các việc nhỏ còn lại ghi trong phần review của PR.

## 2026-11-28 — Xuất bản bài 4–22 series AI trading

- **Đã làm (nhánh `content/publish-ai-trading-4-22`):** `draft: true` → `false` cho 19 bài `ai-trading-statistics` … `ai-trading-investment-os`. Series AI trading giờ 22/22 bài đã xuất bản, mỗi bài có quiz 40 câu.
- **Ai quyết:** user ("public hết"), sau khi tự đọc trên server dev.
- **Kiểm tra:** build 155 → 193 trang (+19 bài, +19 trang quiz), `node --test` 212 pass.
- **Chưa chốt:** các việc "Chưa kiểm" của entry bên dưới vẫn còn (360px, `humanizer` như một lượt riêng, vài hình chưa chụp lại).

## 2026-11-28 — Series AI trading: viết bài 4–22 (19 bài draft, mỗi bài 40 câu quiz)

- **Đã làm (nhánh `feat/ai-trading-batch-2`, plan `docs/superpowers/plans/2026-11-28-ai-trading-batch-2.md`, brief `2026-11-28-ai-trading-batch-{2,3,4}-brief.md`):** 19 agent Sonnet chạy song song, mỗi agent một bài, cùng một thư mục làm việc, mỗi agent chỉ ghi file của bài mình. Mỗi bài: MDX song ngữ (`draft: true`, 2.100–2.900 từ EN), ảnh hero thật (Wikimedia Commons, đã kiểm giấy phép), 9–11 hình vẽ trên trang, 1 demo (số kiểm bằng Python), 8 bộ quiz v2 (20 `interview` + 20 `ai`, `code`) và 4–5 hình quiz. Ba commit: bài 4–11, 12–19, 20–22; mỗi đợt đăng ký sẵn trong `domains.ts`.
- **Ai quyết:** user ("AI trading bài 4–22", "chạy luôn đợt 2 / đợt 3"). AI chọn cách chia 3 đợt, tên tiền tố `AtP<NN>` / `Atq<NN>`, và gộp thành một PR thay vì ba (đợt sau chỉ cần `domains.ts`, tránh xung đột).
- **Kiểm tra:** `npm run build` 155 trang, `node --test` 212 pass; mọi link nội bộ giữa các bài đã trỏ tới bài có thật; không có mã màu hex trong hình/demo (`post-check.sh` báo `hex=4` là dương tính giả do chữ "Alpha#101"); mọi `description` trong giới hạn 180/220. Mỗi agent tự chụp hình sáng EN / sáng VI / tối VI.
- **Chưa kiểm:** 360px; nhiều hình đã sửa lần cuối nhưng chưa chụp lại; vài bộ quiz chưa xem ảnh từng câu (`shot.mjs` lỗi ngắt quãng); demo chưa kéo thanh trượt trong trình duyệt; chưa chạy lại `humanizer` như một lượt riêng trên file hoàn chỉnh. Ảnh hero bài 11 (628 px) và bài 19 (463 px) nhỏ, có thể mờ.
- **Số liệu bỏ vì không kiểm chứng được:** quy tắc HOSE chỉ dẫn từ bài báo (biên ±7%) chứ chưa từ trang chính thức; T+2, phí và thuế bán không dùng; một số bài báo chỉ đọc được phần tóm tắt (ghi rõ trong bài).
- **Cần user quyết:** (1) bài 4 nhúng ảnh biểu đồ của 51labs, chưa thấy giấy phép; (2) bài 4 nêu lệch nhẹ với bài 2 về các lag momentum (tuần 2–6 so với biểu đồ gốc); (3) bài 3 và 1–2 đã xuất bản còn nhãn "minh hoạ" trong quiz, khóa `"illustrative": false` cũ và bảng HSG giá chọn cho khớp tỉ lệ 1,5:1 chưa nêu giả định trong câu: để PR riêng.
- **Chưa chốt:** user đọc 19 bài rồi mới bỏ `draft`.

### Cập nhật cùng ngày: đã bỏ 51Labs, thêm "Worked case" và code (22 bài)

- **Yêu cầu của user (28/11):** bài đọc như lý thuyết thuần, muốn có code minh họa hoặc tình huống thực tế kèm cách tư duy giải; và xóa mọi chỗ nhắc 51Labs (chỉ là tham khảo, không đưa vào nội dung). Brief: `docs/superpowers/specs/2026-11-28-ai-trading-worked-cases-brief.md`.
- **Đã làm (22 agent Sonnet, mỗi bài một agent, cả bài 1–3 đã xuất bản):** mỗi bài có thêm một mục "Worked case" (bài toán, kiểm gì trước, các bước, kết quả, điều gì sẽ khiến đổi ý) đặt sau các mục đánh số, không đổi tiêu đề cũ nên neo quiz còn đúng; phần lớn có đoạn Python 15–46 dòng kèm `TerminalOutput` đầu ra thật, mã đầy đủ ở `demo/ai-trading/p<NN>_*.py` (24 file). Đã xóa 51Labs khỏi bài, `sources`, quiz, hình và credit của series (`series.ts`). Chỗ nào chỉ có nguồn 51Labs thì bỏ hẳn và thay bằng ví dụ tự tính nêu giả định trong câu: bài 2 (momentum 60 cổ phiếu), 4 (bản ghi VN30F1M), 5 (bảng HPG), 6 (HPG momentum), 10 (VN100), 11 (cộng đồng VN100, visibility), 17 (Alpha 6.8, Metro Line 1), 18 (VN100). Hai lần agent giữ số của họ chỉ đổi cách nói (bài 4 và 6) đã bắt và buộc đổi sang số tự đặt. Bài 3 sửa luôn nhãn "minh hoạ", khóa `"illustrative"` cũ và bảng HSG (giá nêu là giả định, ngày chốt quyền 29/5/2016 là Chủ nhật nên đổi 27/5).
- **Ai quyết:** user. AI quyết đặt mục "Worked case" sau mục đánh số và bỏ (thay vì dẫn lại) mọi con số chỉ có từ 51Labs.
- **Kiểm tra:** `npm run build` 155 trang, `node --test` 212 pass; `validate.ts` ok và `check:quiz-mix` on target cho 22 bộ quiz; không còn `51labs` / `Thematic Narrative` / `Alpha 6.8` trong `src`, `demo`, `public`; chạy lại cả 24 script bằng `uv run` và đầu ra khớp khối `TerminalOutput` trong bài; quét heuristic giọng AI (gạch dài, "không phải X mà là Y", từ sáo) trong các mục mới: sạch.
- **Chưa kiểm:** `humanizer` chưa chạy như một lượt riêng trên 22 mục mới (chỉ quét heuristic); 360px; một số hình đã sửa chưa chụp lại (`AtP10Recovery`, `Atq10RecoveryTable`, `Atq04CoinTails`, `AtP11Communities` tối); các cụm "framing" của `post-check.sh` ở bài 1 và 2 là dương tính giả ("the book" = order book).
- **Cần user quyết:** (1) kịch bản momentum của bài 6 vẫn cùng cấu trúc thiết kế (tín hiệu dấu lợi suất vài tuần, chỉ mua, nhắm biến động) dù số đã khác hẳn: muốn tách xa hơn thì đổi tín hiệu; (2) bài 18 dùng mã HPG/HSG/NKG/VCB/BID với cạnh giả định (nhóm thép khác ngân hàng là kiến thức chung).

## 2026-11-27 — Làm sạch quiz Go: sửa lỗi trong bài, đọc lại tiếng Việt 600 câu, sửa hình

- **Đã làm:** nhánh `fix/go-quiz-polish`, theo yêu cầu "làm 2 cái đầu" (kiểm hình tối/360px + đọc tiếng Việt; sửa lỗi trong bài).
  - **Sửa 5 bài** (mỗi agent chạy Go 1.27 kiểm chứng trước khi sửa, sửa cả EN lẫn VI): `go-first-program-modules-packages` (chuỗi `gofmt -l` thoát mã 0 nên không là cổng CI; thay bằng `test -z "$(gofmt -l .)" && ...`), `go-testing-table-tests` (cache test có theo dõi file mở và biến môi trường, không thấy mạng/DB/đồng hồ), `go-hardware-cpu-caches-virtual-memory-gc-allocator` (`GOGC=off` tắt luôn vòng GC hai phút, đọc `mgc.go` và chạy `GODEBUG=gctrace=1`; `k := string(key); m[k]` chỉ cấp phát khi `k` thoát ra ngoài), `go-observability-metrics-microbenchmarks-benchstat` (bật/tắt timer mỗi vòng tốn khoảng 100 µs thật và không hiện trong `ns/op`; hằng số trước `b.Loop()` không bị gấp trong lần đo; cận dưới chú thích ma trận 6,1 sửa thành 8,1 µs), `go-profiling-pprof-flamegraphs-off-cpu-continuous` (handler `net/http/pprof` tự kéo dài hạn ghi nên `WriteTimeout` không cắt `?seconds=`; handler viết tay vẫn bị cắt). Bài `go-memory...`: 19 allocs/op đúng với `-benchmem` (16 là số của `testing.AllocsPerRun`), không sửa bài, chỉ chỉnh câu s02q3 của quiz để nêu cả hai số.
  - **Đọc lại tiếng Việt cả 20 quiz** (brief: `docs/superpowers/specs/2026-11-27-go-quiz-vi-review-brief.md`, mỗi agent chỉ được sửa chuỗi `vi`): khoảng 226 chuỗi đổi, `en` không bị đụng (đã kiểm bằng diff). Đáng kể: `go-memory...` s06q3 đề VI ghi "5 đến 9" trong khi EN và lời giải ghi 5 đến 10; `go-three-rs...` s04q3 VI bỏ mất giá trị 246778300; `go-profiling...` s05q3 VI tự thêm "hãy gọi `runtime.GC()`" vào phương án nên lộ cách sửa; nhiều phương án thêm hoặc bớt ý so với EN (bài 18, 20); thuật ngữ "đỗ" thành "ngủ" hoặc "park", "bộ gom rác" thành thuật ngữ của chính bài; dấu thập phân phẩy ở văn xuôi.
  - **Tự sửa `en`** (ngoài phạm vi agent): bốn chỗ so sánh Go với ngôn ngữ khác trong quiz (C/Java, "ngôn ngữ khác"), trái quy tắc "không so sánh với ngôn ngữ khác"; `go-observability...` s03q5 nêu cả hai lần đo (31 và 83 ns/op, 10–20 s) cho khớp bài; `go-memory...` s02q3 nêu "dưới 20 lần (16 bước tăng với `AllocsPerRun`, 19 allocs/op với `-benchmem`)".
  - **Sửa 4 hình có chữ vượt ngoài khung** (đo bằng script CDP ở 360px, 4 biến thể sáng/tối, EN/VI): `Gq01ModulesTree`, `Gq02Int16Range`, `Gq13LockCycle`, `Gq14ClientPhases`.
- **Kết quả đo hình ở 360px:** không hình nào có nét hoặc chữ ra màu đen mặc định ở chế độ tối, không hình nào tràn ngang trang. Kiểm: 20/20 mix đúng, `node --test` 174/174, build 155 trang.
- **Ai quyết:** user chọn làm hai việc đầu. AI quyết sửa luôn `en` ở các chỗ so sánh ngôn ngữ và các chỗ lệch số, vì chúng ảnh hưởng người đọc.
- **Chưa chốt:**
  - **Cỡ chữ trong hình quiz ở 360px chỉ còn khoảng 7px** (viewBox 580 co về khoảng 296px, chữ 13px). Đây là hạn chế chung của mọi hình quiz, cũ lẫn mới (UI/UX, backend, chứng khoán đo ra 6,6–7,2px), không riêng hình Go. Muốn đọc được trên điện thoại cần đổi `QuizMedia.astro` hoặc từng hình (cuộn ngang với `min-width` khoảng 480px, hoặc vẽ lại bố cục dọc), nên cần user quyết.
  - Tiếng Việt chưa có người đọc thật, chỉ có agent đọc lại. Thuật ngữ giữa các bài Go vẫn khác nhau vì chính các bài viết khác nhau ("bộ dọn rác", "bộ thu gom rác", "garbage collector").
  - `go-three-rs...` s07q2 `en`: lời giải nói "two more GCs run", đọc hơi mơ hồ về tổng số GC (đáp án vẫn nhất quán).
  - UI/UX quiz (300 câu) vẫn chưa có đợt đọc tiếng Việt tương tự.

## 2026-11-27 — Quiz cho series Go (20 bài, 600 câu, 53 hình)

- **Đã làm:** nhánh `feat/go-quiz`. Cả 20 bài `go-*` vào `QUIZ_DOMAIN` (`code`) và `QUIZ_MATRIX` (v2): 10 bài cấp 1–2 là 20 câu (4 bộ), 10 bài cấp 3–5 là 40 câu (8 bộ), tổng 600 câu, 120 bộ. Mỗi bài một agent Sonnet; brief ở `docs/superpowers/specs/2026-11-27-go-quiz-authoring-brief.md`, plan ở `docs/superpowers/plans/2026-11-27-go-quiz.md`. Hai nhánh câu hỏi `interview` và `ai` (đọc code Go do "một AI" viết, tìm lỗi hoặc chấm lời khuyên). 27 hình `Gq*` ở các bài 11–20 và 26 hình ở các bài 1–10 (thêm sau khi user hỏi "không phải bài nào cũng có hình hả"; mỗi bài 2–3 hình, bài 1 bỏ ứng viên thứ ba vì vẽ ra sẽ lộ đáp án). Agent chỉ thêm khối `media` vào câu đã có, không đổi đề, đáp án hay `verifiedBy`. Mọi đoạn Go chạy trên Go 1.27.1; câu có output, panic, race, kích thước, allocs đều có `verifiedBy` là lệnh thật. Kiểm: 20/20 bài đúng mục tiêu ma trận, `node --test` 174/174, build 155 trang. Build ban đầu lỗi vì 4 hình có ngoặc nhọn trong chữ (`Service{Port: 8080}`, `[]string{}`, `interface{ Inc() }`, `func() { ... }`); Astro hiểu thành biểu thức JSX, đã đổi sang `&#123;`/`&#125;`.
- **Lỗi bắt được khi duyệt:** `var(--accent)` không được định nghĩa ở đâu trong site, nhưng 13 hình `Gq*` và 9 hình `Uxq04`, `Uxq09` (đã merge ở PR #84) dùng nó, nên nét và nền dùng token này mất hoặc ra màu đen. Đã đổi sang `var(--act-3)` (xanh chàm ở chế độ sáng, xanh nhạt ở chế độ tối). Chỉ mới xem lại bằng ảnh chụp hình `Gq16HeapSpike`.
- **Ai quyết:** user chọn phương án A (20 câu cho cấp 1–2, 40 câu cho cấp 3–5). AI chọn domain `code` và dặn agent viết `alt` trung tính.
- **Chưa chốt:**
  - Chưa xem hình ở chế độ tối và 360px; mới chụp 1 bộ (`go-hardware...` set-07). `alt` của vài hình gần đáp án: `Gq13LockCycle` ("each one is waiting for the other"), `Gq14CfsWindow` ("all six lanes are empty after that").
  - Chưa ai đọc lại tiếng Việt của 600 câu. Câu `verifiedBy` có số nhiễu (benchmark, thứ tự goroutine) đã ghi thành dải hoặc tính chất; mình chưa chạy lại toàn bộ lệnh `go` bằng script.
  - Chạy thật chưa được: `go run` trong Dockerfile (post 1, s03q3), profile `goroutineleak` Go 1.27 (post 7, s03q5), Docker `FROM scratch` và `docker stop -t` (post 10), `GOMAXPROCS` nhận biết container Go 1.25 (post 13, s08q5), cụm Kubernetes thật (post 14, chỉ chạy OrbStack `--cpus`).
  - **Lỗi trong bài viết (đã xử lý ở nhánh `fix/go-quiz-polish`, xem mục ngay trên; riêng `go-memory...` 19 allocs/op đúng với `-benchmem` nên không phải lỗi, và slug `go-efficiency-workflow...` giữ nguyên vì đổi sẽ vỡ URL):**
    - `go-first-program-modules-packages`: chuỗi `gofmt -l . && go vet ./... && go build ./...` thoát mã 0 cả khi có file chưa format, nên không phải cổng CI; heading h4 "Why the versions do not move" không có anchor.
    - `go-testing-table-tests`: dòng `-count=1` và "chạy lại test đọc file hoặc mạng" chỉ đúng một nửa (cache theo dõi file test mở, không theo dõi mạng); bảng test an toàn nhờ toolchain 1.27, với `go 1.21` trong `go.mod` sẽ dính lỗi biến vòng lặp.
    - `go-profiling-pprof-flamegraphs-off-cpu-continuous`: "Expose pprof safely" nói `WriteTimeout` cắt lần lấy mẫu 30 giây; trên Go 1.27.1 `net/http/pprof` tự kéo dài hạn ghi (`configureWriteDeadline`), chạy thử `WriteTimeout: 2s` với `?seconds=5` vẫn trả 200 đủ profile.
    - `go-hardware-cpu-caches-virtual-memory-gc-allocator`: mục 6 nói `GOGC=off` vẫn ép GC sau hai phút, nhưng `gcTrigger.test` trả false khi `gcPercent < 0`; mục 3 nói `k := string(key); m[k]` cấp phát với khóa dài hơn 32 byte, đo được 0 allocs với khóa 40 byte.
    - `go-memory-data-types-slices-maps-strings`: ghi `BenchmarkSliceNoCap` 19 allocs/op, `testing.AllocsPerRun` cho 16.
    - `go-observability-metrics-microbenchmarks-benchstat`: chi phí `StopTimer`/`StartTimer` mỗi vòng được ghi 30–50 ns, đo thực tế khoảng 46 µs mỗi lần (9,9 s so với 0,58 s cho 200.000 vòng); khẳng định "hằng cục bộ phía trên `for b.Loop()` cho phép gấp hằng `popcnt(x)`" không tái hiện được (2,1–2,3 ns/op cả hai).
    - `go-efficiency-workflow-raer-tfbo-hardware-memory`: slug nói "hardware-memory" nhưng nội dung là "khi nào tối ưu", không dạy phần cứng.

## 2026-11-27 — Quiz cho series UI/UX (9 bài, 300 câu, 44 hình)

- **Đã làm:** nhánh `feat/uiux-quiz`. Cả 9 bài của `refactoring-ui` vào `QUIZ_DOMAIN` (`human`) và `QUIZ_MATRIX` (v2): 6 bài kỹ thuật 40 câu (`visual-hierarchy-rank-before-you-style`, `spacing-is-a-system`, `typography-is-a-scale-not-a-slider`, `color-is-a-palette-not-a-picker`, `depth-is-light-not-drop-shadow`, `images-need-containers-not-hope`), 3 bài còn lại 20 câu (`design-before-you-prompt`, `finishing-touches-that-make-ui-feel-real`, `leveling-up-your-design-eye`). 9 agent Sonnet, mỗi agent một bài, brief `docs/superpowers/specs/2026-11-27-uiux-quiz-authoring-brief.md`. 44 hình vẽ trên trang (`Uxq<NN>*.astro`, token màu, EN/VI), câu có tính toán đều có `verifiedBy` (tương phản, thang chữ, khoảng cách, HSL...). Kiểm: 9/9 `check:quiz-mix` đúng mục tiêu, `node --test` 134/134, build 135 trang; đã chụp thử 9 hình ở chế độ sáng.
- **Lỗi bắt được khi duyệt:** `alt` của hình quiz được in ra thành chú thích hiện trên trang (`QuizMedia.astro:23`), nên 21 `alt` và 3 nhãn trong hình (Uxq02TicketCard, Uxq03RowPairs, Uxq07TextOnPhoto) đã nêu luôn đáp án. Đã viết lại chỉ còn mô tả đối tượng và số liệu dữ liệu.
- **Ai quyết:** user chọn cỡ (40 cho 6 bài kỹ thuật, 20 cho 3 bài còn lại). AI chọn domain `human` (không câu về AI; validator cấm chữ "AI" trong đề và đáp án, nên mục "AI viết CSS/chữ/..." của bài chỉ hỏi gián tiếp).
- **Chưa chốt:** (1) `aria-label` của một số hình vẫn lộ đáp án (chỉ đọc bằng screen reader); `Uxq07ScrimGradient` còn nhãn "Top: clear / Bottom: darkest" khớp đáp án s02q1; (2) chưa xem hình ở chế độ tối và 360px, chỉ chụp chế độ sáng; (3) chưa có người đọc VI của 300 câu; (4) lỗi nhỏ trong BÀI VIẾT agent phát hiện, chưa sửa: bài chữ ghi "trên 80 ký tự" và "85" ở hai chỗ; bài ảnh ghi tương phản trắng/#e8eef5 là 1,18:1 (tính ra 1,17:1) và lớp phủ `rgba(0,0,0,0.45)` bài khuyên cho hero chỉ đạt 3,82:1 (đạt chữ lớn, không đạt chữ thường); bài màu: câu "Wathan và Schoger chia ba nhóm" chỉ có ở bản VI; bài khoảng cách: "20–24px gấp 1,5–1,7 lần chữ thân" sai với thân 14px (1,43 lần); bài độ sâu: giá trị shadow Tailwind theo v3, v4 đã đổi; bài hoàn thiện: surface #fff trên #f8f9fa chỉ 1,05:1 mà bài không nói rõ.

## 2026-11-27 — Nâng quiz bài 1–7 của series Chứng khoán cơ bản lên ma trận v2

- **Đã làm:** nhánh `chore/stocks-quiz-v2-posts-1-7`. Cả 7 bài (`what-is-a-stock-ownership-dividends`, `vietnam-stock-market-venues-open-account`, `vietnam-order-types-order-book-ato-atc`, `stock-fees-taxes-settlement-t2-vsd`, `shareholder-rights-dividends-corporate-actions`, `reading-financial-statements-investors-5-minutes`, `pe-pb-roe-valuation-ratios-in-context`) vào `QUIZ_MATRIX` (`domains.ts`) với 40 câu. Mỗi câu thêm trường `kind`; không viết hay sửa nội dung câu hỏi, đáp án hay giải thích. Mỗi bài đổi đúng 1 câu `level` (apply → remember, riêng bài 1 apply → analyze) để vào ngưỡng ±1 của ma trận. Các bài đều "on target" ở `npm run check:quiz-mix`; `node --test` 116/116; build 126 trang.
- **Cách gán `kind`:** script (heuristic theo câu hỏi + bảng slot hợp lệ của từng `level`, rồi giải bài toán phân công tối ưu để đúng tổng 7/10/7/9/7). AI chưa đọc duyệt từng câu; có thể có vài câu gán `kind` chưa sát.
- **Ai quyết:** user ("nâng lên v2 hết đi", không cần agent review).
- **Chưa chốt:** câu `level` đổi sang remember là các câu hơi nặng so với nhãn (ví dụ `pe-pb-roe-valuation-ratios-in-context` s05q4); nếu muốn sát hơn thì sửa câu thay vì đổi nhãn.

## 2026-11-27 — Dọn các điểm "chưa chốt" của series Chứng khoán cơ bản

- **Đã làm:** nhánh `fix/stocks-basics-cleanup`.
  - **Lãi margin lệch số:** chỗ lệch thật nằm ở bài 2 (`vietnam-stock-market-venues-open-account`, mục tiểu khoản margin, "thường 10%–14%"), không phải bài 4 (11%–14% ở bài 4 là lãi ứng trước tiền bán, sản phẩm khác). Đã đổi cả EN và VI thành "lãi hai chữ số mỗi năm; tháng 11/2022 CTCK được ghi nhận 13–15%, khác nhau theo CTCK và thời điểm", khớp bài 9.
  - **Nguồn QĐ NHNN:** thêm vào bài 8 ba nguồn chính thức: baochinhphu.vn (QĐ 1606), sbv.gov.vn thông báo QĐ 1809 và thông cáo QĐ 1747. Số liệu đã đối chiếu khớp (5,0/3,5/6,0 → 6,0/4,5/7,0; biên ±3% → ±5%). Chưa tìm được văn bản gốc của chính QĐ 1606 và 1747, chỉ có thông báo/thông cáo của NHNN và cổng Chính phủ.
  - **Rà quiz bài 8 và 9:** chạy lại mọi phép tính (đúng hết), sửa 6 lỗi nhỏ. Đáng kể nhất: hình `Sbq08BandRuler` in sẵn đáp án 24.819 của câu s02q4, đã bỏ số biên khỏi nhãn và alt; câu s05q4 của bài 9 ghi "bài nói 1,07%" trong khi đó là số tự tính của quiz.
  - **Quiz bài 10 lên 40 câu:** thêm `set-05..08` (20 câu, đủ `verifiedBy`), `QUIZ_MATRIX` ghi 40 câu, link cuối bài sửa "20" thành "40". Mix đúng ma trận 40; `node --test` 115/115; build 126 trang.
- **Ai quyết:** user ("sửa lại toàn bộ"). AI chọn cách sửa lãi margin và giữ nguyên câu 3 đáp án.
- **Làm thêm cùng ngày:**
  - **Nguồn bài 8:** s02q1 nói "lần nới đầu tiên sau 7 năm theo Vietstock" nhưng bài VietnamPlus trong nguồn không nói vậy; đã sửa thành dẫn VietTimes ("lần đầu tiên sau 7 năm") và nêu QĐ 1747 thay QĐ 1636 (8/2015). Thêm nguồn văn bản QĐ 1747 (hethongphapluat, LuatVietnam EN, VietTimes). Văn bản QĐ 1606 trên LuatVietnam khớp (có hiệu lực 23/9/2022, thay QĐ 1728 ngày 30/9/2020). Tên 4 mã HPX, NBB, AGG, SCR giảm margin 30% → 20% (quiz bài 9, s04q1) đã đối chiếu đúng với VnEconomy.
  - **Tiếng Việt quiz bài 10:** biên tập lại 34 chuỗi `vi` ở `set-05..08` (khôi phục ý bị rơi, thống nhất "giá vốn bình quân", "phí môi giới", bỏ cách diễn đạt dịch word-by-word).
  - **Câu 3 đáp án:** `validateSet` có tham số `allowThreeOptions`, bật cho bài v2 trong `QUIZ_MATRIX` (câu một đáp án được 3 hoặc 4 lựa chọn; bài v1 giữ 4, câu multi giữ 5). Có test mới; chưa viết câu 3 đáp án nào.
- **Ai quyết:** user ("sửa lại toàn bộ", "làm hết"). AI chọn cách sửa lãi margin, phạm vi mở 3 đáp án (chỉ v2).
- **Chưa chốt:** văn bản gốc QĐ 1606 và 1747 lấy từ trang đăng lại (LuatVietnam, hethongphapluat), chưa có bản trên cổng NHNN; chưa ai đọc lại tiếng Việt 20 câu mới bằng người thật ngoài lượt biên tập của AI.

## 2026-11-26 — Xuất bản bài chứng khoán 8–10 (series 10/10)

- **Đã làm:** merge PR #80, nhánh `content/publish-stocks-8-10` bật `draft: false` cho `macro-industry-what-moves-stock-prices`, `margin-trading-risks-beginner-psychology`, `portfolio-dca-first-investment-plan`. Series `stocks-basics` đủ 10 bài, mỗi bài có quiz.
- **Ai quyết:** user ("đăng hết luôn").
- **Chưa chốt:** nguồn QĐ NHNN 1606/1809/1747 chưa có bản chính thức; lãi margin ở bài 4 (10–14%) lệch nguồn 11/2022 (13–15%) của bài 9; câu 3 đáp án của quiz v2.

## 2026-11-26 — Wave C: bài 8–10 series Chứng khoán cơ bản (nháp) + quiz v2

- **Đã làm:** nhánh `feat/stocks-basics-wave-c`. Plan `docs/superpowers/plans/2026-11-26-stocks-basics-wave-c.md`, brief `docs/superpowers/specs/2026-11-26-stocks-basics-wave-c-brief.md`, 3 bài `draft: true`, mỗi bài có case và ảnh tài liệu thật, sơ đồ SVG, 1 demo, quiz `human` theo ma trận v2 (`QUIZ_MATRIX` trong `domains.ts`):
  - **Bài 8 `macro-industry-what-moves-stock-prices`:** lãi suất điều hành NHNN 9–10/2022 (QĐ 1606, 1809), biên độ tỷ giá, VN-Index 2022, luân chuyển ngành 2023; 10 sơ đồ + demo tỷ giá/lãi suất; quiz 40 câu. Công ty xuất/nhập khẩu trong ví dụ là giả định (có nói rõ trong câu).
  - **Bài 9 `margin-trading-risks-beginner-psychology`:** QĐ 87/QĐ-UBCK, chính sách margin MBS 24/09/2025, phiên 10/11/2022, dư nợ margin 2022; 11 sơ đồ + demo; quiz 40 câu. Bài nói rõ chưa chắc QĐ 87 còn hiệu lực sau Luật Chứng khoán 2024.
  - **Bài 10 `portfolio-dca-first-investment-plan`:** FLC 2022 (dữ liệu SSI iBoard, quy định HOSE), DCA so với mua một lần trên VN-Index; 11 sơ đồ + demo; quiz 20 câu.
  - Kiểm: `post-check.sh` sạch cả 3 bài, `npm run check:quiz-mix` đúng mục tiêu, `node --test` 115/115, build 120 trang (bài nháp không build).
- **Ai quyết:** user chốt làm Wave C và dùng ma trận v2. AI chọn cỡ quiz 40/40/20 theo 5 tiêu chí (bài 10 chấm 3/5 nên theo luật là 40, AI chọn 20 vì là bài tổng kết; user có thể nâng).
- **Chưa chốt:** user duyệt rồi mới bật `draft: false`. Nguồn QĐ 1606/1809/1747 từ trang sao chép, chưa có bản NHNN chính thức. Bài 4 ghi lãi margin "thường 10%–14%" còn tháng 11/2022 có nguồn 13–15%; chưa chỉnh bài 4. Bài 8 và 9 chưa đối chiếu hết ảnh quiz; bài 10 nói về bài 8, 9 theo khung series.

## 2026-11-26 — Ma trận quiz v2 (20 hoặc 40 câu, trục `kind`) cho series mới

- **Đã làm:** nhánh `feat/quiz-matrix-v2`. Thêm `src/data/quiz/matrix.ts` (mục tiêu + bảng slot cho 40 và 20 câu), trường `kind` tùy chọn trong `QuizQuestion`, `QUIZ_MATRIX` trong `domains.ts` (không có mục = v1), test mới trong `quiz.test.ts` (tổng v2 và bảng slot cộng đúng), `npm run check:quiz-mix`, spec `docs/superpowers/specs/2026-11-26-quiz-matrix-v2.md` có phần nghiên cứu và nguồn. Mức độ v2 (40 câu): Remember 5 / Understand 8 / Apply 12 / Analyze 9 / Evaluate 6; loại câu (kind) là trục riêng, một loại nằm ở nhiều mức.
- **Ai quyết:** user chốt hướng (kết hợp khung trọng số cũ với câu hỏi dài hơn, "vì sao", "nếu thì sao"; bài lớn 40 câu, bài nhẹ 20 câu; áp dụng cho series mới, quiz cũ giữ nguyên). Con số do AI nghiên cứu và đề xuất.
- **Chưa chốt:** cho phép câu 3 đáp án (nghiên cứu nghiêng về 3 đáp án; cần đổi validator); chưa có quiz v2 nào trong repo này (series mới sẽ dùng).

## 2026-11-26 — Merge Wave B (PR #77) và xuất bản bài chứng khoán 2–7

- **Đã làm:** merge PR #77; nhánh `content/publish-stocks-2-7` bật `draft: false` cho `vietnam-stock-market-venues-open-account`, `vietnam-order-types-order-book-ato-atc`, `stock-fees-taxes-settlement-t2-vsd`, `shareholder-rights-dividends-corporate-actions`, `reading-financial-statements-investors-5-minutes`, `pe-pb-roe-valuation-ratios-in-context`. Repo không còn bài draft.
- **Ai quyết:** user ("duyệt và merge, tất cả đều publish hết").
- **Chưa chốt:** Wave C (bài 8–10: vĩ mô & ngành, margin & tâm lý, danh mục & DCA) chưa viết.

## 2026-11-26 — Bổ sung ảnh tài liệu & case thực tế từ VSDC, HOSE và BCTC FPT 2025 cho Bài 2–7

- **Đã làm:** Theo góp ý của user muốn mỗi ví dụ đều bám hình ảnh và số liệu thật ngoài đời để người đọc nắm sát thực tế, trên nhánh `feat/stocks-basics-wave-b` (PR #77) đã thay toàn bộ ảnh minh họa chung (giữ nguyên Hero Visual Metaphor đầu bài) bằng **14 ảnh chụp tài liệu chính thức Việt Nam** (≤ 1400px, đã kiểm tra sắc nét từng ảnh) và viết lại phần phân tích + SVG bám từng dòng thật:
  - **Bài 2–4 (Wave A):** Nhúng sơ đồ đặt lệnh T→T+2, bảng đơn vị lô 100 / bước giá / biên độ ±7%/±20%, bảng giờ phiên + quy tắc cấm sửa/hủy ATO/ATC & giữ thứ tự khi giảm khối lượng (`HTGD_Quy dinh can biet khi GDCK tren HOSE_T2.2026.pdf`), và thông báo chia cổ tức qua Thành viên lưu ký VSDC (`vsdc.vn/en/ad1/195957`).
  - **Bài 5 — Cổ tức & quyền:** Nhúng và phân tích từng dòng thông báo thật của VSDC cho `VNM` (18,5% = 1.850 đ/CP trên mệnh giá 10.000, ĐKCC 29/06/2026, trả 17/07/2026), Thuyết minh 24 BCTC kiểm toán FPT 2025 (15% CP thưởng + 2 đợt 10% tiền mặt + 10,26 triệu CP ESOP) và sự kiện kép `ABB` (thưởng 100:12 + quyền mua `MIRABB262` 100:50 giá 10.000 đ hiệu lực 14/12/2026–20/01/2027).
  - **Bài 6 — Đọc BCTC 5 phút:** Nhúng trực tiếp Báo cáo kiểm toán PwC Việt Nam (`HAN 4324`, 19/03/2026), Cân đối kế toán `Mẫu B 01` (Tiền `110` 10.522B + Tiền gửi `120` 29.631B = 40.153B vs Vay `320+338` 21.074B → +19.080B Tiền ròng), KQKD `Mẫu B 02` (Doanh thu 70.113B, Lãi gộp 25.889B) & Lưu chuyển tiền tệ `Mẫu B 03` (`CFO mã 20` +10.136B năm 2025 / +11.704B năm 2024) của FPT; cập nhật `SbP06BalanceSheetRadar` và `SbP06ProfitWaterfall` dùng số kiểm toán thật của FPT.
  - **Bài 7 — PE, PB & ROE:** Nhúng Thuyết minh 25 FPT 2025 (trừ 510,2B Quỹ KTPL kéo EPS từ 5.516 về 5.216 đ và điều chỉnh lùi EPS 2024 từ 4.944 xuống 4.292 đ sau đợt thưởng 222,2 triệu CP), bảng điểm nhấn 5 năm 2021–2025 (tính DuPont thật của FPT: biên 13,4% × vòng quay 0,88× × đòn bẩy 2,01× = ~23,6% ROE), và phân tích case thép `HPG` giai đoạn 2021–2023 (34.520B → 8.444B → 6.800B); cập nhật `SbP07EpsWelfareTrap` theo số thật Note 25 của FPT.
  - Kiểm thử lại đầy đủ: `post-check.sh` sạch trên cả 6 bài (`framing=0 hex=0 http=200 overlay=0 badIslands=0`), `figshot.sh` 3 SVG vừa sửa sạch trên light/dark EN/VI, `node --test src/utils/quiz.test.ts` (92/92 pass) và `npm run build` (108 trang) không lỗi.
- **Ai quyết:** User yêu cầu ví dụ trong bài dựa trên hình ảnh/case thật để phân tích sát thực tế. AI thu thập tài liệu chính thức, cắt ghép ảnh, viết lại phân tích & kiểm thử.
- **Chưa chốt:** Chờ user review & merge PR #77 trước khi triển khai Wave C (Bài 8–10, cũng áp dụng chuẩn case & ảnh tài liệu thật ngay từ đầu).

## 2026-11-26 — Merge Wave A (PR #76) & hoàn thành Wave B (Bài 5–7) series Chứng khoán cơ bản + 120 câu quiz

- **Đã làm:**
  - Merge PR #76 (`feat/stocks-basics-wave-a`) vào `main` và cắt nhánh `feat/stocks-basics-wave-b`, lập plan Wave B (`docs/superpowers/plans/2026-11-26-stocks-basics-wave-b.md`) + truth table Wave B trong spec.
  - Hoàn thành trọn vẹn 3 bài giữa (`draft: true`) cùng ảnh Wikimedia Commons, sơ đồ SVG, demo React và 120 câu quiz:
    - **Bài 5 — `shareholder-rights-dividends-corporate-actions`** (quyền cổ đông, ĐHĐCĐ, ngày GDKHQ vs ĐKCC T+2, công thức điều chỉnh giá tham chiếu cổ tức tiền mặt / cổ tức cổ phiếu / thưởng / phát hành thêm, thuế 5% cổ tức tiền mặt & bán CP thưởng): 3 ảnh Wikimedia Commons (`hero.jpg`, `agm-hall.jpg`, `stock-split-cert.jpg`), 6 sơ đồ SVG `SbP05*`, demo React `SbP05ExDateCalculatorDemo`, 3 hình quiz `Sbq05*` và 40 câu quiz (`domain: 'human'`).
    - **Bài 6 — `reading-financial-statements-investors-5-minutes`** (3 báo cáo BCTC trong 5 phút: KQKD, CĐKT, LCTT; đọc nhanh từ cuối lên ở LCTT trước KQKD; nhận diện 4 điểm đỏ lợi nhuận giấy / CFO âm kéo dài / phải thu & tồn kho phình to / ý kiến kiểm toán): 3 ảnh Wikimedia Commons (`hero.jpg`, `inventory-warehouse.jpg`, `audit-report.jpg`), 6 sơ đồ SVG `SbP06*`, demo React `SbP06StatementScannerDemo`, 3 hình quiz `Sbq06*` và 40 câu quiz (`domain: 'human'`).
    - **Bài 7 — `pe-pb-roe-valuation-ratios-in-context`** (Vốn hóa vs Giá CP, P/E chuẩn vs EPS pha loãng & bẫy chu kỳ, P/B vs ROE ngân hàng/chu kỳ, phân tách DuPont 3 biến, định giá gắn với tăng trưởng & bối cảnh ngành): 3 ảnh Wikimedia Commons (`hero.jpg`, `steel-mill.png`, `bank-hq.jpg`), 6 sơ đồ SVG `SbP07*`, demo React `SbP07ValuationContextDemo`, 3 hình quiz `Sbq07*` và 40 câu quiz (`domain: 'human'`).
  - Kiểm tra tự động `post-check.sh` trên cả 3 bài (`framing=0 hex=0 http=200 overlay=0 badIslands=0`) + kiểm tra trực quan toàn bộ 18 SVG qua `figshot.sh` (light EN, light VI, dark VI); sửa tên icon `DiagramIcon` hợp lệ (`ok`, `money`, `stack`) và rút gọn 2 nhãn tiếng Việt ở Bài 5; `node --test src/utils/quiz.test.ts` (92/92 pass) và `npm run build` (108 trang) sạch.
- **Ai quyết:** User chốt merge PR #76 rồi làm tiếp Wave B theo chuẩn Wave A (`draft: true`, `domain: 'human'`). AI thực hiện nội dung, hình ảnh, demo và kiểm thử.
- **Chưa chốt:** Chờ user review & merge PR Wave B trước khi triển khai Wave C (Bài 8–10); quyết định thời điểm gỡ `draft: true`.

## 2026-11-26 — Viết Wave A (Bài 2–4) series Chứng khoán cơ bản + 120 câu quiz ôn tập

- **Đã làm:** Trên nhánh `feat/stocks-basics-wave-a`, viết spec tổng cho Bài 2–10 (`docs/superpowers/specs/2026-11-26-stocks-basics-posts-2-10-design.md`), plan Wave A (`docs/superpowers/plans/2026-11-26-stocks-basics-wave-a.md`) và hoàn thành trọn vẹn 3 bài đầu (`draft: true`):
  - **Bài 2 — `vietnam-stock-market-venues-open-account`** (HOSE / HNX / UPCoM, VSDC lưu ký, tiểu khoản `.1` vs `.6`, mở tài khoản eKYC): 3 ảnh Wikimedia Commons (`hero.png`, `hose-building.jpg`, `hnx-building.jpg`), 6 sơ đồ SVG `SbP02*`, demo React `SbP02VenueExplorerDemo`, 3 hình quiz `Sbq02*` và 40 câu quiz (`domain: 'human'`).
  - **Bài 3 — `vietnam-order-types-order-book-ato-atc`** (Bảng điện, quy tắc 5 màu, đồng hồ phiên, ưu tiên Giá–Thời gian, khớp định kỳ ATO/ATC/PLO, bẫy lệnh MP): 3 ảnh Wikimedia Commons (`hero.jpg`, `trading-post.jpg`, `led-ticker.jpg`), 6 sơ đồ SVG `SbP03*`, demo React `SbP03OrderBookDemo`, 3 hình quiz `Sbq03*` và 40 câu quiz (`domain: 'human'`).
  - **Bài 4 — `stock-fees-taxes-settlement-t2-vsd`** (3 khoản phí mua–giữ–bán, thuế bán 0,1% thu cả khi lỗ, giá hòa vốn thật & ma sát xoay vòng, lịch T+2 trước 13:00, bẫy ứng trước tiền bán qua cuối tuần/Tết): 3 ảnh Wikimedia Commons (`hero.jpg`, `clearing-house.jpg`, `kcbot-board.jpg`), 6 sơ đồ SVG `SbP04*`, demo React `SbP04TradeCostDemo`, 3 hình quiz `Sbq04*` và 40 câu quiz (`domain: 'human'`).
  - Chạy `post-check.sh` (0 lỗi framing/hex/overlay/island) + kiểm tra trực quan 18 SVG qua `figshot.sh` (light EN, light VI, dark VI) và chỉnh 4 điểm chạm chữ tiếng Việt/label bar; `node --test src/utils/quiz.test.ts` (86/86 pass) và `npm run build` sạch.
- **Ai quyết:** User chốt chia 3 wave (Bài 2–4, 5–7, 8–10), gộp quiz chung từng wave và giữ chuẩn `draft: true` chờ duyệt. AI thực hiện nội dung, hình ảnh, demo và kiểm thử.
- **Chưa chốt:** Chờ user review & merge PR Wave A rồi triển khai tiếp Wave B (Bài 5–7) và Wave C (Bài 8–10); quyết định thời điểm gỡ `draft: true`.

## 2026-11-25 — Sửa ý lỏng ở 6 bài DDIA + nút menu bị đẩy khỏi màn hình trên điện thoại

- **Ai quyết:** user ("làm cái 1 và 2").
- **Sửa bài DDIA (2 agent Sonnet, mỗi agent 3 bài, mở nguồn kiểm từng ý; EN + VI):** đóng 2 danh sách "chưa sửa bài" ở entry quiz đợt 1 và đợt 3. Commit `385c69c` (trade-offs, sharding, transactions) và `fb4a292` (stream, unbundling, ethics + hình `EthicsIncidents` + quiz ethics set-04). Ý nào kiểm ra đúng thì giữ (Hex 7/11 và 2h40 đúng nguồn — "11th" là lỗi gõ của chính Hex; Photoroom có set `max_slot_wal_keep_size`; nghiên cứu giá xăng có bản JPE 2024).
- **Còn hở:** GDPR Art. 22 viết lại theo bản diễn giải + hiểu biết chung (EUR-Lex không tải được); mốc kết thúc 2019 của mô hình Hà Lan chưa xác nhận; caption "Python 3.15" ở bài transactions không kiểm được (script benchmark không có trong repo).
- **Nút Next che kết quả (ghi chú cũ):** đã được sửa từ `601e1b7`, chụp 360px xác nhận.
- **360px:** quét 24 trang backend (bài + quiz), EN/VI: không trang nào cuộn ngang. Tìm ra lỗi chung: ở màn < ~440px nút hamburger bị `overflow-x: clip` cắt khỏi màn hình (không mở được menu). Sửa `d495c09`: ≤480px thu nhỏ tên/nút, tên tự "…" nếu quá hẹp; kiểm 320/360/390px, menu mở được.
- **Chưa làm:** chữ trong hình quiz thu ~50% ở 360px (mọi quiz) — chưa sửa.

## 2026-11-25 — Quiz series backend: 12 bài × 8 bộ × 5 câu (480 câu)

- **Đã làm (nhánh `feat/backend-quiz`):** user chọn tiết kiệm: **6 agent Sonnet, mỗi agent 2 bài** (không agent brief riêng, không agent theo bộ); giữ 8 × 5 nhưng **hình chỉ khi cần** (40 hình `Bq*`, 2–4/bài). Brief chung `docs/superpowers/specs/2026-11-25-backend-quiz-authoring-brief.md`; 12 bài khai báo `code` trong `domains.ts`. Mọi câu `code-output`/tính toán có `verifiedBy` chạy thật (FastAPI 0.165, uvicorn, pyinstrument...); bài 8 dùng mô hình Python thay Redis (máy không có redis-server); bài 12 không chạy kubectl.
- **Kiểm tra:** validator `ok` cả 96 bộ, `node --test` 95 pass, build 108 trang (12 trang quiz backend). Agent tự chụp light EN + dark VI các bộ có hình; lead xem dark VI vài bộ bài 11–12.
- **Lỗi/ý lỏng trong bài gốc (agent phát hiện; ĐÃ SỬA theo yêu cầu user "sửa luôn", commit `8264014` bài 1/2/3/6/8/9 và `6db88d1` demo bài 4/10 chạy lại capture, 2 câu quiz dựa trên hành vi cũ viết lại thành tình huống độc lập):**
  - Bài 1: link nguồn Facebook trả 404 (đúng: `engineering.fb.com/2021/10/05/networking-traffic/outage-details/`); "lệnh bảo trì rút BGP" không đúng chữ Meta (lệnh làm đứt backbone, DNS tự rút BGP); "6 giờ", đầu đọc thẻ, "5 tỷ request" không có trên trang Meta.
  - Bài 2: giải thích header `allow` của 405 lỏng (FastAPI chỉ liệt kê method của route khớp đầu tiên).
  - Bài 3 mục 2: nói handler `Exception`/`try/except` nuốt 422 thành 400/500 — chạy thật thì vẫn 422; chỉ handler `RequestValidationError` đổi được.
  - Bài 4: demo `p04_depends.py` đếm `_next_id` trong service tạo mới mỗi request → hai POST đều ra `C-1`, ghi đè; mục 4 dùng `fake.records[...]` (dict) với fake dạng list.
  - Bài 6: ý "handler `def` vẫn phản hồi khi loop bị chặn" — đo thật `/health` `def` cũng kẹt 9,76 s.
  - Bài 8: lock `EX 5` nhưng route chỉ chờ ~2 s → 3 s đầu sau khi holder chết trả 503 (bài chưa nói); đổi `lpush`→`rpush` biến queue thành stack.
  - Bài 9: công thức p95 là một kiểu nearest-rank, không phải định nghĩa duy nhất.
  - Bài 10: regex `_SECRET` không che token sau `Bearer`, bỏ sót `pwd=`; câu "thread mới context rỗng" rộng quá (`asyncio.to_thread` có copy context).
- **Chưa chốt:** chưa kiểm 360px; chưa xem ảnh từng câu của mọi bộ.

## 2026-11-25 — Xuất bản bài backend 8–12 (series đủ 12/12 trên site)

- **Đã làm (nhánh `content/publish-backend-8-12`):** `draft: true` → `false` cho `backend-caching-queues`, `backend-testing-strategy`, `backend-observability`, `backend-performance-p99`, `backend-production-deploy`. Repo không còn bài draft nào.
- **Ai quyết:** user ("cho nó hiện hết luôn").

## 2026-11-25 — Wave D series backend: bài 11–12 (draft) — series đủ 12/12

- **Đã làm (nhánh `feat/backend-wave-d`, gộp từ 2 worktree `backend-post-11`, `backend-post-12`, mỗi bài 1 agent Sonnet):**
  - **Bài 11 (`backend-performance-p99`):** hook SoundCloud (8/2026, một dòng log làm p99 ~48 ms → ~18 ms; lead đã mở nguồn đối chiếu). Demo `p11_*` thật trên M2: p99 817 ms dù p50 30 ms (1/40 call chậm), loop bị chặn đẩy `/health` p99 lên 278 ms, profile bằng pyinstrument (py-spy cần root trên macOS, bài ghi rõ), timeout 0,25 s → 504, gate 8 in-flight trả 503 + `Retry-After`, locust. 11 hình `BeP11*`, ảnh bìa locust thật.
  - **Bài 12 (`backend-production-deploy`):** hook Knight Capital (SEC order). Demo `p12_*`, Dockerfile multi-stage non-root (258 MB vs 1,7 GB), manifest K8s chạy thật trên cluster `kind` local (KUBECONFIG riêng, không đụng cluster công ty, đã xoá cluster). Rolling update: không probe 67/351 lỗi, có readiness 0/548, đủ manifest 0/523. `docker stop` vs `kill` vs shell PID 1. 11 hình `BeP12*`.
- **Lead review:** bắt hook bài 11 ban đầu trùng bài 6 (Cloudflare 2019) → agent đổi sang SoundCloud. Xem dark VI `BeP12Rollout`, `BeP12Errors` (tổng cột = 67, khớp capture). Build 91 trang, `node --test` 71 pass, code trong bài khớp byte với `demo/` (agent chạy).
- **Chưa chốt:** Knight Capital cũng là hook của bài DDIA `encoding-and-schema-evolution` (góc khác: cờ bị dùng lại) — chờ user quyết giữ hay đổi; chưa chạy humanizer cho VI; số chương sách Lubanovic chưa kiểm; `preStop` không tái hiện được race trên kind 1 node (bài nói thẳng). 2 bài giữ `draft: true`.

## 2026-11-25 — Series backend: vẽ bù hình cho bài 1–10 (+49 sơ đồ)

- **Vấn đề (user phát hiện):** bài backend ít hình. Đo phần EN: khoảng 6 sơ đồ/bài (plan ghi trần "4–6") so với khoảng 15 ở DDIA; 8/10 bài không có hình ở phần hook; khối code/terminal nhiều nhưng không giải thích khái niệm.
- **Ai quyết:** user chọn "nâng mức + vẽ bù 1–10". Plan backend đổi rule hình thành khoảng 1 sơ đồ mỗi 200–250 chữ (10–12/bài), không đoạn nào quá 4 đoạn văn không hình, hook phải có hình.
- **Đã làm (nhánh `feat/backend-more-figures`, 10 agent Sonnet, mỗi bài 1 agent):** chỉ thêm hình, không sửa văn, không thêm số liệu ngoài bài. Bài 1: 6→9, bài 2: 6→14, bài 3: 6→11, bài 4: 5→8, bài 5: 6→11, bài 6: 6→11, bài 7: 6→9, bài 8: 6→10, bài 9: 6→13, bài 10: 6→12. Hook nào cũng có hình (dòng thời gian sự cố thật).
- **Sửa công cụ:** `scripts/figures/figshot.sh` nhận `FIGSHOT_TAG` (trang tạm riêng) vì nhiều agent chung worktree chụp nhầm hình của nhau.
- **Lead review:** đọc ảnh dark VI của hình mới bài 2 (một phần), 3, 4, 5, 9; sửa `BeP02CaseLifecycle` (201 Created không tô đỏ) và `BeP09E2ESteps` (nhãn bước 5 tràn ô). Build 91 trang, `node --test` 71 pass, `post-check.sh` sạch cả 10 bài (agent chạy).
- **Chưa chốt:** hình mới bài 1, 6, 7, 8, 10 chỉ do agent tự xem (dark VI có bài chưa xem hết); chưa kiểm 360px.

## 2026-11-25 — Quiz: câu tính toán không bắt buộc

- Khang quyết: không phải tình huống nào cũng cần câu tính số liệu. Chỉ thêm khi tình huống thật sự xoay quanh một con số; bộ về phán đoán, thiết kế, đạo đức có thể không có câu tính nào.
- Đã sửa: `specs/2026-11-20-ddia-quiz-design.md`, rule 10 của `specs/2026-11-20-ddia-quiz-authoring-brief.md` (bỏ luôn nhãn "illustrative" cũ), bước brief trong plan các bài còn lại.

## 2026-11-25 — Quiz DDIA đợt 3: stream, unbundling, ethics (3 bài × 8 bộ × 5 câu) — xong cả series DDIA

- **Đã làm (nhánh `feat/ddia-quiz-wave-3`, cắt từ `main`):** 3 agent Sonnet soạn brief `docs/superpowers/specs/2026-11-25-ddia-quiz-authoring-brief-{stream,unbundling,ethics}.md`; 24 agent Sonnet (mỗi agent 1 bộ + 1 figure), chạy tối đa ~10 cùng lúc. 120 câu, 24 figure mới. Khai báo 3 bài `code` trong `domains.ts` (đặt ngay dưới dòng `// DDIA series` để không đụng dòng của đợt 2 khi merge).
- **Lead review:** đọc 3 brief, thêm mục "Cross-post guard" vào brief stream vì set 01 (dual write PostgreSQL → Elasticsearch) và set 07 (replay join theo tỷ giá) trùng với brief unbundling. Validator `ok` 24 bộ; đọc ảnh dark VI cả 24 bộ. Sửa: `DeployGapBuckets` (icon đặt như góc trên-trái nên bị cắt mép trái), `LostReplyRetry` (chữ "Mất sóng" sát icon), `LedgerReconcile` + `OffsetGuardReplay` + `DualViewCutover` (số VI viết kiểu EN), 21 dòng `vi` trong JSON đổi `50,000` → `50.000` (công thức trong backtick có số thập phân giữ nguyên).
- **Sửa chung (commit riêng):** `.quiz-questions` thêm `grid-template-columns: minmax(0, 1fr)`; trước đó một dòng code dài trong câu hỏi kéo rộng cả cột câu hỏi, đáp án bị cắt bên phải (ảnh hưởng mọi quiz có code dài, không riêng đợt này).
- **Ai quyết:** user ("chạy tiếp đợt 3"). Bài ethics khai báo `code` (nói về cách kỹ sư xây hệ thống dữ liệu) — AI quyết, chờ user xác nhận.
- **Kiểm tra:** `node --test` 65 pass, build 77 trang. Chưa xem ảnh từng câu q1–q5 của mọi bộ, chưa kiểm 360px.
- **Lỗi/ý lỏng trong bài gốc (agent brief phát hiện, chưa sửa bài):** stream: chú thích hình Flink gọi event 12, 17 là trễ nhưng hình không có event trễ; watermark "earlier than t" vs Flink "at or before t"; tombstone Kafka bị xóa sau `delete.retention.ms`, không phải "khi đã lan truyền"; Pub/Sub xếp vào nhóm AMQP/JMS chưa kiểm. Unbundling: EN nói VisiCalc, VI nói Excel; VI có thêm một câu trích mà EN không có; "Stripe yêu cầu UUID" không có trong nguồn; RFC 9162 là Experimental. Ethics: ProPublica nói "hơn 7.000" bị cáo, bài ghi 10.000; câu trích Schneier "poor civic hygiene" không tìm thấy trong bài luận được dẫn; VI đoạn Amazon ("để nhận ra nam giới") khác EN; VI GDPR Art. 22 mạnh hơn EN; chi tiết vụ Hà Lan (hai quốc tịch, số tiền) không có trong trang Amnesty được dẫn; nghiên cứu giá xăng là working paper CESifo 2020, không phải "JPE 2024".
- **Chưa chốt:** PR #69 (đợt 2) và PR đợt 3 chờ user merge; `domains.ts` hai nhánh sửa khác chỗ. CHANGELOG và file plan sẽ xung đột nhẹ với đợt 2 (cùng chèn entry đầu file / cùng sửa dòng checkbox) — giữ cả hai khi merge.

## 2026-11-25 — Quiz DDIA đợt 2: trouble, consensus, batch (3 bài × 8 bộ × 5 câu)

- **Đã làm (nhánh `feat/ddia-quiz-wave-2`):** 3 brief `docs/superpowers/specs/2026-11-25-ddia-quiz-authoring-brief-{trouble,consensus,batch}.md`, 24 bộ câu hỏi (120 câu), 24 figure SVG mới; khai báo 3 bài `code` trong `domains.ts`. Một phiên trước soạn xong nhưng chưa commit; phiên này kiểm, sửa và commit (mỗi bài 1 commit).
- **Lead review:** validator `ok` cả 24 bộ; chụp 72 ảnh (light EN, light VI, dark VI), đọc đủ 24 ảnh dark VI + vài ảnh light EN. Sửa 2 hình: `TimeoutSweep` (nhãn "100 ms" đè đường RTT rơi xuống ở giây 2,6 → dời vào giữa vùng nghẽn; icon node đè dòng chữ thứ hai → thu nhỏ, dời lên), `PipeSortSpill` (chữ `awk` / `sort -S 8M` sát icon → lùi 4px).
- **Ai quyết:** user ("làm hết luôn").
- **Kiểm tra:** `node --test` 65 pass, build 77 trang.
- **Chưa chốt / yếu:** chưa xem từng câu q1–q5 (`--questions`) và 360px; vài icon trong `RaftTermElection` hơi lấn mép ô (nhỏ, để nguyên). Lead chưa mở lại nguồn của từng hook (GitHub 21/10/2018, Cloudflare leap second 2017, Jepsen etcd 3.4.3, LinkedIn Venice...); dựa vào `ref` agent đã ghi. Đợt 3 (stream, unbundling, ethics) chưa bắt đầu.

## 2026-11-25 — Xuất bản 7 bài draft sẵn sàng (Backend 5–7, Go 20, AI Trading 1–3)

- **Đã làm (branch `content/publish-ready-drafts`):** bật `draft: false` cho 7 bài đã hoàn thiện trên `main`: Backend Wave B (`backend-database-access-layer`, `backend-async-concurrency-workers`, `backend-auth-oauth2-jwt`), Go bài 20 (`go-interview-questions-output-live-coding` — chốt trọn bộ 20/20 bài series `golang`), và 3 bài đầu AI Trading (`ai-trading-the-market`, `ai-trading-signals`, `ai-trading-data` kèm kích hoạt 3 trang quiz tương ứng + card series `ai-trading` và category `ai`).
- **Ai quyết:** user yêu cầu hoàn tất luôn cả 4 đầu việc (trong đó có xuất bản các bài draft đang chờ).
- **Kiểm tra:** `npm run build` 85 pages (từ 74 → 85: +7 bài, +3 trang quiz AI Trading, +1 category `/blog/category/ai/`), `node --test` 59/59 pass; kiểm toàn bộ link nội bộ trong 7 bài đều trỏ tới bài đã xuất bản.
- **Chưa chốt:** PR chờ user merge vào `main`.

## 2026-11-25 — Wave C series backend: hoàn tất bài 8–10 (draft)

- **Đã làm (nhánh `feat/backend-wave-c`, tổng hợp từ 3 worktree `backend-post-08..10`):**
  - **Bài 8 (`backend-caching-queues`):** viết hoàn chỉnh phần bài song ngữ EN/VI theo đúng công thức series (`voice.md`, DDIA split rule trỏ sang `/blog/replication-when-copies-disagree/`, hook bài báo NSDI 2013 *Scaling Memcache at Facebook* giảm tải từ 17.000 xuống 1.300 query/s nhờ lease); dựng container Redis 7.4.1 chạy thật toàn bộ 6 file `demo/p08_*.py` (`p08_redis`, `p08_cache`, `p08_drive`, `p08_jobs`, `p08_jobs_app`, `p08_worker`) và cập nhật 5 sơ đồ dữ liệu `BeP08*` khớp 100% capture thật (`98.5 ms` vs `4.2 ms`, `assign-stale` vs `assign`, 20 vs 1 DB read single-flight, backoff `C-BAD` + DLQ, `forget`/`naive`/`once` dưới `kill -9`).
  - **Bài 9 (`backend-testing-strategy`):** gom từ worktree `backend-post-09` (37 tests trong `demo/tests_p09/` qua 4 tầng `unit`/`api`/`contract`/`e2e`, `p09_weak_tests`, `p09_burst` p95 load check, 6 sơ đồ `BeP09*`, ảnh bìa Swagger OpenAPI + hero NASA test dummies).
  - **Bài 10 (`backend-observability`):** gom từ worktree `backend-post-10` (hook sự cố Cloudflare 18/11/2025, `p10_logs`/`redact`/`middleware`/`metrics`/`cardinality`/`tracing`/`spans` trên `clue-api` + `evidence-lab`, 6 sơ đồ `BeP10*`, ảnh bìa `/metrics` Prometheus + hero phòng điều khiển San Onofre 1968).
  - Cập nhật `demo/README.md` cho toàn bộ file `p08_*`, `p09_*`/`tests_p09/*`, `p10_*`.
- **Ai quyết:** user yêu cầu hoàn tất Wave C và mở PR; số liệu capture bài 8 được chạy lại thật hôm nay trên Redis 7.4.1 và đồng bộ vào `BeP08*`.
- **Kiểm tra:** `npm run build` (74 pages) + `node --test` (59/59 pass); toàn bộ 18+30+34 fence Python trong bài 8–10 khớp byte-for-byte với `demo/`; `post-check.sh` trên dev server kiểm 0 lỗi framing, 0 hex cứng, HTTP 200, 0 badIslands.
- **Chưa chốt:** 3 bài giữ `draft: true` chờ user đọc duyệt trước khi bật xuất bản; Wave D (bài 11–12) tiếp theo sau Wave C.

## 2026-11-24 — Dọn nhãn "minh họa" khỏi hình và bài blog; sửa nút Next; thay 2 câu quiz trùng

- **Đã làm (3 PR, mỗi việc một nhánh):** (1) `fix/quiz-next-button` (#64): nút Next trên trang quiz không còn `sticky`, hết đè lên dòng "Correct answer". (2) `fix/quiz-duplicate-cases` (#65): thay s02q4 (giờ hỏi vốn hóa không phải tiền mặt công ty đang giữ) và s08q3 (tiền đi từ người mua sang người bán, lợi nhuận FPT không đổi) vì trùng s03q5 và s03q3. (3) `chore/drop-illustrative-labels`: bỏ các nhãn "illustrative / minh họa / số bịa / made-up" trong chữ hiển thị của ~115 file (hình SVG, demo, 6 bài blog); số bịa thì nêu giả định trong câu ("Giả sử ..."). Không sửa comment code, không đụng AnimatedFlow / DemoFrame / DiagramIcon, giữ EN và VI đồng bộ. Hai hình bị xóa phần tử chú thích (`StorageBVectorSpace`, `MarketLimitQueue`; `StorageBitcask` bỏ nhãn "example values"); `MarketLimitQueue` thu viewBox 430 → 400.
- **Ai quyết:** user ("Làm đi" sau khi AI nêu 3 việc tồn đọng). AI chia 7 nhóm file cho 7 agent Sonnet, lead tự grep kiểm lại và bắt thêm 4 chỗ cùng kiểu (`TxSsiFlow`, `GoP09Semaphore`, `StorageBitcask`, dòng EN của bài replication).
- **Kiểm tra:** `node --test` 59 pass, build 74 trang. Chụp thật: hình MarketLimitQueue (quiz ai-trading set 07), set-08 stocks. Chưa chụp lại từng hình trong ~100 component; chưa kiểm dark mode / 360px.
- **Chưa chốt:** giữ lại những chỗ "minh họa" là danh từ thường (ảnh minh họa, "Minh họa UI") và câu nói rõ nguồn ("Panel dưới minh hoạ cách sửa đó; bài gốc không cho thấy code nội bộ của Starbucks"). `GoContextCancelDemo` và `GoGenericsStencilDemo` bản VI giờ là "Code Go" còn EN là "Go Source Trace" (hai ngôn ngữ lệch nhẹ). Các brief quiz cũ trong `docs/superpowers/specs/*authoring-brief*` vẫn nhắc `context.illustrative` (lịch sử, cờ đó đã bị xóa).

## 2026-11-24 — Quiz: câu hỏi đánh giá kết quả AI chỉ cho bài về code

- **Đã làm (nhánh `chore/quiz-ai-track-by-domain`, spec `docs/superpowers/specs/2026-11-24-quiz-ai-track-by-domain.md`):** thêm `QuizDomain` (`code` | `human`) và `src/data/quiz/domains.ts` (mỗi bài có quiz phải khai báo). `validateSet(set, anchors, domain)`: bài `human` cấm `track: ai`, type `ai-review` / `ai-advice` / `code-output` và mọi stem/đáp án nhắc AI/LLM/ChatGPT/Claude...; bài `code` cấm `track: case`. Track mới `case` = tình huống thật tự đánh giá bằng kỹ năng đó (đọc số liệu, chọn cách xử lý, chỉ ra lỗi suy luận của người). Test tổng 8 bộ theo lĩnh vực: `interview 20 + ai 20` (code) hoặc `interview 20 + case 20` (human). Thêm dòng quy ước vào `AGENTS.md`, ghi chú sửa đổi vào spec thiết kế quiz.
- **Ai quyết:** user (bài về kỹ năng con người như cổ phiếu, UX/UI không nên có câu đánh giá kết quả AI; thay bằng loại câu hỏi khác). AI chọn tên track `case` và danh sách lĩnh vực.
- **Quiz cổ phiếu viết lại:** `what-is-a-stock-ownership-dividends` thay 20 câu `ai` bằng 20 câu `case` (8 agent Sonnet, mỗi bộ 1 agent; phép tính đều có `verifiedBy` chạy bằng Python; context set-08 bỏ "AI factories"). Giờ 20 `interview` + 20 `case`, 4 câu `multi`, không còn chữ AI. Bỏ `PENDING_REWRITE`. Validator khớp "AI" phân biệt hoa thường vì tiếng Việt "ai" nghĩa là "who" (lỗi này agent phát hiện và đã sửa).
- **Tình huống quiz (user, 24/11):** thẻ "Tình huống" quá dày chữ và cột trái trống. Thêm `QuizContext.astro` (mỗi dòng một đoạn, `• ` thành danh sách có thụt lề); viết lại 8 context quiz cổ phiếu thành case thật / vấn đề người đọc gặp ngoài đời, mỗi con số một dòng (không thêm sự thật mới); quy tắc ghi vào spec + AGENTS.md. Quiz DDIA/AI trading chưa viết lại context theo định dạng này (vẫn hiển thị được, là một khối chữ).
- **Ai quyết:** user chốt series ai-trading giữ `code`, và bảo viết lại quiz cổ phiếu; không hiển thị domain/track lên UI.
- **Kiểm tra:** `node --test` 59 pass, build 74 trang. Chưa xem các câu mới trên trang thật (light/dark, EN/VI, 360px).
- **Chưa chốt / yếu:** vài câu `case` gần trùng nhau giữa các bộ vì mỗi agent chỉ thấy bộ của mình: s03q3 và s08q3 cùng phép tính "2.000 cổ phiếu Vinamilk × lợi nhuận mỗi cổ phiếu"; s02q4 và s03q5 cùng lỗi "Vinamilk lãi nhiều hơn nên mỗi cổ phiếu lãi nhiều hơn". Ý lỏng trong bài gốc: "cổ tức cao nhất từ 2018" của Vinamilk không kiểm chứng được từ bài. Series UI/UX và stocks-basics bài sau chưa có quiz; khi làm phải khai báo `human` trong `domains.ts`.

## 2026-11-24 — Quiz DDIA đợt 1: trade-offs, sharding, transactions (3 bài × 8 bộ × 5 câu)

- **Đã làm (nhánh `feat/ddia-quiz-wave-1`, plan `docs/superpowers/plans/2026-11-24-ddia-quiz-remaining-posts.md`):** 3 agent Sonnet soạn brief riêng từng bài (8 kịch bản, tên figure, danh sách anchor), rồi 24 agent Sonnet song song, mỗi agent 1 bộ + 1 figure SVG. 120 câu, 24 figure mới, 24 `verifiedBy` chạy bằng Python. Mỗi bài 1 commit.
- **Ai quyết:** user ("hoàn thành bộ câu hỏi cho tất cả các bài" DDIA; chọn 8 bộ/bài, chia 3 đợt, mỗi đợt 1 PR). Chủ đề từng bộ do agent soạn brief chọn.
- **Kiểm tra:** validator `ok` cả 24 bộ, `node --test` 53 pass, build 74 trang. Agent tự xem ảnh light EN / dark VI / từng câu; lead không xem lại từng ảnh (tiết kiệm token). Một số ảnh chụp trước lần sửa cuối của agent: sharding 04 (light VI, q1–q4), sharding 05 (q5), trade-offs 06 (nhãn VI), sharding 08 (cách xuống dòng đáp án).
- **Lỗi/ý lỏng trong bài gốc phát hiện khi soạn quiz (chưa sửa bài):** trade-offs: Hex ngày 7/11 vs 11/11 và "2 giờ 40 phút" mâu thuẫn nguồn; Photoroom "set `max_slot_wal_keep_size`" nguồn chỉ khuyến nghị; "tiết kiệm $1,9 triệu/năm" là chênh run-rate, bỏ qua tiền phần cứng và S3 còn lại. Sharding: Discord "static 10-day windows" và khóa chính chính xác không có trong nguồn; `@everyone` chỉ là giả định; Slack không nhắc VTGate, "thousands of idle hosts" không có trong nguồn; Notion "zero downtime" lỏng hơn nguồn; Bieber 3% và Meta Shard Manager không nguồn; EN "Cyber Monday" vs VI "Black Friday"; EN/VI khác nhau ở dải `T–Z`; consistent hashing "chuyển ~25%" chỉ gần đúng (mô phỏng 21%). Transactions: bảng SSI nói read-only "không bao giờ abort" (PostgreSQL vẫn có thể, trừ `READ ONLY DEFERRABLE`); bullet double-spending gán write skew cho Flexcoin/Poloniex nhưng nguồn chỉ nói racing check-then-debit; Starbucks 15 + 5 USD không giải thích cơ chế; chú thích benchmark "Python 3.15" cần kiểm.
- **Chưa chốt:** PR chờ user merge. Nút "Next" dính đáy có thể che dòng kết quả ở Q4/Q5 (2 agent độc lập thấy) — chưa xác minh là lỗi trang chung. Đợt 2 (trouble, consensus, batch) và đợt 3 (stream, unbundling, ethics) chưa bắt đầu.

## 2026-11-23 — Wave B series backend: viết bài 5–7 (draft)

- **Đã làm (branch `feat/backend-wave-b`, 3 agent Sonnet song song mỗi bài 1 worktree):** **Bài 5** `backend-database-access-layer`: hook Val Town post-mortem (31/12/2024, pool không timeout, 6 giờ 49 phút); `SqlCaseRepository` sau seam bài 4 (service không đổi), session-per-request bằng dependency `yield` (commit/rollback), `scope="function"`, pool cạn → `QueuePool` timeout, N+1 21 vs 2 query, `create_all` không phải migration; DDIA split khai báo 1 lần. **Bài 6** `backend-async-concurrency-workers`: hook Cloudflare 2/7/2019; `time.sleep` trong `async def` 10,05 s vs 1,06 s, bẫy `requests` trong async, GIL + `ProcessPoolExecutor`, `--workers 3` mỗi process một bộ đếm, `BackgroundTasks` mất khi `kill -9`. **Bài 7** `backend-auth-oauth2-jwt`: hook USPS/Krebs 2018 (60 triệu user); Argon2id vs sha256, session vs JWT khi logout, `OAuth2PasswordBearer` + PyJWT (401/expired/tampered/`alg=none`), scope → 403, BOLA → 404. 20 file demo `p05–p07_*` (thêm vào `demo/README.md`), 18 sơ đồ `BeP05–07*`, ảnh bìa chụp thật, hero ảnh public domain.
- **Controller review:** agent không đọc được ảnh (hook `rtk`) → lead tự xem từng lát figshot (JPEG nhỏ). Bắt và sửa: bài 6 hình workers ghi pid `48989` **bịa** (không có trong capture) → đổi thành "never answered"; bài 6 2 nhãn VI chưa dịch trong cây quyết định; bài 5 chú thích "ô nhỏ ở 0 s" mà ô không nhìn thấy → bỏ; alt ảnh hero của cả 3 bài mô tả sai ảnh (tả theo tiêu đề Commons, không theo ảnh) → viết lại theo ảnh thật. Kiểm nguồn 3 hook khớp (Val Town kể đúng nguyên nhân đã đính chính). Sửa thêm dấu `>>>>>>>` sót trong `public/icons/flow/README.md` từ lần merge wave A.
- **Ai quyết:** user ("làm 3 bài tiếp theo"); chọn nội dung từng bài do agent theo brief.
- **Kiểm tra:** build + 47 test sạch; mọi fence python khớp byte `demo/*.py`; không link gãy; `post-check.sh` sạch cả 3 bài; secret JWT trong demo là giá trị giả đọc từ env.
- **Chưa chốt:** 3 bài `draft: true` chờ user đọc; PR #55 (publish bài 2–4) chờ user merge (lệnh merge của AI bị chặn); wave C (8–10) sau khi user duyệt wave B.

## 2026-11-23 — Xuất bản bài 2–4 series backend

- **Đã làm (branch `content/publish-backend-2-4`):** flip `draft: true` → `false` cho `backend-rest-api-design`, `backend-validation-schemas`, `backend-layered-architecture`. Build 68 → 71 pages, 47 test pass; không bài nào link tới bài backend chưa xuất bản.
- **Ai quyết:** user ("Public các bài còn lại").
- **Chưa chốt:** wave B (bài 5–7) bắt đầu ngay sau entry này.

## 2026-11-22 — Sửa bài stocks post 1 sau khi PR #20 đã merge: cơ chế EPS kiểm toán sai

- **Bối cảnh:** PR #20 (nhánh `feat/stocks-basics-post1`) được merge vào main trong lúc session còn đang chạy fix wave — main lên live với bản sai ở mục 2: bài giải thích EPS kiểm toán FPT 5,216 thấp hơn phép chia đơn giản ≈5,504 là do "weighted-average share count + cổ tức cổ phần 15% phát hành giữa năm" — **sai chiều** (weighted-average 1,699,740,091 thấp hơn end-count 1,703,507,121 nên chỉ làm EPS cao hơn ≈5,516). Cơ chế thật (Note 25 BCTN FPT 2025): EPS = (9,376,127,629,501 − 510,167,707,669 trích quỹ khen thưởng và phúc lợi) ÷ weighted-average 1,699,740,091 ≈ 5,216.
- **Đã làm (fix `8eb3869`, đã qua re-review scoped):** sửa parenthetical mục 2 EN+VI về cơ chế trích quỹ khen thưởng & phúc lợi; thêm note đối xứng cho EPS kiểm toán Vinamilk (generic, không bịa số); quiz set-03 context + `s03q2.whyRight` EN+VI theo cơ chế đúng; quiz set-01 s01q4 đổi claim bịa "55,000 VND" → "≈5,500 VND" để framing "sai 1,000x, rơi 3 số 0" đúng chính xác cả hai chiều. Gate: build sạch (59 trang sau khi sync main — 8 bài Go publish + backend series từ PR #18/#19), `node --test` 41 pass, post-check 0 lỗi.
- **Ai quyết:** final whole-branch review bắt fix (Critical/Important); user đã tự merge PR #20 ngoài session (cùng lúc đó một session khác cũng mở PR #18, #19).
- **Chưa chốt:** `demo/__pycache__/trace_demo.cpython-313.pyc` bị track nhầm theo PR backend series — nên gitignore + untrack (việc riêng); `.nav-actions` tràn ~44px ở 360px (site-wide, cũ); bài 2 series stocks-basics.

## 2026-11-23 — Mang fix EPS mồ côi từ phiên 22/11 lên main

- **Bối cảnh:** sau khi bài 1 đã publish (entry 2026-11-22), nhánh local `feat/stocks-basics-post1` còn sót 1 commit fix `8eb3869` (23:06 ngày 22/11) chưa lên main — server restart giữa phiên nên không kịp push. Fix sửa: giải thích EPS kiểm toán (EN+VI) — thấp hơn phép chia đơn giản vì tính trên lợi nhuận sau khi trích quỹ khen thưởng/phúc lợi + weighted-average share count nhỏ hơn (bản cũ chỉ nêu weighted-average + cổ tức 15%, thiếu trích quỹ); bổ sung chú thích cùng loại cho EPS kiểm toán của Vinamilk; chỉnh framing độ lớn số trong quiz set-01/set-03.
- **Đã làm (nhánh `fix/stocks-post1-eps-framing`, cherry-pick `8eb3869` → `5e9eccb`):** cherry-pick sạch, không conflict với các commit review đã merge.
- **Ai quyết:** AI (AGENTS flow: công việc đã commit nhưng chưa merge → đưa lên PR, đợi user merge).
- **Kiểm tra:** `npm run build` 60 pages sạch, `node --test` 47/47 pass, fix xuất hiện trong trang build (2 chỗ EN/VI).
- **Chưa chốt:** viết tiếp bài 2 `vietnam-stock-market-venues-open-account`.

## 2026-11-24 — Bìa sách series v2: ảnh thật, tiêu đề lớn, màu nhấn theo series

- **Quyết định (user, sau nhiều vòng dựng mẫu HTML → PNG, tham khảo bìa Kurose & Ross):** một layout cho cả 6 series — ảnh thật phủ kín bìa, tiêu đề lớn ở đầu bìa (Noto Sans 600, **từ chủ đề** như "AI", "Go", "Backend" tô màu series), một đường kẻ mảnh, phụ đề một dòng, tên "Khang Nguyen" góc dưới bên phải (cùng font/cỡ/độ đậm với phụ đề). Chữ trên mặt bìa **chỉ tiếng Anh** (user yêu cầu) — ngoại lệ so với quy tắc `{ en, vi }`, chỉ áp cho mặt bìa; credit/pitch vẫn song ngữ. Chọn kiểu nhấn bằng màu, không phải cỡ chữ.
- **Ảnh (đều thật, từ Wikimedia Commons, ghi đủ credit):** UI Design = cầu thang xoắn Bauhaus Weimar (CC BY-SA 3.0); Data Systems = ổ cứng mở nắp (PD); Go = quân cờ vây (CC BY-SA 4.0); Stock Basics = sàn NYSE đen trắng (PD); Backend = rack IBM cáp xanh/vàng (CC BY 3.0); AI Trading = Robonaut đối mặt phi hành gia (PD). Tên bìa Data Systems đổi thành "Data Systems Under Pressure" (chỉ trên bìa, `series.title` giữ nguyên).
- **Đã làm (nhánh `feat/series-covers-v2`, plan `docs/superpowers/plans/2026-11-24-series-covers-v2.md`):** 6 ảnh vào `src/assets/series/cover-*.jpg` (max 1600px); `SeriesCoverArt` thêm `title {lead?, accent, rest?}`, `tagline`, `hue`, bỏ `subtitle`/`imprint`, khai báo `credit.origin?`; `BookCover.astro` viết lại (giữ gáy, mép trang, nghiêng phối cảnh; thumbnail `sm` chỉ hiện tiêu đề); xóa 6 ảnh bìa cũ không còn dùng.
- **Kiểm tra:** `npm run build` 60 pages sạch, `node --test` 47/47 pass; xem mắt 6 trang `/blog/series/<id>/` và thumbnail ở blog index (desktop, light).
- **Chưa chốt / chưa kiểm:** chưa kiểm 360px thật và dark mode bằng trình duyệt thật (headless không ép được viewport hẹp; bìa là vật thể giữ nguyên màu ở cả 2 theme); ảnh Backend/UI dọc 1600×2400 khá nặng (0.8–1.4MB), có thể nén thêm nếu cần; số `position` từng ảnh có thể tinh lại.

## 2026-11-23 — Series Go: bỏ mục "Coming from Java, Python or JavaScript"; sửa review đợt 4 (bài 11, 12, 13, 16, 17)

- **Đã làm (branch `fix/go-drop-language-comparison`):** xoá mục so sánh với Java/Python/JS (bảng + đoạn "khác biệt lớn nhất", cả EN lẫn VI) ở 10 bài Go 1–10, tổng 20 mục. Giữ lại 3 đoạn ngắn chỉ nói về Go: hướng dẫn đọc của bài concurrency patterns, "goroutine không cần `await`, không có handle" (bài goroutines), "Go không có `assert`, `go test` có sẵn" (bài testing). Description bài 4 bỏ cụm "coming from Java, Python or JavaScript". Spec + plan series Go và 2 brief agent (`.superpowers/sdd/.../common-post-context.md`, `rewrite-common-context.md`) đổi quy ước: người đọc chỉ cần biết lập trình căn bản, không bài nào có mục/bảng so sánh ngôn ngữ.
- **Sửa review đợt 4 (commit trên từng nhánh `feat/go-post-NN-rewrite`, chưa push):** bài 17: `httpDur :=` ở package scope (không compile), `popcnt(0xdeadbeef)` fold ra 24 chứ không phải 46, dòng `benchmark.go` L480–L491, `r.Pattern` từ Go 1.23, `HeapInuse = objects + unused`, issue #14813 chạy 2e9 lượt. Bài 16: bảng tần suất GC chuẩn hoá theo `GOGC=100` (2x/1x/0.25x), output BCE chạy lại đúng đoạn code trong bài, giải thích RAER/TFBO và nhãn `#9x`. Bài 13: nhãn demo "etcd String() deadlock" → "String() self-deadlock", đoạn `append` race thành chương trình đầy đủ (chạy lại `-race`, khớp dòng 14/19), giải thích deadlock khi `RLock` lồng nhau. Bài 11, 12: thêm giải thích `range` số nguyên, `testing.B`, `maps.Keys` iterator, GCShape.
- **Ai quyết:** user quyết bỏ mục so sánh ở mọi series ("chỉ cần biết người này đã có kiến thức lập trình căn bản"). Chỉ có series Go có mục này; Backend, DDIA không có. Giữ 3 đoạn Go-only và câu nhắc ngôn ngữ khác thoáng qua trong thân bài là AI quyết. Hai finding của reviewer bị bác: "diff xoá file docs" (do so diff hai chấm) và "icon `ok` là emoji" (icon hợp lệ trong `diagram-icons.ts`).
- **Kiểm tra:** build + `node --test` sạch trên cả 5 worktree bài và trên nhánh này.
- **Viết lại bài 14, 15, 18, 19 và viết mới bài 20 (user: "ok làm đi"):** 5 agent Sonnet, mỗi bài 1 worktree/nhánh, brief `task-17/18/21/22/23-brief.md` (quy tắc mới: không nhắc ngôn ngữ khác ở đâu cả, giải thích thuật ngữ lần đầu, giao đúng những gì bài 1–17 đã hứa). Bài 14: timeout client/server, body, `return` sau `http.Error`, `time.After` (không còn rò từ Go 1.23, đo 199 MB vs 0,2 MB), JSON, pool `database/sql`, `GOMAXPROCS` + CFS (đo bằng Docker `--cpus=2`); giữ nguyên heading anchor mà bài 17 trỏ tới. Bài 15: Tail at Scale, RAER cho `GET /todos`, 5 tầng tối ưu, TFBO. Bài 18: pprof trên service Todo, Flat/Cum, alloc/inuse, fgprof, `-diff_base`; cover đổi sang thẻ gopher. Bài 19: Three Rs, Sum1→Sum6, sharding, `sync.Pool`, bậc thang ôn tập 5 cấp. Bài 20 (`draft: true`): 19 câu khái niệm, 6 thẻ đoán output, 3 bài live-coding có test `-race`.
- **Review đợt 5:** 3 agent fact-check chạy lại code trên Go 1.27.1. Lỗi thật đã sửa: demo pool bài 14 có số bịa (thay bằng số đo 5 vs 1 connection), số `select` bài 20 lệch giữa bài/hình/demo, bài 18 ghi "cố định 2.000 req/s" (thực tế ~1.400/s) và lệnh pprof thiếu `-unit`, bài 19 mô tả sai `(*pp).free` của `fmt` (chỉ bỏ buffer, vẫn trả printer về pool). Controller sửa thêm ở các PR cũ: bài 13 `GOMAXPROCS` theo quota container từ Go 1.25; bài 17 bỏ các câu hứa sai về bài 15. Bác 3 finding do reviewer đọc nhầm bản cũ trên main.
- **Làm lại hình cho sinh động (user: "cập nhật toàn bộ các cái sơ đồ hình vẽ cho nó sinh động dễ hiểu và có icon"; chọn icon + chuyển động nhẹ, làm luôn trên các nhánh PR):** nhánh kit `feat/go-figure-kit` (`a8e8963`, đã merge vào cả 11 nhánh PR) thêm 43 icon (gopher, channel, cpu, heap, stack, gc, recycle, bug, hot, slow/fast, panic, stop, timer, deadlock…) và `src/styles/fig-motion.css` (nạp ở `Layout.astro`): `fm-flow`, `fm-dot`, `fm-pulse`, `fm-glow`, `fm-bob`, `fm-spin`, tất cả đứng yên khi người đọc bật reduce motion, không cần JS. Hình mẫu `GoP07Unbuffered` do controller làm; 10 agent Sonnet làm 104 hình còn lại (mỗi agent 2 bài), mỗi hình icon cỡ 24–30 + tối đa 2 điểm chuyển động có ý nghĩa, không đổi chữ/số/màu. Controller xem ảnh chụp cả 20 bài, sửa thêm: icon nhiệt kế ở token bucket → đồng hồ bấm giờ, early return ở HappyPath dùng `warning` thay ✗ đỏ, icon 400 ở Decode dính chữ, câu "the book's version" ở bài 16 (vướng luật không nhắc sách).
- **Thứ tự merge (quan trọng):** #50 (bài 16), #51 (bài 17) và PR bài 18 phải merge **trước** #52 (bài 14) và #53 (bài 15), vì 14/15 bỏ phần đã chuyển sang 16/17/18.
- **Rà chéo cả series (user: "rà hết từ đầu rồi update lại", chọn phạm vi 15 bài đã viết lại 1–13, 16, 17 và bỏ hết mọi câu nhắc ngôn ngữ khác):** 4 agent Sonnet đọc theo thứ tự như người mới, sửa tại chỗ: bỏ 24 câu nhắc Java/Python/JS/C/Rust + 3 nhãn demo/hình; dữ liệu mẫu "java/python/rust" ở bài 3–4 đổi thành `vet/fmt/lint` (chạy lại trên Go 1.27.1); thêm giải thích ở lần dùng đầu (`:=`, `os.Args`, `errors.New`, `unsafe`, `runtime.KeepAlive`, `//go:noinline`, `range` số nguyên, `EAGAIN`/`epoll`, SSA...); thêm ghi chú/hiện code cho helper trước đó không có trong bài (`merge`, `sumDown`/`sumUp`, `buildTodoIndex`...); sửa các câu "bài X nói về Y" không đúng (bài 5→7, 3→11, 7 "deep dive named above", 10 "level 3"); rút đoạn "Channel or mutex?" ở bài 7 về 2 câu + link bài 8. Bài 17 thay script `k6` viết bằng JS bằng một lệnh `vegeta` (chưa chạy thử). Controller kiểm: quét lại 0 câu nhắc ngôn ngữ, 0 link/anchor gãy, EN/VI cân, `sumDown`/`sumUp` khớp code đã đo, build + 47 test sạch trên 6 worktree.
- **Chưa chốt:** push + PR cho 5 nhánh bài 11–17 và nhánh này, chờ user. Bài 14, 15, 18, 19, 20 chưa viết lại. Link anchor từ bài 17 sang heading CFS của bài 14 sẽ phải kiểm lại khi viết lại bài 14.

## 2026-11-23 — Series backend: lồng ví dụ FastAPI chạy thật vào bài 1–4

- **Đã làm (branch `content/backend-fastapi-framing`):** spec v3 + plan recipe mục 1 ghi quy tắc mới; 4 agent Sonnet (mỗi bài 1 worktree cắt từ nhánh này) viết lại bài 1–4: FastAPI lồng trong bài, **ý nào đụng code thì có ví dụ FastAPI chạy được trong `demo/pNN_*.py` + capture thật**, phần chữ giải thích chính code đó (không có section "In FastAPI" riêng). File demo mới: `p01_raw_asgi.py`, `p02_idempotency.py`, `p02_versions.py`, `p03_boundary.py`, `p04_depends.py`, `p04_override.py` (đã thêm vào `demo/README.md`). Tiêu biểu: bài 2 dựng `Idempotency-Key` bằng `Header()` + `/v1` vs `/v2`; bài 3 handler 422 + `extra="forbid"` + trích `/openapi.json`; bài 4 `Depends` + `dependency_overrides`/`TestClient`.
- **Controller review:** bài 1 output 422 bị cắt 3 header (`date`/`server`/`content-length`) → chạy lại thật và thay bản đầy đủ; bài 4 chạy lại `p04_override.py` khớp từng dòng; bài 3 kiểm nhãn Pydantic 2.14 đúng (2.14.4).
- **Ai quyết:** user ("lồng ghép fastAPI vào trong nội dung… thay vì tách section riêng"; "phần nào đụng code thì cứ dựng ví dụ code bằng fastAPI và giải thích ra"). Lần chạy đầu (section "In FastAPI" riêng) user dừng giữa chừng, không commit gì.
- **Kiểm tra:** build 68 pages + 47 test sạch; mọi fence python trong 4 bài có nguyên văn trong `demo/*.py`; `post-check.sh` cả 4 bài sạch (http=200).
- **Chưa chốt:** bài 1 đã xuất bản nên merge là lên site ngay; bài 2–4 vẫn `draft: true` chờ user đọc; chưa chạy vision QA vì không thêm hình.

## 2026-11-23 — Trang series: Mục lục dùng nhãn của sơ đồ, bỏ dòng mô tả lộ trình "Đọc hết", đổi tên series backend

- **Đã làm (branch `fix/series-page-contents-topics`):** `SeriesContents.astro` lấy tiêu đề mỗi dòng từ `part.topic` (đúng nhãn ô trong sơ đồ đọc phía trên) thay vì title bài viết — áp dụng cho mọi series vì component dùng chung. Xoá `who` của path `full` ở cả 6 series (vd. "Từ byte đầu tiên của request tới bản deploy không downtime."); `SeriesPath.who` thành optional, `SeriesMap.astro` chỉ render dòng `who` khi có.
- **Ai quyết:** user yêu cầu (title Mục lục khớp sơ đồ; xoá dòng mô tả, áp dụng mọi series). Mở rộng việc đổi tiêu đề Mục lục sang mọi series là AI quyết, vì component dùng chung.
- **Đổi tên series backend:** "How backend actually works" → **"Backend with Python FastAPI"** / "Backend với Python FastAPI". Tagline, pitch đoạn 2 và credit viết lại: series dạy **cả** nền tảng backend **lẫn** FastAPI (trước đây ghi FastAPI "chỉ là demo"). User quyết; câu chữ tagline/pitch do AI viết.
- **Kiểm tra:** build 68 pages + 47 test sạch.
- **Chưa chốt:** spec `docs/superpowers/specs/2026-11-21-backend-series-design.md` vẫn dùng tên cũ và hướng "knowledge-first"; các bài draft 2–4 chưa rà lại theo hướng mới. Title bài viết (frontmatter) giữ nguyên, vẫn hiện ở trang bài, blog index, series card, pager.

## 2026-11-23 — Wave A series backend: viết bài 2–4 (draft) theo công thức pilot

- **Đã làm (branch `feat/backend-wave-a`, 3 agent song song mỗi bài 1 worktree):** viết 3 bài draft theo plan `docs/superpowers/plans/2026-11-23-backend-posts-2-12.md`. **Bài 2** `backend-rest-api-design`: 5 quyết định REST + audit 2 phút; demo `rest_api.py` (router `/v1/cases`, 201+Location, 404, 204, 405+allow); 6 sơ đồ `BeP02*`; cover Swagger /docs thật; 13 terminal block capture thật. **Bài 3** `backend-validation-schemas`: hook Heartbleed; **DDIA split rule khai báo đúng 1 lần ở intro** + link `/blog/encoding-and-schema-evolution/`, không dạy lại evolution; demo `schemas.py` (Pydantic v2 constraints, 422 có loc/type/msg, response_model filter) + minh chứng 422 sinh ra **trước** handler bằng log; 6 sơ đồ `BeP03*`; cover 422 Swagger thật; hero Ellis Island (NYPL, no known copyright). **Bài 4** `backend-layered-architecture`: fat router vs web→service→data; demo 5 file additive (`fat_router` + `layered_data/service/app/smoke`), log trace theo tầng, 409 byte-đôi giữa hai kiến trúc; 5 sơ đồ `BeP04*`; hero bếp nhà hàng 1942. Sách Lubanovic không còn trong repo → cite chapter theo map spec, nội dung bám primary docs (MDN/FastAPI/Pydantic/OWASP/12factor/Fowler). 2 icon mới theo convention flow (robot, swagger).
- **Review của controller:** fact review tay từng bài bắt 4 lỗi thật — bài 2: caption log đếm sai (7 request / 4 status code, PATCH không nằm trong log) + typo VI "đố" + gloss "implementations change" dịch lệch; bài 4: wordmark FastAPI dính chữ "web" ở 2 hình (Direction, OneTrace); bài 3: icon scissors chìm nền tối thiếu đĩa sáng — tất cả đã fix trên nhánh wave. Vision review (claude-haiku, 3 ảnh sáng EN/VI + tối VI mỗi bài, figshot height đủ) PASS cả 17 sơ đồ + 5 ảnh cover/in-body/hero.
- **Kèm theo:** dọn `demo/__pycache__/*.pyc` bị track nhầm từ pilot (untrack + `.gitignore`); các bài VI viết thuần Việt ngay từ đầu (không phải dịch), code trong bài khớp byte file demo (verify script), mọi số liệu là capture thật hôm nay (stack ghi trong nhãn).
- **Ai quyết:** user chốt plan PR #42 ("merge luôn đi") → wave A chạy tự động theo plan; các lựa chọn nội dung từng bài do agent owning quyết theo brief.
- **Kiểm tra:** build 68 pages + 47 test sạch trên nhánh wave; 3 trang draft render 200 trên dev.
- **Chưa chốt:** 3 bài vẫn `draft: true` chờ user duyệt từng bài trên dev; wave B (bài 5–7) chỉ chạy sau khi user chốt wave A; 3 worktree agent giữ nguyên tới khi PR merge.

## 2026-11-23 — Xuất bản pilot backend: bài 1 series "How backend actually works" lên sóng

- **Đã làm (branch `feat/publish-backend-pilot`, sau khi merge PR #40 vào main):** flip `draft: true` → `false` cho `backend-http-request-lifecycle` — bài đầu tiên của series backend lên production, deploy GitHub Pages tự chạy sau khi merge. Merge PR #40 trước đó cần resolve conflict `CHANGELOG.md` với PR #39 (cutover Go, main chạy trước) — giữ cả ba entry cùng ngày theo thứ tự thời gian. Build 63 → 68 pages (trang post + trang `/blog/category/backend/` build lần đầu; phần còn lại từ delta cutover Go đã theo merge vào nhánh), 47 test pass.
- **Ai quyết:** user duyệt xong vòng 2 (icon + demo) — "OKE" cho cả flow: merge PR #40 → flip `draft: false` → viết plan 11 bài còn lại.
- **Hiệu ứng kèm theo:** bài publish khiến series card `backend` xuất hiện trên blog index (filter `publishedCount > 0`), và part 1 trên trang cover `/blog/series/backend/` thành link "Bắt đầu từ Bài 1".
- **Chưa chốt:** plan triển khai 11 bài còn lại (việc tiếp theo ngay sau entry này); quiz defer theo pattern DDIA.

## 2026-11-23 — Backend pilot vòng 2: icon thật + thiết kế lại 5 sơ đồ + demo Python

- **Đã làm (cộng thêm vào PR #40):** vẽ lại 5 sơ đồ `BeP01*` theo nguyên tắc excalidraw (khoảng trắng thoáng, chữ tự do không đè hình) + **icon màu thật** vào node: tải 12 icon mới từ Iconify theo đúng convention `public/icons/flow/` (`python`/`fastapi`/`curl` từ logos CC0 + pictogram fluent-emoji-flat MIT), icon tối (curl) và icon chìm nền tối (plug) được che bằng đĩa sáng chỉ hiện ở dark mode (pattern `AnimatedFlow` dùng `.disc` + `:global([data-theme='dark'])`). `BackendLifecycleDiagram` (red box) cũng gắn icon đồng bộ — không phá layout cũ, chỉ dịch chữ xuống. Thêm **3 demo Python thật**: `demo/station_timing.py` (đo từng trạm bằng raw socket — capture thật 53.4/52.8/69.9/157.5 ms), show luôn middleware 16 dòng của `trace_demo.py` ở mục 2, `demo/reuse_timing.py` (httpx 2 GET — capture thật 293.7 vs 131.2 ms). Code trong bài diff-khớp 100% file demo (script verify), số liệu là capture thật hôm nay.
- **Ai quyết:** user sau khi đọc vòng 1 — "dùng mấy cái skill vẽ đã cài, icon thật vào, tránh đè chữ lên hình, chỗ nào demo code được thì demo". Chốt qua question: **SVG trên trang + icon thật** thay vì Excalidraw PNG (nền trắng phá dark mode, phải ×2 bản EN/VI, renderer không nhúng được icon, sai font site) — nhưng giữ nguyên *nguyên tắc thiết kế* của skill excalidraw.
- **Kiểm tra:** 3 vòng vision review subagent (claude-haiku) trên screenshot sáng EN/VI + tối VI: vòng 1 5/6 sơ đồ sạch, red box 2 defect (đĩa curl đè chữ "URL" ở dark, nhãn VI "callable của bạn, cuối cùng" tràn biên ô) → sửa nhãn thành "app của bạn, cuối cùng" (khớp giọng body VI) + dịch đĩa; vòng 2 còn 2 defect dark nhỏ (đĩa chạm viền trên, plug tím chìm) → thu đĩa + thêm đĩa cho plug; vòng 3 **PASS 0 defect** (2 observation nhỏ không block: wordmark curl nhỏ ở light, nhãn EN "headers in, bytes out" sát biên nhưng không tràn). Gate: build 63 pages + 47 test + trang dev 200, đủ 56 icon render ×2 bản EN/VI.
- **Chưa chốt:** bài vẫn `draft: true` chờ user duyệt lại trên dev (`/blog/backend-http-request-lifecycle/`). Working tree vẫn còn thay đổi chưa commit của session khác (`src/components/series/*`, việc cutover Go) — không đụng, không stage.

## 2026-11-23 — Xuất bản bài 4–10 và cutover series Go sang lộ trình 20 bài

- **Đã làm:** bật xuất bản (`draft: false`) cho bài 4–10 của series Go mới. Cutover `golang` trong `src/data/series.ts` từ 12 bài cũ sang lộ trình 20 bài, 5 cấp (`Write Go`, `Run things at once`, `Under the hood & traps`, `Measure, then optimize`, `Check yourself`) và 6 lộ trình đọc (`full`, `new-to-go`, `review`, `performance`, `oncall`, `interview`), đồng thời bổ sung token màu `--act-4` và hỗ trợ 5 cột cho `SeriesMap`/`SeriesCover`/`SeriesCard`/`BookCover`. Thêm `redirects` trong `astro.config.mjs` cho 3 bài fundamentals cũ về bài 1, 4, 7; xoá 3 bài cũ, thư mục ảnh của chúng và 30 component `GoFund*`/demo cũ không còn dùng. Theo góp ý trang series: bỏ khối credit và credit ảnh bìa ở `SeriesCover.astro`, bỏ dòng chú thích hover dưới `SeriesMap.astro`, bỏ giới hạn `65ch` để tiêu đề phụ và mô tả mục lục nằm gọn trên một dòng desktop, nối sơ đồ đọc thành chuỗi mũi tên dọc–ngang gọn (`SeriesMap.astro` vẽ mũi tên thẳng cho bước kế tiếp cùng cột).
- **Ai quyết:** user duyệt bật xuất bản bài 4–10 và chạy cutover.
- **Chưa chốt:** bài 11–19 giữ slug cũ chờ viết lại tại chỗ (Task 14–22); bài 20 phỏng vấn (`go-interview-questions-output-live-coding`) đang hiển thị "Sắp có" trên trang series, sẽ viết ở Task 23 sau khi xong bài 11–19.

## 2026-11-23 — Backend pilot: humanize giọng VI + 5 sơ đồ SVG mới

- **Đã làm (branch `feat/backend-post1-visuals`, plan `docs/superpowers/plans/2026-11-23-backend-post1-humanize-visuals.md`):** humanize toàn bộ body VI của bài 1 series backend (`backend-http-request-lifecycle.mdx`) theo `voice.md` — **EN giữ nguyên để so giọng trước/sau**; kiểm bằng keep-diff SKILL.md Step 7 ("non-prose unchanged": mọi fact, số liệu, code block, JSX, link, cấu trúc 4 mục, EN byte-identical). Thêm 5 sơ đồ SVG vẽ trên trang kiểu `GoP01*` (`BeP01Stations/DnsWalk/TcpHandshake/ReuseCost/TraceFirst`), đặt đối xứng EN/VI mỗi mục: timeline 6 trạm khớp đúng trace curl trong bài, đường resolver (cache→router→hierarchy + TTL), TCP bắt tay 3 gói 1 RTT, ngân sách request đầu ~122ms vs request hai ~2ms (caption ghi rõ illustrative theo luật honesty), flow trace-trước-đoán-sau 3 bước. Bài giờ có 6 sơ đồ SVG (kèm red box cũ) + 2 ảnh ẩn dụ + 2 terminal capture.
- **Ai quyết:** user đọc pilot trên dev — "giọng nên human thêm, hình/sơ đồ hơi ít"; chốt qua question: **5 sơ đồ** (bỏ phương án TLS 1.2 vs 1.3 vì prose đã nói) + **humanize chỉ VI**.
- **Kiểm tra:** 2 vòng review bằng subagent vision (claude-haiku) trên 3 screenshot sáng EN/VI + tối VI (`figshot.sh`). Vòng 1 bắt 2 defect thật: Stations clip chữ "response back" ở mép phải; ReuseCost bar-2 dùng nhầm tọa độ bar-1 (sliver đỏ lệch sang phải, ghost rect width âm không render, label đè "≈ 2 ms" + tràn mép) — sửa cả hai, vòng 2 PASS 0 defect. Gate: `npm run build` 63 pages sạch, `node --test` 47 pass, trang dev 200, 5 component render đủ 2 bản EN/VI.
- **Chưa chốt:** bài vẫn `draft: true` chờ user duyệt lại giọng + sơ đồ trên dev (`/blog/backend-http-request-lifecycle/`, server :4321 đang chạy). Duyệt xong mới flip `draft: false` + viết plan 11 bài còn lại theo map trong spec.
- **Lưu ý:** working tree đang có thay đổi **chưa commit của session khác** (các file `src/components/series/*` + `src/pages/blog/series/[id].astro`, việc cutover series Go) — bản PR này không đụng, không stage các file đó.

## 2026-11-23 — Series Go: bài 4–10 (draft) và sơ đồ cho bài 1–10

- **Đã làm:** viết bài 4–10 của series Go mới (`draft: true`): structs/interfaces, errors, testing, goroutines/channels, context/mutex, concurrency patterns, HTTP service. Mỗi bài có fact review, test người đọc mới và một vòng sửa. Thêm 51 sơ đồ SVG vẽ trên trang (`src/components/mdx/GoP01*`…`GoP10*`, khoảng 5 sơ đồ mỗi bài) cho cả bài 1–10. Mỗi sơ đồ được kiểm tra sự thật và chụp màn hình sáng/tối. Spec redesign sửa phân bổ sách: post 4 không giữ mục 100GM nào; #11 (functional options) và generics (`Stack[T]`) chuyển sang post 12.
- **Ai quyết:** user chọn mật độ "vừa" (khoảng 4–6 sơ đồ mỗi bài) và bảo merge; AI chọn nội dung từng sơ đồ.
- **Chưa chốt:** bài 4–10 vẫn là draft, chờ user bật xuất bản. `series.ts` vẫn là bản cũ tới khi cutover. Bài 11–20 chưa viết lại. Spec/plan sơ đồ ở `docs/superpowers/{specs,plans}/2026-11-23-go-posts-visuals*`.

## 2026-11-23 — Bật xuất bản bài 1–3 series Go mới

- **Đã làm:** đổi `draft: false` cho `go-first-program-modules-packages`, `go-variables-types-pointers-functions`, `go-slices-maps-strings`.
- **Ai quyết:** user — "bật luôn đi".
- **Chưa chốt:** `series.ts` vẫn là bản 12 bài cũ tới khi cutover, nên 3 bài mới hiện như bài lẻ trên /blog; bài 1 mới trùng tiêu đề "Go basics" với bài cũ `go-fundamentals-toolchain-modules-packages-types` (sẽ redirect khi cutover); link sang bài 4, 5, 7, 10, 11 (chưa viết) tạm 404.

## 2026-11-23 — Series Go: viết bài 1–3 (draft) và chỉnh lại theo bài test người đọc

- **Đã làm:** 3 agent Sonnet viết bài 1–3 trên 3 nhánh `feat/go-post-01-basics`, `feat/go-post-02-types`, `feat/go-post-03-collections` (chưa push). Mỗi bài qua review nội dung + 1 vòng sửa, rồi 1 lượt humanizer. Bài test người đọc (agent đóng vai dev Java chưa viết Go) chấm cả 3 bài "Mostly easy": ví dụ dùng thứ chưa học (`recover`, closure, struct, `context`), bài 2 ôm ~8 chủ đề, bài 3 đi sâu vào tăng capacity/benchmark.
- **Ai quyết:** user chọn phương án A — sửa mọi ví dụ chỉ dùng thứ đã học và dời phần sâu sang bài sau. Spec cập nhật: #3/#4 (`init`, getter) 2→12, #43/#44 (named results) 2→5, #27/#38 (size hint map, Trim) 3→11, Docker `FROM scratch` 1→10; thêm luật viết "ví dụ chỉ dùng thứ bài trước đã dạy". Sách đọc qua text tách sẵn trong `books/_extract/` thay vì `/book-to-skill` (tiết kiệm token, AI quyết).
- **Chưa chốt:** (cập nhật) đã merge PR #24–#27 (main `cf5fdfa`) và bật xuất bản 3 bài.

## 2026-11-23 — Thiết kế lại series Go: 20 bài, từ cơ bản đến phỏng vấn

- **Đã làm:** spec `docs/superpowers/specs/2026-11-23-go-series-redesign-design.md` (nhánh `chore/go-series-redesign-spec`). Series `golang` 12 bài chia lại thành 20 bài, 5 cấp: Viết Go (1–6) → Chạy song song (7–10) → Bên trong & bẫy (11–14) → Đo & tối ưu (15–19) → Phỏng vấn (20). Mỗi chủ đề chỉ có một bài "nhà"; 100 lỗi của *100 Go Mistakes* được phân đủ, mỗi lỗi đúng một bài (kiểm bằng script).
- **Ai quyết:** user — người đọc là dev đã biết ngôn ngữ khác nhưng chưa viết Go; chọn phương án A (một series, một lộ trình); bài được viết dài; sách là nguồn tham khảo chính; thêm 3 bài (concurrency patterns, HTTP service, phỏng vấn); dàn ý trong spec coi như đã duyệt, chỉ duyệt kỹ bài 1 (pilot). AI quyết: bài 11–19 giữ slug cũ và viết lại tại chỗ; 3 bài fundamentals cũ redirect khi cutover; thứ tự làm sao cho bài live không bao giờ link tới draft.
- **Chưa chốt:** plan triển khai (bước tiếp theo). Hai cuốn *100 Go Mistakes* và *Efficient Go* chưa import bằng `/book-to-skill`.

## 2026-11-22 — Bài 1 series stocks-basics: "Cổ phiếu thật ra là gì"

- **Đã làm:** publish bài 1 series `stocks-basics` (`/blog/what-is-a-stock-ownership-dividends/`, `draft: false`): body song ngữ EN/VI (5 mục + key takeaways + 5 câu ôn tập), hero chứng khoán 1863 (Wikimedia CC0), demo island "Your slice" (Task 3), quiz 8 bộ câu hỏi (`/quiz/`, Task 4), số liệu thật FPT/VNM tài chính 2025 từ 2 báo cáo thường niên đã kiểm toán + VSDC (cổ tức) + HOSE (ex-date) — đủ nguồn trong frontmatter `sources`. Bài publish khiến series card `stocks-basics` hiện trên blog index (thứ 4) và part 1 trên trang cover chuyển thành link "Bắt đầu từ Bài 1 →".
- **Sửa kèm theo (4 fix nhỏ từ review Task 2, controller gộp vào task này):** (1) nhãn dòng bảng lợi nhuận bỏ qualifier "(thuộc về cổ đông)" vì 9.376 của FPT là LNST thuộc cổ đông công ty mẹ còn 9.414 của Vinamilk là LNST hợp nhất — basis từng công ty đã nói rõ ở bullet phía trên; (2) claim "65 quốc gia" đã kiểm chứng được — IR Vinamilk + Corporate Presentation 5/2026 + Vietnam News 12/2025 đều xác nhận "65 countries and territories", thêm nguồn Corporate Presentation vào `sources`, đồng thời sửa câu cho đúng (doanh thu đến từ VN + 65 thị trường xuất khẩu, không chỉ 65 quốc gia); (3) credit figure `profit-slices-fpt-vnm` đổi sang link BCTN Vinamilk (trước chỉ link BCTN FPT trong khi title nhắc cả hai) — title/URL khớp nhau ở cả EN và VI; (4) `scripts/figures/README.md` thêm 1 dòng ghi cách render SVG → PNG bằng sharp `{density:144}` (2x).
- **Ai quyết:** user — "OK bạn làm cái stock post đi".
- **Kiểm tra:** `npm run build` 47 → 50 pages sạch (+3: trang post, trang quiz, và trang `/blog/category/finance/` — lần đầu tiên series này có bài published mang category `finance` nên trang category được build; brief dự đoán +1 là thiếu), `node --test` sạch; blog index hiện 4 series card + card bài mới; part 1 trang cover `/blog/series/stocks-basics/` clickable ("Bắt đầu từ Bài 1 →", spine + map + contents đều link).
- **Chưa chốt:** bài 2 của series (còn 9 slug trong khung). Các fix parked khác từ review Task 2 nếu có ngoài 4 mục trên chưa xử lý — coi task brief Task 5 là danh sách cuối.

## 2026-11-22 — Publish 8 bài draft của series Go

- **Quyết định (user):** "Publish toan bo di" — sau khi hỏi vì sao GitHub Pages chỉ hiện 4 bài Go (nguyên nhân: 8 bài còn lại `draft: true`, thiết kế draft chỉ xem trong dev).
- **Đã làm:** branch `feat/publish-go-drafts` — flip `draft: true` → `false` cho 8 bài Go (efficiency/hardware, composite-types, errors-concurrency, toolchain, hardware-cpu-caches, observability, profiling, three-rs). Build 56 pages (+8), 39 test pass.
- **Lưu ý:** series Go giờ 12/12 published; pilot backend vẫn `draft: true` chờ duyệt giọng.

## 2026-11-22 — Ảnh trong bài render nhỏ gọn dạng chữ nhật (điều chỉnh display, không đổi file)

- **Yêu cầu (user, đang xem dev server):** các ảnh trong bài "nên nhỏ lại 1 xíu và dạng chữ nhật" — trước đó figure render full cột ~990px (hero ảnh dọc 1048×1224 thành khối 990×1157, ảnh gần vuông trông như ô to).
- **Đã làm (`src/styles/style.css`, commit `b3e836c`):** `.prose .figure` max-width 860px căn giữa; `.prose .figure > img` `width: auto` + `max-height: 560px` (ảnh cao/vuông tự co, không cắt nội dung, zoom lightbox vẫn xem đủ ảnh gốc); hero (figure đầu tiên trong post) crop display 16:10 `object-fit: cover` như card (ảnh gốc nguyên vẹn khi zoom). Tránh đụng embed YouTube bằng selector `.figure > img` (yt img không phải con trực tiếp).
- **Chưa chốt:** user chưa xem lại trên dev — số 860/560/16:10 có thể cần tinh theo phản hồi; các trang khác dùng `.prose` (nếu có) hưởng rule mới cùng lúc.

## 2026-11-22 — Chuẩn hoá kích thước ảnh thật: max width 1600px

- **Quyết định (user chốt qua question):** mọi ảnh trong `src/assets/` (tải từ mạng lẫn capture local) phải resize về **max width 1600px**, giữ tỉ lệ, không upscale ảnh nhỏ; áp cho toàn project hiện tại + ghi quy ước cho ảnh tương lai (không thêm script gate).
- **Cơ sở:** `Figure.astro` chỉ serve srcset tới 1600px và lightbox zoom dùng `currentSrc` (≤1600) — file gốc to hơn không bao giờ tới người đọc, chỉ làm nặng repo + build. Trước resize: 19/144 ảnh vượt chuẩn (to nhất 1.7MB, 2560–3861px).
- **Đã làm (branch `feat/python-series`):** `sips --resampleWidth 1600` trên 19 file (cùng format, giữ tỉ lệ); thêm mục **Real-image size convention** vào `.claude/skills/book-to-post/style-guide.md` (mục Diagram Strategy & Visual Standards); build 47 pages + 39 test pass; commits `4e6aa39`, `04d459f`.
- **Lưu ý:** ảnh <1600px giữ nguyên; aspect ratio giữ nguyên nên crop cover card không đổi; sau khi merge nhánh này về `main` là quy ước áp toàn site.

## 2026-11-22 — Pilot post 1 hoàn tất, chờ user duyệt giọng văn

- **Quyết định (user):** "OK bạn làm cái backend pilot đi" — approval cho map 12 bài + pilot post 1.
- **Đã làm (branch `feat/python-series`):** fix 1 chữ Cyrillic lọt vào body VI ("hai факт" → "hai thực tế"); tạo `demo/` (service `clue.api` tái dùng suốt series): `trace_demo.py` (endpoint `/cases/{case_id}` + middleware in ASGI scope, dispatch chain, thời gian round trip) + README; chạy thật bằng `uv run --with 'fastapi==0.165.0'` (Python 3.13) trên port 4324, curl `/cases/42`, thay block output trong bài bằng capture thật (0.73 ms, PID 30852) — block cũ trong draft không phải capture thật dù nội dung gần khớp. Build 47 pages + 39 test pass. Commits `63f45b7`, `3217bba`; branch pushed.
- **Xác minh:** version "FastAPI 0.165" trong label terminal = đúng bản mới nhất trên PyPI (0.165.0); trace `curl -v https://fastapi.tiangolo.com/` trong bài khớp trace thật chạy lại hôm nay.
- **Chưa chốt:** giọng văn pilot — chờ Khang đọc (`npm run dev` trong worktree, mở `/blog/backend-http-request-lifecycle/`); 11 bài còn lại + plan doc làm sau khi chốt giọng; quiz defer theo DDIA pattern.

## 2026-11-21 — Khởi động series `backend` "How backend actually works" (12 phần, Python demo)

- **Quyết định (user):** series mới về backend, **kiến thức backend là chính, Python/FastAPI chỉ là demo**, sách Lubanovic (đã vào `books/fastapi/FastAPI.pdf`, gitignored) chỉ là reference kèm MDN/OWASP/12factor. Map 12 bài knowledge-first đã chốt sau khi đối chiếu overlap với DDIA: **0 bài trùng, 4 bài chạm khái niệm chung** có rule "state the split, link DDIA, never re-teach" ghi trong spec.
- **Đã làm (worktree `python-series`, branch `feat/python-series`):** spec `docs/superpowers/specs/2026-11-21-backend-series-design.md` (commit `5ed8ac4`); series.ts thêm series `backend` (12 parts, 3 acts foundations/building/operating, 3 paths full/ai-review/oncall); trang cover `/blog/series/backend/` build OK (12 hàng "Soon"); plate = screenshot Swagger UI thật từ demo service FastAPI/uvicorn chạy local (`src/assets/series/backend-plate.png`); SeriesCover.astro + type thêm `credit.origin?` (mặc định 'Wikimedia Commons', tương thích ngược).
- **Chưa chốt:** bài pilot (post 1 `backend-http-request-lifecycle`) đang soạn — chờ user duyệt giọng; 11 bài còn lại làm sau khi chốt giọng; quiz defer theo DDIA pattern.

## 2026-11-21 — Series thứ 4: `stocks-basics` (Chứng khoán cơ bản) — khung trống

- **Quyết định (user chốt qua question):** nguồn nội dung = **kết hợp nhiều nguồn** (không bám 1 cuốn sách như 3 series cũ; credit ghi cơ chế thị trường Việt HOSE/HNX/VSDC + kinh điển Graham/Lynch/Housel); góc nhìn = **người Việt mới vào thị trường** (mở tài khoản, ATO/ATC/LO, T+2, cổ tức, margin); đợt này **chỉ khung series trống** — 10 slug đặt tên trước, viết bài dần từng đợt; cover = **chứng chỉ cổ phiếu 1892** (Wikimedia, CC BY-SA 3.0, quy ước không ảnh AI). Title rút gọn theo yêu cầu user: "Stock market basics" / "Chứng khoán cơ bản".
- **Đã làm:** spec `2026-11-21-stocks-basics-series-skeleton-design.md` + plan `2026-11-21-stocks-basics-series-skeleton.md`; branch `feat/stocks-basics-series`; entry `stocksBasics` trong `src/data/series.ts` (4 acts: Nền tảng / Dòng tiền / Đọc số / Trụ lại trên thị trường; 10 parts có builds; 3 paths: đọc trọn bộ / đặt lệnh đầu tiên / đầu tư chậm); ảnh `src/assets/series/stock-certificate-1892.jpg`.
- **Kiểm tra:** build 47 pages sạch (+1 trang cover mới), 39 test pass; `/blog/series/stocks-basics/` render đủ với 0 bài (mọi part "Sắp có"); blog index vẫn đúng 3 series card (lọc `publishedCount > 0`); duyệt mắt `.shots/` (dark VI desktop, light VI 360px, blog index) không thấy lỗi layout.
- **Chưa chốt:** chưa viết bài nào của series; khi viết bài đầu sẽ cần xem lại `position` của ảnh cover theo crop thật ở trang card.
- **Lưu ý:** series rỗng không xuất hiện ngoài blog index cho đến khi bài đầu publish.

## 2026-11-21 — Thu hẹp: hero đầu bài quay về ảnh ẩn dụ, chỉ giữ cover gopher

- **Quyết định (user, sau khi xem trực tiếp trên dev):** "Các cái hero đầu bài vẫn giữ như cũ. Chỉ có trên cái cover photo mới đổi thôi."
- **Đã làm (commit revert trên PR #16):** 12 bài Go: hero `<Figure>` En/Vi + import + credit nguồn ẩn dụ cũ khôi phục nguyên trạng (lấy từ git parent-commit, chỉ chèn lại cover gopher + credit gopher vào frontmatter); 12 ảnh ẩn dụ cũ restore về assets; 12 hero PNG tooling xóa bỏ; cover card 11 tranh gopher + 1 flame graph pprof (bài profiling) giữ nguyên. Fix bug `GoMethodDispatchDemo` (escape ngoặc JSX) vẫn giữ. Style-guide đổi note "Go-Series Exception" → "Go-Series Cover Convention" (chỉ áp cho cover, hero vẫn theo luật metaphor).
- **Kiểm tra:** build 46 pages sạch, 24 test pass, grep: 12 bài đều import hero cũ, 11 cover gopher, 0 hero PNG sót.
- **Đã xong:** PR #16 merged vào main (`b377141`) — cover card 11 tranh gopher + 1 flame graph, hero giữ ảnh ẩn dụ, fix `GoMethodDispatchDemo` kèm theo.

## 2026-11-21 — Series Go: cover gopher + hero tooling thật (thay ảnh ẩn dụ)

- **Bối cảnh:** 12 bài series `golang` (4 published + 8 draft) đều mở đầu bằng ảnh thực tế ẩn dụ (tổng đài điện thoại, bánh răng Babbage, thống tốc Watt, PDP-11, thước loga…). User muốn "ảnh liên quan đến golang hơn là các ảnh thực tế ẩn dụ".
- **Quyết định (user chốt qua question):** cover card = tranh gopher chính chủ Renee French (CC BY 3.0, Wikimedia Commons, lưu ở `src/assets/series/golang/`, credit từng bài trong `sources`); hero đầu bài = screenshot **thật** chạy tooling Go 1.27.1 trên máy (escape analysis, `-race`, `GODEBUG=gctrace=1`, pprof `-top`, benchstat, `go mod graph`, `go test -v`…). Bài Go profiling dùng flame graph pprof thật làm cover. Không dùng ảnh AI-generated (giữ quy ước skill enrich-post).
- **Đã làm:** plan `docs/superpowers/plans/2026-11-21-go-gopher-native-covers.md` → branch `feat/go-gopher-covers`, 12 commit per-post + 1 commit assets + 1 fix. Hero pipeline: chạy Go thật → render terminal HTML (JetBrains Mono) → headless Chrome @2x. Style-guide + enrich-post SKILL có note "Go-Series Exception".
- **Fix kèm theo:** `GoMethodDispatchDemo.astro` render chết trang draft composite-types do `{tab, data}` trong figcaption bị Astro hiểu là biểu thức JSX (`ReferenceError: tab is not defined`) — bug có sẵn từ batch 8 draft bên máy kia, escaped bằng HTML entity. Lỗi này chỉ hiện khi mở draft trong dev vì draft không vào prod build.
- **Kiểm tra:** build 46 pages sạch + 24 test pass; 8 trang draft render đủ body + 4 islands trong dev (sau fix); grep: 0 tham chiếu ảnh ẩn dụ cũ, 12 hero PNG + 11 cover gopher + 1 flame graph đúng chỗ. Ảnh duyệt mắt ở `.shots/` (không commit): crop 16:10 của tranh gopher trên card, dark mode, caption VI 360px.
- **Chưa chốt:** DDIA + UI/UX vẫn dùng ảnh ẩn dụ — user có nói "mở rộng luôn series khác" rồi chuyển hướng sang chuyện đếm bài Go; để follow-up riêng nếu muốn.
- **Lưu ý:** 8 bài draft vẫn `draft: true` như cũ.

## 2026-11-21 (sau sync remote) — Cập nhật AGENTS.md cho khớp thực tế

- **Bối cảnh:** local từng tụt ~2 tuần so với remote. Remote đã có (từ các session Claude Code khác): series DDIA ~30 bài viết từ sách + quiz review 4 bộ, blog magazine index + trang series/archive, projects master-detail, site song ngữ EN/VI (`content-vi.json` + `ui` dict), `@xyflow/react`, fonts mới. Đã pull + `npm install` (22 packages).
- **Đã làm:** PR #14 merged (`21510e2`) đưa AGENTS.md + CHANGELOG.md + `docs/layout-redesign-plan.md` vào main. Bản cập nhật này sửa lại AGENTS.md cho khớp thực tế: plan/spec nằm ở `docs/superpowers/{plans,specs}/` (tiếng Anh, format checkbox), test gate = `node --test` (không thêm framework), chuỗi UI bắt buộc song ngữ `{ en, vi }`, màu từ CSS token, progressive enhancement.
- **Ai quyết:** user — "Cập nhật lại hết".
- **Mục cũ trong CHANGELOG mà remote đã tự giải quyết:** `resumeUrl` giờ trỏ `/assets/Khang-Nguyen-CV.pdf`; Highlights đã bị xóa khỏi trang chủ.
- **Vẫn treo:**
  - **Layout v2** (`docs/layout-redesign-plan.md`): CHƯA làm — trang chủ vẫn one-page, nav vẫn anchor (`#experience`...), chưa có `/experience`, `/projects/[slug]`, không có ClientRouter. Lưu ý: plan viết ngày 08/11, trước giai đoạn remote thay đổi nhiều — rà lại trước khi làm.
  - `content.research` vẫn `null` (Research render rỗng) — chờ user cung cấp nội dung.
  - Nhánh `fix/whyloop-public-default` (commit `88bee2b`) vẫn chưa merge vào main.
  - `npm audit`: 2 vulnerabilities (1 low, 1 moderate).

## 2026-11-21 — Chuẩn hóa flow AI agent

- **Đã làm:** thêm `AGENTS.md` (flow làm việc mặc định: đọc CHANGELOG trước, plan-doc trước khi code, branch + PR, review trước PR, ghi CHANGELOG) và tạo `CHANGELOG.md` này.
  Quy ước lấy từ setup Claude Code của user (Superpowers-style cycle, convention CHANGELOG, giải thích ngắn gọn tiếng Việt).
  *Ai quyết:* user — "sau này cứ flow theo mấy cái setup cho Claude đó mà làm".
- **Có sẵn từ 2026-11-08:** `docs/layout-redesign-plan.md` — kế hoạch layout v2 (trang chủ gọn + trang riêng cho từng mục, View Transitions, hover preview, `⌘K`). **Chưa có code nào được sửa.**
- **Chưa chốt:**
  - Có triển khai layout v2 không, bắt đầu từ đâu (plan gợi ý: PR 1 = bước 1–3).
  - `content.research` đang `null` → đang ẩn Research, chờ user cung cấp nội dung.
  - `nav.resumeUrl` đang `#` → nên trỏ tới `assets/Khang-Nguyen-CV.pdf`.
  - Nhánh `fix/whyloop-public-default` có 1 commit chưa merge vào `main`.
