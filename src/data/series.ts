// Blog series: an ordered set of posts with a cover page at /blog/series/<id>/.
// To add a series: add an entry below. Posts are matched by their slug (file name in
// src/content/blog/). Unpublished (draft) posts show as "soon" on the cover page and
// are skipped by the prev/next links in production.

import type { ImageMetadata } from 'astro';
import coverFrontend from '../assets/series/cover-frontend-mission-control.jpg';
import coverUi from '../assets/series/cover-ui-bauhaus-stair.jpg';
import coverData from '../assets/series/cover-data-hard-drive.jpg';
import coverGo from '../assets/series/cover-go-stones.jpg';
import coverStocks from '../assets/series/cover-stocks-nyse-floor.jpg';
import coverBackend from '../assets/series/cover-backend-rack.jpg';
import coverAi from '../assets/series/cover-ai-robonaut.jpg';
import coverDb from '../assets/series/cover-db-card-catalog.jpg';
import coverArch from '../assets/series/cover-arch-empire-state-workman.jpg';

export interface L10n { en: string; vi: string }

/** what the book cover shows (BookCover.astro) and how its photo is credited */
export interface SeriesCoverArt {
  /** cover title in parts: `accent` is the topic word, drawn in the series colour. English only. */
  title: { lead?: string; accent: string; rest?: string };
  /** one-line cover subtitle, English only */
  tagline: string;
  /** hue (OKLCH degrees) of the series colour on its cover */
  hue: number;
  image: ImageMetadata;
  alt: string;
  /** CSS object-position for the cover photo */
  position: string;
  /** `origin` names the host when it is not Wikimedia Commons (read by SeriesCover.astro) */
  credit: { title: string; author: string; url: string; license: string; origin?: string };
}

/** one column of the reading map; `id` is what `SeriesPart.act` refers to */
export interface SeriesAct { id: string; label: L10n; blurb: L10n }

export interface SeriesPart {
  slug: string;
  /** short name used inside the map */
  topic: L10n;
  /** one line: what the reader walks away with */
  hook: L10n;
  /** id of one of the series' `acts` */
  act: string;
  /** slugs this part builds on (drawn as the "builds on" hint) */
  builds: string[];
}

export interface SeriesPath {
  id: string;
  label: L10n;
  /** who it is for; the default "read it all" path leaves it out */
  who?: L10n;
  /** slugs in reading order */
  order: string[];
}

export interface Series {
  id: string;
  title: L10n;
  kicker: L10n;
  tagline: L10n;
  pitch: L10n[];
  credit: L10n;
  cover: SeriesCoverArt;
  outcomes: L10n[];
  /** map columns, left to right */
  acts: SeriesAct[];
  parts: SeriesPart[];
  paths: SeriesPath[];
}

const refactoringUi: Series = {
  id: 'refactoring-ui',
  title: {
    en: 'UI design for developers who ship with AI',
    vi: 'Thiết kế UI cho developer đang code cùng AI',
  },
  kicker: { en: 'A 9-part series', vi: 'Series 9 bài' },
  tagline: {
    en: 'Turn "it looks off" into a checklist you can name, fix, and prompt.',
    vi: 'Biến cảm giác "nhìn sao sao ấy" thành danh sách lỗi bạn gọi được tên, sửa được và ra lệnh được cho AI.',
  },
  pitch: [
    {
      en: 'AI can build a screen in a minute. It cannot tell you why that screen looks like every other AI screen.',
      vi: 'AI dựng một màn hình chỉ trong một phút. Nhưng nó không nói được vì sao màn hình đó trông giống hệt mọi màn hình AI khác.',
    },
    {
      en: 'Each post takes one part of the problem (hierarchy, spacing, type, colour, depth, images, polish) and gives you a rule you can check by eye, a live demo you can break, and a real product that already does it right.',
      vi: 'Mỗi bài lấy một mảnh của vấn đề (phân cấp, khoảng cách, chữ, màu, chiều sâu, ảnh, độ hoàn thiện) và đưa bạn một quy tắc kiểm tra được bằng mắt, một demo để tự bấm thử, và một sản phẩm thật đang làm đúng điều đó.',
    },
  ],
  credit: {
    en: 'Built on Refactoring UI by Adam Wathan and Steve Schoger, then extended with live demos, real-product screenshots and audits of this very site.',
    vi: 'Dựa trên Refactoring UI của Adam Wathan và Steve Schoger, bổ sung demo tương tác, ảnh chụp sản phẩm thật và các lần soát lỗi ngay trên chính blog này.',
  },
  cover: {
    title: { accent: 'UI Design', rest: ' for Developers' },
    tagline: 'Ship interfaces that don’t look generated',
    hue: 265,
    image: coverUi,
    alt: 'A spiral staircase with a wrought-iron balustrade in the Bauhaus University main building in Weimar, lit by tall windows.',
    position: '50% 55%',
    credit: {
      title: 'Weimar Bauhaus-Universität Hauptgebäude 406',
      author: 'GFreihalter',
      url: 'https://commons.wikimedia.org/wiki/File:Weimar_Bauhaus-Universit%C3%A4t_Hauptgeb%C3%A4ude_406.jpg',
      license: 'CC BY-SA 3.0',
    },
  },
  outcomes: [
    {
      en: 'Name what is wrong with a screen in one word: hierarchy, spacing, type, colour, depth.',
      vi: 'Gọi tên lỗi của một màn hình bằng một từ: phân cấp, khoảng cách, chữ, màu, chiều sâu.',
    },
    {
      en: 'Write prompts that carry decisions instead of adjectives like "modern" and "clean".',
      vi: 'Viết prompt mang theo quyết định thay vì những tính từ như "hiện đại", "gọn gàng".',
    },
    {
      en: 'Replace eyeballed values with scales for spacing, type, shades and shadows.',
      vi: 'Thay giá trị chọn bằng mắt bằng các thang đo cho khoảng cách, cỡ chữ, sắc độ và đổ bóng.',
    },
    {
      en: 'Review AI-generated UI against a checklist, then train your eye past the rules.',
      vi: 'Duyệt UI do AI tạo theo một checklist, rồi rèn mắt đi xa hơn các quy tắc.',
    },
  ],
  acts: [
    {
      id: 'start',
      label: { en: 'Start here', vi: 'Bắt đầu' },
      blurb: { en: 'Decide before you prompt', vi: 'Chốt trước khi prompt' },
    },
    {
      id: 'structure',
      label: { en: 'Structure', vi: 'Cấu trúc' },
      blurb: { en: 'What goes where, how big', vi: 'Cái gì đặt đâu, to cỡ nào' },
    },
    {
      id: 'surface',
      label: { en: 'Surface', vi: 'Bề mặt' },
      blurb: { en: 'How it looks and feels', vi: 'Nhìn và cảm ra sao' },
    },
    {
      id: 'craft',
      label: { en: 'Craft', vi: 'Tay nghề' },
      blurb: { en: 'Polish and taste', vi: 'Độ hoàn thiện và gu' },
    },
  ],
  parts: [
    {
      slug: 'design-before-you-prompt',
      topic: { en: 'Start from scratch', vi: 'Bắt đầu từ đầu' },
      hook: {
        en: 'Why AI UIs look the same, and the few decisions to lock in before you prompt.',
        vi: 'Vì sao UI do AI trông na ná nhau, và vài quyết định cần chốt trước khi prompt.',
      },
      act: 'start',
      builds: [],
    },
    {
      slug: 'visual-hierarchy-rank-before-you-style',
      topic: { en: 'Hierarchy', vi: 'Phân cấp' },
      hook: {
        en: 'Rank content first, then style it. De-emphasise instead of shouting louder.',
        vi: 'Xếp hạng nội dung trước rồi mới tạo kiểu. Làm dịu phần phụ thay vì hét to phần chính.',
      },
      act: 'structure',
      builds: ['design-before-you-prompt'],
    },
    {
      slug: 'spacing-is-a-system',
      topic: { en: 'Spacing', vi: 'Khoảng cách' },
      hook: {
        en: 'Pick spacing from a short scale and give each element only the width it needs.',
        vi: 'Chọn khoảng cách từ một thang ngắn và chỉ cho mỗi phần tử đúng độ rộng nó cần.',
      },
      act: 'structure',
      builds: ['visual-hierarchy-rank-before-you-style'],
    },
    {
      slug: 'typography-is-a-scale-not-a-slider',
      topic: { en: 'Typography', vi: 'Chữ' },
      hook: {
        en: 'A hand-built type scale, readable line lengths, and line-height that follows size.',
        vi: 'Thang cỡ chữ tự dựng, độ dài dòng dễ đọc và line-height đi theo cỡ chữ.',
      },
      act: 'structure',
      builds: ['visual-hierarchy-rank-before-you-style'],
    },
    {
      slug: 'color-is-a-palette-not-a-picker',
      topic: { en: 'Colour', vi: 'Màu sắc' },
      hook: {
        en: 'Shade ladders in HSL, tinted greys, and contrast that stays accessible.',
        vi: 'Thang sắc độ bằng HSL, xám pha sắc và độ tương phản vẫn đạt chuẩn tiếp cận.',
      },
      act: 'surface',
      builds: ['visual-hierarchy-rank-before-you-style', 'typography-is-a-scale-not-a-slider'],
    },
    {
      slug: 'depth-is-light-not-drop-shadow',
      topic: { en: 'Depth', vi: 'Chiều sâu' },
      hook: {
        en: 'Think light from above: an elevation scale, two-part shadows, and flat depth.',
        vi: 'Nghĩ như ánh sáng chiếu từ trên xuống: thang độ cao, bóng hai lớp và chiều sâu cho thiết kế phẳng.',
      },
      act: 'surface',
      builds: ['spacing-is-a-system', 'color-is-a-palette-not-a-picker'],
    },
    {
      slug: 'images-need-containers-not-hope',
      topic: { en: 'Images', vi: 'Hình ảnh' },
      hook: {
        en: 'Containers for user uploads, readable text over photos, icons at their real size.',
        vi: 'Khung chứa cho ảnh người dùng tải lên, chữ đọc được trên ảnh, icon đúng kích thước gốc.',
      },
      act: 'surface',
      builds: ['spacing-is-a-system', 'color-is-a-palette-not-a-picker'],
    },
    {
      slug: 'finishing-touches-that-make-ui-feel-real',
      topic: { en: 'Finishing touches', vi: 'Hoàn thiện' },
      hook: {
        en: 'The last 5%: upgraded defaults, accent borders, real empty states, fewer borders.',
        vi: '5% cuối: nâng cấp mặc định, viền nhấn, empty state đàng hoàng, bớt viền.',
      },
      act: 'craft',
      builds: ['color-is-a-palette-not-a-picker', 'depth-is-light-not-drop-shadow', 'images-need-containers-not-hope'],
    },
    {
      slug: 'leveling-up-your-design-eye',
      topic: { en: 'Train your eye', vi: 'Rèn mắt nhìn' },
      hook: {
        en: 'How to keep improving after the rules run out: study, copy, rebuild.',
        vi: 'Cách tiếp tục tiến bộ khi hết quy tắc để thuộc: quan sát, chép lại, dựng lại.',
      },
      act: 'craft',
      builds: ['finishing-touches-that-make-ui-feel-real'],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc trọn bộ' },
      order: [
        'design-before-you-prompt',
        'visual-hierarchy-rank-before-you-style',
        'spacing-is-a-system',
        'typography-is-a-scale-not-a-slider',
        'color-is-a-palette-not-a-picker',
        'depth-is-light-not-drop-shadow',
        'images-need-containers-not-hope',
        'finishing-touches-that-make-ui-feel-real',
        'leveling-up-your-design-eye',
      ],
    },
    {
      id: 'generic',
      label: { en: 'My AI UI looks generic', vi: 'UI AI làm ra nhìn na ná' },
      who: {
        en: 'The code works but every screen looks like the average. Start with what to decide, then the biggest levers.',
        vi: 'Code chạy ổn nhưng màn nào cũng nhìn như đồ đại trà. Bắt đầu từ việc cần chốt, rồi tới những đòn bẩy lớn nhất.',
      },
      order: [
        'design-before-you-prompt',
        'visual-hierarchy-rank-before-you-style',
        'typography-is-a-scale-not-a-slider',
        'color-is-a-palette-not-a-picker',
        'leveling-up-your-design-eye',
      ],
    },
    {
      id: 'flat',
      label: { en: 'It looks flat or cheap', vi: 'Nhìn phẳng và rẻ tiền' },
      who: {
        en: 'Layout is fine, yet the screen feels lifeless. Fix rank, depth and the last details.',
        vi: 'Bố cục ổn nhưng màn hình thiếu sức sống. Sửa thứ bậc, chiều sâu và những chi tiết cuối.',
      },
      order: [
        'visual-hierarchy-rank-before-you-style',
        'depth-is-light-not-drop-shadow',
        'finishing-touches-that-make-ui-feel-real',
      ],
    },
    {
      id: 'quick',
      label: { en: 'Only 30 minutes', vi: 'Chỉ có 30 phút' },
      who: {
        en: 'The three posts that change a screen the most per minute read.',
        vi: 'Ba bài làm màn hình thay đổi nhiều nhất trên mỗi phút đọc.',
      },
      order: [
        'visual-hierarchy-rank-before-you-style',
        'spacing-is-a-system',
        'typography-is-a-scale-not-a-slider',
      ],
    },
    {
      id: 'real-data',
      label: { en: 'Real photos and data break it', vi: 'Ảnh và dữ liệu thật làm vỡ UI' },
      who: {
        en: 'It looked fine with placeholders. Now user photos, long names and empty lists arrive.',
        vi: 'Lúc dùng dữ liệu mẫu thì ổn. Giờ ảnh người dùng, tên dài và danh sách trống ập tới.',
      },
      order: [
        'spacing-is-a-system',
        'images-need-containers-not-hope',
        'finishing-touches-that-make-ui-feel-real',
      ],
    },
  ],
};

const D = {
  tradeOffs: 'trade-offs-in-data-systems-architecture',
  nfr: 'reliable-scalable-maintainable-data-systems',
  models: 'data-models-and-query-languages',
  storage: 'storage-engines-logs-lsm-btree-columns',
  encoding: 'encoding-and-schema-evolution',
  replication: 'replication-when-copies-disagree',
  sharding: 'sharding-keys-ranges-hashes-hot-spots',
  transactions: 'transactions-acid-isolation-anomalies-serializability',
  trouble: 'trouble-with-distributed-systems-networks-clocks-fencing',
  consensus: 'consistency-consensus-linearizability-logical-clocks-raft',
  batch: 'batch-processing-unix-pipes-shuffle-dataflow-lakehouse',
  stream: 'stream-processing-event-logs-cdc-windows-joins',
  unbundling: 'philosophy-of-streaming-systems-unbundling-end-to-end-correctness',
  ethics: 'doing-the-right-thing-ethics-privacy-algorithmic-bias',
};

const ddia: Series = {
  id: 'ddia',
  title: {
    en: 'Data systems, explained by the outages that shaped them',
    vi: 'Hệ thống dữ liệu, giải thích qua những sự cố đã định hình chúng',
  },
  kicker: { en: 'A 14-part series', vi: 'Series 14 bài' },
  tagline: {
    en: 'From one disk to many machines: what each design choice costs, shown with real incidents and demos you can break.',
    vi: 'Từ một ổ đĩa tới nhiều máy: mỗi lựa chọn thiết kế phải trả giá gì, minh họa bằng sự cố thật và demo để bạn tự làm hỏng.',
  },
  pitch: [
    {
      en: 'Most data bugs are not code bugs. A replica that lags, a clock that jumps, a retry that charges twice: the code is fine and the system is still wrong.',
      vi: 'Phần lớn lỗi dữ liệu không nằm ở code. Replica chạy chậm, đồng hồ nhảy giờ, một lần retry trừ tiền hai lần: code không sai mà hệ thống vẫn sai.',
    },
    {
      en: 'Each post takes one layer, from how a database lays bytes on disk to how a fleet of nodes agrees on one log. Every post stands on the one before it, so nothing is used before it is explained, and each section ends with a sentence you can say in an interview.',
      vi: 'Mỗi bài lấy một tầng, từ cách database xếp byte xuống đĩa tới cách nhiều node thống nhất một log chung. Bài sau đứng trên bài trước, nên không có khái niệm nào được dùng trước khi được giải thích, và mỗi mục kết bằng một câu bạn có thể nói khi phỏng vấn.',
    },
  ],
  credit: {
    en: 'Built on Designing Data-Intensive Applications (2nd edition) by Martin Kleppmann and Chris Riccomini, extended with postmortems, architecture diagrams and live demos.',
    vi: 'Dựa trên Designing Data-Intensive Applications (bản 2) của Martin Kleppmann và Chris Riccomini, bổ sung postmortem thật, sơ đồ kiến trúc và demo tương tác.',
  },
  cover: {
    title: { accent: 'Data', rest: ' Systems Under Pressure' },
    tagline: 'Explained by the outages that shaped them',
    hue: 35,
    image: coverData,
    alt: 'An IDE hard drive with its cover removed, showing the silver platter, the actuator arm and the read/write head.',
    position: '55% 50%',
    credit: {
      title: 'Open hard-drive',
      author: 'Zzubnik',
      url: 'https://commons.wikimedia.org/wiki/File:Open_hard-drive.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Pick a data model and storage engine from the access pattern, not from habit.',
      vi: 'Chọn data model và storage engine theo cách dữ liệu được đọc ghi, không theo thói quen.',
    },
    {
      en: 'Predict what users see when replicas lag, shards run hot, or the network splits.',
      vi: 'Đoán trước người dùng thấy gì khi replica chậm, shard quá tải hay mạng bị chia cắt.',
    },
    {
      en: 'Name the isolation anomaly or clock bug behind a "can\'t happen" incident.',
      vi: 'Gọi đúng tên lỗi isolation hay lỗi đồng hồ đứng sau một sự cố "không thể xảy ra".',
    },
    {
      en: 'Design pipelines around logs and derived data that stay correct under retries.',
      vi: 'Thiết kế pipeline xoay quanh log và dữ liệu dẫn xuất, vẫn đúng khi bị retry.',
    },
  ],
  acts: [
    {
      id: 'foundations',
      label: { en: 'Foundations', vi: 'Nền tảng' },
      blurb: { en: 'How one system stores and shapes data', vi: 'Một hệ thống cất và định hình dữ liệu ra sao' },
    },
    {
      id: 'distributed',
      label: { en: 'Distributed data', vi: 'Dữ liệu phân tán' },
      blurb: { en: 'When data lives on many machines', vi: 'Khi dữ liệu nằm trên nhiều máy' },
    },
    {
      id: 'derived',
      label: { en: 'Derived data', vi: 'Dữ liệu dẫn xuất' },
      blurb: { en: "Built from other systems' data", vi: 'Dựng từ dữ liệu hệ thống khác' },
    },
  ],
  parts: [
    {
      slug: D.tradeOffs,
      topic: { en: 'Trade-offs', vi: 'Đánh đổi' },
      hook: {
        en: 'OLTP or analytics, cloud or own servers, one service or many: the choices made before the first line.',
        vi: 'OLTP hay phân tích, cloud hay máy riêng, một service hay nhiều: những lựa chọn có trước dòng code đầu tiên.',
      },
      act: 'foundations',
      builds: [],
    },
    {
      slug: D.nfr,
      topic: { en: 'Reliability', vi: 'Độ tin cậy' },
      hook: {
        en: 'Why average latency lies, how one celebrity post fans out, and what "maintainable" means in practice.',
        vi: 'Vì sao độ trễ trung bình đánh lừa, một bài của người nổi tiếng lan ra thế nào, và "dễ bảo trì" thực ra là gì.',
      },
      act: 'foundations',
      builds: [D.tradeOffs],
    },
    {
      slug: D.models,
      topic: { en: 'Data models', vi: 'Data model' },
      hook: {
        en: 'Documents, tables, graphs and event logs, chosen through migrations real teams made.',
        vi: 'Document, bảng, graph và event log, chọn qua những lần migration các team thật đã làm.',
      },
      act: 'foundations',
      builds: [D.tradeOffs],
    },
    {
      slug: D.storage,
      topic: { en: 'Storage engines', vi: 'Storage engine' },
      hook: {
        en: 'Logs, LSM-trees, B-trees and columns: how bytes sit on disk decides what is fast.',
        vi: 'Log, LSM-tree, B-tree và lưu theo cột: byte nằm trên đĩa ra sao quyết định thao tác nào nhanh.',
      },
      act: 'foundations',
      builds: [D.models],
    },
    {
      slug: D.encoding,
      topic: { en: 'Encoding', vi: 'Encoding' },
      hook: {
        en: 'Change a data format while old and new code run side by side, without breaking readers.',
        vi: 'Đổi định dạng dữ liệu khi code cũ và code mới chạy song song mà không làm vỡ bên đọc.',
      },
      act: 'foundations',
      builds: [D.storage],
    },
    {
      slug: D.replication,
      topic: { en: 'Replication', vi: 'Replication' },
      hook: {
        en: 'Leaders, followers and quorums, and what users see when the copies disagree.',
        vi: 'Leader, follower và quorum, và người dùng thấy gì khi các bản sao lệch nhau.',
      },
      act: 'distributed',
      builds: [D.storage, D.encoding],
    },
    {
      slug: D.sharding,
      topic: { en: 'Sharding', vi: 'Sharding' },
      hook: {
        en: 'Split data across nodes by key range or hash, rebalance it, and keep hot spots and indexes in check.',
        vi: 'Chia dữ liệu qua nhiều node theo dải khoá hoặc hash, cân bằng lại, và giữ hot spot cùng index trong tầm kiểm soát.',
      },
      act: 'distributed',
      builds: [D.replication],
    },
    {
      slug: D.transactions,
      topic: { en: 'Transactions', vi: 'Transaction' },
      hook: {
        en: 'What ACID really promises: isolation anomalies, snapshots, write skew and two-phase commit.',
        vi: 'ACID thật sự hứa gì: lỗi isolation, snapshot, write skew và two-phase commit.',
      },
      act: 'distributed',
      builds: [D.replication, D.sharding],
    },
    {
      slug: D.trouble,
      topic: { en: 'What breaks', vi: 'Chỗ dễ hỏng' },
      hook: {
        en: 'Lost packets, jumping clocks and paused processes, and why locks need fencing tokens.',
        vi: 'Mất gói tin, đồng hồ nhảy giờ, tiến trình khựng, và vì sao khoá cần fencing token.',
      },
      act: 'distributed',
      builds: [D.replication, D.transactions],
    },
    {
      slug: D.consensus,
      topic: { en: 'Consensus', vi: 'Đồng thuận' },
      hook: {
        en: 'Linearizability, logical clocks and Raft: how unreliable nodes agree on one log.',
        vi: 'Linearizability, đồng hồ logic và Raft: các node hay lỗi thống nhất một log chung ra sao.',
      },
      act: 'distributed',
      builds: [D.replication, D.transactions, D.trouble],
    },
    {
      slug: D.batch,
      topic: { en: 'Batch processing', vi: 'Xử lý theo lô' },
      hook: {
        en: 'From Unix pipes to distributed shuffles and lakehouses, and where hot keys break them.',
        vi: 'Từ Unix pipe tới shuffle phân tán và lakehouse, và chỗ hot key làm chúng gãy.',
      },
      act: 'derived',
      builds: [D.storage, D.sharding],
    },
    {
      slug: D.stream,
      topic: { en: 'Stream processing', vi: 'Xử lý luồng' },
      hook: {
        en: 'Event logs, change data capture, windows, watermarks and stream joins.',
        vi: 'Event log, change data capture, window, watermark và join luồng.',
      },
      act: 'derived',
      builds: [D.replication, D.batch],
    },
    {
      slug: D.unbundling,
      topic: { en: 'Unbundling', vi: 'Tháo rời DB' },
      hook: {
        en: 'Build one system from logs and derived views, and keep it correct end to end.',
        vi: 'Dựng một hệ thống từ log và view dẫn xuất, và giữ nó đúng từ đầu tới cuối.',
      },
      act: 'derived',
      builds: [D.transactions, D.consensus, D.stream],
    },
    {
      slug: D.ethics,
      topic: { en: 'Doing it right', vi: 'Làm cho đúng' },
      hook: {
        en: 'Bias that survives dropped columns, feedback loops, and user data as a liability.',
        vi: 'Thiên kiến vẫn còn dù đã xoá cột, vòng lặp phản hồi, và dữ liệu người dùng như một món nợ.',
      },
      act: 'derived',
      builds: [D.unbundling],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc trọn bộ' },
      order: Object.values(D),
    },
    {
      id: 'interview',
      label: { en: 'System design interview', vi: 'Phỏng vấn system design' },
      who: {
        en: 'The topics interviewers probe most: latency, replication, sharding, transactions, failure and consensus.',
        vi: 'Những chủ đề hay bị hỏi nhất: độ trễ, replication, sharding, transaction, lỗi và đồng thuận.',
      },
      order: [D.nfr, D.replication, D.sharding, D.transactions, D.trouble, D.consensus, D.stream],
    },
    {
      id: 'distributed',
      label: { en: 'My data is on more than one machine', vi: 'Dữ liệu của tôi nằm trên nhiều máy' },
      who: {
        en: 'You already run replicas or shards and want to know what can go wrong.',
        vi: 'Bạn đã chạy replica hoặc shard và muốn biết điều gì có thể hỏng.',
      },
      order: [D.replication, D.sharding, D.trouble, D.consensus],
    },
    {
      id: 'pipelines',
      label: { en: 'I build data pipelines', vi: 'Tôi làm data pipeline' },
      who: {
        en: 'ETL, CDC and streaming jobs: formats that evolve, batch and stream, and correctness under retries.',
        vi: 'ETL, CDC và job streaming: định dạng thay đổi theo thời gian, batch và stream, và tính đúng khi bị retry.',
      },
      order: [D.tradeOffs, D.encoding, D.batch, D.stream, D.unbundling],
    },
    {
      id: 'database',
      label: { en: 'Picking a database', vi: 'Chọn database' },
      who: {
        en: 'Model first, then storage, then the guarantees you need, then how it splits.',
        vi: 'Chọn model trước, rồi storage, rồi các đảm bảo bạn cần, rồi cách chia dữ liệu.',
      },
      order: [D.models, D.storage, D.transactions, D.sharding],
    },
  ],
};

const G = {
  basics: 'go-first-program-modules-packages',
  collections: 'go-slices-maps-strings',
  structs: 'go-structs-methods-interfaces',
  errors: 'go-errors-defer-panic',
  goroutines: 'go-goroutines-channels-select',
  context: 'go-context-timeouts-mutexes',
  concurrencyPatterns: 'go-concurrency-patterns-worker-pools-pipelines',
  runtime: 'go-runtime-scheduler-memory-gc',
  testing: 'go-testing-table-tests',
  httpService: 'go-http-service-net-http-json-middleware',
  benchmarking: 'go-benchmarking-and-profiling',
  optimization: 'go-optimization-when-and-how',
  interview: 'go-interview-questions-output-live-coding',
};

const golang: Series = {
  id: 'golang',
  title: {
    en: 'Go for interviews',
    vi: 'Go cho phỏng vấn',
  },
  kicker: { en: 'A 13-part series', vi: 'Series 13 bài' },
  tagline: {
    en: 'The Go questions interviewers actually ask, from first program to runtime, profiling and live coding.',
    vi: 'Những câu hỏi Go mà người phỏng vấn thật sự hỏi, từ chương trình đầu tiên tới runtime, profiling và live coding.',
  },
  pitch: [
    {
      en: 'Each post reads as one chapter of a book. It starts from one root idea and climbs, section by section, to the traps a Go interview keeps coming back to, and it only builds on the chapters before it. Every section has a plain explanation, a small piece of code or a picture, the trap, and one sentence you can say in an interview.',
      vi: 'Mỗi bài đọc như một chương sách. Bài bắt đầu từ một ý gốc rồi đi lên từng mục, tới những cái bẫy mà buổi phỏng vấn Go hay quay lại, và chỉ dựa trên các chương trước nó. Mỗi mục có phần giải thích dễ hiểu, một đoạn code hoặc hình nhỏ, cái bẫy, và một câu có thể nói khi phỏng vấn.',
    },
    {
      en: 'Every post ends with a numbered list of things to remember and five questions an interviewer might ask, and has a 25-question quiz in interview style: concepts, predict-the-output and find-the-bug. The last post is a mock interview with live-coding tasks that link back to the post teaching each answer.',
      vi: 'Mỗi bài kết thúc bằng danh sách đánh số những điều cần nhớ và năm câu mà người phỏng vấn có thể hỏi, kèm bộ quiz 25 câu theo kiểu phỏng vấn: khái niệm, đoán output và tìm lỗi. Bài cuối là buổi phỏng vấn thử với các bài live-coding, mỗi đáp án dẫn về bài dạy nó.',
    },
  ],
  credit: {
    en: 'Drawn from official Go documentation, real production incidents, 100 Go Mistakes (Teiva Harsanyi) and Efficient Go (Bartłomiej Płotka); every code sample and number was run on Go 1.27.',
    vi: 'Tổng hợp từ tài liệu chính thức của Go, các sự cố production thật, 100 Go Mistakes (Teiva Harsanyi) và Efficient Go (Bartłomiej Płotka); mọi ví dụ và con số đều được chạy trên Go 1.27.',
  },
  cover: {
    title: { lead: 'How ', accent: 'Go', rest: ' Actually Works' },
    tagline: 'From the scheduler to the cache line',
    hue: 205,
    image: coverGo,
    alt: 'Black and white stones on a wooden board during a game of Go.',
    position: '50% 60%',
    credit: {
      title: 'Go -- 2021 -- 6732',
      author: 'Dietmar Rabich',
      url: 'https://commons.wikimedia.org/wiki/File:Go_--_2021_--_6732.jpg',
      license: 'CC BY-SA 4.0',
    },
  },
  outcomes: [
    {
      en: 'Answer the common Go questions on types, slices and maps, interfaces and errors in a minute, including the traps.',
      vi: 'Trả lời trong một phút các câu Go hay gặp về kiểu dữ liệu, slice và map, interface và lỗi, kể cả các cái bẫy.',
    },
    {
      en: 'Explain goroutines, channels, context and locks, and write the standard concurrency patterns without leaks or races.',
      vi: 'Giải thích goroutine, channel, context và khóa, và viết các mẫu concurrency chuẩn mà không rò goroutine hay data race.',
    },
    {
      en: 'Explain how the scheduler, memory and the GC behave, and prove a speed-up with a benchmark and a profile.',
      vi: 'Giải thích scheduler, bộ nhớ và GC hoạt động ra sao, và chứng minh tối ưu bằng benchmark và profile.',
    },
    {
      en: 'Practise predict-the-output questions and live-coding tasks under interview pressure.',
      vi: 'Luyện câu đoán output và bài live-coding dưới áp lực phỏng vấn.',
    },
  ],
  acts: [
    {
      id: 'basics',
      label: { en: 'Core language', vi: 'Ngôn ngữ cốt lõi' },
      blurb: { en: 'Types, collections, interfaces, errors', vi: 'Kiểu, collection, interface, lỗi' },
    },
    {
      id: 'concurrency',
      label: { en: 'Concurrency', vi: 'Concurrency' },
      blurb: { en: 'Goroutines, context, patterns', vi: 'Goroutine, context, mẫu' },
    },
    {
      id: 'performance',
      label: { en: 'Test and ship', vi: 'Test và triển khai' },
      blurb: { en: 'Testing and an HTTP service', vi: 'Test và HTTP service' },
    },
    {
      id: 'internals',
      label: { en: 'Under the hood and speed', vi: 'Bên trong và tốc độ' },
      blurb: { en: 'Runtime, GC, benchmarks, tuning', vi: 'Runtime, GC, benchmark, tối ưu' },
    },
    {
      id: 'interview',
      label: { en: 'Mock interview', vi: 'Phỏng vấn thử' },
      blurb: { en: 'Answer & code under pressure', vi: 'Trả lời & code khi phỏng vấn' },
    },
  ],
  parts: [
    {
      slug: G.basics,
      topic: { en: 'Basics & types', vi: 'Cơ bản & kiểu' },
      hook: {
        en: 'What a Go program is, go run/build, modules and packages, zero values, conversions, and pointers.',
        vi: 'Chương trình Go là gì, go run/build, module và package, zero value, ép kiểu và con trỏ.',
      },
      act: 'basics',
      builds: [],
    },
    {
      slug: G.collections,
      topic: { en: 'Slices & maps', vi: 'Slice & map' },
      hook: {
        en: 'Slice header, append and aliasing, nil vs empty, map traps, and strings as bytes and runes.',
        vi: 'Slice header, append và aliasing, nil vs rỗng, bẫy map, và string là byte với rune.',
      },
      act: 'basics',
      builds: [G.basics],
    },
    {
      slug: G.structs,
      topic: { en: 'Structs & interfaces', vi: 'Struct & interface' },
      hook: {
        en: 'Value vs pointer receivers, embedding, implicit interfaces, typed nil, and generics.',
        vi: 'Value vs pointer receiver, embedding, interface ngầm định, typed nil và generics.',
      },
      act: 'basics',
      builds: [G.collections],
    },
    {
      slug: G.errors,
      topic: { en: 'Errors', vi: 'Lỗi' },
      hook: {
        en: 'Errors as values, %w wrapping, errors.Is/As, handle once, defer, and panic/recover.',
        vi: 'Lỗi là giá trị, bọc %w, errors.Is/As, xử lý một lần, defer và panic/recover.',
      },
      act: 'basics',
      builds: [G.structs],
    },
    {
      slug: G.goroutines,
      topic: { en: 'Goroutines & channels', vi: 'Goroutine & channel' },
      hook: {
        en: 'Buffered vs unbuffered channels, closed and nil channels, select, leaks, and deadlocks.',
        vi: 'Channel có/không buffer, channel đóng và nil, select, rò goroutine và deadlock.',
      },
      act: 'concurrency',
      builds: [G.errors],
    },
    {
      slug: G.context,
      topic: { en: 'Context & sync', vi: 'Context & sync' },
      hook: {
        en: 'Cancellation with context, data races, Mutex vs RWMutex, WaitGroup, sync.Once, atomics, and lock ordering.',
        vi: 'Hủy bằng context, data race, Mutex vs RWMutex, WaitGroup, sync.Once, atomic và thứ tự khóa.',
      },
      act: 'concurrency',
      builds: [G.goroutines],
    },
    {
      slug: G.concurrencyPatterns,
      topic: { en: 'Patterns', vi: 'Mẫu concurrency' },
      hook: {
        en: 'Worker pools, pipelines with cancellation, fan-out/fan-in, semaphores, errgroup, and backpressure.',
        vi: 'Worker pool, pipeline kèm hủy, fan-out/fan-in, semaphore, errgroup và backpressure.',
      },
      act: 'concurrency',
      builds: [G.context],
    },
    {
      slug: G.testing,
      topic: { en: 'Testing', vi: 'Test' },
      hook: {
        en: 'Table-driven tests, subtests, t.Parallel, fakes vs mocks, fuzzing, and flaky tests.',
        vi: 'Table-driven test, subtest, t.Parallel, fake vs mock, fuzzing và test flaky.',
      },
      act: 'performance',
      builds: [G.concurrencyPatterns],
    },
    {
      slug: G.httpService,
      topic: { en: 'HTTP service', vi: 'HTTP service' },
      hook: {
        en: 'Routing, JSON, middleware, server and client timeouts, closing bodies, graceful shutdown, and httptest.',
        vi: 'Routing, JSON, middleware, timeout server và client, đóng body, tắt êm và httptest.',
      },
      act: 'performance',
      builds: [G.testing],
    },
    {
      slug: G.runtime,
      topic: { en: 'Runtime', vi: 'Runtime' },
      hook: {
        en: 'GMP scheduler, GOMAXPROCS in containers, escape analysis, the GC, GOGC and GOMEMLIMIT.',
        vi: 'Scheduler GMP, GOMAXPROCS trong container, escape analysis, GC, GOGC và GOMEMLIMIT.',
      },
      act: 'internals',
      builds: [G.httpService],
    },
    {
      slug: G.benchmarking,
      topic: { en: 'Benchmark & profile', vi: 'Benchmark & profile' },
      hook: {
        en: 'testing.B, why microbenchmarks lie, benchstat, pprof CPU and heap, and reading a flame graph.',
        vi: 'testing.B, vì sao microbenchmark nói dối, benchstat, pprof CPU và heap, đọc flame graph.',
      },
      act: 'internals',
      builds: [G.runtime],
    },
    {
      slug: G.optimization,
      topic: { en: 'Optimization', vi: 'Tối ưu' },
      hook: {
        en: 'When to optimize, cutting allocations, sync.Pool, streaming, and when faster is not worth it.',
        vi: 'Khi nào nên tối ưu, giảm allocation, sync.Pool, streaming và khi nào nhanh hơn không đáng.',
      },
      act: 'internals',
      builds: [G.benchmarking],
    },
    {
      slug: G.interview,
      topic: { en: 'Mock interview', vi: 'Phỏng vấn thử' },
      hook: {
        en: 'Concept questions, predict-the-output and live-coding tasks, each linked back to the post that teaches it.',
        vi: 'Câu khái niệm, đoán output và bài live-coding, mỗi đáp án dẫn về bài dạy nó.',
      },
      act: 'interview',
      builds: [G.optimization],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all (13 parts)', vi: 'Đọc trọn bộ (13 bài)' },
      order: [
        G.basics, G.collections, G.structs, G.errors, G.goroutines, G.context,
        G.concurrencyPatterns, G.testing, G.httpService, G.runtime,
        G.benchmarking, G.optimization, G.interview,
      ],
    },
    {
      id: 'new-to-go',
      label: { en: 'Core language (1–4)', vi: 'Ngôn ngữ cốt lõi (Bài 1–4)' },
      who: {
        en: 'Know another language and want the Go questions on types, collections, interfaces and errors first.',
        vi: 'Đã viết ngôn ngữ khác và muốn nắm trước các câu Go về kiểu, collection, interface và lỗi.',
      },
      order: [G.basics, G.collections, G.structs, G.errors],
    },
    {
      id: 'concurrency',
      label: { en: 'Concurrency questions (5–7)', vi: 'Câu hỏi concurrency (Bài 5–7)' },
      who: {
        en: 'Interviews almost always include goroutines, channels and context; start here if that is your weak spot.',
        vi: 'Phỏng vấn gần như luôn có goroutine, channel và context; bắt đầu từ đây nếu đó là điểm yếu của bạn.',
      },
      order: [G.goroutines, G.context, G.concurrencyPatterns],
    },
    {
      id: 'oncall',
      label: { en: 'Leaks and latency spikes', vi: 'Rò RAM & vọt độ trễ' },
      who: {
        en: 'A service leaks memory or its latency spikes: runtime behaviour, then profiling, then fixing allocations.',
        vi: 'Service rò RAM hoặc vọt độ trễ: hành vi runtime, rồi profiling, rồi sửa allocation.',
      },
      order: [G.runtime, G.benchmarking, G.optimization],
    },
    {
      id: 'interview',
      label: { en: 'Preparing for a Go interview', vi: 'Ôn phỏng vấn Go' },
      who: {
        en: 'Drill concept questions, output puzzles and live-coding tasks, with links back to the posts behind each answer.',
        vi: 'Luyện hỏi-đáp, đoán output và live-coding, kèm đường dẫn về đúng bài giải thích phía sau.',
      },
      order: [G.interview, G.collections, G.structs, G.goroutines, G.runtime],
    },
  ],
};

const S = {
  ownership: 'what-is-a-stock-ownership-dividends',
  account: 'vietnam-stock-market-venues-open-account',
  orders: 'vietnam-order-types-order-book-ato-atc',
  settlement: 'stock-fees-taxes-settlement-t2-vsd',
  dividends: 'shareholder-rights-dividends-corporate-actions',
  statements: 'reading-financial-statements-investors-5-minutes',
  ratios: 'pe-pb-roe-valuation-ratios-in-context',
  macro: 'macro-industry-what-moves-stock-prices',
  risk: 'margin-trading-risks-beginner-psychology',
  plan: 'portfolio-dca-first-investment-plan',
};

const stocksBasics: Series = {
  id: 'stocks-basics',
  title: {
    en: 'Stock market basics',
    vi: 'Chứng khoán cơ bản',
  },
  kicker: { en: 'A 10-part series', vi: 'Series 10 bài' },
  tagline: {
    en: 'What a share is, how Vietnamese markets run, and how not to lose your first savings.',
    vi: 'Cổ phiếu là gì, thị trường Việt chạy thế nào, và làm sao không mất khoản tiết kiệm đầu tiên.',
  },
  pitch: [
    {
      en: 'Most beginners lose money not because the market is rigged but because they never learned the mechanics: which order types actually fill, when money really arrives (T+2), what a dividend does to the price, and why margin makes every mistake bigger.',
      vi: 'Người mới thua tiền đa số không phải vì thị trường chơi xấu, mà vì họ chưa học cơ chế: lệnh nào thật sự khớp, tiền bao giờ thật sự về (T+2), cổ tức làm giá thay đổi ra sao, và vì sao margin phóng to mọi sai lầm.',
    },
    {
      en: 'Each post takes one step you can act on today — open an account, place an ATO order, skim a financial statement — and explains the machinery behind it with real numbers from Vietnamese markets and the classics of investing.',
      vi: 'Mỗi bài là một bước làm được ngay hôm nay — mở tài khoản, đặt lệnh ATO, lướt qua một BCTC — kèm giải thích cơ chế phía sau bằng số thật từ thị trường Việt và các kinh điển của đầu tư.',
    },
  ],
  credit: {
    en: 'Assembled from Vietnamese market mechanics (HOSE, HNX and VSDC rules, fee schedules, issuer filings) plus investing classics: The Intelligent Investor (Graham), One Up on Wall Street (Lynch) and The Psychology of Money (Housel).',
    vi: 'Tổng hợp từ cơ chế thị trường Việt (quy định HOSE, HNX, VSDC, bảng phí, báo cáo doanh nghiệp) cùng các kinh điển về đầu tư: The Intelligent Investor (Graham), One Up on Wall Street (Lynch) và The Psychology of Money (Housel).',
  },
  cover: {
    title: { accent: 'Stock Market', rest: ' Basics' },
    tagline: 'Own a slice of a company, safely',
    hue: 75,
    image: coverStocks,
    alt: 'Brokers on the New York Stock Exchange trading floor in black and white, one holding up a slip of paper.',
    position: '62% 55%',
    credit: {
      title: 'NY stock exchange traders floor',
      author: 'Thomas J. O\'Halloran (Library of Congress)',
      url: 'https://commons.wikimedia.org/wiki/File:NY_stock_exchange_traders_floor_LC-U9-10548-6.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Say what a share gives you: a claim on earnings and dividends, not a lottery ticket.',
      vi: 'Nói được cổ phiếu cho bạn gì: quyền hưởng lợi nhuận và cổ tức, chứ không phải tấm vé số.',
    },
    {
      en: 'Open an account and trade with intent: ATO/ATC/LO orders, fees, and the T+2 money path.',
      vi: 'Mở tài khoản và đặt lệnh có chủ đích: lệnh ATO/ATC/LO, phí, và dòng tiền T+2.',
    },
    {
      en: 'Skim a financial statement and read PE, PB and ROE with industry context.',
      vi: 'Đọc lướt một BCTC và hiểu PE, PB, ROE đúng theo ngữ cảnh ngành.',
    },
    {
      en: 'Run a first-year plan: DCA, position limits and written rules for when to sell.',
      vi: 'Chạy được kế hoạch năm đầu: DCA, giới hạn tỷ trọng và quy tắc bán viết ra giấy.',
    },
  ],
  acts: [
    {
      id: 'ground',
      label: { en: 'Foundations', vi: 'Nền tảng' },
      blurb: { en: 'What a share is, where to buy one', vi: 'Cổ phiếu là gì, mua ở đâu' },
    },
    {
      id: 'money',
      label: { en: 'Orders & settlement', vi: 'Lệnh & thanh toán' },
      blurb: { en: 'Order board, fees, T+2 settlement', vi: 'Bảng giá, phí, thanh toán T+2' },
    },
    {
      id: 'read',
      label: { en: 'Reading the business', vi: 'Đọc doanh nghiệp' },
      blurb: { en: 'Statements, ratios, dividends & rights', vi: 'BCTC, chỉ số, cổ tức & quyền' },
    },
    {
      id: 'discipline',
      label: { en: 'Macro & discipline', vi: 'Vĩ mô & kỷ luật' },
      blurb: { en: 'Macro, margin, psychology, a plan', vi: 'Vĩ mô, margin, tâm lý, kế hoạch' },
    },
  ],
  parts: [
    {
      slug: S.ownership,
      topic: { en: 'A share is ownership', vi: 'Cổ phiếu là sở hữu' },
      hook: {
        en: 'One share is one slice of a company — profits, cash dividends and why prices move.',
        vi: 'Một cổ phiếu là một mảnh doanh nghiệp — lợi nhuận, cổ tức tiền mặt và vì sao giá chạy.',
      },
      act: 'ground',
      builds: [],
    },
    {
      slug: S.account,
      topic: { en: 'Open an account', vi: 'Mở tài khoản' },
      hook: {
        en: 'Choosing a Vietnamese broker and what VSDC, HOSE, HNX and UPCoM actually are.',
        vi: 'Chọn công ty chứng khoán Việt Nam và VSDC, HOSE, HNX, UPCoM thực ra là gì.',
      },
      act: 'ground',
      builds: [S.ownership],
    },
    {
      slug: S.orders,
      topic: { en: 'Prices & orders', vi: 'Bảng giá & lệnh' },
      hook: {
        en: 'Reading the board and placing LO, ATO, ATC and MP orders without paying the spread.',
        vi: 'Đọc bảng giá và đặt lệnh LO, ATO, ATC, MP mà không trả giá cho spread.',
      },
      act: 'money',
      builds: [S.account],
    },
    {
      slug: S.settlement,
      topic: { en: 'Fees & settlement', vi: 'Phí & thanh toán' },
      hook: {
        en: 'Where your money goes after a trade: fees, tax and T+2 settlement through VSDC.',
        vi: 'Tiền của bạn đi đâu sau lệnh: phí, thuế và thanh toán bù trừ T+2 qua VSDC.',
      },
      act: 'money',
      builds: [S.orders],
    },
    {
      slug: S.statements,
      topic: { en: 'Financial statements', vi: 'BCTC' },
      hook: {
        en: 'Five minutes with a financial statement: what to check and what smells wrong.',
        vi: 'Năm phút với một BCTC: đọc gì, và gì là dấu hiệu đáng ngờ.',
      },
      act: 'read',
      builds: [S.ownership],
    },
    {
      slug: S.ratios,
      topic: { en: 'Valuation ratios', vi: 'Chỉ số định giá' },
      hook: {
        en: 'EPS, PE, PB and ROE mean nothing without context: industry benchmarks and earnings cycles.',
        vi: 'EPS, PE, PB, ROE không có nghĩa nếu thiếu ngữ cảnh: chuẩn ngành và chu kỳ lợi nhuận.',
      },
      act: 'read',
      builds: [S.statements],
    },
    {
      slug: S.dividends,
      topic: { en: 'Dividends & rights', vi: 'Cổ tức & quyền' },
      hook: {
        en: 'Par value, ex-date math, cash vs stock dividends, and dilution from rights & ESOP.',
        vi: 'Mệnh giá, tính giá ngày GDKHQ, cổ tức tiền hay cổ phiếu, và pha loãng quyền mua, ESOP.',
      },
      act: 'read',
      builds: [S.settlement, S.ratios],
    },
    {
      slug: S.macro,
      topic: { en: 'Macro & industry', vi: 'Vĩ mô & ngành' },
      hook: {
        en: 'Interest rates, FX and cycles move whole sectors — read the current, not the noise.',
        vi: 'Lãi suất, tỷ giá và chu kỳ di chuyển cả một ngành — đọc dòng chảy, đừng đọc nhiễu.',
      },
      act: 'discipline',
      builds: [S.ratios],
    },
    {
      slug: S.risk,
      topic: { en: 'Risk & psychology', vi: 'Rủi ro & tâm lý' },
      hook: {
        en: 'Margin cuts both ways; herd behaviour, FOMO and how beginners actually lose money.',
        vi: 'Margin hai lưỡi; tâm lý đám đông, FOMO và người mới thật sự thua tiền thế nào.',
      },
      act: 'discipline',
      builds: [S.settlement, S.macro],
    },
    {
      slug: S.plan,
      topic: { en: 'Your first plan', vi: 'Kế hoạch đầu tiên' },
      hook: {
        en: 'A first-year plan: position sizing, DCA and written rules for when to sell.',
        vi: 'Kế hoạch năm đầu: tỷ trọng, DCA và quy tắc bán viết ra giấy.',
      },
      act: 'discipline',
      builds: [S.risk],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc trọn bộ' },
      order: [S.ownership, S.account, S.orders, S.settlement, S.statements, S.ratios, S.dividends, S.macro, S.risk, S.plan],
    },
    {
      id: 'first-trade',
      label: { en: 'Place your first trade', vi: 'Đặt lệnh đầu tiên' },
      who: {
        en: 'You want to trade this week: the mechanics, nothing else yet.',
        vi: 'Bạn muốn đặt lệnh trong tuần này: chỉ cần cơ chế, chuyện khác để sau.',
      },
      order: [S.ownership, S.account, S.orders, S.settlement],
    },
    {
      id: 'long-hold',
      label: { en: 'Invest slow, hold long', vi: 'Đầu tư chậm, nắm dài hạn' },
      who: {
        en: 'You would rather not watch the board every day.',
        vi: 'Bạn không muốn ngồi nhìn bảng giá mỗi ngày.',
      },
      order: [S.ownership, S.statements, S.ratios, S.dividends, S.risk, S.plan],
    },
  ],
};

const B = {
  lifecycle: 'backend-go-http-request-lifecycle',
  rest: 'backend-go-rest-api-design',
  validation: 'backend-go-validation-schemas',
  layering: 'backend-go-layered-architecture',
  testing: 'backend-go-testing-strategy',
  data: 'backend-go-database-access-layer',
  concurrency: 'backend-go-concurrency-in-a-service',
  auth: 'backend-go-auth-oauth2-jwt',
  caching: 'backend-go-caching-queues',
  observability: 'backend-go-observability',
  perf: 'backend-go-performance-p99',
  deploy: 'backend-go-production-deploy',
};

const backend: Series = {
  id: 'backend',
  title: {
    en: 'Backend with Go and Gin',
    vi: 'Backend với Go và Gin',
  },
  kicker: { en: 'A 12-part series', vi: 'Series 12 bài' },
  tagline: {
    en: 'Backend as a ladder for job interviews: each post stands on the one before it, with a Go service you can run and break.',
    vi: 'Backend theo bậc thang để đi phỏng vấn: bài sau đứng trên bài trước, kèm một service Go bạn chạy và phá được.',
  },
  pitch: [
    {
      en: 'Backend interviews do not ask you to recite a framework. They ask why a request is slow, where a rule belongs, what a retry does to your data, and how you would know. The answers are ideas, and ideas are easier to keep when each one is built on the last.',
      vi: 'Phỏng vấn backend không bắt bạn đọc thuộc framework. Người ta hỏi vì sao một request chậm, luật nghiệp vụ nằm ở đâu, retry làm gì với dữ liệu của bạn, và bạn biết bằng cách nào. Câu trả lời là các ý tưởng, và ý tưởng dễ nhớ hơn khi cái sau được xây trên cái trước.',
    },
    {
      en: 'The series starts from one small Go service and Gin, then climbs: the request lifecycle, API design, validation, layers, tests, the database, concurrency, auth, caching and queues, observability, p99, and deploys. Every post ends with the five questions an interviewer is likely to ask, and a quiz of 25 questions: ten you must know cold, fifteen situations to apply them to.',
      vi: 'Series bắt đầu từ một service Go nhỏ với Gin rồi leo dần: vòng đời request, thiết kế API, validate, phân tầng, test, database, concurrency, auth, cache và queue, observability, p99 và triển khai. Mỗi bài kết bằng năm câu phỏng vấn dễ gặp và một quiz 25 câu: mười câu phải nắm chắc, mười lăm tình huống để vận dụng.',
    },
  ],
  credit: {
    en: 'Backend ideas explained with Go and Gin. References: the Go and Gin documentation, MDN, the RFCs, OWASP, the Kubernetes docs and the public post-mortems cited in each post.',
    vi: 'Các ý tưởng backend được giải thích bằng Go và Gin. Tài liệu tham khảo: tài liệu của Go và Gin, MDN, các RFC, OWASP, tài liệu Kubernetes và các post-mortem công khai được trích trong từng bài.',
  },
  cover: {
    title: { accent: 'Go Backend' },
    tagline: 'A Go service, one idea at a time',
    hue: 150,
    image: coverBackend,
    alt: 'Blue and yellow network cables running into a rack of servers in a data center.',
    position: '50% 50%',
    credit: {
      title: 'IBM Portable Modular Data Center',
      author: 'Raysonho @ Open Grid Scheduler / Grid Engine',
      url: 'https://commons.wikimedia.org/wiki/File:IBMPortableModularDataCenter3.jpg',
      license: 'CC BY 3.0',
    },
  },
  outcomes: [
    {
      en: 'Explain a request from the URL to your handler, and design APIs by resource with status codes that mean something.',
      vi: 'Giải thích một request từ URL tới handler của bạn, và thiết kế API theo resource với status code đúng nghĩa.',
    },
    {
      en: 'Keep handlers thin and rules testable: layers, seams, fakes, and a database layer that does not leak connections.',
      vi: 'Giữ handler mỏng và luật nghiệp vụ test được: phân tầng, seam, fake, và tầng database không làm rò connection.',
    },
    {
      en: 'Reason about a service under load: cancellation, timeouts, caching, queues, retries, and what p99 really says.',
      vi: 'Lập luận về service khi chịu tải: huỷ request, timeout, cache, queue, retry, và p99 thật sự nói gì.',
    },
    {
      en: 'Secure, observe and ship it: auth and object-level checks, logs, metrics, traces, and a deploy that does not drop requests.',
      vi: 'Bảo mật, quan sát và bàn giao nó: auth và kiểm tra theo từng object, log, metric, trace, và một bản deploy không làm rơi request.',
    },
  ],
  acts: [
    {
      id: 'foundations',
      label: { en: 'Foundations', vi: 'Nền tảng' },
      blurb: { en: 'Requests, API design, validation at the edge', vi: 'Request, thiết kế API, validate ở biên' },
    },
    {
      id: 'building',
      label: { en: 'Building', vi: 'Dựng service' },
      blurb: { en: 'Layers, tests, data, concurrency', vi: 'Phân tầng, test, dữ liệu, concurrency' },
    },
    {
      id: 'operating',
      label: { en: 'Operating', vi: 'Vận hành' },
      blurb: { en: 'Auth, caching, observability, p99, deploys', vi: 'Auth, cache, observability, p99, triển khai' },
    },
  ],
  parts: [
    {
      slug: B.lifecycle,
      topic: { en: 'Request lifecycle', vi: 'Vòng đời request' },
      hook: {
        en: 'From a URL through DNS, TCP and TLS to the exact handler your Gin service runs.',
        vi: 'Từ URL qua DNS, TCP và TLS tới đúng handler mà service Gin của bạn chạy.',
      },
      act: 'foundations',
      builds: [],
    },
    {
      slug: B.rest,
      topic: { en: 'REST design', vi: 'Thiết kế REST' },
      hook: {
        en: 'Resources, verbs, status codes, pagination, idempotency and versioning.',
        vi: 'Resource, verb, status code, phân trang, idempotency và versioning.',
      },
      act: 'foundations',
      builds: [B.lifecycle],
    },
    {
      slug: B.validation,
      topic: { en: 'Validation', vi: 'Validate ở biên' },
      hook: {
        en: 'Everything from outside is untrusted: typed input, 400 versus 422, one error shape.',
        vi: 'Mọi thứ từ ngoài vào đều không đáng tin: input có kiểu, 400 hay 422, một dạng lỗi duy nhất.',
      },
      act: 'foundations',
      builds: [B.rest],
    },
    {
      slug: B.layering,
      topic: { en: 'Layered design', vi: 'Phân tầng' },
      hook: {
        en: 'Handler, service, repository: where each rule lives and why the seam is an interface.',
        vi: 'Handler, service, repository: mỗi luật nằm ở đâu và vì sao seam là một interface.',
      },
      act: 'building',
      builds: [B.validation],
    },
    {
      slug: B.testing,
      topic: { en: 'Testing', vi: 'Kiểm thử' },
      hook: {
        en: 'Fakes over mocks, handler tests without a port, the test pyramid and contract tests.',
        vi: 'Fake hơn mock, test handler không cần cổng mạng, kim tự tháp test và contract test.',
      },
      act: 'building',
      builds: [B.layering],
    },
    {
      slug: B.data,
      topic: { en: 'Data access', vi: 'Tầng dữ liệu' },
      hook: {
        en: 'Connection pools, a transaction per request, migrations and the N+1 you can feel in the tail.',
        vi: 'Connection pool, một transaction mỗi request, migration và lỗi N+1 thấy ngay ở đuôi độ trễ.',
      },
      act: 'building',
      builds: [B.layering, B.testing],
    },
    {
      slug: B.concurrency,
      topic: { en: 'Concurrency', vi: 'Concurrency' },
      hook: {
        en: 'A request cancelled by the client, timeouts on every call out, backpressure and graceful shutdown.',
        vi: 'Request bị client huỷ, timeout cho mọi lời gọi ra ngoài, backpressure và graceful shutdown.',
      },
      act: 'building',
      builds: [B.data],
    },
    {
      slug: B.auth,
      topic: { en: 'Auth', vi: 'Xác thực' },
      hook: {
        en: 'Passwords, JWT and OAuth2, scopes, and the object-level check that stops one user reading another’s data.',
        vi: 'Mật khẩu, JWT và OAuth2, scope, và bước kiểm tra theo từng object để người này không đọc được dữ liệu người kia.',
      },
      act: 'operating',
      builds: [B.lifecycle, B.layering],
    },
    {
      slug: B.caching,
      topic: { en: 'Caching & queues', vi: 'Cache & queue' },
      hook: {
        en: 'Cache-aside, TTLs, stampedes, and a queue with a worker that tolerates at-least-once delivery.',
        vi: 'Cache-aside, TTL, stampede, và một queue với worker chịu được việc giao tin ít nhất một lần.',
      },
      act: 'operating',
      builds: [B.data, B.concurrency],
    },
    {
      slug: B.observability,
      topic: { en: 'Observability', vi: 'Observability' },
      hook: {
        en: 'Structured logs, a request ID, metrics and traces: debug by evidence, not by guess.',
        vi: 'Log có cấu trúc, request ID, metric và trace: debug bằng chứng cứ, không đoán mò.',
      },
      act: 'operating',
      builds: [B.caching],
    },
    {
      slug: B.perf,
      topic: { en: 'Performance', vi: 'Hiệu năng' },
      hook: {
        en: 'p99 over averages, load tests that do not lie, pprof, and tuning pools and timeouts by measurement.',
        vi: 'p99 thay vì trung bình, load test không nói dối, pprof, và chỉnh pool, timeout bằng số đo.',
      },
      act: 'operating',
      builds: [B.observability, B.data],
    },
    {
      slug: B.deploy,
      topic: { en: 'Deploys', vi: 'Triển khai' },
      hook: {
        en: '12-factor config, a multi-stage image, readiness versus liveness, and a rolling update that drops nothing.',
        vi: 'Config kiểu 12-factor, image multi-stage, readiness và liveness, và một rolling update không làm rơi gì.',
      },
      act: 'operating',
      builds: [B.perf, B.observability, B.concurrency],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc cả 12 bài' },
      order: [B.lifecycle, B.rest, B.validation, B.layering, B.testing, B.data, B.concurrency, B.auth, B.caching, B.observability, B.perf, B.deploy],
    },
    {
      id: 'junior',
      label: { en: 'Needed for a junior role', vi: 'Cần cho vị trí junior' },
      who: {
        en: 'The first eight posts: the ones a junior backend interview leans on.',
        vi: 'Tám bài đầu: phần mà phỏng vấn backend junior hay dựa vào.',
      },
      order: [B.lifecycle, B.rest, B.validation, B.layering, B.testing, B.data, B.concurrency, B.auth],
    },
    {
      id: 'mid',
      label: { en: 'Stepping up to mid-level', vi: 'Lên mid-level' },
      who: {
        en: 'Caching, queues, evidence from a live service, p99 and deploys, plus the concurrency they rest on.',
        vi: 'Cache, queue, chứng cứ từ service đang chạy, p99 và triển khai, cùng với concurrency mà chúng dựa vào.',
      },
      order: [B.concurrency, B.caching, B.observability, B.perf, B.deploy],
    },
    {
      id: 'oncall',
      label: { en: 'Incident at 3 a.m.', vi: 'Sự cố lúc 3 giờ sáng' },
      who: {
        en: 'Service slow or down? Evidence first: logs, traces, p99, then the deploy path.',
        vi: 'Service chậm hoặc chết? Chứng cứ trước: log, trace, p99, rồi tới đường deploy.',
      },
      order: [B.observability, B.perf, B.concurrency, B.deploy],
    },
  ],
};

const AT = {
  market: 'ai-trading-the-market',
  signals: 'ai-trading-signals',
  data: 'ai-trading-data',
  statistics: 'ai-trading-statistics',
  regime: 'ai-trading-regime',
  factors: 'ai-trading-factors',
  portfolio: 'ai-trading-portfolio',
  prediction: 'ai-trading-prediction',
  explainable: 'ai-trading-explainable-ai',
  clustering: 'ai-trading-clustering',
  graphs: 'ai-trading-graphs',
  backtest: 'ai-trading-backtest',
  production: 'ai-trading-production',
  deepLearning: 'ai-trading-deep-learning',
  sequence: 'ai-trading-sequence-models',
  orderFlow: 'ai-trading-order-flow',
  nlp: 'ai-trading-financial-nlp',
  gnn: 'ai-trading-gnn',
  rl: 'ai-trading-reinforcement-learning',
  alpha: 'ai-trading-alpha',
  agents: 'ai-trading-agents',
  investmentOs: 'ai-trading-investment-os',
};

const aiTrading: Series = {
  id: 'ai-trading',
  title: {
    en: 'AI for market systems, from the first order to the agent that decides',
    vi: 'AI trong chứng khoán, từ cây lệnh đầu tiên tới agent ra quyết định',
  },
  kicker: { en: 'A 22-part series', vi: 'Series 22 bài' },
  tagline: {
    en: 'Written for beginners: how markets actually trade, where the signal hides in the noise, and how AI earns — or loses — its place in the loop.',
    vi: 'Viết cho người mới: thị trường khớp lệnh ra sao, tín hiệu nằm đâu trong nhiễu, và AI lấy gì mà sống — hoặc thua — trong chuỗi quyết định này.',
  },
  pitch: [
    {
      en: 'Markets are the hardest place to apply machine learning: the signal is faint, the data is never repeated, and everything fights back the moment you trade on it. Most introductions skip that and jump straight to models.',
      vi: 'Thị trường là nơi khó nhất để áp dụng machine learning: tín hiệu rất mỏng, dữ liệu không bao giờ lặp lại, và mọi thứ đều phản ứng lại ngay khi bạn dùng nó. Phần lớn tài liệu bỏ qua điều đó và nhảy thẳng vào mô hình.',
    },
    {
      en: 'This series walks the whole path in order: what an order book is, why prices barely repeat themselves, how data quietly lies, then supervised learning, backtests that do not flatter you, deep learning on the order book, and finally agents that read the news and allocate capital. Every idea lands on a Vietnamese market case.',
      vi: 'Series đi cả con đường theo thứ tự: sổ lệnh là gì, vì sao giá gần như không bao giờ lặp lại, dữ liệu nói dối kiểu nào, rồi supervised learning, backtest không tự lỡ mình, deep learning trên sổ lệnh, và cuối cùng là agent đọc tin và phân bổ vốn. Mọi ý tưởng đều hạ xuống một case thị trường Việt Nam.',
    },
  ],
  credit: {
    en: 'Built on public papers, exchange rules and Vietnamese market cases.',
    vi: 'Dựa trên paper công khai, quy định của sở giao dịch và case thị trường Việt Nam.',
  },
  cover: {
    title: { accent: 'AI', rest: ' for Market Systems' },
    tagline: 'From the first order to the agent that decides',
    hue: 285,
    image: coverAi,
    alt: 'Robonaut 2, a humanoid robot, facing an astronaut in a white spacesuit against a deep blue background.',
    position: '30% 50%',
    credit: {
      title: 'Face-Off Robonaut',
      author: 'Robert Markowitz (NASA)',
      url: 'https://commons.wikimedia.org/wiki/File:Face-Off_Robonaut.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Read an order book and a price chart without guessing what they mean.',
      vi: 'Đọc được sổ lệnh và biểu đồ giá mà không phải đoán.',
    },
    {
      en: 'Say why a model that looked brilliant in a backtest can still lose money.',
      vi: 'Giải thích được vì sao một mô hình đẹp trong backtest vẫn có thể thua lỗ.',
    },
    {
      en: 'Judge a financial data pipeline by what it would have shown on any past date.',
      vi: 'Đánh giá pipeline dữ liệu tài chính theo thứ nó hiển thị tại bất kỳ ngày quá khứ nào.',
    },
    {
      en: 'Know what AI can decide in a trading system — and what must stay human.',
      vi: 'Biết AI quyết được gì trong hệ thống giao dịch — và gì phải giữ cho con người.',
    },
  ],
  acts: [
    {
      id: 'market',
      label: { en: 'The Market', vi: 'Thị trường' },
      blurb: { en: 'How trades actually happen', vi: 'Giao dịch thật sự diễn ra ra sao' },
    },
    {
      id: 'ml',
      label: { en: 'Machine Learning', vi: 'Machine Learning' },
      blurb: { en: 'Learn without fooling yourself', vi: 'Học mà không tự lỡ mình' },
    },
    {
      id: 'dl',
      label: { en: 'Deep Learning', vi: 'Học sâu' },
      blurb: { en: 'Neural nets meet the order book', vi: 'Mạng nơ-ron gặp sổ lệnh' },
    },
    {
      id: 'agentic',
      label: { en: 'RL & Agents', vi: 'RL & Agent' },
      blurb: { en: 'Systems that decide and act', vi: 'Hệ thống tự ra quyết định' },
    },
  ],
  parts: [
    {
      slug: AT.market,
      topic: { en: 'The Market', vi: 'Thị trường' },
      hook: {
        en: 'Order book, matching, candles, limit up/down: the machine every strategy lives inside.',
        vi: 'Sổ lệnh, khớp lệnh, nến, limit up/down: cỗ máy mà mọi chiến lược phải sống trong đó.',
      },
      act: 'market',
      builds: [],
    },
    {
      slug: AT.signals,
      topic: { en: 'Signals', vi: 'Tín hiệu' },
      hook: {
        en: 'Why markets are the hardest place for AI: faint signal, no repeats, everyone fights back.',
        vi: 'Vì sao thị trường là nơi khó nhất cho AI: tín hiệu mỏng, không lặp lại, và ai cũng phản công.',
      },
      act: 'market',
      builds: [AT.market],
    },
    {
      slug: AT.data,
      topic: { en: 'Data', vi: 'Dữ liệu' },
      hook: {
        en: 'Point-in-time data, survivorship bias, corporate actions: how financial data quietly lies.',
        vi: 'Point-in-time, survivorship bias, corporate actions: dữ liệu tài chính nói dối kiểu nào.',
      },
      act: 'market',
      builds: [AT.market],
    },
    {
      slug: AT.statistics,
      topic: { en: 'Statistics', vi: 'Thống kê' },
      hook: {
        en: 'Returns, Sharpe, regression, regularization — the only math this series needs.',
        vi: 'Lợi suất, Sharpe, hồi quy, regularization — lượng toán duy nhất series cần.',
      },
      act: 'market',
      builds: [AT.signals],
    },
    {
      slug: AT.regime,
      topic: { en: 'Regime', vi: 'Chu kỳ thị trường' },
      hook: {
        en: 'Markets change personality; EWMA to HMM, and why last year’s rules stop working.',
        vi: 'Thị trường đổi tính cách; từ EWMA tới HMM, và vì sao luật của năm ngoái ngừng chạy.',
      },
      act: 'market',
      builds: [AT.statistics],
    },
    {
      slug: AT.factors,
      topic: { en: 'Factors', vi: 'Factor' },
      hook: {
        en: 'Momentum, value, size: what a factor is, and why thousands died in the factor zoo.',
        vi: 'Momentum, value, size: factor là gì, và vì sao hàng nghìn factor chết trong factor zoo.',
      },
      act: 'market',
      builds: [AT.data],
    },
    {
      slug: AT.portfolio,
      topic: { en: 'Portfolio', vi: 'Danh mục' },
      hook: {
        en: 'Optimization, risk parity, margin — and what the 2020–25 HOSE margin cuts did to prices.',
        vi: 'Tối ưu, risk parity, margin — và margin cuts HOSE 2020–25 làm gì với giá.',
      },
      act: 'market',
      builds: [AT.regime, AT.factors],
    },
    {
      slug: AT.prediction,
      topic: { en: 'Prediction', vi: 'Dự đoán' },
      hook: {
        en: 'Supervised learning on returns: trees, ensembles, and the Kaggle lessons.',
        vi: 'Supervised learning trên lợi suất: tree, ensemble, và bài học từ Kaggle.',
      },
      act: 'ml',
      builds: [AT.data, AT.statistics],
    },
    {
      slug: AT.explainable,
      topic: { en: 'Explainable AI', vi: 'AI giải thích được' },
      hook: {
        en: 'Why the model ranked it, XAI in finance, and predict-then-rank done right.',
        vi: 'Vì sao mô hình xếp nó cao, XAI trong tài chính, và predict-then-rank đúng cách.',
      },
      act: 'ml',
      builds: [AT.prediction],
    },
    {
      slug: AT.clustering,
      topic: { en: 'Clustering', vi: 'Phân cụm' },
      hook: {
        en: 'Unsupervised structure: clusters, dendrograms, hierarchical risk parity.',
        vi: 'Cấu trúc không nhãn: phân cụm, dendrogram, hierarchical risk parity.',
      },
      act: 'ml',
      builds: [AT.statistics],
    },
    {
      slug: AT.graphs,
      topic: { en: 'Graphs', vi: 'Đồ thị' },
      hook: {
        en: 'Stocks as a network: community detection on VN100, graphs for regime detection.',
        vi: 'Cổ phiếu như một mạng lưới: community detection trên VN100, graph cho regime.',
      },
      act: 'ml',
      builds: [AT.clustering, AT.regime],
    },
    {
      slug: AT.backtest,
      topic: { en: 'Backtest', vi: 'Backtest' },
      hook: {
        en: 'Walk-forward, purged CV, deflated Sharpe: testing without flattering yourself.',
        vi: 'Walk-forward, purged CV, deflated Sharpe: kiểm định mà không tự lừa mình.',
      },
      act: 'ml',
      builds: [AT.prediction],
    },
    {
      slug: AT.production,
      topic: { en: 'Production', vi: 'Triển khai' },
      hook: {
        en: 'From signal to live system: TCA, price impact, and Knight Capital’s 45 minutes.',
        vi: 'Từ signal tới hệ thống thật: TCA, price impact, và 45 phút của Knight Capital.',
      },
      act: 'ml',
      builds: [AT.backtest],
    },
    {
      slug: AT.deepLearning,
      topic: { en: 'Deep Learning', vi: 'Học sâu' },
      hook: {
        en: 'Linear to MLP: what deep nets change about the prediction problem.',
        vi: 'Từ linear tới MLP: deep net đổi gì trong bài toán dự đoán.',
      },
      act: 'dl',
      builds: [AT.prediction],
    },
    {
      slug: AT.sequence,
      topic: { en: 'Sequence Models', vi: 'Mô hình chuỗi' },
      hook: {
        en: 'LSTM, Transformer, Deep Momentum Network, SharpeLoss: learning from time.',
        vi: 'LSTM, Transformer, Deep Momentum Network, SharpeLoss: học từ chuỗi thời gian.',
      },
      act: 'dl',
      builds: [AT.deepLearning],
    },
    {
      slug: AT.orderFlow,
      topic: { en: 'Order Flow', vi: 'Dòng lệnh' },
      hook: {
        en: 'Inside the microstructure: imbalance, DeepLOB, and reading the book like a model.',
        vi: 'Trong vi cấu trúc: imbalance, DeepLOB, và đọc sổ lệnh như một mô hình.',
      },
      act: 'dl',
      builds: [AT.sequence],
    },
    {
      slug: AT.nlp,
      topic: { en: 'Financial NLP', vi: 'NLP tài chính' },
      hook: {
        en: 'LLMs read the news: word lists, embeddings, sentiment before price.',
        vi: 'LLM đọc tin: bộ từ, embedding, cảm xúc đi trước giá.',
      },
      act: 'dl',
      builds: [AT.deepLearning],
    },
    {
      slug: AT.gnn,
      topic: { en: 'GNN', vi: 'GNN' },
      hook: {
        en: 'Graph attention for stock ranking and regime-adaptive portfolios.',
        vi: 'Graph attention cho xếp hạng cổ phiếu và danh mục thích ứng regime.',
      },
      act: 'dl',
      builds: [AT.graphs, AT.sequence],
    },
    {
      slug: AT.rl,
      topic: { en: 'Reinforcement Learning', vi: 'Học tăng cường' },
      hook: {
        en: 'MDP to DQN/PPO: an agent learns to trade — and learns to hack your backtest.',
        vi: 'MDP tới DQN/PPO: agent học giao dịch — và học cách hack backtest của bạn.',
      },
      act: 'agentic',
      builds: [AT.deepLearning, AT.orderFlow],
    },
    {
      slug: AT.alpha,
      topic: { en: 'Alpha', vi: 'Alpha' },
      hook: {
        en: 'Search for strategies: genetic programming, MCTS, MuZero-inspired discovery.',
        vi: 'Tìm kiếm chiến lược: genetic programming, MCTS, khai phá kiểu MuZero.',
      },
      act: 'agentic',
      builds: [AT.rl],
    },
    {
      slug: AT.agents,
      topic: { en: 'Agents', vi: 'Agent' },
      hook: {
        en: 'LLM agents do the research: RAG, news pipelines, agentic valuation.',
        vi: 'LLM agent làm phần nghiên cứu: RAG, pipeline tin tức, agentic valuation.',
      },
      act: 'agentic',
      builds: [AT.nlp],
    },
    {
      slug: AT.investmentOs,
      topic: { en: 'Investment OS', vi: 'Hệ thống đầu tư' },
      hook: {
        en: 'Multi-agent investment teams, evaluation, and the limits of delegating judgement.',
        vi: 'Đội đầu tư đa agent, đánh giá, và giới hạn của việc giao phó phán đoán.',
      },
      act: 'agentic',
      builds: [AT.rl, AT.agents],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc hết series' },
      order: Object.values(AT),
    },
    {
      id: 'beginner',
      label: { en: 'New to markets & AI', vi: 'Chưa biết gì, đi từ đầu' },
      who: {
        en: 'You have never traded or trained a model. Act 1 is your course.',
        vi: 'Bạn chưa từng giao dịch hay huấn luyện mô hình. Act 1 là khóa học của bạn.',
      },
      order: [AT.market, AT.signals, AT.data, AT.statistics, AT.regime, AT.factors, AT.portfolio],
    },
    {
      id: 'ml',
      label: { en: 'ML engineer entering quant', vi: 'ML engineer chuyển sang quant' },
      who: {
        en: 'You know sklearn and PyTorch. Skip the tutorials, learn the market.',
        vi: 'Bạn rành sklearn và PyTorch. Bỏ phần tutorial, học phần thị trường.',
      },
      order: [AT.data, AT.statistics, AT.prediction, AT.backtest, AT.production, AT.deepLearning, AT.sequence, AT.orderFlow],
    },
    {
      id: 'quant',
      label: { en: 'Traditional quant learning AI', vi: 'Quant truyền thống học AI' },
      who: {
        en: 'You know portfolios and risk. See what the models add.',
        vi: 'Bạn rành danh mục và rủi ro. Xem mô hình thêm được gì.',
      },
      order: [AT.signals, AT.statistics, AT.regime, AT.factors, AT.portfolio, AT.prediction, AT.explainable, AT.clustering, AT.backtest],
    },
  ],
};

const A = {
  intro: 'arch-big-picture',
  thinking: 'arch-thinking-like-an-architect',
  modularity: 'arch-modularity-cohesion-coupling-connascence',
  characteristics: 'arch-characteristics-defining-and-finding',
  governance: 'arch-fitness-functions-governance',
  quantum: 'arch-quantum-scope',
  components: 'arch-component-based-thinking',
  distributed: 'arch-monolith-or-distributed',
  layered: 'arch-layered-and-modular-monolith',
  pipeline: 'arch-pipeline-and-microkernel',
  serviceBased: 'arch-service-based',
  eventDriven: 'arch-event-driven-broker-mediator',
  spaceBased: 'arch-space-based-load-spikes',
  microservices: 'arch-soa-and-microservices',
  choosing: 'arch-choosing-a-style-and-patterns',
  decisions: 'arch-decisions-and-adrs',
  risk: 'arch-risk-matrix-and-risk-storming',
  diagramming: 'arch-diagramming-c4',
  teams: 'arch-teams-negotiation-leadership',
  laws: 'arch-intersections-and-laws',
  summary: 'arch-summary',
};

const softwareArchitecture: Series = {
  id: 'software-architecture',
  title: {
    en: 'Software architecture, one trade-off at a time',
    vi: 'Kiến trúc phần mềm và những lần đánh đổi',
  },
  kicker: { en: 'A 21-part series', vi: 'Series 21 bài' },
  tagline: {
    en: 'Stop asking which architecture is best. Learn to name what each one costs, then pick on purpose.',
    vi: 'Không có kiến trúc tốt nhất, chỉ có kiến trúc phù hợp. Hiểu cái giá của từng kiểu rồi hãy chọn.',
  },
  pitch: [
    {
      en: 'Every architecture question has the same honest answer: it depends. This series is about what it depends on, and how to say so with reasons instead of a shrug.',
      vi: 'Hỏi về kiến trúc, câu trả lời trung thực nhất thường là "còn tùy". Series này giúp bạn hiểu tùy vào điều gì, để giải thích được lựa chọn của mình.',
    },
    {
      en: 'Three made-up companies carry the whole series: a sandwich chain going online, an electronics recycler, and a live auction site. Each post takes one idea, applies it to one of them, checks it against a real system, and lets you push the trade-off yourself in an interactive demo. Each post stands on the one before it, so read them in order.',
      vi: 'Xuyên suốt series là ba công ty giả định: một chuỗi sandwich bán hàng online, một công ty thu mua đồ điện tử cũ và một sàn đấu giá trực tiếp. Mỗi bài áp một ý vào một công ty, đối chiếu với hệ thống thật, kèm demo để bạn tự thử trade-off. Bài sau dựa trên bài trước, nên đọc theo thứ tự.',
    },
  ],
  credit: {
    en: 'Built on Fundamentals of Software Architecture (2nd edition) by Mark Richards and Neal Ford and its three architecture katas, extended with real-world cases, drawn diagrams and interactive demos.',
    vi: 'Dựa trên Fundamentals of Software Architecture (bản 2) của Mark Richards và Neal Ford cùng ba bài kata trong sách, bổ sung case thực tế, sơ đồ và demo tương tác.',
  },
  cover: {
    title: { lead: 'Software ', accent: 'Architecture' },
    tagline: 'Trade-offs you can name, defend and draw',
    hue: 180,
    image: coverArch,
    alt: 'A construction worker bolting a beam high on the steel frame of the Empire State Building, with Manhattan far below, photographed by Lewis Hine in 1930.',
    position: '50% 50%',
    credit: {
      title: 'Photograph of a Workman on the Framework of the Empire State Building (NARA 518290)',
      author: 'Lewis Hine',
      url: 'https://commons.wikimedia.org/wiki/File:Photograph_of_a_Workman_on_the_Framework_of_the_Empire_State_Building_-_NARA_-_518290.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Turn vague requirements into the architecture characteristics that actually drive a design.',
      vi: 'Từ yêu cầu còn mơ hồ, xác định các characteristic quyết định thiết kế.',
    },
    {
      en: 'Compare nine architecture styles by what they cost, not by what is fashionable.',
      vi: 'So sánh chín style dựa trên cái giá phải trả, không chạy theo xu hướng.',
    },
    {
      en: 'Find where one system needs to split, using quanta, coupling and components.',
      vi: 'Biết nên tách hệ thống ở đâu, dựa vào quantum, coupling và component.',
    },
    {
      en: 'Write decisions down as ADRs, find risks with your team, and draw diagrams people can read.',
      vi: 'Ghi quyết định bằng ADR, cùng team đánh giá rủi ro và vẽ sơ đồ dễ hiểu.',
    },
  ],
  acts: [
    {
      id: 'start',
      label: { en: 'Start here', vi: 'Bắt đầu' },
      blurb: { en: 'The map and the three katas', vi: 'Bản đồ và ba kata' },
    },
    {
      id: 'foundations',
      label: { en: 'Foundations', vi: 'Nền tảng' },
      blurb: { en: 'Characteristics, modularity, components', vi: 'Characteristic, modularity, component' },
    },
    {
      id: 'styles',
      label: { en: 'Styles', vi: 'Style kiến trúc' },
      blurb: { en: 'Nine named topologies and how to choose', vi: 'Chín kiểu kiến trúc và cách chọn' },
    },
    {
      id: 'practice',
      label: { en: 'Practice', vi: 'Thực hành' },
      blurb: { en: 'Decisions, risk, diagrams, people', vi: 'Quyết định, rủi ro, sơ đồ và con người' },
    },
    {
      id: 'wrap-up',
      label: { en: 'Wrap-up', vi: 'Tổng kết' },
      blurb: { en: 'Everything in one picture', vi: 'Toàn bộ trong một bức tranh' },
    },
  ],
  parts: [
    {
      slug: A.intro,
      topic: { en: 'The big picture', vi: 'Bức tranh tổng thể' },
      hook: {
        en: 'What an architect decides, why the answer is always "it depends", and the three katas we will design.',
        vi: 'Công việc của một architect, vì sao mọi lựa chọn kiến trúc đều là đánh đổi, và ba bài kata dùng xuyên suốt series.',
      },
      act: 'start',
      builds: [],
    },
    {
      slug: A.thinking,
      topic: { en: 'Thinking like an architect', vi: 'Tư duy như architect' },
      hook: {
        en: 'Architecture vs design, breadth over depth, and trade-off analysis as a daily habit.',
        vi: 'Kiến trúc khác thiết kế ở đâu, vì sao cần hiểu rộng hơn hiểu sâu, và thói quen cân nhắc trade-off.',
      },
      act: 'foundations',
      builds: [A.intro],
    },
    {
      slug: A.modularity,
      topic: { en: 'Modularity', vi: 'Modularity' },
      hook: {
        en: 'Cohesion, coupling and connascence: measuring how tangled your code really is.',
        vi: 'Đo mức độ phụ thuộc giữa các phần trong code qua cohesion, coupling và connascence.',
      },
      act: 'foundations',
      builds: [A.thinking],
    },
    {
      slug: A.characteristics,
      topic: { en: 'Architecture characteristics', vi: 'Architecture characteristic' },
      hook: {
        en: 'Read the "-ilities" hidden in requirements, and pick the few that matter most.',
        vi: 'Tìm ra các "-ility" ẩn trong yêu cầu và chọn vài cái quan trọng nhất.',
      },
      act: 'foundations',
      builds: [A.modularity],
    },
    {
      slug: A.quantum,
      topic: { en: 'Architecture quantum', vi: 'Architecture quantum' },
      hook: {
        en: 'When one set of characteristics cannot fit the whole system, and where the seams go.',
        vi: 'Khi một bộ characteristic không hợp cho cả hệ thống, và nên đặt ranh giới ở đâu.',
      },
      act: 'foundations',
      builds: [A.characteristics],
    },
    {
      slug: A.components,
      topic: { en: 'Component thinking', vi: 'Tư duy theo component' },
      hook: {
        en: 'Find logical components from actors and actions, then split them by characteristics.',
        vi: 'Xác định logical component từ actor và action, rồi tách tiếp theo characteristic.',
      },
      act: 'foundations',
      builds: [A.quantum],
    },
    {
      slug: A.governance,
      topic: { en: 'Fitness functions', vi: 'Fitness function' },
      hook: {
        en: 'Measure characteristics and guard them with automated checks, not wiki pages.',
        vi: 'Đo characteristic và giữ chúng bằng kiểm tra tự động, không chỉ ghi trên wiki.',
      },
      act: 'foundations',
      builds: [A.characteristics, A.components],
    },
    {
      slug: A.distributed,
      topic: { en: 'Monolith or distributed?', vi: 'Monolith hay phân tán?' },
      hook: {
        en: 'Technical vs domain partitioning, and the fallacies you sign up for when you distribute.',
        vi: 'Chia theo tầng kỹ thuật hay theo domain, và những ngộ nhận khi chuyển sang hệ phân tán.',
      },
      act: 'styles',
      builds: [A.components],
    },
    {
      slug: A.layered,
      topic: { en: 'Layered & modular monolith', vi: 'Layered & modular monolith' },
      hook: {
        en: 'The cheapest styles to start with, and the point where each one starts to hurt.',
        vi: 'Hai kiểu rẻ nhất để bắt đầu, và khi nào chúng chạm giới hạn.',
      },
      act: 'styles',
      builds: [A.distributed],
    },
    {
      slug: A.pipeline,
      topic: { en: 'Pipeline & microkernel', vi: 'Pipeline & microkernel' },
      hook: {
        en: 'Filters in a row and plug-ins around a core: small styles that solve specific problems well.',
        vi: 'Pipeline xử lý dữ liệu qua từng bước nối tiếp, microkernel mở rộng một lõi gọn bằng plug-in.',
      },
      act: 'styles',
      builds: [A.components, A.layered],
    },
    {
      slug: A.serviceBased,
      topic: { en: 'Service-based', vi: 'Service-based' },
      hook: {
        en: 'A few coarse services and a shared database: the pragmatic first step out of a monolith.',
        vi: 'Vài service lớn dùng chung database: bước đầu thực tế khi tách khỏi monolith.',
      },
      act: 'styles',
      builds: [A.distributed, A.layered],
    },
    {
      slug: A.eventDriven,
      topic: { en: 'Event-driven', vi: 'Event-driven' },
      hook: {
        en: 'Choreography vs mediator, events vs messages, and what to do when a step fails.',
        vi: 'Choreography hay mediator, event khác message thế nào, và xử lý ra sao khi một bước lỗi.',
      },
      act: 'styles',
      builds: [A.distributed, A.layered],
    },
    {
      slug: A.spaceBased,
      topic: { en: 'Space-based', vi: 'Space-based' },
      hook: {
        en: 'Take the database out of the hot path to survive sudden spikes of users.',
        vi: 'Đưa database ra khỏi luồng xử lý chính để chịu được lượng truy cập tăng đột biến.',
      },
      act: 'styles',
      builds: [A.characteristics, A.distributed, A.eventDriven],
    },
    {
      slug: A.microservices,
      topic: { en: 'SOA & microservices', vi: 'SOA & microservices' },
      hook: {
        en: 'Why orchestrated SOA failed, and what microservices changed: bounded contexts and real independence.',
        vi: 'Vì sao SOA điều phối tập trung thất bại, và microservices khắc phục bằng bounded context, triển khai độc lập.',
      },
      act: 'styles',
      builds: [A.distributed, A.serviceBased, A.eventDriven],
    },
    {
      slug: A.choosing,
      topic: { en: 'Choosing a style', vi: 'Chọn style' },
      hook: {
        en: 'All nine styles side by side, the questions that decide between them, and patterns like hexagonal.',
        vi: 'Đặt chín style cạnh nhau, các câu hỏi để chốt lựa chọn, và pattern như hexagonal.',
      },
      act: 'styles',
      builds: [A.characteristics, A.layered, A.pipeline, A.serviceBased, A.eventDriven, A.spaceBased, A.microservices],
    },
    {
      slug: A.decisions,
      topic: { en: 'Decisions & ADRs', vi: 'Quyết định & ADR' },
      hook: {
        en: 'Which decisions are architectural, the anti-patterns around them, and ADRs that people read.',
        vi: 'Quyết định nào là quyết định kiến trúc, các anti-pattern thường gặp, và cách viết ADR dễ đọc.',
      },
      act: 'practice',
      builds: [A.choosing, A.governance],
    },
    {
      slug: A.risk,
      topic: { en: 'Risk storming', vi: 'Risk storming' },
      hook: {
        en: 'A risk matrix you can fill in, and how a team finds risks together before production does.',
        vi: 'Đánh giá rủi ro bằng risk matrix, và cách cả team phát hiện vấn đề trước khi lên production.',
      },
      act: 'practice',
      builds: [A.decisions, A.characteristics],
    },
    {
      slug: A.diagramming,
      topic: { en: 'Diagramming & C4', vi: 'Vẽ sơ đồ & C4' },
      hook: {
        en: 'Diagrams that stay consistent from the big picture down to a component, with C4.',
        vi: 'Vẽ sơ đồ nhất quán từ tổng thể đến từng component với mô hình C4.',
      },
      act: 'practice',
      builds: [A.components, A.decisions, A.risk],
    },
    {
      slug: A.teams,
      topic: { en: 'Teams & negotiation', vi: 'Team & đàm phán' },
      hook: {
        en: 'How much control an architect should take, and how to win an argument without making enemies.',
        vi: 'Architect nên can thiệp vào team đến đâu, và cách thuyết phục mà không mất lòng.',
      },
      act: 'practice',
      builds: [A.decisions, A.risk],
    },
    {
      slug: A.laws,
      topic: { en: 'Intersections & laws', vi: 'Giao điểm & ba định luật' },
      hook: {
        en: 'Where architecture meets data, infrastructure, teams and AI, and the three laws revisited.',
        vi: 'Kiến trúc giao thoa với dữ liệu, hạ tầng, team và AI, rồi nhìn lại ba định luật.',
      },
      act: 'practice',
      builds: [A.teams, A.choosing],
    },
    {
      slug: A.summary,
      topic: { en: 'Summary', vi: 'Tổng kết' },
      hook: {
        en: 'Each kata redesigned end to end with everything from the series, plus a one-page cheat sheet.',
        vi: 'Thiết kế lại từng kata với những gì đã học, kèm cheat sheet một trang.',
      },
      act: 'wrap-up',
      builds: [A.choosing, A.decisions, A.laws],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc cả 21 bài' },
      order: [
        A.intro, A.thinking, A.modularity, A.characteristics, A.quantum, A.components, A.governance,
        A.distributed, A.layered, A.pipeline, A.serviceBased, A.eventDriven, A.spaceBased, A.microservices, A.choosing,
        A.decisions, A.risk, A.diagramming, A.teams, A.laws, A.summary,
      ],
    },
    {
      id: 'pick-a-style',
      label: { en: 'Picking a style for a new system', vi: 'Chọn style cho hệ thống mới' },
      who: {
        en: 'Starting something new? From requirements to a style you can defend in a review.',
        vi: 'Sắp xây hệ thống mới? Đi từ yêu cầu đến một style bạn giải thích được vì sao chọn.',
      },
      order: [A.intro, A.characteristics, A.quantum, A.distributed, A.choosing, A.decisions],
    },
    {
      id: 'dev-to-architect',
      label: { en: 'From developer to architect', vi: 'Từ developer lên architect' },
      who: {
        en: 'The thinking and people skills the job adds on top of code.',
        vi: 'Cách tư duy và kỹ năng làm việc với người mà vai trò này cần, ngoài viết code.',
      },
      order: [A.thinking, A.modularity, A.decisions, A.risk, A.diagramming, A.teams],
    },
    {
      id: 'interview',
      label: { en: 'Quick review before an interview', vi: 'Ôn nhanh trước buổi phỏng vấn' },
      who: {
        en: 'The core vocabulary and the style trade-offs interviewers ask about.',
        vi: 'Khái niệm cốt lõi và các trade-off giữa style hay gặp khi phỏng vấn.',
      },
      order: [A.intro, A.characteristics, A.distributed, A.choosing, A.summary],
    },
  ],
};

const N = {
  wire: 'net-what-the-network-is-for-a-programmer',
  ip: 'net-ip-subnets-nat',
  dns: 'net-dns',
  udpTcp: 'net-udp-and-tcp-connections',
  tcpRel: 'net-tcp-reliability',
  tcpProd: 'net-tcp-in-production',
  http1: 'net-http-1-1',
  tls: 'net-tls-and-https',
  http23: 'net-http-2-http-3-quic',
  proxies: 'net-proxies-and-load-balancers',
  realtime: 'net-websocket-sse-grpc',
  epoll: 'net-server-io-epoll',
  reliable: 'net-reliable-systems-on-unreliable-networks',
  debug: 'net-debugging-and-mock-interview',
};

const net: Series = {
  id: 'net',
  title: {
    en: 'Computer networking for Senior SWE interviews',
    vi: 'Mạng máy tính cho phỏng vấn Senior SWE',
  },
  kicker: { en: 'A 14-part series', vi: 'Series 14 bài' },
  tagline: {
    en: 'From raw bytes on a socket to production outages and "what happens when you type a URL", one rung at a time.',
    vi: 'Từ từng byte trên socket tới sự cố production và câu hỏi "gõ một URL chuyện gì xảy ra", đi từng bậc một.',
  },
  pitch: [
    {
      en: 'Senior backend interviews rarely ask you to recite OSI layer numbers. They ask why a request took three round trips, why TIME_WAIT piled up on your proxy, or why HTTP/2 stalls when a single packet drops.',
      vi: 'Phỏng vấn Senior backend ít khi hỏi thuộc lòng 7 tầng OSI. Người ta hỏi vì sao một request tốn 3 vòng khứ hồi, vì sao TIME_WAIT chất đống trên proxy, hay vì sao HTTP/2 khựng lại khi rớt một gói tin.',
    },
    {
      en: 'Each post is short, visual, and stands on the one before it: no concept is used before it is taught. Small socket examples run in Go, and real measurements come from shell tools you can run yourself.',
      vi: 'Mỗi bài ngắn gọn, có hình minh họa cho từng mục, và đứng trên bài trước: không dùng khái niệm trước khi dạy. Ví dụ socket viết bằng Go, số đo lấy từ lệnh shell chạy thật.',
    },
  ],
  credit: {
    en: 'Drawn from RFCs, Linux kernel networking documentation, and verified production postmortems.',
    vi: 'Tổng hợp từ RFC, tài liệu mạng của nhân Linux và các phân tích sự cố production đã kiểm chứng.',
  },
  cover: {
    title: { lead: 'Computer ', accent: 'Networking', rest: ' for Engineers' },
    tagline: 'Bytes, round trips and what breaks in production',
    hue: 205,
    image: coverBackend,
    alt: 'Blue and yellow network cables running into a rack of servers in a data center.',
    position: '50% 50%',
    credit: {
      title: 'IBM Portable Modular Data Center',
      author: 'Raysonho @ Open Grid Scheduler / Grid Engine',
      url: 'https://commons.wikimedia.org/wiki/File:IBMPortableModularDataCenter3.jpg',
      license: 'CC BY 3.0',
    },
  },
  outcomes: [
    {
      en: 'Trace "what happens when you type a URL" end-to-end with exact round-trip costs and failure modes.',
      vi: 'Lần theo toàn bộ hành trình khi gõ một URL, kèm số vòng khứ hồi và các điểm hay hỏng.',
    },
    {
      en: 'Explain TCP states, TIME_WAIT, backlog queues, and HTTP/2 vs HTTP/3 head-of-line blocking.',
      vi: 'Giải thích trạng thái TCP, TIME_WAIT, hàng đợi backlog và head-of-line blocking giữa HTTP/2 với HTTP/3.',
    },
    {
      en: 'Diagnose latency, resets, and connection exhaustion using dig, curl -w, ss, and tcpdump.',
      vi: 'Khoanh vùng độ trễ, reset kết nối và cạn cổng bằng dig, curl -w, ss và tcpdump.',
    },
  ],
  acts: [
    {
      id: 'wire',
      label: { en: '1. Wire & addresses', vi: '1. Dây mạng & địa chỉ' },
      blurb: {
        en: 'Bytes, packets, IP addresses, NAT, and turning names into addresses.',
        vi: 'Byte, gói tin, địa chỉ IP, NAT và đổi tên miền sang địa chỉ.',
      },
    },
    {
      id: 'transport',
      label: { en: '2. Transport', vi: '2. Tầng vận chuyển' },
      blurb: {
        en: 'UDP vs TCP, reliability, congestion control, and production socket limits.',
        vi: 'UDP với TCP, độ tin cậy, kiểm soát nghẽn và giới hạn socket ngoài production.',
      },
    },
    {
      id: 'app',
      label: { en: '3. Web & TLS', vi: '3. Web & TLS' },
      blurb: {
        en: 'HTTP/1.1, TLS 1.3, HTTP/2, QUIC/HTTP/3, proxies, and streaming protocols.',
        vi: 'HTTP/1.1, TLS 1.3, HTTP/2, QUIC/HTTP/3, proxy và các giao thức stream.',
      },
    },
    {
      id: 'ops',
      label: { en: '4. Servers & ops', vi: '4. Server & vận hành' },
      blurb: {
        en: 'epoll, resilient retries, debugging tools, and mock interview walkthrough.',
        vi: 'epoll, retry an toàn, công cụ debug và luyện trả lời phỏng vấn.',
      },
    },
  ],
  parts: [
    {
      slug: N.wire,
      topic: { en: 'Bytes, packets & sockets', vi: 'Byte, gói tin & socket' },
      hook: {
        en: 'Two programs only exchange raw bytes; packets, layers, ports, and sockets make that usable.',
        vi: 'Hai chương trình chỉ trao đổi byte thô; gói tin, phân tầng, cổng và socket biến nó thành công cụ lập trình.',
      },
      act: 'wire',
      builds: [],
    },
    {
      slug: N.ip,
      topic: { en: 'IP, subnets & NAT', vi: 'IP, subnet & NAT' },
      hook: {
        en: 'CIDR blocks, private vs public ranges, NAT translation, MTU fragmentation, and IPv6.',
        vi: 'Dải CIDR, IP riêng với công cộng, NAT, phân mảnh theo MTU và IPv6.',
      },
      act: 'wire',
      builds: [N.wire],
    },
    {
      slug: N.dns,
      topic: { en: 'DNS & caching', vi: 'DNS & bộ nhớ đệm' },
      hook: {
        en: 'Recursive resolution, record types, TTL trade-offs, UDP vs TCP, and DNS outages.',
        vi: 'Phân giải đệ quy, các loại bản ghi, đánh đổi TTL, UDP với TCP và sự cố DNS.',
      },
      act: 'wire',
      builds: [N.ip],
    },
    {
      slug: N.udpTcp,
      topic: { en: 'UDP & TCP connections', vi: 'UDP & kết nối TCP' },
      hook: {
        en: 'Send-and-forget datagrams vs 3-way handshake, connection state machine, and 4-way close.',
        vi: 'Datagram gửi-rồi-quên đối chiếu bắt tay 3 bước, máy trạng thái và đóng 4 bước.',
      },
      act: 'transport',
      builds: [N.wire, N.dns],
    },
    {
      slug: N.tcpRel,
      topic: { en: 'TCP reliability', vi: 'Độ tin cậy của TCP' },
      hook: {
        en: 'Sequence numbers, ACKs, retransmission, sliding window, congestion control, and Nagle.',
        vi: 'Số thứ tự, ACK, gửi lại, cửa sổ trượt, kiểm soát nghẽn và thuật toán Nagle.',
      },
      act: 'transport',
      builds: [N.udpTcp],
    },
    {
      slug: N.tcpProd,
      topic: { en: 'TCP in production', vi: 'TCP ngoài production' },
      hook: {
        en: 'TIME_WAIT, SYN/accept backlogs, keep-alive, RST, connection pooling, and ss.',
        vi: 'TIME_WAIT, hàng đợi SYN/accept, keep-alive, RST, connection pool và lệnh ss.',
      },
      act: 'transport',
      builds: [N.tcpRel],
    },
    {
      slug: N.http1,
      topic: { en: 'HTTP/1.1', vi: 'HTTP/1.1' },
      hook: {
        en: 'Request/response anatomy, methods, status codes, persistent connections, caching, and CORS.',
        vi: 'Cấu trúc bản tin, method, mã trạng thái, giữ kết nối, cache và CORS.',
      },
      act: 'app',
      builds: [N.tcpProd],
    },
    {
      slug: N.tls,
      topic: { en: 'TLS & HTTPS', vi: 'TLS & HTTPS' },
      hook: {
        en: 'Certificates, trust chains, TLS 1.2 vs 1.3 round trips, resumption, SNI, and mTLS.',
        vi: 'Chứng chỉ, chuỗi tin cậy, số vòng TLS 1.2 vs 1.3, resumption, SNI và mTLS.',
      },
      act: 'app',
      builds: [N.http1],
    },
    {
      slug: N.http23,
      topic: { en: 'HTTP/2, HTTP/3 & QUIC', vi: 'HTTP/2, HTTP/3 & QUIC' },
      hook: {
        en: 'Multiplexing, HTTP vs TCP head-of-line blocking, QUIC over UDP, and 0-RTT.',
        vi: 'Ghép kênh, tắc đầu hàng ở HTTP vs TCP, QUIC trên UDP và 0-RTT.',
      },
      act: 'app',
      builds: [N.tls],
    },
    {
      slug: N.proxies,
      topic: { en: 'Proxies & load balancers', vi: 'Proxy & cân bằng tải' },
      hook: {
        en: 'Forward vs reverse proxy, L4 vs L7, health checks, X-Forwarded-For, TLS termination, and CDN.',
        vi: 'Forward với reverse proxy, L4 với L7, health check, X-Forwarded-For, ngắt TLS và CDN.',
      },
      act: 'app',
      builds: [N.http23],
    },
    {
      slug: N.realtime,
      topic: { en: 'WebSocket, SSE & gRPC', vi: 'WebSocket, SSE & gRPC' },
      hook: {
        en: 'Long-lived traffic shapes, HTTP/1.1 upgrades, server-sent events, and gRPC over HTTP/2.',
        vi: 'Kết nối giữ lâu, nâng cấp WebSocket, SSE và gRPC chạy trên HTTP/2.',
      },
      act: 'app',
      builds: [N.proxies],
    },
    {
      slug: N.epoll,
      topic: { en: 'Server I/O & epoll', vi: 'I/O server & epoll' },
      hook: {
        en: 'Blocking vs non-blocking I/O, select/poll/epoll, event loops, C10K, and file descriptor limits.',
        vi: 'I/O chặn với không chặn, select/poll/epoll, event loop, bài toán C10K và giới hạn fd.',
      },
      act: 'ops',
      builds: [N.tcpProd, N.realtime],
    },
    {
      slug: N.reliable,
      topic: { en: 'Resilience on bad networks', vi: 'Hệ thống bền trên mạng lỗi' },
      hook: {
        en: 'Timeouts, exponential backoff with jitter, idempotency, circuit breakers, and backpressure.',
        vi: 'Timeout, retry có backoff + jitter, idempotency, circuit breaker và backpressure.',
      },
      act: 'ops',
      builds: [N.proxies, N.epoll],
    },
    {
      slug: N.debug,
      topic: { en: 'Debugging & mock interview', vi: 'Debug & phỏng vấn tổng hợp' },
      hook: {
        en: 'Find the failing layer with dig, ping, traceroute, curl -w, ss and tcpdump; walk the type-a-URL journey; answer like a senior round.',
        vi: 'Khoanh vùng tầng hỏng bằng dig, ping, traceroute, curl -w, ss và tcpdump; đi hết hành trình gõ URL; trả lời như một vòng senior.',
      },
      act: 'ops',
      builds: [N.reliable],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc hết series' },
      order: Object.values(N),
    },
    {
      id: 'interview',
      label: { en: 'Senior backend interview sprint', vi: 'Ôn nhanh phỏng vấn Senior' },
      who: {
        en: 'Focus on the questions interviewers dig into most: DNS, TCP production limits, TLS, HTTP/2-3, and debugging.',
        vi: 'Tập trung vào các phần hay bị hỏi sâu: DNS, giới hạn TCP, TLS, HTTP/2-3 và debug.',
      },
      order: [N.wire, N.dns, N.udpTcp, N.tcpProd, N.tls, N.http23, N.proxies, N.debug],
    },
  ],
};

const DS = {
  arrays: 'dsa-arrays-sets-binary-search',
  bigO: 'dsa-big-o',
  sorts: 'dsa-simple-sorts',
  hash: 'dsa-hash-tables',
  stacks: 'dsa-stacks-queues',
  recursion: 'dsa-recursion',
  dp: 'dsa-dynamic-programming',
  quick: 'dsa-quicksort-quickselect',
  linked: 'dsa-linked-lists',
  bst: 'dsa-binary-search-trees',
  heaps: 'dsa-heaps',
  tries: 'dsa-tries',
  graphs: 'dsa-graphs',
  space: 'dsa-space-and-optimization',
  ivArrays: 'dsa-interview-arrays-hashing',
  ivStrings: 'dsa-interview-strings',
  ivHeaps: 'dsa-interview-sorting-heaps',
  ivGraphs: 'dsa-interview-trees-graphs',
  ivDp: 'dsa-interview-dynamic-programming',
  ivMock: 'dsa-mock-interview',
};

const dsa: Series = {
  id: 'dsa',
  title: {
    en: 'Data structures and algorithms, the common-sense way',
    vi: 'Cấu trúc dữ liệu và giải thuật, hiểu bằng lẽ thường',
  },
  kicker: { en: 'A 20-part series', vi: 'Series 20 bài' },
  tagline: {
    en: 'A short reference to learn the system by heart: count the steps, then pick the structure that saves them.',
    vi: 'Bản tham khảo ngắn để thuộc cả hệ thống: đếm số bước, rồi chọn cấu trúc giúp bớt bước.',
  },
  pitch: [
    {
      en: 'Every structure here exists because a simpler one costs too many steps for some job. Each post asks four questions per idea: why it exists, what it solves, how it works, and when to use it or not.',
      vi: 'Mỗi cấu trúc ở đây ra đời vì một cấu trúc đơn giản hơn tốn quá nhiều bước cho một việc nào đó. Mỗi bài hỏi bốn câu cho từng ý: vì sao có nó, nó giải quyết gì, bên trong chạy thế nào, khi nào dùng và khi nào không.',
    },
    {
      en: 'Posts stand on the ones before them: no idea is used before it is taught. Code is short Python you can run, and step counts come from real runs.',
      vi: 'Bài sau đứng trên bài trước: không dùng ý nào trước khi dạy. Code là Python ngắn chạy được, số bước lấy từ lần chạy thật.',
    },
  ],
  credit: {
    en: 'Built on "A Common-Sense Guide to Data Structures and Algorithms" (2nd ed.) by Jay Wengrow. Read the book to go deeper.',
    vi: 'Dựa trên sách "A Common-Sense Guide to Data Structures and Algorithms" (bản 2) của Jay Wengrow. Muốn đi sâu thì đọc sách.',
  },
  cover: {
    title: { lead: 'Data ', accent: 'Structures', rest: ' & Algorithms' },
    tagline: 'Count the steps, pick the structure',
    hue: 150,
    image: coverData,
    alt: 'An IDE hard drive with its cover removed, showing the silver platter, the actuator arm and the read/write head.',
    position: '55% 50%',
    credit: {
      title: 'Open hard-drive',
      author: 'Zzubnik',
      url: 'https://commons.wikimedia.org/wiki/File:Open_hard-drive.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'State the Big O of reading, searching, inserting and deleting in every structure, and say why.',
      vi: 'Nói được Big O của đọc, tìm, chèn, xóa trên từng cấu trúc, kèm lý do.',
    },
    {
      en: 'Pick between arrays, hash tables, linked lists, trees, heaps, tries and graphs from the operations a job needs.',
      vi: 'Chọn giữa mảng, hash table, linked list, cây, heap, trie và đồ thị dựa trên thao tác mà việc cần.',
    },
    {
      en: 'Write and trace recursion, memoization, quicksort, BFS, DFS and Dijkstra in Python.',
      vi: 'Viết và lần theo đệ quy, memoization, quicksort, BFS, DFS và Dijkstra bằng Python.',
    },
  ],
  acts: [
    {
      id: 'measure',
      label: { en: '1. Counting steps', vi: '1. Đếm số bước' },
      blurb: {
        en: 'Arrays, sets, binary search, Big O and the first sorts.',
        vi: 'Mảng, set, tìm nhị phân, Big O và các thuật toán sắp xếp đầu tiên.',
      },
    },
    {
      id: 'tools',
      label: { en: '2. Fast lookups & recursion', vi: '2. Tra nhanh & đệ quy' },
      blurb: {
        en: 'Hash tables, stacks and queues, recursion, dynamic programming and quicksort.',
        vi: 'Hash table, stack và queue, đệ quy, quy hoạch động và quicksort.',
      },
    },
    {
      id: 'nodes',
      label: { en: '3. Node-based structures', vi: '3. Cấu trúc dựa trên node' },
      blurb: {
        en: 'Linked lists, binary search trees, heaps, tries and graphs.',
        vi: 'Linked list, cây nhị phân tìm kiếm, heap, trie và đồ thị.',
      },
    },
    {
      id: 'wrap',
      label: { en: '4. Space & optimizing', vi: '4. Bộ nhớ & tối ưu' },
      blurb: {
        en: 'Space complexity, trade-offs and a cheat sheet for the whole series.',
        vi: 'Độ phức tạp bộ nhớ, các đánh đổi và bảng tra cho cả series.',
      },
    },
    {
      id: 'interview',
      label: { en: '5. Interview practice', vi: '5. Luyện phỏng vấn' },
      blurb: {
        en: 'An interviewer asks, you answer, and the next question depends on what you said.',
        vi: 'Người phỏng vấn hỏi, bạn trả lời, câu tiếp theo tùy vào câu trả lời của bạn.',
      },
    },
  ],
  parts: [
    {
      slug: DS.arrays,
      topic: { en: 'Arrays, sets & binary search', vi: 'Mảng, set & tìm nhị phân' },
      hook: {
        en: 'Measure speed in steps, not seconds; see why ordered arrays make binary search possible.',
        vi: 'Đo tốc độ bằng số bước, không bằng giây; thấy vì sao mảng có thứ tự cho phép tìm nhị phân.',
      },
      act: 'measure',
      builds: [],
    },
    {
      slug: DS.bigO,
      topic: { en: 'Big O', vi: 'Big O' },
      hook: {
        en: 'Describe how steps grow with N, drop constants, and read the worst case.',
        vi: 'Mô tả số bước tăng theo N ra sao, bỏ hằng số, đọc trường hợp xấu nhất.',
      },
      act: 'measure',
      builds: [DS.arrays],
    },
    {
      slug: DS.sorts,
      topic: { en: 'Simple sorts', vi: 'Sắp xếp đơn giản' },
      hook: {
        en: 'Bubble, selection and insertion sort: same O(N²), different real costs.',
        vi: 'Bubble, selection và insertion sort: cùng O(N²) nhưng chi phí thật khác nhau.',
      },
      act: 'measure',
      builds: [DS.bigO],
    },
    {
      slug: DS.hash,
      topic: { en: 'Hash tables', vi: 'Hash table' },
      hook: {
        en: 'Turn a key into a slot for O(1) lookups, and what collisions cost.',
        vi: 'Biến khóa thành vị trí để tra O(1), và va chạm tốn gì.',
      },
      act: 'tools',
      builds: [DS.bigO],
    },
    {
      slug: DS.stacks,
      topic: { en: 'Stacks & queues', vi: 'Stack & queue' },
      hook: {
        en: 'Constrained structures that make order-sensitive jobs simple.',
        vi: 'Cấu trúc có giới hạn giúp việc phụ thuộc thứ tự trở nên đơn giản.',
      },
      act: 'tools',
      builds: [DS.arrays],
    },
    {
      slug: DS.recursion,
      topic: { en: 'Recursion', vi: 'Đệ quy' },
      hook: {
        en: 'Base case, call stack, and thinking top-down instead of step by step.',
        vi: 'Trường hợp cơ sở, call stack, và nghĩ từ trên xuống thay vì từng bước.',
      },
      act: 'tools',
      builds: [DS.stacks],
    },
    {
      slug: DS.dp,
      topic: { en: 'Dynamic programming', vi: 'Quy hoạch động' },
      hook: {
        en: 'Stop repeating recursive calls with memoization or a bottom-up loop.',
        vi: 'Ngừng gọi đệ quy lặp lại bằng memoization hoặc vòng lặp từ dưới lên.',
      },
      act: 'tools',
      builds: [DS.recursion],
    },
    {
      slug: DS.quick,
      topic: { en: 'Quicksort & quickselect', vi: 'Quicksort & quickselect' },
      hook: {
        en: 'Partition around a pivot to sort in O(N log N) on average.',
        vi: 'Phân hoạch quanh pivot để sắp xếp O(N log N) trung bình.',
      },
      act: 'tools',
      builds: [DS.recursion, DS.sorts],
    },
    {
      slug: DS.linked,
      topic: { en: 'Linked lists', vi: 'Linked list' },
      hook: {
        en: 'Nodes scattered in memory: cheap inserts at the front, slow reads.',
        vi: 'Node nằm rải rác trong bộ nhớ: chèn đầu rẻ, đọc chậm.',
      },
      act: 'nodes',
      builds: [DS.stacks],
    },
    {
      slug: DS.bst,
      topic: { en: 'Binary search trees', vi: 'Cây nhị phân tìm kiếm' },
      hook: {
        en: 'Keep data ordered with O(log N) search, insert and delete.',
        vi: 'Giữ dữ liệu có thứ tự mà vẫn tìm, chèn, xóa O(log N).',
      },
      act: 'nodes',
      builds: [DS.linked, DS.recursion],
    },
    {
      slug: DS.heaps,
      topic: { en: 'Heaps & priority queues', vi: 'Heap & hàng đợi ưu tiên' },
      hook: {
        en: 'Always reach the top item fast, stored as an array.',
        vi: 'Luôn lấy nhanh phần tử ưu tiên nhất, lưu bằng mảng.',
      },
      act: 'nodes',
      builds: [DS.bst],
    },
    {
      slug: DS.tries,
      topic: { en: 'Tries', vi: 'Trie' },
      hook: {
        en: 'Store words letter by letter for fast prefix search and autocomplete.',
        vi: 'Lưu từ theo từng chữ cái để tìm theo tiền tố và gợi ý tự động.',
      },
      act: 'nodes',
      builds: [DS.hash, DS.recursion],
    },
    {
      slug: DS.graphs,
      topic: { en: 'Graphs', vi: 'Đồ thị' },
      hook: {
        en: 'Vertices and edges; BFS, DFS and Dijkstra for shortest paths.',
        vi: 'Đỉnh và cạnh; BFS, DFS và Dijkstra cho đường đi ngắn nhất.',
      },
      act: 'nodes',
      builds: [DS.stacks, DS.recursion, DS.hash],
    },
    {
      slug: DS.space,
      topic: { en: 'Space & optimizing', vi: 'Bộ nhớ & tối ưu' },
      hook: {
        en: 'Count memory like steps, trade space for time, and the series cheat sheet.',
        vi: 'Đếm bộ nhớ như đếm bước, đổi bộ nhớ lấy thời gian, và bảng tra cả series.',
      },
      act: 'wrap',
      builds: [DS.graphs, DS.dp],
    },
    {
      slug: DS.ivArrays,
      topic: { en: 'Round 1: arrays & hashing', vi: 'Buổi 1: mảng & hash table' },
      hook: {
        en: 'About 30 minutes: warm-up theory, one coding problem, then questions about the tools you just used.',
        vi: 'Khoảng 30 phút: khởi động bằng lý thuyết, một đề code, rồi hỏi sâu vào chính những thứ bạn vừa dùng.',
      },
      act: 'interview',
      builds: [DS.arrays, DS.hash, DS.space],
    },
    {
      slug: DS.ivStrings,
      topic: { en: 'Round 2: strings', vi: 'Buổi 2: chuỗi' },
      hook: {
        en: 'The longest stretch without a repeat, solved with one moving window.',
        vi: 'Đoạn dài nhất không lặp ký tự, giải bằng một cửa sổ trượt.',
      },
      act: 'interview',
      builds: [DS.hash, DS.bigO, DS.ivArrays],
    },
    {
      slug: DS.ivHeaps,
      topic: { en: 'Round 3: sorting & heaps', vi: 'Buổi 3: sắp xếp & heap' },
      hook: {
        en: 'The 100 highest of ten million scores, and why a small heap is enough.',
        vi: '100 điểm cao nhất trong mười triệu, và vì sao chỉ cần một heap nhỏ.',
      },
      act: 'interview',
      builds: [DS.quick, DS.heaps, DS.ivStrings],
    },
    {
      slug: DS.ivGraphs,
      topic: { en: 'Round 4: trees & graphs', vi: 'Buổi 4: cây & đồ thị' },
      hook: {
        en: 'Count the islands on a map, then choose between BFS, DFS and Dijkstra.',
        vi: 'Đếm số đảo trên bản đồ, rồi chọn giữa BFS, DFS và Dijkstra.',
      },
      act: 'interview',
      builds: [DS.recursion, DS.graphs, DS.ivHeaps],
    },
    {
      slug: DS.ivDp,
      topic: { en: 'Round 5: dynamic programming', vi: 'Buổi 5: quy hoạch động' },
      hook: {
        en: 'Pay an amount with the fewest notes, after the obvious idea fails.',
        vi: 'Trả tiền bằng ít tờ nhất, sau khi ý tưởng hiển nhiên bị sai.',
      },
      act: 'interview',
      builds: [DS.dp, DS.ivGraphs],
    },
    {
      slug: DS.ivMock,
      topic: { en: 'Mock interview', vi: 'Phỏng vấn trọn buổi' },
      hook: {
        en: 'The whole series against the clock: quick questions, one problem, design choices.',
        vi: 'Cả series có tính giờ: hỏi nhanh, một đề code, chọn cấu trúc dữ liệu.',
      },
      act: 'interview',
      builds: [DS.arrays, DS.heaps, DS.space, DS.ivDp],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc hết series' },
      order: Object.values(DS),
    },
  ],
};

const DB = {
  model: 'db-relational-model',
  sql: 'db-sql-basics',
  joins: 'db-joins-aggregates',
  constraints: 'db-constraints-views',
  code: 'db-sql-from-code',
  er: 'db-er-design',
  normal: 'db-normalization',
  storage: 'db-storage-pages',
  indexes: 'db-indexes',
  processing: 'db-query-processing',
  optimization: 'db-query-optimization',
  tx: 'db-transactions',
  concurrency: 'db-concurrency',
  recovery: 'db-recovery',
  duplicateSignups: 'db-interview-duplicate-signups',
  schemaDesign: 'db-interview-schema-design',
  incidents: 'db-interview-incidents',
  reviewSql: 'db-interview-review-sql-design',
  reviewEngine: 'db-interview-review-engine',
  mock: 'db-mock-interview',
};

const db: Series = {
  id: 'db',
  title: {
    en: 'Relational databases, from the query down to the disk',
    vi: 'Cơ sở dữ liệu quan hệ, từ câu truy vấn xuống tận đĩa',
  },
  kicker: { en: 'A 20-part series', vi: 'Series 20 bài' },
  tagline: {
    en: 'Use a database well, then open it up: what happens to a query, a write and a crash on a single machine.',
    vi: 'Dùng database cho tốt, rồi mở nó ra: chuyện gì xảy ra với một câu truy vấn, một lần ghi và một lần sập máy, trên một máy duy nhất.',
  },
  pitch: [
    {
      en: 'The first half is the part you use every day: the relational model, SQL, schema design and normalization. The second half is the engine under it: pages on disk, indexes, query plans, transactions, locks and the log.',
      vi: 'Nửa đầu là phần bạn dùng mỗi ngày: mô hình quan hệ, SQL, thiết kế schema và chuẩn hóa. Nửa sau là động cơ bên dưới: trang trên đĩa, index, kế hoạch truy vấn, transaction, khóa và log.',
    },
    {
      en: 'Posts stand on the ones before them: no idea is used before it is taught. Examples run on PostgreSQL, and every behaviour shown comes from a real run.',
      vi: 'Bài sau đứng trên bài trước: không dùng ý nào trước khi dạy. Ví dụ chạy trên PostgreSQL, và mọi hành vi được nêu đều lấy từ lần chạy thật.',
    },
  ],
  credit: {
    en: 'Built on "Database System Concepts" (7th ed.) by Abraham Silberschatz, Henry F. Korth and S. Sudarshan. Read the book to go deeper.',
    vi: 'Dựa trên sách "Database System Concepts" (bản 7) của Abraham Silberschatz, Henry F. Korth và S. Sudarshan. Muốn đi sâu thì đọc sách.',
  },
  cover: {
    title: { lead: 'Relational ', accent: 'Databases' },
    tagline: 'From the query down to the disk',
    hue: 330,
    image: coverDb,
    alt: 'A beige metal library card-catalogue drawer packed with index cards, sitting on a wooden table with its handle at the front right.',
    position: '50% 50%',
    credit: {
      title: 'Copyright Card Catalog Drawer',
      author: 'Michael Holley (Swtpc6800)',
      url: 'https://commons.wikimedia.org/wiki/File:Copyright_Card_Catalog_Drawer.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Grasp the core of both halves of a relational database: how you use it, and how it works inside.',
      vi: 'Nắm phần cốt lõi của cả hai nửa một database quan hệ: cách dùng nó và cách nó chạy bên trong.',
    },
    {
      en: 'Understand it well enough to apply it at work: write and design with it, and know which component handles a given concern.',
      vi: 'Hiểu đủ để áp dụng khi đi làm: viết và thiết kế với nó, và biết mối quan tâm nào do thành phần nào xử lý.',
    },
    {
      en: 'Answer middle-level database interview questions with reasons, not definitions.',
      vi: 'Trả lời được câu hỏi phỏng vấn database mức middle bằng lý do, không chỉ định nghĩa.',
    },
  ],
  acts: [
    {
      id: 'using',
      label: { en: 'Using a database', vi: 'Dùng database' },
      blurb: {
        en: 'The relational model, SQL, joins, constraints, using it from code, schema design and normalization.',
        vi: 'Mô hình quan hệ, SQL, join, ràng buộc, dùng từ code, thiết kế schema và chuẩn hóa.',
      },
    },
    {
      id: 'engine',
      label: { en: 'Inside the engine', vi: 'Bên trong động cơ' },
      blurb: {
        en: 'Storage pages, indexes, query processing and optimization, transactions, concurrency and recovery.',
        vi: 'Trang lưu trữ, index, xử lý và tối ưu truy vấn, transaction, đồng thời và khôi phục.',
      },
    },
    {
      id: 'interview',
      label: { en: 'Interview practice', vi: 'Luyện phỏng vấn' },
      blurb: {
        en: 'Write SQL, design tables and debug incidents under interview conditions, then review the whole series and sit a mock round.',
        vi: 'Viết SQL, thiết kế bảng và xử lý sự cố như trong buổi phỏng vấn, rồi ôn lại cả series và thử sức với một vòng hoàn chỉnh.',
      },
    },
  ],
  parts: [
    {
      slug: DB.model,
      topic: { en: 'The relational model', vi: 'Mô hình quan hệ' },
      hook: {
        en: 'Tables, keys and relations: why data is split into tables, and the map of the engine used through the series.',
        vi: 'Bảng, khóa và quan hệ: vì sao dữ liệu được tách thành bảng, và sơ đồ động cơ dùng xuyên suốt series.',
      },
      act: 'using',
      builds: [],
    },
    {
      slug: DB.sql,
      topic: { en: 'SQL basics', vi: 'SQL cơ bản' },
      hook: {
        en: 'Ask for what you want, not how to get it: select, filter, sort, insert, update and delete.',
        vi: 'Nói bạn muốn gì, không nói cách lấy: select, lọc, sắp xếp, insert, update và delete.',
      },
      act: 'using',
      builds: [DB.model],
    },
    {
      slug: DB.joins,
      topic: { en: 'Joins & aggregates', vi: 'Join & tổng hợp' },
      hook: {
        en: 'Put split tables back together, group rows, and read the result of nulls and outer joins correctly.',
        vi: 'Ghép các bảng đã tách lại, gom nhóm hàng, và đọc đúng kết quả của null và outer join.',
      },
      act: 'using',
      builds: [DB.sql],
    },
    {
      slug: DB.constraints,
      topic: { en: 'Constraints & views', vi: 'Ràng buộc & view' },
      hook: {
        en: 'Let the database refuse bad data, and hide a query behind a name with views.',
        vi: 'Để database từ chối dữ liệu sai, và giấu một câu truy vấn sau một cái tên bằng view.',
      },
      act: 'using',
      builds: [DB.joins],
    },
    {
      slug: DB.code,
      topic: { en: 'SQL from code', vi: 'SQL từ code' },
      hook: {
        en: 'Connections, parameters and injection, prepared statements and triggers: how an application talks to a database.',
        vi: 'Kết nối, tham số và injection, prepared statement và trigger: cách ứng dụng nói chuyện với database.',
      },
      act: 'using',
      builds: [DB.constraints],
    },
    {
      slug: DB.er,
      topic: { en: 'ER design', vi: 'Thiết kế ER' },
      hook: {
        en: 'Turn a real-world description into entities and relationships, then into tables.',
        vi: 'Biến một mô tả đời thực thành thực thể và quan hệ, rồi thành bảng.',
      },
      act: 'using',
      builds: [DB.constraints],
    },
    {
      slug: DB.normal,
      topic: { en: 'Normalization', vi: 'Chuẩn hóa' },
      hook: {
        en: 'Spot the anomalies a bad schema causes and fix them with functional dependencies and normal forms.',
        vi: 'Nhận ra các bất thường do schema xấu gây ra và sửa bằng phụ thuộc hàm và các dạng chuẩn.',
      },
      act: 'using',
      builds: [DB.er],
    },
    {
      slug: DB.storage,
      topic: { en: 'Storage & pages', vi: 'Lưu trữ & trang' },
      hook: {
        en: 'How rows become pages on disk, and why the buffer pool decides most of the speed.',
        vi: 'Hàng trở thành trang trên đĩa thế nào, và vì sao buffer pool quyết định phần lớn tốc độ.',
      },
      act: 'engine',
      builds: [DB.model],
    },
    {
      slug: DB.indexes,
      topic: { en: 'Indexes', vi: 'Index' },
      hook: {
        en: 'B+-trees and hash indexes: what an index saves, what it costs on writes, and when it is ignored.',
        vi: 'B+-tree và hash index: index tiết kiệm gì, tốn gì khi ghi, và khi nào bị bỏ qua.',
      },
      act: 'engine',
      builds: [DB.storage],
    },
    {
      slug: DB.processing,
      topic: { en: 'Query processing', vi: 'Xử lý truy vấn' },
      hook: {
        en: 'How a query becomes operators: scans, join algorithms, sorting and how to read a plan.',
        vi: 'Truy vấn biến thành các toán tử thế nào: quét, thuật toán join, sắp xếp và cách đọc một plan.',
      },
      act: 'engine',
      builds: [DB.indexes],
    },
    {
      slug: DB.optimization,
      topic: { en: 'Query optimization', vi: 'Tối ưu truy vấn' },
      hook: {
        en: 'How the planner picks a plan from statistics, and what to do when it picks badly.',
        vi: 'Planner chọn plan từ thống kê thế nào, và làm gì khi nó chọn sai.',
      },
      act: 'engine',
      builds: [DB.processing],
    },
    {
      slug: DB.tx,
      topic: { en: 'Transactions', vi: 'Transaction' },
      hook: {
        en: 'Group steps into all-or-nothing units: ACID, and what each letter protects against.',
        vi: 'Gom các bước thành đơn vị được ăn cả ngã về không: ACID, và mỗi chữ cái chống lại điều gì.',
      },
      act: 'engine',
      builds: [DB.code],
    },
    {
      slug: DB.concurrency,
      topic: { en: 'Concurrency', vi: 'Đồng thời' },
      hook: {
        en: 'Many transactions at once: locks, MVCC, isolation levels and deadlocks.',
        vi: 'Nhiều transaction cùng lúc: khóa, MVCC, mức cô lập và deadlock.',
      },
      act: 'engine',
      builds: [DB.tx],
    },
    {
      slug: DB.recovery,
      topic: { en: 'Recovery', vi: 'Khôi phục' },
      hook: {
        en: 'Survive a crash: the write-ahead log, checkpoints and redo/undo.',
        vi: 'Sống sót qua sập máy: write-ahead log, checkpoint và redo/undo.',
      },
      act: 'engine',
      builds: [DB.concurrency, DB.storage],
    },
    {
      slug: DB.duplicateSignups,
      topic: { en: 'Duplicate signups', vi: 'Đăng ký trùng' },
      hook: {
        en: 'One table, and some people are in it more than once.',
        vi: 'Một bảng đăng ký, và có người nằm trong đó nhiều lần.',
      },
      act: 'interview',
      builds: [DB.joins, DB.indexes, DB.concurrency, DB.recovery],
    },
    {
      slug: DB.schemaDesign,
      topic: { en: 'Schema design', vi: 'Thiết kế schema' },
      hook: {
        en: 'A cinema booking app, from a one-line brief.',
        vi: 'Ứng dụng đặt vé xem phim, từ một câu đề bài.',
      },
      act: 'interview',
      builds: [DB.er, DB.normal, DB.indexes],
    },
    {
      slug: DB.incidents,
      topic: { en: 'Incidents', vi: 'Xử lý sự cố' },
      hook: {
        en: 'The order history page was fast last week. Nobody deployed anything.',
        vi: 'Trang lịch sử đơn hàng tuần trước còn nhanh, mà không ai deploy gì cả.',
      },
      act: 'interview',
      builds: [DB.optimization, DB.concurrency, DB.recovery],
    },
    {
      slug: DB.reviewSql,
      topic: { en: 'Review: SQL & design', vi: 'Tổng hợp: SQL & thiết kế' },
      hook: {
        en: 'Review of posts 1 to 7: a revenue report shows twice the real total.',
        vi: 'Ôn bài 1 đến 7: báo cáo doanh thu ra gấp đôi số thật.',
      },
      act: 'interview',
      builds: [DB.normal, DB.code],
    },
    {
      slug: DB.reviewEngine,
      topic: { en: 'Review: the engine', vi: 'Tổng hợp: bên trong database' },
      hook: {
        en: 'Review of posts 8 to 14: money moves between two accounts, and sometimes a balance is wrong.',
        vi: 'Ôn bài 8 đến 14: chuyển tiền giữa hai tài khoản, thỉnh thoảng số dư bị sai.',
      },
      act: 'interview',
      builds: [DB.recovery, DB.optimization],
    },
    {
      slug: DB.mock,
      topic: { en: 'Mock interview', vi: 'Phỏng vấn thử' },
      hook: {
        en: 'A flash sale: 100 units, thousands of buyers.',
        vi: 'Flash sale: 100 món hàng, hàng nghìn người cùng bấm mua.',
      },
      act: 'interview',
      builds: [DB.reviewSql, DB.reviewEngine],
    },
  ],
  paths: [
    {
      id: 'full',
      label: { en: 'Read it all', vi: 'Đọc hết series' },
      order: Object.values(DB),
    },
  ],
};

const systemDesign: Series = {
  id: 'system-design',
  title: {
    en: 'System design interviews, one round at a time',
    vi: 'Phỏng vấn thiết kế hệ thống, từng buổi một',
  },
  kicker: { en: 'A 6-part series', vi: 'Series 6 buổi' },
  tagline: {
    en: 'You get an open question and lead the conversation: scope, numbers, a drawing, and what breaks.',
    vi: 'Bạn nhận một đề mở và tự dẫn dắt: phạm vi, con số, bản vẽ, và những gì sẽ hỏng.',
  },
  pitch: [
    {
      en: 'Each round is one design problem. An interviewer asks, you answer aloud and draw on paper, then you compare with a sample answer and choose how close you were. The next question depends on that choice.',
      vi: 'Mỗi buổi là một đề thiết kế. Người phỏng vấn hỏi, bạn trả lời thành tiếng và vẽ ra giấy, rồi so với câu trả lời mẫu và tự chọn mức gần nhất. Câu tiếp theo tùy vào lựa chọn đó.',
    },
    {
      en: 'Every question also comes with a tip on how to answer it. The background is in the data systems, database, backend and networking series, and each round links back to the part you may want to read again.',
      vi: 'Câu nào cũng kèm mẹo cách trả lời. Kiến thức nền nằm ở các series về hệ thống dữ liệu, database, backend và mạng; mỗi buổi đều dẫn về đúng phần bạn nên đọc lại.',
    },
  ],
  credit: {
    en: 'The background reading leans on "Designing Data-Intensive Applications" (2nd ed.) by Martin Kleppmann and Chris Riccomini.',
    vi: 'Phần kiến thức nền dựa nhiều vào sách "Designing Data-Intensive Applications" (bản 2) của Martin Kleppmann và Chris Riccomini.',
  },
  cover: {
    title: { lead: 'System ', accent: 'Design', rest: ' Interviews' },
    tagline: 'Lead the conversation, defend the drawing',
    hue: 40,
    image: coverArch,
    alt: 'A construction worker bolting a beam high on the steel frame of the Empire State Building, with Manhattan far below, photographed by Lewis Hine in 1930.',
    position: '50% 50%',
    credit: {
      title: 'Photograph of a Workman on the Framework of the Empire State Building (NARA 518290)',
      author: 'Lewis Hine',
      url: 'https://commons.wikimedia.org/wiki/File:Photograph_of_a_Workman_on_the_Framework_of_the_Empire_State_Building_-_NARA_-_518290.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Lead a 45-minute design interview: agree on the scope, estimate, draw, go deep, and finish on time.',
      vi: 'Dẫn dắt một buổi thiết kế 45 phút: chốt phạm vi, ước lượng, vẽ, đi sâu, và kết thúc đúng giờ.',
    },
    {
      en: 'Compare two or three options for the hard part and say what your choice costs.',
      vi: 'So hai, ba phương án cho phần khó và nói được lựa chọn của mình phải trả giá gì.',
    },
    {
      en: 'Say what breaks first when a server, a cache or a database fails, and limit the damage.',
      vi: 'Nói được cái gì hỏng trước khi server, cache hay database gặp sự cố, và chặn bớt thiệt hại.',
    },
  ],
  acts: [
    {
      id: 'rounds',
      label: { en: 'Practice rounds', vi: 'Các buổi luyện tập' },
      blurb: { en: 'One system per round, always against the clock.', vi: 'Mỗi buổi một hệ thống, luôn có tính giờ.' },
    },
    {
      id: 'mock',
      label: { en: 'The real thing', vi: 'Như thi thật' },
      blurb: { en: 'A problem you have not seen, with no hints.', vi: 'Một đề chưa biết trước, không gợi ý.' },
    },
  ],
  parts: [
    {
      slug: 'sd-interview-url-shortener',
      topic: { en: 'Round 1: a link shortener', vi: 'Buổi 1: rút gọn link' },
      hook: {
        en: 'Six billion links, 20,000 opens a second, and a cache that goes down at the worst time.',
        vi: 'Sáu tỷ link, 20.000 lượt mở mỗi giây, và một cache sập đúng lúc không nên sập.',
      },
      act: 'rounds',
      builds: [],
    },
    {
      slug: 'sd-interview-rate-limiter',
      topic: { en: 'Round 2: a rate limiter', vi: 'Buổi 2: giới hạn request' },
      hook: {
        en: 'One noisy customer, 20 servers, and a counter they all have to share.',
        vi: 'Một khách gửi quá nhiều, 20 server, và một con số mà tất cả phải dùng chung.',
      },
      act: 'rounds',
      builds: ['sd-interview-url-shortener'],
    },
    {
      slug: 'sd-interview-notifications',
      topic: { en: 'Round 3: notifications', vi: 'Buổi 3: gửi thông báo' },
      hook: {
        en: 'One click, 10 million phones, while someone waits for a login code.',
        vi: 'Một cú bấm, 10 triệu điện thoại, và có người đang chờ mã đăng nhập.',
      },
      act: 'rounds',
      builds: ['sd-interview-rate-limiter'],
    },
    {
      slug: 'sd-interview-payments',
      topic: { en: 'Round 4: payments', vi: 'Buổi 4: thanh toán' },
      hook: {
        en: 'The provider goes silent. Was the card charged or not?',
        vi: 'Nhà cung cấp im lặng. Thẻ đã bị trừ tiền hay chưa?',
      },
      act: 'rounds',
      builds: ['sd-interview-notifications'],
    },
    {
      slug: 'sd-interview-live-prices',
      topic: { en: 'Round 5: live prices', vi: 'Buổi 5: bảng giá trực tiếp' },
      hook: {
        en: '10,000 price changes a second for 100,000 screens, and never an old price.',
        vi: '10.000 lần đổi giá mỗi giây cho 100.000 màn hình, và không bao giờ hiện giá cũ.',
      },
      act: 'rounds',
      builds: ['sd-interview-notifications'],
    },
    {
      slug: 'sd-mock-interview',
      topic: { en: 'Mock interview', vi: 'Phỏng vấn thử' },
      hook: {
        en: 'A problem you only see when you start, and no hints.',
        vi: 'Đề chỉ biết khi bắt đầu, và không có gợi ý.',
      },
      act: 'mock',
      builds: ['sd-interview-payments', 'sd-interview-live-prices'],
    },
  ],
  paths: [
    { id: 'full', label: { en: 'All rounds', vi: 'Tất cả các buổi' }, order: [
      'sd-interview-url-shortener',
      'sd-interview-rate-limiter',
      'sd-interview-notifications',
      'sd-interview-payments',
      'sd-interview-live-prices',
      'sd-mock-interview',
    ] },
  ],
};

const frontend: Series = {
  id: 'frontend',
  title: {
    en: 'Frontend for interviews: the Web, then React',
    vi: 'Frontend để đi phỏng vấn: nền tảng Web, rồi tới React',
  },
  kicker: { en: 'An 8-part series', vi: 'Series 8 bài' },
  tagline: {
    en: 'What you must know about the Web, HTML, CSS and JavaScript, then the React built on top of it.',
    vi: 'Những điều phải nắm về Web, HTML, CSS và JavaScript, rồi tới React đứng trên nền đó.',
  },
  pitch: [
    {
      en: 'The questions interviewers ask are connected. Each post starts from what the previous one could not do, so you can reason to an answer instead of memorising it.',
      vi: 'Các câu phỏng vấn hay hỏi đều dính với nhau. Bài nào cũng bắt đầu từ chỗ bài trước chưa giải quyết được, nên bạn suy ra được câu trả lời thay vì học thuộc.',
    },
    {
      en: 'Each post reviews its whole subject, with diagrams, demos you can try in the page, a quick-reference table and a quiz.',
      vi: 'Mỗi bài ôn trọn một mảng, kèm sơ đồ, demo bấm thử ngay trong trang, bảng tra nhanh và quiz.',
    },
  ],
  credit: {
    en: 'Facts are checked against MDN, web.dev, OWASP and the React documentation.',
    vi: 'Kiến thức được đối chiếu với MDN, web.dev, OWASP và tài liệu của React.',
  },
  cover: {
    title: { lead: 'Frontend ', accent: 'Interviews' },
    tagline: 'Web foundations, then React',
    hue: 200,
    image: coverFrontend,
    alt: 'Rows of consoles with small screens in the Mission Operations Control Room of NASA during Apollo 13, facing a large world map and a video screen.',
    position: '50% 45%',
    credit: {
      title: 'Mission Operations Control Room during Apollo 13',
      author: 'NASA',
      url: 'https://commons.wikimedia.org/wiki/File:Mission_Operations_Control_Room_during_Apollo_13.jpg',
      license: 'Public domain',
    },
  },
  outcomes: [
    {
      en: 'Tell the whole story from a URL to a page, and go deeper at any step.',
      vi: 'Kể trọn câu chuyện từ URL tới trang, và đi sâu được ở bất kỳ bước nào.',
    },
    {
      en: 'Explain why a page is slow, unsafe, unusable by keyboard or jumping around.',
      vi: 'Giải thích được vì sao trang chậm, không an toàn, không dùng được bằng bàn phím hay bị nhảy bố cục.',
    },
    {
      en: 'Predict what CSS and JavaScript will do before running them, and say why.',
      vi: 'Đoán được CSS và JavaScript sẽ chạy ra sao trước khi chạy, và nói được vì sao.',
    },
    {
      en: 'Say why a React component re-rendered, when an effect is the wrong tool, and where each piece of state should live.',
      vi: 'Nói được vì sao một component React re-render, khi nào không nên dùng effect, và mỗi state nên đặt ở đâu.',
    },
  ],
  acts: [
    {
      id: 'foundations',
      label: { en: '1. Foundations', vi: '1. Nền tảng' },
      blurb: { en: 'The Web, HTML, CSS and JavaScript.', vi: 'Web, HTML, CSS và JavaScript.' },
    },
    {
      id: 'react',
      label: { en: '2. React', vi: '2. React' },
      blurb: { en: 'Rendering, hooks, then state and performance.', vi: 'Render, hooks, rồi tới state và hiệu năng.' },
    },
  ],
  parts: [
    {
      slug: 'fe-how-the-web-works',
      topic: { en: 'How the Web works', vi: 'Web hoạt động thế nào' },
      hook: { en: 'The browser sends your cookie by itself. Who else can use that?', vi: 'Trình duyệt tự gửi cookie của bạn. Còn ai lợi dụng được điều đó?' },
      act: 'foundations',
      builds: [],
    },
    {
      slug: 'fe-html',
      topic: { en: 'HTML', vi: 'HTML' },
      hook: { en: 'It looks like a button and works with a mouse. Why is it not a button?', vi: 'Trông như nút, bấm chuột được. Vì sao vẫn chưa phải là nút?' },
      act: 'foundations',
      builds: ['fe-how-the-web-works'],
    },
    {
      slug: 'fe-css',
      topic: { en: 'CSS', vi: 'CSS' },
      hook: { en: 'z-index is 9999 and it still loses. To whom?', vi: 'z-index đã 9999 mà vẫn thua. Thua ai?' },
      act: 'foundations',
      builds: ['fe-html'],
    },
    {
      slug: 'fe-javascript-language',
      topic: { en: 'JavaScript: the language', vi: 'JavaScript: phần ngôn ngữ' },
      hook: { en: 'What does this name point to right now?', vi: 'Lúc này cái tên đó đang trỏ tới cái gì?' },
      act: 'foundations',
      builds: ['fe-html'],
    },
    {
      slug: 'fe-javascript-browser',
      topic: { en: 'JavaScript in the browser', vi: 'JavaScript trong trình duyệt' },
      hook: { en: 'There is one thread. Who is running, and who is waiting?', vi: 'Chỉ có một thread. Ai đang chạy, ai đang chờ?' },
      act: 'foundations',
      builds: ['fe-javascript-language'],
    },
    {
      slug: 'fe-react-rendering',
      topic: { en: 'React: rendering', vi: 'React: component và render' },
      hook: { en: 'When did this function run, and what did it see?', vi: 'Function này chạy lúc nào, và lúc đó nó nhìn thấy gì?' },
      act: 'react',
      builds: ['fe-javascript-language', 'fe-javascript-browser'],
    },
    {
      slug: 'fe-react-hooks',
      topic: { en: 'React: hooks', vi: 'React: hooks' },
      hook: { en: 'The interval ticks every second. Why does the counter stop at 1?', vi: 'Interval vẫn chạy mỗi giây. Vì sao số đếm đứng im ở 1?' },
      act: 'react',
      builds: ['fe-react-rendering'],
    },
    {
      slug: 'fe-react-state-performance',
      topic: { en: 'React: state, data, performance', vi: 'React: state, dữ liệu, hiệu năng' },
      hook: { en: 'Who owns this data, and who re-renders when it changes?', vi: 'Dữ liệu này ai giữ, và khi nó đổi thì ai phải render lại?' },
      act: 'react',
      builds: ['fe-react-hooks'],
    },
  ],
  paths: [
    { id: 'full', label: { en: 'Read it all', vi: 'Đọc trọn bộ' }, order: ['fe-how-the-web-works', 'fe-html', 'fe-css', 'fe-javascript-language', 'fe-javascript-browser', 'fe-react-rendering', 'fe-react-hooks', 'fe-react-state-performance'] },
  ],
};

export const SERIES: Record<string, Series> = {
  [frontend.id]: frontend,
  [refactoringUi.id]: refactoringUi,
  [ddia.id]: ddia,
  [golang.id]: golang,
  [aiTrading.id]: aiTrading,
  [backend.id]: backend,
  [stocksBasics.id]: stocksBasics,
  [softwareArchitecture.id]: softwareArchitecture,
  [net.id]: net,
  [dsa.id]: dsa,
  [db.id]: db,
  [systemDesign.id]: systemDesign,
};
export const SERIES_IDS = Object.keys(SERIES);

export function seriesOfPost(slug: string) {
  for (const s of Object.values(SERIES)) {
    const index = s.parts.findIndex((p) => p.slug === slug);
    if (index >= 0) return { series: s, index, part: s.parts[index] };
  }
  return null;
}

export const seriesUrl = (id: string) => `/blog/series/${id}/`;

/** position of an act in its series (0-based); drives the per-act colour classes `act-0`…`act-3` */
export function actIndex(series: Series, actId: string): number {
  const i = series.acts.findIndex((a) => a.id === actId);
  if (i < 0) throw new Error(`Series "${series.id}": unknown act "${actId}"`);
  return i;
}
