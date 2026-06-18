import { useAutoFocus } from "../hooks/useAutoFocus";
import { CategoryIcon } from "./CategoryIcon";
import type { Category } from "../types";

interface Props {
  categories: Category[];
  selected: string[];
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onContinue: () => void;
  onHome: () => void;
}

/** Multi-select category screen. */
export function CategorySelect({ categories, selected, onToggle, onToggleAll, onContinue, onHome }: Props) {
  const heading = useAutoFocus<HTMLHeadingElement>();
  const allSelected = categories.length > 0 && categories.every((c) => selected.includes(c.id));

  let countText = "לא נבחרו קטגוריות";
  if (selected.length === 1) countText = "נבחרה קטגוריה אחת";
  else if (selected.length > 1) countText = `נבחרו ${selected.length} קטגוריות`;

  return (
    <section className="screen" aria-labelledby="category-title">
      <h1 id="category-title" ref={heading} tabIndex={-1}>בחרו קטגוריות</h1>
      <p className="lead">בחרו נושא אחד או יותר כדי להתחיל.</p>

      <div className="category-toolbar">
        <button
          className="btn btn-ghost"
          type="button"
          aria-pressed={allSelected}
          onClick={onToggleAll}
        >
          כל הקטגוריות
        </button>
        <p className="category-count" role="status" aria-live="polite">{countText}</p>
      </div>

      <ul className="card-grid" role="list">
        {categories.map((cat) => {
          const on = selected.includes(cat.id);
          return (
            <li key={cat.id}>
              <button
                type="button"
                className={`choice-card cat-${cat.id}${on ? " is-selected" : ""}`}
                aria-pressed={on}
                aria-label={cat.label}
                onClick={() => onToggle(cat.id)}
              >
                <span className="icon" aria-hidden="true"><CategoryIcon id={cat.id} /></span>
                <span className="label">{cat.label}</span>
                <span className="select-badge" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        id="btn-start-quiz"
        className="btn btn-primary"
        type="button"
        disabled={selected.length === 0}
        onClick={onContinue}
      >
        המשך
      </button>

      <button className="btn btn-ghost btn-home" type="button" onClick={onHome}>
        🏠 חזרה למסך הבית
      </button>
    </section>
  );
}
