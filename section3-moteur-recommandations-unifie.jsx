// ═══════════════════════════════════════════════════════════════════════════
// SECTION 3 — MOTEUR DE RECOMMANDATIONS UNIFIÉ
// ═══════════════════════════════════════════════════════════════════════════
//
// Ce fichier est le CERVEAU de l'application.
// Il fusionne :
//   - Section 1 : données climatiques, score de viabilité, mycélium, coupes
//   - Section 2 : guildes, couverts végétaux, biochar, compost, régénération
//   - v3 originale : arbres, amendements, engrais, disposition vents
//
// Le résultat : UNE SEULE fonction generateFullPlan() qui prend les entrées
// du fermier et génère un plan COMPLET avec toutes les recommandations.
//
// ARCHITECTURE :
// ─────────────
// generateFullPlan(soilKey, cropKey, regionKey, existingTrees, currentMonth)
//   ├── analyzeCompatibility()       → pH, eau, salinité
//   ├── calculateViabilityScore()    → score 0–100 (Section 1)
//   ├── generateAmendments()         → corrections sol
//   ├── generateMyceliumPlan()       → réseau fongique (Section 1)
//   ├── generateFertilizers()        → engrais naturels
//   ├── generateTreeRecommendations()→ arbres agroforestiers
//   ├── analyzeExistingTrees()       → conseils arbres existants
//   ├── generateWindLayout()         → disposition spatiale vents
//   ├── generatePruningSchedule()    → coupes optimales (Section 1)
//   ├── generatePermaculturePlan()   → guildes, couverts, biochar (Section 2)
//   ├── generateSeasonalCalendar()   → NOUVEAU : calendrier mensuel unifié
//   ├── generateWaterStrategy()      → NOUVEAU : gestion hydrique intégrée
//   ├── estimateYieldGain()          → rendement estimé (enrichi)
//   └── generateActionPlan()         → NOUVEAU : les 10 premières actions
//
// ═══════════════════════════════════════════════════════════════════════════

// Les imports viendraient de Section 1 et Section 2 dans une app réelle.
// Ici on référence les données par commentaire pour la lisibilité.
// import { CLIMATE_DATA, SOIL_TYPES, CROPS, REGIONS, ... } from './section1';
// import { GUILDS, COVER_CROPS, BIOCHAR_GUIDE, ... } from './section2';


// ═══════════════════════════════════════════
// 1. ANALYSE DE COMPATIBILITÉ (améliorée)
// ═══════════════════════════════════════════

function analyzeCompatibility(soilKey, cropKey, regionKey, SOIL_TYPES, CROPS, CLIMATE_DATA) {
  const soil = SOIL_TYPES[soilKey];
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];
  const results = [];

  // ── pH ──
  const soilPh = { argileux:[6.5,7.5], limoneux:[6.0,7.0], sableux:[5.5,6.5], calcaire:[7.5,8.5], tourbeux:[4.0,5.5], laterite:[4.5,5.5], salin:[7.5,9.0] };
  const [sMin, sMax] = soilPh[soilKey];
  const [cMin, cMax] = crop.needs.ph;
  const phOverlap = Math.max(0, Math.min(sMax, cMax) - Math.max(sMin, cMin));
  const phMatch = phOverlap > 0.5 ? "bon" : phOverlap > 0 ? "ajustable" : "difficile";
  results.push({
    label: "pH",
    status: phMatch,
    detail: `Sol ${sMin}–${sMax} vs culture ${cMin}–${cMax}`,
    fix: phMatch === "difficile" ? (sMin > cMax ? "Acidifier avec soufre ou sulfate de fer" : "Chauler avec CaCO₃ ou dolomite") : null
  });

  // ── Eau ──
  if (soilKey === "sableux" && crop.needs.water === "élevé") {
    results.push({
      label: "Rétention d'eau",
      status: "difficile",
      detail: "Sol très drainant pour une culture exigeante en eau",
      fix: "Biochar (10–20 t/ha) + compost + mulch permanent = rétention ×2–3"
    });
  } else if (soilKey === "argileux" && crop.needs.water === "faible") {
    results.push({
      label: "Drainage",
      status: "ajustable",
      detail: "Sol lourd mais la culture tolère peu l'excès d'eau",
      fix: "Planches surélevées + BRF en surface + gypse pour floculer l'argile"
    });
  } else {
    results.push({
      label: "Hydrique",
      status: "bon",
      detail: "Bonne adéquation sol/besoin en eau"
    });
  }

  // ── Salinité ──
  if (soilKey === "salin") {
    results.push({
      label: "Salinité",
      status: "difficile",
      detail: "Toxicité saline — espèces halophytes recommandées",
      fix: "Gypse + lessivage + arbres halophytes (Tamarix, Atriplex) pour phytoremédiation progressive"
    });
  }

  // ── NOUVEAU : Température au semis ──
  const sowWindow = crop.sowingWindows?.[regionKey];
  if (sowWindow && climate) {
    const [sowStart, sowEnd] = sowWindow;
    let sowTemps = [];
    if (sowStart <= sowEnd) {
      for (let m = sowStart; m <= sowEnd; m++) sowTemps.push(climate.temp[m]);
    } else {
      for (let m = sowStart; m < 12; m++) sowTemps.push(climate.temp[m]);
      for (let m = 0; m <= sowEnd; m++) sowTemps.push(climate.temp[m]);
    }
    const avgTemp = sowTemps.reduce((a, b) => a + b, 0) / sowTemps.length;
    const [tMin, tMax] = crop.optimalGermTemp;
    const tempOk = avgTemp >= tMin && avgTemp <= tMax;
    results.push({
      label: "Température semis",
      status: tempOk ? "bon" : (avgTemp >= tMin - 5 ? "ajustable" : "difficile"),
      detail: `Moy. au semis : ${avgTemp.toFixed(1)}°C (optimal : ${tMin}–${tMax}°C)`,
      fix: !tempOk ? (avgTemp < tMin ? "Semis sous tunnel/voile ou décaler de 2–3 semaines" : "Pailler pour garder la fraîcheur du sol") : null
    });
  }

  // ── NOUVEAU : Vent ──
  if (climate) {
    const avgWind = climate.wind.reduce((a, b) => a + b, 0) / 12;
    const windOk = crop.windTolerance >= 0.5 || avgWind < 15;
    results.push({
      label: "Vent",
      status: windOk ? "bon" : (crop.windTolerance >= 0.3 ? "ajustable" : "difficile"),
      detail: `Vent moy. ${avgWind.toFixed(0)} km/h — tolérance ${crop.label} : ${(crop.windTolerance * 100).toFixed(0)}%`,
      fix: !windOk ? "Brise-vent PRIORITAIRE : haie perpendiculaire au vent dominant" : null
    });
  }

  // ── NOUVEAU : Mycorhization ──
  const isNonMyco = crop.companionMyco?.includes("Non-mycorhizien");
  if (isNonMyco) {
    results.push({
      label: "Mycorhizes",
      status: "ajustable",
      detail: `${crop.label} ne forme PAS de mycorhizes (Brassicacée ou Polygonacée)`,
      fix: "Alterner avec une culture mycorhizienne dans la rotation pour maintenir le réseau fongique"
    });
  } else {
    results.push({
      label: "Mycorhizes",
      status: soil.myceliumAffinity >= 0.6 ? "bon" : "ajustable",
      detail: `Affinité sol ${soil.label} : ${(soil.myceliumAffinity * 100).toFixed(0)}% — colonisation en ${soil.colonizationWeeks} semaines`,
      fix: soil.myceliumAffinity < 0.6 ? "Inoculer avec MA spécifiques + biochar = habitat protégé" : null
    });
  }

  return results;
}


// ═══════════════════════════════════════════
// 2. AMENDEMENTS DU SOL (enrichis)
// ═══════════════════════════════════════════

function generateAmendments(soilKey, cropKey, SOIL_TYPES, CROPS, BIOCHAR_GUIDE) {
  const soil = SOIL_TYPES[soilKey];
  const crop = CROPS[cropKey];
  const amendments = [];

  // pH corrections (de la v3)
  const soilPh = { argileux:[6.5,7.5], limoneux:[6.0,7.0], sableux:[5.5,6.5], calcaire:[7.5,8.5], tourbeux:[4.0,5.5], laterite:[4.5,5.5], salin:[7.5,9.0] };
  const [sMin, sMax] = soilPh[soilKey];
  const [cMin, cMax] = crop.needs.ph;
  const phOverlap = Math.max(0, Math.min(sMax, cMax) - Math.max(sMin, cMin));

  if (phOverlap <= 0.5) {
    if (sMin > cMax) amendments.push({ name: "Soufre élémentaire ou sulfate de fer", dose: "200–500 kg/ha", why: `Acidifier (pH ${sMin}–${sMax} → ${cMin}–${cMax})`, priority: 1, category: "pH" });
    if (sMax < cMin) amendments.push({ name: "Chaux agricole (CaCO₃) ou dolomite", dose: "2–5 t/ha", why: `Relever le pH (${sMin}–${sMax} → ${cMin}–${cMax})`, priority: 1, category: "pH" });
  }

  // Amendements par type de sol (de la v3 + enrichis)
  if (soilKey === "argileux") {
    amendments.push({ name: "BRF (Bois Raméal Fragmenté)", dose: "80–120 m³/ha", why: "Décompacter, stimuler les champignons, aérer. Le BRF est le CARBURANT préféré du mycélium saprophyte.", priority: 1, category: "structure" });
    amendments.push({ name: "Gypse agricole (CaSO₄)", dose: "1–3 t/ha", why: "Floculer l'argile sans changer le pH. Améliore drainage + pénétration racinaire.", priority: 2, category: "structure" });
  }
  if (soilKey === "sableux") {
    amendments.push({ name: "Biochar activé", dose: BIOCHAR_GUIDE.applicationBySoil.sableux.dose, why: "CEC ×5–10, rétention eau ×2. Habitat stable pour le mycélium. " + BIOCHAR_GUIDE.applicationBySoil.sableux.effect, priority: 1, category: "CEC" });
    amendments.push({ name: "Argile bentonite + compost mature", dose: "2 t/ha bentonite + 15 t/ha compost", why: "Créer des complexes argilo-humiques qui retiennent eau et nutriments. Le compost inocule le mycélium.", priority: 1, category: "CEC" });
  }
  if (soilKey === "calcaire") {
    amendments.push({ name: "Compost acide (résineux/chêne)", dose: "10–15 t/ha", why: "Abaisser le pH localement. Le compost de résineux a un C/N élevé qui favorise les champignons vs bactéries.", priority: 2, category: "pH" });
    amendments.push({ name: "Chélate de fer (EDDHA)", dose: "20–50 kg/ha", why: "Prévenir la chlorose ferrique. Les MA peuvent aussi solubiliser le Fe, mais le chélate agit plus vite.", priority: crop.needs.ph[1] < 7.5 ? 1 : 3, category: "nutrition" });
  }
  if (soilKey === "tourbeux") {
    amendments.push({ name: "Dolomite (CaMg(CO₃)₂)", dose: "3–6 t/ha", why: "Corriger l'acidité extrême + apporter Mg. Le magnésium est essentiel à la photosynthèse.", priority: 1, category: "pH" });
    amendments.push({ name: "Drainage + planches surélevées", dose: "Fossés tous les 10–15 m", why: "Gérer la saturation : le mycélium a besoin d'oxygène. Sol noyé = anaérobie = mort des MA.", priority: 1, category: "structure" });
  }
  if (soilKey === "laterite") {
    amendments.push({ name: "Phosphate naturel (roche phosphatée)", dose: "500–1000 kg/ha", why: "Compenser la fixation du P par Fe/Al. Les MA sont ESSENTIELLES pour solubiliser ce phosphate.", priority: 1, category: "nutrition" });
    amendments.push({ name: "Biochar activé + compost", dose: BIOCHAR_GUIDE.applicationBySoil.laterite.dose + " biochar + 15 t/ha compost", why: "Remonter pH, augmenter MO, créer un habitat fongique. " + BIOCHAR_GUIDE.applicationBySoil.laterite.effect, priority: 1, category: "CEC" });
  }
  if (soilKey === "salin") {
    amendments.push({ name: "Gypse + lessivage contrôlé", dose: "3–5 t/ha gypse + 200mm eau d'irrigation", why: "Le gypse déplace le sodium (Na⁺ → Ca²⁺). Le lessivage évacue les sels hors de la zone racinaire.", priority: 1, category: "salinité" });
    amendments.push({ name: "Mulch organique épais", dose: "15–20cm d'épaisseur", why: "Réduit l'évaporation qui remonte les sels en surface. Protège le mycélium halotolérant.", priority: 1, category: "salinité" });
  }

  // NOUVEAU : Biochar pour tous les sols (adapté)
  if (soilKey !== "sableux" && soilKey !== "laterite") {
    const biocharRec = BIOCHAR_GUIDE.applicationBySoil[soilKey];
    if (biocharRec) {
      amendments.push({
        name: "Biochar activé (co-composté)",
        dose: biocharRec.dose,
        why: `Priorité ${biocharRec.priority}. ${biocharRec.effect} Séquestre ${BIOCHAR_GUIDE.carbonSequestration.split('.')[0]}.`,
        priority: biocharRec.priority.includes("TRÈS HAUTE") || biocharRec.priority.includes("HAUTE") ? 1 : 3,
        category: "carbone"
      });
    }
  }

  // Toujours recommander l'analyse de sol
  amendments.push({ name: "Analyse de sol complète (labo)", dose: "1 analyse / 5 ha", why: "Valider pH, CEC, MO%, P, K, Ca, Mg, oligos, texture AVANT tout apport. Sans données, on travaille à l'aveugle.", priority: 1, category: "diagnostic" });

  return amendments.sort((a, b) => a.priority - b.priority);
}


// ═══════════════════════════════════════════
// 3. ENGRAIS NATURELS (enrichis avec timing saisonnier)
// ═══════════════════════════════════════════

function generateFertilizers(soilKey, cropKey, regionKey, SOIL_TYPES, CROPS, CLIMATE_DATA, MONTH_NAMES_FULL) {
  const soil = SOIL_TYPES[soilKey];
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];
  const fertilizers = [];

  const isLegume = crop.cat === "Légumineuse";
  const needsN = ["Céréale", "Maraîchage", "Industrielle", "Tubercule", "Industrielle tropicale", "Tubercule tropical"].includes(crop.cat);
  const needsK = soilKey === "sableux" || soilKey === "tourbeux";

  // Timing adapté à la fenêtre de semis
  const sowWindow = crop.sowingWindows?.[regionKey];
  const sowMonth = sowWindow ? MONTH_NAMES_FULL[sowWindow[0]] : "avant semis";
  const preSowMonth = sowWindow ? MONTH_NAMES_FULL[(sowWindow[0] - 1 + 12) % 12] : "1 mois avant";

  if (needsN && !isLegume) {
    fertilizers.push({
      name: "Purin d'ortie fermenté",
      dose: "Dilué 1:10, 200–300 L/ha",
      timing: `Pendant la croissance végétative (à partir de ${sowMonth}), toutes les 2 semaines`,
      nutrients: "N, Fe, Si",
      why: `Azote foliaire + silice (renforce les parois cellulaires de ${crop.label} contre le vent et les maladies)`,
      category: "azote"
    });
    fertilizers.push({
      name: "Farine de plume ou corne broyée",
      dose: "300–600 kg/ha",
      timing: `Incorporer en ${preSowMonth} — libération progressive 3–6 mois`,
      nutrients: "N (13–15%)",
      why: "Azote organique lent = pas de lessivage, nourrit le mycélium en même temps",
      category: "azote"
    });
  }

  if (soilKey === "laterite" || soilKey === "calcaire" || crop.needs.depth === "60cm" || crop.needs.depth === "80cm") {
    fertilizers.push({
      name: "Poudre d'os / phosphate naturel broyé",
      dose: "300–500 kg/ha",
      timing: "Avant plantation, renouveler tous les 3 ans. Les MA solubilisent le phosphate pour vous.",
      nutrients: "P, Ca",
      why: "Phosphore pour l'enracinement profond. En sol latéritique/calcaire, le P est bloqué — les mycorhizes le libèrent.",
      category: "phosphore"
    });
  }

  if (needsK) {
    fertilizers.push({
      name: "Cendres de bois (non traité)",
      dose: "500–1000 kg/ha",
      timing: "Automne — les pluies incorporent le potassium. Source : cendres de la taille agroforestière.",
      nutrients: "K (5–10%), Ca, Mg, oligos",
      why: `Potasse + alcalinisation légère pour sol ${soil.label.toLowerCase()}`,
      category: "potasse"
    });
    fertilizers.push({
      name: "Vinasse de betterave",
      dose: "1–3 t/ha",
      timing: `Printemps (${sowMonth}) — potasse rapidement assimilable`,
      nutrients: "K, N",
      why: "Boost de croissance rapide + nourriture pour les bactéries du sol",
      category: "potasse"
    });
  }

  // Universel
  fertilizers.push({
    name: "Compost mature (C/N < 15)",
    dose: "10–20 t/ha",
    timing: `${preSowMonth} ou automne — le compost a besoin de 4–8 semaines pour être intégré par la vie du sol`,
    nutrients: "MO, N, P, K, oligos, micro-organismes",
    why: "FONDATION de la fertilité. Nourrit le mycélium, les vers, les bactéries. Le sol vivant nourrit la plante.",
    category: "base"
  });

  fertilizers.push({
    name: "Thé de compost aéré (TCA)",
    dose: "100–200 L/ha au sol, 50 L/ha en foliaire (dilué 1:5)",
    timing: "Toutes les 3 semaines pendant la croissance. Appliquer le matin ou le soir.",
    nutrients: "Microbiome vivant (10⁸ UFC/mL), enzymes, acides humiques",
    why: "Inoculation massive de micro-organismes bénéfiques. Booste le réseau mycorhizien ET la défense foliaire.",
    category: "biologique"
  });

  if (isLegume) {
    fertilizers.push({
      name: `Pas d'azote ajouté — ${crop.label} fixe le sien`,
      dose: "—",
      timing: "—",
      nutrients: `N auto-fixé via ${crop.companionMyco.find(m => m.includes("rhizobium") || m.includes("Rhizobium") || m.includes("Brady")) || "Rhizobium"} : 50–200 kg N/ha/an`,
      why: "Ajouter de l'azote INHIBE la nodulation. Laissez la symbiose travailler. Co-inoculer MA + Rhizobium = +30–60% de fixation.",
      category: "azote"
    });
  }

  // NOUVEAU : Engrais vert de couverture comme source de N
  fertilizers.push({
    name: "Engrais vert (couvert de légumineuses)",
    dose: "Semé entre les cycles — biomasse 5–15 t MS/ha",
    timing: "Semer dès la récolte, détruire 3 semaines avant le semis suivant (roulage, pas labour)",
    nutrients: "N fixé : 60–150 kg/ha (vesce, trèfle, mucuna selon la région)",
    why: "L'azote le moins cher et le plus durable. Le couvert nourrit aussi le mycélium entre les cultures — le réseau survit.",
    category: "biologique"
  });

  return fertilizers;
}


// ═══════════════════════════════════════════
// 4. ARBRES AGROFORESTIERS (enrichis avec synergies permaculture)
// ═══════════════════════════════════════════

function generateTreeRecommendations(soilKey, cropKey, regionKey, existingTrees, CROPS, REGIONS) {
  const crop = CROPS[cropKey];
  const region = REGIONS[regionKey];
  const isTropical = ["afrique_o", "afrique_c", "asie_se", "amerique_c"].includes(regionKey);
  const isTemperate = ["quebec", "prairies", "france_n"].includes(regionKey);
  const isMed = ["france_s", "moyen_orient"].includes(regionKey);
  const isArid = ["moyen_orient", "afrique_o"].includes(regionKey);
  const needsShade = crop.needs.sun.includes("ombre");
  const treeRecs = [];

  if (isTropical) {
    treeRecs.push({
      species: "Faidherbia albida",
      role: "Fixateur N₂ — phénologie inversée",
      why: `Perd ses feuilles en saison des pluies → ZÉRO compétition lumineuse avec ${crop.label}. Fixe 40–80 kg N/ha/an. Litière riche en N tombe en saison sèche = mulch naturel.`,
      spacing: "15–20 m (≈25–40 arbres/ha)",
      myceliumLink: "MA (Glomus etunicatum) forment un réseau commun avec les céréales. Hydraulic lift en saison sèche.",
      guildNote: "Centre de la guilde sahélienne (Section 2). Mil + Niébé + Faidherbia = système complet.",
      pruningNote: "NE PAS tailler en saison des pluies. Élaguer branches mortes en saison sèche uniquement."
    });
    treeRecs.push({
      species: "Gliricidia sepium",
      role: "Fixateur N₂ + biomasse de mulch",
      why: "5–10 t/ha/an de mulch azoté via chop & drop. Excellent tuteur vivant pour haricot, igname, poivrier.",
      spacing: "4–6 m en haie intercalaire",
      myceliumLink: "Double symbiose Rhizobium + MA. La biomasse choppée nourrit le mycélium saprophyte → libération N lente.",
      guildNote: "Élément clé de la guilde café (Section 2) comme strate intermédiaire.",
      pruningNote: "Chop & drop 2–3×/an en début de saison sèche. Couper à 1m — repousse vigoureuse."
    });
    treeRecs.push({
      species: "Moringa oleifera",
      role: "Multi-usage + nutrition humaine",
      why: "Croissance ultra-rapide (3–5m en 1 an). Feuilles = superfood (25% protéines, fer, vitamines A/C). Biomasse = engrais vert puissant.",
      spacing: "3–4 m (intensif pour feuilles) ou 6–8 m (pour graines)",
      myceliumLink: "Forme des MA. Son système racinaire profond ramène l'eau et les nutriments en surface.",
      guildNote: "S'intègre dans toute guilde tropicale comme strate intermédiaire rapide.",
      pruningNote: "Couper à 1–1.5m tous les 45 jours pour production de feuilles. La biomasse = mulch ou engrais liquide."
    });
    if (needsShade) {
      treeRecs.push({
        species: "Inga edulis (Inga)",
        role: "Canopée d'ombrage + fixation N₂",
        why: `Ombrage filtré parfait pour ${crop.label} (${crop.needs.sun}). Fixe 40–60 kg N/ha/an. Gousses comestibles (pulpe sucrée).`,
        spacing: "8–12 m",
        myceliumLink: "MA denses. Le réseau fongique de l'Inga se connecte à celui du café/cacao → transfert N direct.",
        guildNote: "Canopée de la guilde caféière (Section 2).",
        pruningNote: "Maintenir 40–60% d'ombrage. Élaguer les branches basses pour faciliter la récolte du café/cacao."
      });
    }
  }

  if (isTemperate) {
    treeRecs.push({
      species: "Aulne glutineux (Alnus glutinosa)",
      role: "Fixateur N₂ + bois d'œuvre",
      why: "Fixe 40–300 kg N/ha/an via Frankia (actinomycète). Compatible sols humides. Bois pour menuiserie, manches d'outils.",
      spacing: "8–12 m dans le rang d'arbres",
      myceliumLink: "DOUBLE mycorhization : ecto + MA. L'aulne est un 'hub' qui connecte le réseau ectomycorhizien des arbres forestiers au réseau MA des cultures. Pont biologique.",
      guildNote: "Fixateur d'azote de la guilde tempérée en allées (Section 2). Remplace l'engrais azoté.",
      pruningNote: "Taille de formation hivernale. Recéper tous les 5–7 ans pour biomasse = BRF azoté."
    });
    treeRecs.push({
      species: "Noyer hybride (Juglans × intermedia)",
      role: "Bois d'œuvre noble + noix",
      why: `Bois parmi les plus précieux (2000–5000€/m³ à maturité, 30–40 ans). ⚠️ JUGLONE : toxique pour tomates, pommes de terre, luzerne. Compatible ${["ble","mais","soja","haricot","orge","avoine"].includes(cropKey) ? crop.label : "céréales et légumineuses"}.`,
      spacing: "12–15 m entre noyers, rangs espacés de 24–36 m",
      myceliumLink: "Ectomycorhizes (Tuber spp. — POTENTIEL TRUFFIER sur sol calcaire !). Le réseau ecto du noyer coexiste avec le réseau MA des cultures.",
      guildNote: "Arbre de rente de la guilde tempérée (Section 2). Capital sur pied + noix.",
      pruningNote: "Élagage de formation ANNUEL les 10–15 premières années (Déc–Fév). Objectif : fût droit 4–6m."
    });
    treeRecs.push({
      species: "Éléagnus (Elaeagnus × ebbingei)",
      role: "Fixateur N₂ + brise-vent persistant",
      why: "Persistant toute l'année = brise-vent hivernal. Fixe N via Frankia. Fruits comestibles (confiture). Mellifère.",
      spacing: "2–3 m en haie dans le rang d'arbres",
      myceliumLink: "MA compatibles. Ses racines fixatrices enrichissent le sol en N → le mycélium redistribue aux cultures voisines.",
      guildNote: "Arbuste fixateur de la guilde tempérée. Remplit le vide entre les grands arbres.",
      pruningNote: "Taille de haie 1–2×/an (fin d'été). La biomasse = mulch persistant."
    });
    if (regionKey === "quebec") {
      treeRecs.push({
        species: "Épinette blanche (Picea glauca)",
        role: "Brise-vent persistant nordique",
        why: "Rustique jusqu'à -45°C. Persistant = protection 365 jours. Réduit les vents d'hiver de 50–60%. Neige retenue au pied = humidité printanière.",
        spacing: "3–4 m en rangée côté vent dominant (NO)",
        myceliumLink: "Ectomycorhizes (Suillus, Rhizopogon). Le réseau ecto des conifères est le plus ancien et le plus stable — il survit aux hivers les plus rudes.",
        guildNote: "Brise-vent de la guilde tempérée nordique.",
        pruningNote: "NE PAS tailler la flèche terminale. Élaguer uniquement les branches basses mortes."
      });
    }
  }

  if (isMed) {
    treeRecs.push({
      species: "Caroubier (Ceratonia siliqua)",
      role: "Fixateur N₂ + fruit (gousses)",
      why: "Tolérant sécheresse extrême. Ombrage léger. Gousses = alimentation animale + farine de caroube (industrie). Longévité 200+ ans.",
      spacing: "10–15 m",
      myceliumLink: "MA bien développées en sol calcaire. Son réseau mycorhizien étend la zone d'absorption hydrique ×50 — crucial en sécheresse.",
      guildNote: "S'intègre dans la guilde olivier (Section 2) comme strate complémentaire.",
      pruningNote: "Taille minimale — le caroubier est autonome. Élaguer les branches mortes en automne."
    });
    treeRecs.push({
      species: "Amandier (Prunus dulcis)",
      role: "Fruitier + brise-vent décoratif",
      why: "Adapté sols calcaires et secs. Floraison précoce (Fév) = nourriture abeilles. Amandes = revenu élevé.",
      spacing: "6–8 m",
      myceliumLink: "MA compatibles. En sol calcaire, les MA solubilisent le P et le Fe pour l'amandier — rendement amandes +20–30% avec inoculation.",
      guildNote: "Arbre fruitier de la guilde méditerranéenne. Associer avec lavande + trèfle souterrain.",
      pruningNote: "Taille de fructification post-récolte (Oct). Supprimer le bois mort et les rameaux verticaux (gourmands)."
    });
  }

  if (isArid) {
    treeRecs.push({
      species: "Acacia tortilis (Vachellia tortilis)",
      role: "Fixateur N₂ + brise-vent désertique",
      why: "Résiste sécheresse EXTRÊME (100mm pluie/an). Ombrage filtré en canopée. Enrichit le sol : +300% MO sous la canopée vs plein champ.",
      spacing: "15–25 m (naturellement épars)",
      myceliumLink: "MA halotolérantes. Réseau fongique profond (5m+) qui remonte l'eau par hydraulic lift — les cultures à proximité bénéficient de cette eau gratuite.",
      guildNote: "Centre de l'écosystème sahélien. Tout pousse mieux sous un Acacia.",
      pruningNote: "NE PAS tailler — chaque feuille compte en zone aride. Récolter uniquement les gousses tombées (fourrage)."
    });
    treeRecs.push({
      species: "Jujubier (Ziziphus mauritiana)",
      role: "Fruit + fourrage + haie défensive",
      why: "Tolérance salinité et sécheresse. Fruits nutritifs (vitamine C ×20 vs orange). Épines = clôture naturelle contre le bétail.",
      spacing: "8–12 m (arbre) ou 2–3 m (haie)",
      myceliumLink: "MA tolérantes au sel. Le jujubier est un des rares arbres dont le réseau fongique fonctionne en sol salin.",
      guildNote: "Haie productive en zone aride. Fruits + brise-vent + clôture naturelle.",
      pruningNote: "Tailler en haie pour densifier la barrière. La biomasse de taille = fourrage caprin."
    });
  }

  return treeRecs;
}


// ═══════════════════════════════════════════
// 5. CONSEILS ARBRES EXISTANTS (enrichis mycélium)
// ═══════════════════════════════════════════

function analyzeExistingTrees(existingTrees, cropKey, regionKey, CROPS, EXISTING_TREES) {
  const crop = CROPS[cropKey];
  const advice = [];

  existingTrees.forEach(tId => {
    const treeData = EXISTING_TREES.find(t => t.id === tId);
    if (!treeData) return;

    const baseAdvice = {
      aucun: {
        advice: "Planter les arbres recommandés dès la première année. Protéger les jeunes plants (gaines, clôtures). Prévoir 3–5 ans avant les bénéfices agroforestiers complets.",
        mycoAdvice: "Inoculer directement les semences et les plants avec des MA. Sans arbres existants, il n'y a PAS de réseau fongique mature — il faut le construire de zéro. Le biochar accélère la colonisation.",
        pruning: "Pas d'arbres → pas de taille. Concentrer l'effort sur la plantation et la protection des jeunes plants."
      },
      feuillus_temp: {
        advice: "Conserver et intégrer. Élaguer à 2–3m pour limiter l'ombrage. Les feuilles mortes = mulch naturel riche (C/N ≈30–60).",
        mycoAdvice: "TRÉSOR : ces arbres ont un réseau ectomycorhizien MATURE. Plantez vos cultures DANS la zone d'influence racinaire (rayon ≈ projection du houppier). Le réseau fongique existant va se connecter aux racines de vos cultures.",
        pruning: "Taille de formation hivernale (Déc–Fév). BRF des branches = stimulant mycélien n°1."
      },
      coniferes: {
        advice: "Excellents brise-vent. ⚠️ Aiguilles = acidification sol (pH -0.5 à -1.0). Bon pour bleuets, framboises. Espacer la culture à 3–5m du rang.",
        mycoAdvice: "Réseau ectomycorhizien spécialisé (Suillus, Rhizopogon). Ce réseau ne se connecte PAS directement aux cultures annuelles (qui ont des MA), MAIS il prépare le sol et nourrit la biodiversité fongique.",
        pruning: "NE PAS écimer. Élaguer uniquement les branches basses mortes. La forme conique = brise-vent optimal."
      },
      fruitiers_temp: {
        advice: "Intégrer au système multi-strate. Intercaler cultures basses entre les rangs. Mulcher au pied (BRF). Inoculer les racines avec MA → production fruitière +20–40%.",
        mycoAdvice: "Les fruitiers ont des MA COMPATIBLES avec les cultures annuelles. Le réseau fongique est déjà en place — vos cultures vont s'y connecter naturellement. Ne pas labourer entre les rangs !",
        pruning: "Taille de fructification annuelle. Le bois de taille = BRF parfait pour le mulch et le biochar."
      },
      haie: {
        advice: "Conserver et enrichir ! Ajouter des fixateurs (éléagnus, aulne crispé). La haie réduit le vent de 40–60% sur 10× sa hauteur.",
        mycoAdvice: "La haie est un CORRIDOR biologique pour le mycélium. Les hyphes fongiques voyagent le long de la haie d'un arbre à l'autre, puis s'étendent vers la parcelle. Plus la haie est diversifiée, plus le réseau est riche.",
        pruning: "Tailler 1 côté/an en alternance. Ne PAS raser — maintenir 40–50% de porosité."
      },
      tropicaux: {
        advice: "Étage supérieur de l'agroforêt. Ajouter des fixateurs N en sous-étage. Biomasse de taille = mulch azoté.",
        mycoAdvice: "Réseau MA tropical dense et actif 365 jours/an. C'est le réseau le plus productif au monde — les forêts tropicales survivent GRÂCE à leur mycélium qui recycle 100% des nutriments.",
        pruning: "Chop & drop en début de saison sèche. La biomasse au sol conserve l'humidité pour le mycélium."
      },
      fixateurs: {
        advice: "Excellent atout ! Couper les branches basses = mulch azoté (chop & drop). Planter la culture sous leur influence racinaire. Réduire les apports azotés de 30–50%.",
        mycoAdvice: "DOUBLE SYMBIOSE (Frankia/Rhizobium + MA) = superchargeur. L'azote fixé voyage via le réseau mycorhizien vers les cultures voisines. Documenté : jusqu'à 20% de l'N fixé transféré aux voisins via les hyphes.",
        pruning: "Recéper tous les 3–5 ans. La repousse vigoureuse fixe PLUS d'azote que l'arbre mature (activité Frankia accrue)."
      },
      brise_vent: {
        advice: "NE PAS TOUCHER. Renforcer avec 2e rangée arbustive. Orienter rangs de culture parallèlement. Zone protégée = 10–15× hauteur.",
        mycoAdvice: "Le brise-vent est aussi un corridor fongique linéaire. Le mycélium s'étend PERPENDICULAIREMENT au brise-vent vers la parcelle. Plus le brise-vent est ancien, plus le réseau est profond et connecté.",
        pruning: "Entretien minimal tous les 3–5 ans. Branches mortes uniquement. Maintenir la porosité 40–50%."
      }
    };

    const advice_data = baseAdvice[tId];
    if (advice_data) {
      advice.push({
        tree: treeData.label,
        icon: treeData.icon,
        advice: advice_data.advice,
        mycoAdvice: advice_data.mycoAdvice,
        pruning: advice_data.pruning,
        mycoNetwork: treeData.mycoNetwork || ""
      });
    }
  });

  return advice;
}


// ═══════════════════════════════════════════
// 6. DISPOSITION SPATIALE VENTS (enrichie)
// ═══════════════════════════════════════════

function generateWindLayout(regionKey, cropKey, existingTrees, REGIONS, CROPS, CLIMATE_DATA) {
  const region = REGIONS[regionKey];
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];
  const layout = [];
  const needsShade = crop.needs.sun.includes("ombre");
  const hasBriseVent = existingTrees.includes("brise_vent");

  // Brise-vent
  layout.push({
    title: hasBriseVent ? "Renforcer le brise-vent existant" : "Haie brise-vent à créer",
    desc: `Perpendiculaire aux vents dominants (${region.wind})`,
    detail: hasBriseVent
      ? "Ajouter une rangée arbustive complémentaire. Vérifier la perméabilité (40–50%). Combler les trous avec des espèces persistantes."
      : "3 strates : herbacée (1m), arbustive (2–4m), arborée (8m+). Perméabilité 40–50% = CRUCIAL (un mur opaque crée des turbulences pires que pas de brise-vent).",
    orientation: `Face ${region.windDominant || region.wind.split("(")[0].trim()}`,
    priority: crop.windTolerance < 0.4 ? "URGENTE" : "recommandée",
    // NOUVEAU : impact chiffré
    impactNote: `Réduction du vent de 50–70% dans la zone protégée (2–15× la hauteur du brise-vent). Pour ${crop.label} (tolérance ${(crop.windTolerance * 100).toFixed(0)}%), cela signifie : ${crop.windTolerance < 0.3 ? "survie de la culture" : crop.windTolerance < 0.5 ? "gain de rendement +10–20%" : "confort de croissance"}.`
  });

  // Orientation des rangs
  layout.push({
    title: "Rangs agroforestiers",
    desc: Math.abs(region.lat) > 40 ? "Orientation Nord-Sud (ensoleillement homogène)" : "Orientation Est-Ouest (zone tropicale — ombre répartie)",
    detail: `Espacement inter-rang : ${needsShade ? "8–12 m (culture d'ombre)" : "24–36 m (plein soleil, mécanisable)"}. Élagage à 2m+ les 5 premières années pour maximiser la lumière au sol.`,
    orientation: Math.abs(region.lat) > 40 ? "N–S" : "E–O",
    priority: "structurelle",
    impactNote: `En orientation ${Math.abs(region.lat) > 40 ? "N–S" : "E–O"}, l'ombre des arbres se déplace uniformément au cours de la journée → toutes les cultures reçoivent la même quantité de lumière.`
  });

  // Zone tampon
  layout.push({
    title: "Zone tampon au vent",
    desc: "Bande enherbée 3–5 m côté vent dominant",
    detail: "Protège les semis, réduit l'érosion éolienne 50–80%, corridor pollinisateurs. Semer trèfle + graminées permanentes.",
    orientation: `Côté ${region.windDominant || region.wind.split("→")[0].split("(")[0].trim()}`,
    priority: "recommandée",
    impactNote: "La bande enherbée est aussi un corridor pour le mycélium — elle connecte le brise-vent au champ."
  });

  // Zone aride : techniques spécifiques
  const isArid = ["moyen_orient", "afrique_o"].includes(regionKey);
  const isMed = regionKey === "france_s";
  if (isArid || isMed) {
    layout.push({
      title: "Demi-lunes / Zaï",
      desc: "Micro-bassins orientés face à la pente",
      detail: "Concentrent l'eau au pied des arbres. Espacement 2–3 m. Le compost dans le zaï = inoculum fongique concentré.",
      orientation: "Face à la pente (ouverture vers l'amont)",
      priority: isArid ? "URGENTE" : "recommandée",
      impactNote: "Chaque zaï concentre l'eau de ruissellement de 3–5 m² → la plante reçoit 3–5× plus d'eau qu'en plein champ."
    });
  }

  // NOUVEAU : positionnement du biochar dans le paysage
  layout.push({
    title: "Zones de biochar concentré",
    desc: "Appliquer le biochar dans les zones les plus stressées",
    detail: "Priorité : 1) Ligne de plantation des arbres (trou de plantation enrichi). 2) Bande à 1–3m sous le vent du brise-vent (zone la plus sèche). 3) Zones de compaction (passages d'engins).",
    orientation: "Sous le vent + ligne d'arbres",
    priority: "optimisation",
    impactNote: "Concentrer le biochar là où le sol souffre le plus = impact maximum avec dose minimale."
  });

  return layout;
}


// ═══════════════════════════════════════════
// 7. CALENDRIER SAISONNIER UNIFIÉ (NOUVEAU)
// ═══════════════════════════════════════════
//
// UN SEUL calendrier qui dit au fermier QUOI FAIRE chaque mois.
// Fusionne : semis, taille, couverts, compost, inoculation.

function generateSeasonalCalendar(soilKey, cropKey, regionKey, existingTrees, CROPS, CLIMATE_DATA, MONTH_NAMES_FULL) {
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];
  const calendar = [];
  const sowWindow = crop.sowingWindows?.[regionKey];
  if (!sowWindow || !climate) return [];

  const [sowStart, sowEnd] = sowWindow;
  const harvestMonth = (sowEnd + Math.ceil(crop.harvestWeeks / 4)) % 12;
  const isTropical = ["afrique_o", "afrique_c", "asie_se", "amerique_c"].includes(regionKey);

  for (let m = 0; m < 12; m++) {
    const month = {
      month: MONTH_NAMES_FULL[m],
      monthIndex: m,
      temp: climate.temp[m],
      rain: climate.rain[m],
      wind: climate.wind[m],
      actions: []
    };

    // Période de semis
    const inSowWindow = sowStart <= sowEnd
      ? (m >= sowStart && m <= sowEnd)
      : (m >= sowStart || m <= sowEnd);

    if (inSowWindow) {
      month.actions.push({
        type: "semis",
        icon: "🌱",
        action: `Semer ${crop.label}`,
        detail: `Temp. sol : ${climate.temp[m]}°C (optimal ${crop.optimalGermTemp[0]}–${crop.optimalGermTemp[1]}°C). Inoculer les semences avec MA avant le semis.`,
        priority: 1
      });
    }

    // Récolte
    if (m === harvestMonth) {
      month.actions.push({
        type: "recolte",
        icon: "🫗",
        action: `Récolter ${crop.label}`,
        detail: `≈${crop.harvestWeeks} semaines après semis. Laisser les résidus AU SOL — ils nourrissent le mycélium.`,
        priority: 1
      });
    }

    // Couvert végétal — semer après récolte
    if (m === (harvestMonth + 1) % 12) {
      month.actions.push({
        type: "couvert",
        icon: "🌿",
        action: "Semer le couvert végétal",
        detail: isTropical
          ? "Mucuna (25 kg/ha) + Pois d'Angole (15 kg/ha). Le sol ne doit JAMAIS être nu."
          : "Seigle (60 kg) + Vesce (20 kg) + Phacélie (5 kg/ha). Couvrir avant l'hiver.",
        priority: 1
      });
    }

    // Compost — préparer avant le semis
    const preSowMonth = (sowStart - 2 + 12) % 12;
    if (m === preSowMonth) {
      month.actions.push({
        type: "compost",
        icon: "🪱",
        action: "Appliquer le compost mature",
        detail: "10–20 t/ha de compost (C/N < 15). Le sol a besoin de 4–8 semaines pour intégrer la matière organique avant le semis.",
        priority: 2
      });
    }

    // Thé de compost — pendant la croissance
    const inGrowing = climate.growingSeason[0] <= climate.growingSeason[1]
      ? (m >= climate.growingSeason[0] && m <= climate.growingSeason[1])
      : (m >= climate.growingSeason[0] || m <= climate.growingSeason[1]);
    if (inGrowing && climate.temp[m] > 10) {
      month.actions.push({
        type: "tca",
        icon: "🫖",
        action: "Thé de compost aéré (TCA)",
        detail: "100–200 L/ha au sol toutes les 3 semaines. Inoculation de micro-organismes bénéfiques.",
        priority: 3
      });
    }

    // Taille des arbres
    if (!isTropical && (m === 11 || m === 0 || m === 1)) {
      // Dormance hivernale — taille en zone tempérée
      if (!existingTrees.includes("aucun") && existingTrees.length > 0) {
        month.actions.push({
          type: "taille",
          icon: "✂️",
          action: "Taille de formation des arbres",
          detail: "Élaguer branches basses à 2–3m. BRF des branches = mulch pour les interrangs. Le mycélium est dormant — perturbation minimale.",
          priority: 2
        });
      }
    }
    if (isTropical && climate.rain[m] < 30 && climate.rain[(m + 1) % 12] < 30) {
      // Début de saison sèche — chop & drop tropical
      month.actions.push({
        type: "taille",
        icon: "✂️",
        action: "Chop & drop (fixateurs N₂)",
        detail: "Couper 50–70% des branches de Gliricidia, Leucaena, Moringa. Laisser la biomasse AU SOL → mulch qui conserve l'humidité pendant la saison sèche.",
        priority: 2
      });
    }

    // Biochar — appliquer en saison calme
    if ((isTropical && climate.rain[m] < 50) || (!isTropical && (m === 9 || m === 10))) {
      month.actions.push({
        type: "biochar",
        icon: "🔥",
        action: "Production & application de biochar",
        detail: "Pyrolyser le bois de taille (fosse Kon-Tiki). Activer le biochar en le trempant dans du purin/compost pendant 2–4 semaines. NE PAS appliquer brut.",
        priority: 3
      });
    }

    // Surveillance mycélium
    if (m === (sowStart + 2) % 12) {
      month.actions.push({
        type: "mycelium",
        icon: "🍄",
        action: "Vérifier la colonisation mycorhizienne",
        detail: "Déterrer délicatement une racine. Chercher les hyphes blancs (filaments fins) autour des racines. Si absent : ré-inoculer avec 10g de MA par plant.",
        priority: 3
      });
    }

    // Test bêche annuel
    if (m === 3 || m === 9) {
      month.actions.push({
        type: "diagnostic",
        icon: "🔬",
        action: "Test bêche + comptage vers de terre",
        detail: "Prélever un bloc de 20×20×20cm. Observer : structure (grumeleuse = bon), racines (profondes = bon), vers (objectif >150/m²), couleur (foncé = MO élevée), odeur (terre de forêt = bon).",
        priority: 3
      });
    }

    calendar.push(month);
  }

  return calendar;
}


// ═══════════════════════════════════════════
// 8. STRATÉGIE HYDRIQUE INTÉGRÉE (NOUVEAU)
// ═══════════════════════════════════════════
//
// Croise la pluviométrie régionale avec les besoins de la culture
// et recommande des solutions concrètes.

function generateWaterStrategy(soilKey, cropKey, regionKey, SOIL_TYPES, CROPS, CLIMATE_DATA) {
  const soil = SOIL_TYPES[soilKey];
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];
  if (!climate) return null;

  // Calculer le déficit/surplus hydrique
  const gs = climate.growingSeason;
  let growingRain = 0;
  let growingMonths = 0;
  if (gs[0] <= gs[1]) {
    for (let m = gs[0]; m <= gs[1]; m++) { growingRain += climate.rain[m]; growingMonths++; }
  } else {
    for (let m = gs[0]; m < 12; m++) { growingRain += climate.rain[m]; growingMonths++; }
    for (let m = 0; m <= gs[1]; m++) { growingRain += climate.rain[m]; growingMonths++; }
  }

  const deficit = crop.waterNeedMm - growingRain;
  const ratio = growingRain / crop.waterNeedMm;

  const strategy = {
    summary: "",
    deficit: deficit,
    ratio: ratio,
    techniques: [],
    soilSpecific: ""
  };

  if (ratio >= 1.2) {
    strategy.summary = `Surplus hydrique : ${growingRain}mm de pluie pour ${crop.waterNeedMm}mm de besoin. Gérer le DRAINAGE est la priorité.`;
    strategy.techniques.push(
      { name: "Planches surélevées", detail: "Surélever les zones de culture de 15–30cm pour éviter l'engorgement racinaire.", impact: "Drainage naturel par gravité" },
      { name: "Mulch drainant (BRF, paille)", detail: "Le mulch absorbe l'excès puis le libère lentement. Protège aussi de l'érosion par les fortes pluies.", impact: "Tampon hydrique" },
      { name: "Fossés de drainage biologique", detail: "Creuser des swales (fossés sur courbe de niveau) qui collectent l'excès et l'infiltrent lentement.", impact: "Redistribution de l'eau + recharge nappe" }
    );
  } else if (ratio >= 0.7) {
    strategy.summary = `Équilibre hydrique acceptable : ${growingRain}mm pour ${crop.waterNeedMm}mm. Optimiser la rétention.`;
    strategy.techniques.push(
      { name: "Mulch permanent (10–15cm)", detail: "Réduit l'évaporation de 30–50%. Le sol sous mulch reste humide 2–3 jours de plus.", impact: "Économie 30–50% eau" },
      { name: "Brise-vent", detail: `Le vent accélère l'évapotranspiration. Un brise-vent réduit l'ETP de 20–30% dans la zone abritée.`, impact: "Économie 20–30% eau" },
      { name: "Mycorhizes", detail: "Les hyphes MA explorent un volume de sol 100× supérieur aux racines seules. Elles trouvent l'eau dans les micropores inaccessibles aux racines.", impact: "Résistance sécheresse +30–50%" }
    );
  } else {
    strategy.summary = `DÉFICIT hydrique : ${growingRain}mm pour ${crop.waterNeedMm}mm (manque ${deficit}mm). Gestion de l'eau CRITIQUE.`;
    strategy.techniques.push(
      { name: "Zaï / demi-lunes", detail: "Concentrer chaque goutte de pluie au pied des plantes. Chaque zaï collecte l'eau de 3–5 m² de surface.", impact: "Eau utile ×3–5" },
      { name: "Biochar (10–20 t/ha)", detail: "Le biochar retient 5× son poids en eau. En sol sableux/latéritique, c'est transformateur.", impact: "Rétention eau ×2–3" },
      { name: "Mulch épais (15–20cm)", detail: "OBLIGATOIRE en zone sèche. Le sol nu perd 5–10mm/jour par évaporation. Sous mulch : 1–2mm/jour.", impact: "Économie 60–80% eau" },
      { name: "Keyline design", detail: "Distribuer l'eau de ruissellement uniformément sur toute la parcelle au lieu de la laisser se concentrer dans les points bas.", impact: "Infiltration +30–50%" },
      { name: "Arbres à hydraulic lift", detail: "Faidherbia, Acacia, noyer : leurs racines profondes REMONTENT l'eau des couches profondes vers la surface la nuit. Les cultures voisines en profitent.", impact: "Irrigation gratuite naturelle" },
      { name: "Collecte d'eau de pluie", detail: `Toiture → citerne → goutte-à-goutte. ${deficit}mm de déficit = ${(deficit * 10).toFixed(0)} m³/ha à compenser. Un toit de 100m² collecte ${Math.round(growingRain * 0.1)} m³/saison.`, impact: "Complément irrigation" }
    );
  }

  // Spécificités sol
  const soilWater = {
    sableux: "Sol sableux = eau file rapidement. Le biochar et l'argile bentonite sont ESSENTIELS pour retenir l'eau. Sans eux, chaque pluie traverse et les racines restent sèches.",
    argileux: "Sol argileux = retient bien l'eau MAIS risque d'engorgement. Le BRF crée des macropores qui permettent à l'eau de circuler sans noyer les racines. Le mycélium survit mieux dans un sol aéré.",
    limoneux: "Sol limoneux = équilibre idéal eau/air. Protéger la structure avec le mulch permanent — le battage (croûte de surface) est le principal risque.",
    calcaire: "Sol calcaire = drainage naturel bon. L'eau n'est pas le problème principal — c'est le pH qui bloque les nutriments. Les MA sont plus importantes que l'irrigation ici.",
    tourbeux: "Sol tourbeux = gorgé d'eau. DRAINER est la priorité. Les fossés tous les 10–15m + planches surélevées transforment un marécage en terre productive.",
    laterite: "Sol latéritique = bien drainé mais pauvre. L'eau passe mais n'emporte rien grâce à la structure. Le mulch conserve l'humidité de surface pour le mycélium.",
    salin: "Sol salin = l'évaporation remonte les sels en surface. Le mulch est VITAL pour briser ce cycle. Le lessivage contrôlé (200mm d'eau) déplace les sels hors de la zone racinaire."
  };
  strategy.soilSpecific = soilWater[soilKey] || "";

  return strategy;
}


// ═══════════════════════════════════════════
// 9. ESTIMATION DE RENDEMENT (enrichie permaculture)
// ═══════════════════════════════════════════

function estimateYieldGain(soilKey, cropKey, regionKey, existingTrees, permaPlan) {
  const isTropical = ["afrique_o", "afrique_c", "asie_se", "amerique_c"].includes(regionKey);
  const isDegradedSoil = soilKey === "sableux" || soilKey === "laterite" || soilKey === "salin";
  const hasBriseVent = existingTrees.includes("brise_vent") || existingTrees.includes("haie");
  const hasFixateurs = existingTrees.includes("fixateurs");
  const hasGuild = permaPlan?.guilds?.some(g => g.priority === 1);

  const factors = [];

  // Mycorhization
  factors.push({
    label: "Inoculation mycorhizienne (MA)",
    min: 5, max: 16,
    source: "Zhang et al. (2019) New Phytologist : +16% céréales en champ. Variable selon l'inoculant.",
    caveat: "80% des inoculants commerciaux = colonisation négligeable (Koziol et al. 2024). Privilégier souches locales."
  });

  // Brise-vent
  factors.push({
    label: "Effet brise-vent (zone protégée 2–15H)",
    min: 6, max: 23,
    source: "Kort (1988) : +12% maïs, +23% blé d'hiver. Moyenne champ entier ≈ +6–8% (Zheng 2016).",
    caveat: "Le gain s'applique à la zone sous le vent (2–15× hauteur arbres), pas à tout le champ."
  });

  // Agroforesterie intégrée
  factors.push({
    label: "Système agroforestier intégré (allées)",
    min: 0, max: 7,
    source: "Baier et al. (2023) Frontiers : +7% médiane (n=1215). Abebaw (2025) : jusqu'à +30% cas optimaux.",
    caveat: "Le rendement PEUT baisser si trop d'ombrage. Élagage et espacement = clé."
  });

  // Sol dégradé
  if (isDegradedSoil) {
    factors.push({
      label: "Correction sol dégradé (amendements + biochar + compost)",
      min: 10, max: 25,
      source: "Muchane et al. (2020) : +21% C organique, +13% N en tropiques. Biochar : +10–30% en sol pauvre (Jeffery et al. 2017).",
      caveat: "Plus le sol est dégradé, plus le gain est élevé. Sol déjà fertile = gain marginal."
    });
  } else {
    factors.push({
      label: "Amélioration structure du sol",
      min: 3, max: 10,
      source: "Brady & Weil. Effet indirect via MO, structure, vie biologique.",
      caveat: "Effet progressif sur 3–5 ans."
    });
  }

  // NOUVEAU : Bonus permaculture
  if (hasGuild) {
    factors.push({
      label: "Guilde de permaculture (associations bénéfiques)",
      min: 5, max: 20,
      source: "Trois Sœurs : +15–30% calories (Mt Pleasant 2016). Faidherbia : +50–200% mil (ICRAF). Variable selon la guilde.",
      caveat: "Le gain dépend fortement de la guilde et de la maturité du système."
    });
  }

  if (hasFixateurs) {
    factors.push({
      label: "Fixateurs d'azote existants",
      min: 8, max: 18,
      source: "Transfert N arbre→culture via mycorhizes : 10–20% de l'N fixé (He et al. 2009).",
      caveat: "Réduire les engrais azotés de 30–50% pour ne pas inhiber la fixation symbiotique."
    });
  }

  // Total réaliste (NON additif)
  let totalMin, totalMax;
  if (isDegradedSoil && isTropical && hasGuild) {
    totalMin = 20; totalMax = 40;
  } else if (isDegradedSoil && isTropical) {
    totalMin = 15; totalMax = 30;
  } else if (isDegradedSoil || isTropical) {
    totalMin = 10; totalMax = 25;
  } else if (hasGuild) {
    totalMin = 8; totalMax = 20;
  } else {
    totalMin = 5; totalMax = 15;
  }

  return {
    factors,
    totalMin,
    totalMax,
    timeframe: "5–10 ans pour l'effet plein. Premières améliorations en 2–3 ans (mycorhizes, amendements, brise-vent, couverts).",
    note: "⚠️ Ces facteurs NE S'ADDITIONNENT PAS. Ils interagissent et se chevauchent. La médiane mondiale agroforesterie vs monoculture = +7% (Baier 2023, n=1215). Les gains les plus élevés (+30–40%) sont en sols dégradés tropicaux avec guilde de permaculture et système bien conçu.",
    warnings: [
      "Les arbres prennent 3–5% de surface cultivable. Le gain NET doit compenser cette perte.",
      "En Méditerranée : effet NÉGATIF avec >200 arbres/ha (compétition lumineuse).",
      "Les inoculants MA commerciaux sont de qualité très variable.",
      "Le biochar brut non activé peut RÉDUIRE les rendements (immobilisation N).",
      "Le vrai gain économique inclut bois, fruits, noix, carbone — pas seulement le rendement culture."
    ]
  };
}


// ═══════════════════════════════════════════
// 10. PLAN D'ACTION PRIORITAIRE (NOUVEAU)
// ═══════════════════════════════════════════
//
// Les 10 premières actions concrètes que le fermier doit faire.
// Dans l'ORDRE. Pas de jargon. Actionnable.

function generateActionPlan(soilKey, cropKey, regionKey, existingTrees, compatibility, waterStrategy) {
  const crop = CROPS[cropKey];
  const soil = SOIL_TYPES[soilKey];
  const actions = [];
  const isArid = ["moyen_orient", "afrique_o"].includes(regionKey);
  const isDegraded = soilKey === "sableux" || soilKey === "laterite" || soilKey === "salin";
  const noTrees = existingTrees.includes("aucun") || existingTrees.length === 0;

  // 1. Toujours commencer par l'analyse
  actions.push({
    step: 1,
    action: "Faire analyser votre sol",
    detail: "Prélever 5–10 échantillons (0–30cm) sur la parcelle. Envoyer au labo. Demander : pH, MO%, CEC, P, K, Ca, Mg, texture, salinité si suspectée.",
    why: "Sans données, on travaille à l'aveugle. L'analyse coûte 30–80€ et évite des erreurs à 1000€.",
    timing: "Dès que possible — les résultats prennent 2–3 semaines",
    cost: "30–80€ / analyse"
  });

  // 2. Corriger le sol si nécessaire
  const hasDifficile = compatibility.some(c => c.status === "difficile");
  if (hasDifficile) {
    const fixes = compatibility.filter(c => c.fix).map(c => c.fix).join(". ");
    actions.push({
      step: 2,
      action: "Corriger les incompatibilités du sol",
      detail: fixes,
      why: "Un sol incompatible = échec garanti. Corriger AVANT de planter.",
      timing: "2–3 mois avant le semis",
      cost: "Variable selon les amendements (100–500€/ha)"
    });
  }

  // 3. Brise-vent si nécessaire
  if (noTrees && crop.windTolerance < 0.5) {
    actions.push({
      step: actions.length + 1,
      action: "Installer un brise-vent",
      detail: `Planter une haie perpendiculaire au vent dominant. 3 strates : graminées (1m) + arbustes fixateurs (2–4m) + arbres (8m+). Côté ${REGIONS[regionKey].windDominant || "vent dominant"}.`,
      why: `${crop.label} a une tolérance au vent de seulement ${(crop.windTolerance * 100).toFixed(0)}%. Sans protection, les pertes peuvent atteindre 30–50%.`,
      timing: "Le plus tôt possible — les arbres mettent 3–5 ans à être efficaces. En attendant : clôture brise-vent artificielle.",
      cost: "200–800€/100m linéaire (plants + protection)"
    });
  }

  // 4. Biochar si sol dégradé
  if (isDegraded) {
    const biocharDose = BIOCHAR_GUIDE.applicationBySoil[soilKey];
    actions.push({
      step: actions.length + 1,
      action: "Produire et appliquer du biochar activé",
      detail: `Pyrolyser le bois de taille (fosse Kon-Tiki). Dose : ${biocharDose?.dose || "5–15 t/ha"}. ACTIVER en trempant dans du purin/compost 2–4 semaines. NE PAS appliquer brut.`,
      why: `Sol ${soil.label} : ${biocharDose?.effect || "le biochar transforme le potentiel du sol"}`,
      timing: "2–3 mois avant le semis (temps d'activation)",
      cost: "Quasi gratuit si bois de taille disponible. Sinon 200–600€/ha."
    });
  }

  // 5. Compost
  actions.push({
    step: actions.length + 1,
    action: "Appliquer du compost mature",
    detail: "10–20 t/ha de compost bien décomposé (C/N < 15, odeur de terre de forêt). Incorporer superficiellement (5cm max) ou laisser en surface sous mulch.",
    why: "Le compost est la NOURRITURE du sol vivant. Il apporte matière organique, nutriments, et milliards de micro-organismes.",
    timing: "4–8 semaines avant le semis",
    cost: "Gratuit si produit sur place. 20–40€/t si acheté."
  });

  // 6. Inoculation mycorhizienne
  const isNonMyco = crop.companionMyco?.includes("Non-mycorhizien");
  if (!isNonMyco) {
    actions.push({
      step: actions.length + 1,
      action: "Inoculer avec des mycorhizes (MA)",
      detail: `Enrober les semences de ${crop.label} avec ${soil.dominantFungi[0]} (10–20g/plant ou 5–10 kg/ha). Mélanger avec du biochar broyé pour protéger les spores.`,
      why: `Les MA augmentent l'absorption de P ×2–5, la résistance au stress hydrique, et connectent vos cultures au réseau fongique des arbres (Wood Wide Web).`,
      timing: "Au moment du semis — appliquer directement sur les semences ou dans le trou de plantation",
      cost: "15–50€/ha (inoculant commercial) ou gratuit (terre de surface forestière)"
    });
  }

  // 7. Semer
  const sowWindow = crop.sowingWindows?.[regionKey];
  if (sowWindow) {
    actions.push({
      step: actions.length + 1,
      action: `Semer ${crop.label}`,
      detail: `Fenêtre optimale : ${MONTH_NAMES_FULL[sowWindow[0]]}–${MONTH_NAMES_FULL[sowWindow[1]]}. Semis direct si possible (préserve le mycélium). Profondeur : ${crop.needs.depth.replace("cm", "cm de sol meuble")}.`,
      why: "Le timing est crucial — les températures et la pluie doivent correspondre aux besoins de germination.",
      timing: `${MONTH_NAMES_FULL[sowWindow[0]]}–${MONTH_NAMES_FULL[sowWindow[1]]}`,
      cost: "Coût des semences standard"
    });
  }

  // 8. Mulch
  actions.push({
    step: actions.length + 1,
    action: "Mulcher le sol (10–15cm)",
    detail: "BRF, paille, feuilles mortes, biomasse de couvert. Le sol ne doit JAMAIS être nu. Le mulch protège le mycélium du dessèchement et des UV.",
    why: "Le mulch réduit l'évaporation de 30–50%, supprime les adventices, nourrit le mycélium, et modère la température du sol.",
    timing: "Immédiatement après le semis, puis compléter régulièrement",
    cost: "Gratuit si biomasse disponible sur place (taille des arbres, couverts fauchés)"
  });

  // 9. TCA pendant la croissance
  actions.push({
    step: actions.length + 1,
    action: "Appliquer du thé de compost aéré (TCA) toutes les 3 semaines",
    detail: "1 kg compost + 20 L eau + pompe d'aquarium pendant 24h. Pulvériser au sol et sur les feuilles le matin ou le soir.",
    why: "Le TCA inocule des milliards de micro-organismes bénéfiques — c'est un boost pour le système immunitaire des plantes ET du sol.",
    timing: "Pendant toute la période de croissance, toutes les 3 semaines",
    cost: "Quasi gratuit (compost + eau + pompe d'aquarium 10€)"
  });

  // 10. Couvert après récolte
  actions.push({
    step: actions.length + 1,
    action: "Semer un couvert végétal dès la récolte",
    detail: "NE PAS laisser le sol nu après la récolte. Semer immédiatement un mélange légumineuse + graminée. Rouler (pas labourer) 3 semaines avant le prochain semis.",
    why: "Le couvert maintient le réseau mycorhizien vivant entre deux cultures. Sans couvert, le réseau meurt et vous repartez de zéro.",
    timing: "Dans les 48h suivant la récolte",
    cost: "20–50€/ha de semences de couvert"
  });

  return actions;
}


// ═══════════════════════════════════════════
// 11. FONCTION PRINCIPALE — PLAN COMPLET
// ═══════════════════════════════════════════
//
// LA fonction qui génère TOUT le plan.
// Appeler avec les entrées du fermier.

function generateFullPlan(soilKey, cropKey, regionKey, existingTrees, currentMonth = new Date().getMonth()) {
  // Normaliser les arbres existants
  const trees = (!existingTrees || existingTrees.length === 0) ? ["aucun"] : existingTrees;

  // Importer les données (dans l'app réelle, via import)
  // Ici on utilise les constantes globales du fichier fusionné
  const S1 = { CLIMATE_DATA, SOIL_TYPES, CROPS, REGIONS, EXISTING_TREES, MONTH_NAMES_FULL };
  const S2 = { GUILDS, COVER_CROPS, BIOCHAR_GUIDE, COMPOSTING_SYSTEMS, REGENERATIVE_TECHNIQUES };

  // ── Générer chaque module ──
  const compatibility = analyzeCompatibility(soilKey, cropKey, regionKey, S1.SOIL_TYPES, S1.CROPS, S1.CLIMATE_DATA);

  // Score de viabilité (Section 1)
  // calculateViabilityScore est importé de Section 1
  const viabilityScore = calculateViabilityScore(soilKey, cropKey, regionKey);

  const amendments = generateAmendments(soilKey, cropKey, S1.SOIL_TYPES, S1.CROPS, S2.BIOCHAR_GUIDE);

  // Mycélium (Section 1)
  const myceliumNetwork = calculateMyceliumNetwork(soilKey, cropKey, regionKey, trees);

  const fertilizers = generateFertilizers(soilKey, cropKey, regionKey, S1.SOIL_TYPES, S1.CROPS, S1.CLIMATE_DATA, S1.MONTH_NAMES_FULL);

  const treeRecs = generateTreeRecommendations(soilKey, cropKey, regionKey, trees, S1.CROPS, S1.REGIONS);

  const existingTreeAdvice = analyzeExistingTrees(trees, cropKey, regionKey, S1.CROPS, S1.EXISTING_TREES);

  const windLayout = generateWindLayout(regionKey, cropKey, trees, S1.REGIONS, S1.CROPS, S1.CLIMATE_DATA);

  // Coupes optimales (Section 1)
  const pruningSchedule = getOptimalPruningSchedule(regionKey, trees);

  // Permaculture (Section 2)
  const permaPlan = generatePermaculturePlan(soilKey, cropKey, regionKey, trees);
  const permaBonus = calculatePermacultureBonus(permaPlan);

  // Calendrier saisonnier unifié (NOUVEAU)
  const seasonalCalendar = generateSeasonalCalendar(soilKey, cropKey, regionKey, trees, S1.CROPS, S1.CLIMATE_DATA, S1.MONTH_NAMES_FULL);

  // Stratégie hydrique (NOUVEAU)
  const waterStrategy = generateWaterStrategy(soilKey, cropKey, regionKey, S1.SOIL_TYPES, S1.CROPS, S1.CLIMATE_DATA);

  // Rendement (enrichi permaculture)
  const yieldGain = estimateYieldGain(soilKey, cropKey, regionKey, trees, permaPlan);

  // Plan d'action prioritaire (NOUVEAU)
  const actionPlan = generateActionPlan(soilKey, cropKey, regionKey, trees, compatibility, waterStrategy);

  // ── Score final = viabilité + bonus permaculture ──
  const finalScore = {
    base: viabilityScore.total,
    permaBonus: permaBonus.bonus,
    total: Math.min(100, viabilityScore.total + permaBonus.bonus),
    grade: (viabilityScore.total + permaBonus.bonus) >= 80 ? "OPTIMAL" :
           (viabilityScore.total + permaBonus.bonus) >= 55 ? "VIABLE" : "RISQUÉ",
    details: [...viabilityScore.details, ...permaBonus.details.map(d => ({
      label: d.label, score: d.bonus, max: 5, note: d.note
    }))]
  };

  return {
    // Identifiants
    soilKey, cropKey, regionKey, existingTrees: trees,

    // Résultats
    compatibility,          // pH, eau, température, vent, mycorhizes
    viabilityScore: finalScore,  // Score 0–100 avec bonus permaculture
    amendments,             // Corrections sol
    myceliumNetwork,        // Réseau fongique
    fertilizers,            // Engrais naturels
    trees: treeRecs,        // Arbres recommandés
    existingTreeAdvice,     // Conseils arbres existants
    windLayout,             // Disposition spatiale
    pruningSchedule,        // Calendrier de coupe
    permaculture: permaPlan, // Guildes, couverts, biochar, compost, techniques
    seasonalCalendar,       // Calendrier mensuel unifié
    waterStrategy,          // Gestion hydrique
    yieldGain,              // Estimation rendement
    actionPlan,             // Les 10 premières actions
    currentMonth            // Mois actuel (pour surbrillance calendrier)
  };
}


// ═══════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════

export {
  generateFullPlan,
  analyzeCompatibility,
  generateAmendments,
  generateFertilizers,
  generateTreeRecommendations,
  analyzeExistingTrees,
  generateWindLayout,
  generateSeasonalCalendar,
  generateWaterStrategy,
  estimateYieldGain,
  generateActionPlan
};
