import { useAutoFocus } from "../hooks/useAutoFocus";
import { computeStats, formatSeconds, performanceMessage, successRate } from "../game/quiz";
import type { AnswerRecord } from "../types";

interface Props {
  score: number;
  total: number;
  answers: AnswerRecord[];
  onPlayAgain: () => void;
  onChangeCategory: () => void;
}

/** Final results screen: score, success rate, performance message, timing stats. */
export function Results({ score, total, answers, onPlayAgain, onChangeCategory }: Props) {
  const heading = useAutoFocus<HTMLHeadingElement>();
  const rate = successRate(score, total);
  const { totalMs, averageMs, fastestMs, slowestMs } = computeStats(answers);

  return (
    <section className="screen card hero" aria-labelledby="results-title">
      <div className="hero-badge" aria-hidden="true">🏆</div>
      <h1 id="results-title" ref={heading} tabIndex={-1}>התוצאות שלכם</h1>
      <p className="results-message">{performanceMessage(rate)}</p>

      <dl className="results-stats">
        <div className="stat">
          <dt>ניקוד</dt>
          <dd>{score}</dd>
        </div>
        <div className="stat">
          <dt>תשובות נכונות</dt>
          <dd>{score} מתוך {total}</dd>
        </div>
        <div className="stat">
          <dt>אחוז הצלחה</dt>
          <dd>{rate}%</dd>
        </div>
      </dl>

      <h2 className="subhead stats-title">סטטיסטיקת ביצועים</h2>
      <dl className="results-stats perf-stats">
        <div className="stat perf-stat">
          <dt><span className="stat-icon" aria-hidden="true">⏱️</span> זמן כולל</dt>
          <dd>{formatSeconds(totalMs)}</dd>
        </div>
        <div className="stat perf-stat">
          <dt><span className="stat-icon" aria-hidden="true">⚡</span> זמן תגובה ממוצע</dt>
          <dd>{formatSeconds(averageMs)}</dd>
        </div>
        <div className="stat perf-stat">
          <dt><span className="stat-icon" aria-hidden="true">🚀</span> התשובה המהירה</dt>
          <dd>{formatSeconds(fastestMs)}</dd>
        </div>
        <div className="stat perf-stat">
          <dt><span className="stat-icon" aria-hidden="true">🐢</span> התשובה האיטית</dt>
          <dd>{formatSeconds(slowestMs)}</dd>
        </div>
      </dl>

      <div className="results-actions">
        <button className="btn btn-primary" type="button" onClick={onPlayAgain}>שחקו שוב</button>
        <button className="btn btn-ghost" type="button" onClick={onChangeCategory}>בחרו קטגוריה אחרת</button>
      </div>
    </section>
  );
}
