// Ladder checker for the DDIA series: lists uses of a concept before the post that teaches it, and checks that the
// <En> and <Vi> halves of a post match. DDIA posts have many <En>...</En> blocks per file; they are concatenated.
// usage: node scripts/ddia/ladder.ts <slug> | --all [--strict]   (exit 1 only with --strict and a parity problem)
import fs from 'node:fs';

/** Full slugs (no prefix); index 0 = post 1. */
export const ORDER: string[] = [
  'trade-offs-in-data-systems-architecture',
  'reliable-scalable-maintainable-data-systems',
  'data-models-and-query-languages',
  'storage-engines-logs-lsm-btree-columns',
  'encoding-and-schema-evolution',
  'replication-when-copies-disagree',
  'sharding-keys-ranges-hashes-hot-spots',
  'transactions-acid-isolation-anomalies-serializability',
  'trouble-with-distributed-systems-networks-clocks-fencing',
  'consistency-consensus-linearizability-logical-clocks-raft',
  'batch-processing-unix-pipes-shuffle-dataflow-lakehouse',
  'stream-processing-event-logs-cdc-windows-joins',
  'philosophy-of-streaming-systems-unbundling-end-to-end-correctness',
  'doing-the-right-thing-ethics-privacy-algorithmic-bias',
];

export interface LedgerEntry { term: string; pattern: RegExp; owner: number }

const e = (term: string, pattern: RegExp, owner: number): LedgerEntry => ({ term, pattern, owner });

/**
 * owner = number of the post that teaches the concept. Left out on purpose because they are ordinary words or are named
 * as examples in many posts: partition, snapshot, stream, batch, log, replica, leader, follower, clock, transaction,
 * lock, consistency, Kafka, ZooKeeper, event log, derived data (defined in post 1, owner 1). Owners judge those in context.
 */
export const LEDGER: LedgerEntry[] = [
  e('B-tree', /\bB[- ]?trees?\b/g, 4),
  e('LSM tree', /\bLSM\b/g, 4),
  e('SSTable', /\bSSTables?\b/g, 4),
  e('write-ahead log', /\bwrite[- ]ahead[- ]logs?\b|\bWAL\b/g, 4),
  e('columnar storage', /\bcolumn(?:ar|-oriented)\b/gi, 4),
  e('Avro / Protobuf', /\bAvro\b|\bProtobuf\b|\bProtocol Buffers\b|\bThrift\b/g, 5),
  e('schema evolution', /\bschema evolution\b|\b(?:backward|forward)[- ]compatib\w*/gi, 5),
  // "follower" alone is left out: posts 2 and 3 use it for social-media followers (Twitter, TAO).
  e('leader/follower', /\bfail ?over\b|\b(?:single|multi)[- ]leader\b|\bleaderless\b|\bleader[- ]based\b|\bleaders? and followers?\b|\breplication lag\b/gi, 6),
  e('split brain', /\bsplit[- ]brain\b/gi, 6),
  e('quorum', /\bquorums?\b/gi, 6),
  e('version vector', /\bversion vectors?\b/gi, 6),
  e('last write wins', /\blast[- ]write[- ]wins\b|\bLWW\b/gi, 6),
  e('CRDT', /\bCRDTs?\b/g, 6),
  e('shard', /\bshard(?:s|ed|ing)?\b/gi, 7),
  e('hot spot', /\bhot[- ]?spots?\b|\bhot keys?\b/gi, 7),
  e('consistent hashing', /\bconsistent hashing\b/gi, 7),
  e('ACID', /\bACID\b/g, 8),
  e('isolation level', /\bisolation levels?\b|\bread committed\b|\bdirty (?:reads?|writes?)\b|\blost updates?\b/gi, 8),
  e('snapshot isolation', /\bsnapshot isolation\b|\bMVCC\b/gi, 8),
  e('write skew', /\bwrite skew\b/gi, 8),
  e('serializability', /\bserializability\b|\bserializable (?:isolation|snapshot|transactions?)\b/gi, 8),
  e('two-phase commit', /\btwo[- ]phase commit\b|\b2PC\b/gi, 8),
  e('fencing token', /\bfencing\b/gi, 9),
  e('clock skew', /\bclock (?:skew|drift)\b|\bNTP\b/gi, 9),
  e('linearizability', /\blinearizab\w*/gi, 10),
  e('Raft/Paxos', /\bRaft\b|\bPaxos\b|\bZab\b/g, 10),
  e('CAP', /\bCAP\b/g, 10),
  e('Lamport clock', /\bLamport\b|\blogical clocks?\b/gi, 10),
  e('consensus', /\bconsensus\b/gi, 10),
  e('MapReduce', /\bMapReduce\b|\bshuffle\b/gi, 11),
  e('CDC', /\bCDC\b|\bchange data capture\b/gi, 12),
  e('event sourcing', /\bevent sourcing\b/gi, 3),
  e('log-based broker', /\blog-based\b/gi, 12),
  e('unbundling', /\bunbundl\w*/gi, 13),
  e('end-to-end argument', /\bend[- ]to[- ]end (?:argument|correctness)\b/gi, 13),
  e('idempotence', /\bidempoten\w*|\bexactly[- ]once\b/gi, 8),
];

interface Line { line: number; text: string }

/** Lines (with 1-based file line numbers) inside the <En> or <Vi> blocks, concatenated in file order. */
function halfLines(mdx: string, tag: 'En' | 'Vi'): Line[] {
  const out: Line[] = [];
  let inside = false;
  mdx.split('\n').forEach((l, i) => {
    if (!inside && l.trim() === `<${tag}>`) inside = true;
    else if (inside && l.trim() === `</${tag}>`) inside = false;
    else if (inside) out.push({ line: i + 1, text: l });
  });
  return out;
}

/** Uses (EN half, before "## Remember this", outside code fences) of terms that a later post teaches. */
export function earlyUses(mdx: string, postNumber: number, ledger: LedgerEntry[] = LEDGER): { term: string; line: number; text: string }[] {
  const out: { term: string; line: number; text: string }[] = [];
  let fenced = false;
  for (const { line, text } of halfLines(mdx, 'En')) {
    if (/^## Remember this/.test(text)) break;
    if (/^\s*```/.test(text)) { fenced = !fenced; continue; }
    if (fenced) continue;
    for (const { term, pattern, owner } of ledger) {
      if (owner <= postNumber) continue;
      if (new RegExp(pattern.source, pattern.flags).test(text)) out.push({ term, line, text: text.trim() });
    }
  }
  return out;
}

const headings = (ls: Line[]) => ls.map((l) => l.text).filter((l) => /^## /.test(l)).map((l) => l.trim());
const numbering = (hs: string[]) => hs.map((h) => /^## (\d+)\./.exec(h)?.[1] ?? '-').join(',');

/** Problems between the EN and VI halves (empty = ok). */
export function parity(mdx: string): string[] {
  const en = halfLines(mdx, 'En'), vi = halfLines(mdx, 'Vi');
  if (!en.length || !vi.length) return ['missing <En> or <Vi> half'];
  const problems: string[] = [];
  const he = headings(en), hv = headings(vi);
  if (he.length !== hv.length) problems.push(`heading count differs: EN ${he.length}, VI ${hv.length}`);
  else if (numbering(he) !== numbering(hv)) problems.push(`heading numbering differs: EN ${numbering(he)}, VI ${numbering(hv)}`);
  const join = (ls: Line[]) => ls.map((l) => l.text).join('\n');
  const ie = (join(en).match(/^> \*\*Say it in an interview:\*\*/gm) ?? []).length;
  const iv = (join(vi).match(/^> \*\*Điểm cần nhớ khi phỏng vấn:\*\*/gm) ?? []).length;
  if (ie !== iv) problems.push(`interview lines differ: EN ${ie}, VI ${iv}`);
  for (const [name, h] of [['EN', en], ['VI', vi]] as const) {
    const q = (join(h).match(/<InterviewQ\b/g) ?? []).length;
    if (q !== 5) problems.push(`${name} has ${q} <InterviewQ>, expected 5`);
  }
  return problems;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const target = args.find((a) => !a.startsWith('--'));
  const slugs = args.includes('--all') ? ORDER : target ? [target] : [];
  if (!slugs.length) { console.error('usage: node scripts/ddia/ladder.ts <slug> | --all [--strict]'); process.exit(2); }
  let bad = false;
  for (const slug of slugs) {
    const n = ORDER.indexOf(slug) + 1;
    if (!n) { console.error(`unknown slug ${slug}`); process.exit(2); }
    const mdx = fs.readFileSync(`src/content/blog/${slug}.mdx`, 'utf8');
    console.log(`\n== ${n} ${slug}`);
    const uses = earlyUses(mdx, n);
    for (const u of uses) console.log(`  early [${u.term}] line ${u.line}: ${u.text.slice(0, 110)}`);
    const ps = parity(mdx);
    for (const p of ps) console.log(`  parity: ${p}`);
    if (!uses.length && !ps.length) console.log('  clean');
    if (ps.length) bad = true;
  }
  process.exit(strict && bad ? 1 : 0);
}
