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

export {
  GUILDS,
  COVER_CROPS,
  BIOCHAR_GUIDE,
  COMPOSTING_SYSTEMS,
  REGENERATIVE_TECHNIQUES,
  generatePermaculturePlan,
  calculatePermacultureBonus
};
