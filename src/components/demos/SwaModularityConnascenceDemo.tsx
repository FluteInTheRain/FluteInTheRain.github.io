import React, { useEffect, useState } from 'react';
import { connascenceVerdict, type Form, type Locality, type Verdict } from './swa-modularity-model';

// Name it, then weaken it: six short Silicon Sandwiches snippets. For each, the reader picks the
// form of connascence (Page-Jones's names, as Richards & Ford give them in ch. 3), then shows the
// weaker form (the refactors follow the book's Meaning -> Name advice and Gregory Brown's
// Practicing Ruby article). A locality switch moves every snippet between "same module" and
// "across modules", and the verdict follows Weirich's Rule of Locality (connascenceVerdict).
// Without JS (and on the first render) each snippet shows its answer and refactor inside <details>.

type Snippet = {
  titleEn: string;
  titleVi: string;
  code: string;
  answer: Form;
  after: string | null;
  afterForm: Form | null;
  whyEn: string;
  whyVi: string;
};

const CHOICES: Form[] = ['name', 'type', 'meaning', 'position', 'algorithm', 'execution'];
const LABEL: Record<Form, string> = {
  name: 'Name', type: 'Type', meaning: 'Meaning', position: 'Position', algorithm: 'Algorithm',
  execution: 'Execution', timing: 'Timing', values: 'Values', identity: 'Identity',
};

const SNIPPETS: Snippet[] = [
  {
    titleEn: 'Delivery texts the customer',
    titleVi: 'Delivery nhắn tin cho khách',
    code: `if (order.status === 3) {\n  sms.send(order.phone, 'Your sandwich is on its way');\n}`,
    answer: 'meaning',
    after: `if (order.status === OrderStatus.OutForDelivery) {\n  sms.send(order.phone, 'Your sandwich is on its way');\n}`,
    afterForm: 'name',
    whyEn: 'Both sides must agree that 3 means "out for delivery". If Orders renumbers its statuses, this check silently sends the wrong text. A named constant turns the agreement into a name that tools can find and rename.',
    whyVi: 'Hai bên phải cùng hiểu số 3 là "đang giao". Nếu Orders đánh số lại các trạng thái, đoạn này vẫn chạy nhưng nhắn sai mà không ai hay. Đặt tên hằng số thì thỏa thuận đó thành một cái tên, công cụ tìm và đổi tên được.',
  },
  {
    titleEn: 'Delivery adds the tip',
    titleVi: 'Delivery cộng tiền tip',
    code: `// Payment\nfunction createPayment(orderId: string, amount: number, tip: number) { /* ... */ }\n\n// Delivery\ncreatePayment(order.id, tip, order.total);`,
    answer: 'position',
    after: `createPayment({ orderId: order.id, amount: order.total, tip });`,
    afterForm: 'name',
    whyEn: 'The types match, so the compiler is happy, but the amount and the tip are swapped. Passing one object with named fields means the caller depends on names, not on the order of the arguments.',
    whyVi: 'Kiểu dữ liệu khớp nên compiler không báo gì, nhưng tiền đơn và tiền tip bị đảo chỗ. Truyền một object có tên field thì nơi gọi chỉ phụ thuộc vào tên, không phụ thuộc thứ tự tham số.',
  },
  {
    titleEn: 'Orders and Payment both work out the total',
    titleVi: 'Orders và Payment cùng tự tính tổng tiền',
    code: `// Orders\nconst total = Math.round(subtotal * 1.08 * 100) / 100; // say, 8% tax\n\n// Payment, checking what it was asked to charge\nconst expected = Math.floor(subtotal * 1.08 * 100) / 100;`,
    answer: 'algorithm',
    after: `// one shared function; both modules call it by name\nconst total = orderTotal(subtotal);     // Orders\nconst expected = orderTotal(subtotal);  // Payment`,
    afterForm: 'name',
    whyEn: 'The two sides must run the same calculation. One rounds and the other rounds down, so some orders come out a cent apart and Payment rejects them. Put the calculation in one place and call it by name.',
    whyVi: 'Hai bên phải chạy cùng một phép tính. Một bên làm tròn, bên kia làm tròn xuống, nên có đơn lệch nhau một xu và Payment từ chối. Hãy để phép tính ở một chỗ và gọi nó bằng tên.',
  },
  {
    titleEn: 'Orders asks for a discount',
    titleVi: 'Orders hỏi mức giảm giá',
    code: `const discount = promotions.discountFor(cart);`,
    answer: 'name',
    after: null,
    afterForm: null,
    whyEn: 'Orders only needs the method to keep its name. That is the weakest form, and a rename tool changes every caller at once. Nothing to refactor.',
    whyVi: 'Orders chỉ cần method giữ nguyên tên. Đây là dạng yếu nhất, và công cụ đổi tên sửa mọi nơi gọi cùng lúc. Không cần refactor gì.',
  },
  {
    titleEn: 'Orders looks up a price',
    titleVi: 'Orders tra giá món',
    code: `// Menu\nfunction priceOf(itemId: string): Money { /* ... */ }\n\n// Orders\npriceOf(42); // compile error: number is not a string`,
    answer: 'type',
    after: null,
    afterForm: null,
    whyEn: 'Both sides must agree that an item id is a string. The compiler checks that for you, so this form is weak and cheap to live with.',
    whyVi: 'Hai bên phải thống nhất mã món là string. Compiler kiểm tra giúp bạn, nên đây là dạng yếu, để nguyên cũng không tốn gì.',
  },
  {
    titleEn: 'Delivery quotes a delivery fee',
    titleVi: 'Delivery báo phí giao hàng',
    code: `delivery.quote(order);         // the fee depends on the driver's distance\ndelivery.assignDriver(order);  // ...but no driver was set when quote() ran`,
    answer: 'execution',
    after: `const job = delivery.assignDriver(order); // returns an AssignedJob\njob.quote();                              // quote() only exists on AssignedJob`,
    afterForm: 'type',
    whyEn: 'The calls only work in one order, and nothing in the code says so; you find out at runtime. Returning a new type from assignDriver makes the wrong order impossible to write.',
    whyVi: 'Hai lệnh chỉ đúng khi gọi theo một thứ tự, mà code không hề nói ra điều đó; chạy rồi mới biết. Cho assignDriver trả về một kiểu mới thì không thể viết sai thứ tự được nữa.',
  },
];

const VERDICT: Record<Verdict, { en: string; vi: string }> = {
  fine: { en: 'Tolerable here, lower priority.', vi: 'Chấp nhận được ở đây, ưu tiên thấp.' },
  watch: { en: 'Keep an eye on it: dynamic coupling, even inside one module.', vi: 'Cần để mắt: đây là phụ thuộc lúc chạy, dù nằm trong cùng module.' },
  'fix-first': { en: 'Fix this first: strong coupling across a module boundary.', vi: 'Sửa chỗ này trước: phụ thuộc mạnh vượt qua ranh giới module.' },
};

export default function SwaModularityConnascenceDemo() {
  const [mounted, setMounted] = useState(false);
  const [loc, setLoc] = useState<Locality>('across');
  const [picks, setPicks] = useState<(Form | null)[]>(() => SNIPPETS.map(() => null));
  const [shown, setShown] = useState<boolean[]>(() => SNIPPETS.map(() => false));
  useEffect(() => setMounted(true), []);

  const right = picks.filter((p, i) => p === SNIPPETS[i].answer).length;

  return (
    <div className="swamx">
      {mounted && (
      <div className="sd-controls">
        <div className="sd-group" role="group" aria-label="Where the two pieces of code live / Hai đoạn code nằm ở đâu">
          <span>
            <span data-lang-en>Suppose the two sides of each snippet live in</span>
            <span data-lang-vi>Giả sử hai phía của mỗi đoạn code nằm ở</span>
          </span>
          <button type="button" className={loc === 'same' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={loc === 'same'} onClick={() => setLoc('same')}>
            <span data-lang-en>the same module</span>
            <span data-lang-vi>cùng một module</span>
          </button>
          <button type="button" className={loc === 'across' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={loc === 'across'} onClick={() => setLoc('across')}>
            <span data-lang-en>different modules</span>
            <span data-lang-vi>hai module khác nhau</span>
          </button>
        </div>
      </div>
      )}
      {mounted && (
        <p className="swamx-score" aria-live="polite">
          <span data-lang-en>Named correctly: {right} of {SNIPPETS.length}.</span>
          <span data-lang-vi>Gọi đúng tên: {right}/{SNIPPETS.length}.</span>
        </p>
      )}
      <ol className="swamx-list">
        {SNIPPETS.map((s, i) => {
          const p = picks[i];
          const verdict = connascenceVerdict(s.answer, loc);
          const afterVerdict = s.afterForm ? connascenceVerdict(s.afterForm, loc) : null;
          return (
            <li key={i} className="swamx-item">
              <p className="swamx-title">
                <span data-lang-en>{s.titleEn}</span>
                <span data-lang-vi>{s.titleVi}</span>
              </p>
              <pre className="swamx-code"><code>{s.code}</code></pre>
              {mounted ? (
                <>
                  <div className="swamx-choices" role="group" aria-label={`Which form of connascence: ${s.titleEn} / Dạng connascence nào: ${s.titleVi}`}>
                    {CHOICES.map((f) => {
                      const cls = ['swamx-choice'];
                      if (p === f) cls.push('is-picked');
                      if (p !== null && f === s.answer) cls.push('is-answer');
                      return (
                        <button key={f} type="button" className={cls.join(' ')} aria-pressed={p === f} onClick={() => setPicks((prev) => prev.map((x, j) => (j === i ? f : x)))}>
                          {LABEL[f]}
                        </button>
                      );
                    })}
                  </div>
                  {p !== null && (
                    <div className={verdict === 'fix-first' ? 'swamx-fb is-bad' : 'swamx-fb'}>
                      <p>
                        <b>
                          <span data-lang-en>{p === s.answer ? 'Right' : 'Not quite'}: Connascence of {LABEL[s.answer]}.</span>
                          <span data-lang-vi>{p === s.answer ? 'Đúng' : 'Chưa đúng'}: Connascence of {LABEL[s.answer]}.</span>
                        </b>{' '}
                        <span data-lang-en>{s.whyEn}</span>
                        <span data-lang-vi>{s.whyVi}</span>
                      </p>
                      <p className="swamx-verdict">
                        <span data-lang-en>{VERDICT[verdict].en}</span>
                        <span data-lang-vi>{VERDICT[verdict].vi}</span>
                      </p>
                      {s.after && (
                        shown[i] ? (
                          <div className="swamx-after">
                            <pre className="swamx-code"><code>{s.after}</code></pre>
                            <p>
                              <span data-lang-en>Now it is Connascence of {LABEL[s.afterForm!]}. {VERDICT[afterVerdict!].en}</span>
                              <span data-lang-vi>Giờ chỉ còn Connascence of {LABEL[s.afterForm!]}. {VERDICT[afterVerdict!].vi}</span>
                            </p>
                          </div>
                        ) : (
                          <button type="button" className="sd-btn" onClick={() => setShown((prev) => prev.map((x, j) => (j === i ? true : x)))}>
                            <span data-lang-en>Refactor to a weaker form</span>
                            <span data-lang-vi>Refactor sang dạng yếu hơn</span>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </>
              ) : (
                <details className="swamx-static">
                  <summary>
                    <span data-lang-en>Which form is it, and the weaker version</span>
                    <span data-lang-vi>Đây là dạng nào, và cách làm nó yếu đi</span>
                  </summary>
                  <p>
                    <b>Connascence of {LABEL[s.answer]}.</b>{' '}
                    <span data-lang-en>{s.whyEn}</span>
                    <span data-lang-vi>{s.whyVi}</span>
                  </p>
                  {s.after && <pre className="swamx-code"><code>{s.after}</code></pre>}
                  <p>
                    <span data-lang-en>Across two modules: {VERDICT[connascenceVerdict(s.answer, 'across')].en} Inside one module: {VERDICT[connascenceVerdict(s.answer, 'same')].en}</span>
                    <span data-lang-vi>Hai module khác nhau: {VERDICT[connascenceVerdict(s.answer, 'across')].vi} Trong cùng một module: {VERDICT[connascenceVerdict(s.answer, 'same')].vi}</span>
                  </p>
                </details>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
