import { useAutoFocus } from "../hooks/useAutoFocus";
import { MODES, type Mode } from "../types";

interface Props {
  onSelect: (mode: Mode) => void;
  onBack: () => void;
}

/** Game-mode selection screen: Classic vs. Timed. */
export function ModeSelect({ onSelect, onBack }: Props) {
  const heading = useAutoFocus<HTMLHeadingElement>();
  return (
    <section className="screen" aria-labelledby="mode-title">
      <h1 id="mode-title" ref={heading} tabIndex={-1}>בחרו מצב משחק</h1>
      <p className="lead">איך תרצו לשחק?</p>

      <ul className="card-grid" role="list">
        <li>
          <button
            type="button"
            className="choice-card mode-card mode-classic"
            onClick={() => onSelect(MODES.CLASSIC)}
          >
            <span className="icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="24" cy="24" r="16" />
                <circle cx="24" cy="24" r="9" />
                <circle cx="24" cy="24" r="2.5" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="label">
              מצב קלאסי
              <span className="meta">ללא הגבלת זמן — שחקו בקצב שלכם.</span>
            </span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className="choice-card mode-card mode-timed"
            onClick={() => onSelect(MODES.TIMED)}
          >
            <span className="icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="24" cy="26" r="15" />
                <path d="M24 26 V17 M24 26 L30 29" />
                <path d="M19 7 H29 M24 7 V11" />
                <path d="M37 14 l3 -3" />
              </svg>
            </span>
            <span className="label">
              מרוץ נגד השעון
              <span className="meta">15 שניות לכל שאלה. אם הזמן נגמר, השאלה נחשבת כשגויה.</span>
            </span>
          </button>
        </li>
      </ul>

      <button className="btn btn-ghost btn-back" type="button" onClick={onBack}>
        חזרה לרמת הקושי
      </button>
    </section>
  );
}
