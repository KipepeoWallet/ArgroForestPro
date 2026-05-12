import { useState, useEffect, useRef, useMemo } from "react";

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

export {
  CLIMATE_DATA,
  SOIL_TYPES,
  CROPS,
  REGIONS,
  EXISTING_TREES,
  MONTH_NAMES,
  MONTH_NAMES_FULL,
  calculateViabilityScore,
  getOptimalPruningSchedule,
  calculateMyceliumNetwork
};
