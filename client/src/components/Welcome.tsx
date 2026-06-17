import { useAutoFocus } from "../hooks/useAutoFocus";

interface Props {
  onStart: () => void;
}

/** Welcome screen: title, instructions, and the start button. */
export function Welcome({ onStart }: Props) {
  const heading = useAutoFocus<HTMLHeadingElement>();
  return (
    <section className="screen card hero" aria-labelledby="welcome-title">
      <div className="hero-badge" aria-hidden="true">🎯</div>
      <h1 id="welcome-title" ref={heading} tabIndex={-1}>טריוויה קווסט</h1>
      <p className="lead">
        בחנו את הידע שלכם בתחומי בינה מלאכותית, ספורט, סרטים וטלוויזיה, והיסטוריה.
      </p>

      <h2 className="subhead">איך משחקים</h2>
      <ol className="instructions">
        <li>בוחרים קטגוריה ואז רמת קושי.</li>
        <li>עונים על שאלת רב-ברירה אחת בכל פעם.</li>
        <li>מקבלים משוב מיידי והסבר אחרי כל תשובה.</li>
        <li>צוברים נקודה אחת על כל תשובה נכונה, וצופים בניקוד הסופי ובאחוז ההצלחה.</li>
      </ol>

      <button className="btn btn-primary btn-lg" type="button" onClick={onStart}>
        התחילו לשחק
      </button>
    </section>
  );
}
