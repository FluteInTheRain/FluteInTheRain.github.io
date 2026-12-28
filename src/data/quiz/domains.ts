// Which kind of skill each quiz post teaches. This decides whether its quiz may carry
// "judge the AI's output" questions (track `ai`, types `ai-review` / `ai-advice`).
//
//   code   the reader writes or reviews code, often with AI help: AI-output questions fit.
//   human  the skill is human judgement (investing, UX/UI design, ...): no AI-output questions;
//          the second track is `case` (judge a real situation) instead.
//
// Every quiz folder in src/data/quiz must have an entry here; src/utils/quiz.test.ts fails otherwise.
// Rule decided with Khang on 2026-11-24, see docs/superpowers/specs/2026-11-24-quiz-ai-track-by-domain.md.

import type { QuizDomain } from './types';

export const QUIZ_DOMAIN: Record<string, QuizDomain> = {
  // Software Architecture series (Fundamentals of Software Architecture): architecture is human judgement on trade-offs,
  // so the second track is `case` (real cases and the book's katas), not AI-output questions (Khang, 2026-12-01)
  'arch-big-picture': 'human',
  'arch-thinking-like-an-architect': 'human',
  'arch-modularity-cohesion-coupling-connascence': 'human',
  'arch-characteristics-defining-and-finding': 'human',
  'arch-fitness-functions-governance': 'human',
  'arch-quantum-scope': 'human',
  'arch-component-based-thinking': 'human',
  'arch-monolith-or-distributed': 'human',
  'arch-layered-and-modular-monolith': 'human',
  'arch-pipeline-and-microkernel': 'human',
  'arch-service-based': 'human',
  'arch-event-driven-broker-mediator': 'human',
  'arch-space-based-load-spikes': 'human',
  'arch-soa-and-microservices': 'human',
  'arch-choosing-a-style-and-patterns': 'human',
  'arch-decisions-and-adrs': 'human',
  'arch-risk-matrix-and-risk-storming': 'human',
  'arch-diagramming-c4': 'human',
  'arch-teams-negotiation-leadership': 'human',
  'arch-intersections-and-laws': 'human',
  'arch-summary': 'human',
  // DDIA series
  'stream-processing-event-logs-cdc-windows-joins': 'interview',
  'philosophy-of-streaming-systems-unbundling-end-to-end-correctness': 'interview',
  'doing-the-right-thing-ethics-privacy-algorithmic-bias': 'interview',
  'reliable-scalable-maintainable-data-systems': 'interview',
  'trade-offs-in-data-systems-architecture': 'interview',
  'data-models-and-query-languages': 'interview',
  'storage-engines-logs-lsm-btree-columns': 'interview',
  'encoding-and-schema-evolution': 'interview',
  'replication-when-copies-disagree': 'interview',
  'sharding-keys-ranges-hashes-hot-spots': 'interview',
  'transactions-acid-isolation-anomalies-serializability': 'interview',
  'trouble-with-distributed-systems-networks-clocks-fencing': 'interview',
  'consistency-consensus-linearizability-logical-clocks-raft': 'interview',
  'batch-processing-unix-pipes-shuffle-dataflow-lakehouse': 'interview',
  // AI trading series: about building AI/data systems, so AI-output questions still fit
  'ai-trading-the-market': 'code',
  'ai-trading-data': 'code',
  'ai-trading-signals': 'code',
  'ai-trading-statistics': 'code',
  'ai-trading-regime': 'code',
  'ai-trading-factors': 'code',
  'ai-trading-portfolio': 'code',
  'ai-trading-prediction': 'code',
  'ai-trading-explainable-ai': 'code',
  'ai-trading-clustering': 'code',
  'ai-trading-graphs': 'code',
  'ai-trading-backtest': 'code',
  'ai-trading-production': 'code',
  'ai-trading-deep-learning': 'code',
  'ai-trading-sequence-models': 'code',
  'ai-trading-order-flow': 'code',
  'ai-trading-financial-nlp': 'code',
  'ai-trading-gnn': 'code',
  'ai-trading-reinforcement-learning': 'code',
  'ai-trading-alpha': 'code',
  'ai-trading-agents': 'code',
  'ai-trading-investment-os': 'code',
  // UI/UX series (Refactoring UI): design judgement, so no AI-output questions
  'design-before-you-prompt': 'interview',
  'visual-hierarchy-rank-before-you-style': 'interview',
  'spacing-is-a-system': 'interview',
  'typography-is-a-scale-not-a-slider': 'interview',
  'color-is-a-palette-not-a-picker': 'interview',
  'depth-is-light-not-drop-shadow': 'interview',
  'images-need-containers-not-hope': 'interview',
  'finishing-touches-that-make-ui-feel-real': 'interview',
  'leveling-up-your-design-eye': 'interview',
  // Stocks basics series: investing judgement
  'what-is-a-stock-ownership-dividends': 'human',
  'vietnam-stock-market-venues-open-account': 'human',
  'vietnam-order-types-order-book-ato-atc': 'human',
  'stock-fees-taxes-settlement-t2-vsd': 'human',
  'shareholder-rights-dividends-corporate-actions': 'human',
  'reading-financial-statements-investors-5-minutes': 'human',
  'pe-pb-roe-valuation-ratios-in-context': 'human',
  'macro-industry-what-moves-stock-prices': 'human',
  'margin-trading-risks-beginner-psychology': 'human',
  'portfolio-dca-first-investment-plan': 'human',
  'go-first-program-modules-packages': 'interview',
  'go-slices-maps-strings': 'interview',
  'go-structs-methods-interfaces': 'interview',
  'go-errors-defer-panic': 'interview',
  'go-testing-table-tests': 'interview',
  'go-goroutines-channels-select': 'interview',
  'go-benchmarking-and-profiling': 'interview',
  'go-context-timeouts-mutexes': 'interview',
  'go-concurrency-patterns-worker-pools-pipelines': 'interview',
  'go-http-service-net-http-json-middleware': 'interview',
  'go-runtime-scheduler-memory-gc': 'interview',
  'go-interview-questions-output-live-coding': 'interview',
  'go-optimization-when-and-how': 'interview',
  'backend-go-http-request-lifecycle': 'interview',
  'backend-go-rest-api-design': 'interview',
  'backend-go-validation-schemas': 'interview',
  'backend-go-layered-architecture': 'interview',
  'backend-go-testing-strategy': 'interview',
  'backend-go-database-access-layer': 'interview',
  'backend-go-concurrency-in-a-service': 'interview',
  'backend-go-auth-oauth2-jwt': 'interview',
  'backend-go-caching-queues': 'interview',
  'backend-go-observability': 'interview',
  'backend-go-performance-p99': 'interview',
  'backend-go-production-deploy': 'interview',
  'net-what-the-network-is-for-a-programmer': 'interview',
  'net-ip-subnets-nat': 'interview',
  'net-dns': 'interview',
  'net-udp-and-tcp-connections': 'interview',
  'net-tcp-reliability': 'interview',
  'net-tcp-in-production': 'interview',
  // dsa: Data Structures and Algorithms series (2026-12-18)
  'dsa-arrays-sets-binary-search': 'interview',
  'dsa-big-o': 'interview',
  'dsa-simple-sorts': 'interview',
  'dsa-hash-tables': 'interview',
  'dsa-stacks-queues': 'interview',
  'dsa-recursion': 'interview',
  'dsa-dynamic-programming': 'interview',
  'dsa-quicksort-quickselect': 'interview',
  'dsa-linked-lists': 'interview',
  'dsa-binary-search-trees': 'interview',
  'dsa-heaps': 'interview',
  'dsa-tries': 'interview',
  'dsa-graphs': 'interview',
  'dsa-space-and-optimization': 'interview',
  // fe: Frontend series (2026-12-28)
  'fe-how-the-web-works': 'interview',
  'fe-html': 'interview',
  'fe-css': 'interview',
  'fe-javascript-language': 'interview',
  'fe-javascript-browser': 'interview',
  'fe-react-rendering': 'interview',
  'fe-react-hooks': 'interview',
  'fe-react-state-performance': 'interview',
  'net-http-1-1': 'interview',
  'net-tls-and-https': 'interview',
  'net-http-2-http-3-quic': 'interview',
  'net-proxies-and-load-balancers': 'interview',
  'net-websocket-sse-grpc': 'interview',
  'net-server-io-epoll': 'interview',
  'net-reliable-systems-on-unreliable-networks': 'interview',
  'net-debugging-and-mock-interview': 'interview',
  // db: Database series (2026-12-21)
  'db-relational-model': 'interview',
  'db-sql-basics': 'interview',
  'db-joins-aggregates': 'interview',
  'db-constraints-views': 'interview',
  'db-sql-from-code': 'interview',
  'db-er-design': 'interview',
  'db-normalization': 'interview',
  'db-storage-pages': 'interview',
  'db-indexes': 'interview',
  'db-query-processing': 'interview',
  'db-query-optimization': 'interview',
  'db-transactions': 'interview',
  'db-concurrency': 'interview',
  'db-recovery': 'interview',
};

// Which target mix a quiz follows. Absent = 'v1' (8 sets, Remember 3 / Understand 7 / Apply 14 / Analyze 9 / Evaluate 7).
// 'v2' = src/data/quiz/matrix.ts: 40 questions (8 sets) for big posts or 20 (4 sets) for light ones, every question tagged with a `kind`.
// New series use v2. Spec: docs/superpowers/specs/2026-11-26-quiz-matrix-v2.md
export const QUIZ_MATRIX: Record<string, 'v1' | 'v2'> = {
  'trade-offs-in-data-systems-architecture': 'v2', // 25 questions
  'reliable-scalable-maintainable-data-systems': 'v2', // 25 questions
  'data-models-and-query-languages': 'v2', // 25 questions
  'storage-engines-logs-lsm-btree-columns': 'v2', // 25 questions
  'encoding-and-schema-evolution': 'v2', // 25 questions
  'sharding-keys-ranges-hashes-hot-spots': 'v2', // 25 questions
  'transactions-acid-isolation-anomalies-serializability': 'v2', // 25 questions
  'trouble-with-distributed-systems-networks-clocks-fencing': 'v2', // 25 questions
  'consistency-consensus-linearizability-logical-clocks-raft': 'v2', // 25 questions
  'batch-processing-unix-pipes-shuffle-dataflow-lakehouse': 'v2', // 25 questions
  'stream-processing-event-logs-cdc-windows-joins': 'v2', // 25 questions
  'philosophy-of-streaming-systems-unbundling-end-to-end-correctness': 'v2', // 25 questions
  'doing-the-right-thing-ethics-privacy-algorithmic-bias': 'v2', // 25 questions
  'replication-when-copies-disagree': 'v2', // 25 questions
  'arch-big-picture': 'v2', // 25 questions
  'arch-thinking-like-an-architect': 'v2', // 25 questions
  'arch-modularity-cohesion-coupling-connascence': 'v2', // 25 questions
  'arch-characteristics-defining-and-finding': 'v2', // 25 questions
  'arch-fitness-functions-governance': 'v2', // 25 questions
  'arch-quantum-scope': 'v2', // 25 questions
  'arch-component-based-thinking': 'v2', // 25 questions
  'arch-monolith-or-distributed': 'v2', // 25 questions
  'arch-layered-and-modular-monolith': 'v2', // 25 questions
  'arch-pipeline-and-microkernel': 'v2', // 25 questions
  'arch-service-based': 'v2', // 25 questions
  'arch-event-driven-broker-mediator': 'v2', // 25 questions
  'arch-space-based-load-spikes': 'v2', // 25 questions
  'arch-soa-and-microservices': 'v2', // 25 questions
  'arch-choosing-a-style-and-patterns': 'v2', // 25 questions
  'arch-decisions-and-adrs': 'v2', // 25 questions
  'arch-risk-matrix-and-risk-storming': 'v2', // 25 questions
  'arch-diagramming-c4': 'v2', // 25 questions
  'arch-teams-negotiation-leadership': 'v2', // 25 questions
  'arch-intersections-and-laws': 'v2', // 25 questions
  'arch-summary': 'v2', // 25 questions
  'design-before-you-prompt': 'v2', // 25 questions
  'visual-hierarchy-rank-before-you-style': 'v2', // 25 questions
  'spacing-is-a-system': 'v2', // 25 questions
  'typography-is-a-scale-not-a-slider': 'v2', // 25 questions
  'color-is-a-palette-not-a-picker': 'v2', // 25 questions
  'depth-is-light-not-drop-shadow': 'v2', // 25 questions
  'images-need-containers-not-hope': 'v2', // 25 questions
  'finishing-touches-that-make-ui-feel-real': 'v2', // 25 questions
  'leveling-up-your-design-eye': 'v2', // 25 questions
  'what-is-a-stock-ownership-dividends': 'v2', // 25 questions
  'vietnam-stock-market-venues-open-account': 'v2', // 25 questions
  'vietnam-order-types-order-book-ato-atc': 'v2', // 25 questions
  'stock-fees-taxes-settlement-t2-vsd': 'v2', // 25 questions
  'shareholder-rights-dividends-corporate-actions': 'v2', // 25 questions
  'reading-financial-statements-investors-5-minutes': 'v2', // 25 questions
  'pe-pb-roe-valuation-ratios-in-context': 'v2', // 25 questions
  'macro-industry-what-moves-stock-prices': 'v2', // 25 questions
  'margin-trading-risks-beginner-psychology': 'v2', // 25 questions
  'portfolio-dca-first-investment-plan': 'v2', // 25 questions
  'go-first-program-modules-packages': 'v2', // 25 questions
  'go-slices-maps-strings': 'v2', // 25 questions
  'go-structs-methods-interfaces': 'v2', // 25 questions
  'go-errors-defer-panic': 'v2', // 25 questions
  'go-testing-table-tests': 'v2', // 25 questions
  'go-goroutines-channels-select': 'v2', // 25 questions
  'go-benchmarking-and-profiling': 'v2', // 25 questions
  'go-runtime-scheduler-memory-gc': 'v2', // 25 questions
  'go-context-timeouts-mutexes': 'v2', // 25 questions
  'go-concurrency-patterns-worker-pools-pipelines': 'v2', // 25 questions
  'go-http-service-net-http-json-middleware': 'v2', // 25 questions
  'go-optimization-when-and-how': 'v2', // 25 questions
  'go-interview-questions-output-live-coding': 'v2', // 25 questions
  'ai-trading-statistics': 'v2', // 40 questions
  'ai-trading-regime': 'v2', // 40 questions
  'ai-trading-factors': 'v2', // 40 questions
  'ai-trading-portfolio': 'v2', // 40 questions
  'ai-trading-prediction': 'v2', // 40 questions
  'ai-trading-explainable-ai': 'v2', // 40 questions
  'ai-trading-clustering': 'v2', // 40 questions
  'ai-trading-graphs': 'v2', // 40 questions
  'ai-trading-backtest': 'v2', // 40 questions
  'ai-trading-production': 'v2', // 40 questions
  'ai-trading-deep-learning': 'v2', // 40 questions
  'ai-trading-sequence-models': 'v2', // 40 questions
  'ai-trading-order-flow': 'v2', // 40 questions
  'ai-trading-financial-nlp': 'v2', // 40 questions
  'ai-trading-gnn': 'v2', // 40 questions
  'ai-trading-reinforcement-learning': 'v2', // 40 questions
  'ai-trading-alpha': 'v2', // 40 questions
  'ai-trading-agents': 'v2', // 40 questions
  'ai-trading-investment-os': 'v2', // 40 questions
  'backend-go-http-request-lifecycle': 'v2', // 25 questions
  'backend-go-rest-api-design': 'v2', // 25 questions
  'backend-go-validation-schemas': 'v2', // 25 questions
  'backend-go-layered-architecture': 'v2', // 25 questions
  'backend-go-testing-strategy': 'v2', // 25 questions
  'backend-go-database-access-layer': 'v2', // 25 questions
  'backend-go-concurrency-in-a-service': 'v2', // 25 questions
  'backend-go-auth-oauth2-jwt': 'v2', // 25 questions
  'backend-go-caching-queues': 'v2', // 25 questions
  'backend-go-observability': 'v2', // 25 questions
  'backend-go-performance-p99': 'v2', // 25 questions
  'backend-go-production-deploy': 'v2', // 25 questions
  'net-what-the-network-is-for-a-programmer': 'v2', // 25 questions
  'net-ip-subnets-nat': 'v2', // 25 questions
  'net-dns': 'v2', // 25 questions
  'net-udp-and-tcp-connections': 'v2', // 25 questions
  'net-tcp-reliability': 'v2', // 25 questions
  'net-tcp-in-production': 'v2', // 25 questions
  // dsa: Data Structures and Algorithms series (2026-12-18)
  'dsa-arrays-sets-binary-search': 'v2', // 25 questions
  'dsa-big-o': 'v2', // 25 questions
  'dsa-simple-sorts': 'v2', // 25 questions
  'dsa-hash-tables': 'v2', // 25 questions
  'dsa-stacks-queues': 'v2', // 25 questions
  'dsa-recursion': 'v2', // 25 questions
  'dsa-dynamic-programming': 'v2', // 25 questions
  'dsa-quicksort-quickselect': 'v2', // 25 questions
  'dsa-linked-lists': 'v2', // 25 questions
  'dsa-binary-search-trees': 'v2', // 25 questions
  'dsa-heaps': 'v2', // 25 questions
  'dsa-tries': 'v2', // 25 questions
  'dsa-graphs': 'v2', // 25 questions
  'dsa-space-and-optimization': 'v2', // 25 questions
  'fe-how-the-web-works': 'v2', // 25 questions
  'fe-html': 'v2', // 25 questions
  'fe-css': 'v2', // 25 questions
  'fe-javascript-language': 'v2', // 25 questions
  'fe-javascript-browser': 'v2', // 25 questions
  'fe-react-rendering': 'v2', // 25 questions
  'fe-react-hooks': 'v2', // 25 questions
  'fe-react-state-performance': 'v2', // 25 questions
  'net-http-1-1': 'v2', // 25 questions
  'net-tls-and-https': 'v2', // 25 questions
  'net-http-2-http-3-quic': 'v2', // 25 questions
  'net-proxies-and-load-balancers': 'v2', // 25 questions
  'net-websocket-sse-grpc': 'v2', // 25 questions
  'net-server-io-epoll': 'v2', // 25 questions
  'net-reliable-systems-on-unreliable-networks': 'v2', // 25 questions
  'net-debugging-and-mock-interview': 'v2', // 25 questions
  // db: Database series (2026-12-21)
  'db-relational-model': 'v2', // 25 questions
  'db-sql-basics': 'v2', // 25 questions
  'db-joins-aggregates': 'v2', // 25 questions
  'db-constraints-views': 'v2', // 25 questions
  'db-sql-from-code': 'v2', // 25 questions
  'db-er-design': 'v2', // 25 questions
  'db-normalization': 'v2', // 25 questions
  'db-storage-pages': 'v2', // 25 questions
  'db-indexes': 'v2', // 25 questions
  'db-query-processing': 'v2', // 25 questions
  'db-query-optimization': 'v2', // 25 questions
  'db-transactions': 'v2', // 25 questions
  'db-concurrency': 'v2', // 25 questions
  'db-recovery': 'v2', // 25 questions
};

// Quizzes rewritten to test applying the post to situations outside it (content version >= 2).
// Their stems and scenarios may not cite the post (quiz.test.ts), and readers' saved progress starts fresh
// (quizProgressId). Spec: docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md
export const QUIZ_APPLIED: Record<string, number> = {
  'spacing-is-a-system': 3, // rewritten as a ladder chapter, 2026-12-18
  'color-is-a-palette-not-a-picker': 3,
  'depth-is-light-not-drop-shadow': 3,
  'design-before-you-prompt': 3,
  'finishing-touches-that-make-ui-feel-real': 3,
  'images-need-containers-not-hope': 3,
  'leveling-up-your-design-eye': 3,
  'typography-is-a-scale-not-a-slider': 3,
  'visual-hierarchy-rank-before-you-style': 3,
  // DDIA: sets that replayed the post's own cases rewritten (docs/superpowers/specs/2026-12-03-ddia-quiz-applied-design.md)
  'trade-offs-in-data-systems-architecture': 4, // 25 interview questions, 2026-12-28
  'reliable-scalable-maintainable-data-systems': 4, // 25 interview questions, 2026-12-28
  'data-models-and-query-languages': 4, // 25 interview questions, 2026-12-28
  'storage-engines-logs-lsm-btree-columns': 4, // 25 interview questions, 2026-12-28
  'replication-when-copies-disagree': 4, // 25 interview questions, 2026-12-28
  'encoding-and-schema-evolution': 4, // 25 interview questions, 2026-12-28
  'sharding-keys-ranges-hashes-hot-spots': 4, // 25 interview questions, 2026-12-28
  'transactions-acid-isolation-anomalies-serializability': 4, // 25 interview questions, 2026-12-28
  'trouble-with-distributed-systems-networks-clocks-fencing': 4, // 25 interview questions, 2026-12-28
  'consistency-consensus-linearizability-logical-clocks-raft': 4, // 25 interview questions, 2026-12-28
  'batch-processing-unix-pipes-shuffle-dataflow-lakehouse': 4, // 25 interview questions, 2026-12-28
  'stream-processing-event-logs-cdc-windows-joins': 4, // 25 interview questions, 2026-12-28
  'philosophy-of-streaming-systems-unbundling-end-to-end-correctness': 4, // 25 interview questions, 2026-12-28
  'doing-the-right-thing-ethics-privacy-algorithmic-bias': 4, // 25 interview questions, 2026-12-28
  // Software Architecture: sets that replayed series cases rewritten (docs/superpowers/specs/2026-12-04-arch-quiz-applied-design.md)
  'arch-thinking-like-an-architect': 2, // pilot, 2026-12-04
  'arch-diagramming-c4': 2,
  'arch-risk-matrix-and-risk-storming': 2,
  'arch-decisions-and-adrs': 2,
  'arch-summary': 2,
  'arch-teams-negotiation-leadership': 2,
  'arch-intersections-and-laws': 2,
  'arch-choosing-a-style-and-patterns': 2,
  'arch-space-based-load-spikes': 2,
  'arch-event-driven-broker-mediator': 2,
  'arch-layered-and-modular-monolith': 2,
  'arch-service-based': 2,
  'arch-pipeline-and-microkernel': 2,
  'arch-soa-and-microservices': 2,
  'arch-big-picture': 2,
  'arch-modularity-cohesion-coupling-connascence': 2,
  'arch-monolith-or-distributed': 2,
  'arch-component-based-thinking': 2,
  'arch-quantum-scope': 2,
  'arch-fitness-functions-governance': 2,
  'arch-characteristics-defining-and-finding': 2,
  'backend-go-http-request-lifecycle': 2, // Backend with Go series, post 1
  'backend-go-rest-api-design': 2, // Backend with Go series, post 2
  'backend-go-validation-schemas': 2, // Backend with Go series, post 3
  'backend-go-layered-architecture': 2, // Backend with Go series, post 4
  'backend-go-testing-strategy': 2, // Backend with Go series, post 5
  'backend-go-database-access-layer': 2, // Backend with Go series, post 6
  'backend-go-concurrency-in-a-service': 2, // Backend with Go series, post 7
  'backend-go-auth-oauth2-jwt': 2, // Backend with Go series, post 8
  'backend-go-caching-queues': 2, // Backend with Go series, post 9
  'backend-go-observability': 2, // Backend with Go series, post 10
  'backend-go-performance-p99': 2, // Backend with Go series, post 11
  'backend-go-production-deploy': 2, // Backend with Go series, post 12
  // stocks-basics: ladder rewrite with 5-set / 25-question applied + theory quizzes (2026-12-14)
  'what-is-a-stock-ownership-dividends': 2, // pilot, 2026-12-14
  'vietnam-stock-market-venues-open-account': 2,
  'vietnam-order-types-order-book-ato-atc': 2,
  'stock-fees-taxes-settlement-t2-vsd': 2,
  'reading-financial-statements-investors-5-minutes': 2,
  'pe-pb-roe-valuation-ratios-in-context': 2,
  'shareholder-rights-dividends-corporate-actions': 2,
  'macro-industry-what-moves-stock-prices': 2,
  'margin-trading-risks-beginner-psychology': 2,
  'portfolio-dca-first-investment-plan': 2,
  // net: computer networking ladder series (2026-12-15)
  'net-what-the-network-is-for-a-programmer': 2, // pilot, 2026-12-15
  'net-ip-subnets-nat': 2,
  'net-dns': 2,
  'net-udp-and-tcp-connections': 2,
  'net-tcp-reliability': 2,
  'net-tcp-in-production': 2,
  // dsa: Data Structures and Algorithms series (2026-12-18)
  'dsa-arrays-sets-binary-search': 2,
  'dsa-big-o': 2,
  'dsa-simple-sorts': 2,
  'dsa-hash-tables': 2,
  'dsa-stacks-queues': 2,
  'dsa-recursion': 2,
  'dsa-dynamic-programming': 2,
  'dsa-quicksort-quickselect': 2,
  'dsa-linked-lists': 2,
  'dsa-binary-search-trees': 2,
  'dsa-heaps': 2,
  'dsa-tries': 2,
  'dsa-graphs': 2,
  'dsa-space-and-optimization': 2,
  'net-http-1-1': 2,
  'net-tls-and-https': 2,
  'net-http-2-http-3-quic': 2,
  'net-proxies-and-load-balancers': 2,
  'net-websocket-sse-grpc': 2,
  'net-server-io-epoll': 2,
  'net-reliable-systems-on-unreliable-networks': 2,
  'net-debugging-and-mock-interview': 2,
  // db: Database series (2026-12-21)
  'db-relational-model': 2,
  'db-sql-basics': 2,
  'db-joins-aggregates': 2,
  'db-constraints-views': 2,
  'db-sql-from-code': 2,
  'db-er-design': 2,
  'db-normalization': 2,
  'db-storage-pages': 2,
  'db-indexes': 2,
  'db-query-processing': 2,
  'db-query-optimization': 2,
  'db-transactions': 2,
  'db-concurrency': 2,
  'db-recovery': 2,
};

// Human-skill posts whose subject is briefing an AI, so their quiz may mention AI (validateSet allowAiMention).
export const QUIZ_AI_MENTION_OK: ReadonlySet<string> = new Set<string>();
