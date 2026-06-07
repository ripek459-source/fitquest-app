import { useState, useEffect, useRef } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const STEP_GOAL = 10000;
const WATER_GOAL = 8;
const XP_PER_STEP_100 = 10;
const XP_PER_GLASS = 25;
const EXERCISE_TEMPLATES = [
  { name: "Push-ups", icon: "💪", type: "reps", muscle: "Chest" },
  { name: "Squats", icon: "🏋️", type: "reps", muscle: "Legs" },
  { name: "Pull-ups", icon: "🧗", type: "reps", muscle: "Back" },
  { name: "Plank", icon: "🧘", type: "duration", muscle: "Core" },
  { name: "Lunges", icon: "🦵", type: "reps", muscle: "Legs" },
  { name: "Burpees", icon: "🔥", type: "reps", muscle: "Full" },
  { name: "Running", icon: "🏃", type: "distance", muscle: "Cardio" },
  { name: "Cycling", icon: "🚴", type: "distance", muscle: "Cardio" },
  { name: "Deadlift", icon: "⚙️", type: "reps", muscle: "Back" },
  { name: "Bench Press", icon: "🏆", type: "reps", muscle: "Chest" },
  { name: "Shoulder Press", icon: "🙆", type: "reps", muscle: "Shoulders" },
  { name: "Custom", icon: "✨", type: "reps", muscle: "Any" },
];
const RARITY_COLORS = { Common: "#9ca3af", Rare: "#3b82f6", Epic: "#a855f7", Legendary: "#f59e0b" };
const DIFFICULTY_COLORS = { Easy: "#4ade80", Medium: "#fb923c", Hard: "#f43f5e", Legendary: "#e879f9" };
const REGIONS = [
  { name: "Ironforge Valley", unlocked: true, icon: "⚒️", progress: 65, description: "Ancient dwarven training grounds" },
  { name: "Verdant Wilds", unlocked: true, icon: "🌿", progress: 30, description: "Forest trails and agility runs" },
  { name: "Skyreach Peaks", unlocked: false, icon: "🏔️", progress: 0, description: "High-altitude endurance challenges" },
  { name: "Abyssal Depths", unlocked: false, icon: "🌊", progress: 0, description: "Swimming & breath control zone" },
];
const INVENTORY = [
  { name: "Iron Sword", type: "Weapon", rarity: "Common", icon: "🗡️", bonus: "+5 STR" },
  { name: "Wanderer's Cloak", type: "Armor", rarity: "Rare", icon: "🧥", bonus: "+12 AGI" },
  { name: "Health Crystal", type: "Accessory", rarity: "Epic", icon: "💎", bonus: "+20 VIT" },
  { name: "Storm Mount", type: "Mount", rarity: "Rare", icon: "🐺", bonus: "+15% speed" },
  { name: "Ember Fox", type: "Pet", rarity: "Epic", icon: "🦊", bonus: "+10% XP" },
  { name: "Sage Companion", type: "Companion", rarity: "Legendary", icon: "🧙", bonus: "+AI coaching" },
];
const LEADERBOARD = [
  { rank: 1, name: "StormKnight", level: 87, xp: "2.4M", avatar: "⚔️" },
  { rank: 2, name: "VoidRunner", level: 82, xp: "2.1M", avatar: "🏹" },
  { rank: 3, name: "YOU", level: 34, xp: "487K", avatar: "🛡️", isUser: true },
  { rank: 4, name: "ShadowMage", level: 29, xp: "340K", avatar: "🔮" },
  { rank: 5, name: "IronFist", level: 27, xp: "290K", avatar: "👊" },
];

// ─── Season Data ──────────────────────────────────────────────────────────────
const CURRENT_SEASON = {
  number: 1,
  name: "Wrath of the Ember Drake",
  boss: "Ignaroth the Undying",
  bossIcon: "🐉",
  theme: "Volcanic Inferno",
  themeColor1: "#dc2626",
  themeColor2: "#f97316",
  themeColor3: "#fbbf24",
  daysLeft: 41,
  totalDays: 84,
  lore: "The ancient Ember Drake awakens beneath the Ashveil Mountains. Only the mightiest fitness warriors can seal him back to the deep.",
  endDate: "Aug 31, 2026",
};

const NEXT_SEASON_HINT = {
  name: "Season 2 — Frostpeak Chronicles",
  boss: "???",
  icon: "❄️",
  hint: "Something ancient stirs beneath the ice...",
};

const BATTLE_PASS_TIERS = [
  { tier: 1,  xpNeeded: 0,    free: { icon: "🪙", name: "500 Coins",         rarity: "Common"    }, paid: { icon: "🔥", name: "Ember Aura",          rarity: "Rare"      } },
  { tier: 2,  xpNeeded: 500,  free: { icon: "⚗️", name: "XP Potion",         rarity: "Common"    }, paid: { icon: "🦎", name: "Drake Hatchling Pet",  rarity: "Epic"      } },
  { tier: 3,  xpNeeded: 1200, free: { icon: "🪙", name: "750 Coins",         rarity: "Common"    }, paid: { icon: "🎽", name: "Ashen Warrior Outfit",  rarity: "Rare"      } },
  { tier: 4,  xpNeeded: 2100, free: { icon: "💊", name: "Stamina Boost",     rarity: "Uncommon"  }, paid: { icon: "🗡️", name: "Flamefang Blade",      rarity: "Epic"      } },
  { tier: 5,  xpNeeded: 3200, free: { icon: "🪙", name: "1,000 Coins",       rarity: "Uncommon"  }, paid: { icon: "🌋", name: "Volcano Trail Effect",  rarity: "Epic"      } },
  { tier: 6,  xpNeeded: 4500, free: { icon: "⚡", name: "XP Boost 1hr",      rarity: "Uncommon"  }, paid: { icon: "🐺", name: "Lava Wolf Mount",       rarity: "Epic"      } },
  { tier: 7,  xpNeeded: 6000, free: { icon: "🪙", name: "1,500 Coins",       rarity: "Rare"      }, paid: { icon: "💀", name: "Drake Skull Helmet",    rarity: "Legendary" } },
  { tier: 8,  xpNeeded: 7800, free: { icon: "📜", name: "Story Chapter I",   rarity: "Rare"      }, paid: { icon: "🔮", name: "Inferno Orb",           rarity: "Legendary" } },
  { tier: 9,  xpNeeded: 9800, free: { icon: "🪙", name: "2,000 Coins",       rarity: "Rare"      }, paid: { icon: "🧙", name: "Ashborn Sage Companion", rarity: "Legendary" } },
  { tier: 10, xpNeeded: 12000,free: { icon: "🏆", name: "Season I Badge",    rarity: "Legendary" }, paid: { icon: "🐉", name: "Ignaroth Drake Mount",   rarity: "Legendary" } },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const todayKey = () => new Date().toISOString().slice(0, 10);
const loadState = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const saveState = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };

function calcLevel(xp) {
  let lvl = 1, threshold = 1000;
  while (xp >= threshold) { xp -= threshold; lvl++; threshold = Math.floor(threshold * 1.3); }
  return { level: lvl, current: xp, max: threshold };
}

function xpForWorkout(sets) {
  return sets.reduce((acc, s) => {
    if (s.type === "reps") return acc + (parseInt(s.reps || 0) * parseInt(s.weight || 1) * 0.5);
    if (s.type === "duration") return acc + (parseInt(s.duration || 0) * 2);
    if (s.type === "distance") return acc + (parseFloat(s.distance || 0) * 50);
    return acc;
  }, 0);
}

// ─── UI Atoms ─────────────────────────────────────────────────────────────────
function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.3, dx: (Math.random() - 0.5) * 0.25, dy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.45 + 0.08,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139,92,246,${p.alpha})`; ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

function XPBar({ current, max, level }) {
  const pct = Math.min((current / max) * 100, 100);
  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
        <span>LVL {level}</span>
        <span>{Math.round(current).toLocaleString()} / {max.toLocaleString()} XP</span>
      </div>
      <div style={{ height: 8, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg,#7c3aed,#a78bfa,#c4b5fd)", borderRadius: 99, transition: "width 0.8s ease", boxShadow: "0 0 10px #7c3aed88" }} />
      </div>
    </div>
  );
}

function Btn({ children, onClick, style = {}, variant = "primary" }) {
  const base = {
    border: "none", borderRadius: 10, padding: "9px 16px",
    fontSize: 13, fontWeight: 600, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
  };
  const variants = {
    primary: { background: "linear-gradient(90deg,#7c3aed,#a78bfa)", color: "white", boxShadow: "0 4px 16px #7c3aed44" },
    ghost: { background: "rgba(255,255,255,0.06)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.1)" },
    danger: { background: "rgba(244,63,94,0.15)", color: "#fb7185", border: "1px solid rgba(244,63,94,0.25)" },
    gold: { background: "linear-gradient(90deg,#d97706,#fbbf24)", color: "#1a0e00" },
  };
  return <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>{children}</button>;
}

function Input({ value, onChange, placeholder, type = "text", style = {} }) {
  return (
    <input
      value={value} onChange={onChange} placeholder={placeholder} type={type}
      style={{
        background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 10, padding: "8px 12px", color: "#e2e8f0", fontSize: 13,
        outline: "none", fontFamily: "'DM Sans', sans-serif", width: "100%", ...style,
      }}
    />
  );
}

function SectionLabel({ children }) {
  return <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#64748b", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>{children}</div>;
}

function Card({ children, style = {}, glow = false }) {
  return (
    <div style={{
      background: glow ? "rgba(124,58,237,0.07)" : "rgba(255,255,255,0.03)",
      border: `1px solid ${glow ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.07)"}`,
      borderRadius: 18, padding: 16, ...style,
    }}>{children}</div>
  );
}

// ─── Steps Tracker ────────────────────────────────────────────────────────────
function StepsTracker({ steps, onAdd, onSet }) {
  const [input, setInput] = useState("");
  const pct = Math.min((steps / STEP_GOAL) * 100, 100);
  const remaining = Math.max(STEP_GOAL - steps, 0);
  const segments = 20;

  const handleAdd = () => {
    const n = parseInt(input); if (!n || n <= 0) return;
    onAdd(n); setInput("");
  };

  return (
    <Card glow>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 15, color: "#e2e8f0" }}>👣 Steps</div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Daily Goal: {STEP_GOAL.toLocaleString()}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 26, fontWeight: 700, color: "#4ade80" }}>{steps.toLocaleString()}</div>
          <div style={{ fontSize: 10, color: "#64748b" }}>{remaining.toLocaleString()} to go</div>
        </div>
      </div>

      {/* Segmented ring-style bar */}
      <div style={{ display: "flex", gap: 3, marginBottom: 14 }}>
        {Array.from({ length: segments }).map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 8, borderRadius: 99,
            background: i < Math.floor(pct / (100 / segments)) ? "#4ade80" : "rgba(255,255,255,0.08)",
            boxShadow: i < Math.floor(pct / (100 / segments)) ? "0 0 6px #4ade8066" : "none",
            transition: "background 0.4s",
          }} />
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <Input value={input} onChange={e => setInput(e.target.value)} placeholder="Add steps..." type="number"
          onKeyDown={e => e.key === "Enter" && handleAdd()} />
        <Btn onClick={handleAdd} style={{ flexShrink: 0, padding: "9px 14px" }}>+ Add</Btn>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {[500, 1000, 2000, 5000].map(n => (
          <button key={n} onClick={() => onAdd(n)} style={{
            background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)",
            borderRadius: 8, padding: "4px 10px", fontSize: 11, color: "#4ade80", cursor: "pointer",
          }}>+{n.toLocaleString()}</button>
        ))}
        <button onClick={() => onSet(0)} style={{
          background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.15)",
          borderRadius: 8, padding: "4px 10px", fontSize: 11, color: "#fb7185", cursor: "pointer",
        }}>Reset</button>
      </div>

      <div style={{ marginTop: 12, padding: "8px 12px", background: "rgba(74,222,128,0.06)", borderRadius: 10, fontSize: 11, color: "#4ade80" }}>
        🎮 {Math.floor(steps / 100) * XP_PER_STEP_100} XP earned from steps today
      </div>
    </Card>
  );
}

// ─── Hydration Tracker ────────────────────────────────────────────────────────
function HydrationTracker({ glasses, onAdd, onRemove }) {
  const pct = Math.min((glasses / WATER_GOAL) * 100, 100);
  return (
    <Card glow>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 15, color: "#e2e8f0" }}>💧 Hydration</div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Daily Goal: {WATER_GOAL} glasses</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 26, fontWeight: 700, color: "#38bdf8" }}>{glasses}<span style={{ fontSize: 14, fontWeight: 400 }}>/{WATER_GOAL}</span></div>
          <div style={{ fontSize: 10, color: "#64748b" }}>{glasses * XP_PER_GLASS} XP earned</div>
        </div>
      </div>

      {/* Glass icons */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, justifyContent: "center" }}>
        {Array.from({ length: WATER_GOAL }).map((_, i) => (
          <div key={i} onClick={() => i < glasses ? onRemove() : onAdd()} style={{
            width: 32, height: 40, borderRadius: "4px 4px 8px 8px",
            background: i < glasses
              ? "linear-gradient(180deg, #38bdf8, #0ea5e9)"
              : "rgba(255,255,255,0.06)",
            border: i < glasses ? "1px solid rgba(56,189,248,0.4)" : "1px solid rgba(255,255,255,0.1)",
            cursor: "pointer",
            transition: "all 0.2s",
            boxShadow: i < glasses ? "0 0 8px #38bdf844" : "none",
            display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 4,
            fontSize: 10,
          }}>
            {i < glasses ? "💧" : ""}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <Btn onClick={onAdd} style={{ flex: 1, background: "linear-gradient(90deg,#0ea5e9,#38bdf8)", color: "white" }}>
          + Add Glass
        </Btn>
        {glasses > 0 && (
          <Btn onClick={onRemove} variant="ghost" style={{ flexShrink: 0 }}>Undo</Btn>
        )}
      </div>

      {glasses >= WATER_GOAL && (
        <div style={{ marginTop: 10, textAlign: "center", fontSize: 12, color: "#38bdf8" }}>
          🏆 Daily goal reached! +{WATER_GOAL * XP_PER_GLASS} XP bonus!
        </div>
      )}
    </Card>
  );
}

// ─── Workout Logger ───────────────────────────────────────────────────────────
function WorkoutLogger({ workoutLog, onSave }) {
  const [phase, setPhase] = useState("list"); // list | pick | build | done
  const [chosenExercise, setChosenExercise] = useState(null);
  const [customName, setCustomName] = useState("");
  const [sets, setSets] = useState([]);
  const [newSet, setNewSet] = useState({ reps: "", weight: "", duration: "", distance: "" });
  const [workoutName, setWorkoutName] = useState("");
  const [expandedLog, setExpandedLog] = useState(null);

  const startWorkout = (ex) => {
    setChosenExercise(ex);
    setSets([]);
    setNewSet({ reps: "", weight: "", duration: "", distance: "" });
    setWorkoutName(ex.name === "Custom" ? "" : ex.name);
    setCustomName("");
    setPhase("build");
  };

  const addSet = () => {
    const s = { ...newSet, type: chosenExercise.type, id: Date.now() };
    const valid = (s.type === "reps" && s.reps) || (s.type === "duration" && s.duration) || (s.type === "distance" && s.distance);
    if (!valid) return;
    setSets(prev => [...prev, s]);
    setNewSet({ reps: "", weight: "", duration: "", distance: "" });
  };

  const removeSet = (id) => setSets(prev => prev.filter(s => s.id !== id));

  const finishWorkout = () => {
    if (!sets.length) return;
    const xp = Math.round(xpForWorkout(sets));
    const entry = {
      id: Date.now(),
      name: chosenExercise.name === "Custom" ? (customName || "Custom Workout") : chosenExercise.name,
      icon: chosenExercise.icon,
      sets,
      xp,
      date: new Date().toLocaleString(),
      muscle: chosenExercise.muscle,
    };
    onSave(entry);
    setPhase("done");
    setTimeout(() => setPhase("list"), 2500);
  };

  const totalVolume = sets.reduce((a, s) => a + (parseInt(s.reps || 0) * parseInt(s.weight || 0)), 0);

  if (phase === "done") return (
    <div style={{ textAlign: "center", padding: 40 }}>
      <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 18, color: "#a78bfa", marginBottom: 6 }}>Workout Logged!</div>
      <div style={{ fontSize: 13, color: "#64748b" }}>XP awarded to your character</div>
    </div>
  );

  if (phase === "list") return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <SectionLabel>Workout Logger</SectionLabel>
        <Btn onClick={() => setPhase("pick")} style={{ fontSize: 12, padding: "6px 14px" }}>+ New Workout</Btn>
      </div>

      {workoutLog.length === 0 ? (
        <Card style={{ textAlign: "center", padding: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>💪</div>
          <div style={{ fontSize: 13, color: "#64748b" }}>No workouts logged yet. Start your first session!</div>
        </Card>
      ) : (
        workoutLog.slice().reverse().map(entry => (
          <Card key={entry.id} style={{ cursor: "pointer" }} onClick={() => setExpandedLog(expandedLog === entry.id ? null : entry.id)}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 26 }}>{entry.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{entry.name}</div>
                <div style={{ fontSize: 11, color: "#64748b" }}>{entry.date} • {entry.sets.length} sets • {entry.muscle}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, color: "#a78bfa", fontWeight: 600 }}>+{entry.xp} XP</div>
                <div style={{ fontSize: 10, color: "#475569" }}>{expandedLog === entry.id ? "▲" : "▼"}</div>
              </div>
            </div>

            {expandedLog === entry.id && (
              <div style={{ marginTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 10 }}>
                {entry.sets.map((s, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#94a3b8", padding: "3px 0" }}>
                    <span>Set {i + 1}</span>
                    {s.type === "reps" && <span>{s.reps} reps {s.weight ? `@ ${s.weight}kg` : ""}</span>}
                    {s.type === "duration" && <span>{s.duration} sec</span>}
                    {s.type === "distance" && <span>{s.distance} km</span>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  );

  if (phase === "pick") return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => setPhase("list")} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer" }}>←</button>
        <SectionLabel>Choose Exercise</SectionLabel>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
        {EXERCISE_TEMPLATES.map(ex => (
          <div key={ex.name} onClick={() => startWorkout(ex)} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 14, padding: "14px 12px", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 10, transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(124,58,237,0.1)"; e.currentTarget.style.borderColor = "rgba(124,58,237,0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; }}
          >
            <span style={{ fontSize: 22 }}>{ex.icon}</span>
            <div>
              <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>{ex.name}</div>
              <div style={{ fontSize: 10, color: "#64748b" }}>{ex.muscle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (phase === "build") return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => setPhase("pick")} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer" }}>←</button>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 22 }}>{chosenExercise.icon}</span>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: "#e2e8f0" }}>
            {chosenExercise.name === "Custom" ? (customName || "Custom Exercise") : chosenExercise.name}
          </span>
        </div>
      </div>

      {chosenExercise.name === "Custom" && (
        <Input value={customName} onChange={e => setCustomName(e.target.value)} placeholder="Exercise name..." />
      )}

      {/* Set input */}
      <Card glow>
        <div style={{ fontSize: 12, color: "#a78bfa", marginBottom: 10, fontWeight: 600 }}>Add Set</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {chosenExercise.type === "reps" && (
            <>
              <div style={{ flex: 1, minWidth: 80 }}>
                <div style={{ fontSize: 10, color: "#64748b", marginBottom: 4 }}>REPS</div>
                <Input value={newSet.reps} onChange={e => setNewSet(p => ({ ...p, reps: e.target.value }))} placeholder="12" type="number" />
              </div>
              <div style={{ flex: 1, minWidth: 80 }}>
                <div style={{ fontSize: 10, color: "#64748b", marginBottom: 4 }}>WEIGHT (kg)</div>
                <Input value={newSet.weight} onChange={e => setNewSet(p => ({ ...p, weight: e.target.value }))} placeholder="0" type="number" />
              </div>
            </>
          )}
          {chosenExercise.type === "duration" && (
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: "#64748b", marginBottom: 4 }}>DURATION (sec)</div>
              <Input value={newSet.duration} onChange={e => setNewSet(p => ({ ...p, duration: e.target.value }))} placeholder="60" type="number" />
            </div>
          )}
          {chosenExercise.type === "distance" && (
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: "#64748b", marginBottom: 4 }}>DISTANCE (km)</div>
              <Input value={newSet.distance} onChange={e => setNewSet(p => ({ ...p, distance: e.target.value }))} placeholder="5" type="number" />
            </div>
          )}
        </div>
        <Btn onClick={addSet} style={{ marginTop: 10, width: "100%" }}>+ Log Set</Btn>
      </Card>

      {/* Logged sets */}
      {sets.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontSize: 11, color: "#64748b" }}>Logged Sets ({sets.length})</div>
          {sets.map((s, i) => (
            <div key={s.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.15)",
              borderRadius: 10, padding: "8px 12px",
            }}>
              <span style={{ fontSize: 12, color: "#e2e8f0" }}>Set {i + 1}</span>
              <span style={{ fontSize: 12, color: "#a78bfa" }}>
                {s.type === "reps" && `${s.reps} reps ${s.weight ? `@ ${s.weight}kg` : ""}`}
                {s.type === "duration" && `${s.duration}s`}
                {s.type === "distance" && `${s.distance}km`}
              </span>
              <button onClick={() => removeSet(s.id)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 14 }}>✕</button>
            </div>
          ))}
          {totalVolume > 0 && (
            <div style={{ fontSize: 11, color: "#64748b", textAlign: "right" }}>
              Total volume: {totalVolume.toLocaleString()} kg
            </div>
          )}
        </div>
      )}

      {sets.length > 0 && (
        <div style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 12, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>Estimated XP reward</div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, color: "#a78bfa" }}>+{Math.round(xpForWorkout(sets))} XP</div>
          </div>
          <Btn onClick={finishWorkout} style={{ fontSize: 13 }}>Complete ✓</Btn>
        </div>
      )}
    </div>
  );

  return null;
}

// ─── Dashboard Tab ────────────────────────────────────────────────────────────
function DashboardTab({ steps, glasses, workoutLog, xpData }) {
  const workoutXP = workoutLog.reduce((a, w) => a + w.xp, 0);
  const stepsXP = Math.floor(steps / 100) * XP_PER_STEP_100;
  const waterXP = glasses * XP_PER_GLASS;
  const totalXP = 487320 + workoutXP + stepsXP + waterXP;
  const lvl = calcLevel(totalXP);

  return (
    <>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg,rgba(124,58,237,0.2) 0%,rgba(59,130,246,0.1) 100%)",
        border: "1px solid rgba(124,58,237,0.3)", borderRadius: 24, padding: 20, position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -20, right: -20, fontSize: 80, opacity: 0.07 }}>🛡️</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, border: "2px solid rgba(167,139,250,0.5)", flexShrink: 0 }}>🛡️</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 16, fontWeight: 700 }}>IronSage</span>
              <span style={{ fontSize: 11, color: "#a78bfa" }}>Knight</span>
            </div>
            <XPBar current={lvl.current} max={lvl.max} level={lvl.level} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: "rgba(0,0,0,0.3)", borderRadius: 12, padding: "8px 12px" }}>
            <div style={{ fontSize: 10, color: "#64748b", marginBottom: 2 }}>TOTAL XP TODAY</div>
            <div style={{ fontSize: 14, color: "#a78bfa", fontWeight: 700 }}>{(stepsXP + waterXP + workoutXP).toLocaleString()} XP</div>
          </div>
          <div style={{ flex: 1, background: "rgba(0,0,0,0.3)", borderRadius: 12, padding: "8px 12px" }}>
            <div style={{ fontSize: 10, color: "#64748b", marginBottom: 2 }}>WORKOUTS</div>
            <div style={{ fontSize: 14, color: "#4ade80", fontWeight: 700 }}>{workoutLog.length} logged</div>
          </div>
        </div>
      </div>

      {/* Live stat cards */}
      <div>
        <SectionLabel>Today at a Glance</SectionLabel>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { label: "Steps", value: steps.toLocaleString(), icon: "👣", color: "#4ade80" },
            { label: "Hydration", value: `${glasses}/${WATER_GOAL}`, icon: "💧", color: "#38bdf8" },
            { label: "Step XP", value: `+${stepsXP}`, icon: "⚡", color: "#a78bfa" },
            { label: "Water XP", value: `+${waterXP}`, icon: "🌊", color: "#38bdf8" },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
              <span style={{ fontSize: 18 }}>{s.icon}</span>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 14, fontWeight: 700, color: s.color }}>{s.value}</span>
              <span style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center" }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick steps ring */}
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ position: "relative", width: 90, height: 90, flexShrink: 0 }}>
          <svg width="90" height="90" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="45" cy="45" r="38" fill="none" stroke="#4ade80" strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 38}`}
              strokeDashoffset={`${2 * Math.PI * 38 * (1 - Math.min(steps / STEP_GOAL, 1))}`}
              strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.6s ease" }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: "'Cinzel', serif", fontSize: 13, fontWeight: 700, color: "#4ade80" }}>{Math.round((steps / STEP_GOAL) * 100)}%</span>
            <span style={{ fontSize: 9, color: "#64748b" }}>steps</span>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: "#e2e8f0", marginBottom: 4 }}>Step Progress</div>
          <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>
            {steps.toLocaleString()} of {STEP_GOAL.toLocaleString()} steps today.<br />
            {steps >= STEP_GOAL ? "🏆 Goal reached! Bonus XP awarded!" : `${(STEP_GOAL - steps).toLocaleString()} more to complete your quest.`}
          </div>
        </div>
      </div>

      {/* AI coach */}
      <div style={{ background: "linear-gradient(135deg,rgba(16,185,129,0.08),rgba(6,182,212,0.06))", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 18, padding: 16, display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span style={{ fontSize: 28, flexShrink: 0 }}>🧙</span>
        <div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: "#6ee7b7", marginBottom: 4 }}>Sage AI Coach</div>
          <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
            {steps >= STEP_GOAL
              ? `Amazing! You've hit your step goal and earned ${stepsXP} XP! Keep pushing — log a workout to earn even more rewards. 🏆`
              : glasses >= WATER_GOAL
              ? `Great hydration today! ${(STEP_GOAL - steps).toLocaleString()} more steps and you'll complete the Iron Steps quest. 💧`
              : `You're at ${Math.round((steps / STEP_GOAL) * 100)}% of your step goal. Drink more water and keep moving — every step earns XP! 💪`
            }
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Tracking Tab ─────────────────────────────────────────────────────────────
function TrackingTab({ steps, glasses, workoutLog, onAddSteps, onSetSteps, onAddGlass, onRemoveGlass, onSaveWorkout }) {
  const [section, setSection] = useState("steps");
  const tabs = [
    { id: "steps", label: "Steps", icon: "👣" },
    { id: "hydration", label: "Water", icon: "💧" },
    { id: "workout", label: "Workout", icon: "💪" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Sub-tabs */}
      <div style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.03)", borderRadius: 14, padding: 4 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setSection(t.id)} style={{
            flex: 1, background: section === t.id ? "rgba(124,58,237,0.25)" : "none",
            border: section === t.id ? "1px solid rgba(124,58,237,0.4)" : "1px solid transparent",
            borderRadius: 10, padding: "8px 4px", color: section === t.id ? "#a78bfa" : "#64748b",
            fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {section === "steps" && <StepsTracker steps={steps} onAdd={onAddSteps} onSet={onSetSteps} />}
      {section === "hydration" && <HydrationTracker glasses={glasses} onAdd={onAddGlass} onRemove={onRemoveGlass} />}
      {section === "workout" && <WorkoutLogger workoutLog={workoutLog} onSave={onSaveWorkout} />}
    </div>
  );
}

// ─── Minor tabs ───────────────────────────────────────────────────────────────
function WorldTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <SectionLabel>Explore the Realm</SectionLabel>
      {REGIONS.map((r, i) => (
        <div key={i} style={{
          background: r.unlocked ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.02)",
          border: `1px solid ${r.unlocked ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.05)"}`,
          borderRadius: 16, padding: 16, display: "flex", alignItems: "center", gap: 14,
          filter: r.unlocked ? "none" : "grayscale(0.8) opacity(0.5)", transition: "all 0.2s",
        }}>
          <span style={{ fontSize: 32 }}>{r.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: r.unlocked ? "#e2e8f0" : "#475569" }}>{r.name}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>{r.description}</div>
            {r.unlocked && (
              <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${r.progress}%`, height: "100%", background: "linear-gradient(90deg,#7c3aed,#a78bfa)", borderRadius: 99 }} />
              </div>
            )}
          </div>
          {r.unlocked ? <div style={{ fontSize: 11, color: "#a78bfa" }}>{r.progress}%</div> : <span style={{ fontSize: 18 }}>🔒</span>}
        </div>
      ))}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 18, padding: 16 }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: "#e2e8f0", marginBottom: 10 }}>🎒 Inventory</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
          {INVENTORY.map(item => {
            const rc = RARITY_COLORS[item.rarity];
            return (
              <div key={item.name} style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${rc}44`, borderRadius: 14, padding: 12, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${rc},transparent)` }} />
                <span style={{ fontSize: 26 }}>{item.icon}</span>
                <span style={{ fontSize: 10, fontWeight: 600, color: "#e2e8f0", textAlign: "center" }}>{item.name}</span>
                <span style={{ fontSize: 9, color: rc, textTransform: "uppercase", letterSpacing: "0.06em" }}>{item.rarity}</span>
                <span style={{ fontSize: 9, color: "#64748b" }}>{item.bonus}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function GuildTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: "linear-gradient(135deg,rgba(124,58,237,0.15),rgba(59,130,246,0.1))", border: "1px solid rgba(124,58,237,0.25)", borderRadius: 20, padding: 20, textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>⚔️</div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, fontWeight: 700, color: "#e2e8f0" }}>Crimson Vanguard</div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 12 }}>Elite fitness warriors of the realm</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
          {[["Members", "48"], ["Rank", "#12"], ["Power", "1.2M"]].map(([k, v]) => (
            <div key={k}><div style={{ fontFamily: "'Cinzel', serif", fontSize: 16, color: "#a78bfa" }}>{v}</div><div style={{ fontSize: 10, color: "#64748b" }}>{k}</div></div>
          ))}
        </div>
      </div>
      <SectionLabel>Leaderboard</SectionLabel>
      {LEADERBOARD.map(p => (
        <div key={p.rank} style={{ background: p.isUser ? "rgba(124,58,237,0.12)" : "rgba(255,255,255,0.03)", border: `1px solid ${p.isUser ? "rgba(124,58,237,0.35)" : "rgba(255,255,255,0.06)"}`, borderRadius: 14, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: 14, fontWeight: 700, color: p.rank === 1 ? "#fbbf24" : p.rank === 2 ? "#94a3b8" : p.rank === 3 ? "#b45309" : "#475569", minWidth: 24, textAlign: "center" }}>#{p.rank}</span>
          <span style={{ fontSize: 22 }}>{p.avatar}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: p.isUser ? "#a78bfa" : "#e2e8f0", fontWeight: 600 }}>{p.name}</div>
            <div style={{ fontSize: 11, color: "#64748b" }}>Level {p.level}</div>
          </div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>{p.xp} XP</div>
        </div>
      ))}
    </div>
  );
}

// ─── Battle Pass Tab ──────────────────────────────────────────────────────────
function BattlePassTab({ totalSeasonXP, onPurchase, hasPurchased }) {
  const s = CURRENT_SEASON;
  const seasonProgress = Math.min((s.totalDays - s.daysLeft) / s.totalDays, 1);
  const TIER_XP_TOTAL = BATTLE_PASS_TIERS[BATTLE_PASS_TIERS.length - 1].xpNeeded + 3000;
  const userTier = BATTLE_PASS_TIERS.filter(t => totalSeasonXP >= t.xpNeeded).length;
  const xpPct = Math.min((totalSeasonXP / TIER_XP_TOTAL) * 100, 100);

  const rarityColor = { Common: "#9ca3af", Uncommon: "#4ade80", Rare: "#3b82f6", Epic: "#a855f7", Legendary: "#f59e0b" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Boss hero banner */}
      <div style={{
        position: "relative", borderRadius: 24, overflow: "hidden",
        background: `linear-gradient(135deg, ${s.themeColor1}22, ${s.themeColor2}18, ${s.themeColor3}10)`,
        border: `1px solid ${s.themeColor1}44`,
        padding: 20,
      }}>
        {/* animated glow */}
        <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, background: `radial-gradient(circle, ${s.themeColor1}33, transparent 70%)`, borderRadius: "50%", animation: "pulse 3s ease-in-out infinite" }} />

        <div style={{ display: "flex", alignItems: "flex-start", gap: 14, position: "relative" }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, flexShrink: 0,
            background: `linear-gradient(135deg, ${s.themeColor1}, ${s.themeColor2})`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32,
            boxShadow: `0 0 24px ${s.themeColor1}66`,
            animation: "float 3s ease-in-out infinite",
          }}>{s.bossIcon}</div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
              <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 99, background: `${s.themeColor1}33`, color: s.themeColor2, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>Season {s.number}</span>
              <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 99, background: "rgba(251,191,36,0.15)", color: "#fbbf24", textTransform: "uppercase", letterSpacing: "0.1em" }}>🔥 Active</span>
            </div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 16, fontWeight: 800, color: "#f1f5f9", lineHeight: 1.2 }}>{s.name}</div>
            <div style={{ fontSize: 11, color: s.themeColor2, marginTop: 2 }}>Boss: {s.boss}</div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6, marginTop: 12, marginBottom: 14 }}>{s.lore}</div>

        {/* Season time bar */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b", marginBottom: 5 }}>
            <span>Season ends {s.endDate}</span>
            <span style={{ color: s.themeColor2 }}>{s.daysLeft} days left</span>
          </div>
          <div style={{ height: 5, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${seasonProgress * 100}%`, height: "100%", background: `linear-gradient(90deg, ${s.themeColor1}, ${s.themeColor2})`, borderRadius: 99 }} />
          </div>
        </div>
      </div>

      {/* Purchase / Owned */}
      {!hasPurchased ? (
        <div style={{
          background: `linear-gradient(135deg, ${s.themeColor1}18, ${s.themeColor2}10)`,
          border: `1px solid ${s.themeColor1}44`, borderRadius: 20, padding: 18,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 16, color: "#f1f5f9" }}>🔥 Season Pass</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>Unlock all paid-track rewards</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 22, fontWeight: 800, color: s.themeColor2 }}>$4.99</div>
              <div style={{ fontSize: 10, color: "#64748b" }}>one-time / season</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
            {["10 exclusive paid-track rewards", "Ignaroth Drake Mount (Legendary)", "Ashborn Sage AI Companion", "Seasonal story chapter + lore", "Boss battle bonus XP multiplier"].map(f => (
              <div key={f} style={{ fontSize: 12, color: "#94a3b8", display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ color: s.themeColor2, fontSize: 14 }}>✦</span>{f}
              </div>
            ))}
          </div>
          <button onClick={onPurchase} style={{
            width: "100%", padding: "13px", border: "none", borderRadius: 14, cursor: "pointer",
            background: `linear-gradient(90deg, ${s.themeColor1}, ${s.themeColor2})`,
            fontFamily: "'Cinzel', serif", fontWeight: 800, fontSize: 14, color: "white",
            boxShadow: `0 6px 24px ${s.themeColor1}55`, letterSpacing: "0.05em",
          }}>⚔️ Unlock Season Pass — $4.99</button>
          <div style={{ textAlign: "center", fontSize: 10, color: "#475569", marginTop: 8 }}>One-time purchase. No subscription. No auto-renewal.</div>
        </div>
      ) : (
        <div style={{
          background: "rgba(74,222,128,0.07)", border: "1px solid rgba(74,222,128,0.25)",
          borderRadius: 18, padding: 14, display: "flex", gap: 12, alignItems: "center",
        }}>
          <span style={{ fontSize: 28 }}>✅</span>
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: "#4ade80" }}>Season Pass Activated!</div>
            <div style={{ fontSize: 11, color: "#64748b" }}>All paid-track rewards unlocked. Ends {s.endDate}.</div>
          </div>
        </div>
      )}

      {/* XP progress toward tiers */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <SectionLabel>Your Season XP</SectionLabel>
          <span style={{ fontSize: 11, color: "#a78bfa" }}>Tier {Math.min(userTier, BATTLE_PASS_TIERS.length)} / {BATTLE_PASS_TIERS.length}</span>
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b", marginBottom: 6 }}>
            <span>Season XP</span>
            <span style={{ color: "#a78bfa" }}>{totalSeasonXP.toLocaleString()} XP</span>
          </div>
          <div style={{ height: 8, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${xpPct}%`, height: "100%", background: "linear-gradient(90deg,#7c3aed,#a78bfa)", borderRadius: 99, transition: "width 0.8s ease" }} />
          </div>
          <div style={{ fontSize: 10, color: "#475569", marginTop: 6 }}>Every workout, step & hydration goal earns season XP</div>
        </div>
      </div>

      {/* Reward track */}
      <SectionLabel>Reward Track</SectionLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {BATTLE_PASS_TIERS.map((t, i) => {
          const unlocked = totalSeasonXP >= t.xpNeeded;
          const isNext = !unlocked && (i === 0 || totalSeasonXP >= BATTLE_PASS_TIERS[i - 1].xpNeeded);
          return (
            <div key={t.tier} style={{
              background: unlocked ? "rgba(124,58,237,0.07)" : "rgba(255,255,255,0.02)",
              border: `1px solid ${unlocked ? "rgba(124,58,237,0.25)" : isNext ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)"}`,
              borderRadius: 16, padding: "12px 14px",
              opacity: !unlocked && !isNext ? 0.55 : 1,
              transition: "all 0.2s",
            }}>
              {/* Tier header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%",
                    background: unlocked ? "linear-gradient(135deg,#7c3aed,#a78bfa)" : "rgba(255,255,255,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 700, color: unlocked ? "white" : "#475569",
                  }}>{unlocked ? "✓" : t.tier}</div>
                  <span style={{ fontSize: 11, color: "#64748b" }}>
                    {unlocked ? "Unlocked" : `${t.xpNeeded.toLocaleString()} XP`}
                    {isNext && <span style={{ color: s.themeColor2, marginLeft: 6 }}>← Next</span>}
                  </span>
                </div>
                {t.tier === 10 && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 99, background: "rgba(251,191,36,0.15)", color: "#fbbf24" }}>GRAND PRIZE</span>}
              </div>

              {/* Free + Paid rewards side by side */}
              <div style={{ display: "flex", gap: 8 }}>
                {/* Free track */}
                <div style={{ flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 10, display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontSize: 22 }}>{t.free.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>Free</div>
                    <div style={{ fontSize: 12, color: unlocked ? "#e2e8f0" : "#64748b", fontWeight: 500 }}>{t.free.name}</div>
                    <div style={{ fontSize: 9, color: rarityColor[t.free.rarity] }}>{t.free.rarity}</div>
                  </div>
                </div>

                {/* Paid track */}
                <div style={{
                  flex: 1,
                  background: hasPurchased && unlocked ? `linear-gradient(135deg, ${s.themeColor1}18, ${s.themeColor2}10)` : "rgba(255,255,255,0.02)",
                  border: `1px solid ${hasPurchased && unlocked ? s.themeColor1 + "44" : "rgba(255,255,255,0.06)"}`,
                  borderRadius: 12, padding: 10, display: "flex", gap: 8, alignItems: "center",
                  position: "relative", overflow: "hidden",
                }}>
                  {!hasPurchased && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)" }}>
                      <span style={{ fontSize: 14, color: "#475569" }}>🔒</span>
                    </div>
                  )}
                  <span style={{ fontSize: 22, filter: hasPurchased ? "none" : "grayscale(1) opacity(0.4)" }}>{t.paid.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: s.themeColor2, textTransform: "uppercase", letterSpacing: "0.06em" }}>Pass</div>
                    <div style={{ fontSize: 12, color: hasPurchased && unlocked ? "#e2e8f0" : "#475569", fontWeight: 500 }}>{t.paid.name}</div>
                    <div style={{ fontSize: 9, color: rarityColor[t.paid.rarity] }}>{t.paid.rarity}</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Next season teaser */}
      <div style={{ background: "rgba(56,189,248,0.05)", border: "1px solid rgba(56,189,248,0.12)", borderRadius: 18, padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 32 }}>{NEXT_SEASON_HINT.icon}</span>
        <div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: "#94a3b8" }}>{NEXT_SEASON_HINT.name}</div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 2, fontStyle: "italic" }}>{NEXT_SEASON_HINT.hint}</div>
          <div style={{ fontSize: 10, color: "#38bdf8", marginTop: 4 }}>Coming in ~{s.daysLeft} days • $4.99</div>
        </div>
      </div>

    </div>
  );
}

function ProfileTab({ steps, glasses, workoutLog }) {
  const workoutXP = workoutLog.reduce((a, w) => a + w.xp, 0);
  const stepsXP = Math.floor(steps / 100) * XP_PER_STEP_100;
  const waterXP = glasses * XP_PER_GLASS;
  const totalXP = 487320 + workoutXP + stepsXP + waterXP;
  const lvl = calcLevel(totalXP);

  const attrs = [
    { name: "Strength", val: Math.min(72 + Math.floor(workoutXP / 200), 100), icon: "⚔️", color: "#f87171" },
    { name: "Endurance", val: Math.min(58 + Math.floor(stepsXP / 100), 100), icon: "🏃", color: "#fb923c" },
    { name: "Vitality", val: Math.min(81 + glasses * 2, 100), icon: "❤️", color: "#f472b6" },
    { name: "Agility", val: 64, icon: "🌀", color: "#4ade80" },
    { name: "Wisdom", val: 45, icon: "📚", color: "#818cf8" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 20, display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <div style={{ width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, border: "3px solid rgba(167,139,250,0.5)" }}>🛡️</div>
          <div style={{ position: "absolute", bottom: -2, right: -2, background: "#7c3aed", borderRadius: 99, padding: "1px 6px", fontSize: 9, fontWeight: 700, color: "white" }}>{lvl.level}</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>IronSage</div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>Knight of the Realm</div>
          <div style={{ marginTop: 8 }}><XPBar current={lvl.current} max={lvl.max} level={lvl.level} /></div>
        </div>
      </div>

      <SectionLabel>Live Attributes</SectionLabel>
      <Card>
        {attrs.map(a => (
          <div key={a.name} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 16, width: 20 }}>{a.icon}</span>
            <span style={{ fontSize: 12, color: "#94a3b8", width: 80 }}>{a.name}</span>
            <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{ width: `${a.val}%`, height: "100%", background: a.color, borderRadius: 99, transition: "width 0.6s ease" }} />
            </div>
            <span style={{ fontSize: 11, color: a.color, width: 28, textAlign: "right" }}>{a.val}</span>
          </div>
        ))}
      </Card>

      <SectionLabel>Tracking Summary</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
        {[
          { label: "Steps XP", value: stepsXP, icon: "👣", color: "#4ade80" },
          { label: "Water XP", value: waterXP, icon: "💧", color: "#38bdf8" },
          { label: "Workout XP", value: workoutXP, icon: "💪", color: "#a78bfa" },
        ].map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 15, color: s.color }}>+{s.value}</div>
            <div style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "linear-gradient(135deg,rgba(220,38,38,0.12),rgba(249,115,22,0.08))", border: "1px solid rgba(220,38,38,0.3)", borderRadius: 16, padding: 16, display: "flex", gap: 14, alignItems: "center" }}>
        <span style={{ fontSize: 36 }}>🐉</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Cinzel', serif", color: "#f97316", fontSize: 14, marginBottom: 2 }}>Season Pass — $4.99</div>
          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8 }}>Wrath of the Ember Drake • One-time, no subscription</div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Head to the 🔥 Season tab to unlock rewards</div>
        </div>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function FitQuestApp() {
  const [activeTab, setActiveTab] = useState("Dashboard");

  // Tracking state — persisted
  const [steps, setSteps] = useState(() => {
    const saved = loadState("fq_steps", { date: todayKey(), value: 0 });
    return saved.date === todayKey() ? saved.value : 0;
  });
  const [glasses, setGlasses] = useState(() => {
    const saved = loadState("fq_glasses", { date: todayKey(), value: 0 });
    return saved.date === todayKey() ? saved.value : 0;
  });
  const [workoutLog, setWorkoutLog] = useState(() => loadState("fq_workouts", []));
  const [notif, setNotif] = useState(null);
  const [coins] = useState(1240);
  const [gems] = useState(48);
  const [hasPurchased, setHasPurchased] = useState(() => loadState("fq_pass_s1", false));

  useEffect(() => { saveState("fq_steps", { date: todayKey(), value: steps }); }, [steps]);
  useEffect(() => { saveState("fq_glasses", { date: todayKey(), value: glasses }); }, [glasses]);
  useEffect(() => { saveState("fq_workouts", workoutLog); }, [workoutLog]);

  const showNotif = (msg) => { setNotif(msg); setTimeout(() => setNotif(null), 2800); };

  const addSteps = (n) => {
    const earned = Math.floor(n / 100) * XP_PER_STEP_100;
    setSteps(p => p + n);
    if (earned > 0) showNotif(`+${n.toLocaleString()} steps → +${earned} XP! 👣`);
  };

  const addGlass = () => {
    if (glasses >= WATER_GOAL) { showNotif("Daily water goal already reached! 💧"); return; }
    setGlasses(p => p + 1);
    showNotif(`+1 glass → +${XP_PER_GLASS} XP! 💧`);
  };

  const removeGlass = () => { if (glasses > 0) setGlasses(p => p - 1); };

  const handlePurchase = () => {
    setHasPurchased(true);
    saveState("fq_pass_s1", true);
    showNotif("🔥 Season Pass unlocked! Welcome to the Ember Drake Season!");
  };

  // Season XP = sum of all tracking XP earned this session
  const seasonXP = Math.floor(steps / 100) * XP_PER_STEP_100 + glasses * XP_PER_GLASS + workoutLog.reduce((a, w) => a + w.xp, 0);

  const saveWorkout = (entry) => {
    setWorkoutLog(p => [...p, entry]);
    showNotif(`${entry.name} logged! +${entry.xp} XP 💪`);
  };

  const navItems = [
    { tab: "Dashboard", icon: "🏠" },
    { tab: "Track", icon: "📊" },
    { tab: "Season", icon: "🔥" },
    { tab: "Guild", icon: "⚔️" },
    { tab: "Profile", icon: "🛡️" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#09080f", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0", position: "relative", overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      {/* BG */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "10%", left: "20%", width: 300, height: 300, background: "radial-gradient(circle,rgba(124,58,237,0.1) 0%,transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: "20%", right: "10%", width: 200, height: 200, background: "radial-gradient(circle,rgba(59,130,246,0.07) 0%,transparent 70%)", borderRadius: "50%" }} />
        <ParticleField />
      </div>

      {/* Notification */}
      {notif && (
        <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: "linear-gradient(90deg,#7c3aed,#a78bfa)", color: "white", padding: "10px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600, zIndex: 9999, boxShadow: "0 8px 32px rgba(124,58,237,0.5)", animation: "fadeInDown 0.3s ease", whiteSpace: "nowrap" }}>
          {notif}
        </div>
      )}

      <div style={{ position: "relative", zIndex: 1, maxWidth: 480, margin: "0 auto", paddingBottom: 80 }}>
        {/* Header */}
        <div style={{ background: "rgba(9,8,15,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 20px", position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 22, fontWeight: 900, background: "linear-gradient(90deg,#a78bfa,#e879f9,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "0.05em" }}>FitQuest</div>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.12em", textTransform: "uppercase" }}>⚔️ RPG Fitness Realm</div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ fontSize: 11, color: "#fbbf24" }}>🪙 {coins.toLocaleString()}</span>
                <span style={{ fontSize: 11, color: "#38bdf8" }}>💎 {gems}</span>
              </div>
              <div style={{ background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.25)", borderRadius: 99, padding: "3px 10px", fontSize: 11, color: "#fbbf24" }}>🔥 7d</div>
            </div>
          </div>
        </div>

        <div style={{ padding: "20px 16px", display: "flex", flexDirection: "column", gap: 16 }}>
          {activeTab === "Dashboard" && <DashboardTab steps={steps} glasses={glasses} workoutLog={workoutLog} />}
          {activeTab === "Track" && (
            <TrackingTab
              steps={steps} glasses={glasses} workoutLog={workoutLog}
              onAddSteps={addSteps} onSetSteps={setSteps}
              onAddGlass={addGlass} onRemoveGlass={removeGlass}
              onSaveWorkout={saveWorkout}
            />
          )}
          {activeTab === "Season" && <BattlePassTab totalSeasonXP={seasonXP} hasPurchased={hasPurchased} onPurchase={handlePurchase} />}
          {activeTab === "Guild" && <GuildTab />}
          {activeTab === "Profile" && <ProfileTab steps={steps} glasses={glasses} workoutLog={workoutLog} />}
        </div>
      </div>

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "rgba(9,8,15,0.93)", backdropFilter: "blur(24px)", borderTop: "1px solid rgba(255,255,255,0.07)", padding: "10px 0 18px", zIndex: 100, display: "flex", justifyContent: "space-around" }}>
        {navItems.map(({ tab, icon }) => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 12px", borderRadius: 12, transition: "all 0.2s", opacity: activeTab === tab ? 1 : 0.45 }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            <span style={{ fontSize: 9, fontFamily: "'Cinzel', serif", letterSpacing: "0.06em", color: activeTab === tab ? "#a78bfa" : "#64748b", textTransform: "uppercase" }}>{tab}</span>
            {activeTab === tab && <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#7c3aed" }} />}
          </button>
        ))}
      </div>

      <style>{`
        @keyframes fadeInDown { from{opacity:0;transform:translate(-50%,-10px)} to{opacity:1;transform:translate(-50%,0)} }
        @keyframes pulse { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:0.7;transform:scale(1.08)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 0; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>
    </div>
  );
}