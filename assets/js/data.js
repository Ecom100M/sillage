/* =========================================================
   SILLAGE — Catalogue
   Toutes les données produits du site. Pour ajouter un café,
   copiez un bloc cafe({...}) et adaptez les champs.
   Prix en euros TTC (premier format).
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Référentiels ---------- */
  var CATEGORIES = [
    { id: "pures-origines", name: "Pures origines", kind: "cafe",
      intro: "Un pays, une région, souvent une seule ferme. Des cafés tracés jusqu’à la parcelle pour goûter un terroir sans compromis.",
      subs: [
        { id: "afrique", name: "Afrique" },
        { id: "amerique-centrale", name: "Amérique centrale" },
        { id: "amerique-du-sud", name: "Amérique du Sud" },
        { id: "asie-pacifique", name: "Asie & Pacifique" },
        { id: "caraibes", name: "Caraïbes & îles" }
      ] },
    { id: "assemblages", name: "Assemblages", kind: "cafe",
      intro: "Nos recettes maison : plusieurs origines réunies pour un équilibre constant, pensées pour une méthode précise.",
      subs: [
        { id: "espresso", name: "Pour l’espresso" },
        { id: "filtre", name: "Pour le filtre" },
        { id: "polyvalent", name: "Polyvalents" }
      ] },
    { id: "grands-crus", name: "Grands crus & raretés", kind: "cafe",
      intro: "Micro-lots confidentiels, variétés mythiques et îles lointaines. Torréfiés en très petites quantités, vendus en 100 g.",
      subs: [] },
    { id: "especes-rares", name: "Espèces rares", kind: "cafe",
      intro: "Au-delà de l’arabica : robustas fins, liberica, excelsa et stenophylla. Des profils inattendus et des caféiers d’avenir.",
      subs: [] },
    { id: "fermentations", name: "Fermentations & procédés", kind: "cafe",
      intro: "Anaérobie, macération carbonique, fermentation lactique : quand le travail post-récolte révèle des arômes inédits.",
      subs: [] },
    { id: "decafeines", name: "Décaféinés", kind: "cafe",
      intro: "Tout le goût, sans la caféine. Uniquement des procédés sans solvant chimique : eau, CO₂ ou sucre de canne.",
      subs: [] },
    { id: "formats", name: "Capsules & formats", kind: "cafe",
      intro: "Le café de spécialité partout : capsules compostables, filtres individuels, cold brew prêt à boire.",
      subs: [
        { id: "capsules", name: "Capsules & dosettes" },
        { id: "nomades", name: "Formats nomades" },
        { id: "froid", name: "Café froid" }
      ] },
    { id: "accessoires", name: "Accessoires", kind: "acc",
      intro: "L’essentiel pour préparer, peser, moudre et servir. Des objets durables choisis pour leur précision.",
      subs: [
        { id: "preparation", name: "Méthodes douces" },
        { id: "moudre-peser", name: "Moudre & peser" },
        { id: "espresso-lait", name: "Espresso & lait" },
        { id: "service", name: "Tasses & service" },
        { id: "conservation", name: "Conservation & consommables" }
      ] },
    { id: "coffrets", name: "Coffrets & cadeaux", kind: "acc",
      intro: "Des coffrets prêts à offrir, des rituels complets à prix doux et la carte cadeau.",
      subs: [] }
  ];

  var FAMILIES = {
    fruite: "Fruité", floral: "Floral", chocolat: "Chocolaté & gourmand",
    epice: "Épicé & boisé", equilibre: "Équilibré & doux"
  };
  var PROCESSES = {
    lave: "Lavé", nature: "Nature", honey: "Honey & dépulpé",
    semi: "Semi-lavé & moussonné", ferment: "Fermentation spéciale", deca: "Décaféiné"
  };
  var ROASTS = { claire: "Claire", moyenne: "Moyenne", foncee: "Foncée" };
  var SPECIES = {
    arabica: "Arabica", robusta: "Robusta fin", liberica: "Liberica",
    excelsa: "Excelsa", stenophylla: "Stenophylla"
  };
  var METHODS = {
    espresso: { name: "Espresso", grind: "Fine", dose: "18 g de café → 36 g en tasse", temp: "93 °C", time: "27 à 30 s" },
    filtre: { name: "Filtre", grind: "Moyenne-fine", dose: "15 g pour 250 ml d’eau", temp: "92 à 94 °C", time: "2 min 45 à 3 min 15" },
    piston: { name: "Piston", grind: "Grossière", dose: "30 g pour 500 ml d’eau", temp: "95 °C", time: "4 min puis presser" },
    italienne: { name: "Italienne", grind: "Moyenne-fine", dose: "Panier rempli à ras, sans tasser", temp: "Eau chaude au départ", time: "Retirer du feu dès le gargouillis" },
    lait: { name: "Avec du lait", grind: "Fine", dose: "Double espresso + 150 ml de lait à 60 °C", temp: "93 °C", time: "28 s puis texturer" },
    cold: { name: "Cold brew", grind: "Très grossière", dose: "100 g pour 1 L d’eau froide", temp: "Eau froide", time: "16 à 18 h au réfrigérateur" },
    capsule: { name: "Capsule", grind: "Prête à l’emploi", dose: "1 capsule", temp: "Machine préchauffée", time: "40 ml (ristretto 25 ml)" }
  };
  var GRINDS = [
    { id: "grains", name: "Grains" },
    { id: "espresso", name: "Espresso" },
    { id: "filtre", name: "Filtre" },
    { id: "piston", name: "Piston" },
    { id: "italienne", name: "Italienne" }
  ];
  var CONTINENT_OF = {
    "Éthiopie": "Afrique", "Kenya": "Afrique", "Tanzanie": "Afrique", "Rwanda": "Afrique", "Burundi": "Afrique",
    "Ouganda": "Afrique", "RD Congo": "Afrique", "Sierra Leone": "Afrique",
    "Guatemala": "Amérique centrale", "Costa Rica": "Amérique centrale", "Honduras": "Amérique centrale",
    "Salvador": "Amérique centrale", "Nicaragua": "Amérique centrale", "Mexique": "Amérique centrale", "Panama": "Amérique centrale",
    "Colombie": "Amérique du Sud", "Brésil": "Amérique du Sud", "Pérou": "Amérique du Sud", "Bolivie": "Amérique du Sud", "Équateur": "Amérique du Sud",
    "Indonésie": "Asie & Pacifique", "Inde": "Asie & Pacifique", "Papouasie-Nouvelle-Guinée": "Asie & Pacifique",
    "Yémen": "Asie & Pacifique", "Chine": "Asie & Pacifique", "Philippines": "Asie & Pacifique", "Vietnam": "Asie & Pacifique",
    "Cuba": "Caraïbes & îles", "République dominicaine": "Caraïbes & îles", "Jamaïque": "Caraïbes & îles",
    "Hawaï": "Caraïbes & îles", "La Réunion": "Caraïbes & îles", "Sainte-Hélène": "Caraïbes & îles"
  };

  /* ---------- Fabriques ---------- */
  function roundPrice(x) { return Math.round((Math.ceil(x) - 0.1) * 100) / 100; }
  function stdVariants(p) {
    return [
      { label: "250 g", price: p },
      { label: "500 g", price: roundPrice(p * 1.85) },
      { label: "1 kg", price: roundPrice(p * 3.4) }
    ];
  }
  function rareVariants(p) {
    return [
      { label: "100 g", price: p },
      { label: "200 g", price: roundPrice(p * 1.9) }
    ];
  }

  var PRODUCTS = [];
  function cafe(o) {
    o.type = "cafe";
    o.species = o.species || "arabica";
    o.variants = o.variants || (o.rare ? rareVariants(o.price) : stdVariants(o.price));
    o.grind = o.grind !== false;
    o.continent = o.continent || CONTINENT_OF[o.country] || "Assemblage";
    PRODUCTS.push(o);
  }
  function acc(o) {
    o.type = "acc";
    o.variants = o.variants || [{ label: "Unité", price: o.price }];
    o.grind = !!o.grind;
    PRODUCTS.push(o);
  }

  /* =========================================================
     PURES ORIGINES — AFRIQUE
     ========================================================= */
  cafe({ id: "ethiopie-yirgacheffe", cat: "pures-origines", sub: "afrique", name: "Éthiopie Yirgacheffe", short: "Yirgacheffe",
    country: "Éthiopie", region: "Gedeo, station de Kochere", alt: [1900, 2200], variety: "Heirloom (variétés locales)",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Jasmin", "Bergamote", "Pêche blanche"], family: "floral",
    int: 2, acid: 4, body: 2, score: 87.5, harvest: "Récolte 2025-2026", methods: ["filtre", "cold"], price: 15.9, badge: "Best-seller",
    desc: "La référence du café floral. Cultivé par de petits producteurs sur les hauts plateaux de Gedeo puis lavé à la station de Kochere, ce lot offre une tasse limpide, presque comme un thé, où le jasmin précède une finale de bergamote. À préparer en filtre pour en saisir toute la délicatesse." });

  cafe({ id: "ethiopie-guji-nature", cat: "pures-origines", sub: "afrique", name: "Éthiopie Guji Nature", short: "Guji",
    country: "Éthiopie", region: "Guji, Hambela", alt: [2000, 2300], variety: "Heirloom 74110 & 74112",
    process: "Nature (séché en cerise)", proc: "nature", roast: "claire", notes: ["Fraise", "Myrtille", "Cacao"], family: "fruite",
    int: 3, acid: 3, body: 3, score: 88, harvest: "Récolte 2025-2026", methods: ["filtre", "espresso", "cold"], price: 16.9,
    desc: "Séchées entières pendant trois semaines sur lits surélevés, les cerises transmettent aux grains un fruit rouge éclatant. Une tasse gourmande et sirupeuse qui évoque la confiture de fraise et se termine sur le cacao. Surprenant en espresso, spectaculaire en filtre." });

  cafe({ id: "ethiopie-sidama-honey", cat: "pures-origines", sub: "afrique", name: "Éthiopie Sidama Honey", short: "Sidama",
    country: "Éthiopie", region: "Sidama, Bensa", alt: [2100, 2250], variety: "Heirloom (variétés locales)",
    process: "Honey jaune", proc: "honey", roast: "claire", notes: ["Abricot", "Miel de fleurs", "Thé noir"], family: "fruite",
    int: 2, acid: 3, body: 3, score: 87, harvest: "Récolte 2025-2026", methods: ["filtre", "piston"], price: 15.9,
    desc: "Le procédé honey laisse sécher le grain avec une partie de sa pulpe sucrée. Il en résulte une tasse ronde, au fruit d’abricot mûr, portée par une douceur de miel et une structure de thé noir. Un café très facile à aimer, du matin au soir." });

  cafe({ id: "ethiopie-harrar", cat: "pures-origines", sub: "afrique", name: "Éthiopie Harrar", short: "Harrar",
    country: "Éthiopie", region: "Harrar, Oromia orientale", alt: [1500, 2100], variety: "Longberry Harrar",
    process: "Nature", proc: "nature", roast: "moyenne", notes: ["Myrtille", "Épices", "Chocolat noir"], family: "epice",
    int: 3, acid: 2, body: 4, score: 85, harvest: "Récolte 2025", methods: ["piston", "italienne", "espresso"], price: 14.9,
    desc: "L’un des plus anciens cafés commercialisés au monde, cultivé dans l’est sec de l’Éthiopie. Ses longs grains séchés au soleil livrent un profil sauvage et généreux : myrtille, épices douces et chocolat noir. Idéal à la cafetière italienne ou au piston." });

  cafe({ id: "kenya-nyeri-aa", cat: "pures-origines", sub: "afrique", name: "Kenya Nyeri AA", short: "Nyeri AA",
    country: "Kenya", region: "Nyeri, versants du mont Kenya", alt: [1700, 1900], variety: "SL28, SL34, Ruiru 11",
    process: "Lavé, double fermentation", proc: "lave", roast: "claire", notes: ["Cassis", "Pamplemousse", "Sucre roux"], family: "fruite",
    int: 3, acid: 5, body: 3, score: 88, harvest: "Récolte 2025", methods: ["filtre", "cold"], price: 17.9,
    desc: "AA désigne le plus gros calibre de grains kenyans, trié à la main. Les variétés SL28 et SL34 donnent à ce lot l’acidité vibrante et juteuse qui a fait la réputation du pays : cassis, pamplemousse rose, puis une douceur de sucre roux. Un café de caractère, très pur en filtre." });

  cafe({ id: "tanzanie-peaberry", cat: "pures-origines", sub: "afrique", name: "Tanzanie Peaberry", short: "Peaberry",
    country: "Tanzanie", region: "Kilimandjaro, Moshi", alt: [1600, 1800], variety: "Bourbon, Kent",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Agrumes", "Caramel", "Cacao"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 85.5, harvest: "Récolte 2025", methods: ["filtre", "espresso", "piston"], price: 15.9,
    desc: "Le peaberry, ou caracoli, est un grain unique et rond qui se forme dans environ 5 % des cerises. Torréfié très régulièrement, il donne une tasse concentrée et équilibrée, entre zeste d’agrumes et caramel. Un classique polyvalent des pentes du Kilimandjaro." });

  cafe({ id: "rwanda-huye", cat: "pures-origines", sub: "afrique", name: "Rwanda Huye", short: "Huye",
    country: "Rwanda", region: "Huye, province du Sud", alt: [1800, 2000], variety: "Red Bourbon",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Grenade", "Hibiscus", "Cassonade"], family: "fruite",
    int: 2, acid: 4, body: 3, score: 86.5, harvest: "Récolte 2025", methods: ["filtre", "cold"], price: 15.9,
    desc: "Les collines de Huye offrent au Red Bourbon des nuits fraîches et une maturation lente. Lavé à la station de la coopérative, ce café dévoile une acidité de grenade, une touche florale d’hibiscus et une finale caramélisée. Juteux et précis." });

  cafe({ id: "burundi-kayanza", cat: "pures-origines", sub: "afrique", name: "Burundi Kayanza Nature", short: "Kayanza",
    country: "Burundi", region: "Kayanza, nord du pays", alt: [1850, 1950], variety: "Red Bourbon",
    process: "Nature", proc: "nature", roast: "claire", notes: ["Mûre", "Vin rouge", "Cacao"], family: "fruite",
    int: 3, acid: 3, body: 4, score: 86.5, harvest: "Récolte 2025", methods: ["filtre", "espresso"], price: 16.9,
    desc: "Un nature rare au Burundi, séché lentement sur lits africains et trié grain par grain. La tasse est profonde et vineuse, avec des fruits noirs bien mûrs et une texture veloutée. Belle surprise en espresso court." });

  cafe({ id: "ouganda-mont-elgon", cat: "pures-origines", sub: "afrique", name: "Ouganda Mont Elgon", short: "Mont Elgon",
    country: "Ouganda", region: "Bugisu, mont Elgon", alt: [1800, 2200], variety: "SL14, SL28",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Prune", "Noisette", "Chocolat au lait"], family: "chocolat",
    int: 3, acid: 2, body: 4, score: 84.5, harvest: "Récolte 2025", methods: ["espresso", "piston", "lait"], price: 13.9,
    desc: "Sur les pentes volcaniques du mont Elgon, à la frontière kenyane, l’arabica pousse à l’ombre des bananiers. Ce café rond et gourmand marie prune et noisette sur un fond de chocolat au lait. Parfait au quotidien, avec ou sans lait." });

  cafe({ id: "rdc-kivu", cat: "pures-origines", sub: "afrique", name: "RD Congo Kivu", short: "Kivu",
    country: "RD Congo", region: "Sud-Kivu, rives du lac Kivu", alt: [1500, 1900], variety: "Blue Mountain, Bourbon",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Raisin", "Cannelle", "Sucre de canne"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 85.5, harvest: "Récolte 2025", methods: ["filtre", "espresso", "piston"], price: 14.9,
    desc: "Issu d’une coopérative qui fait vivre plus de 3 000 familles autour du lac Kivu, dont une majorité de femmes productrices. La tasse est ronde, épicée de cannelle, avec un fruit de raisin et une belle sucrosité. Un café qui raconte une renaissance." });

  /* ---------- AMÉRIQUE CENTRALE ---------- */
  cafe({ id: "guatemala-huehuetenango", cat: "pures-origines", sub: "amerique-centrale", name: "Guatemala Huehuetenango", short: "Huehuetenango",
    country: "Guatemala", region: "Huehuetenango, La Libertad", alt: [1700, 2000], variety: "Bourbon, Caturra",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Pomme rouge", "Caramel", "Amande"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 86, harvest: "Récolte 2026", methods: ["filtre", "espresso", "piston", "lait"], price: 14.9, badge: "Best-seller",
    desc: "Protégée du gel par les vents chauds du Mexique, la région de Huehuetenango permet de cultiver très haut. Il en naît un café d’une grande netteté : pomme rouge croquante, caramel blond, finale d’amande. Il réussit dans toutes les méthodes." });

  cafe({ id: "guatemala-antigua", cat: "pures-origines", sub: "amerique-centrale", name: "Guatemala Antigua", short: "Antigua",
    country: "Guatemala", region: "Antigua, vallée volcanique", alt: [1500, 1700], variety: "Bourbon",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Chocolat noir", "Épices douces", "Fumé léger"], family: "chocolat",
    int: 4, acid: 2, body: 4, score: 85, harvest: "Récolte 2026", methods: ["espresso", "italienne", "lait"], price: 14.9,
    desc: "Cerclée par trois volcans, la vallée d’Antigua possède des sols de cendres riches en minéraux. Son Bourbon donne un café dense et chocolaté, relevé d’épices et d’une très légère note fumée. Un espresso de caractère." });

  cafe({ id: "costa-rica-tarrazu", cat: "pures-origines", sub: "amerique-centrale", name: "Costa Rica Tarrazú Honey", short: "Tarrazú",
    country: "Costa Rica", region: "Tarrazú, Los Santos", alt: [1600, 1900], variety: "Caturra, Catuaí",
    process: "Honey jaune", proc: "honey", roast: "claire", notes: ["Miel", "Mandarine", "Biscuit"], family: "equilibre",
    int: 2, acid: 3, body: 3, score: 86.5, harvest: "Récolte 2026", methods: ["filtre", "espresso"], price: 15.9,
    desc: "Le Costa Rica a fait du procédé honey un art. Ce micro-moulin familial de Tarrazú sèche ses grains avec la moitié de leur mucilage : la tasse est sucrée et ronde, entre miel d’acacia, mandarine et biscuit. Une douceur impeccable." });

  cafe({ id: "honduras-marcala", cat: "pures-origines", sub: "amerique-centrale", name: "Honduras Marcala", short: "Marcala",
    country: "Honduras", region: "Marcala, La Paz", alt: [1400, 1700], variety: "Lempira, Pacas, Catuaí",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Noisette", "Cacao", "Agrumes doux"], family: "chocolat",
    int: 3, acid: 2, body: 3, score: 84.5, harvest: "Récolte 2026", methods: ["espresso", "piston", "lait"], price: 13.9,
    desc: "Marcala fut la première appellation d’origine protégée du café en Amérique centrale. Ce lot bio offre une tasse ronde et rassurante, noisette et cacao, éclairée par une touche d’agrumes. Un excellent café de tous les jours." });

  cafe({ id: "salvador-pacamara", cat: "pures-origines", sub: "amerique-centrale", name: "Salvador Pacamara", short: "Pacamara",
    country: "Salvador", region: "Chalatenango", alt: [1600, 1800], variety: "Pacamara",
    process: "Honey rouge", proc: "honey", roast: "claire", notes: ["Ananas", "Rhubarbe", "Chocolat au lait"], family: "fruite",
    int: 3, acid: 4, body: 4, score: 87.5, harvest: "Récolte 2026", methods: ["filtre", "espresso"], price: 17.9,
    desc: "Le Pacamara, croisement salvadorien de Pacas et de Maragogype, produit des grains parmi les plus gros du monde. Son profil est exubérant : ananas rôti, rhubarbe acidulée, puis une texture crémeuse de chocolat au lait. Un café qui marque." });

  cafe({ id: "nicaragua-jinotega", cat: "pures-origines", sub: "amerique-centrale", name: "Nicaragua Jinotega", short: "Jinotega",
    country: "Nicaragua", region: "Jinotega, nord du pays", alt: [1200, 1500], variety: "Caturra, Catuaí",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Cacao", "Vanille", "Poire"], family: "chocolat",
    int: 3, acid: 2, body: 3, score: 84.5, harvest: "Récolte 2026", methods: ["espresso", "filtre", "lait"], price: 13.9,
    desc: "Cultivé sous couvert forestier dans les montagnes de Jinotega, ce café doux associe cacao et vanille, avec une fraîcheur de poire en finale. Sa rondeur en fait un allié parfait des boissons lactées." });

  cafe({ id: "mexique-chiapas", cat: "pures-origines", sub: "amerique-centrale", name: "Mexique Chiapas Bio", short: "Chiapas",
    country: "Mexique", region: "Chiapas, Sierra Madre", alt: [1300, 1700], variety: "Typica, Bourbon",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Chocolat au lait", "Amande grillée", "Orange"], family: "chocolat",
    int: 3, acid: 2, body: 3, score: 84, harvest: "Récolte 2026", methods: ["espresso", "piston", "italienne", "lait"], price: 12.9,
    desc: "Produit par une coopérative indigène certifiée biologique, ce café de la Sierra Madre est un modèle d’équilibre : chocolat au lait, amande grillée et une pointe d’orange. Une valeur sûre à petit prix." });

  /* ---------- AMÉRIQUE DU SUD ---------- */
  cafe({ id: "colombie-huila", cat: "pures-origines", sub: "amerique-du-sud", name: "Colombie Huila", short: "Huila",
    country: "Colombie", region: "Huila, Pitalito", alt: [1600, 1900], variety: "Caturra, Castillo, Colombia",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Caramel", "Pomme verte", "Chocolat"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 85.5, harvest: "Récolte 2026", methods: ["filtre", "espresso", "piston", "italienne", "lait"], price: 13.9, badge: "Best-seller",
    desc: "Le Huila concentre certaines des meilleures fermes colombiennes. Ce lot réunit une vingtaine de petits producteurs de Pitalito : caramel, pomme verte et chocolat, dans une tasse ronde et juteuse. Le café que l’on recommande à tout le monde." });

  cafe({ id: "colombie-narino", cat: "pures-origines", sub: "amerique-du-sud", name: "Colombie Nariño", short: "Nariño",
    country: "Colombie", region: "Nariño, La Unión", alt: [2000, 2300], variety: "Caturra",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Cerise", "Panela", "Citron vert"], family: "fruite",
    int: 2, acid: 4, body: 3, score: 87, harvest: "Récolte 2025-2026", methods: ["filtre", "cold"], price: 15.9,
    desc: "Près de l’équateur et à plus de 2 000 mètres, Nariño offre des conditions uniques : la maturation y est très lente. Le résultat est une tasse brillante, cerise et citron vert, adoucie par la panela, ce sucre de canne non raffiné typique de la région." });

  cafe({ id: "bresil-cerrado", cat: "pures-origines", sub: "amerique-du-sud", name: "Brésil Cerrado Nature", short: "Cerrado",
    country: "Brésil", region: "Cerrado Mineiro", alt: [1000, 1200], variety: "Mundo Novo, Catuaí jaune",
    process: "Nature", proc: "nature", roast: "moyenne", notes: ["Noisette", "Chocolat au lait", "Caramel"], family: "chocolat",
    int: 3, acid: 1, body: 4, score: 84, harvest: "Récolte 2025", methods: ["espresso", "italienne", "lait", "piston"], price: 12.9,
    desc: "Le plateau du Cerrado, avec ses saisons bien marquées, est idéal pour le séchage naturel. On obtient un café doux, peu acide et au corps généreux : noisette, chocolat au lait et caramel. La base rêvée d’un espresso gourmand." });

  cafe({ id: "bresil-sul-minas", cat: "pures-origines", sub: "amerique-du-sud", name: "Brésil Sul de Minas", short: "Sul de Minas",
    country: "Brésil", region: "Sul de Minas, Carmo de Minas", alt: [1100, 1400], variety: "Bourbon jaune",
    process: "Dépulpé naturel", proc: "honey", roast: "moyenne", notes: ["Praliné", "Fruits secs", "Miel"], family: "chocolat",
    int: 3, acid: 2, body: 4, score: 85, harvest: "Récolte 2025", methods: ["espresso", "lait", "filtre"], price: 13.9,
    desc: "Dans les collines fraîches de Carmo de Minas, le Bourbon jaune mûrit lentement. Dépulpé puis séché avec son mucilage, il développe une tasse de praliné, de fruits secs et de miel, d’une grande onctuosité." });

  cafe({ id: "perou-cajamarca", cat: "pures-origines", sub: "amerique-du-sud", name: "Pérou Cajamarca", short: "Cajamarca",
    country: "Pérou", region: "Cajamarca, San Ignacio", alt: [1700, 2000], variety: "Typica, Caturra, Bourbon",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Cacao", "Noix de pécan", "Fruits jaunes"], family: "chocolat",
    int: 3, acid: 2, body: 3, score: 84.5, harvest: "Récolte 2025", methods: ["filtre", "espresso", "piston"], price: 13.9,
    desc: "Bio et équitable, ce café provient de petites parcelles andines cultivées à la main. Doux et réconfortant, il associe le cacao et la noix de pécan à une note de fruits jaunes. Un café sans aspérité." });

  cafe({ id: "bolivie-caranavi", cat: "pures-origines", sub: "amerique-du-sud", name: "Bolivie Caranavi", short: "Caranavi",
    country: "Bolivie", region: "Caranavi, Yungas", alt: [1500, 1800], variety: "Caturra, Typica",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Pêche", "Sucre candi", "Thé vert"], family: "fruite",
    int: 2, acid: 3, body: 2, score: 86, harvest: "Récolte 2025", methods: ["filtre", "cold"], price: 16.9,
    desc: "La Bolivie produit peu, mais ses Yungas, vallées tropicales accrochées aux Andes, donnent des cafés d’une grande finesse. Celui-ci est délicat et sucré : pêche juteuse, sucre candi et la fraîcheur d’un thé vert." });

  cafe({ id: "equateur-loja", cat: "pures-origines", sub: "amerique-du-sud", name: "Équateur Loja", short: "Loja",
    country: "Équateur", region: "Loja, Vilcabamba", alt: [1800, 2100], variety: "Typica Mejorado",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Fleur d’oranger", "Abricot", "Miel"], family: "floral",
    int: 2, acid: 3, body: 3, score: 87, harvest: "Récolte 2025", methods: ["filtre"], price: 17.9,
    desc: "La vallée de Vilcabamba est connue comme la « vallée de la longévité ». Le Typica Mejorado y développe un profil floral et lumineux : fleur d’oranger, abricot frais, miel. Un café à boire noir et lentement." });

  /* ---------- ASIE & PACIFIQUE ---------- */
  cafe({ id: "sumatra-mandheling", cat: "pures-origines", sub: "asie-pacifique", name: "Sumatra Mandheling", short: "Mandheling",
    country: "Indonésie", region: "Sumatra Nord, lac Toba", alt: [1100, 1500], variety: "Ateng, Tim Tim",
    process: "Semi-lavé (giling basah)", proc: "semi", roast: "foncee", notes: ["Cèdre", "Tabac blond", "Chocolat noir"], family: "epice",
    int: 4, acid: 1, body: 5, score: 84, harvest: "Récolte 2025", methods: ["espresso", "piston", "italienne", "lait"], price: 14.9,
    desc: "Le giling basah, décorticage du grain encore humide, est propre à l’Indonésie. Il donne ce corps immense et cette faible acidité qui font la signature de Sumatra : bois de cèdre, tabac blond et chocolat noir. Puissant et profond." });

  cafe({ id: "sulawesi-toraja", cat: "pures-origines", sub: "asie-pacifique", name: "Sulawesi Toraja", short: "Toraja",
    country: "Indonésie", region: "Sulawesi, pays Toraja", alt: [1400, 1900], variety: "Typica, S795",
    process: "Semi-lavé", proc: "semi", roast: "moyenne", notes: ["Épices", "Cacao", "Mélasse"], family: "epice",
    int: 4, acid: 2, body: 4, score: 85, harvest: "Récolte 2025", methods: ["piston", "espresso", "italienne"], price: 15.9,
    desc: "Sur l’île de Sulawesi, les hautes terres Toraja produisent un café rare et épicé. Plus net qu’un Sumatra, il offre une belle complexité : épices chaudes, cacao et une sucrosité de mélasse." });

  cafe({ id: "java-ijen", cat: "pures-origines", sub: "asie-pacifique", name: "Java Ijen", short: "Java Ijen",
    country: "Indonésie", region: "Java Est, plateau d’Ijen", alt: [1400, 1600], variety: "Typica",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Cacao", "Herbes aromatiques", "Épices douces"], family: "epice",
    int: 3, acid: 2, body: 4, score: 84.5, harvest: "Récolte 2025", methods: ["piston", "espresso", "filtre"], price: 14.9,
    desc: "Java a donné son nom au café dans le monde entier. Cultivé au pied du volcan Ijen sur d’anciens domaines hollandais, ce Typica lavé est riche et terrien, avec du cacao, des herbes aromatiques et des épices douces." });

  cafe({ id: "inde-malabar", cat: "pures-origines", sub: "asie-pacifique", name: "Inde Monsooned Malabar", short: "Malabar",
    country: "Inde", region: "Karnataka, côte de Malabar", alt: [1000, 1400], variety: "Kents, S795",
    process: "Moussonné", proc: "semi", roast: "foncee", notes: ["Épices", "Bois", "Chocolat noir"], family: "epice",
    int: 5, acid: 1, body: 5, score: 83.5, harvest: "Récolte 2025", methods: ["espresso", "italienne", "lait"], price: 13.9,
    desc: "Pendant la mousson, les grains sont exposés aux vents humides de la côte de Malabar durant trois mois. Ils gonflent, pâlissent et perdent presque toute acidité. Le café obtenu est puissant, boisé et épicé : un espresso à l’ancienne." });

  cafe({ id: "papouasie-wahgi", cat: "pures-origines", sub: "asie-pacifique", name: "Papouasie Wahgi", short: "Wahgi",
    country: "Papouasie-Nouvelle-Guinée", region: "Vallée de Wahgi", alt: [1500, 1800], variety: "Typica, Bourbon, Arusha",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Mangue", "Cacao", "Tabac doux"], family: "equilibre",
    int: 3, acid: 3, body: 4, score: 85, harvest: "Récolte 2025", methods: ["filtre", "espresso", "piston"], price: 14.9,
    desc: "Cultivé par des familles de la vallée de Wahgi, souvent dans de petits jardins, ce café allie la rondeur indonésienne à une note tropicale de mangue. Cacao et tabac doux complètent une tasse ample et originale." });

  cafe({ id: "chine-yunnan", cat: "pures-origines", sub: "asie-pacifique", name: "Chine Yunnan Nature", short: "Yunnan",
    country: "Chine", region: "Yunnan, Pu’er", alt: [1300, 1600], variety: "Catimor",
    process: "Nature", proc: "nature", roast: "claire", notes: ["Fruits rouges", "Thé noir", "Sucre brun"], family: "fruite",
    int: 3, acid: 3, body: 3, score: 85, harvest: "Récolte 2025-2026", methods: ["filtre", "espresso"], price: 14.9, badge: "Nouveau",
    desc: "Dans la région de Pu’er, célèbre pour son thé, une nouvelle génération de producteurs se tourne vers le café de spécialité. Ce nature offre des fruits rouges, une structure de thé noir et une finale de sucre brun. Une origine à découvrir." });

  /* ---------- CARAÏBES & ÎLES ---------- */
  cafe({ id: "cuba-serrano", cat: "pures-origines", sub: "caraibes", name: "Cuba Serrano", short: "Serrano",
    country: "Cuba", region: "Sierra Maestra", alt: [900, 1200], variety: "Typica",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Tabac doux", "Cacao", "Fruits secs"], family: "chocolat",
    int: 3, acid: 2, body: 4, score: 83.5, harvest: "Récolte 2025", methods: ["espresso", "italienne", "piston"], price: 14.9,
    desc: "Le Serrano Lavado provient des montagnes de la Sierra Maestra, à l’est de l’île. Un café rond, peu acide, aux notes de tabac doux, de cacao et de fruits secs. Délicieux à la cafetière italienne, comme on le boit à La Havane." });

  cafe({ id: "dominicaine-barahona", cat: "pures-origines", sub: "caraibes", name: "République dominicaine Barahona", short: "Barahona",
    country: "République dominicaine", region: "Barahona, Sierra de Bahoruco", alt: [1100, 1400], variety: "Typica, Caturra",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Chocolat", "Agrumes", "Sucre roux"], family: "equilibre",
    int: 3, acid: 2, body: 3, score: 84, harvest: "Récolte 2025", methods: ["filtre", "espresso", "piston"], price: 14.9,
    desc: "Barahona est la région la plus réputée de l’île pour son café. Cultivé à l’ombre, ce lot offre une tasse douce et équilibrée : chocolat, zeste d’agrumes et sucre roux." });

  /* =========================================================
     GRANDS CRUS & RARETÉS (100 g)
     ========================================================= */
  cafe({ id: "panama-geisha", cat: "grands-crus", name: "Panama Geisha Boquete", short: "Geisha",
    country: "Panama", region: "Boquete, volcan Barú", alt: [1700, 1900], variety: "Geisha",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Jasmin", "Bergamote", "Papaye"], family: "floral",
    int: 2, acid: 4, body: 2, score: 91, harvest: "Récolte 2026", methods: ["filtre"], rare: true, price: 34.9, badge: "Édition limitée",
    desc: "Originaire d’Éthiopie, la variété Geisha a révélé son potentiel à Boquete au début des années 2000 et détient depuis de nombreux records d’enchères. Ce micro-lot lavé est d’une pureté rare : jasmin, bergamote, papaye, avec une texture de soie. Un café d’exception à préparer en filtre." });

  cafe({ id: "jamaique-blue-mountain", cat: "grands-crus", name: "Jamaïque Blue Mountain", short: "Blue Mountain",
    country: "Jamaïque", region: "Blue Mountains, paroisse de St Andrew", alt: [900, 1700], variety: "Typica",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Noisette", "Chocolat au lait", "Fleurs douces"], family: "equilibre",
    int: 2, acid: 2, body: 3, score: 85.5, harvest: "Récolte 2025", methods: ["filtre", "piston", "espresso"], rare: true, price: 29.9,
    desc: "L’un des cafés les plus célèbres au monde, protégé par une appellation stricte. Brumes, sols riches et altitude lui donnent une douceur légendaire : aucune amertume, une acidité discrète, de la noisette et du chocolat au lait. L’élégance absolue." });

  cafe({ id: "hawai-kona", cat: "grands-crus", name: "Hawaï Kona Extra Fancy", short: "Kona",
    country: "Hawaï", region: "Kona, Big Island", alt: [400, 900], variety: "Kona Typica",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Macadamia", "Caramel", "Fruits tropicaux"], family: "equilibre",
    int: 2, acid: 2, body: 3, score: 86, harvest: "Récolte 2025", methods: ["filtre", "piston"], rare: true, price: 32.9,
    desc: "Sur les flancs des volcans de la Big Island, les nuages de l’après-midi protègent les caféiers du soleil. Extra Fancy est le grade le plus élevé de Kona : une tasse soyeuse de macadamia et de caramel, éclairée de fruits tropicaux." });

  cafe({ id: "bourbon-pointu", cat: "grands-crus", name: "Bourbon Pointu de La Réunion", short: "Bourbon Pointu",
    country: "La Réunion", region: "Hauts de l’Ouest", alt: [600, 1200], variety: "Laurina (Bourbon Pointu)",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Fleurs blanches", "Agrumes confits", "Sucre glace"], family: "floral",
    int: 1, acid: 3, body: 2, score: 88.5, harvest: "Récolte 2025", methods: ["filtre"], rare: true, price: 39.9, badge: "Édition limitée",
    desc: "Mutation naturelle du Bourbon apparue sur l’île au XVIIIᵉ siècle, le Laurina contient deux fois moins de caféine qu’un arabica classique. Sauvé de l’oubli par une poignée de planteurs réunionnais, il offre une tasse florale, sucrée et d’une grande finesse." });

  cafe({ id: "yemen-haraaz", cat: "grands-crus", name: "Yémen Haraaz", short: "Haraaz",
    country: "Yémen", region: "Monts Haraaz", alt: [2000, 2400], variety: "Udaini, Jaadi",
    process: "Nature", proc: "nature", roast: "moyenne", notes: ["Raisin sec", "Cardamome", "Chocolat"], family: "epice",
    int: 4, acid: 3, body: 4, score: 88, harvest: "Récolte 2025", methods: ["filtre", "piston"], rare: true, price: 24.9,
    desc: "Le Yémen fut le premier pays à cultiver le café, et le port de Moka lui a donné son nom. En terrasses à 2 000 mètres, des variétés anciennes produisent une tasse sauvage et complexe : raisin sec, cardamome, chocolat. Un voyage dans l’histoire du café." });

  cafe({ id: "colombie-sidra", cat: "grands-crus", name: "Colombie Sidra", short: "Sidra",
    country: "Colombie", region: "Huila, Acevedo", alt: [1950, 2100], variety: "Sidra",
    process: "Lavé, fermentation longue", proc: "lave", roast: "claire", notes: ["Litchi", "Rose", "Miel"], family: "floral",
    int: 2, acid: 4, body: 3, score: 89.5, harvest: "Récolte 2026", methods: ["filtre"], rare: true, price: 22.9, badge: "Nouveau",
    desc: "Le Sidra, variété rare d’origine éthiopienne, est devenu l’un des favoris des championnats de baristas. Ce micro-lot fermenté longuement en cerise puis lavé est éclatant : litchi, pétale de rose et miel, avec une texture juteuse." });

  cafe({ id: "sainte-helene", cat: "grands-crus", name: "Sainte-Hélène Green Tipped Bourbon", short: "Sainte-Hélène",
    country: "Sainte-Hélène", region: "Île de Sainte-Hélène, Atlantique Sud", alt: [400, 600], variety: "Green Tipped Bourbon",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Agrumes", "Caramel", "Notes florales"], family: "equilibre",
    int: 2, acid: 3, body: 3, score: 87, harvest: "Récolte 2025", methods: ["filtre", "piston"], rare: true, price: 44.9, badge: "Édition limitée",
    desc: "Sur cette île perdue au milieu de l’Atlantique, où Napoléon finit ses jours, poussent des Bourbons arrivés du Yémen en 1733. La production ne dépasse pas quelques tonnes par an. Une tasse claire et florale, au caramel délicat, pour les collectionneurs." });

  /* =========================================================
     ESPÈCES RARES
     ========================================================= */
  cafe({ id: "robusta-fin-inde", cat: "especes-rares", name: "Robusta fin Kaapi Royale", short: "Kaapi Royale",
    country: "Inde", region: "Karnataka, Chikmagalur", alt: [800, 1100], variety: "Coffea canephora (S274)", species: "robusta",
    process: "Lavé", proc: "lave", roast: "moyenne", notes: ["Chocolat noir", "Noix grillée", "Malt"], family: "chocolat",
    int: 5, acid: 1, body: 5, score: 83, harvest: "Récolte 2025", methods: ["espresso", "italienne", "lait"], price: 11.9,
    desc: "Le Kaapi Royale est le plus haut grade de robusta lavé indien. Loin de l’amertume des robustas industriels, il offre un chocolat noir intense, de la noix grillée et une crème épaisse. Il apporte de la puissance et deux fois plus de caféine qu’un arabica." });

  cafe({ id: "robusta-fin-ouganda", cat: "especes-rares", name: "Robusta fin Ouganda", short: "Robusta Nil",
    country: "Ouganda", region: "Nil occidental", alt: [1000, 1300], variety: "Coffea canephora (Nganda)", species: "robusta",
    process: "Nature", proc: "nature", roast: "moyenne", notes: ["Cacao amer", "Datte", "Céréales"], family: "chocolat",
    int: 5, acid: 1, body: 5, score: 82.5, harvest: "Récolte 2025", methods: ["espresso", "italienne", "lait"], price: 11.9,
    desc: "L’Ouganda est le berceau du robusta, qui y pousse encore à l’état sauvage. Récolté à pleine maturité et séché avec soin, ce robusta fin surprend par sa douceur de datte, son cacao amer et son corps dense. Idéal pour donner du caractère à un cappuccino." });

  cafe({ id: "liberica-philippines", cat: "especes-rares", name: "Liberica Barako", short: "Liberica",
    country: "Philippines", region: "Batangas, Luçon", alt: [300, 600], variety: "Coffea liberica (Barako)", species: "liberica",
    process: "Nature", proc: "nature", roast: "moyenne", notes: ["Jacquier", "Fumé", "Cassonade"], family: "epice",
    int: 4, acid: 2, body: 5, score: 82, harvest: "Récolte 2025", methods: ["piston", "espresso", "italienne"], price: 16.9,
    desc: "Le liberica représente moins de 2 % de la production mondiale. Ses grains asymétriques, deux fois plus gros qu’un arabica, livrent un profil inclassable : jacquier, note fumée, cassonade. Aux Philippines, on l’appelle « barako », le fort." });

  cafe({ id: "excelsa-vietnam", cat: "especes-rares", name: "Excelsa du Vietnam", short: "Excelsa",
    country: "Vietnam", region: "Hauts plateaux, Dak Lak", alt: [500, 800], variety: "Coffea liberica var. dewevrei", species: "excelsa",
    process: "Nature", proc: "nature", roast: "moyenne", notes: ["Fruits noirs", "Tamarin", "Bois de santal"], family: "fruite",
    int: 3, acid: 3, body: 4, score: 83.5, harvest: "Récolte 2025-2026", methods: ["filtre", "piston", "espresso"], price: 16.9,
    desc: "Longtemps considéré comme une espèce à part, l’excelsa pousse sur de grands arbres résistants à la chaleur. Sa tasse acidulée et boisée est étonnante : fruits noirs, tamarin, bois de santal. Une curiosité pour les palais aventureux." });

  cafe({ id: "stenophylla-sierra-leone", cat: "especes-rares", name: "Stenophylla de Sierra Leone", short: "Stenophylla",
    country: "Sierra Leone", region: "Région de Kenema", alt: [300, 500], variety: "Coffea stenophylla", species: "stenophylla",
    process: "Nature", proc: "nature", roast: "claire", notes: ["Pêche", "Fleur de sureau", "Sucre roux"], family: "floral",
    int: 2, acid: 3, body: 3, score: 86, harvest: "Récolte 2025", methods: ["filtre"], rare: true, price: 27.9, badge: "Édition limitée",
    desc: "Disparue des cultures pendant près d’un siècle, cette espèce a été redécouverte à l’état sauvage en 2018. Elle supporte des températures bien plus élevées que l’arabica tout en offrant un goût comparable : pêche, fleur de sureau, sucre roux. Un café d’avenir." });

  /* =========================================================
     FERMENTATIONS & PROCÉDÉS
     ========================================================= */
  cafe({ id: "colombie-anaerobie", cat: "fermentations", name: "Colombie Anaérobie 96 h", short: "Anaérobie",
    country: "Colombie", region: "Tolima, Planadas", alt: [1800, 2000], variety: "Castillo",
    process: "Fermentation anaérobie 96 h", proc: "ferment", roast: "claire", notes: ["Fruit de la passion", "Rhum", "Chocolat"], family: "fruite",
    int: 3, acid: 3, body: 4, score: 88, harvest: "Récolte 2026", methods: ["filtre", "espresso", "cold"], price: 18.9,
    desc: "Les cerises fermentent 96 heures en cuve hermétique, privées d’oxygène, avant d’être séchées. Ce procédé intensifie les sucres et crée des arômes spectaculaires : fruit de la passion, rhum ambré, chocolat. Une expérience sensorielle à part." });

  cafe({ id: "costa-rica-maceration", cat: "fermentations", name: "Costa Rica Macération carbonique", short: "Macération",
    country: "Costa Rica", region: "West Valley, Naranjo", alt: [1500, 1700], variety: "Catuaí, Villa Sarchí",
    process: "Macération carbonique", proc: "ferment", roast: "claire", notes: ["Raisin noir", "Kirsch", "Cannelle"], family: "fruite",
    int: 3, acid: 3, body: 3, score: 88, harvest: "Récolte 2026", methods: ["filtre", "cold"], price: 19.9,
    desc: "Empruntée au vin du Beaujolais, la macération carbonique fait fermenter les cerises entières sous CO₂. Le café obtenu est vineux et gourmand : raisin noir, kirsch et une pointe de cannelle. Parfait en filtre ou en cold brew." });

  cafe({ id: "ethiopie-lactique", cat: "fermentations", name: "Éthiopie Fermentation lactique", short: "Lactique",
    country: "Éthiopie", region: "Sidama, Bombe", alt: [2000, 2200], variety: "Heirloom (variétés locales)",
    process: "Fermentation lactique", proc: "ferment", roast: "claire", notes: ["Pêche crémeuse", "Vanille", "Lavande"], family: "floral",
    int: 2, acid: 3, body: 4, score: 88.5, harvest: "Récolte 2025-2026", methods: ["filtre"], price: 19.9, badge: "Nouveau",
    desc: "Une fermentation contrôlée favorise les bactéries lactiques, qui donnent au café une texture ronde et crémeuse. Le résultat évoque une pêche melba : fruit, vanille et une touche de lavande. Doux, gourmand et très original." });

  cafe({ id: "honduras-black-honey", cat: "fermentations", name: "Honduras Black Honey", short: "Black Honey",
    country: "Honduras", region: "Santa Bárbara", alt: [1500, 1700], variety: "Parainema",
    process: "Black honey", proc: "ferment", roast: "claire", notes: ["Prune", "Mélasse", "Chocolat noir"], family: "chocolat",
    int: 3, acid: 3, body: 4, score: 87, harvest: "Récolte 2026", methods: ["filtre", "espresso"], price: 17.9,
    desc: "Le black honey conserve tout le mucilage pendant un séchage lent et ombragé : c’est la version la plus intense du procédé honey. Cette Parainema offre une tasse sirupeuse de prune, de mélasse et de chocolat noir." });

  /* =========================================================
     DÉCAFÉINÉS
     ========================================================= */
  cafe({ id: "colombie-deca-canne", cat: "decafeines", name: "Colombie Décaféiné sucre de canne", short: "Déca Colombie",
    country: "Colombie", region: "Huila", alt: [1500, 1800], variety: "Castillo, Caturra",
    process: "Décaféiné au sucre de canne", proc: "deca", roast: "moyenne", notes: ["Panela", "Pomme cuite", "Chocolat"], family: "equilibre",
    int: 2, acid: 2, body: 3, score: 84.5, harvest: "Récolte 2026", methods: ["filtre", "espresso", "piston", "lait"], price: 14.9,
    desc: "La caféine est extraite par un solvant naturel issu de la fermentation de la canne à sucre, directement en Colombie. Ce procédé doux préserve la sucrosité : panela, pomme cuite et chocolat. On oublie que c’est un déca." });

  cafe({ id: "mexique-swiss-water", cat: "decafeines", name: "Mexique Décaféiné Swiss Water", short: "Déca Mexique",
    country: "Mexique", region: "Chiapas", alt: [1200, 1600], variety: "Typica, Bourbon",
    process: "Décaféiné à l’eau (Swiss Water)", proc: "deca", roast: "moyenne", notes: ["Chocolat", "Noix", "Caramel"], family: "chocolat",
    int: 3, acid: 2, body: 3, score: 84, harvest: "Récolte 2026", methods: ["espresso", "piston", "lait", "italienne"], price: 14.9,
    desc: "Décaféiné uniquement à l’eau, sans aucun solvant, et certifié biologique. Ce café rond et chocolaté, avec des notes de noix et de caramel, est idéal en soirée, en espresso comme en cappuccino." });

  cafe({ id: "ethiopie-deca-co2", cat: "decafeines", name: "Éthiopie Décaféiné CO₂", short: "Déca Éthiopie",
    country: "Éthiopie", region: "Sidama", alt: [1900, 2100], variety: "Heirloom (variétés locales)",
    process: "Décaféiné au CO₂ supercritique", proc: "deca", roast: "claire", notes: ["Fruits rouges", "Cacao", "Thé"], family: "fruite",
    int: 2, acid: 3, body: 2, score: 85, harvest: "Récolte 2025-2026", methods: ["filtre", "cold"], price: 15.9,
    desc: "Le CO₂ supercritique cible la caféine en laissant les arômes intacts. Ce déca éthiopien garde son caractère fruité : fruits rouges, cacao, structure de thé. Une rareté pour les amateurs de filtre." });

  /* =========================================================
     ASSEMBLAGES MAISON
     ========================================================= */
  cafe({ id: "assemblage-velours", cat: "assemblages", sub: "espresso", name: "Velours — espresso", short: "Velours",
    country: "Brésil · Éthiopie", region: "Brésil Sul de Minas 60 % · Éthiopie Guji 40 %", alt: null, variety: "Bourbon jaune, Heirloom",
    process: "Dépulpé naturel & nature", proc: "nature", roast: "moyenne", notes: ["Praliné", "Cerise noire", "Cacao"], family: "chocolat",
    int: 4, acid: 2, body: 4, score: 85.5, harvest: "Recette permanente", methods: ["espresso", "lait", "italienne"], price: 13.9, badge: "Best-seller",
    desc: "Notre espresso signature. Le Brésil apporte le corps et le praliné, l’Éthiopie nature une touche de cerise noire qui fait toute la différence. Crème épaisse, équilibre parfait, aussi bon court qu’allongé de lait." });

  cafe({ id: "assemblage-nocturne", cat: "assemblages", sub: "espresso", name: "Nocturne — espresso corsé", short: "Nocturne",
    country: "Brésil · Inde · Indonésie", region: "Brésil 50 % · Robusta fin Inde 30 % · Sumatra 20 %", alt: null, variety: "Arabica & robusta fin",
    process: "Nature, lavé & semi-lavé", proc: "nature", roast: "foncee", notes: ["Chocolat noir", "Réglisse", "Épices"], family: "epice",
    int: 5, acid: 1, body: 5, score: 83.5, harvest: "Recette permanente", methods: ["espresso", "italienne", "lait"], price: 12.9,
    desc: "Pour les amateurs d’espresso à l’italienne. Le robusta fin indien donne la puissance et une crème dense, Sumatra la profondeur épicée. Une tasse intense et ronde, sans amertume brûlée." });

  cafe({ id: "assemblage-aube", cat: "assemblages", sub: "filtre", name: "Aube — filtre", short: "Aube",
    country: "Éthiopie · Kenya · Colombie", region: "Éthiopie 50 % · Kenya 30 % · Colombie 20 %", alt: null, variety: "Heirloom, SL28, Caturra",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Agrumes", "Fleur blanche", "Fruits rouges"], family: "fruite",
    int: 2, acid: 4, body: 2, score: 86, harvest: "Recette permanente", methods: ["filtre", "cold"], price: 14.9,
    desc: "Un assemblage lumineux pensé pour le filtre du matin. La fleur éthiopienne, le fruit rouge kenyan et la douceur colombienne se répondent dans une tasse claire et désaltérante." });

  cafe({ id: "assemblage-maison", cat: "assemblages", sub: "polyvalent", name: "Maison — tous les jours", short: "Maison",
    country: "Colombie · Guatemala · Brésil", region: "Colombie 50 % · Guatemala 30 % · Brésil 20 %", alt: null, variety: "Caturra, Bourbon, Catuaí",
    process: "Lavé & nature", proc: "lave", roast: "moyenne", notes: ["Caramel", "Noisette", "Pomme"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 84.5, harvest: "Recette permanente", methods: ["filtre", "espresso", "piston", "italienne", "lait"], price: 12.9,
    desc: "Le café qui convient à toutes les machines et à tous les goûts. Caramel, noisette et une fraîcheur de pomme, dans un équilibre qui ne lasse jamais. Notre meilleur rapport qualité-prix en 1 kg." });

  cafe({ id: "assemblage-creme", cat: "assemblages", sub: "espresso", name: "Crème — pour le lait", short: "Crème",
    country: "Brésil · Colombie · Indonésie", region: "Brésil 50 % · Colombie 30 % · Sumatra 20 %", alt: null, variety: "Mundo Novo, Castillo, Ateng",
    process: "Nature, lavé & semi-lavé", proc: "nature", roast: "moyenne", notes: ["Caramel", "Biscuit", "Chocolat au lait"], family: "chocolat",
    int: 4, acid: 2, body: 5, score: 84.5, harvest: "Recette permanente", methods: ["lait", "espresso"], price: 12.9,
    desc: "Conçu pour traverser le lait sans se perdre. Son corps généreux et ses notes de caramel et de biscuit s’épanouissent en cappuccino, latte et flat white." });

  cafe({ id: "assemblage-hiver", cat: "assemblages", sub: "polyvalent", name: "Hiver — édition saisonnière", short: "Hiver",
    country: "Guatemala · Burundi · Indonésie", region: "Guatemala 40 % · Burundi 35 % · Sumatra 25 %", alt: null, variety: "Bourbon, Red Bourbon, Ateng",
    process: "Lavé, nature & semi-lavé", proc: "nature", roast: "moyenne", notes: ["Pain d’épices", "Orange confite", "Cacao"], family: "epice",
    int: 3, acid: 3, body: 4, score: 85.5, harvest: "Décembre à février", methods: ["filtre", "espresso", "piston", "lait"], price: 14.9, badge: "Édition limitée",
    desc: "Notre édition de saison, disponible jusqu’à fin février. Pain d’épices, orange confite et cacao : une tasse chaleureuse qui se marie à merveille avec les desserts de fêtes." });

  /* =========================================================
     CAPSULES & FORMATS
     ========================================================= */
  cafe({ id: "capsules-velours", cat: "formats", sub: "capsules", name: "Capsules compostables Velours", short: "Capsules Velours", art: "capsules",
    country: "Brésil · Éthiopie", region: "Assemblage Velours", alt: null, variety: "Bourbon jaune, Heirloom",
    process: "Dépulpé naturel & nature", proc: "nature", roast: "moyenne", notes: ["Praliné", "Cerise noire", "Cacao"], family: "chocolat",
    int: 4, acid: 2, body: 4, score: 85.5, harvest: "Recette permanente", methods: ["capsule", "lait"], grind: false,
    variants: [{ label: "10 capsules", price: 4.9 }, { label: "30 capsules", price: 13.9 }, { label: "50 capsules", price: 21.9 }], price: 4.9, badge: "Best-seller",
    desc: "Notre espresso signature en capsules compostables à domicile, compatibles avec les machines du système original. Chaque capsule est remplie de 5,5 g de café fraîchement moulu puis scellée sous atmosphère protectrice." });

  cafe({ id: "capsules-ethiopie", cat: "formats", sub: "capsules", name: "Capsules compostables Éthiopie", short: "Capsules Éthiopie", art: "capsules",
    country: "Éthiopie", region: "Yirgacheffe", alt: [1900, 2200], variety: "Heirloom",
    process: "Lavé", proc: "lave", roast: "claire", notes: ["Jasmin", "Agrumes", "Thé noir"], family: "floral",
    int: 2, acid: 4, body: 2, score: 86.5, harvest: "Récolte 2025-2026", methods: ["capsule"], grind: false,
    variants: [{ label: "10 capsules", price: 5.9 }, { label: "30 capsules", price: 16.9 }, { label: "50 capsules", price: 26.9 }], price: 5.9,
    desc: "Un pure origine floral et délicat, rare en capsule. À préparer en format lungo (80 ml) pour révéler le jasmin et les agrumes. Capsules compostables, compatibles avec les machines du système original." });

  cafe({ id: "capsules-deca", cat: "formats", sub: "capsules", name: "Capsules compostables Décaféiné", short: "Capsules Déca", art: "capsules",
    country: "Mexique", region: "Chiapas, Swiss Water", alt: null, variety: "Typica, Bourbon",
    process: "Décaféiné à l’eau", proc: "deca", roast: "moyenne", notes: ["Chocolat", "Noix", "Caramel"], family: "chocolat",
    int: 3, acid: 2, body: 3, score: 84, harvest: "Récolte 2026", methods: ["capsule", "lait"], grind: false,
    variants: [{ label: "10 capsules", price: 5.4 }, { label: "30 capsules", price: 15.4 }, { label: "50 capsules", price: 24.9 }], price: 5.4,
    desc: "Notre déca Swiss Water en capsules compostables : tout le goût d’un espresso chocolaté, sans caféine ni solvant. Compatible avec les machines du système original." });

  cafe({ id: "dosettes-ese", cat: "formats", sub: "capsules", name: "Dosettes papier ESE Maison", short: "Dosettes ESE", art: "pods",
    country: "Colombie · Guatemala · Brésil", region: "Assemblage Maison", alt: null, variety: "Caturra, Bourbon, Catuaí",
    process: "Lavé & nature", proc: "lave", roast: "moyenne", notes: ["Caramel", "Noisette", "Pomme"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 84.5, harvest: "Recette permanente", methods: ["capsule"], grind: false,
    variants: [{ label: "18 dosettes", price: 7.9 }, { label: "54 dosettes", price: 21.9 }], price: 7.9,
    desc: "Des dosettes souples en papier filtre 100 % biodégradable au standard ESE 44 mm. Notre assemblage Maison, moulu et dosé à 7 g, emballé individuellement pour rester frais." });

  cafe({ id: "drip-bags-decouverte", cat: "formats", sub: "nomades", name: "Filtres individuels Découverte", short: "Drip bags", art: "dripbag",
    country: "4 origines", region: "Éthiopie, Colombie, Guatemala, Kenya", alt: null, variety: "Arabica",
    process: "Lavé & nature", proc: "lave", roast: "claire", notes: ["Floral", "Fruité", "Chocolaté"], family: "fruite",
    int: 3, acid: 3, body: 3, score: 86, harvest: "Récolte en cours", methods: ["filtre"], grind: false,
    variants: [{ label: "8 filtres", price: 11.9 }, { label: "24 filtres", price: 32.9 }], price: 11.9, badge: "Nouveau",
    desc: "Un vrai café filtre de spécialité, partout, sans matériel. Chaque sachet contient 12 g de café moulu à accrocher sur votre tasse : versez 200 ml d’eau chaude en trois fois. Parfait au bureau, en voyage ou à offrir." });

  cafe({ id: "lyophilise-specialite", cat: "formats", sub: "nomades", name: "Café de spécialité lyophilisé", short: "Instantané", art: "jar",
    country: "Colombie", region: "Huila", alt: [1600, 1900], variety: "Caturra, Castillo",
    process: "Lavé puis lyophilisé", proc: "lave", roast: "moyenne", notes: ["Caramel", "Fruits rouges", "Chocolat"], family: "equilibre",
    int: 3, acid: 3, body: 3, score: 84, harvest: "Récolte 2026", methods: ["filtre", "cold"], grind: false,
    variants: [{ label: "Étui 10 sticks", price: 9.9 }, { label: "Pot 50 g", price: 18.9 }], price: 9.9,
    desc: "Notre Colombie Huila infusé puis lyophilisé à basse température pour conserver ses arômes. Dissoudre un stick dans 150 ml d’eau chaude ou froide : une tasse de spécialité en dix secondes, en randonnée comme au bureau." });

  cafe({ id: "cold-brew-concentre", cat: "formats", sub: "froid", name: "Cold brew concentré", short: "Cold Brew", art: "bottle",
    country: "Éthiopie · Colombie", region: "Éthiopie Guji & Colombie Huila", alt: null, variety: "Heirloom, Caturra",
    process: "Infusion à froid 18 h", proc: "nature", roast: "claire", notes: ["Chocolat", "Fruits rouges", "Sucre roux"], family: "fruite",
    int: 4, acid: 2, body: 4, score: 85, harvest: "Infusé chaque semaine", methods: ["cold", "lait"], grind: false,
    variants: [{ label: "Bouteille 500 ml", price: 12.9 }, { label: "Lot de 3", price: 34.9 }], price: 12.9,
    desc: "Infusé 18 heures à froid puis filtré, ce concentré se conserve 3 semaines au réfrigérateur. Diluez-le à parts égales avec de l’eau, du lait ou de l’eau gazeuse sur glaçons : dix boissons fraîches par bouteille." });

  /* =========================================================
     ACCESSOIRES
     ========================================================= */
  acc({ id: "dripper-ceramique", cat: "accessoires", sub: "preparation", name: "Dripper conique en céramique", art: "dripper", price: 29,
    options: { label: "Coloris", values: ["Blanc", "Sable", "Noir"] }, methods: ["filtre"], badge: "Best-seller",
    specs: [["Matière", "Porcelaine émaillée"], ["Taille", "02, de 1 à 4 tasses"], ["Filtres", "Coniques 02"], ["Entretien", "Lave-vaisselle"]],
    desc: "Le dripper conique à grande ouverture et nervures spiralées : il laisse l’eau s’écouler librement et vous donne le contrôle total de l’extraction. La porcelaine épaisse garde la chaleur pendant toute l’infusion." });

  acc({ id: "carafe-filtre", cat: "accessoires", sub: "preparation", name: "Carafe filtre en verre 6 tasses", art: "carafe", price: 49,
    methods: ["filtre"],
    specs: [["Matière", "Verre borosilicaté, col en noyer"], ["Contenance", "900 ml, 6 tasses"], ["Filtres", "Carrés pliés"], ["Entretien", "Col amovible"]],
    desc: "Une carafe en sablier soufflée dans du verre borosilicaté, qui sert à la fois d’infuseur et de verseuse. Ses filtres épais donnent une tasse d’une grande clarté. Un classique du design depuis plus de 80 ans." });

  acc({ id: "cafetiere-piston", cat: "accessoires", sub: "preparation", name: "Cafetière à piston double paroi", art: "piston", price: 59,
    options: { label: "Finition", values: ["Inox brossé", "Noir mat"] }, methods: ["piston"],
    specs: [["Matière", "Inox 18/10 double paroi"], ["Contenance", "1 L, 8 tasses"], ["Filtration", "Double tamis inox"], ["Entretien", "Lave-vaisselle"]],
    desc: "La double paroi en inox garde le café chaud une heure, sans risque de casse. Son double tamis retient les particules fines pour une tasse ronde et corsée, sans dépôt." });

  acc({ id: "cafetiere-italienne", cat: "accessoires", sub: "preparation", name: "Cafetière italienne inox 6 tasses", art: "moka", price: 42,
    methods: ["italienne"],
    specs: [["Matière", "Inox 18/10"], ["Contenance", "300 ml, 6 tasses"], ["Compatibilité", "Tous feux dont induction"], ["Joint", "Silicone, remplaçable"]],
    desc: "La cafetière italienne revisitée en inox, compatible induction. Son fond épais diffuse la chaleur de manière homogène pour un café riche, sans goût de brûlé." });

  acc({ id: "presse-air", cat: "accessoires", sub: "preparation", name: "Presse à air manuelle", art: "presse", price: 39,
    methods: ["filtre", "espresso"],
    specs: [["Matière", "Polypropylène sans BPA"], ["Contenance", "250 ml"], ["Inclus", "350 micro-filtres, spatule, entonnoir"], ["Poids", "180 g"]],
    desc: "Légère et incassable, la presse à air combine infusion et pression douce pour un café propre et intense en moins de deux minutes. La compagne de voyage idéale." });

  acc({ id: "kit-cold-brew", cat: "accessoires", sub: "preparation", name: "Carafe cold brew 1 L", art: "coldbrew", price: 35,
    methods: ["cold"],
    specs: [["Matière", "Verre borosilicaté, filtre inox"], ["Contenance", "1 L"], ["Infusion", "12 à 18 h au réfrigérateur"], ["Entretien", "Lave-vaisselle"]],
    desc: "Versez 100 g de café moulu grossièrement dans le filtre inox, ajoutez de l’eau froide et laissez infuser une nuit. Le lendemain, un litre de cold brew doux et naturellement sucré vous attend." });

  acc({ id: "moulin-precision", cat: "accessoires", sub: "moudre-peser", name: "Moulin manuel de précision", art: "grinder", price: 139,
    methods: ["filtre", "espresso", "piston", "italienne"], badge: "Best-seller",
    specs: [["Meules", "Coniques acier 38 mm"], ["Réglages", "90 crans, de l’espresso au piston"], ["Capacité", "30 g"], ["Corps", "Aluminium et noyer"]],
    desc: "Des meules coniques en acier qui produisent une mouture d’une régularité digne d’un moulin professionnel. Moudre juste avant l’infusion conserve jusqu’à 60 % d’arômes en plus." });

  acc({ id: "moulin-compact", cat: "accessoires", sub: "moudre-peser", name: "Moulin manuel compact", art: "grinder", price: 59,
    methods: ["filtre", "piston", "cold"],
    specs: [["Meules", "Céramique"], ["Réglages", "Molette crantée"], ["Capacité", "20 g"], ["Poids", "290 g"]],
    desc: "Compact et léger, ce moulin à meules céramique se glisse partout. Parfait pour débuter la mouture minute ou pour le café en voyage." });

  acc({ id: "balance-precision", cat: "accessoires", sub: "moudre-peser", name: "Balance de précision avec minuteur", art: "scale", price: 45,
    methods: ["filtre", "espresso"],
    specs: [["Précision", "0,1 g jusqu’à 2 kg"], ["Minuteur", "Démarrage automatique"], ["Batterie", "USB-C"], ["Plateau", "Silicone résistant à la chaleur"]],
    desc: "Peser son café et son eau est la clé d’une tasse régulière. Cette balance mesure au dixième de gramme et chronomètre votre extraction automatiquement." });

  acc({ id: "bouilloire-col-cygne", cat: "accessoires", sub: "moudre-peser", name: "Bouilloire col de cygne thermostatique", art: "kettle", price: 95,
    options: { label: "Finition", values: ["Noir mat", "Inox"] }, methods: ["filtre"],
    specs: [["Contenance", "0,9 L"], ["Température", "De 40 à 100 °C, au degré près"], ["Maintien", "60 minutes"], ["Puissance", "1 200 W"]],
    desc: "Son long bec fin permet un versement lent et précis, indispensable au café filtre. Réglez la température au degré près et la bouilloire la maintient pendant une heure." });

  acc({ id: "tasseur-inox", cat: "accessoires", sub: "espresso-lait", name: "Tasseur inox et noyer", art: "tamper", price: 35,
    options: { label: "Diamètre", values: ["58 mm", "53 mm", "51 mm"] }, methods: ["espresso"],
    specs: [["Base", "Inox 304 plate"], ["Poignée", "Noyer massif"], ["Poids", "430 g"]],
    desc: "Un tassage régulier est essentiel à un bon espresso. Base en inox parfaitement plane et poignée en noyer, pensée pour un geste confortable et répétable." });

  acc({ id: "pichet-lait", cat: "accessoires", sub: "espresso-lait", name: "Pichet à lait 350 ml", art: "pitcher", price: 24,
    methods: ["lait"],
    specs: [["Matière", "Inox 18/10"], ["Contenance", "350 ml, 1 à 2 boissons"], ["Bec", "Fin, pour le latte art"]],
    desc: "Bec effilé et graduations intérieures : le pichet idéal pour texturer le lait et réaliser vos premiers cœurs et tulipes." });

  acc({ id: "verre-doseur", cat: "accessoires", sub: "espresso-lait", name: "Verre doseur espresso", art: "shot", price: 12,
    methods: ["espresso"],
    specs: [["Matière", "Verre trempé"], ["Contenance", "70 ml, graduations à 30 et 60 ml"]],
    desc: "Mesurez le rendement de votre espresso et observez la formation de la crème. Indispensable pour régler votre mouture." });

  acc({ id: "tasses-espresso", cat: "accessoires", sub: "service", name: "Tasses espresso en grès (×2)", art: "cup", price: 28,
    options: { label: "Émail", values: ["Blanc moucheté", "Sable", "Ardoise"] }, methods: ["espresso"],
    specs: [["Matière", "Grès émaillé à la main"], ["Contenance", "80 ml"], ["Lot", "2 tasses"], ["Entretien", "Lave-vaisselle"]],
    desc: "Façonnées dans un atelier portugais, ces tasses épaisses gardent l’espresso à bonne température. Chaque émail est légèrement différent." });

  acc({ id: "tasses-cappuccino", cat: "accessoires", sub: "service", name: "Tasses cappuccino en grès (×2)", art: "cupLarge", price: 34,
    methods: ["lait", "filtre"],
    specs: [["Matière", "Grès émaillé à la main"], ["Contenance", "180 ml"], ["Lot", "2 tasses"], ["Entretien", "Lave-vaisselle"]],
    desc: "Une forme évasée pensée pour le latte art et un bord fin agréable aux lèvres. Le compagnon parfait de nos assemblages Crème et Velours." });

  acc({ id: "verres-double-paroi", cat: "accessoires", sub: "service", name: "Verres double paroi (×2)", art: "glass", price: 26,
    methods: ["filtre", "cold", "lait"],
    specs: [["Matière", "Verre borosilicaté soufflé"], ["Contenance", "250 ml"], ["Lot", "2 verres"]],
    desc: "Le café semble flotter dans le verre. La double paroi isole la chaleur comme le froid : idéal pour un filtre, un latte ou un cold brew." });

  acc({ id: "mug-isotherme", cat: "accessoires", sub: "service", name: "Mug de voyage isotherme", art: "tumbler", price: 32,
    methods: ["filtre", "cold"],
    specs: [["Matière", "Inox double paroi, intérieur céramique"], ["Contenance", "350 ml"], ["Isolation", "6 h au chaud, 12 h au frais"], ["Couvercle", "Étanche"]],
    desc: "Son revêtement intérieur en céramique préserve le goût du café, sans arrière-goût métallique. Étanche, il voyage dans tous les sacs." });

  acc({ id: "boite-conservation", cat: "accessoires", sub: "conservation", name: "Boîte de conservation à valve", art: "canister", price: 29,
    methods: ["filtre", "espresso", "piston", "italienne"], badge: "Indispensable",
    specs: [["Capacité", "500 g de grains"], ["Valve", "Évacue le CO₂, bloque l’oxygène"], ["Matière", "Inox brossé"], ["Bonus", "Dateur de torréfaction"]],
    desc: "L’oxygène, la lumière et l’humidité sont les ennemis du café. Cette boîte opaque à valve unidirectionnelle garde vos grains frais jusqu’à quatre semaines après ouverture." });

  acc({ id: "filtres-coniques", cat: "accessoires", sub: "conservation", name: "Filtres papier coniques 02", art: "filters", price: 6.9,
    variants: [{ label: "100 filtres", price: 6.9 }, { label: "300 filtres", price: 17.9 }], methods: ["filtre"],
    specs: [["Taille", "02, de 1 à 4 tasses"], ["Papier", "Non blanchi, compostable"], ["Origine", "Fabriqué au Japon"]],
    desc: "Des filtres fins et réguliers, sans goût de papier. Rincez-les à l’eau chaude avant l’infusion pour préchauffer le dripper." });

  acc({ id: "filtres-carafe", cat: "accessoires", sub: "conservation", name: "Filtres pour carafe 6 tasses", art: "filtersSquare", price: 11.9,
    variants: [{ label: "100 filtres", price: 11.9 }], methods: ["filtre"],
    specs: [["Format", "Carrés pré-pliés"], ["Papier", "Blanc, épaisseur renforcée"], ["Compatibilité", "Carafe filtre 6 tasses"]],
    desc: "Plus épais que les filtres standard, ils retiennent les huiles et les particules fines pour une tasse limpide." });

  acc({ id: "cuillere-doseuse", cat: "accessoires", sub: "conservation", name: "Cuillère doseuse en laiton", art: "spoon", price: 12,
    methods: ["filtre", "piston", "italienne"],
    specs: [["Matière", "Laiton massif"], ["Dose", "7 g de café moulu"], ["Longueur", "16 cm"]],
    desc: "Une cuillère en laiton massif qui se patine avec le temps. Elle mesure une dose de 7 g, pile pour une tasse." });

  /* ---------- COFFRETS & CADEAUX ---------- */
  acc({ id: "coffret-decouverte", cat: "coffrets", name: "Coffret Découverte 4 origines", art: "box", price: 34.9, badge: "Idée cadeau", subscribable: true,
    contents: ["Éthiopie Yirgacheffe 100 g", "Colombie Huila 100 g", "Guatemala Huehuetenango 100 g", "Kenya Nyeri AA 100 g", "Carnet de dégustation"],
    specs: [["Contenu", "4 × 100 g"], ["Mouture", "Grains ou moulu, au choix"], ["Emballage", "Écrin carton recyclé"]],
    desc: "Un tour du monde en quatre tasses : floral, fruité, équilibré et vibrant. Accompagné d’un carnet de dégustation pour noter vos impressions. Le cadeau idéal pour s’initier au café de spécialité." , grind: true });

  acc({ id: "coffret-grands-crus", cat: "coffrets", name: "Coffret Grands crus", art: "boxDark", price: 89, badge: "Édition limitée",
    contents: ["Panama Geisha 100 g", "Jamaïque Blue Mountain 100 g", "Bourbon Pointu de La Réunion 100 g", "Fiches d’origine illustrées"],
    specs: [["Contenu", "3 × 100 g"], ["Valeur séparée", "104,70 €"], ["Emballage", "Écrin rigide noir"]],
    desc: "Trois des cafés les plus rares au monde réunis dans un écrin. Une dégustation d’exception pour les amateurs exigeants, ou pour marquer une grande occasion." , grind: true });

  acc({ id: "rituel-filtre", cat: "coffrets", name: "Rituel Filtre — coffret complet", art: "bundle", price: 79, compareAt: 95.8,
    contents: ["Dripper conique en céramique", "Balance de précision avec minuteur", "100 filtres papier coniques 02", "Assemblage Aube 250 g"],
    specs: [["Contenu", "4 produits"], ["Économie", "16,80 €"], ["Niveau", "Idéal pour débuter"]],
    desc: "Tout ce qu’il faut pour réussir un café filtre de spécialité dès le premier matin. Un guide pas à pas est glissé dans le coffret." , grind: true });

  acc({ id: "rituel-espresso", cat: "coffrets", name: "Rituel Espresso — coffret barista", art: "bundle2", price: 69, compareAt: 84.9,
    contents: ["Tasseur inox et noyer 58 mm", "Pichet à lait 350 ml", "Verre doseur espresso", "Assemblage Velours 250 g"],
    specs: [["Contenu", "4 produits"], ["Économie", "15,90 €"], ["Pour qui", "Possesseurs de machine à espresso"]],
    desc: "Les accessoires du barista pour passer à la vitesse supérieure avec votre machine : tasser, mesurer, texturer. Avec notre espresso signature Velours." , grind: true });

  acc({ id: "carte-cadeau", cat: "coffrets", name: "Carte cadeau Sillage", art: "giftcard", price: 25,
    variants: [{ label: "25 €", price: 25 }, { label: "50 €", price: 50 }, { label: "100 €", price: 100 }, { label: "150 €", price: 150 }],
    specs: [["Validité", "1 an"], ["Utilisation", "En une ou plusieurs fois"], ["Envoi", "Par e-mail, immédiatement"]],
    desc: "Laissez-les choisir leur café, leurs accessoires ou un abonnement. La carte est envoyée par e-mail avec votre message personnalisé." });

  /* ---------- Associations (ventes croisées) ---------- */
  var PAIRINGS = {
    filtre: ["dripper-ceramique", "filtres-coniques", "balance-precision", "bouilloire-col-cygne", "carafe-filtre"],
    espresso: ["tasses-espresso", "tasseur-inox", "verre-doseur"],
    lait: ["pichet-lait", "tasses-cappuccino"],
    piston: ["cafetiere-piston", "moulin-compact"],
    italienne: ["cafetiere-italienne", "tasses-espresso"],
    cold: ["kit-cold-brew", "verres-double-paroi"],
    capsule: ["tasses-espresso", "verres-double-paroi"]
  };

  window.SILLAGE_DATA = {
    CATEGORIES: CATEGORIES, FAMILIES: FAMILIES, PROCESSES: PROCESSES, ROASTS: ROASTS,
    SPECIES: SPECIES, METHODS: METHODS, GRINDS: GRINDS, PRODUCTS: PRODUCTS, PAIRINGS: PAIRINGS,
    FREE_SHIPPING: 49, SUB_DISCOUNT: 0.10,
    PROMOS: { BIENVENUE10: { rate: 0.10, label: "Bienvenue −10 %" } }
  };
})();
