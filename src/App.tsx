import { useEffect, useState } from "react";
import { Gauge, MapPinned, Route, Timer, Play, Pause, RotateCcw } from "lucide-react";

const SESSION_SECONDS = 25 * 60;

function formatTime(total: number) {
  const minutes = Math.floor(total / 60).toString().padStart(2, "0");
  const seconds = (total % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function App() {
  const [remaining, setRemaining] = useState(SESSION_SECONDS);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
      setElapsed((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const progress = ((SESSION_SECONDS - remaining) / SESSION_SECONDS) * 100;

  function resetTimer() {
    setRunning(false);
    setRemaining(SESSION_SECONDS);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="DRIVEON home">
          <span className="brand-mark"><Gauge size={21} /></span>
          <span>DRIVE<span className="brand-accent">ON</span></span>
        </a>
        <span className="status"><span className="status-dot" /> SYSTEM READY</span>
      </header>

      <section className="hero">
        <p className="eyebrow">WORK. FOCUS. DRIVE.</p>
        <h1>Focus on your work.<br /><span>Let the journey begin.</span></h1>
        <p className="hero-copy">集中した時間が、あなたの走行距離になる。</p>
      </section>

      <section className="dashboard">
        <article className="timer-panel panel">
          <div className="panel-heading">
            <div><span className="section-kicker">FOCUS SESSION</span><h2>作業タイマー</h2></div>
            <Timer size={20} className="muted-icon" />
          </div>
          <div className="timer-face">
            <div className="timer-ring" style={{ "--progress": `${progress}%` } as React.CSSProperties}>
              <div className="timer-inner">
                <span className="timer-label">{running ? "FOCUSING" : "READY"}</span>
                <strong>{formatTime(remaining)}</strong>
                <span className="timer-sub">25 MIN SESSION</span>
              </div>
            </div>
          </div>
          <div className="timer-actions">
            <button className="primary-button" onClick={() => setRunning((value) => !value)}>
              {running ? <Pause size={17} /> : <Play size={17} />}
              {running ? "一時停止" : "作業開始"}
            </button>
            <button className="icon-button" onClick={resetTimer} aria-label="タイマーをリセット"><RotateCcw size={17} /></button>
          </div>
          <p className="panel-footnote">作業中のみタイマーが進みます</p>
        </article>

        <article className="drive-panel panel">
          <div className="panel-heading">
            <div><span className="section-kicker">YOUR JOURNEY</span><h2>ドライブ状況</h2></div>
            <Route size={20} className="muted-icon" />
          </div>
          <div className="map-preview">
            <div className="map-grid" />
            <div className="route-line"><span className="route-start" /><span className="route-end"><MapPinned size={18} /></span></div>
            <div className="map-caption"><span>TOKYO</span><span>JAPAN ROUTE</span></div>
          </div>
          <div className="drive-stats">
            <div><span className="stat-label">CURRENT LOCATION</span><strong>東京駅</strong></div>
            <div><span className="stat-label">TOTAL DISTANCE</span><strong>{(elapsed / 60).toFixed(1)} <small>km*</small></strong></div>
          </div>
          <p className="panel-footnote">* 現在は画面確認用の仮表示です。実際の道路ルート・走行計算はこれから実装します。</p>
        </article>
      </section>

      <section className="next-step panel">
        <div className="next-icon"><MapPinned size={22} /></div>
        <div><span className="section-kicker">NEXT DEVELOPMENT</span><h2>全国の市区町村・役所を巡るルート</h2><p>道路データ、自治体・役所の位置、フェリー区間を整備して、東京駅発着の全国一周ルートを構築します。</p></div>
      </section>

      <footer><span>DRIVEON</span><span>WORK. FOCUS. DRIVE.</span><span>EARLY DEVELOPMENT BUILD</span></footer>
    </main>
  );
}