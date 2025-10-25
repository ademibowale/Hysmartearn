import React, { useEffect, useState } from "react";

export default function App() {
  const [data, setData] = useState(null);
  const [showStakeModal, setShowStakeModal] = useState(false);
  const [activePool, setActivePool] = useState(null);
  const [stakeAmt, setStakeAmt] = useState("");

  useEffect(() => {
    fetch("/api/user/dashboard")
      .then((r) => r.json())
      .then((j) => setData(j.data))
      .catch((e) => console.error(e));
  }, []);

  if (!data)
    return (
      <div className="center">
        <img className="hys-mini" src="/hys_logo.svg" style={{ margin: 8 }} />
        Loading dashboard...
      </div>
    );

  return (
    <div className="app-dark">
      {/* HEADER */}
      <header className="header">
        <h1>HySmartEarn</h1>
        <div className="avatar">👤</div>
      </header>

      {/* TOTAL SAVINGS */}
      <section className="card total-savings">
        <h2>Total Savings</h2>
        <div className="amount">
          $
          {data.totalSavings.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
        <div className="earnings">
          This Week's Earnings{" "}
          <span className="earn">
            {"+" + data.weeklyEarnings.toFixed(2)}
          </span>
        </div>
      </section>

      {/* POOLS */}
      <section className="card pools">
        <h3>Available Pools</h3>
        <ul>
          {data.pools.map((p) => (
            <li key={p.id} className="pool-item">
              <div className="left">
                <div className="icon">{p.name[0]}</div>
                <div>
                  <div className="pool-name">{p.name}</div>
                  <div className="pool-type">{p.type}</div>
                </div>
              </div>
              <div className="right">
                <div className="apy">{p.apy}</div>
                <button
                  className="btn"
                  onClick={async () => {
                    if (p.action.toLowerCase().includes("stake")) {
                      setActivePool(p);
                      setShowStakeModal(true);
                    } else {
                      const res = await fetch("/api/user/join", {
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ poolId: p.id }),
                      });
                      const j = await res.json();
                      window.alert(j.ok ? "Joined pool" : "Join failed");
                    }
                  }}
                >
                  {p.action}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* TASKS */}
      <section className="card tasks">
        <h3>Task Dashboard</h3>
        <ul>
          {data.tasks && data.tasks.length ? (
            data.tasks.map((t) => (
              <li key={t.id} className="task-item">
                <div className="left">
                  <div className="task-icon">
                    {t.type === "video" ? "🎬" : "🎯"}
                  </div>
                  <div>
                    <div className="task-title">{t.title}</div>
                    <div className="task-sub">
                      {t.progress}/{t.total}
                    </div>
                  </div>
                </div>
                <div className="right">
                  <button
                    className="btn"
                    onClick={async () => {
                      const res = await fetch("/api/user/tasks/complete", {
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ taskId: t.id }),
                      });
                      const j = await res.json();
                      if (j.ok) {
                        alert("Task completed");
                        window.location.reload();
                      }
                    }}
                  >
                    {t.status === "done"
                      ? "Complete"
                      : t.progress > 0
                      ? "Continue"
                      : "Start"}
                  </button>
                </div>
              </li>
            ))
          ) : (
            <li className="task-empty">No tasks available</li>
          )}
        </ul>
      </section>

      {/* AI INSIGHTS */}
      <section className="card insights">
        <div className="ai-loading">
          <div className="ai-bar">
            <div className="progress"></div>
          </div>
          <div className="ai-text">Generating AI insights...</div>
        </div>
        <h3>AI Insights</h3>
        <ul>
          {data.insights.map((i, idx) => (
            <li key={idx} className="insight">
              {i.text}
            </li>
          ))}
        </ul>
      </section>

      {/* TRADES */}
      <section className="card trades">
        <h3>Trade Dashboard</h3>
        <div className="trade-grid">
          <div>
            <div className="big-amount">
              $
              {data.analytics
                ? (data.analytics.totalVolume || 0).toLocaleString()
                : "0.00"}
            </div>
            <div className="sub">Total Trading Volume</div>
          </div>
          <div className="trade-stats">
            <div className="big-amount">
              {data.analytics ? data.analytics.totalTrades || 0 : 0}
            </div>
            <div className="sub">Trades</div>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <button
            className="btn"
            onClick={async () => {
              const pair = prompt("Pair (e.g., BTC/USDT)", "BTC/USDT");
              const amount = prompt("Amount", "0.01");
              if (!pair || !amount) return;
              const res = await fetch("/api/user/trades", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  pair,
                  type: "buy",
                  amount: parseFloat(amount),
                }),
              });
              const j = await res.json();
              if (j.ok) {
                alert("Trade submitted");
                window.location.reload();
              }
            }}
          >
            Trade
          </button>
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="card activities">
        <h3>Weekly Earnings</h3>
        <ul>
          {data.weeklyActivities.map((a) => (
            <li key={a.id} className="activity">
              {a.text} <span className="date">{a.date}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ✅ STAKE MODAL */}
      {showStakeModal && activePool && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Stake to {activePool.name}</h3>
            <input
              value={stakeAmt}
              onChange={(e) => setStakeAmt(e.target.value)}
              placeholder="Amount to stake"
            />
            <div style={{ marginTop: 10 }}>
              <button
                className="btn"
                onClick={async () => {
                  if (!stakeAmt || isNaN(parseFloat(stakeAmt))) {
                    window.alert("Enter a valid amount");
                    return;
                  }
                  try {
                    const body = {
                      poolId: activePool.id,
                      amount: parseFloat(stakeAmt),
                    };
                    const res = await fetch("/api/user/stake", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify(body),
                    });
                    const j = await res.json();
                    if (j.ok) {
                      window.alert("Staked successfully");
                      setShowStakeModal(false);
                      setStakeAmt("");
                      setActivePool(null);
                      fetch("/api/user/dashboard")
                        .then((r) => r.json())
                        .then((j) => setData(j.data));
                    } else {
                      window.alert("Stake failed: " + (j.error || "unknown"));
                    }
                  } catch (e) {
                    window.alert("Error: " + e.message);
                  }
                }}
              >
                Confirm Stake
              </button>
              <button
                style={{ marginLeft: 8 }}
                onClick={() => {
                  setShowStakeModal(false);
                  setActivePool(null);
                  setStakeAmt("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
