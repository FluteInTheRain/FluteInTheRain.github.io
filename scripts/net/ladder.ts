// Ladder checker for the Computer Networking series: lists uses of a concept before the post that teaches it,
// and checks that the <En> and <Vi> halves of a post match.
// usage: node scripts/net/ladder.ts <slug> | --all [--strict]
import fs from 'node:fs';

/** Slugs without the `net-` prefix; index 0 = post 1. */
export const ORDER: string[] = [
  'what-the-network-is-for-a-programmer',
  'ip-subnets-nat',
  'dns',
  'udp-and-tcp-connections',
  'tcp-reliability',
  'tcp-in-production',
  'http-1-1',
  'tls-and-https',
  'http-2-http-3-quic',
  'proxies-and-load-balancers',
  'websocket-sse-grpc',
  'server-io-epoll',
  'reliable-systems-on-unreliable-networks',
  'debugging-and-mock-interview',
];

export interface LedgerEntry { term: string; pattern: RegExp; owner: number }

const e = (term: string, pattern: RegExp, owner: number): LedgerEntry => ({ term, pattern, owner });

/** owner = number of the post that teaches the concept (1-based). */
export const LEDGER: LedgerEntry[] = [
  e('CIDR', /\bCIDR\b/g, 2),
  e('subnet', /\bsubnets?\b/gi, 2),
  e('NAT', /\bNAT\b/g, 2),
  e('MTU', /\bMTU\b/g, 2),
  e('DNS', /\bDNS\b/g, 3),
  e('TTL', /\bTTL\b/g, 3),
  e('handshake', /\bhandshakes?\b/gi, 4),
  e('SYN', /\bSYN(?:[- ]ACK)?\b/g, 4),
  e('TIME_WAIT', /\bTIME_WAIT\b/g, 4),
  e('congestion control', /\bcongestion control\b/gi, 5),
  e('sliding window', /\bsliding window\b/gi, 5),
  e('retransmission', /\bretransmi(?:ssion|t|ts|tted|tting)\b/gi, 5),
  e('Nagle', /\bNagle\b/g, 5),
  e('backlog', /\bbacklog\b/gi, 6),
  e('keep-alive', /\bkeep-alive\b/gi, 6),
  e('RST', /\bRST\b/g, 6),
  e('connection pool', /\bconnection pools?\b/gi, 6),
  e('CORS', /\bCORS\b/g, 7),
  e('TLS', /\bTLS\b/g, 8),
  e('SNI', /\bSNI\b/g, 8),
  e('mTLS', /\bmTLS\b/g, 8),
  e('multiplexing', /\bmultiplex(?:ing|ed)?\b/gi, 9),
  e('head-of-line', /\bhead-of-line\b/gi, 9),
  e('QUIC', /\bQUIC\b/g, 9),
  e('0-RTT', /\b0-RTT\b/g, 9),
  e('X-Forwarded-For', /\bX-Forwarded-For\b/gi, 10),
  e('CDN', /\bCDN\b/g, 10),
  e('WebSocket', /\bWebSockets?\b/gi, 11),
  e('SSE', /\bSSE\b/g, 11),
  e('gRPC', /\bgRPC\b/g, 11),
  e('epoll', /\bepoll\b/gi, 12),
  e('event loop', /\bevent loops?\b/gi, 12),
  e('C10K', /\bC10K\b/g, 12),
  e('backoff', /\bbackoff\b/gi, 13),
  e('idempotency', /\bidempoten\w*\b/gi, 13),
  e('circuit breaker', /\bcircuit breakers?\b/gi, 13),
  e('backpressure', /\bbackpressure\b/gi, 13),
  e('tcpdump', /\btcpdump\b/gi, 14),
  e('traceroute', /\btraceroute\b/gi, 14),
];

const half = (mdx: string, tag: 'En' | 'Vi'): { text: string; startLine: number } | undefined => {
  const m = new RegExp(`<${tag}>\\n`).exec(mdx);
  if (!m) return undefined;
  const start = m.index + m[0].length;
  const end = mdx.indexOf(`</${tag}>`, start);
  if (end < 0) return undefined;
  return { text: mdx.slice(start, end), startLine: mdx.slice(0, start).split('\n').length };
};

/** Uses (EN half, before "## Remember this", outside code fences) of terms that a later post teaches. */
export function earlyUses(mdx: string, postNumber: number, ledger: LedgerEntry[] = LEDGER): { term: string; line: number; text: string }[] {
  const en = half(mdx, 'En');
  if (!en) return [];
  const lines = en.text.split('\n');
  const out: { term: string; line: number; text: string }[] = [];
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^## Remember this/.test(l)) break;
    if (/^\s*```/.test(l)) { fenced = !fenced; continue; }
    if (fenced) continue;
    for (const { term, pattern, owner } of ledger) {
      if (owner <= postNumber) continue;
      if (new RegExp(pattern.source, pattern.flags).test(l))
        out.push({ term, line: en.startLine + i, text: l.trim() });
    }
  }
  return out;
}

const headings = (t: string) => t.split('\n').filter((l) => /^## /.test(l)).map((l) => l.trim());
const numbering = (hs: string[]) => hs.map((h) => /^## (\d+)\./.exec(h)?.[1] ?? '-').join(',');

/** Problems between the EN and VI halves or end-block format (empty = ok). */
export function parity(mdx: string): string[] {
  const en = half(mdx, 'En'), vi = half(mdx, 'Vi');
  if (!en || !vi) return ['missing <En> or <Vi> half'];
  const problems: string[] = [];
  const he = headings(en.text), hv = headings(vi.text);
  if (he.length !== hv.length) problems.push(`heading count differs: EN ${he.length}, VI ${hv.length}`);
  else if (numbering(he) !== numbering(hv)) problems.push(`heading numbering differs: EN ${numbering(he)}, VI ${numbering(hv)}`);
  const ie = (en.text.match(/^> \*\*Say it in an interview:\*\*/gm) ?? []).length;
  const iv = (vi.text.match(/^> \*\*Điểm cần nhớ khi phỏng vấn:\*\*/gm) ?? []).length;
  if (ie !== iv) problems.push(`interview lines differ: EN ${ie}, VI ${iv}`);
  if (/^## Check yourself/m.test(en.text) || /^## Tự ôn/m.test(vi.text)) {
    problems.push('end block must use 2 sections only (remove Check yourself / Tự ôn)');
  }
  for (const [name, h] of [['EN', en], ['VI', vi]] as const) {
    const q = (h.text.match(/<InterviewQ\b/g) ?? []).length;
    if (q !== 5) problems.push(`${name} has ${q} <InterviewQ>, expected 5`);
  }
  return problems;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const target = args.find((a) => !a.startsWith('--'));
  const slugs = args.includes('--all') ? ORDER : target ? [target.replace(/^net-/, '')] : [];
  if (!slugs.length) { console.error('usage: node scripts/net/ladder.ts <slug> | --all [--strict]'); process.exit(2); }
  let bad = false;
  for (const slug of slugs) {
    const n = ORDER.indexOf(slug) + 1;
    if (!n) { console.error(`unknown slug ${slug}`); process.exit(2); }
    const path = `src/content/blog/net-${slug}.mdx`;
    if (!fs.existsSync(path)) {
      if (args.includes('--all')) continue;
      console.error(`missing file ${path}`);
      process.exit(2);
    }
    const mdx = fs.readFileSync(path, 'utf8');
    const p = parity(mdx);
    const hits = earlyUses(mdx, n);
    console.log(`\n${n}. net-${slug} (${hits.length} early, ${p.length} parity)`);
    for (const x of p) console.log(`  PARITY: ${x}`);
    for (const h of hits) console.log(`  L${h.line} [${h.term}]: ${h.text.slice(0, 110)}`);
    if (strict && (p.length || hits.length)) bad = true;
  }
  process.exit(bad ? 1 : 0);
}
