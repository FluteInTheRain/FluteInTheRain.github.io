#!/bin/bash
# usage: gate.sh <slug> <NN>   (run anywhere) — controller checks for one post
T=$(dirname "$0"); S=$1; N=$2; cd "${WT:?set WT to the worktree}" || exit 1
echo "== $S"
node $T/mp.ts $S >/dev/null && echo "mp ok" || node $T/mp.ts $S
node scripts/quiz/validate.ts src/data/quiz/$S/set-*.json | grep -v ": ok$" ; echo "sets: $(ls src/data/quiz/$S | tr '\n' ' ')"
npm run -s check:quiz-mix $S | tail -1
node $T/anchors.mjs $S
python3 $T/longest.py $S | sed 's/{.*//'
for n in $(grep -rho "Saq$N[A-Za-z0-9]*" src/data/quiz/$S | sort -u); do test -f src/components/quiz/figures/$n.astro || echo "MISSING figure $n"; done
for f in src/components/quiz/figures/Saq$N*.astro; do n=$(basename $f .astro); grep -rq "\"$n\"" src/data/quiz || grep -rlq "$n" src/components/quiz/figures --exclude="$n.astro" || echo "UNUSED figure $n"; done
echo "InterviewQ: $(grep -c 'InterviewQ q=' src/content/blog/$S.mdx)  headings: $(grep -cE '^## (Remember this|Check yourself|Asked in interviews|Cần nhớ|Tự ôn|Câu hỏi phỏng vấn)$' src/content/blog/$S.mdx)/6  old: $(grep -cE '^## (Key takeaways|Review questions|Điểm rút ra|Câu hỏi ôn tập)' src/content/blog/$S.mdx)"
