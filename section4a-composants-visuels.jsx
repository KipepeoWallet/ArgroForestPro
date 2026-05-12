// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4A — COMPOSANTS VISUELS REACT
// ═══════════════════════════════════════════════════════════════════════════
//
// Tous les composants d'affichage réutilisables.
// Importés par la Section 4B (App principale).
//
// DIRECTION ESTHÉTIQUE : "Terre vivante"
// ──────────────────────────────────────
// - Palette : verts profonds (#0d1f0d → #1a2e1a), accents terre (#8d6e4a),
//   accents vie (#4caf50, #66bb6a), alertes (#e67e22, #c0392b)
// - Typographie : Bitter (display, serif organique) + Source Sans 3 (body, lisible)
// - Textures : dégradés subtils, bordures organiques, ombres terreuses
// - Animations : apparitions douces, barres qui poussent comme des racines
//
// ═══════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useMemo } from "react";

// ── Polices ──
const FONT_DISPLAY = "'Bitter', serif";
const FONT_BODY = "'Source Sans 3', sans-serif";

// ── Couleurs ──
const C = {
  bg1: "#0d1f0d", bg2: "#1a2e1a", bg3: "#243324",
  green1: "#1b5e20", green2: "#2e7d32", green3: "#4caf50",
  green4: "#66bb6a", green5: "#a5d6a7", green6: "#c8e6c9", green7: "#e8f5e9",
  earth1: "#3e2c1a", earth2: "#8d6e4a", earth3: "#a0845c", earth4: "#d4b896",
  warn: "#e67e22", danger: "#c0392b", info: "#2196f3", infoLight: "#90caf9",
  myco: "#8e24aa", mycoLight: "#ce93d8",
  water: "#1565c0", waterLight: "#64b5f6",
  textPrimary: "#e8f5e9", textSecondary: "#a5b89a", textMuted: "#6b8a6b",
};


// ═══════════════════════════════════════════
// 1. SCORE DE VIABILITÉ ANIMÉ (cercle + détails)
// ═══════════════════════════════════════════

export function ViabilityScoreRing({ score, grade, details, permaBonus }) {
  const [animScore, setAnimScore] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 1200;
    const animate = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setAnimScore(Math.round(score * ease));
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animScore / 100) * circumference;
  const gradeColor = grade === "OPTIMAL" ? C.green4 : grade === "VIABLE" ? C.warn : C.danger;
  const gradeEmoji = grade === "OPTIMAL" ? "🌿" : grade === "VIABLE" ? "⚠️" : "🚨";

  return (
    <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 16, padding: 20, marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
        {/* Cercle SVG */}
        <div style={{ position: "relative", width: 130, height: 130, flexShrink: 0 }}>
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <circle cx="65" cy="65" r={radius} fill="none" stroke={gradeColor} strokeWidth="10"
              strokeDasharray={circumference} strokeDashoffset={offset}
              strokeLinecap="round" transform="rotate(-90 65 65)"
              style={{ transition: "stroke-dashoffset 0.3s ease" }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 700, color: gradeColor }}>{animScore}</div>
            <div style={{ fontSize: 10, color: C.textSecondary }}>/100</div>
          </div>
        </div>

        {/* Grade + détails */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 700, color: gradeColor, marginBottom: 8 }}>
            {gradeEmoji} {grade}
          </div>
          {details && details.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, fontSize: 11 }}>
              <div style={{ width: 80, color: C.textSecondary, fontWeight: 600, flexShrink: 0 }}>{d.label}</div>
              <div style={{ flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: 6, height: 14, overflow: "hidden", position: "relative" }}>
                <div style={{
                  position: "absolute", left: 0, top: 0, height: "100%",
                  width: `${(d.score / d.max) * 100}%`,
                  background: d.score / d.max >= 0.7 ? C.green3 : d.score / d.max >= 0.4 ? C.warn : C.danger,
                  borderRadius: 6, transition: "width 0.8s ease"
                }} />
                <span style={{ position: "relative", fontSize: 9, fontWeight: 700, color: "#fff", paddingLeft: 4, lineHeight: "14px" }}>
                  {d.score}/{d.max}
                </span>
              </div>
            </div>
          ))}
          {permaBonus > 0 && (
            <div style={{ marginTop: 6, fontSize: 11, color: C.green5, background: "rgba(76,175,80,0.1)", borderRadius: 8, padding: "4px 10px", display: "inline-block" }}>
              🌿 +{permaBonus} pts bonus permaculture
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
// 2. BADGE DE COMPATIBILITÉ
// ═══════════════════════════════════════════

export function CompatBadge({ status }) {
  const colors = { bon: C.green2, ajustable: C.warn, difficile: C.danger };
  const labels = { bon: "✓ Bon", ajustable: "⚠ Ajustable", difficile: "✗ Difficile" };
  return (
    <span style={{
      display: "inline-block", padding: "3px 12px", borderRadius: 20,
      fontSize: 11, fontWeight: 700, color: "#fff",
      background: colors[status] || C.textMuted
    }}>
      {labels[status] || status}
    </span>
  );
}


// ═══════════════════════════════════════════
// 3. GRAPHIQUE CLIMAT MENSUEL (barres pluie + ligne temp)
// ═══════════════════════════════════════════

export function ClimateChart({ climateData, sowWindow, monthNames }) {
  if (!climateData) return null;
  const maxRain = Math.max(...climateData.rain, 1);
  const maxTemp = Math.max(...climateData.temp.map(Math.abs), 1);
  const chartH = 140;
  const barW = 22;
  const gap = 4;
  const totalW = 12 * (barW + gap);

  // Déterminer les mois de semis
  const sowMonths = new Set();
  if (sowWindow) {
    const [s, e] = sowWindow;
    if (s <= e) { for (let i = s; i <= e; i++) sowMonths.add(i); }
    else { for (let i = s; i < 12; i++) sowMonths.add(i); for (let i = 0; i <= e; i++) sowMonths.add(i); }
  }

  return (
    <div style={{ background: "rgba(0,0,0,0.15)", borderRadius: 12, padding: "14px 10px 8px", marginBottom: 14, overflowX: "auto" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.green5, marginBottom: 8, fontFamily: FONT_DISPLAY }}>
        📊 Climat mensuel
        <span style={{ fontSize: 10, fontWeight: 400, color: C.textSecondary, marginLeft: 8 }}>
          🟦 Pluie (mm) · 🟠 Temp (°C) · 🌱 Fenêtre de semis
        </span>
      </div>
      <svg width={totalW + 40} height={chartH + 30} style={{ display: "block" }}>
        {climateData.rain.map((rain, i) => {
          const x = i * (barW + gap) + 20;
          const barH = (rain / maxRain) * (chartH - 20);
          const isSow = sowMonths.has(i);
          return (
            <g key={i}>
              {/* Surbrillance semis */}
              {isSow && <rect x={x - 2} y={0} width={barW + 4} height={chartH + 18} rx={4} fill="rgba(76,175,80,0.08)" />}
              {/* Barre pluie */}
              <rect x={x} y={chartH - barH} width={barW} height={barH} rx={3}
                fill={isSow ? "rgba(33,150,243,0.7)" : "rgba(33,150,243,0.35)"}
              />
              <text x={x + barW / 2} y={chartH - barH - 3} textAnchor="middle" fontSize="8" fill={C.waterLight} fontWeight="600">
                {rain > 0 ? rain : ""}
              </text>
              {/* Mois label */}
              <text x={x + barW / 2} y={chartH + 12} textAnchor="middle" fontSize="9"
                fill={isSow ? C.green4 : C.textMuted} fontWeight={isSow ? "700" : "400"}>
                {(monthNames || ["J","F","M","A","M","J","J","A","S","O","N","D"])[i]}
              </text>
              {isSow && <text x={x + barW / 2} y={chartH + 24} textAnchor="middle" fontSize="8" fill={C.green4}>🌱</text>}
            </g>
          );
        })}
        {/* Ligne température */}
        <polyline
          points={climateData.temp.map((t, i) => {
            const x = i * (barW + gap) + 20 + barW / 2;
            const y = chartH - ((t + 20) / (maxTemp + 25)) * (chartH - 20);
            return `${x},${y}`;
          }).join(" ")}
          fill="none" stroke={C.warn} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        />
        {climateData.temp.map((t, i) => {
          const x = i * (barW + gap) + 20 + barW / 2;
          const y = chartH - ((t + 20) / (maxTemp + 25)) * (chartH - 20);
          return (
            <g key={`t${i}`}>
              <circle cx={x} cy={y} r={3} fill={C.warn} />
              <text x={x} y={y - 6} textAnchor="middle" fontSize="8" fill={C.warn} fontWeight="600">{t}°</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}


// ═══════════════════════════════════════════
// 4. BARRE DE RENDEMENT
// ═══════════════════════════════════════════

export function YieldBar({ min, max, label }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 12, color: C.green6, marginBottom: 3, fontFamily: FONT_BODY }}>{label}</div>
      <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, height: 24, position: "relative", overflow: "hidden" }}>
        <div style={{
          position: "absolute", left: `${Math.max(0, min * 1.2)}%`,
          width: `${Math.max(4, (max - min) * 1.2 + 3)}%`, height: "100%",
          background: `linear-gradient(90deg, ${C.green1}, ${C.green4})`,
          borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.8s ease"
        }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: "#fff" }}>+{min}–{max}%</span>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
// 5. DIAGRAMME VENT SVG (amélioré)
// ═══════════════════════════════════════════

export function WindDiagramSVG({ region, windLayout, regionData }) {
  const r = regionData;
  if (!r) return null;
  const wl = r.windDominant || r.wind.split("(")[0].trim();

  return (
    <svg viewBox="0 0 540 340" style={{ width: "100%", maxWidth: 540 }}>
      <defs>
        <linearGradient id="fieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2d4a2d" />
          <stop offset="100%" stopColor="#1a3a1a" />
        </linearGradient>
        <marker id="windArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8" fill={C.waterLight} />
        </marker>
        <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>

      {/* Fond */}
      <rect width="540" height="340" rx="14" fill={C.bg2} />
      <text x="270" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.green5} fontFamily={FONT_DISPLAY}>
        Disposition spatiale — {r.label}
      </text>

      {/* Champ de culture */}
      <rect x="110" y="50" width="320" height="230" rx="10" fill="url(#fieldGrad)" stroke={C.green3} strokeWidth="1" opacity="0.6" />
      <text x="270" y="170" textAnchor="middle" fontSize="11" fill={C.green4} fontFamily={FONT_BODY}>Zone de culture</text>

      {/* Flèche vent */}
      <line x1="25" y1="165" x2="100" y2="165" stroke={C.waterLight} strokeWidth="3" markerEnd="url(#windArrow)" />
      <text x="15" y="190" fontSize="9" fill={C.infoLight} fontFamily={FONT_BODY}>Vent {wl}</text>
      <text x="15" y="200" fontSize="8" fill={C.textMuted}>{r.windSpeed?.split(",")[0] || ""}</text>

      {/* Haie brise-vent */}
      <rect x="103" y="45" width="14" height="240" rx="7" fill={C.green1} opacity="0.9" filter="url(#glow)" />
      <text x="110" y="38" textAnchor="middle" fontSize="8" fill={C.green5} fontWeight="700" fontFamily={FONT_DISPLAY}>Brise-vent</text>

      {/* Rangs d'arbres */}
      {[190, 270, 350].map((x, i) => (
        <g key={i}>
          <line x1={x} y1="55" x2={x} y2="275" stroke={C.green3} strokeWidth="1" strokeDasharray="4,4" opacity="0.3" />
          {[80, 120, 160, 200, 240].map((y, j) => (
            <g key={j}>
              <circle cx={x} cy={y} r="8" fill={C.green2} opacity="0.8" />
              <text x={x} y={y + 3} textAnchor="middle" fontSize="7" fill={C.green6}>🌳</text>
            </g>
          ))}
        </g>
      ))}
      <text x="270" y="268" textAnchor="middle" fontSize="9" fill={C.green5} fontFamily={FONT_BODY}>
        Rangs agroforestiers (espacement 24–36m)
      </text>

      {/* Zone tampon */}
      <rect x="435" y="50" width="20" height="230" rx="4" fill={C.green1} opacity="0.2" />
      <text x="445" y="44" textAnchor="middle" fontSize="7" fill={C.textMuted}>Tampon</text>

      {/* Boussole */}
      <g transform="translate(490, 45)">
        <circle r="18" fill="none" stroke={C.green5} strokeWidth="1" />
        <text y="-8" textAnchor="middle" fontSize="10" fill={C.green5} fontWeight="700">N</text>
        <text y="14" textAnchor="middle" fontSize="8" fill={C.textMuted}>S</text>
        <text x="-14" y="3" textAnchor="middle" fontSize="8" fill={C.textMuted}>O</text>
        <text x="14" y="3" textAnchor="middle" fontSize="8" fill={C.textMuted}>E</text>
      </g>

      {/* Zone biochar */}
      <rect x="118" y="260" width="310" height="14" rx="4" fill="rgba(141,110,74,0.2)" stroke={C.earth2} strokeWidth="0.5" strokeDasharray="3,3" />
      <text x="270" y="297" textAnchor="middle" fontSize="7" fill={C.earth3}>Zone biochar concentré (sous le vent + pieds d'arbres)</text>

      {/* Légende mycélium */}
      <line x1="140" y1="315" x2="410" y2="315" stroke={C.mycoLight} strokeWidth="1" strokeDasharray="2,4" opacity="0.5" />
      <text x="270" y="330" textAnchor="middle" fontSize="8" fill={C.mycoLight} fontStyle="italic">
        ← réseau mycorhizien souterrain (Wood Wide Web) →
      </text>
    </svg>
  );
}


// ═══════════════════════════════════════════
// 6. TIMELINE MYCÉLIUM (vertical)
// ═══════════════════════════════════════════

export function MyceliumTimeline({ timeline, connectionScore }) {
  const scoreColor = connectionScore >= 70 ? C.green4 : connectionScore >= 40 ? C.warn : C.danger;

  return (
    <div>
      {/* Score de connexion */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, padding: "10px 14px", background: "rgba(142,36,170,0.08)", borderRadius: 10, border: `1px solid rgba(142,36,170,0.15)` }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 700, color: scoreColor }}>{connectionScore}</div>
        <div>
          <div style={{ fontSize: 11, color: C.mycoLight, fontWeight: 600 }}>Score de connexion mycélienne</div>
          <div style={{ fontSize: 10, color: C.textSecondary }}>
            {connectionScore >= 70 ? "Réseau dense et fonctionnel" : connectionScore >= 40 ? "Réseau en développement" : "Réseau à construire"}
          </div>
        </div>
      </div>

      {/* Timeline */}
      {timeline && timeline.map((step, i) => (
        <div key={i} style={{ display: "flex", gap: 12, marginBottom: 2 }}>
          {/* Ligne verticale + point */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20, flexShrink: 0 }}>
            <div style={{
              width: 12, height: 12, borderRadius: "50%",
              background: i === 0 ? C.myco : `rgba(142,36,170,${0.3 + i * 0.12})`,
              border: `2px solid ${C.mycoLight}`, flexShrink: 0
            }} />
            {i < timeline.length - 1 && <div style={{ width: 2, flex: 1, background: `linear-gradient(${C.myco}, rgba(142,36,170,0.2))` }} />}
          </div>
          {/* Contenu */}
          <div style={{ paddingBottom: 14, flex: 1 }}>
            <div style={{ fontSize: 10, color: C.mycoLight, fontWeight: 600 }}>Semaine {step.week}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.green6, fontFamily: FONT_DISPLAY }}>{step.event}</div>
            <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2, lineHeight: 1.4 }}>{step.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
}


// ═══════════════════════════════════════════
// 7. CARTE DE GUILDE DE PERMACULTURE
// ═══════════════════════════════════════════

export function GuildCard({ guild, expanded, onToggle }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)", borderRadius: 14, overflow: "hidden",
      border: `1px solid ${guild.priority === 1 ? "rgba(76,175,80,0.3)" : "rgba(255,255,255,0.06)"}`,
      marginBottom: 10, transition: "all 0.3s ease"
    }}>
      {/* Header */}
      <div onClick={onToggle} style={{
        padding: "14px 16px", cursor: "pointer",
        background: guild.priority === 1 ? "rgba(76,175,80,0.06)" : "transparent",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 700, color: C.green6 }}>
            {guild.icon} {guild.name}
          </div>
          <div style={{ fontSize: 11, color: guild.priority === 1 ? C.green4 : C.textSecondary, marginTop: 2 }}>
            {guild.relevance}
          </div>
        </div>
        <span style={{ fontSize: 18, color: C.textMuted, transition: "transform 0.3s", transform: expanded ? "rotate(180deg)" : "rotate(0)" }}>▾</span>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div style={{ padding: "0 16px 16px" }}>
          <div style={{ fontSize: 12, color: C.textSecondary, marginBottom: 12, lineHeight: 1.5 }}>{guild.description}</div>

          {/* Strates */}
          {guild.layers.map((layer, i) => (
            <div key={i} style={{
              background: "rgba(0,0,0,0.15)", borderRadius: 10, padding: "10px 12px", marginBottom: 6,
              borderLeft: `3px solid ${["#1b5e20", "#388e3c", "#66bb6a", "#a5d6a7"][i] || C.green3}`
            }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.green5 }}>{layer.strate}</div>
              <div style={{ fontSize: 10, color: C.earth3, marginTop: 2 }}>
                {layer.species.join(" · ")}
              </div>
              <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 4, lineHeight: 1.4 }}>{layer.role}</div>
              <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>📏 {layer.spacing}</div>
            </div>
          ))}

          {/* Synergies */}
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.green5, marginBottom: 6 }}>🔗 Synergies :</div>
            {guild.synergies.map((s, i) => (
              <div key={i} style={{ fontSize: 11, color: C.green6, padding: "3px 0", lineHeight: 1.4, display: "flex", gap: 6 }}>
                <span style={{ color: C.green3, flexShrink: 0 }}>▸</span>
                <span>{s}</span>
              </div>
            ))}
          </div>

          {/* Rendement + Mycélium */}
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 150, background: "rgba(76,175,80,0.08)", borderRadius: 8, padding: "8px 10px" }}>
              <div style={{ fontSize: 10, color: C.green4, fontWeight: 600 }}>📈 Impact rendement</div>
              <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 3, lineHeight: 1.4 }}>{guild.yieldImpact}</div>
            </div>
            <div style={{ flex: 1, minWidth: 150, background: "rgba(142,36,170,0.08)", borderRadius: 8, padding: "8px 10px" }}>
              <div style={{ fontSize: 10, color: C.mycoLight, fontWeight: 600 }}>🍄 Rôle mycélium</div>
              <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 3, lineHeight: 1.4 }}>{guild.myceliumRole}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════
// 8. CALENDRIER MENSUEL INTERACTIF
// ═══════════════════════════════════════════

export function SeasonalCalendarView({ calendar, currentMonth }) {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth || 0);

  if (!calendar || calendar.length === 0) return null;
  const month = calendar[selectedMonth];

  const typeColors = {
    semis: C.green3, recolte: C.earth2, couvert: "#558b2f", compost: C.earth3,
    tca: "#7cb342", taille: C.warn, biochar: "#795548", mycelium: C.myco,
    diagnostic: C.info
  };

  return (
    <div>
      {/* Barre des mois */}
      <div style={{ display: "flex", gap: 2, marginBottom: 14, overflowX: "auto", borderRadius: 10, background: "rgba(0,0,0,0.2)", padding: 3 }}>
        {calendar.map((m, i) => (
          <button key={i} onClick={() => setSelectedMonth(i)} style={{
            flex: "1 1 auto", minWidth: 32, padding: "8px 2px", border: "none", cursor: "pointer",
            borderRadius: 8, fontSize: 10, fontWeight: i === selectedMonth ? 700 : 400,
            fontFamily: FONT_DISPLAY,
            background: i === selectedMonth ? C.green5 : i === currentMonth ? "rgba(76,175,80,0.15)" : "transparent",
            color: i === selectedMonth ? C.green1 : i === currentMonth ? C.green4 : C.textMuted,
            transition: "all 0.2s"
          }}>
            {m.month.substring(0, 3)}
          </button>
        ))}
      </div>

      {/* Détail du mois */}
      <div style={{ background: "rgba(0,0,0,0.12)", borderRadius: 12, padding: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 700, color: C.green6 }}>{month.month}</div>
          <div style={{ display: "flex", gap: 12, fontSize: 11 }}>
            <span style={{ color: C.warn }}>🌡️ {month.temp}°C</span>
            <span style={{ color: C.waterLight }}>🌧️ {month.rain}mm</span>
            <span style={{ color: C.textSecondary }}>💨 {month.wind}km/h</span>
          </div>
        </div>

        {month.actions.length === 0 ? (
          <div style={{ fontSize: 12, color: C.textMuted, fontStyle: "italic", padding: 10 }}>
            Pas d'action spécifique ce mois-ci. Le sol et le mycélium travaillent en silence.
          </div>
        ) : (
          month.actions.sort((a, b) => a.priority - b.priority).map((action, i) => (
            <div key={i} style={{
              display: "flex", gap: 10, padding: "8px 10px", marginBottom: 4,
              background: "rgba(255,255,255,0.02)", borderRadius: 8,
              borderLeft: `3px solid ${typeColors[action.type] || C.green3}`
            }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{action.icon}</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.green6 }}>{action.action}</div>
                <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2, lineHeight: 1.4 }}>{action.detail}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
// 9. JAUGE HYDRIQUE
// ═══════════════════════════════════════════

export function WaterGauge({ waterStrategy }) {
  if (!waterStrategy) return null;
  const ratio = waterStrategy.ratio;
  const pct = Math.min(100, Math.max(0, ratio * 50)); // 50% = 1.0 ratio
  const color = ratio >= 0.8 ? C.green3 : ratio >= 0.5 ? C.warn : C.danger;
  const label = ratio >= 1.2 ? "Surplus" : ratio >= 0.7 ? "Équilibré" : ratio >= 0.4 ? "Déficit modéré" : "Déficit sévère";

  return (
    <div style={{ background: "rgba(21,101,192,0.08)", borderRadius: 12, padding: 14, marginBottom: 14, border: "1px solid rgba(21,101,192,0.15)" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700, color: C.waterLight, marginBottom: 8 }}>
        💧 Bilan hydrique
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, height: 20, overflow: "hidden", position: "relative" }}>
            <div style={{
              position: "absolute", left: 0, top: 0, height: "100%", width: `${pct}%`,
              background: `linear-gradient(90deg, ${C.water}, ${color})`,
              borderRadius: 8, transition: "width 1s ease"
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: C.textSecondary }}>
            <span>0mm</span>
            <span style={{ color, fontWeight: 700 }}>{label} (ratio {ratio.toFixed(2)})</span>
            <span>{waterStrategy.deficit > 0 ? `-${waterStrategy.deficit}mm` : `+${Math.abs(waterStrategy.deficit)}mm`}</span>
          </div>
        </div>
      </div>
      <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 8, lineHeight: 1.4 }}>{waterStrategy.summary}</div>
    </div>
  );
}


// ═══════════════════════════════════════════
// 10. CARTE D'ACTION PRIORITAIRE
// ═══════════════════════════════════════════

export function ActionPlanView({ actions }) {
  if (!actions || actions.length === 0) return null;

  return (
    <div>
      <div style={{ fontSize: 12, color: C.green5, marginBottom: 12, fontFamily: FONT_DISPLAY }}>
        🎯 Vos 10 premières actions — dans l'ordre
      </div>
      {actions.map((a, i) => (
        <div key={i} style={{
          display: "flex", gap: 12, marginBottom: 8, padding: "12px 14px",
          background: "rgba(255,255,255,0.02)", borderRadius: 10,
          borderLeft: `3px solid ${i < 3 ? C.danger : i < 6 ? C.warn : C.green3}`
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
            background: i < 3 ? "rgba(192,57,43,0.15)" : i < 6 ? "rgba(230,126,34,0.15)" : "rgba(76,175,80,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700,
            color: i < 3 ? C.danger : i < 6 ? C.warn : C.green3
          }}>
            {a.step}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.green6, fontFamily: FONT_DISPLAY }}>{a.action}</div>
            <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 3, lineHeight: 1.4 }}>{a.detail}</div>
            <div style={{ display: "flex", gap: 12, marginTop: 4, fontSize: 10, color: C.textMuted, flexWrap: "wrap" }}>
              <span>📅 {a.timing}</span>
              {a.cost && <span>💰 {a.cost}</span>}
            </div>
            {a.why && <div style={{ fontSize: 10, color: C.green5, marginTop: 3, fontStyle: "italic" }}>↳ {a.why}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}


// ═══════════════════════════════════════════
// 11. COUVERT VÉGÉTAL CARD
// ═══════════════════════════════════════════

export function CoverCropCard({ coverCrop }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: 14, marginBottom: 10, border: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700, color: C.green5, marginBottom: 6 }}>
        {coverCrop.icon} {coverCrop.name}
      </div>
      <div style={{ fontSize: 11, color: C.green4, marginBottom: 4 }}>📅 {coverCrop.sowingTrigger}</div>
      <div style={{ fontSize: 11, color: C.warn, marginBottom: 8 }}>🔄 {coverCrop.destructionTrigger}</div>

      {coverCrop.species.map((sp, i) => (
        <div key={i} style={{ background: "rgba(0,0,0,0.12)", borderRadius: 8, padding: "8px 10px", marginBottom: 4 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.green6 }}>{sp.name}</div>
          <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 2, lineHeight: 1.4 }}>{sp.role}</div>
          {sp.nitrogenFix > 0 && <div style={{ fontSize: 10, color: C.green4, marginTop: 2 }}>🌿 Fixe {sp.nitrogenFix} kg N/ha</div>}
          <div style={{ fontSize: 10, color: C.mycoLight, marginTop: 2, fontStyle: "italic" }}>🍄 {sp.myceliumBenefit}</div>
          <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>📏 Dose : {sp.sowingRate}</div>
        </div>
      ))}

      {coverCrop.bestMix && (
        <div style={{ background: "rgba(76,175,80,0.08)", borderRadius: 8, padding: "8px 10px", marginTop: 8, border: "1px solid rgba(76,175,80,0.15)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.green4 }}>✨ {coverCrop.bestMix.name}</div>
          <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 2, lineHeight: 1.4 }}>{coverCrop.bestMix.why}</div>
          <div style={{ fontSize: 10, color: C.green5, marginTop: 3 }}>🌿 N fixé : {coverCrop.bestMix.totalN} · 🌱 Biomasse : {coverCrop.bestMix.totalBiomass}</div>
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════
// 12. BIOCHAR INFO PANEL
// ═══════════════════════════════════════════

export function BiocharPanel({ biocharRec }) {
  if (!biocharRec) return null;

  return (
    <div style={{ background: "rgba(121,85,72,0.08)", borderRadius: 12, padding: 14, marginBottom: 14, border: "1px solid rgba(121,85,72,0.15)" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700, color: C.earth3, marginBottom: 8 }}>
        🔥 Biochar — Le corail du sol
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
        <div style={{ background: "rgba(0,0,0,0.15)", borderRadius: 8, padding: "8px 10px" }}>
          <div style={{ fontSize: 10, color: C.earth3, fontWeight: 600 }}>Dose recommandée</div>
          <div style={{ fontSize: 13, color: C.textPrimary, fontWeight: 700, marginTop: 2 }}>{biocharRec.recommendation?.dose || "5–15 t/ha"}</div>
        </div>
        <div style={{ background: "rgba(0,0,0,0.15)", borderRadius: 8, padding: "8px 10px" }}>
          <div style={{ fontSize: 10, color: C.earth3, fontWeight: 600 }}>Priorité</div>
          <div style={{ fontSize: 12, color: C.textPrimary, fontWeight: 700, marginTop: 2 }}>{biocharRec.recommendation?.priority || "Moyenne"}</div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: C.textPrimary, marginBottom: 8, lineHeight: 1.4 }}>
        {biocharRec.recommendation?.effect}
      </div>

      {/* Activation */}
      <div style={{ background: "rgba(192,57,43,0.08)", borderRadius: 8, padding: "8px 10px", marginBottom: 8, border: "1px solid rgba(192,57,43,0.15)" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.danger }}>⚠️ ACTIVATION OBLIGATOIRE</div>
        <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 3, lineHeight: 1.4 }}>
          {biocharRec.activation?.why}
        </div>
      </div>

      {/* Méthodes d'activation */}
      {biocharRec.activation?.methods?.map((method, i) => (
        <div key={i} style={{ background: "rgba(0,0,0,0.1)", borderRadius: 8, padding: "6px 10px", marginBottom: 4, borderLeft: `3px solid ${C.earth2}` }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.earth3 }}>{method.name}</div>
          <div style={{ fontSize: 10, color: C.textSecondary, marginTop: 2 }}>{method.description}</div>
          <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>⏱️ {method.duration} · {method.ratio}</div>
        </div>
      ))}

      {/* Synergie mycélium */}
      <div style={{ background: "rgba(142,36,170,0.08)", borderRadius: 8, padding: "8px 10px", marginTop: 8, border: "1px solid rgba(142,36,170,0.12)" }}>
        <div style={{ fontSize: 10, color: C.mycoLight, fontWeight: 600 }}>🍄 Synergie mycélium</div>
        <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 3, lineHeight: 1.4 }}>{biocharRec.myceliumSynergy}</div>
      </div>

      {/* Carbone */}
      <div style={{ fontSize: 10, color: C.green5, marginTop: 8, padding: "6px 10px", background: "rgba(76,175,80,0.06)", borderRadius: 6 }}>
        🌍 {biocharRec.carbonNote}
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════
// 13. TECHNIQUE RÉGÉNÉRATIVE CARD
// ═══════════════════════════════════════════

export function RegenerativeTechCard({ tech }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px", marginBottom: 8,
      borderLeft: `3px solid ${C.green3}`
    }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 13, fontWeight: 700, color: C.green5 }}>
        {tech.icon} {tech.name}
      </div>
      <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 4, lineHeight: 1.5 }}>{tech.description}</div>
      <div style={{ fontSize: 11, color: C.green4, marginTop: 4 }}>💡 {tech.howTo}</div>
      <div style={{ fontSize: 10, color: C.mycoLight, marginTop: 3, fontStyle: "italic" }}>🍄 Mycélium : {tech.myceliumImpact}</div>
      <div style={{ fontSize: 10, color: C.textMuted, marginTop: 3 }}>📈 {tech.yieldNote}</div>
      {tech.priorityNote && (
        <div style={{ fontSize: 10, color: C.warn, marginTop: 3, fontWeight: 600 }}>⭐ {tech.priorityNote}</div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════
// 14. STYLES PARTAGÉS (thème global)
// ═══════════════════════════════════════════

export const SHARED_STYLES = {
  app: {
    fontFamily: FONT_BODY, minHeight: "100vh",
    background: `linear-gradient(175deg, ${C.bg1} 0%, ${C.bg2} 35%, ${C.bg3} 100%)`,
    color: C.textPrimary, padding: 0
  },
  header: {
    textAlign: "center", padding: "32px 20px 20px",
    borderBottom: "1px solid rgba(165,214,167,0.1)",
    background: "rgba(0,0,0,0.2)"
  },
  title: { fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, margin: 0, color: C.green6 },
  subtitle: { fontSize: 12, color: C.green4, marginTop: 6, fontStyle: "italic" },
  body: { maxWidth: 800, margin: "0 auto", padding: "20px 16px 60px" },
  stepN: { fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: C.green5, marginBottom: 4 },
  stepDesc: { fontSize: 12, color: C.green4, marginBottom: 16 },
  card: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12, padding: "14px 16px", marginBottom: 8,
    cursor: "pointer", transition: "all 0.2s"
  },
  cardSel: {
    background: "rgba(76,175,80,0.12)", border: `1px solid ${C.green3}`,
    boxShadow: "0 0 20px rgba(76,175,80,0.1)"
  },
  cardT: { fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600 },
  cardD: { fontSize: 11, color: C.textSecondary, marginTop: 2 },
  btn: {
    fontFamily: FONT_DISPLAY, fontSize: 13, fontWeight: 600,
    padding: "10px 24px", border: "none", borderRadius: 10,
    cursor: "pointer", background: C.green2, color: "#fff",
    marginTop: 12, transition: "0.2s"
  },
  btnOff: { opacity: 0.3, cursor: "not-allowed" },
  btnBack: {
    background: "rgba(255,255,255,0.08)", color: C.green5,
    border: "1px solid rgba(255,255,255,0.12)"
  },
  chip: {
    display: "inline-block", background: "rgba(102,187,106,0.12)",
    border: "1px solid rgba(102,187,106,0.2)", borderRadius: 7,
    padding: "3px 10px", fontSize: 11, margin: "2px 3px", color: C.green6
  },
  section: {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 14, padding: "18px", marginBottom: 14
  },
  secTitle: { fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 700, color: C.green5, marginBottom: 12 },
  tabs: {
    display: "flex", gap: 0, marginBottom: 18,
    background: "rgba(0,0,0,0.25)", borderRadius: 10,
    overflow: "hidden", flexWrap: "wrap"
  },
  tab: (active) => ({
    flex: "1 1 auto", minWidth: 56, padding: "9px 4px", textAlign: "center",
    fontSize: 10, fontWeight: active ? 700 : 400,
    color: active ? C.green1 : C.green4,
    background: active ? C.green5 : "transparent",
    border: "none", cursor: "pointer", fontFamily: FONT_DISPLAY
  }),
  input: {
    width: "100%", padding: "10px 14px", borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.12)", background: "rgba(0,0,0,0.2)",
    color: C.textPrimary, fontSize: 14, fontFamily: FONT_BODY,
    outline: "none", boxSizing: "border-box", marginBottom: 10
  },
  row: {
    display: "flex", justifyContent: "space-between", padding: "8px 0",
    borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 12
  },
  banner: {
    background: "rgba(76,175,80,0.08)", borderRadius: 10,
    padding: "8px 14px", marginBottom: 12, fontSize: 12, color: C.green5
  }
};

// Export les constantes aussi
export { FONT_DISPLAY, FONT_BODY, C };
