import { useId, useRef, useState } from 'react';
import { T } from './FeText.tsx';

export default function Fe02NativeDemo() {
  const group = useId(); // the EN and VI copies share one page and must not close each other
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<'closed' | 'modal' | 'open'>('closed');
  const [clicks, setClicks] = useState(0);
  const open = (modal: boolean) => {
    if (!dialog.current || dialog.current.open) return;
    if (modal) dialog.current.showModal();
    else dialog.current.show();
    setState(modal ? 'modal' : 'open');
  };
  return (
    <div className="fek">
      <div className="fek-cols two">
        <div className="fek-card">
          <b><code>{'<details name="faq">'}</code></b>
          <details name={group} open><summary><T en="Delivery times" vi="Thời gian giao hàng" /></summary><p><T en="Two to three days." vi="Hai tới ba ngày." /></p></details>
          <details name={group}><summary><T en="Returns" vi="Đổi trả" /></summary><p><T en="Within 30 days." vi="Trong vòng 30 ngày." /></p></details>
        </div>
        <div className="fek-card fek-stage">
          <b><code>{'<dialog>'}</code></b>
          <div className="fek-row">
            <button type="button" className="sd-btn" onClick={() => open(true)}><code>showModal()</code></button>
            <button type="button" className="sd-btn" onClick={() => open(false)}><code>show()</code></button>
          </div>
          <div className="fek-row">
            <button type="button" className="sd-btn" onClick={() => setClicks((n) => n + 1)}><T en={`Button on the page: ${clicks}`} vi={`Nút trên trang: ${clicks}`} /></button>
          </div>
          <dialog ref={dialog} className="fek-dialog" onClose={() => setState('closed')}>
            <p><T en="Remove Blue mug?" vi="Xóa Cốc xanh?" /></p>
            <form method="dialog"><button className="sd-btn"><T en="Close" vi="Đóng" /></button></form>
          </dialog>
        </div>
      </div>
      <p className="fek-note" aria-live="polite">
        {state === 'closed' && <T en="Open the second question: the first one closes. Then open the dialog both ways and try the button on the page." vi="Mở câu hỏi thứ hai: câu đầu tự đóng. Rồi mở hộp thoại bằng cả hai cách và thử bấm nút trên trang." />}
        {state === 'modal' && <T en="Modal: the page behind does not react. Press Esc to close." vi="Đang là modal: trang phía sau không bấm được. Nhấn Esc để đóng." />}
        {state === 'open' && <T en="Not modal: the button on the page still works." vi="Không phải modal: nút trên trang vẫn bấm được." />}
      </p>
    </div>
  );
}
