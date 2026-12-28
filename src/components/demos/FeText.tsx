// One string in both languages; the site's CSS shows the one that matches the page language.
export const T = ({ en, vi }: { en: string; vi: string }) => (
  <>
    <span data-lang-en>{en}</span>
    <span data-lang-vi>{vi}</span>
  </>
);

interface ChoiceProps<V extends string> { label: string; value: V; options: { value: V; en: string; vi: string; code?: boolean }[]; onChange: (v: V) => void }

/** A labelled row of buttons where exactly one is on. `label` is a code word shown as it is in both languages. */
export function Choice<V extends string>({ label, value, options, onChange }: ChoiceProps<V>) {
  return (
    <div className="fek-choice" role="group" aria-label={label}>
      <code>{label}</code>
      {options.map((o) => (
        <button key={o.value} type="button" className={o.value === value ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          <T en={o.en} vi={o.vi} />
        </button>
      ))}
    </div>
  );
}
