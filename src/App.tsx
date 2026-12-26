import { useEffect, useState } from "react";
import { Gauge, MapPinned, Route, Timer, Play, Pause, RotateCcw, Coffee } from "lucide-react";

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const STORAGE_KEY = "driveon-session-v1";

type Phase = "work" | "break";
type SavedState = {
  phase: Phase;
  remainingSeconds: number;
  focusSeconds: number;
  running: boolean;
  lastUpdated: number;
};

function freshState(): SavedState {
  return {
    phase: "work",
    remainingSeconds: WORK_SECONDS,
    focusSeconds: 0,
    running: false,
    lastUpdated: Date.now(),
  };
}

function loadState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const value = JSON.parse(raw) as SavedState;
      if (
        (value.phase === "work" || value.phase === "break") &&
        Number.isFinite(value.remainingSeconds) &&
        Number.isFinite(value.focusSeconds) &&
        Number.isFinite(value.lastUpdated)
      ) return value;
    }
  } catch {
    // Ignore invalid or unavailable local storage and start fresh.
  }
  return freshState();
}

function formatTime(total: number) {
  const safe = Math.max(0, Math.floor(total));
  const minutes = Math.floor(safe / 60).toString().padStart(2, "0");
  const seconds = (safe % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function App() {
  const [session, setSession] = useState<SavedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // The timer still works if browser storage is unavailable.
    }
  }, [session]);

  useEffect(() => {
    if (!session.running) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setSession((current) => {
        if (!current.running) return current;
        const delta = Math.max(0, Math.floor((now - current.lastUpdated) / 1000));
        if (delta < 1) return current;

        const used = Math.min(delta, current.remainingSeconds);
        const remaining = current.remainingSeconds - used;
        const focusSeconds = current.focusSeconds + (current.phase === "work" ? used : 0);

        if (remaining <= 0) {
          return {
            ...current,
            phase: current.phase === "work" ? "break" : "work",
            remainingSeconds: current.phase === "work" ? BREAK_SECONDS : WORK_SECONDS,
            focusSeconds,
            running: false,
            lastUpdated: now,
          };
        }
        return { ...current, remainingSeconds: remaining, focusSeconds, lastUpdated: now };
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [session.running]);

  const duration = session.phase === "work" ? WORK_SECONDS : BREAK_SECONDS;
  const progress = ((duration - session.remainingSeconds) / duration) * 100;
  const distanceKm = session.focusSeconds / 60; // provisional 60 km/h simulation speed

  function toggleRunning() {
    setSession((current) => ({
      ...current,
      running: !current.running,
      lastUpdated: Date.now(),
    }));
  }

  function resetCurrentTimer() {
    setSession((current) => ({
      ...current,
      remainingSeconds: current.phase === "work" ? WORK_SECONDS : BREAK_SECONDS,
      running: false,
      lastUpdated: Date.now(),
    }));
  }

  function resetAll() {
    setSession(freshState());
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="DRIVEON home">
          <span className="brand-mark"><Gauge size={21} /></span>
          <span>DRIVE<span className="brand-accent">ON</span></span>
        </a>
        <span className="status"><span className="status-dot" /> LOCAL SAVE ACTIVE</span>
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
          <div className="phase-switch">
            <button className={session.phase === "work" ? "phase-button active" : "phase-button"} onClick={() => setSession((s) => ({ ...s, phase: "work", remainingSeconds: WORK_SECONDS, running: false, lastUpdated: Date.now() }))}>
              <Timer size={15} /> 作業 25分
            </button>
            <button className={session.phase === "break" ? "phase-button active" : "phase-button"} onClick={() => setSession((s) => ({ ...s, phase: "break", remainingSeconds: BREAK_SECONDS, running: false, lastUpdated: Date.now() }))}>
              <Coffee size={15} /> 休憩 5分
            </button>
          </div>
          <div className="timer-face">
            <div className="timer-ring" style={{ "--progress": `${progress}%` } as React.CSSProperties}>
              <div className="timer-inner">
                <span className="timer-label">{session.phase === "work" ? (session.running ? "FOCUSING" : "WORK MODE") : (session.running ? "RESTING" : "BREAK MODE")}</span>
                <strong>{formatTime(session.remainingSeconds)}</strong>
                <span className="timer-sub">{session.phase === "work" ? "FOCUS TIME" : "BREAK TIME"}</span>
              </div>
            </div>
          </div>
          <div className="timer-actions">
            <button className="primary-button" onClick={toggleRunning}>
              {session.running ? <Pause size={17} /> : <Play size={17} />}
              {session.running ? "一時停止" : session.phase === "work" ? "作業開始" : "休憩開始"}
            </button>
            <button className="icon-button" onClick={resetCurrentTimer} aria-label="現在のタイマーをリセット"><RotateCcw size={17} /></button>
          </div>
          <p className="panel-footnote">作業中だけ走行時間が加算されます。終了すると自動で停止します。</p>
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
            <div><span className="stat-label">SIMULATED DISTANCE</span><strong>{distanceKm.toFixed(1)} <small>km</small></strong></div>
            <div><span className="stat-label">TOTAL FOCUS</span><strong>{formatTime(session.focusSeconds)}</strong></div>
            <div><span className="stat-label">DRIVE POINTS</span><strong>{Math.floor(distanceKm).toLocaleString("ja-JP")} <small>pt</small></strong></div>
          </div>
          <p className="panel-footnote">走行距離は仮の時速60km換算です。実際の道路ルートに合わせた速度・位置計算は次の段階で実装します。</p>
        </article>
      </section>

      <section className="next-step panel">
        <div className="next-icon"><MapPinned size={22} /></div>
        <div><span className="section-kicker">NEXT DEVELOPMENT</span><h2>全国の市区町村・役所を巡るルート</h2><p>道路データ、自治体・役所の位置、フェリー区間を整備して、東京駅発着の全国一周ルートを構築します。</p></div>
      </section>

      <section className="data-panel panel">
        <div><span className="section-kicker">SESSION DATA</span><h2>作業記録</h2><p>この端末のブラウザに自動保存されます。ページを閉じても、次回アクセス時に記録を復元します。</p></div>
        <button className="reset-data-button" onClick={resetAll}>記録をリセット</button>
      </section>

      <footer><span>DRIVEON</span><span>WORK. FOCUS. DRIVE.</span><span>EARLY DEVELOPMENT BUILD</span></footer>
    </main>
  );
}
