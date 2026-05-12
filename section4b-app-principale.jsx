// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4B — APPLICATION PRINCIPALE (WIZARD + RÉSULTATS)
// ═══════════════════════════════════════════════════════════════════════════
//
// Ce fichier est le POINT D'ENTRÉE de l'application.
// Il orchestre :
//   - Le wizard de saisie (5 étapes : Région → Sol → Culture → Arbres → Résultat)
//   - L'écran de résultats avec 14 onglets
//   - L'appel à generateFullPlan() (Section 3)
//   - L'affichage via les composants de la Section 4A
//
// DANS L'APP ASSEMBLÉE (Section 5), tout sera dans un seul fichier .jsx.
// Ici on garde la structure modulaire pour la lisibilité.
//
// ═══════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef } from "react";

// ── Imports théoriques (seront fusionnés dans Section 5) ──
// import { CLIMATE_DATA, SOIL_TYPES, CROPS, REGIONS, EXISTING_TREES, MONTH_NAMES, MONTH_NAMES_FULL,
//          calculateViabilityScore, getOptimalPruningSchedule, calculateMyceliumNetwork } from './section1';
// import { GUILDS, COVER_CROPS, BIOCHAR_GUIDE, COMPOSTING_SYSTEMS, REGENERATIVE_TECHNIQUES,
//          generatePermaculturePlan, calculatePermacultureBonus } from './section2';
// import { generateFullPlan } from './section3';
// import { ViabilityScoreRing, CompatBadge, ClimateChart, YieldBar, WindDiagramSVG,
//          MyceliumTimeline, GuildCard, SeasonalCalendarView, WaterGauge, ActionPlanView,
//          CoverCropCard, BiocharPanel, RegenerativeTechCard, SHARED_STYLES as S,
//          FONT_DISPLAY, FONT_BODY, C } from './section4a';


// ═══════════════════════════════════════════
// APPLICATION PRINCIPALE
// ═══════════════════════════════════════════

export default function AgroForestApp() {
  // ── État ──
  const [step, setStep] = useState(0);
  const [regionKey, setRegionKey] = useState(null);
  const [soilKey, setSoilKey] = useState(null);
  const [cropKey, setCropKey] = useState(null);
  const [existingTrees, setExistingTrees] = useState([]);
  const [plan, setPlan] = useState(null);
  const [activeTab, setActiveTab] = useState("score");
  const [cropSearch, setCropSearch] = useState("");
  const [expandedGuild, setExpandedGuild] = useState(null);
  const resultRef = useRef(null);

  // Scroll vers les résultats
  useEffect(() => {
    if (plan && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [plan]);

  // ── Générer le plan complet ──
  function generate() {
    const trees = existingTrees.length === 0 ? ["aucun"] : existingTrees;
    const fullPlan = generateFullPlan(soilKey, cropKey, regionKey, trees, new Date().getMonth());
    setPlan(fullPlan);
    setStep(4);
    setActiveTab("score");
  }

  // ── Reset ──
  function reset() {
    setStep(0); setRegionKey(null); setSoilKey(null); setCropKey(null);
    setExistingTrees([]); setPlan(null); setActiveTab("score");
    setCropSearch(""); setExpandedGuild(null);
  }

  // ── Filtrage cultures/arbres par région ──
  const regionCrops = regionKey
    ? Object.entries(CROPS).filter(([k, c]) => c.regions.includes(regionKey))
    : [];
  const filteredCrops = regionCrops.filter(([k, c]) =>
    cropSearch === "" ||
    c.label.toLowerCase().includes(cropSearch.toLowerCase()) ||
    c.cat.toLowerCase().includes(cropSearch.toLowerCase())
  );
  const regionTrees = regionKey
    ? EXISTING_TREES.filter(t => t.id === "aucun" || (t.regions && t.regions.includes(regionKey)))
    : EXISTING_TREES;

  // ── Toggle arbres existants ──
  const toggleTree = (id) => {
    if (id === "aucun") { setExistingTrees(["aucun"]); return; }
    setExistingTrees(prev => {
      const without = prev.filter(x => x !== "aucun");
      return without.includes(id) ? without.filter(x => x !== id) : [...without, id];
    });
  };

  // ── Fil d'Ariane ──
  const stepNames = ["Région", "Sol", "Culture", "Arbres", "Plan complet"];
  const breadcrumb = (
    <div style={{ display: "flex", gap: 4, marginBottom: 18, flexWrap: "wrap" }}>
      {stepNames.map((s, i) => (
        <span key={i} style={{
          fontSize: 11, fontWeight: step >= i ? 700 : 400,
          color: step > i ? C.green3 : step === i ? C.green5 : C.textMuted,
          display: "flex", alignItems: "center", gap: 3
        }}>
          {i > 0 && <span style={{ color: C.textMuted }}>›</span>}
          {step > i ? "✓ " : ""}{s}
        </span>
      ))}
    </div>
  );

  // ── ONGLETS RÉSULTATS ──
  // 14 onglets organisés en 3 groupes :
  // Diagnostic : score, compat, eau
  // Agroforesterie : sol, myco, engrais, arbres, existants, vents, coupes
  // Permaculture : guildes, couverts, biochar, techniques
  // Synthèse : calendrier, rendement, actions
  const TAB_GROUPS = [
    {
      label: "Diagnostic",
      tabs: [
        ["score", "🎯 Score"],
        ["compat", "⚖️ Compat."],
        ["water", "💧 Eau"],
      ]
    },
    {
      label: "Agroforesterie",
      tabs: [
        ["amend", "🧪 Sol"],
        ["myco", "🍄 Mycélium"],
        ["fert", "🌿 Engrais"],
        ["trees", "🌳 Arbres"],
        ["existing", "🏡 Existants"],
        ["wind", "🌬️ Vents"],
        ["pruning", "✂️ Coupes"],
      ]
    },
    {
      label: "Permaculture",
      tabs: [
        ["guilds", "🌿 Guildes"],
        ["cover", "☘️ Couverts"],
        ["biochar", "🔥 Biochar"],
        ["regen", "♻️ Régén."],
      ]
    },
    {
      label: "Synthèse",
      tabs: [
        ["calendar", "📅 Calendrier"],
        ["yield", "📈 Rendement"],
        ["actions", "🎯 Actions"],
      ]
    }
  ];

  // ═══════════════════════════════════════════
  // RENDU
  // ═══════════════════════════════════════════

  return (
    <div style={S.app}>
      {/* Polices */}
      <link href="https://fonts.googleapis.com/css2?family=Bitter:wght@400;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* ── HEADER ── */}
      <header style={S.header}>
        <h1 style={S.title}>🌳 AgroForest Pro — Planificateur Intégré</h1>
        <p style={S.subtitle}>
          Agroforesterie · Permaculture · Agriculture Régénérative · Mycélium
        </p>
        <p style={{ fontSize: 10, color: C.textMuted, marginTop: 4 }}>
          Pour les millions de fermiers laissés dans l'ombre des connaissances
        </p>
      </header>

      {/* ── BODY ── */}
      <div style={S.body}>
        {breadcrumb}

        {/* ═══════════════ STEP 0: RÉGION ═══════════════ */}
        {step === 0 && (
          <div>
            <div style={S.stepN}>1. Votre région</div>
            <div style={S.stepDesc}>
              Détermine le climat, les vents, le gel, la saison de croissance —
              et filtre les cultures qui poussent réellement chez vous.
            </div>
            {Object.entries(REGIONS).map(([k, r]) => (
              <div key={k} style={{ ...S.card, ...(regionKey === k ? S.cardSel : {}) }}
                onClick={() => setRegionKey(k)}>
                <div style={S.cardT}>{r.icon} {r.label}</div>
                <div style={S.cardD}>
                  🌬️ {r.wind} · ❄️ {r.frost} · 🌡️ {r.climate}
                </div>
                {regionKey === k && CLIMATE_DATA[k] && (
                  <div style={{ marginTop: 8, fontSize: 10, color: C.textSecondary }}>
                    📊 Saison : {CLIMATE_DATA[k].frostFree} · 💨 {r.windSpeed}
                  </div>
                )}
              </div>
            ))}
            <button
              style={{ ...S.btn, ...(regionKey ? {} : S.btnOff) }}
              disabled={!regionKey}
              onClick={() => setStep(1)}
            >
              Suivant — Sol →
            </button>
          </div>
        )}

        {/* ═══════════════ STEP 1: SOL ═══════════════ */}
        {step === 1 && (
          <div>
            <div style={S.stepN}>2. Votre type de sol</div>
            <div style={S.stepDesc}>Le sol est la fondation. Son pH, sa structure et son affinité fongique déterminent tout.</div>
            <div style={S.banner}>{REGIONS[regionKey]?.icon} {REGIONS[regionKey]?.label}</div>
            {Object.entries(SOIL_TYPES).map(([k, s]) => (
              <div key={k} style={{
                ...S.card, ...(soilKey === k ? S.cardSel : {}),
                borderLeft: `4px solid ${s.color}`
              }} onClick={() => setSoilKey(k)}>
                <div style={S.cardT}>
                  {s.icon} {s.label}
                  <span style={{ fontSize: 11, color: C.green4, fontWeight: 400 }}> — pH {s.ph}</span>
                </div>
                <div style={S.cardD}>{s.desc}</div>
                <div style={{ marginTop: 5 }}>
                  {s.traits.map((t, i) => <span key={i} style={S.chip}>{t}</span>)}
                </div>
                {/* NOUVEAU : affinité mycélium */}
                <div style={{ marginTop: 6, fontSize: 10, color: C.mycoLight }}>
                  🍄 Affinité mycélium : {(s.myceliumAffinity * 100).toFixed(0)}%
                  — colonisation en {s.colonizationWeeks} semaines
                </div>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...S.btn, ...S.btnBack }} onClick={() => setStep(0)}>← Région</button>
              <button style={{ ...S.btn, ...(soilKey ? {} : S.btnOff) }} disabled={!soilKey} onClick={() => setStep(2)}>
                Suivant — Culture →
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ STEP 2: CULTURE ═══════════════ */}
        {step === 2 && (
          <div>
            <div style={S.stepN}>3. Quelle culture semer ?</div>
            <div style={S.stepDesc}>Seules les cultures adaptées à votre région. Chacune a sa fenêtre de semis et ses besoins mycorhiziens.</div>
            <div style={S.banner}>
              {REGIONS[regionKey]?.icon} {REGIONS[regionKey]?.label} · {SOIL_TYPES[soilKey]?.icon} {SOIL_TYPES[soilKey]?.label}
            </div>
            <input
              style={S.input}
              placeholder="🔍 Rechercher (ex: maïs, café, bleuet...)"
              value={cropSearch}
              onChange={e => setCropSearch(e.target.value)}
            />
            {filteredCrops.length === 0 && (
              <div style={{ color: C.warn, fontSize: 13, padding: 12 }}>
                Aucune culture trouvée pour cette recherche dans votre région.
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 8 }}>
              {filteredCrops.map(([k, c]) => (
                <div key={k} style={{
                  ...S.card, ...(cropKey === k ? S.cardSel : {}),
                  textAlign: "center", padding: "12px 8px"
                }} onClick={() => setCropKey(k)}>
                  <div style={{ fontSize: 26 }}>{c.icon}</div>
                  <div style={{ ...S.cardT, fontSize: 13, marginTop: 3 }}>{c.label}</div>
                  <div style={{ fontSize: 10, color: C.green4 }}>{c.cat}</div>
                  {/* Fenêtre de semis */}
                  {c.sowingWindows?.[regionKey] && (
                    <div style={{ fontSize: 9, color: C.textMuted, marginTop: 3 }}>
                      🌱 {MONTH_NAMES[c.sowingWindows[regionKey][0]]}–{MONTH_NAMES[c.sowingWindows[regionKey][1]]}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Détails de la culture sélectionnée */}
            {cropKey && CROPS[cropKey] && (
              <div style={{ ...S.section, marginTop: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.green5, fontFamily: FONT_DISPLAY }}>
                  {CROPS[cropKey].icon} {CROPS[cropKey].label}
                </div>
                {Object.entries(CROPS[cropKey].needs).map(([k, v]) => (
                  <div key={k} style={S.row}>
                    <span style={{ color: C.green4, fontWeight: 600 }}>{k}</span>
                    <span>{Array.isArray(v) ? v.join("–") : v}</span>
                  </div>
                ))}
                <div style={S.row}>
                  <span style={{ color: C.green4, fontWeight: 600 }}>Tolérance vent</span>
                  <span>{(CROPS[cropKey].windTolerance * 100).toFixed(0)}%</span>
                </div>
                <div style={S.row}>
                  <span style={{ color: C.green4, fontWeight: 600 }}>Besoin eau</span>
                  <span>{CROPS[cropKey].waterNeedMm}mm / cycle</span>
                </div>
                <div style={S.row}>
                  <span style={{ color: C.mycoLight, fontWeight: 600 }}>🍄 Mycorhizes</span>
                  <span style={{ fontSize: 11 }}>{CROPS[cropKey].companionMyco?.join(", ")}</span>
                </div>
              </div>
            )}

            {/* Graphique climat (preview) */}
            {regionKey && CLIMATE_DATA[regionKey] && cropKey && (
              <ClimateChart
                climateData={CLIMATE_DATA[regionKey]}
                sowWindow={CROPS[cropKey]?.sowingWindows?.[regionKey]}
                monthNames={MONTH_NAMES}
              />
            )}

            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...S.btn, ...S.btnBack }} onClick={() => { setStep(1); setCropKey(null); setCropSearch(""); }}>← Sol</button>
              <button style={{ ...S.btn, ...(cropKey ? {} : S.btnOff) }} disabled={!cropKey} onClick={() => setStep(3)}>
                Suivant — Arbres existants →
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ STEP 3: ARBRES EXISTANTS ═══════════════ */}
        {step === 3 && (
          <div>
            <div style={S.stepN}>4. Y a-t-il des arbres sur votre terrain ?</div>
            <div style={S.stepDesc}>Chaque arbre existant a un réseau fongique que nous allons exploiter.</div>
            <div style={S.banner}>
              {REGIONS[regionKey]?.icon} {REGIONS[regionKey]?.label} · {SOIL_TYPES[soilKey]?.icon} {SOIL_TYPES[soilKey]?.label} · {CROPS[cropKey]?.icon} {CROPS[cropKey]?.label}
            </div>
            <div style={{ fontSize: 12, color: C.green4, marginBottom: 10 }}>
              Sélectionnez un ou plusieurs types (ou « Aucun ») :
            </div>
            {regionTrees.map((t) => {
              const sel = existingTrees.includes(t.id);
              return (
                <div key={t.id} style={{ ...S.card, ...(sel ? S.cardSel : {}) }} onClick={() => toggleTree(t.id)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>{sel ? "☑️" : "⬜"}</span>
                    <div>
                      <div style={S.cardT}>{t.icon} {t.label}</div>
                      <div style={S.cardD}>{t.desc}</div>
                      {/* NOUVEAU : info réseau mycélien */}
                      {t.mycoNetwork && (
                        <div style={{ fontSize: 10, color: C.mycoLight, marginTop: 3 }}>
                          🍄 {t.mycoNetwork}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...S.btn, ...S.btnBack }} onClick={() => setStep(2)}>← Culture</button>
              <button style={S.btn} onClick={generate}>
                🌱 Générer le plan complet
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ STEP 4: RÉSULTATS ═══════════════ */}
        {step === 4 && plan && (
          <div ref={resultRef}>
            {/* En-tête résultats */}
            <div style={{
              background: "rgba(76,175,80,0.10)", border: "1px solid rgba(76,175,80,0.2)",
              borderRadius: 14, padding: "16px 18px", marginBottom: 18
            }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: C.green6 }}>
                Plan agroforestier & permaculture intégré
              </div>
              <div style={{ fontSize: 12, color: C.green4, marginTop: 4 }}>
                {REGIONS[regionKey].icon} {REGIONS[regionKey].label} →
                {SOIL_TYPES[soilKey].icon} {SOIL_TYPES[soilKey].label} →
                {CROPS[cropKey].icon} {CROPS[cropKey].label}
              </div>
            </div>

            {/* ── ONGLETS GROUPÉS ── */}
            <div style={{ marginBottom: 18 }}>
              {TAB_GROUPS.map((group, gi) => (
                <div key={gi} style={{ marginBottom: 4 }}>
                  <div style={{ fontSize: 9, color: C.textMuted, textTransform: "uppercase", letterSpacing: 1, padding: "2px 4px", fontFamily: FONT_DISPLAY }}>
                    {group.label}
                  </div>
                  <div style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                    {group.tabs.map(([key, label]) => (
                      <button key={key} style={{
                        padding: "6px 8px", border: "none", cursor: "pointer",
                        borderRadius: 6, fontSize: 10, fontWeight: activeTab === key ? 700 : 400,
                        fontFamily: FONT_DISPLAY,
                        background: activeTab === key ? C.green5 : "rgba(0,0,0,0.2)",
                        color: activeTab === key ? C.green1 : C.green4,
                        transition: "all 0.2s"
                      }} onClick={() => setActiveTab(key)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* ═══════════════ CONTENU DES ONGLETS ═══════════════ */}

            {/* ── SCORE ── */}
            {activeTab === "score" && (
              <div style={S.section}>
                <div style={S.secTitle}>🎯 Score de viabilité</div>
                <ViabilityScoreRing
                  score={plan.viabilityScore.total}
                  grade={plan.viabilityScore.grade}
                  details={plan.viabilityScore.details}
                  permaBonus={plan.viabilityScore.permaBonus}
                />
                {/* Graphique climat */}
                <ClimateChart
                  climateData={CLIMATE_DATA[regionKey]}
                  sowWindow={CROPS[cropKey]?.sowingWindows?.[regionKey]}
                  monthNames={MONTH_NAMES}
                />
              </div>
            )}

            {/* ── COMPATIBILITÉ ── */}
            {activeTab === "compat" && (
              <div style={S.section}>
                <div style={S.secTitle}>⚖️ Compatibilité Sol ↔ Culture</div>
                {plan.compatibility.map((c, i) => (
                  <div key={i} style={{ ...S.row, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ color: C.green4, fontWeight: 600, flex: "0 0 110px" }}>{c.label}</span>
                    <span style={{ flex: 1, fontSize: 11, color: C.textSecondary, minWidth: 150 }}>{c.detail}</span>
                    <CompatBadge status={c.status} />
                    {c.fix && (
                      <div style={{ width: "100%", fontSize: 10, color: C.warn, marginTop: 3, paddingLeft: 110 }}>
                        💡 {c.fix}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ── EAU ── */}
            {activeTab === "water" && (
              <div style={S.section}>
                <div style={S.secTitle}>💧 Stratégie hydrique</div>
                <WaterGauge waterStrategy={plan.waterStrategy} />
                {plan.waterStrategy?.techniques?.map((t, i) => (
                  <div key={i} style={{ background: "rgba(0,0,0,0.1)", borderRadius: 8, padding: "8px 12px", marginBottom: 6, borderLeft: `3px solid ${C.water}` }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: C.waterLight }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 2, lineHeight: 1.4 }}>{t.detail}</div>
                    <div style={{ fontSize: 10, color: C.green4, marginTop: 2 }}>📈 {t.impact}</div>
                  </div>
                ))}
                {plan.waterStrategy?.soilSpecific && (
                  <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 10, lineHeight: 1.5, padding: "10px 12px", background: "rgba(0,0,0,0.1)", borderRadius: 8 }}>
                    🧱 {plan.waterStrategy.soilSpecific}
                  </div>
                )}
              </div>
            )}

            {/* ── AMENDEMENTS ── */}
            {activeTab === "amend" && (
              <div style={S.section}>
                <div style={S.secTitle}>🧪 Amendements du sol</div>
                {plan.amendments.map((a, i) => (
                  <div key={i} style={{
                    background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px", marginBottom: 8,
                    borderLeft: `4px solid ${a.priority === 1 ? C.danger : a.priority === 2 ? C.warn : C.green3}`
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{a.name}</div>
                      <span style={{ fontSize: 9, color: C.textMuted, background: "rgba(255,255,255,0.05)", padding: "2px 6px", borderRadius: 4 }}>{a.category}</span>
                    </div>
                    <div style={{ fontSize: 11, color: C.green6, marginTop: 4 }}>💊 {a.dose}</div>
                    <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2 }}>↳ {a.why}</div>
                  </div>
                ))}
              </div>
            )}

            {/* ── MYCÉLIUM ── */}
            {activeTab === "myco" && (
              <div style={S.section}>
                <div style={S.secTitle}>🍄 Réseau mycélien — L'Internet du Sol</div>
                <MyceliumTimeline
                  timeline={plan.myceliumNetwork?.timeline}
                  connectionScore={plan.myceliumNetwork?.connectionScore || 0}
                />
                {/* Espèces fongiques */}
                {plan.myceliumNetwork?.species?.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.mycoLight, marginBottom: 6 }}>Espèces recommandées :</div>
                    {plan.myceliumNetwork.species.map((sp, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 11 }}>
                        <span style={{ color: C.textPrimary, fontStyle: "italic" }}>{sp.name}</span>
                        <span style={{ color: C.textMuted }}>{sp.source}</span>
                      </div>
                    ))}
                  </div>
                )}
                {/* Boosters */}
                {plan.myceliumNetwork?.boosters?.map((b, i) => (
                  <div key={i} style={{ background: "rgba(142,36,170,0.06)", borderRadius: 8, padding: "8px 10px", marginTop: 8, borderLeft: `3px solid ${C.myco}` }}>
                    <div style={{ fontSize: 11, color: C.textPrimary, lineHeight: 1.4 }}>{b.action}</div>
                    <div style={{ fontSize: 10, color: C.green4, marginTop: 3 }}>📈 {b.impact}</div>
                  </div>
                ))}
                {/* Wood Wide Web */}
                {plan.myceliumNetwork?.woodWideWeb && (
                  <div style={{ marginTop: 12, padding: "10px 12px", background: "rgba(142,36,170,0.08)", borderRadius: 10, border: "1px solid rgba(142,36,170,0.12)" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.mycoLight }}>🌐 Wood Wide Web : {plan.myceliumNetwork.woodWideWeb.potential}</div>
                    <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 4, lineHeight: 1.5 }}>{plan.myceliumNetwork.woodWideWeb.detail}</div>
                  </div>
                )}
              </div>
            )}

            {/* ── ENGRAIS ── */}
            {activeTab === "fert" && (
              <div style={S.section}>
                <div style={S.secTitle}>🌿 Engrais naturels</div>
                {plan.fertilizers.map((f, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>🌿 {f.name}</div>
                    <div style={{ fontSize: 11, color: C.green4, marginTop: 4 }}>💊 {f.dose} · 📅 {f.timing}</div>
                    <div style={{ fontSize: 11, color: C.green5, marginTop: 3 }}>🧪 {f.nutrients}</div>
                    <div style={{ fontSize: 10, color: C.textSecondary, marginTop: 2 }}>↳ {f.why}</div>
                  </div>
                ))}
              </div>
            )}

            {/* ── ARBRES ── */}
            {activeTab === "trees" && (
              <div style={S.section}>
                <div style={S.secTitle}>🌳 Arbres agroforestiers recommandés</div>
                {plan.trees.map((t, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: "14px 16px", marginBottom: 10, borderLeft: `4px solid ${C.green2}` }}>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 700, color: C.green6 }}>🌳 {t.species}</div>
                    <div style={{ fontSize: 12, color: C.green4, marginTop: 2, fontWeight: 600 }}>{t.role}</div>
                    <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 6, lineHeight: 1.5 }}>{t.why}</div>
                    <div style={{ fontSize: 11, color: C.green4, marginTop: 4 }}>📏 {t.spacing}</div>
                    {t.myceliumLink && <div style={{ fontSize: 10, color: C.mycoLight, marginTop: 4, fontStyle: "italic" }}>🍄 {t.myceliumLink}</div>}
                    {t.guildNote && <div style={{ fontSize: 10, color: C.green5, marginTop: 3 }}>🌿 {t.guildNote}</div>}
                    {t.pruningNote && <div style={{ fontSize: 10, color: C.warn, marginTop: 3 }}>✂️ {t.pruningNote}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* ── ARBRES EXISTANTS ── */}
            {activeTab === "existing" && (
              <div style={S.section}>
                <div style={S.secTitle}>🏡 Vos arbres existants</div>
                {plan.existingTreeAdvice.length === 0 && (
                  <div style={{ fontSize: 12, color: C.green4 }}>Aucun arbre sélectionné — revenez à l'étape 4.</div>
                )}
                {plan.existingTreeAdvice.map((a, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: "14px 16px", marginBottom: 10, borderLeft: `4px solid ${C.earth2}` }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{a.icon} {a.tree}</div>
                    <div style={{ fontSize: 12, color: C.textPrimary, marginTop: 6, lineHeight: 1.5 }}>{a.advice}</div>
                    <div style={{ fontSize: 11, color: C.mycoLight, marginTop: 6, padding: "6px 8px", background: "rgba(142,36,170,0.06)", borderRadius: 6 }}>
                      🍄 {a.mycoAdvice}
                    </div>
                    <div style={{ fontSize: 10, color: C.warn, marginTop: 4 }}>✂️ {a.pruning}</div>
                  </div>
                ))}
              </div>
            )}

            {/* ── VENTS ── */}
            {activeTab === "wind" && (
              <div style={S.section}>
                <div style={S.secTitle}>🌬️ Disposition selon les vents</div>
                <WindDiagramSVG region={regionKey} windLayout={plan.windLayout} regionData={REGIONS[regionKey]} />
                <div style={{ marginTop: 14 }}>
                  {plan.windLayout.map((w, i) => (
                    <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px", marginBottom: 8, borderLeft: `4px solid ${C.water}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: C.infoLight }}>🌬️ {w.title}</div>
                        {w.priority && (
                          <span style={{
                            fontSize: 9, padding: "2px 8px", borderRadius: 10, fontWeight: 700,
                            background: w.priority === "URGENTE" ? "rgba(192,57,43,0.15)" : "rgba(255,255,255,0.05)",
                            color: w.priority === "URGENTE" ? C.danger : C.textMuted
                          }}>{w.priority}</span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: C.textPrimary, marginTop: 3 }}>{w.desc}</div>
                      <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 3 }}>{w.detail}</div>
                      <div style={{ fontSize: 10, color: C.waterLight, marginTop: 3, fontStyle: "italic" }}>📐 {w.orientation}</div>
                      {w.impactNote && <div style={{ fontSize: 10, color: C.green5, marginTop: 3 }}>📈 {w.impactNote}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── COUPES ── */}
            {activeTab === "pruning" && (
              <div style={S.section}>
                <div style={S.secTitle}>✂️ Calendrier de coupe optimale</div>
                {plan.pruningSchedule.map((p, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px", marginBottom: 8, borderLeft: `4px solid ${C.warn}` }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.warn }}>📅 {p.period}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.green5, marginTop: 3 }}>{p.action}</div>
                    <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 4, lineHeight: 1.5 }}>{p.detail}</div>
                    <div style={{ fontSize: 10, color: C.green4, marginTop: 3 }}>🌳 {p.trees}</div>
                    <div style={{ fontSize: 10, color: C.earth3, marginTop: 3 }}>♻️ Biomasse : {p.biomassUse}</div>
                    {p.moonTip && <div style={{ fontSize: 10, color: C.textMuted, marginTop: 3, fontStyle: "italic" }}>🌙 {p.moonTip}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* ── GUILDES ── */}
            {activeTab === "guilds" && (
              <div style={S.section}>
                <div style={S.secTitle}>🌿 Guildes de permaculture</div>
                {plan.permaculture?.guilds?.length === 0 && (
                  <div style={{ fontSize: 12, color: C.textMuted }}>Aucune guilde compatible avec votre combinaison région/sol.</div>
                )}
                {plan.permaculture?.guilds?.map((guild, i) => (
                  <GuildCard
                    key={guild.id || i}
                    guild={guild}
                    expanded={expandedGuild === (guild.id || i)}
                    onToggle={() => setExpandedGuild(expandedGuild === (guild.id || i) ? null : (guild.id || i))}
                  />
                ))}
                {/* Synergies agroforesterie ↔ permaculture */}
                {plan.permaculture?.synergiesWithAgroforestry?.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.green5, marginBottom: 8 }}>🔗 Synergies Agroforesterie ↔ Permaculture</div>
                    {plan.permaculture.synergiesWithAgroforestry.map((s, i) => (
                      <div key={i} style={{ background: "rgba(76,175,80,0.06)", borderRadius: 8, padding: "8px 10px", marginBottom: 6, borderLeft: `2px solid ${C.green3}` }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: C.green4 }}>{s.link}</div>
                        <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 2, lineHeight: 1.4 }}>{s.detail}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── COUVERTS ── */}
            {activeTab === "cover" && (
              <div style={S.section}>
                <div style={S.secTitle}>☘️ Couverts végétaux</div>
                {plan.permaculture?.coverCrops?.map((cc, i) => (
                  <CoverCropCard key={cc.id || i} coverCrop={cc} />
                ))}
              </div>
            )}

            {/* ── BIOCHAR ── */}
            {activeTab === "biochar" && (
              <div style={S.section}>
                <div style={S.secTitle}>🔥 Biochar & Compostage</div>
                <BiocharPanel biocharRec={plan.permaculture?.biochar} />
                {/* Compostage */}
                <div style={{ fontSize: 14, fontWeight: 700, color: C.green5, fontFamily: FONT_DISPLAY, marginTop: 14, marginBottom: 8 }}>
                  🪱 Systèmes de compostage
                </div>
                {plan.permaculture?.composting?.map((comp, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px", marginBottom: 8, borderLeft: `3px solid ${C.earth2}` }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{comp.icon} {comp.name}</div>
                    <div style={{ fontSize: 11, color: C.textPrimary, marginTop: 4, lineHeight: 1.4 }}>{comp.description}</div>
                    <div style={{ fontSize: 10, color: C.green4, marginTop: 3 }}>📊 {comp.applicationRate}</div>
                    <div style={{ fontSize: 10, color: C.mycoLight, marginTop: 3, fontStyle: "italic" }}>🍄 {comp.myceliumLink}</div>
                  </div>
                ))}
              </div>
            )}

            {/* ── TECHNIQUES RÉGÉNÉRATIVES ── */}
            {activeTab === "regen" && (
              <div style={S.section}>
                <div style={S.secTitle}>♻️ Techniques régénératives</div>
                {plan.permaculture?.techniques?.map((tech, i) => (
                  <RegenerativeTechCard key={i} tech={tech} />
                ))}
              </div>
            )}

            {/* ── CALENDRIER ── */}
            {activeTab === "calendar" && (
              <div style={S.section}>
                <div style={S.secTitle}>📅 Calendrier saisonnier unifié</div>
                <SeasonalCalendarView
                  calendar={plan.seasonalCalendar}
                  currentMonth={plan.currentMonth}
                />
              </div>
            )}

            {/* ── RENDEMENT ── */}
            {activeTab === "yield" && (
              <div style={S.section}>
                <div style={S.secTitle}>📈 Estimation de rendement</div>
                <div style={{
                  fontSize: 12, color: C.warn, marginBottom: 14,
                  padding: "10px 14px", background: "rgba(230,126,34,0.1)",
                  borderRadius: 10, border: "1px solid rgba(230,126,34,0.2)"
                }}>
                  ⚠️ Ces facteurs NE S'ADDITIONNENT PAS — ils interagissent. Le total est une fourchette englobante.
                </div>
                {plan.yieldGain.factors.map((f, i) => (
                  <div key={i} style={{ marginBottom: 16 }}>
                    <YieldBar min={f.min} max={f.max} label={f.label} />
                    <div style={{ fontSize: 9, color: C.textMuted, marginTop: 2, paddingLeft: 4, lineHeight: 1.4 }}>📚 {f.source}</div>
                    {f.caveat && <div style={{ fontSize: 10, color: C.warn, marginTop: 3, paddingLeft: 4 }}>⚠️ {f.caveat}</div>}
                  </div>
                ))}
                <div style={{ background: "rgba(76,175,80,0.15)", borderRadius: 12, padding: 16, marginTop: 16 }}>
                  <div style={{ fontSize: 10, color: C.green5, textAlign: "center", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>
                    Gain total réaliste (non additif)
                  </div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700, color: C.green4, textAlign: "center" }}>
                    +{plan.yieldGain.totalMin}% à +{plan.yieldGain.totalMax}%
                  </div>
                  <div style={{ fontSize: 11, color: C.green5, textAlign: "center", marginTop: 6 }}>
                    ⏱️ {plan.yieldGain.timeframe}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 14, lineHeight: 1.6, padding: "12px 14px", background: "rgba(0,0,0,0.15)", borderRadius: 10 }}>
                  {plan.yieldGain.note}
                </div>
                {plan.yieldGain.warnings?.map((w, i) => (
                  <div key={i} style={{ fontSize: 11, color: "#f5cba7", padding: "8px 12px", marginTop: 4, background: "rgba(230,126,34,0.08)", borderRadius: 8, borderLeft: `3px solid ${C.warn}` }}>
                    ⚠️ {w}
                  </div>
                ))}
              </div>
            )}

            {/* ── ACTIONS PRIORITAIRES ── */}
            {activeTab === "actions" && (
              <div style={S.section}>
                <div style={S.secTitle}>🎯 Plan d'action prioritaire</div>
                <ActionPlanView actions={plan.actionPlan} />
              </div>
            )}

            {/* ── BOUTON RESET ── */}
            <button style={{ ...S.btn, ...S.btnBack, marginTop: 12, width: "100%" }} onClick={reset}>
              🔄 Nouvelle planification
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
