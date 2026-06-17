import { useAutoFocus } from "../hooks/useAutoFocus";
import type { Category, Difficulty } from "../types";

interface Props {
  difficulties: Difficulty[];
  categories: Category[];
  selectedCategories: string[];
  onSelect: (id: string) => void;
  onBack: () => void;
}

/** Difficulty selection screen. */
export function DifficultySelect({
  difficulties,
  categories,
  selectedCategories,
  onSelect,
  onBack,
}: Props) {
  const heading = useAutoFocus<HTMLHeadingElement>();
  const label = (id: string) => categories.find((c) => c.id === id)?.label ?? id;
  const selectedLabels = selectedCategories.map(label).join(", ");

  return (
    <section className="screen" aria-labelledby="difficulty-title">
      <h1 id="difficulty-title" ref={heading} tabIndex={-1}>בחרו רמת קושי</h1>
      <p className="lead">קטגוריות: <strong>{selectedLabels}</strong></p>

      <ul className="card-grid card-grid-3" role="list">
        {difficulties.map((diff) => (
          <li key={diff.id}>
            <button
              type="button"
              className={`choice-card is-difficulty diff-${diff.id}`}
              aria-label={diff.label}
              onClick={() => onSelect(diff.id)}
            >
              <span className="label">{diff.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <button className="btn btn-ghost btn-back" type="button" onClick={onBack}>
        חזרה לקטגוריות
      </button>
    </section>
  );
}
