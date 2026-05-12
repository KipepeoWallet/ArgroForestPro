// ═══════════════════════════════════════════════════════════════════════════════
// AGROFOREST PRO — APPLICATION COMPLÈTE
// ═══════════════════════════════════════════════════════════════════════════════
//
// Version : Pro (assemblée)
// Contenu : 5 sections fusionnées
//   Section 1 : Moteur Climat · Saison · Semis · Mycélium (données + fonctions)
//   Section 2 : Permaculture · Guildes · Couverts · Biochar · Régénération
//   Section 3 : Moteur de recommandations unifié (generateFullPlan)
//   Section 4A : Composants visuels React (14 composants)
//   Section 4B : Application principale (wizard + résultats)
//
// Usage : Ce fichier est un composant React autonome.
//         Importer comme default export dans votre projet.
//
// ═══════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useMemo } from "react";


// ═══════════════════════════════════════════════════════════════════════════
// SECTION 1 — DONNÉES CLIMATIQUES, SOLS, CULTURES, RÉGIONS, MYCÉLIUM
// ═══════════════════════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════════════════════
// SECTION 1 — MOTEUR CLIMAT · SAISON · SEMIS · MYCÉLIUM
// ═══════════════════════════════════════════════════════════════════════════
// 
// AMÉLIORATIONS vs v3 :
// ─────────────────────
// 1. CLIMAT MENSUEL par région (temp, pluie, vent) → pilote les recommandations
// 2. CALENDRIER DE SEMIS adapté à la région (fenêtre optimale par culture)
// 3. SCORE DE VIABILITÉ dynamique (0–100) croisant toutes les variables
// 4. RÉSEAU MYCÉLIEN enrichi (espèces par sol, temps de colonisation, synergies)
// 5. COUPE OPTIMALE — quand et comment tailler selon la saison
// 6. GESTION DE L'EAU — besoins hydriques croisés avec la pluviométrie locale
//
// PHILOSOPHIE : le fermier entre sa localisation, et l'app fait le reste.
// Chaque recommandation est JUSTIFIÉE par les données climatiques réelles.
// ═══════════════════════════════════════════════════════════════════════════


// ═══════════════════════════════════════════
// 1. DONNÉES CLIMATIQUES MENSUELLES PAR RÉGION
// ═══════════════════════════════════════════
// Sources : moyennes WorldClim, FAO AQUASTAT, données nationales
// temp = °C moyen, rain = mm/mois, wind = km/h moyen
// Mois : [Jan, Fév, Mar, Avr, Mai, Jun, Jul, Aoû, Sep, Oct, Nov, Déc]

const CLIMATE_DATA = {
  quebec: {
    temp: [-12, -10, -3, 5, 13, 18, 21, 20, 15, 8, 1, -8],
    rain: [70, 55, 65, 75, 85, 95, 105, 100, 95, 85, 80, 75],
    wind: [18, 17, 18, 17, 14, 12, 11, 11, 13, 15, 17, 18],
    // Saisons de croissance : Mai à Septembre (~150 jours)
    growingSeason: [4, 8],  // index 0-based : Mai=4, Sep=8
    frostFree: "15 mai — 25 sept (≈130 jours)",
    snowCover: "Déc–Mar : couverture neigeuse protège le mycélium dormant"
  },
  prairies: {
    temp: [-15, -12, -5, 4, 11, 16, 19, 18, 12, 5, -4, -12],
    rain: [15, 12, 18, 25, 50, 70, 60, 45, 35, 20, 15, 15],
    wind: [22, 21, 23, 24, 20, 17, 15, 15, 18, 21, 22, 22],
    growingSeason: [4, 8],
    frostFree: "20 mai — 15 sept (≈118 jours)",
    snowCover: "Peu de neige — sol exposé au gel profond, mycélium dormant profond"
  },
  france_n: {
    temp: [4, 5, 8, 11, 15, 18, 20, 20, 17, 12, 7, 4],
    rain: [55, 45, 50, 50, 60, 55, 60, 50, 55, 65, 60, 65],
    wind: [16, 15, 16, 14, 12, 11, 10, 10, 12, 14, 15, 16],
    growingSeason: [2, 10],  // Mar–Oct
    frostFree: "1 avr — 15 nov (≈230 jours)",
    snowCover: "Rare — sol actif quasi toute l'année pour le réseau fongique"
  },
  france_s: {
    temp: [6, 7, 10, 13, 17, 22, 25, 25, 21, 16, 10, 7],
    rain: [45, 35, 35, 50, 45, 25, 15, 25, 55, 75, 60, 50],
    wind: [20, 22, 24, 20, 16, 14, 12, 12, 14, 16, 18, 20],
    growingSeason: [2, 10],
    frostFree: "15 mar — 30 nov (≈260 jours)",
    snowCover: "Aucune — Mistral dessèche le sol en hiver, protéger le mulch"
  },
  afrique_o: {
    temp: [26, 28, 30, 31, 30, 28, 26, 25, 26, 27, 27, 26],
    rain: [0, 0, 5, 25, 70, 130, 200, 250, 180, 60, 5, 0],
    wind: [18, 20, 18, 14, 12, 12, 10, 8, 8, 10, 14, 18],
    // Harmattan sec Nov–Mar, Mousson Jun–Sep
    growingSeason: [4, 9],  // Mai–Oct (saison des pluies)
    frostFree: "Toute l'année",
    snowCover: "Aucune — le mycélium est actif 365j si l'humidité le permet"
  },
  afrique_c: {
    temp: [25, 25, 26, 26, 26, 25, 24, 24, 24, 25, 25, 25],
    rain: [80, 90, 130, 160, 180, 140, 100, 120, 170, 200, 140, 80],
    wind: [6, 6, 7, 7, 6, 6, 6, 6, 6, 5, 5, 6],
    growingSeason: [0, 11],  // Toute l'année
    frostFree: "Toute l'année",
    snowCover: "Aucune — activité mycorhizienne permanente en forêt équatoriale"
  },
  asie_se: {
    temp: [26, 27, 29, 30, 30, 29, 28, 28, 28, 28, 27, 26],
    rain: [10, 15, 30, 65, 160, 200, 210, 220, 250, 200, 80, 20],
    wind: [12, 11, 10, 8, 8, 10, 12, 12, 8, 8, 10, 12],
    growingSeason: [0, 11],  // Toute l'année avec mousson
    frostFree: "Toute l'année",
    snowCover: "Aucune — les champignons ectomycorhiziens des diptérocarpes dominent"
  },
  amerique_c: {
    temp: [24, 25, 26, 27, 27, 26, 26, 26, 26, 25, 25, 24],
    rain: [25, 15, 10, 25, 100, 200, 180, 200, 240, 210, 100, 40],
    wind: [14, 14, 12, 10, 8, 8, 10, 10, 8, 8, 10, 14],
    growingSeason: [4, 10],  // Mai–Nov (saison des pluies)
    frostFree: "Toute l'année",
    snowCover: "Aucune — attention cyclones Jun–Nov, protéger les jeunes plants"
  },
  moyen_orient: {
    temp: [8, 10, 14, 19, 25, 30, 33, 33, 29, 23, 15, 10],
    rain: [30, 25, 20, 10, 3, 0, 0, 0, 0, 5, 15, 25],
    wind: [16, 18, 20, 18, 16, 18, 20, 18, 14, 12, 14, 16],
    growingSeason: [10, 3],  // Nov–Mar (hiver = saison de croissance)
    frostFree: "Variable — gel possible en altitude Déc–Fév",
    snowCover: "Altitude seulement — le réseau fongique survit en profondeur via dormance"
  },
  oceanie: {
    temp: [26, 26, 24, 21, 18, 15, 14, 15, 17, 20, 22, 25],
    rain: [100, 110, 90, 50, 50, 50, 40, 40, 40, 55, 65, 80],
    wind: [14, 13, 13, 14, 15, 16, 17, 17, 17, 16, 15, 14],
    growingSeason: [8, 3],  // Sep–Mar (hémisphère sud)
    frostFree: "Variable selon latitude — gel rare côtes",
    snowCover: "Montagnes seulement — sol généralement actif toute l'année"
  }
};

const MONTH_NAMES = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];
const MONTH_NAMES_FULL = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];


// ═══════════════════════════════════════════
// 2. TYPES DE SOL (enrichi avec données mycélium)
// ═══════════════════════════════════════════

const SOIL_TYPES = {
  argileux: {
    label: "Argileux", icon: "🧱",
    desc: "Lourd, rétention d'eau élevée, compact, fertile mais mal drainé",
    ph: "6.5–7.5", traits: ["CEC élevée", "Drainage lent", "Compactable", "Riche en minéraux"],
    color: "#8d6e4a",
    // NOUVEAU : données mycélium spécifiques au sol
    myceliumAffinity: 0.6, // 0–1 : capacité du sol à héberger un réseau fongique
    myceliumNote: "Argile compacte limite la colonisation. Le BRF et le non-labour sont ESSENTIELS pour permettre au mycélium de s'installer. Une fois établi, le réseau est très stable.",
    dominantFungi: ["Glomus mosseae", "Rhizophagus irregularis", "Funneliformis mosseae"],
    colonizationWeeks: 8  // semaines pour colonisation initiale
  },
  limoneux: {
    label: "Limoneux", icon: "🟤",
    desc: "Fertile, bonne structure, rétention d'eau modérée, sensible à l'érosion",
    ph: "6.0–7.0", traits: ["Très fertile", "Bon équilibre eau/air", "Sensible au battage", "Facile à travailler"],
    color: "#a0845c",
    myceliumAffinity: 0.85,
    myceliumNote: "Sol idéal pour le mycélium. Structure poreuse = oxygénation parfaite. Le réseau fongique se développe rapidement et connecte arbres et cultures efficacement.",
    dominantFungi: ["Rhizophagus irregularis", "Claroideoglomus etunicatum", "Diversispora spp."],
    colonizationWeeks: 4
  },
  sableux: {
    label: "Sableux", icon: "🏖️",
    desc: "Drainant, pauvre en nutriments, se réchauffe vite, faible rétention",
    ph: "5.5–6.5", traits: ["Drainage rapide", "Pauvre en CEC", "Chauffe vite", "Léger"],
    color: "#d4b896",
    myceliumAffinity: 0.5,
    myceliumNote: "Mycélium CRUCIAL ici — il compense la faible CEC en étendant la zone d'absorption racinaire ×100. Sans mycélium, les nutriments fuient. Le biochar sert d'habitat stable pour les hyphes.",
    dominantFungi: ["Scutellospora calospora", "Gigaspora margarita", "Acaulospora spp."],
    colonizationWeeks: 6
  },
  calcaire: {
    label: "Calcaire", icon: "�ite",
    desc: "Alcalin, riche en calcium, blocage du fer et manganèse possible",
    ph: "7.5–8.5", traits: ["pH élevé", "Riche en Ca", "Chlorose possible", "Bon drainage"],
    color: "#e0d5c0",
    myceliumAffinity: 0.55,
    myceliumNote: "Le pH élevé limite certaines espèces fongiques. Les MA sont ESSENTIELLES pour solubiliser le fer et le phosphore bloqués par le calcaire. Choisir des souches alcalinophiles.",
    dominantFungi: ["Glomus versiforme", "Rhizophagus irregularis (souches calcicoles)", "Septoglomus constrictum"],
    colonizationWeeks: 7
  },
  tourbeux: {
    label: "Tourbeux / Organique", icon: "🌿",
    desc: "Très riche en matière organique, acide, gorgé d'eau, spongieux",
    ph: "4.0–5.5", traits: ["MO très élevée", "Très acide", "Rétention d'eau extrême", "Léger"],
    color: "#3e2c1a",
    myceliumAffinity: 0.7,
    myceliumNote: "Paradoxe : beaucoup de matière organique mais trop acide pour de nombreuses MA. Les ectomycorhizes (bouleaux, aulnes) dominent. Drainer légèrement pour oxygéner les hyphes.",
    dominantFungi: ["Laccaria laccata", "Paxillus involutus", "Oidiodendron maius (éricoïdes)"],
    colonizationWeeks: 5
  },
  laterite: {
    label: "Latéritique / Ferralsol", icon: "🔴",
    desc: "Tropical, riche en fer/aluminium, acide, pauvre en nutriments",
    ph: "4.5–5.5", traits: ["Acide", "Riche en Fe/Al", "Pauvre en P", "Bien drainé"],
    color: "#c0392b",
    myceliumAffinity: 0.75,
    myceliumNote: "Le mycélium est la CLÉ DE VOÛTE en sol latéritique. Il solubilise le phosphore fixé par le fer/aluminium — sans lui, les plantes sont en carence permanente. Les forêts tropicales survivent GRÂCE à leur réseau fongique.",
    dominantFungi: ["Glomus etunicatum", "Acaulospora scrobiculata", "Scutellospora heterogama"],
    colonizationWeeks: 4
  },
  salin: {
    label: "Salin / Sodique", icon: "🧂",
    desc: "Excès de sels, toxicité pour les plantes, croûte blanche en surface",
    ph: "7.5–9.0", traits: ["Salinité élevée", "Toxicité Na", "Structure dégradée", "Faible fertilité"],
    color: "#bdc3c7",
    myceliumAffinity: 0.3,
    myceliumNote: "Conditions très difficiles pour le mycélium. Certaines souches halotolérantes existent (Glomus geosporum). La phytoremédiation par arbres halophytes (Tamarix, Atriplex) + MA crée progressivement un corridor vivant.",
    dominantFungi: ["Glomus geosporum", "Paraglomus occultum", "Diversispora aurantia"],
    colonizationWeeks: 12
  }
};


// ═══════════════════════════════════════════
// 3. CULTURES ENRICHIES — CALENDRIER DE SEMIS PAR RÉGION
// ═══════════════════════════════════════════
// sowingWindows : { region: [moisDébut, moisFin] } (index 0–11)
// harvestWeeks : semaines après semis jusqu'à la récolte
// companionMyco : champignons mycorhiziens prioritaires pour cette culture

const CROPS = {
  patate: {
    label: "Pomme de terre", icon: "🥔", cat: "Tubercule",
    regions: ["quebec","prairies","france_n","france_s","oceanie","moyen_orient"],
    needs: { ph: [5.0,6.5], water: "modéré", sun: "plein", depth: "30cm" },
    sowingWindows: {
      quebec: [4,5], prairies: [4,5], france_n: [2,4], france_s: [1,3],
      oceanie: [8,10], moyen_orient: [10,1]
    },
    harvestWeeks: 14,
    companionMyco: ["Rhizophagus irregularis"],
    // NOUVEAU : tolérance au vent (0–1, 0=très sensible)
    windTolerance: 0.6,
    // NOUVEAU : température optimale de germination
    optimalGermTemp: [8, 25],
    // NOUVEAU : besoin en eau mm/cycle complet
    waterNeedMm: 500
  },
  ble: {
    label: "Blé", icon: "🌾", cat: "Céréale",
    regions: ["quebec","prairies","france_n","france_s","moyen_orient","oceanie"],
    needs: { ph: [6.0,7.5], water: "modéré", sun: "plein", depth: "30cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [9,11], france_s: [9,11],
      moyen_orient: [10,11], oceanie: [4,6]
    },
    harvestWeeks: 16,
    companionMyco: ["Funneliformis mosseae", "Rhizophagus irregularis"],
    windTolerance: 0.5,
    optimalGermTemp: [4, 20],
    waterNeedMm: 450
  },
  mais: {
    label: "Maïs", icon: "🌽", cat: "Céréale",
    regions: ["quebec","prairies","france_n","france_s","afrique_o","afrique_c","amerique_c","asie_se","oceanie"],
    needs: { ph: [5.8,7.0], water: "élevé", sun: "plein", depth: "40cm" },
    sowingWindows: {
      quebec: [4,5], prairies: [4,5], france_n: [3,5], france_s: [3,4],
      afrique_o: [5,6], afrique_c: [2,4], amerique_c: [4,6], asie_se: [4,6], oceanie: [9,11]
    },
    harvestWeeks: 18,
    companionMyco: ["Glomus intraradices", "Funneliformis mosseae"],
    windTolerance: 0.3,  // Le maïs verse facilement — brise-vent crucial
    optimalGermTemp: [12, 30],
    waterNeedMm: 600
  },
  riz: {
    label: "Riz", icon: "🍚", cat: "Céréale",
    regions: ["asie_se","afrique_o","afrique_c","amerique_c"],
    needs: { ph: [5.0,6.5], water: "submersion", sun: "plein", depth: "20cm" },
    sowingWindows: {
      asie_se: [4,6], afrique_o: [5,7], afrique_c: [3,5], amerique_c: [4,6]
    },
    harvestWeeks: 16,
    companionMyco: ["Glomus mosseae"],  // MA fonctionnent même en rizière aérobie
    windTolerance: 0.4,
    optimalGermTemp: [20, 35],
    waterNeedMm: 1200
  },
  sorgho: {
    label: "Sorgho", icon: "🌿", cat: "Céréale",
    regions: ["afrique_o","afrique_c","moyen_orient","amerique_c","oceanie","france_s"],
    needs: { ph: [5.5,7.5], water: "faible", sun: "plein", depth: "30cm" },
    sowingWindows: {
      afrique_o: [5,7], afrique_c: [2,4], moyen_orient: [2,4],
      amerique_c: [4,6], oceanie: [9,11], france_s: [4,5]
    },
    harvestWeeks: 14,
    companionMyco: ["Glomus etunicatum", "Gigaspora margarita"],
    windTolerance: 0.7,
    optimalGermTemp: [15, 35],
    waterNeedMm: 350
  },
  orge: {
    label: "Orge", icon: "🌾", cat: "Céréale",
    regions: ["quebec","prairies","france_n","france_s","moyen_orient","oceanie"],
    needs: { ph: [6.0,7.5], water: "modéré", sun: "plein", depth: "25cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [9,3], france_s: [9,11],
      moyen_orient: [10,11], oceanie: [4,6]
    },
    harvestWeeks: 12,
    companionMyco: ["Rhizophagus irregularis"],
    windTolerance: 0.5,
    optimalGermTemp: [4, 20],
    waterNeedMm: 400
  },
  avoine: {
    label: "Avoine", icon: "🌾", cat: "Céréale",
    regions: ["quebec","prairies","france_n","oceanie"],
    needs: { ph: [5.5,7.0], water: "modéré", sun: "plein", depth: "20cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [2,4], oceanie: [3,5]
    },
    harvestWeeks: 12,
    companionMyco: ["Funneliformis mosseae"],
    windTolerance: 0.4,
    optimalGermTemp: [4, 18],
    waterNeedMm: 380
  },
  sarrasin: {
    label: "Sarrasin", icon: "🔺", cat: "Céréale",
    regions: ["quebec","prairies","france_n"],
    needs: { ph: [5.0,6.5], water: "faible", sun: "plein", depth: "15cm" },
    sowingWindows: { quebec: [5,6], prairies: [5,6], france_n: [4,6] },
    harvestWeeks: 10,
    companionMyco: ["Non-mycorhizien"],  // Le sarrasin ne forme PAS de mycorhizes !
    windTolerance: 0.3,
    optimalGermTemp: [10, 25],
    waterNeedMm: 300
  },
  soja: {
    label: "Soja", icon: "🫘", cat: "Légumineuse",
    regions: ["quebec","prairies","france_n","france_s","amerique_c","asie_se","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein", depth: "25cm" },
    sowingWindows: {
      quebec: [4,5], prairies: [4,5], france_n: [4,5], france_s: [3,5],
      amerique_c: [5,7], asie_se: [5,7], oceanie: [10,12]
    },
    harvestWeeks: 16,
    companionMyco: ["Bradyrhizobium japonicum", "Glomus mosseae"],
    windTolerance: 0.5,
    optimalGermTemp: [10, 30],
    waterNeedMm: 500
  },
  haricot: {
    label: "Haricot", icon: "🫛", cat: "Légumineuse",
    regions: ["quebec","france_n","france_s","afrique_o","afrique_c","amerique_c","asie_se"],
    needs: { ph: [6.0,7.5], water: "modéré", sun: "plein", depth: "20cm" },
    sowingWindows: {
      quebec: [5,6], france_n: [4,6], france_s: [3,6],
      afrique_o: [5,7], afrique_c: [2,4], amerique_c: [4,6], asie_se: [5,7]
    },
    harvestWeeks: 10,
    companionMyco: ["Rhizobium phaseoli", "Glomus intraradices"],
    windTolerance: 0.4,
    optimalGermTemp: [12, 28],
    waterNeedMm: 400
  },
  arachide: {
    label: "Arachide", icon: "🥜", cat: "Légumineuse",
    regions: ["afrique_o","afrique_c","asie_se","amerique_c"],
    needs: { ph: [5.5,6.5], water: "modéré", sun: "plein", depth: "30cm" },
    sowingWindows: {
      afrique_o: [5,7], afrique_c: [2,4], asie_se: [4,6], amerique_c: [4,6]
    },
    harvestWeeks: 16,
    companionMyco: ["Bradyrhizobium spp.", "Glomus mosseae"],
    windTolerance: 0.7,
    optimalGermTemp: [18, 33],
    waterNeedMm: 500
  },
  lentille: {
    label: "Lentille", icon: "🟠", cat: "Légumineuse",
    regions: ["prairies","france_n","france_s","moyen_orient"],
    needs: { ph: [6.0,7.0], water: "faible", sun: "plein", depth: "20cm" },
    sowingWindows: {
      prairies: [3,5], france_n: [1,3], france_s: [10,12], moyen_orient: [10,12]
    },
    harvestWeeks: 14,
    companionMyco: ["Rhizobium leguminosarum", "Glomus intraradices"],
    windTolerance: 0.5,
    optimalGermTemp: [5, 22],
    waterNeedMm: 300
  },
  pois: {
    label: "Pois", icon: "🟢", cat: "Légumineuse",
    regions: ["quebec","prairies","france_n","france_s"],
    needs: { ph: [6.0,7.5], water: "modéré", sun: "plein", depth: "20cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [1,3], france_s: [10,2]
    },
    harvestWeeks: 12,
    companionMyco: ["Rhizobium leguminosarum", "Glomus mosseae"],
    windTolerance: 0.3,
    optimalGermTemp: [5, 20],
    waterNeedMm: 350
  },
  tomate: {
    label: "Tomate", icon: "🍅", cat: "Maraîchage",
    regions: ["quebec","france_n","france_s","afrique_o","amerique_c","asie_se","oceanie","moyen_orient"],
    needs: { ph: [6.0,6.8], water: "élevé", sun: "plein", depth: "40cm" },
    sowingWindows: {
      quebec: [5,5], france_n: [4,5], france_s: [2,4],
      afrique_o: [3,5], amerique_c: [3,5], asie_se: [10,1], oceanie: [9,11], moyen_orient: [2,4]
    },
    harvestWeeks: 14,
    companionMyco: ["Funneliformis mosseae", "Rhizophagus irregularis"],
    windTolerance: 0.2,  // Très sensible — tuteurage + brise-vent obligatoires
    optimalGermTemp: [15, 30],
    waterNeedMm: 600
  },
  courge: {
    label: "Courge / Citrouille", icon: "🎃", cat: "Maraîchage",
    regions: ["quebec","france_n","france_s","amerique_c","afrique_o","oceanie"],
    needs: { ph: [6.0,7.0], water: "élevé", sun: "plein", depth: "30cm" },
    sowingWindows: {
      quebec: [5,5], france_n: [4,5], france_s: [3,5],
      amerique_c: [4,6], afrique_o: [5,7], oceanie: [9,11]
    },
    harvestWeeks: 14,
    companionMyco: ["Glomus intraradices", "Gigaspora margarita"],
    windTolerance: 0.6,
    optimalGermTemp: [15, 30],
    waterNeedMm: 550
  },
  carotte: {
    label: "Carotte", icon: "🥕", cat: "Maraîchage",
    regions: ["quebec","prairies","france_n","france_s","oceanie","moyen_orient"],
    needs: { ph: [6.0,6.8], water: "modéré", sun: "plein/mi-ombre", depth: "30cm" },
    sowingWindows: {
      quebec: [4,6], prairies: [4,6], france_n: [2,7], france_s: [1,8],
      oceanie: [2,8], moyen_orient: [9,11]
    },
    harvestWeeks: 12,
    companionMyco: ["Glomus mosseae"],
    windTolerance: 0.7,
    optimalGermTemp: [7, 25],
    waterNeedMm: 400
  },
  laitue: {
    label: "Laitue", icon: "🥬", cat: "Maraîchage",
    regions: ["quebec","france_n","france_s","amerique_c","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "mi-ombre ok", depth: "15cm" },
    sowingWindows: {
      quebec: [4,7], france_n: [2,8], france_s: [1,10],
      amerique_c: [9,2], oceanie: [2,9]
    },
    harvestWeeks: 8,
    companionMyco: ["Glomus intraradices"],
    windTolerance: 0.6,
    optimalGermTemp: [5, 22],
    waterNeedMm: 250
  },
  chou: {
    label: "Chou / Brassica", icon: "🥦", cat: "Maraîchage",
    regions: ["quebec","prairies","france_n","france_s","oceanie"],
    needs: { ph: [6.0,7.5], water: "modéré", sun: "plein", depth: "25cm" },
    sowingWindows: {
      quebec: [3,6], prairies: [3,5], france_n: [2,7], france_s: [1,8], oceanie: [2,8]
    },
    harvestWeeks: 12,
    companionMyco: ["Non-mycorhizien"],  // Les Brassicacées ne forment PAS de mycorhizes !
    windTolerance: 0.5,
    optimalGermTemp: [7, 25],
    waterNeedMm: 400
  },
  oignon: {
    label: "Oignon", icon: "🧅", cat: "Maraîchage",
    regions: ["quebec","france_n","france_s","afrique_o","moyen_orient","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein", depth: "15cm" },
    sowingWindows: {
      quebec: [3,5], france_n: [1,4], france_s: [9,3],
      afrique_o: [9,11], moyen_orient: [9,11], oceanie: [2,5]
    },
    harvestWeeks: 16,
    companionMyco: ["Glomus intraradices"],
    windTolerance: 0.8,
    optimalGermTemp: [8, 25],
    waterNeedMm: 350
  },
  concombre: {
    label: "Concombre", icon: "🥒", cat: "Maraîchage",
    regions: ["quebec","france_n","france_s","amerique_c","asie_se","oceanie"],
    needs: { ph: [6.0,7.0], water: "élevé", sun: "plein", depth: "25cm" },
    sowingWindows: {
      quebec: [5,6], france_n: [4,6], france_s: [3,6],
      amerique_c: [3,6], asie_se: [10,2], oceanie: [9,12]
    },
    harvestWeeks: 10,
    companionMyco: ["Glomus intraradices", "Funneliformis mosseae"],
    windTolerance: 0.3,
    optimalGermTemp: [15, 30],
    waterNeedMm: 500
  },
  fraise: {
    label: "Fraise", icon: "🍓", cat: "Petit fruit",
    regions: ["quebec","prairies","france_n","france_s","oceanie"],
    needs: { ph: [5.5,6.5], water: "modéré", sun: "plein", depth: "20cm" },
    sowingWindows: {
      quebec: [4,5], prairies: [4,5], france_n: [2,4], france_s: [9,11], oceanie: [2,4]
    },
    harvestWeeks: 12,
    companionMyco: ["Glomus intraradices", "Rhizophagus irregularis"],
    windTolerance: 0.5,
    optimalGermTemp: [10, 25],
    waterNeedMm: 400
  },
  bleuet: {
    label: "Bleuet / Myrtille", icon: "🫐", cat: "Petit fruit",
    regions: ["quebec","prairies","france_n","oceanie"],
    needs: { ph: [4.5,5.5], water: "modéré", sun: "plein/mi-ombre", depth: "30cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [10,3], oceanie: [5,7]
    },
    harvestWeeks: 20,
    companionMyco: ["Oidiodendron maius (éricoïde)"],  // Mycorhize éricoïde spécifique !
    windTolerance: 0.6,
    optimalGermTemp: [5, 20],
    waterNeedMm: 500
  },
  framboise: {
    label: "Framboisier", icon: "🔴", cat: "Petit fruit",
    regions: ["quebec","prairies","france_n","france_s","oceanie"],
    needs: { ph: [5.5,6.5], water: "modéré", sun: "plein", depth: "30cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [10,3], france_s: [10,2], oceanie: [5,7]
    },
    harvestWeeks: 16,
    companionMyco: ["Glomus intraradices"],
    windTolerance: 0.4,
    optimalGermTemp: [8, 22],
    waterNeedMm: 450
  },
  cafe: {
    label: "Café", icon: "☕", cat: "Pérenne tropicale",
    regions: ["afrique_c","afrique_o","amerique_c","asie_se"],
    needs: { ph: [5.0,6.0], water: "élevé", sun: "ombre partielle", depth: "60cm" },
    sowingWindows: {
      afrique_c: [2,4], afrique_o: [4,6], amerique_c: [4,6], asie_se: [4,6]
    },
    harvestWeeks: 36,  // Pérenne — première récolte 3 ans
    companionMyco: ["Glomus clarum", "Acaulospora scrobiculata"],
    windTolerance: 0.2,  // Très sensible au vent — canopée obligatoire
    optimalGermTemp: [18, 28],
    waterNeedMm: 1500
  },
  cacao: {
    label: "Cacao", icon: "🍫", cat: "Pérenne tropicale",
    regions: ["afrique_c","amerique_c","asie_se"],
    needs: { ph: [5.0,6.5], water: "élevé", sun: "ombre", depth: "60cm" },
    sowingWindows: {
      afrique_c: [2,5], amerique_c: [4,6], asie_se: [4,6]
    },
    harvestWeeks: 40,
    companionMyco: ["Glomus mosseae", "Acaulospora spp."],
    windTolerance: 0.1,  // Extrêmement sensible — agroforêt multi-strate obligatoire
    optimalGermTemp: [20, 30],
    waterNeedMm: 1800
  },
  olivier: {
    label: "Olivier", icon: "🫒", cat: "Pérenne méd.",
    regions: ["france_s","moyen_orient","oceanie"],
    needs: { ph: [7.0,8.5], water: "faible", sun: "plein", depth: "80cm" },
    sowingWindows: {
      france_s: [2,4], moyen_orient: [10,12], oceanie: [3,5]
    },
    harvestWeeks: 30,
    companionMyco: ["Glomus intraradices", "Glomus mosseae"],
    windTolerance: 0.7,
    optimalGermTemp: [10, 25],
    waterNeedMm: 300
  },
  pommier: {
    label: "Pommier", icon: "🍎", cat: "Fruitier",
    regions: ["quebec","prairies","france_n","france_s","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein", depth: "60cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [10,3], france_s: [10,2], oceanie: [5,7]
    },
    harvestWeeks: 26,
    companionMyco: ["Glomus mosseae", "Glomus intraradices"],
    windTolerance: 0.5,
    optimalGermTemp: [5, 20],
    waterNeedMm: 600
  },
  poirier: {
    label: "Poirier", icon: "🍐", cat: "Fruitier",
    regions: ["quebec","france_n","france_s","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein", depth: "60cm" },
    sowingWindows: {
      quebec: [3,5], france_n: [10,3], france_s: [10,2], oceanie: [5,7]
    },
    harvestWeeks: 26,
    companionMyco: ["Glomus mosseae"],
    windTolerance: 0.5,
    optimalGermTemp: [5, 20],
    waterNeedMm: 550
  },
  prunier: {
    label: "Prunier", icon: "🟣", cat: "Fruitier",
    regions: ["quebec","france_n","france_s","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein", depth: "50cm" },
    sowingWindows: {
      quebec: [3,5], france_n: [10,3], france_s: [10,2], oceanie: [5,7]
    },
    harvestWeeks: 22,
    companionMyco: ["Glomus intraradices"],
    windTolerance: 0.5,
    optimalGermTemp: [5, 22],
    waterNeedMm: 500
  },
  cerisier: {
    label: "Cerisier", icon: "🍒", cat: "Fruitier",
    regions: ["quebec","france_n","france_s","oceanie"],
    needs: { ph: [6.0,7.5], water: "modéré", sun: "plein", depth: "60cm" },
    sowingWindows: {
      quebec: [3,5], france_n: [10,3], france_s: [10,2], oceanie: [5,7]
    },
    harvestWeeks: 20,
    companionMyco: ["Glomus mosseae", "Rhizophagus irregularis"],
    windTolerance: 0.5,
    optimalGermTemp: [5, 22],
    waterNeedMm: 500
  },
  vigne: {
    label: "Vigne", icon: "🍇", cat: "Fruitier",
    regions: ["quebec","france_n","france_s","moyen_orient","oceanie","amerique_c"],
    needs: { ph: [6.0,7.5], water: "faible", sun: "plein", depth: "60cm" },
    sowingWindows: {
      quebec: [3,5], france_n: [2,4], france_s: [1,3],
      moyen_orient: [10,12], oceanie: [7,9], amerique_c: [3,5]
    },
    harvestWeeks: 24,
    companionMyco: ["Glomus intraradices", "Rhizophagus irregularis"],
    windTolerance: 0.4,
    optimalGermTemp: [10, 28],
    waterNeedMm: 400
  },
  manguier: {
    label: "Manguier", icon: "🥭", cat: "Fruitier tropical",
    regions: ["afrique_o","afrique_c","asie_se","amerique_c"],
    needs: { ph: [5.5,7.0], water: "modéré", sun: "plein", depth: "80cm" },
    sowingWindows: {
      afrique_o: [5,7], afrique_c: [2,5], asie_se: [4,6], amerique_c: [4,7]
    },
    harvestWeeks: 20,
    companionMyco: ["Glomus fasciculatum", "Acaulospora spp."],
    windTolerance: 0.5,
    optimalGermTemp: [20, 35],
    waterNeedMm: 700
  },
  bananier: {
    label: "Bananier", icon: "🍌", cat: "Fruitier tropical",
    regions: ["afrique_c","asie_se","amerique_c"],
    needs: { ph: [5.5,7.0], water: "élevé", sun: "plein", depth: "40cm" },
    sowingWindows: {
      afrique_c: [2,5], asie_se: [3,6], amerique_c: [3,6]
    },
    harvestWeeks: 40,
    companionMyco: ["Glomus mosseae", "Gigaspora margarita"],
    windTolerance: 0.1,  // Extrêmement sensible — les feuilles se déchirent
    optimalGermTemp: [22, 32],
    waterNeedMm: 1200
  },
  agrumes: {
    label: "Agrumes", icon: "🍊", cat: "Fruitier subtropical",
    regions: ["france_s","afrique_o","amerique_c","asie_se","oceanie","moyen_orient"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein", depth: "60cm" },
    sowingWindows: {
      france_s: [2,4], afrique_o: [5,7], amerique_c: [4,6],
      asie_se: [4,6], oceanie: [8,10], moyen_orient: [10,12]
    },
    harvestWeeks: 30,
    companionMyco: ["Glomus mosseae", "Glomus intraradices"],
    windTolerance: 0.4,
    optimalGermTemp: [15, 30],
    waterNeedMm: 800
  },
  palmier_h: {
    label: "Palmier à huile", icon: "🌴", cat: "Industrielle tropicale",
    regions: ["afrique_c","asie_se","amerique_c"],
    needs: { ph: [4.5,6.5], water: "élevé", sun: "plein", depth: "80cm" },
    sowingWindows: {
      afrique_c: [2,5], asie_se: [3,6], amerique_c: [3,6]
    },
    harvestWeeks: 48,
    companionMyco: ["Glomus clarum", "Acaulospora scrobiculata"],
    windTolerance: 0.6,
    optimalGermTemp: [22, 33],
    waterNeedMm: 1500
  },
  coton: {
    label: "Coton", icon: "🤍", cat: "Industrielle",
    regions: ["afrique_o","moyen_orient","asie_se","oceanie"],
    needs: { ph: [5.8,7.0], water: "modéré", sun: "plein", depth: "40cm" },
    sowingWindows: {
      afrique_o: [5,7], moyen_orient: [2,4], asie_se: [4,6], oceanie: [9,11]
    },
    harvestWeeks: 20,
    companionMyco: ["Glomus intraradices"],
    windTolerance: 0.5,
    optimalGermTemp: [18, 32],
    waterNeedMm: 700
  },
  canne: {
    label: "Canne à sucre", icon: "🎋", cat: "Industrielle tropicale",
    regions: ["afrique_c","afrique_o","asie_se","amerique_c","oceanie"],
    needs: { ph: [5.5,7.0], water: "élevé", sun: "plein", depth: "40cm" },
    sowingWindows: {
      afrique_c: [2,4], afrique_o: [5,7], asie_se: [1,3], amerique_c: [2,4], oceanie: [7,9]
    },
    harvestWeeks: 48,
    companionMyco: ["Glomus mosseae", "Gigaspora margarita"],
    windTolerance: 0.4,
    optimalGermTemp: [20, 35],
    waterNeedMm: 1500
  },
  luzerne: {
    label: "Luzerne", icon: "🌱", cat: "Fourragère",
    regions: ["quebec","prairies","france_n","france_s","moyen_orient","oceanie"],
    needs: { ph: [6.5,7.5], water: "modéré", sun: "plein", depth: "100cm+" },
    sowingWindows: {
      quebec: [4,5], prairies: [4,5], france_n: [2,4], france_s: [9,11],
      moyen_orient: [9,11], oceanie: [2,4]
    },
    harvestWeeks: 10,  // Première coupe
    companionMyco: ["Sinorhizobium meliloti", "Glomus intraradices"],
    windTolerance: 0.7,
    optimalGermTemp: [8, 25],
    waterNeedMm: 600
  },
  trefle: {
    label: "Trèfle", icon: "☘️", cat: "Fourragère",
    regions: ["quebec","prairies","france_n","france_s","oceanie"],
    needs: { ph: [6.0,7.0], water: "modéré", sun: "plein/mi-ombre", depth: "20cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [2,4], france_s: [9,11], oceanie: [2,5]
    },
    harvestWeeks: 8,
    companionMyco: ["Rhizobium trifolii", "Glomus mosseae"],
    windTolerance: 0.8,
    optimalGermTemp: [5, 22],
    waterNeedMm: 350
  },
  foin: {
    label: "Foin / Mil / Fléole", icon: "🌾", cat: "Fourragère",
    regions: ["quebec","prairies","france_n","oceanie"],
    needs: { ph: [5.5,7.0], water: "modéré", sun: "plein", depth: "20cm" },
    sowingWindows: {
      quebec: [3,5], prairies: [3,5], france_n: [2,4], oceanie: [2,5]
    },
    harvestWeeks: 8,
    companionMyco: ["Glomus intraradices"],
    windTolerance: 0.7,
    optimalGermTemp: [5, 20],
    waterNeedMm: 400
  },
  erable: {
    label: "Érable à sucre (acériculture)", icon: "🍁", cat: "Acériculture",
    regions: ["quebec"],
    needs: { ph: [5.5,7.0], water: "modéré", sun: "plein/mi-ombre", depth: "60cm" },
    sowingWindows: { quebec: [3,5] },
    harvestWeeks: 6,  // Récolte de sève : Mars–Avril
    companionMyco: ["Amanita rubescens (ectomycorhize)", "Cenococcum geophilum"],
    windTolerance: 0.7,
    optimalGermTemp: [5, 20],
    waterNeedMm: 700
  },
  millet: {
    label: "Millet", icon: "🌾", cat: "Céréale",
    regions: ["afrique_o","afrique_c","asie_se","moyen_orient"],
    needs: { ph: [5.5,7.0], water: "faible", sun: "plein", depth: "20cm" },
    sowingWindows: {
      afrique_o: [5,7], afrique_c: [2,4], asie_se: [4,6], moyen_orient: [2,4]
    },
    harvestWeeks: 10,
    companionMyco: ["Glomus mosseae", "Gigaspora margarita"],
    windTolerance: 0.6,
    optimalGermTemp: [18, 35],
    waterNeedMm: 300
  },
  igname: {
    label: "Igname", icon: "🍠", cat: "Tubercule tropical",
    regions: ["afrique_o","afrique_c","asie_se","amerique_c"],
    needs: { ph: [5.5,6.5], water: "modéré", sun: "plein", depth: "40cm" },
    sowingWindows: {
      afrique_o: [2,4], afrique_c: [2,4], asie_se: [3,5], amerique_c: [3,5]
    },
    harvestWeeks: 32,
    companionMyco: ["Glomus etunicatum", "Acaulospora spp."],
    windTolerance: 0.5,
    optimalGermTemp: [20, 33],
    waterNeedMm: 800
  },
  manioc: {
    label: "Manioc", icon: "🥖", cat: "Tubercule tropical",
    regions: ["afrique_o","afrique_c","asie_se","amerique_c"],
    needs: { ph: [5.0,6.5], water: "modéré", sun: "plein", depth: "30cm" },
    sowingWindows: {
      afrique_o: [4,6], afrique_c: [2,5], asie_se: [3,5], amerique_c: [3,6]
    },
    harvestWeeks: 40,
    companionMyco: ["Glomus mosseae", "Glomus etunicatum"],
    windTolerance: 0.5,
    optimalGermTemp: [20, 32],
    waterNeedMm: 600
  }
};


// ═══════════════════════════════════════════
// 4. RÉGIONS (enrichies avec données vent détaillées)
// ═══════════════════════════════════════════

const REGIONS = {
  quebec:      { label: "Québec / Est Canada", icon: "🍁", wind: "NO → SE (dominants d'ouest)", frost: "Oct–Avr", climate: "continental humide", lat: 46.8, windDominant: "NO", windSpeed: "moy. 15 km/h, rafales 60+ en tempête" },
  prairies:    { label: "Prairies canadiennes", icon: "🌾", wind: "O → E (chinook du SO)", frost: "Oct–Avr", climate: "continental sec", lat: 50.5, windDominant: "O", windSpeed: "moy. 20 km/h — parmi les plus ventées au monde" },
  france_n:    { label: "France Nord / Benelux", icon: "🇫🇷", wind: "SO → NE (atlantique)", frost: "Nov–Mar", climate: "océanique tempéré", lat: 48.8, windDominant: "SO", windSpeed: "moy. 13 km/h, tempêtes atlantiques hiver" },
  france_s:    { label: "France Sud / Méditerranée", icon: "🌻", wind: "N (Mistral), NO (Tramontane)", frost: "Déc–Fév léger", climate: "méditerranéen", lat: 43.5, windDominant: "N", windSpeed: "Mistral >80 km/h, 100+ jours/an" },
  afrique_o:   { label: "Afrique de l'Ouest / Sahel", icon: "🌍", wind: "NE (Harmattan sec), SO (mousson)", frost: "Aucun", climate: "tropical sec / sahélien", lat: 13.0, windDominant: "NE", windSpeed: "Harmattan : 20–40 km/h chargé de sable" },
  afrique_c:   { label: "Afrique centrale / équatoriale", icon: "🌴", wind: "Variable, faible", frost: "Aucun", climate: "équatorial humide", lat: 2.0, windDominant: "variable", windSpeed: "moy. 6 km/h — calme, humidité élevée" },
  asie_se:     { label: "Asie du Sud-Est", icon: "🌏", wind: "SO (mousson été), NE (mousson hiver)", frost: "Aucun", climate: "tropical humide / mousson", lat: 15.0, windDominant: "SO", windSpeed: "moy. 10 km/h, typhons possibles" },
  amerique_c:  { label: "Amérique centrale / Caraïbes", icon: "🏝️", wind: "E (Alizés)", frost: "Rare/aucun", climate: "tropical", lat: 18.0, windDominant: "E", windSpeed: "Alizés 15–25 km/h constants, cyclones Jun–Nov" },
  moyen_orient: { label: "Moyen-Orient / Asie centrale", icon: "🏜️", wind: "N et NO (Shamal)", frost: "Variable", climate: "aride / semi-aride", lat: 33.0, windDominant: "N", windSpeed: "Shamal 40–60 km/h, tempêtes de sable" },
  oceanie:     { label: "Océanie / Australie", icon: "🦘", wind: "SE (alizés), variable int.", frost: "Variable", climate: "variable", lat: -25.0, windDominant: "SE", windSpeed: "moy. 15 km/h, très variable par zone" }
};


// ═══════════════════════════════════════════
// 5. ARBRES EXISTANTS (identique + enrichi)
// ═══════════════════════════════════════════

const EXISTING_TREES = [
  { id: "aucun", label: "Aucun arbre existant", icon: "🏜️", desc: "Terrain ouvert, pas d'arbres" },
  { id: "feuillus_temp", label: "Feuillus tempérés", icon: "🍂", desc: "Érable, chêne, bouleau, frêne, hêtre, tilleul…", regions: ["quebec","prairies","france_n","france_s","oceanie"], mycoNetwork: "Ectomycorhizes dominantes — réseau mature = Wood Wide Web actif" },
  { id: "coniferes", label: "Conifères / Résineux", icon: "🌲", desc: "Épinette, pin, sapin, cèdre, mélèze…", regions: ["quebec","prairies","france_n","france_s","oceanie","moyen_orient"], mycoNetwork: "Ectomycorhizes spécialisées (Suillus, Rhizopogon) — acidifient le sol" },
  { id: "fruitiers_temp", label: "Fruitiers existants", icon: "🍎", desc: "Pommiers, poiriers, pruniers, cerisiers…", regions: ["quebec","prairies","france_n","france_s","oceanie"], mycoNetwork: "MA (arbuscules) — compatibles avec le réseau des cultures annuelles" },
  { id: "haie", label: "Haie arbustive", icon: "🌳", desc: "Haie champêtre, cèdre, aubépine, sureau…", regions: ["quebec","prairies","france_n","france_s","oceanie","moyen_orient"], mycoNetwork: "Mixte MA + ecto — corridor biologique pour le mycélium" },
  { id: "tropicaux", label: "Arbres tropicaux", icon: "🌴", desc: "Manguier, avocatier, palmier, cocotier…", regions: ["afrique_o","afrique_c","asie_se","amerique_c"], mycoNetwork: "MA dominantes — réseau dense en sol humide tropical" },
  { id: "fixateurs", label: "Fixateurs d'azote", icon: "🟢", desc: "Acacia, aulne, robinier, Faidherbia, Gliricidia…", regions: ["quebec","prairies","france_n","france_s","afrique_o","afrique_c","asie_se","amerique_c","moyen_orient","oceanie"], mycoNetwork: "Double symbiose : Frankia/Rhizobium + MA = superchargeur d'azote" },
  { id: "brise_vent", label: "Rangée brise-vent existante", icon: "🌬️", desc: "Ligne d'arbres déjà en place comme protection", regions: ["quebec","prairies","france_n","france_s","afrique_o","afrique_c","asie_se","amerique_c","moyen_orient","oceanie"], mycoNetwork: "Corridor linéaire — étend le réseau fongique vers les parcelles" }
];


// ═══════════════════════════════════════════
// 6. SCORE DE VIABILITÉ — l'algorithme cœur
// ═══════════════════════════════════════════
// 
// Croise TOUTES les variables pour donner un score 0–100 :
// - pH sol vs pH culture (25 pts)
// - Température de germination vs temp régionale au semis (25 pts)
// - Pluviométrie vs besoins hydriques (20 pts)
// - Vent vs tolérance au vent (15 pts)
// - Potentiel mycorhizien du sol (15 pts)
//
// Le fermier voit immédiatement : OPTIMAL (80+), VIABLE (50–79), RISQUÉ (<50)

function calculateViabilityScore(soilKey, cropKey, regionKey) {
  const soil = SOIL_TYPES[soilKey];
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];
  const region = REGIONS[regionKey];
  if (!soil || !crop || !climate) return { total: 0, details: [] };

  const details = [];
  let total = 0;

  // ── 1. pH (25 pts) ──
  const soilPh = { argileux:[6.5,7.5], limoneux:[6.0,7.0], sableux:[5.5,6.5], calcaire:[7.5,8.5], tourbeux:[4.0,5.5], laterite:[4.5,5.5], salin:[7.5,9.0] };
  const [sMin, sMax] = soilPh[soilKey];
  const [cMin, cMax] = crop.needs.ph;
  const phOverlap = Math.max(0, Math.min(sMax, cMax) - Math.max(sMin, cMin));
  const phRange = cMax - cMin;
  const phScore = Math.min(25, Math.round((phOverlap / phRange) * 25));
  total += phScore;
  details.push({
    label: "pH Sol ↔ Culture",
    score: phScore, max: 25,
    note: phScore >= 20 ? `Excellent : sol ${sMin}–${sMax} couvre bien ${cMin}–${cMax}` :
          phScore >= 10 ? `Ajustable : amendements nécessaires (sol ${sMin}–${sMax} vs ${cMin}–${cMax})` :
          `Incompatible : sol ${sMin}–${sMax} vs besoin ${cMin}–${cMax} — fortes corrections`
  });

  // ── 2. Température au semis (25 pts) ──
  const sowWindow = crop.sowingWindows?.[regionKey];
  if (sowWindow) {
    const [sowStart, sowEnd] = sowWindow;
    // Temp moyenne pendant la fenêtre de semis
    let sowTemps = [];
    if (sowStart <= sowEnd) {
      for (let m = sowStart; m <= sowEnd; m++) sowTemps.push(climate.temp[m]);
    } else {
      for (let m = sowStart; m < 12; m++) sowTemps.push(climate.temp[m]);
      for (let m = 0; m <= sowEnd; m++) sowTemps.push(climate.temp[m]);
    }
    const avgSowTemp = sowTemps.reduce((a, b) => a + b, 0) / sowTemps.length;
    const [tMin, tMax] = crop.optimalGermTemp;
    let tempScore = 0;
    if (avgSowTemp >= tMin && avgSowTemp <= tMax) {
      tempScore = 25;
    } else if (avgSowTemp >= tMin - 5 && avgSowTemp <= tMax + 5) {
      tempScore = 15;
    } else {
      tempScore = 5;
    }
    total += tempScore;
    details.push({
      label: "Température de semis",
      score: tempScore, max: 25,
      note: `Temp. moy. au semis : ${avgSowTemp.toFixed(1)}°C (optimal : ${tMin}–${tMax}°C)`
    });
  }

  // ── 3. Pluviométrie vs besoins (20 pts) ──
  const gs = climate.growingSeason;
  let growingRain = 0;
  let growingMonths = 0;
  if (gs[0] <= gs[1]) {
    for (let m = gs[0]; m <= gs[1]; m++) { growingRain += climate.rain[m]; growingMonths++; }
  } else {
    for (let m = gs[0]; m < 12; m++) { growingRain += climate.rain[m]; growingMonths++; }
    for (let m = 0; m <= gs[1]; m++) { growingRain += climate.rain[m]; growingMonths++; }
  }
  const waterRatio = growingRain / crop.waterNeedMm;
  let waterScore = 0;
  if (waterRatio >= 0.8 && waterRatio <= 1.5) waterScore = 20;
  else if (waterRatio >= 0.5 && waterRatio <= 2.0) waterScore = 12;
  else if (waterRatio >= 0.3) waterScore = 6;
  else waterScore = 2;
  // Bonus si sol retient l'eau (argileux, tourbeux)
  if (waterRatio < 0.8 && (soilKey === "argileux" || soilKey === "tourbeux")) waterScore = Math.min(20, waterScore + 4);
  // Malus si sol perd l'eau (sableux) et besoins élevés
  if (waterRatio < 0.8 && soilKey === "sableux") waterScore = Math.max(0, waterScore - 3);
  total += waterScore;
  details.push({
    label: "Eau disponible ↔ Besoins",
    score: waterScore, max: 20,
    note: `Pluie saison : ${growingRain}mm — Besoin culture : ${crop.waterNeedMm}mm (ratio ${waterRatio.toFixed(2)})`
  });

  // ── 4. Vent (15 pts) ──
  const avgWind = climate.wind.reduce((a, b) => a + b, 0) / 12;
  const windPressure = avgWind / 25;  // normalisé : 25 km/h = pression max
  const windResistance = crop.windTolerance;
  let windScore = Math.round(15 * Math.min(1, windResistance / Math.max(0.1, windPressure)));
  windScore = Math.min(15, Math.max(0, windScore));
  total += windScore;
  details.push({
    label: "Résistance au vent",
    score: windScore, max: 15,
    note: `Vent moy. : ${avgWind.toFixed(0)} km/h — Tolérance ${crop.label} : ${(windResistance * 100).toFixed(0)}%${windScore < 8 ? " — BRISE-VENT PRIORITAIRE" : ""}`
  });

  // ── 5. Potentiel mycorhizien (15 pts) ──
  const isNonMyco = crop.companionMyco.includes("Non-mycorhizien");
  let mycoScore = 0;
  if (isNonMyco) {
    mycoScore = 8;  // Neutre — la plante ne bénéficie pas du réseau
    details.push({
      label: "Réseau mycélien",
      score: mycoScore, max: 15,
      note: `${crop.label} ne forme PAS de mycorhizes (Brassicacées/Polygonacées). Le réseau bénéficie quand même aux arbres voisins.`
    });
  } else {
    mycoScore = Math.round(15 * soil.myceliumAffinity);
    details.push({
      label: "Réseau mycélien",
      score: mycoScore, max: 15,
      note: `Affinité sol ${soil.label} : ${(soil.myceliumAffinity * 100).toFixed(0)}% — Colonisation en ${soil.colonizationWeeks} semaines. ${soil.myceliumNote.split('.')[0]}.`
    });
  }
  total += mycoScore;

  return { total, details, grade: total >= 80 ? "OPTIMAL" : total >= 55 ? "VIABLE" : "RISQUÉ" };
}


// ═══════════════════════════════════════════
// 7. CALENDRIER DE COUPE OPTIMALE
// ═══════════════════════════════════════════
// Quand et comment tailler les arbres agroforestiers
// selon la saison et la région

function getOptimalPruningSchedule(regionKey, existingTrees) {
  const climate = CLIMATE_DATA[regionKey];
  const region = REGIONS[regionKey];
  const isTropical = ["afrique_o","afrique_c","asie_se","amerique_c"].includes(regionKey);
  const isTemperate = ["quebec","prairies","france_n"].includes(regionKey);
  const isMed = ["france_s","moyen_orient"].includes(regionKey);

  const schedule = [];

  if (isTemperate) {
    schedule.push({
      period: "Dormance hivernale (Déc–Fév)",
      action: "Taille de formation",
      detail: "Élaguer les branches basses à 2–3m. La sève est descendue, cicatrisation printanière optimale. Le mycélium dormant n'est pas perturbé.",
      trees: "Feuillus, noyers, fruitiers",
      biomassUse: "BRF → mulch au pied des rangs de culture. Rapport C/N ~80 idéal pour stimuler le mycélium décomposeur.",
      moonTip: "Lune descendante = meilleure cicatrisation (savoirs traditionnels, non prouvé scientifiquement)"
    });
    schedule.push({
      period: "Fin d'été (Août–Sept)",
      action: "Taille verte / éclaircissage",
      detail: "Couper les branches qui ombragent les cultures à maturité. Ne PAS tailler >30% du houppier en une seule fois — stress excessif.",
      trees: "Tous les arbres en allées agroforestières",
      biomassUse: "Feuilles vertes = engrais azoté direct (C/N ~15). Épandre en mulch frais sur les interrangs.",
      moonTip: "Après la récolte des fruits pour les fruitiers"
    });
  }

  if (isTropical) {
    schedule.push({
      period: "Début de saison sèche",
      action: "Taille de régulation (chop & drop)",
      detail: "Couper 50–70% de la canopée des fixateurs d'azote (Gliricidia, Leucaena). La biomasse couvre le sol AVANT que la sécheresse n'arrive — elle conserve l'humidité et nourrit le mycélium.",
      trees: "Fixateurs N₂, arbres de service",
      biomassUse: "Mulch azoté sur place. 5–10 t/ha de biomasse = 100–200 kg N/ha. Le mycélium décompose et redistribue aux cultures.",
      moonTip: "Avant les grands vents de saison sèche (Harmattan, alizés)"
    });
    schedule.push({
      period: "Mi-saison des pluies",
      action: "Éclaircissage léger",
      detail: "Réduire l'ombrage si >60% de couverture. Les cultures ont besoin de lumière en phase de fructification.",
      trees: "Canopée supérieure",
      biomassUse: "Bois → piquets, tuteurs. Feuilles → compost ou mulch.",
      moonTip: "Après un épisode de fortes pluies (le sol est mou, les racines cicatrisent mieux)"
    });
  }

  if (isMed) {
    schedule.push({
      period: "Automne (Oct–Nov)",
      action: "Taille après récolte",
      detail: "Élaguer après les olives/amandes. Les pluies d'automne favorisent la cicatrisation. NE PAS tailler en été sec — risque de dessèchement des plaies.",
      trees: "Oliviers, amandiers, caroubiers",
      biomassUse: "Bois d'olivier = excellent charbon (biochar artisanal). Feuilles = mulch anti-érosion.",
      moonTip: "Avant le Mistral d'hiver — réduire la prise au vent"
    });
  }

  // Conseil spécifique si brise-vent existant
  if (existingTrees.includes("brise_vent")) {
    schedule.push({
      period: "Tous les 3–5 ans",
      action: "Entretien du brise-vent",
      detail: "NE PAS écimer le brise-vent — cela réduit son efficacité. Élaguer uniquement les branches mortes. Maintenir une porosité de 40–50% (PAS un mur opaque — crée des turbulences pires).",
      trees: "Rangée brise-vent",
      biomassUse: "Branches mortes → BRF pour les interrangs",
      moonTip: "Vérifier la hauteur vs espacement culture : protection optimale = 10–15× la hauteur"
    });
  }

  return schedule;
}


// ═══════════════════════════════════════════
// 8. MODULE MYCÉLIUM AVANCÉ — "L'INTERNET DU SOL"
// ═══════════════════════════════════════════
// 
// Le réseau mycorhizien est l'infrastructure de communication et
// de transport du sol. Il connecte les arbres aux cultures, 
// transfère carbone, azote, phosphore, eau, et même des signaux
// de défense chimique entre plantes.
//
// Ce module calcule le POTENTIEL DE CONNEXION du système complet.

function calculateMyceliumNetwork(soilKey, cropKey, regionKey, existingTrees) {
  const soil = SOIL_TYPES[soilKey];
  const crop = CROPS[cropKey];
  const climate = CLIMATE_DATA[regionKey];

  const network = {
    connectionScore: 0,  // 0–100 : qualité potentielle du réseau
    timeline: [],         // étapes de colonisation
    boosters: [],         // actions pour améliorer le réseau
    warnings: [],         // risques pour le réseau
    species: [],          // espèces fongiques recommandées
    woodWideWeb: {}       // potentiel de connexion arbres ↔ cultures
  };

  // Score de base = affinité du sol
  let score = soil.myceliumAffinity * 40;

  // Bonus arbres existants — chaque arbre mature a un réseau fongique associé
  const treeBonus = existingTrees.filter(t => t !== "aucun").length * 8;
  score += Math.min(30, treeBonus);

  // Bonus fixateurs d'azote — double symbiose = réseau turbo
  if (existingTrees.includes("fixateurs")) {
    score += 10;
    network.boosters.push({
      action: "Les fixateurs d'azote existants ont une DOUBLE symbiose (bactéries N₂ + mycorhizes). Ils servent de 'hub' au réseau fongique — plantez vos cultures PROCHES de ces arbres.",
      impact: "+10–15% transfert d'azote vers les cultures voisines"
    });
  }

  // Malus sol salin
  if (soilKey === "salin") score -= 15;

  // Bonus si la culture est mycorhizienne (pas Brassicacée/sarrasin)
  const isNonMyco = crop.companionMyco.includes("Non-mycorhizien");
  if (isNonMyco) {
    score -= 10;
    network.warnings.push(`${crop.label} ne forme PAS de mycorhizes. Le réseau fongique bénéficiera aux ARBRES mais pas directement à la culture. Alterner avec une culture mycorhizienne dans la rotation pour maintenir le réseau.`);
  }

  score = Math.min(100, Math.max(0, Math.round(score)));
  network.connectionScore = score;

  // Timeline de colonisation
  const weeks = soil.colonizationWeeks;
  network.timeline = [
    { week: 0, event: "Inoculation", detail: `Appliquer les MA (${soil.dominantFungi[0]}) en enrobage de semences ou dans le trou de plantation. 10–20g par plant ou 5–10 kg/ha.` },
    { week: Math.round(weeks * 0.3), event: "Premiers hyphes", detail: "Les hyphes fongiques commencent à explorer le sol autour des racines. Zone d'exploration ×10 par rapport aux racines seules." },
    { week: Math.round(weeks * 0.6), event: "Colonisation active", detail: "Les arbuscules se forment dans les cellules racinaires. Début du transfert de phosphore sol→plante et carbone plante→champignon." },
    { week: weeks, event: "Réseau fonctionnel", detail: "Le réseau mycorhizien est opérationnel. Les hyphes s'étendent sur plusieurs mètres, connectant potentiellement arbres et cultures." },
    { week: weeks * 2, event: "Réseau mature", detail: "Connexions inter-plantes établies. Le 'Wood Wide Web' commence à fonctionner : transfert de C, N, P, eau et signaux chimiques entre arbres et cultures." },
    { week: weeks * 4, event: "Réseau climax", detail: "Réseau dense et résilient. Auto-entretenu si le sol n'est pas perturbé (pas de labour profond, mulch permanent, rotations mycorhiziennes)." }
  ];

  // Boosters universels
  network.boosters.push({
    action: "ZÉRO LABOUR — Le labour détruit physiquement le réseau fongique. Passer au semis direct ou travail superficiel (<5cm).",
    impact: "Conservation de 70–90% du réseau existant"
  });
  network.boosters.push({
    action: "Mulch permanent — BRF (Bois Raméal Fragmenté) est le carburant préféré du mycélium. 80–120 m³/ha.",
    impact: "Accélère la colonisation de 30–50%"
  });
  network.boosters.push({
    action: "Rotation mycorhizienne — Alterner cultures MA-compatibles. Éviter 2 Brassicacées consécutives.",
    impact: "Maintient le réseau actif entre les saisons"
  });

  // Espèces spécifiques
  network.species = [
    ...soil.dominantFungi.map(f => ({ name: f, source: "Indigène au sol", priority: 1 })),
    ...crop.companionMyco.filter(c => c !== "Non-mycorhizien").map(f => ({ name: f, source: `Symbiote de ${crop.label}`, priority: 1 }))
  ];

  // Wood Wide Web — potentiel de connexion
  const hasTreesNearby = !existingTrees.includes("aucun") || existingTrees.length === 0;
  network.woodWideWeb = {
    potential: hasTreesNearby ? "ÉLEVÉ" : "À CONSTRUIRE",
    detail: hasTreesNearby
      ? "Les arbres existants ont probablement un réseau fongique mature. En plantant vos cultures dans un rayon de 5–15m, elles peuvent SE CONNECTER au réseau des arbres via les hyphes communs. Résultat : les arbres 'nourrissent' les cultures en eau et nutriments."
      : "Pas d'arbres = pas de réseau existant. Les arbres recommandés prendront 3–5 ans pour établir un réseau mature. En attendant, l'inoculation directe des cultures est la priorité."
  };

  return network;
}


// ═══════════════════════════════════════════
// EXPORT — Tout est accessible pour les sections suivantes
// ═══════════════════════════════════════════


// ═══════════════════════════════════════════════════════════════════════════
// SECTION 2 — PERMACULTURE, GUILDES, COUVERTS, BIOCHAR, RÉGÉNÉRATION
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 2 — PERMACULTURE · GUILDES · COUVERTS · BIOCHAR · RÉGÉNÉRATION
// ═══════════════════════════════════════════════════════════════════════════
//
// Cette section s'intègre à la Section 1 (moteur climat/sol/mycélium).
// Elle ajoute les TECHNIQUES de permaculture et d'agriculture régénérative
// qui transforment un champ en ÉCOSYSTÈME productif.
//
// POURQUOI C'EST COMPATIBLE :
// ──────────────────────────
// L'agroforesterie dit QUELS arbres planter et OÙ.
// La permaculture dit COMMENT les associer pour qu'ils se RENFORCENT.
// L'agriculture régénérative dit COMMENT nourrir le sol qui nourrit tout.
//
// Ces trois disciplines sont les TROIS PILIERS du même système.
// Le mycélium est le TISSU CONJONCTIF qui les relie tous.
//
// ═══════════════════════════════════════════════════════════════════════════


// ═══════════════════════════════════════════
// 1. GUILDES DE PERMACULTURE
// ═══════════════════════════════════════════
//
// Une guilde = un groupe de plantes qui se soutiennent mutuellement.
// Chaque plante a un RÔLE dans la guilde :
//   - Fixateur d'azote (nourrit les voisins)
//   - Accumulateur dynamique (remonte les minéraux profonds)
//   - Répulsif / attracteur (gestion naturelle des ravageurs)
//   - Couvre-sol (protège le sol, conserve l'humidité)
//   - Producteur principal (la culture de rente)
//
// Les guildes sont filtrées par RÉGION et par SOL (via la Section 1).

const GUILDS = {
  // ── GUILDE TROPICALE : CAFÉ + CANOPÉE ──
  // Le café est une plante de sous-bois — il DOIT pousser à l'ombre.
  // C'est l'exemple parfait de la synergie agroforesterie × permaculture.
  cafe_canopy: {
    id: "cafe_canopy",
    name: "Guilde caféière multi-strate",
    icon: "☕🌴",
    regions: ["afrique_c", "afrique_o", "amerique_c", "asie_se"],
    soils: ["laterite", "limoneux", "argileux", "tourbeux"],
    description: "Le système caféier traditionnel le plus productif au monde. 3 à 4 strates végétales qui reproduisent la structure de la forêt tropicale.",
    layers: [
      {
        strate: "Canopée haute (15–25m)",
        species: ["Inga edulis (Inga)", "Erythrina poeppigiana", "Cordia alliodora"],
        role: "Ombrage filtré 40–60%, fixation N₂ (Inga : 40–60 kg N/ha/an), bois d'œuvre",
        spacing: "12–15m entre arbres de canopée",
        pruningNote: "Élaguer 1×/an en début de saison sèche pour maintenir 40–60% d'ombrage — PAS PLUS"
      },
      {
        strate: "Strate intermédiaire (5–10m)",
        species: ["Musa spp. (Bananier)", "Citrus spp. (Agrumes)", "Persea americana (Avocatier)"],
        role: "Diversification revenus, ombrage complémentaire, biomasse de mulch",
        spacing: "4–6m en quinconce",
        pruningNote: "Récolter les régimes de bananes régulièrement — le pseudotronc coupé = mulch azoté"
      },
      {
        strate: "Strate productive (1–3m)",
        species: ["Coffea arabica (Café)", "Coffea canephora (Robusta)"],
        role: "Culture de rente principale",
        spacing: "2–3m entre plants de café",
        pruningNote: "Recépage tous les 5–7 ans pour rajeunir les plants"
      },
      {
        strate: "Couvre-sol (0–0.5m)",
        species: ["Arachis pintoi (Arachide pérenne)", "Desmodium spp.", "Canavalia ensiformis"],
        role: "Fixation N₂, suppression adventices, protection sol, habitat auxiliaires",
        spacing: "Semis à la volée entre les rangs de café",
        pruningNote: "Faucher 2–3×/an, laisser la biomasse sur place"
      }
    ],
    synergies: [
      "L'Inga fixe 40–60 kg N/ha/an → réduit les besoins en engrais du café de 50%",
      "Le bananier produit un revenu PENDANT que le café grandit (3 ans avant 1re récolte)",
      "Le couvre-sol Arachis pintoi fixe 20–40 kg N/ha/an supplémentaires",
      "Le mulch permanent nourrit le réseau mycorhizien → absorption P ×3 pour le café",
      "Biodiversité = contrôle naturel du scolyte du café (parasitoïdes, oiseaux)"
    ],
    yieldImpact: "+20–40% de rendement café vs monoculture plein soleil (ICRAF, 2019)",
    myceliumRole: "Les MA du café (Glomus clarum) se connectent aux racines de l'Inga via un réseau commun. L'Inga transfère de l'azote fixé au café via les hyphes mycorhiziens. C'est le Wood Wide Web en action."
  },

  // ── LES TROIS SŒURS (Milpa) — la guilde la plus ancienne du monde ──
  // Maïs + Haricot + Courge : 7000 ans de permaculture mésoaméricaine
  three_sisters: {
    id: "three_sisters",
    name: "Les Trois Sœurs (Milpa)",
    icon: "🌽🫛🎃",
    regions: ["quebec", "france_n", "france_s", "amerique_c", "afrique_o", "afrique_c"],
    soils: ["limoneux", "argileux", "sableux", "laterite"],
    description: "La guilde ancestrale mésoaméricaine : 7000 ans de sagesse agricole. Chaque plante remplit un rôle que les deux autres ne peuvent pas.",
    layers: [
      {
        strate: "Tuteur vivant (2–3m)",
        species: ["Zea mays (Maïs)"],
        role: "Structure verticale — le haricot grimpe dessus. Capture lumière et vent en hauteur.",
        spacing: "0.8–1m entre pieds",
        pruningNote: "Ne pas élaguer — la tige entière sert de tuteur"
      },
      {
        strate: "Grimpant (0–3m)",
        species: ["Phaseolus vulgaris (Haricot grimpant)", "Vigna unguiculata (Niébé en zone tropicale)"],
        role: "FIXATION D'AZOTE : 40–80 kg N/ha/an. Grimpe sur le maïs. Enrichit le sol pour le cycle suivant.",
        spacing: "1 plant de haricot au pied de chaque maïs",
        pruningNote: "Ne pas toucher — la biomasse aérienne retourne au sol après récolte"
      },
      {
        strate: "Couvre-sol (0–0.5m)",
        species: ["Cucurbita spp. (Courge)", "Cucurbita moschata (Butternut)"],
        role: "Les grandes feuilles COUVRENT le sol → suppression des mauvaises herbes, conservation de l'humidité, protection du mycélium.",
        spacing: "1 plant tous les 2–3 pieds de maïs",
        pruningNote: "Laisser ramper librement — c'est son travail"
      }
    ],
    synergies: [
      "Le maïs = tuteur gratuit pour le haricot (économie de piquets)",
      "Le haricot = engrais vivant (40–80 kg N/ha/an → nourrit le maïs gourmand en N)",
      "La courge = mulch vivant (couvre le sol → -60% évaporation, -80% adventices)",
      "Les 3 ensemble produisent PLUS de calories/ha que le maïs seul (+20–30%)",
      "La diversité attire les pollinisateurs et repousse certains ravageurs",
      "Le réseau racinaire triple = plus de matière organique → nourrit le mycélium"
    ],
    yieldImpact: "+15–30% de calories totales par hectare vs maïs monoculture (Mt Pleasant 2016)",
    myceliumRole: "Le haricot fixe l'azote via Rhizobium, mais aussi via les MA (Glomus intraradices). Le réseau mycorhizien transfère une partie de cet azote vers le maïs voisin. La courge, elle, ne fixe pas d'N mais ses racines étendues hébergent un réseau MA dense qui décompose la matière organique."
  },

  // ── GUILDE SAHÉLIENNE : FAIDHERBIA + CÉRÉALES ──
  // Le système le plus prometteur pour nourrir l'Afrique
  faidherbia_cereal: {
    id: "faidherbia_cereal",
    name: "Faidherbia + Céréales sahéliennes",
    icon: "🌳🌾",
    regions: ["afrique_o", "afrique_c"],
    soils: ["sableux", "laterite", "limoneux", "salin"],
    description: "Le Faidherbia albida est l'arbre MIRACLE du Sahel. Sa phénologie est INVERSÉE : il perd ses feuilles en saison des pluies (quand les cultures poussent) et les garde en saison sèche. ZÉRO compétition lumineuse.",
    layers: [
      {
        strate: "Canopée (8–15m)",
        species: ["Faidherbia albida"],
        role: "Fixation N₂ (40–80 kg/ha/an). Ombrage en saison sèche = protection du sol. Phénologie inversée = 0% compétition avec les céréales.",
        spacing: "15–25m (≈25–40 arbres/ha)",
        pruningNote: "NE PAS TAILLER en saison des pluies. Élaguer les branches basses en saison sèche si nécessaire."
      },
      {
        strate: "Culture principale (0.5–2m)",
        species: ["Pennisetum glaucum (Mil)", "Sorghum bicolor (Sorgho)", "Zea mays (Maïs)"],
        role: "Culture vivrière de base. Bénéficie directement de l'azote fixé et de la litière du Faidherbia.",
        spacing: "Standard pour chaque céréale",
        pruningNote: "Laisser les résidus de récolte AU SOL — ils nourrissent le mycélium"
      },
      {
        strate: "Intercalaire fixateur (0.5–1m)",
        species: ["Vigna unguiculata (Niébé)", "Arachis hypogaea (Arachide)", "Cajanus cajan (Pois d'Angole)"],
        role: "Fixation N₂ complémentaire, diversification alimentaire, couvre-sol partiel",
        spacing: "Alterner 2 rangs céréale / 1 rang légumineuse",
        pruningNote: "Incorporer la biomasse après récolte des gousses"
      }
    ],
    synergies: [
      "Sous un Faidherbia mature, le rendement du mil augmente de +50–200% (Garrity et al. 2010, ICRAF)",
      "Les feuilles tombées en saison sèche = 2–4 t/ha de litière riche en N",
      "L'ombre en saison sèche protège le bétail (système agrosylvopastoral)",
      "Le bois mort = combustible, réduisant la déforestation locale",
      "La légumineuse intercalaire fixe 30–60 kg N/ha/an supplémentaires"
    ],
    yieldImpact: "+50–200% rendement céréales sous Faidherbia mature vs plein champ (ICRAF méta-analyse, n=500+)",
    myceliumRole: "Le Faidherbia héberge des MA (Glomus etunicatum) qui forment un réseau COMMUN avec les racines du mil et du sorgho. En saison sèche, les hyphes du Faidherbia transportent l'eau des couches profondes (hydraulic lift) vers les couches superficielles — bénéficiant au mycélium et aux cultures de la saison suivante."
  },

  // ── GUILDE TEMPÉRÉE : NOYER + CÉRÉALES EN ALLÉES ──
  temperate_alley: {
    id: "temperate_alley",
    name: "Allées agroforestières tempérées",
    icon: "🌳🌾🌳",
    regions: ["quebec", "prairies", "france_n", "france_s", "oceanie"],
    soils: ["limoneux", "argileux", "calcaire", "sableux"],
    description: "Le système européen/nord-américain classique : rangs d'arbres espacés avec cultures annuelles entre les allées. Optimisé pour les grandes parcelles mécanisées.",
    layers: [
      {
        strate: "Arbres de rente (10–20m à maturité)",
        species: ["Juglans × intermedia (Noyer hybride)", "Prunus avium (Merisier)", "Sorbus domestica (Cormier)"],
        role: "Bois d'œuvre haute valeur (noyer = 2000–5000€/m³ à maturité). Revenu à long terme.",
        spacing: "24–36m entre rangs d'arbres, 8–12m entre arbres dans le rang",
        pruningNote: "Élagage de formation annuel les 10 premières années (Déc–Fév). Objectif : fût droit de 4–6m sans branches."
      },
      {
        strate: "Arbustes fixateurs dans le rang d'arbres (2–4m)",
        species: ["Elaeagnus × ebbingei", "Alnus cordata (Aulne de Corse)", "Hippophae rhamnoides (Argousier)"],
        role: "Fixation N₂ (30–100 kg/ha/an), brise-vent bas, fruits (argousier), biomasse pour mulch",
        spacing: "2–3m dans le rang, entre les arbres de rente",
        pruningNote: "Recéper (couper à 30cm) tous les 3–4 ans → biomasse pour BRF + régénération vigoureuse"
      },
      {
        strate: "Culture annuelle en allée (0.5–2m)",
        species: ["Blé", "Orge", "Colza", "Maïs", "Soja", "Pomme de terre"],
        role: "Culture de rente annuelle. Les allées de 24–36m permettent le passage des machines.",
        spacing: "Culture standard, à ≥3m du rang d'arbres (compétition racinaire)",
        pruningNote: "Résidus de culture = mulch ou incorporation superficielle (pas de labour profond !)"
      },
      {
        strate: "Bande enherbée au pied des arbres (0–0.5m)",
        species: ["Trifolium repens (Trèfle blanc)", "Medicago lupulina (Minette)", "Lolium perenne (Ray-grass)"],
        role: "Fixation N₂ (trèfle), suppression adventices, habitat auxiliaires, protection racines arbres",
        spacing: "Semis en bande de 2m de large au pied de chaque rang d'arbres",
        pruningNote: "Faucher 2–3×/an, laisser la biomasse sur place"
      }
    ],
    synergies: [
      "Les arbres réduisent le vent dans l'allée de 30–50% → moins de verse du blé",
      "La litière des arbres apporte 1–3 t/ha/an de matière organique dans l'allée",
      "Les fixateurs d'azote dans le rang enrichissent le sol : -20–30% d'engrais azoté nécessaire",
      "Le noyer produit 200–500€/arbre de bois à 30–40 ans (capital sur pied)",
      "La biodiversité (haie linéaire) attire les auxiliaires → -30% de pesticides",
      "⚠️ ATTENTION JUGLONE : le noyer secrète de la juglone, toxique pour tomates, pommes de terre, luzerne. Compatible avec blé, maïs, soja, haricot."
    ],
    yieldImpact: "Rendement culture : -5 à +10% (variable). Revenu total hectare : +30–50% grâce au bois et aux fruits (Dupraz & Liagre 2008)",
    myceliumRole: "Le noyer forme des ectomycorhizes (Tuber spp. — potentiel truffier !). Les cultures annuelles forment des MA. Les deux réseaux coexistent et se connectent via les hyphes d'espèces 'pont' comme Glomus intraradices. Le trèfle au pied des arbres maintient le réseau MA actif toute l'année."
  },

  // ── GUILDE MÉDITERRANÉENNE : OLIVIER + LAVANDE + LÉGUMINEUSES ──
  olive_lavender: {
    id: "olive_lavender",
    name: "Guilde méditerranéenne olivier",
    icon: "🫒💜",
    regions: ["france_s", "moyen_orient"],
    soils: ["calcaire", "limoneux", "sableux"],
    description: "Le système agrosylvopastoral méditerranéen millénaire : oliviers espacés, cultures intercalaires, aromantiques et légumineuses. Adapté à la sécheresse.",
    layers: [
      {
        strate: "Arbre principal (5–10m)",
        species: ["Olea europaea (Olivier)", "Prunus dulcis (Amandier)"],
        role: "Production fruits/huile. Ombrage léger (canopée aérée). Racine pivot profonde = pas de compétition avec les annuelles.",
        spacing: "8–12m en quinconce",
        pruningNote: "Taille douce après récolte (Nov). NE JAMAIS tailler en été sec — les plaies ne cicatrisent pas."
      },
      {
        strate: "Aromatiques (0.3–1m)",
        species: ["Lavandula spp. (Lavande)", "Rosmarinus off. (Romarin)", "Thymus spp. (Thym)"],
        role: "Répulsif ravageurs (huiles essentielles), attracteur pollinisateurs, revenu complémentaire, couvre-sol aromatique",
        spacing: "1–1.5m en bordure de rang d'oliviers",
        pruningNote: "Tailler après floraison (Août) — la biomasse sèche = excellent mulch odorant"
      },
      {
        strate: "Légumineuses de couverture (0.2–0.5m)",
        species: ["Vicia sativa (Vesce)", "Medicago sativa (Luzerne)", "Trifolium subterraneum (Trèfle souterrain)"],
        role: "Fixation N₂ (40–80 kg/ha/an), couverture du sol en hiver, pâturage ovin possible",
        spacing: "Semis à la volée entre les rangs en Septembre (début des pluies)",
        pruningNote: "Laisser grainer naturellement (trèfle souterrain) ou faucher au printemps"
      }
    ],
    synergies: [
      "La lavande attire les pollinisateurs qui améliorent la nouaison des olives (+15%)",
      "Le romarin et le thym repoussent la mouche de l'olive (Bactrocera oleae)",
      "Les légumineuses fixent l'azote pendant la saison humide → disponible au printemps pour l'olivier",
      "Le pâturage ovin en hiver fertilise et contrôle l'herbe — système agrosylvopastoral complet",
      "La couverture végétale hivernale protège le sol de l'érosion (pluies méditerranéennes violentes)"
    ],
    yieldImpact: "Huile d'olive : stable à +10%. Revenu total : +40–60% grâce à la lavande, miel, pâturage (Ferrara et al. 2021)",
    myceliumRole: "L'olivier forme des MA (Glomus intraradices, G. mosseae) qui s'étendent sur 3–5m autour de chaque arbre. Les légumineuses intercalaires partagent le même réseau — le transfert d'azote fixé vers l'olivier via les hyphes est documenté (Ferrara 2019)."
  },

  // ── GUILDE RIZICOLE : RIZ + AZOLLA + POISSON ──
  rice_azolla: {
    id: "rice_azolla",
    name: "Riziculture intégrée Azolla-Poisson",
    icon: "🍚🐟",
    regions: ["asie_se", "afrique_o", "afrique_c"],
    soils: ["argileux", "limoneux", "laterite"],
    description: "Le système rizicole traditionnel asiatique : rizière + Azolla (fougère flottante fixatrice d'azote) + poisson/canard. Mimétisme d'un écosystème aquatique productif.",
    layers: [
      {
        strate: "Arbres de bordure (5–15m)",
        species: ["Gliricidia sepium", "Sesbania grandiflora", "Moringa oleifera"],
        role: "Fixation N₂ sur les diguettes, brise-vent, biomasse de mulch pour la saison sèche",
        spacing: "5–8m sur les bords de la rizière",
        pruningNote: "Élaguer au début de la saison des pluies → biomasse dans la rizière avant inondation"
      },
      {
        strate: "Culture principale (0.5–1.2m)",
        species: ["Oryza sativa (Riz paddy)"],
        role: "Culture vivrière de base",
        spacing: "Repiquage standard 20×20cm",
        pruningNote: "Chaume de riz post-récolte = laisser sur place, ne PAS brûler"
      },
      {
        strate: "Couvre-eau flottant (0cm)",
        species: ["Azolla pinnata", "Azolla caroliniana"],
        role: "Fixe 30–60 kg N/ha/saison via sa symbiose avec Anabaena azollae (cyanobactérie). Supprime les adventices aquatiques. Réduit l'évaporation de 15%.",
        spacing: "Inoculer 500 kg/ha d'Azolla fraîche à la mise en eau",
        pruningNote: "L'Azolla se multiplie seule — récolter l'excédent comme aliment volaille/poisson"
      },
      {
        strate: "Poisson/canard (dans l'eau)",
        species: ["Tilapia", "Carpe", "Canard de Barbarie"],
        role: "Les poissons mangent les ravageurs (larves de moustiques, escargots). Les canards mangent les mauvaises herbes et les insectes. Leurs déjections = engrais.",
        spacing: "5000–10000 alevins/ha ou 300–500 canards/ha",
        pruningNote: "Introduire les poissons 2 semaines après repiquage du riz"
      }
    ],
    synergies: [
      "L'Azolla fixe 30–60 kg N/ha → réduit l'urée de 50–75%",
      "Les poissons mangent les larves de moustiques → santé publique",
      "Les déjections de poisson/canard = 20–30 kg N/ha supplémentaires",
      "Revenu poisson/canard = diversification économique (+30–50% revenu)",
      "Le système réduit les émissions de méthane de la rizière de 20–30% (l'Azolla limite la fermentation anaérobie)"
    ],
    yieldImpact: "Riz : +10–20% grâce à l'azote fixé. Revenu total : +50–80% avec poisson + Azolla (IRRI 2020)",
    myceliumRole: "Le riz forme des MA même en conditions inondées (Glomus mosseae), surtout en riziculture aérobie (SRI). Les arbres de bordure (Gliricidia) hébergent un réseau MA terrestre qui s'étend vers les diguettes. En saison sèche, ce réseau colonise les racines de riz restantes."
  }
};


// ═══════════════════════════════════════════
// 2. COUVERTS VÉGÉTAUX PAR SAISON ET RÉGION
// ═══════════════════════════════════════════
//
// Le couvert végétal est la "peau" du sol.
// Il protège le mycélium, fixe l'azote, nourrit la vie du sol,
// et prépare le terrain pour la culture suivante.
//
// Règle d'or de la permaculture : LE SOL NE DOIT JAMAIS ÊTRE NU.

const COVER_CROPS = {
  // ── COUVERTS D'HIVER (zones tempérées) ──
  winter_temperate: {
    id: "winter_temperate",
    name: "Couvert d'hiver tempéré",
    icon: "❄️🌱",
    regions: ["quebec", "prairies", "france_n", "france_s", "oceanie"],
    sowingTrigger: "Semer immédiatement après la récolte de la culture principale (Août–Oct)",
    destructionTrigger: "Rouler/faucher 2–3 semaines avant le semis de printemps. NE PAS labourer — mulch sur place.",
    species: [
      {
        name: "Seigle céréalier (Secale cereale)",
        role: "Structure racinaire profonde (1.5m), suppression adventices (allélopathie), biomasse abondante (5–8 t MS/ha)",
        nitrogenFix: 0,
        biomass: "5–8 t MS/ha",
        myceliumBenefit: "Racines profondes = corridor pour les hyphes fongiques. Le seigle héberge des MA qui maintiennent le réseau pendant l'hiver.",
        sowingRate: "80–100 kg/ha"
      },
      {
        name: "Vesce velue (Vicia villosa)",
        role: "FIXATION N₂ : 80–150 kg N/ha. Couvre-sol dense. Excellente en mélange avec le seigle.",
        nitrogenFix: 120,
        biomass: "3–5 t MS/ha",
        myceliumBenefit: "Double symbiose Rhizobium + MA. Le réseau fongique transporte l'azote fixé vers les racines des arbres voisins.",
        sowingRate: "20–30 kg/ha"
      },
      {
        name: "Trèfle incarnat (Trifolium incarnatum)",
        role: "Fixation N₂ modérée, floraison précoce = nourriture abeilles au printemps",
        nitrogenFix: 60,
        biomass: "2–4 t MS/ha",
        myceliumBenefit: "MA compatible — maintient le réseau fongique actif pendant la floraison printanière",
        sowingRate: "15–20 kg/ha"
      },
      {
        name: "Phacélie (Phacelia tanacetifolia)",
        role: "Non-Brassicacée, non-Légumineuse = coupe les cycles de maladies. Attracteur pollinisateurs majeur.",
        nitrogenFix: 0,
        biomass: "2–4 t MS/ha",
        myceliumBenefit: "Forme des MA — excellent pour maintenir le réseau entre 2 cultures de Brassicacées (qui elles ne forment PAS de MA)",
        sowingRate: "8–12 kg/ha"
      }
    ],
    bestMix: {
      name: "Mélange idéal : Seigle 60 kg + Vesce 20 kg + Phacélie 5 kg/ha",
      why: "Le seigle structure, la vesce fixe l'azote, la phacélie attire les pollinisateurs. 3 fonctions complémentaires.",
      totalN: "80–120 kg N/ha fixé par la vesce",
      totalBiomass: "8–12 t MS/ha → mulch épais qui nourrit le mycélium tout l'hiver"
    }
  },

  // ── COUVERTS DE SAISON SÈCHE (zones tropicales) ──
  dry_tropical: {
    id: "dry_tropical",
    name: "Couvert de saison sèche tropical",
    icon: "☀️🌱",
    regions: ["afrique_o", "afrique_c", "asie_se", "amerique_c"],
    sowingTrigger: "Semer à la fin de la saison des pluies, quand le sol est encore humide (Oct–Nov en Afrique de l'Ouest)",
    destructionTrigger: "Faucher au retour des pluies. La biomasse sèche sert de mulch qui conserve les premières pluies.",
    species: [
      {
        name: "Mucuna pruriens (Mucuna)",
        role: "LE roi des couverts tropicaux. Fixe 100–200 kg N/ha. Biomasse : 8–15 t MS/ha. Supprime Imperata (mauvaise herbe agressive).",
        nitrogenFix: 150,
        biomass: "8–15 t MS/ha",
        myceliumBenefit: "Couverture dense = humidité conservée sous le mulch → le mycélium survit à la saison sèche",
        sowingRate: "30–40 kg/ha"
      },
      {
        name: "Cajanus cajan (Pois d'Angole)",
        role: "Fixation N₂, racine pivot profonde (2m+), graines comestibles (protéines), bois de feu, survit 2–3 saisons",
        nitrogenFix: 80,
        biomass: "4–8 t MS/ha",
        myceliumBenefit: "Racine pivot = corridor profond pour le mycélium. Reste vivant en saison sèche = maintient le réseau fongique actif.",
        sowingRate: "20–30 kg/ha"
      },
      {
        name: "Crotalaria juncea (Chanvre du Bengale)",
        role: "Fixation N₂ rapide (60 jours), suppression nématodes, biomasse abondante",
        nitrogenFix: 100,
        biomass: "5–10 t MS/ha",
        myceliumBenefit: "Croissance rapide = colonisation mycorhizienne rapide. Le réseau se remet en place vite après la perturbation de la récolte.",
        sowingRate: "25–35 kg/ha"
      }
    ],
    bestMix: {
      name: "Mélange : Mucuna 25 kg + Pois d'Angole 15 kg/ha",
      why: "Le Mucuna couvre le sol rapidement (2 mois). Le Pois d'Angole survit et fixe de l'azote même en saison sèche grâce à sa racine pivot.",
      totalN: "100–180 kg N/ha",
      totalBiomass: "10–15 t MS/ha"
    }
  },

  // ── COUVERT D'ÉTÉ (entre deux cultures) ──
  summer_inter: {
    id: "summer_inter",
    name: "Engrais vert d'été (inter-culture)",
    icon: "☀️🌿",
    regions: ["quebec", "prairies", "france_n", "france_s", "oceanie", "moyen_orient"],
    sowingTrigger: "Semer dès la récolte du blé/orge d'hiver (Juin–Juil) pour couvrir le sol en été",
    destructionTrigger: "Rouler ou geler naturellement avant le semis d'automne",
    species: [
      {
        name: "Sarrasin (Fagopyrum esculentum)",
        role: "Croissance ultra-rapide (6 semaines pour couvrir). Solubilise le phosphore. Floraison = nourriture abeilles.",
        nitrogenFix: 0,
        biomass: "2–4 t MS/ha en 60 jours",
        myceliumBenefit: "⚠️ Non-mycorhizien ! Mais sa croissance rapide protège le sol et les hyphes fongiques existants du dessèchement estival.",
        sowingRate: "40–60 kg/ha"
      },
      {
        name: "Moutarde blanche (Sinapis alba)",
        role: "Biofumigation (glucosinolates = nettoyage pathogènes sol). Croissance très rapide.",
        nitrogenFix: 0,
        biomass: "3–5 t MS/ha",
        myceliumBenefit: "⚠️ Brassicacée = NON MYCORHIZIENNE et les glucosinolates peuvent réduire temporairement le réseau MA. Alterner avec des espèces MA l'année suivante.",
        sowingRate: "10–15 kg/ha"
      },
      {
        name: "Trèfle d'Alexandrie (Trifolium alexandrinum)",
        role: "Fixation N₂ rapide en été. Fauche possible (fourrage). Repousse après coupe.",
        nitrogenFix: 60,
        biomass: "3–5 t MS/ha",
        myceliumBenefit: "MA compatible — maintient et enrichit le réseau fongique pendant l'été. Préférer au sarrasin/moutarde si le mycélium est prioritaire.",
        sowingRate: "15–20 kg/ha"
      }
    ],
    bestMix: {
      name: "Mélange : Sarrasin 30 kg + Trèfle d'Alexandrie 10 kg/ha",
      why: "Le sarrasin couvre vite et solubilise le P. Le trèfle fixe l'azote et maintient le réseau MA. Éviter la moutarde si vous avez investi dans un réseau mycorhizien.",
      totalN: "40–60 kg N/ha",
      totalBiomass: "5–8 t MS/ha"
    }
  }
};


// ═══════════════════════════════════════════
// 3. BIOCHAR — LE CORAIL DU SOL
// ═══════════════════════════════════════════
//
// Le biochar est du charbon de bois produit par pyrolyse (combustion sans oxygène).
// Il agit comme un "récif corallien" dans le sol :
// - Sa structure poreuse héberge le mycélium
// - Il retient l'eau et les nutriments (CEC ×2–10 en sol sableux)
// - Il séquestre le carbone pour 500–1000 ans
// - Il est le COMPLÉMENT PARFAIT du compost

const BIOCHAR_GUIDE = {
  what: "Charbon de bois produit par pyrolyse (300–700°C sans oxygène). Structure poreuse microscopique = habitat pour le mycélium et les bactéries.",

  production: {
    smallScale: {
      method: "Fosse de pyrolyse (Kon-Tiki)",
      description: "Creuser un trou conique (1m profondeur, 1.5m diamètre). Brûler du bois non traité couche par couche, en éteignant chaque couche avec la suivante. Étouffer avec de l'eau ou de la terre à la fin.",
      yield: "20–30% du poids de bois sec → biochar",
      cost: "Quasi gratuit si bois de taille disponible",
      warning: "UNIQUEMENT bois non traité (pas de palettes peintes, pas de bois CCA). Les branches de taille agroforestière sont PARFAITES."
    },
    mediumScale: {
      method: "Four à biochar (TLUD / Adam Retort)",
      description: "Four à combustion inversée. Plus efficace, moins de fumée. Plans open-source disponibles (Ithaka Institute).",
      yield: "25–35% conversion",
      cost: "200–500€ pour construire un four artisanal"
    }
  },

  // ACTIVATION — le biochar DOIT être chargé avant utilisation
  // Le biochar brut est STÉRILE et peut même immobiliser temporairement l'azote.
  activation: {
    why: "Le biochar brut a une CEC vide — il ABSORBE les nutriments au lieu de les libérer. Il faut le CHARGER avant de l'appliquer.",
    methods: [
      {
        name: "Trempage dans le purin/compost liquide",
        description: "Immerger le biochar broyé (<2cm) dans du purin d'ortie, du thé de compost, ou de l'urine diluée pendant 2–4 semaines. Le biochar absorbe l'azote et les micro-organismes.",
        duration: "2–4 semaines",
        ratio: "1 volume de biochar pour 2 volumes de liquide"
      },
      {
        name: "Co-compostage",
        description: "Mélanger le biochar broyé dans le compost en cours de maturation (10–20% du volume). Le compostage charge le biochar en nutriments et en micro-organismes pendant qu'il mûrit.",
        duration: "3–6 mois (durée du compostage)",
        ratio: "10–20% du volume du tas de compost"
      },
      {
        name: "Inoculation mycorhizienne",
        description: "Mélanger le biochar broyé avec un inoculant MA (Glomus, Rhizophagus) et de la terre de surface forestière. Le biochar devient un HABITAT pour le mycélium — les pores protègent les hyphes du dessèchement.",
        duration: "4–8 semaines",
        ratio: "1 kg d'inoculant pour 50 kg de biochar"
      }
    ],
    criticalNote: "NE JAMAIS appliquer du biochar brut non activé. Il immobilisera l'azote pendant 6–12 mois, causant des carences visibles dans les cultures."
  },

  // DOSES PAR TYPE DE SOL
  applicationBySoil: {
    sableux: {
      dose: "10–20 t/ha",
      priority: "TRÈS HAUTE — le biochar transforme un sol sableux. CEC ×5–10, rétention eau ×2.",
      effect: "Le sable devient un sol productif. Le mycélium trouve un habitat stable dans les pores du biochar.",
      frequency: "Application unique — le biochar dure 500–1000 ans"
    },
    laterite: {
      dose: "5–15 t/ha",
      priority: "HAUTE — le biochar relève le pH, retient le P (normalement fixé par Fe/Al), et héberge le mycélium.",
      effect: "Réduction de la toxicité aluminium. Le phosphore reste disponible.",
      frequency: "Application unique"
    },
    argileux: {
      dose: "3–8 t/ha",
      priority: "MOYENNE — le biochar aère l'argile et crée des macropores pour le drainage et le mycélium.",
      effect: "Amélioration du drainage. Les hyphes fongiques circulent dans les pores du biochar au lieu de lutter dans l'argile compacte.",
      frequency: "Application unique"
    },
    limoneux: {
      dose: "2–5 t/ha",
      priority: "FAIBLE — sol déjà bon. Le biochar apporte un bonus de séquestration carbone et d'habitat fongique.",
      effect: "Bonus stabilité structurale et biodiversité microbienne.",
      frequency: "Application unique"
    },
    calcaire: {
      dose: "2–5 t/ha (biochar de résineux = plus acide)",
      priority: "MOYENNE — utiliser du biochar de RÉSINEUX pour compenser le pH élevé.",
      effect: "Légère acidification locale. Habitat fongique dans un sol parfois trop alcalin pour les MA.",
      frequency: "Application unique"
    },
    tourbeux: {
      dose: "1–3 t/ha",
      priority: "FAIBLE — sol déjà riche en carbone. Le biochar apporte la structure minérale manquante.",
      effect: "Structure et drainage. Pas de gain de CEC (déjà élevée).",
      frequency: "Application unique"
    },
    salin: {
      dose: "5–10 t/ha (biochar lavé !)",
      priority: "HAUTE — le biochar activé peut absorber une partie des sels. MAIS il faut le LAVER avant application en sol salin.",
      effect: "Tampon salin. Habitat protégé pour le mycélium halotolérant dans les pores.",
      frequency: "Application unique"
    }
  },

  carbonSequestration: "Le biochar séquestre 2.5–3 tonnes de CO₂ par tonne de biochar appliquée. Un hectare traité à 10 t/ha = 25–30 tonnes de CO₂ stockées pour 500–1000 ans. C'est l'une des seules technologies de séquestration carbone véritable à l'échelle agricole."
};


// ═══════════════════════════════════════════
// 4. COMPOSTAGE AVANCÉ
// ═══════════════════════════════════════════
//
// Le compost est la NOURRITURE du sol.
// Le biochar est l'HABITAT.
// Le mycélium est le RÉSEAU.
// Ensemble = sol vivant.

const COMPOSTING_SYSTEMS = {
  hot_compost: {
    name: "Compost thermophile (chaud)",
    icon: "🔥",
    description: "Tas de 1.5m³ minimum. Monte à 55–65°C. Tue les pathogènes et les graines d'adventices. Prêt en 2–4 mois.",
    recipe: {
      browns: "60% — BRF, feuilles mortes, paille, carton (C/N élevé)",
      greens: "40% — tontes fraîches, déchets de cuisine, fumier, biomasse de couverts verts (C/N bas)",
      ratio: "Rapport C/N idéal : 25–30:1",
      water: "Humidité : 50–60% (test de la poignée : une goutte quand on serre)",
      biochar: "Ajouter 10–15% de biochar broyé → co-compostage = activation automatique"
    },
    turningSchedule: "Retourner à 65°C (environ tous les 3–5 jours au début, puis hebdomadaire)",
    maturityTest: "Prêt quand : odeur de terre forestière, température ambiante, C/N < 15, test cresson positif",
    applicationRate: "10–20 t/ha — automne ou 2 mois avant semis",
    myceliumLink: "Le compost mature contient 10⁸–10⁹ micro-organismes/g dont des champignons bénéfiques. C'est une INOCULATION naturelle du sol."
  },

  vermicompost: {
    name: "Lombricompost (vermicompost)",
    icon: "🪱",
    description: "Eisenia foetida (ver rouge) transforme la matière organique en or noir. Le castings (déjections) contient 5× plus de N, 7× plus de P, 11× plus de K que le sol moyen.",
    recipe: {
      input: "Déchets de cuisine, fumier pré-composté, résidus de cultures broyés",
      bedding: "Litière : carton déchiqueté, feuilles mortes, coco-fibre",
      worms: "500g de vers (≈1000 individus) pour un bac de 0.5m²",
      avoid: "Pas d'agrumes, oignons, viande, produits laitiers, ni de bois résineux"
    },
    turningSchedule: "Pas de retournement — les vers font le travail. Récolter les castings tous les 2–3 mois.",
    maturityTest: "Castings noirs, friables, odeur de terre. Le jus (thé de lombric) = fertilisant liquide puissant.",
    applicationRate: "1–3 t/ha en pleine terre, ou 10–20% du substrat en pot",
    myceliumLink: "Le transit intestinal du ver INOCULE le compost avec des bactéries et des spores fongiques. Le vermicompost est naturellement riche en propagules mycorhiziennes."
  },

  compost_tea: {
    name: "Thé de compost aéré (TCA)",
    icon: "🫖",
    description: "Extraction liquide des micro-organismes du compost par aération forcée (24–48h). Pulvérisé sur le sol et les feuilles, il inocule MASSIVEMENT la vie microbienne.",
    recipe: {
      compost: "1 kg de compost mature dans un sac en toile",
      water: "20 L d'eau non chlorée (laisser déchlorer 24h si eau du robinet)",
      air: "Pompe d'aquarium = aération continue 24–48h. CRUCIAL — sans air, fermentation anaérobie = pathogènes",
      additives: "Optionnel : 1 cuillère de mélasse (nourrit les bactéries), 1 poignée de farine de poisson (boost fongique)"
    },
    turningSchedule: "Aération continue 24–48h. Utiliser IMMÉDIATEMENT après (les microbes meurent en 4–6h sans aération).",
    maturityTest: "Mousse en surface = bonne activité microbienne. Odeur de terre fraîche. PAS d'odeur de pourri.",
    applicationRate: "100–200 L/ha au sol, 50–100 L/ha en foliaire (dilué 1:5). Appliquer le matin ou le soir (pas en plein soleil).",
    myceliumLink: "Le TCA apporte des MILLIARDS de micro-organismes directement au sol et aux feuilles. Il contient des spores MA, des bactéries fixatrices, des Trichoderma. C'est un BOOSTER de l'internet du sol."
  },

  bokashi: {
    name: "Bokashi (fermentation anaérobie)",
    icon: "🏺",
    description: "Fermentation lactique des déchets organiques avec des EM (micro-organismes efficaces). Rapide (2 semaines), sans odeur, fait en intérieur. Idéal en milieu urbain ou pour les petites surfaces.",
    recipe: {
      input: "TOUS les déchets de cuisine (y compris viande, poisson, produits laitiers — contrairement au compost classique)",
      inoculant: "Son de blé inoculé avec EM (Lactobacillus, levures, bactéries photosynthétiques)",
      container: "Seau hermétique avec robinet de drainage",
      process: "Couche de déchets + saupoudrage d'EM-bokashi. Tasser. Fermer hermétiquement."
    },
    turningSchedule: "Pas de retournement. Drainer le jus tous les 2–3 jours (diluer 1:100 = engrais liquide). Après 2 semaines, enterrer dans le sol.",
    maturityTest: "Odeur de vinaigre/levure (pas de pourriture). Aspect intact mais fermenté.",
    applicationRate: "Enterrer dans une tranchée 15–20cm de profondeur. Le sol décompose en 2–4 semaines.",
    myceliumLink: "Le bokashi introduit des micro-organismes fermentaires qui préparent le terrain pour les champignons. Les Lactobacillus acidifient légèrement le sol local → favorable aux MA en sol calcaire."
  }
};


// ═══════════════════════════════════════════
// 5. TECHNIQUES RÉGÉNÉRATIVES ADDITIONNELLES
// ═══════════════════════════════════════════
//
// Ces techniques complètent le système agroforestier + permaculture.
// Elles sont le "mode d'emploi" pour régénérer un sol dégradé.

const REGENERATIVE_TECHNIQUES = [
  {
    name: "Semis direct sous couvert vivant (SDSCV)",
    icon: "🌱",
    description: "Semer la culture directement DANS le couvert végétal roulé/fauché, sans travail du sol. Le sol n'est JAMAIS perturbé.",
    why: "Le labour détruit le réseau mycorhizien (perte de 60–90% des hyphes). Le semis direct le préserve intégralement.",
    howTo: "1) Rouler le couvert avec un rouleau-crêpeur. 2) Semer avec un semoir à disques dans le mulch. 3) Le couvert mort = mulch permanent.",
    myceliumImpact: "MAXIMAL — le réseau fongique est intact. Les nouvelles racines se connectent immédiatement au réseau existant.",
    applicability: "Toutes régions sauf sols très argileux compactés (nécessite une transition de 3–5 ans)",
    yieldNote: "Année 1–3 : rendement peut baisser de 10–15% (transition). Année 4+ : rendement égal ou supérieur, avec -50% d'intrants."
  },
  {
    name: "Pâturage tournant dynamique (PTD)",
    icon: "🐄",
    description: "Faire pâturer les animaux sur de petites parcelles pendant 1–3 jours, puis déplacer. La parcelle repose 30–90 jours avant le retour.",
    why: "Les animaux broutent, fertilisent (déjections), piétinent la biomasse en mulch, et stimulent la repousse. MAIS seulement si le pâturage est court et le repos long.",
    howTo: "Diviser la surface en 15–30 paddocks avec clôture électrique. 1–3 jours de pâturage, 30–90 jours de repos. Haute densité, courte durée.",
    myceliumImpact: "Le piétinement léger incorpore la litière. Les bouses inoculent le sol en micro-organismes. Le repos long permet au mycélium de se régénérer et de coloniser les racines fraîches.",
    applicability: "Zones tempérées et tropicales avec élevage. Incompatible avec les vergers fragiles (piétinement).",
    yieldNote: "Productivité fourragère : +30–50% vs pâturage continu. Stockage carbone sol : +1–3 t C/ha/an."
  },
  {
    name: "Micro-organismes efficaces (EM)",
    icon: "🦠",
    description: "Consortium de micro-organismes bénéfiques (Lactobacillus, levures, bactéries photosynthétiques) appliqué au sol, au compost, ou aux cultures.",
    why: "Les EM accélèrent la décomposition de la matière organique, suppriment les pathogènes par compétition, et stimulent l'activité du mycélium.",
    howTo: "EM-1 (concentré) → EM-A (activé : diluer avec mélasse + eau, fermenter 7 jours). Appliquer 10–20 L/ha dilué au sol, 5 L/ha en foliaire.",
    myceliumImpact: "Les EM créent des conditions favorables aux MA : pH tamponné, pathogènes supprimés, matière organique pré-digérée = substrat idéal pour les hyphes.",
    applicability: "Universelle — toutes régions, tous sols. Particulièrement efficace en sol dégradé.",
    yieldNote: "Résultats variables (pas de consensus scientifique fort). Effet synergique avec le biochar et le compost."
  },
  {
    name: "Keyline Design (gestion de l'eau par le relief)",
    icon: "💧",
    description: "Tracé des lignes de culture selon les courbes de niveau (keylines) pour distribuer l'eau de pluie uniformément sur TOUTE la parcelle, des crêtes aux vallées.",
    why: "L'eau est le facteur limitant n°1 en agriculture. Le Keyline transforme le ruissellement destructeur en infiltration productive.",
    howTo: "1) Identifier la 'keypoint' (point d'inflexion entre crête convexe et vallée concave). 2) Tracer les rangs parallèlement à la keyline. 3) Sous-soler à 40cm le long des lignes (une seule fois). 4) L'eau suit les sillons de la crête vers la vallée.",
    myceliumImpact: "L'infiltration profonde de l'eau hydrate le réseau mycorhizien sur TOUTE la parcelle, pas seulement dans les points bas. Le mycélium colonise les fissures créées par le sous-solage.",
    applicability: "Zones semi-arides et méditerranéennes surtout. Toute parcelle en pente.",
    yieldNote: "Augmentation de l'infiltration de 30–50%. En zone sèche, c'est la différence entre une récolte et un échec."
  },
  {
    name: "Zaï / demi-lunes (micro-captage d'eau)",
    icon: "🕳️",
    description: "Technique sahélienne ancestrale : creuser des cuvettes de 20–30cm de profondeur, y déposer compost + semences. L'eau de pluie se concentre dans la cuvette.",
    why: "En zone aride, chaque goutte compte. Le zaï concentre l'eau ET la matière organique exactement où les racines en ont besoin.",
    howTo: "1) Creuser des trous de 20×20×20cm, espacés de 80cm en quinconce. 2) Remplir à moitié de compost. 3) Semer 3–5 graines de mil/sorgho. 4) La terre excavée forme un croissant en aval → piège l'eau de ruissellement.",
    myceliumImpact: "Le compost dans le zaï est un INOCULUM fongique concentré. Le mycélium colonise d'abord le zaï, puis s'étend vers les zaïs voisins, créant un réseau souterrain qui connecte tous les points de plantation.",
    applicability: "Sahel, zones arides, sols dégradés. Le système qui a REVERDI le Sahel au Burkina Faso (Yacouba Sawadogo).",
    yieldNote: "De 0 à 500–1000 kg/ha de mil sur sol considéré comme 'mort'. Régénération visible en 2–3 ans."
  },
  {
    name: "Hugelkultur (buttes de bois enterré)",
    icon: "🪵",
    description: "Enterrer des troncs et branches sous des buttes de terre et de compost. Le bois se décompose lentement, libérant eau et nutriments pendant 10–20 ans.",
    why: "Le bois en décomposition est une ÉPONGE géante : 1 kg de bois peut retenir 4–5 L d'eau. La butte s'auto-irrigue en saison sèche.",
    howTo: "1) Creuser une tranchée de 60cm. 2) Empiler des troncs et branches (bois non traité). 3) Couvrir de biomasse verte, puis de compost, puis de terre. 4) Planter sur la butte.",
    myceliumImpact: "Le bois en décomposition est le substrat PRÉFÉRÉ du mycélium saprophyte (Pleurotus, Trametes). Ces champignons décomposeurs préparent les nutriments pour les MA qui nourrissent les cultures. C'est un pipeline de nutriments qui dure 10–20 ans.",
    applicability: "Zones tempérées et méditerranéennes. Idéal pour utiliser le bois de taille agroforestière.",
    yieldNote: "Année 1 : le bois frais immobilise l'azote → planter des courges ou légumineuses. Année 2+ : rendements excellents sans irrigation."
  }
];


// ═══════════════════════════════════════════
// 6. MOTEUR DE RECOMMANDATION PERMACULTURE
// ═══════════════════════════════════════════
//
// Cette fonction prend les mêmes entrées que le moteur agroforestier
// (sol, culture, région, arbres existants) et ajoute les recommandations
// permaculture spécifiques.

function generatePermaculturePlan(soilKey, cropKey, regionKey, existingTrees) {
  const plan = {
    guilds: [],           // Guildes compatibles
    coverCrops: [],       // Couverts végétaux recommandés
    biochar: null,        // Recommandation biochar
    composting: [],       // Systèmes de compostage adaptés
    techniques: [],       // Techniques régénératives applicables
    synergiesWithAgroforestry: []  // Points de connexion avec la Section 1
  };

  const region = regionKey;
  const isTropical = ["afrique_o", "afrique_c", "asie_se", "amerique_c"].includes(region);
  const isTemperate = ["quebec", "prairies", "france_n"].includes(region);
  const isMed = ["france_s", "moyen_orient"].includes(region);
  const isArid = ["moyen_orient", "afrique_o"].includes(region);

  // ── 1. GUILDES COMPATIBLES ──
  // Filtrer par région ET par sol
  Object.values(GUILDS).forEach(guild => {
    if (guild.regions.includes(region) && guild.soils.includes(soilKey)) {
      // Vérifier si la culture du fermier fait partie de la guilde
      const cropInGuild = guild.layers.some(layer =>
        layer.species.some(sp =>
          sp.toLowerCase().includes(cropKey.toLowerCase()) ||
          (CROPS[cropKey] && sp.toLowerCase().includes(CROPS[cropKey].label.toLowerCase().split(" ")[0]))
        )
      );
      plan.guilds.push({
        ...guild,
        relevance: cropInGuild ? "DIRECTE — votre culture fait partie de cette guilde" : "COMPLÉMENTAIRE — à considérer pour diversifier",
        priority: cropInGuild ? 1 : 2
      });
    }
  });
  plan.guilds.sort((a, b) => a.priority - b.priority);

  // ── 2. COUVERTS VÉGÉTAUX ──
  Object.values(COVER_CROPS).forEach(cc => {
    if (cc.regions.includes(region)) {
      plan.coverCrops.push(cc);
    }
  });

  // ── 3. BIOCHAR ──
  plan.biochar = {
    recommendation: BIOCHAR_GUIDE.applicationBySoil[soilKey] || BIOCHAR_GUIDE.applicationBySoil.limoneux,
    production: isTropical ? BIOCHAR_GUIDE.production.smallScale : BIOCHAR_GUIDE.production.mediumScale,
    activation: BIOCHAR_GUIDE.activation,
    carbonNote: BIOCHAR_GUIDE.carbonSequestration,
    // Synergie avec le mycélium
    myceliumSynergy: `Le biochar dans le sol ${SOIL_TYPES[soilKey].label} crée un habitat stable pour ${SOIL_TYPES[soilKey].dominantFungi[0]}. Les pores du biochar (2–50 µm) sont de la TAILLE EXACTE des hyphes mycorhiziens — c'est un hôtel 5 étoiles pour le mycélium.`
  };

  // ── 4. COMPOSTAGE ──
  // Recommander les systèmes adaptés au contexte
  plan.composting.push(COMPOSTING_SYSTEMS.hot_compost);
  plan.composting.push(COMPOSTING_SYSTEMS.compost_tea);
  if (isTropical) {
    plan.composting.push(COMPOSTING_SYSTEMS.bokashi);
  } else {
    plan.composting.push(COMPOSTING_SYSTEMS.vermicompost);
  }

  // ── 5. TECHNIQUES RÉGÉNÉRATIVES ──
  REGENERATIVE_TECHNIQUES.forEach(tech => {
    let applicable = true;
    let priorityNote = "";

    // Filtrer par contexte
    if (tech.name.includes("Zaï") && !isArid && !isTropical) {
      applicable = false;
    }
    if (tech.name.includes("Pâturage") && cropKey === "riz") {
      applicable = false; // Pas de vaches dans la rizière
    }
    if (tech.name.includes("Keyline") && !isArid && !isMed) {
      priorityNote = "Optionnel en zone humide, mais utile si terrain en pente";
    }
    if (tech.name.includes("Semis direct")) {
      priorityNote = "PRIORITAIRE pour préserver le réseau mycorhizien de la Section 1";
    }

    if (applicable) {
      plan.techniques.push({ ...tech, priorityNote });
    }
  });

  // ── 6. SYNERGIES AGROFORESTERIE ↔ PERMACULTURE ──
  plan.synergiesWithAgroforestry = [
    {
      link: "Arbres agroforestiers → BRF → Biochar + Compost",
      detail: "Les branches de taille des arbres recommandés (Section 1) deviennent la matière première du biochar ET du BRF pour le compost. Cycle fermé : l'arbre nourrit le sol qui nourrit la culture."
    },
    {
      link: "Couverts végétaux → Mycélium → Arbres",
      detail: "Les couverts maintiennent le réseau mycorhizien actif entre deux cultures. Ce réseau CONNECTE les arbres aux cultures de la saison suivante. Sans couvert, le réseau meurt et doit être reconstruit."
    },
    {
      link: "Guildes → Disposition spatiale → Score de viabilité",
      detail: "Les guildes de permaculture s'intègrent dans la disposition spatiale (vents, orientation) de la Section 1. Le score de viabilité AUGMENTE quand une guilde compatible est appliquée (+5–15 points de synergie)."
    },
    {
      link: "Biochar + MA → Superchargeur de sol",
      detail: "Le biochar activé + inoculation mycorhizienne = le combo le plus puissant. Le biochar protège les spores MA du dessèchement, de la prédation, et des variations de pH. Résultat : colonisation ×2 plus rapide."
    },
    {
      link: "Compost → Thé de compost → Inoculation foliaire + sol",
      detail: "Le thé de compost aéré transporte les micro-organismes du compost vers le sol ET les feuilles. Il complète le réseau souterrain (mycélium) par un réseau aérien (phyllosphère) de micro-organismes bénéfiques."
    }
  ];

  return plan;
}


// ═══════════════════════════════════════════
// 7. BONUS DE SYNERGIE POUR LE SCORE DE VIABILITÉ
// ═══════════════════════════════════════════
//
// Quand le fermier applique des techniques de permaculture,
// le score de viabilité de la Section 1 augmente.
// Cette fonction calcule le bonus.

function calculatePermacultureBonus(permaPlan) {
  let bonus = 0;
  const details = [];

  // Guilde directe = +10
  if (permaPlan.guilds.some(g => g.priority === 1)) {
    bonus += 10;
    details.push({ label: "Guilde de permaculture directe", bonus: 10, note: "Votre culture fait partie d'une guilde synergique" });
  }

  // Couvert végétal = +5
  if (permaPlan.coverCrops.length > 0) {
    bonus += 5;
    details.push({ label: "Couvert végétal entre les cycles", bonus: 5, note: "Le sol n'est jamais nu → mycélium préservé" });
  }

  // Biochar haute priorité = +5
  if (permaPlan.biochar?.recommendation?.priority?.includes("TRÈS HAUTE") || permaPlan.biochar?.recommendation?.priority?.includes("HAUTE")) {
    bonus += 5;
    details.push({ label: "Biochar adapté au sol", bonus: 5, note: "Le biochar transforme le potentiel du sol" });
  }

  // Semis direct = +5
  if (permaPlan.techniques.some(t => t.name.includes("Semis direct"))) {
    bonus += 5;
    details.push({ label: "Semis direct (zéro perturbation)", bonus: 5, note: "Réseau mycorhizien intact = transfert nutriments maximal" });
  }

  return { bonus: Math.min(20, bonus), details };  // Cap à +20 points
}


// ═══════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════


// ═══════════════════════════════════════════════════════════════════════════
// SECTION 3 — MOTEUR DE RECOMMANDATIONS UNIFIÉ
// ═══════════════════════════════════════════════════════════════════════════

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


// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4A — COMPOSANTS VISUELS REACT
// ═══════════════════════════════════════════════════════════════════════════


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

function ViabilityScoreRing({ score, grade, details, permaBonus }) {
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

function CompatBadge({ status }) {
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

function ClimateChart({ climateData, sowWindow, monthNames }) {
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

function YieldBar({ min, max, label }) {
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

function WindDiagramSVG({ region, windLayout, regionData }) {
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

function MyceliumTimeline({ timeline, connectionScore }) {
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

function GuildCard({ guild, expanded, onToggle }) {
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

function SeasonalCalendarView({ calendar, currentMonth }) {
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

function WaterGauge({ waterStrategy }) {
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

function ActionPlanView({ actions }) {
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

function CoverCropCard({ coverCrop }) {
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

function BiocharPanel({ biocharRec }) {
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

function RegenerativeTechCard({ tech }) {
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

const SHARED_STYLES = {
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

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4B — APPLICATION PRINCIPALE
// ═══════════════════════════════════════════════════════════════════════════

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


// Alias pour les styles (utilisé dans tout le composant App)
const S = SHARED_STYLES;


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
