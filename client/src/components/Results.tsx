import { useAutoFocus } from "../hooks/useAutoFocus";
import { computeStats, formatSeconds, performanceMessage, successRate } from "../game/quiz";
import { Boxes } from "@/components/ui/background-boxes";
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
    <section className="screen stage-screen" aria-labelledby="results-title">
      <div className="stage-boxes bg-boxes-wrap" aria-hidden="true">
        <Boxes />
      </div>
      <div className="stage-mask" aria-hidden="true" />

      <div className="stage-inner stage-inner--wide hero">
      <div className="emblem-line" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="32" r="26" />
          <path d="M32 16 l4.6 10.6 11.6 1 -8.8 7.7 2.8 11.3 -10.2 -6.1 -10.2 6.1 2.8 -11.3 -8.8 -7.7 11.6 -1 Z" />
        </svg>
      </div>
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
          <dt>זמן כולל</dt>
          <dd>{formatSeconds(totalMs)}</dd>
        </div>
        <div className="stat perf-stat">
          <dt>זמן תגובה ממוצע</dt>
          <dd>{formatSeconds(averageMs)}</dd>
        </div>
        <div className="stat perf-stat">
          <dt>התשובה המהירה</dt>
          <dd>{formatSeconds(fastestMs)}</dd>
        </div>
        <div className="stat perf-stat">
          <dt>התשובה האיטית</dt>
          <dd>{formatSeconds(slowestMs)}</dd>
        </div>
      </dl>

      <div className="results-actions">
        <button className="btn btn-primary" type="button" onClick={onPlayAgain}>שחקו שוב</button>
        <button className="btn btn-ghost" type="button" onClick={onChangeCategory}>בחרו קטגוריה אחרת</button>
      </div>
      </div>
    </section>
  );
}
