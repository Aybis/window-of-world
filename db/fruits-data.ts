import type { SeedSpecimen } from "./seed-data";
import type { SpecimenFact } from "./schema";
import type { Row } from "./lessons/types";

export type SpecimenIdCatalogueEntry = {
  systemCategory: string;
  scientificName?: string;
  description?: string;
  funFact?: string;
  facts: SpecimenFact[];
  hotspots: Record<string, { label: string; detail: string }>;
  deepNote: string;
};

export const FRUIT_SPECIMENS: SeedSpecimen[] = [
  {
    realmSlug: "fruits",
    slug: "mango",
    name: "Mango",
    scientificName: "Mangifera indica",
    subtitle: "King of tropical stone fruits",
    systemCategory: "Drupe · Anacardiaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "A fragrant, sun-ripened tropical drupe with golden-orange flesh wrapped around a single flat, fibrous pit. Native to South and Southeast Asia, mangoes have been cultivated for over 4,000 years and thrive across Indonesia.",
    accentColor: "#f59e0b",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#f59e0b",
      secondaryColor: "#ef4444",
      accentColor: "#22a06b",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/mango.svg",
    },
    facts: [
      { label: "Fruit type", value: "Fleshy drupe (single stone)" },
      { label: "Key vitamins", value: "Vitamin C & Vitamin A (beta-carotene)" },
      { label: "Origin", value: "South & Southeast Asia (~4,000 yrs)" },
      { label: "Tree height", value: "Up to 30–35 meters" },
      { label: "Famous varieties", value: "Harum Manis, Gedong Gincu, Alphonso" },
    ],
    hotspots: [
      {
        id: "skin",
        label: "Blushed Exocarp Skin",
        latin: "Exocarpium",
        detail: "Smooth waxy peel that shifts from green to golden-yellow and crimson where sunlight kisses the fruit.",
        position: [0.55, 0.2, 0.55],
        color: "#ef4444",
      },
      {
        id: "flesh",
        label: "Sweet Golden Mesocarp",
        latin: "Mesocarpium",
        detail: "Juicy beta-carotene-rich flesh packed with natural sugars, dietary fiber, and tropical aroma compounds.",
        position: [-0.45, 0.05, 0.65],
        color: "#f59e0b",
      },
      {
        id: "stone",
        label: "Flat Fibrous Pit",
        latin: "Endocarpium",
        detail: "A tough woody shell protecting the single large seed inside—classic hallmark of a drupe fruit.",
        position: [-0.15, -0.05, 0.3],
        color: "#d9b98c",
      },
      {
        id: "stem-leaf",
        label: "Stem & Lanceolate Leaf",
        latin: "Pedicellus",
        detail: "Sturdy stalk hanging from flowering panicles; evergreen leaves fuel the tree's sweet harvest.",
        position: [0.1, 0.85, 0.1],
        color: "#22a06b",
      },
    ],
    traits: [
      "Blushed Exocarp Skin",
      "Sweet Golden Mesocarp",
      "Flat Fibrous Pit",
      "Stem & Lanceolate Leaf",
    ],
    deepNote:
      "Botanically, mangoes belong to the same plant family (Anacardiaceae) as cashews and pistachios, sharing aromatic resin ducts in their stems and skin.",
    funFact:
      "Some ancient mango trees in India and Indonesia are more than 300 years old and still bear sweet baskets of fruit every season!",
    sortOrder: 1,
  },
  {
    realmSlug: "fruits",
    slug: "durian",
    name: "Durian",
    scientificName: "Durio zibethinus",
    subtitle: "Spiky custard treasure of Southeast Asia",
    systemCategory: "Spiny Capsule · Malvaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "Celebrated as the 'King of Fruits' across the Indonesian archipelago, durian wears an armor of sharp pyramidal thorns guarding five chambers of rich, creamy golden arils with an unmistakable aroma.",
    accentColor: "#b48324",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#788635",
      secondaryColor: "#facc15",
      accentColor: "#5c4a24",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/durian.svg",
    },
    facts: [
      { label: "Fruit type", value: "Dehiscent spiny capsule" },
      { label: "Average weight", value: "1.5–4 kg per fruit" },
      { label: "Pollinators", value: "Cave nectar bats & giant honeybees" },
      { label: "Aroma compounds", value: "50+ volatile sulfur & fruity esters" },
      { label: "Native habitat", value: "Borneo, Sumatra & Malay Peninsula" },
    ],
    hotspots: [
      {
        id: "thorns",
        label: "Pyramidal Thorn Armor",
        latin: "Spinae",
        detail: "Thick woody spikes shield the heavy fruit when it drops from 30-meter canopy branches onto the forest floor.",
        position: [0.68, 0.32, 0.48],
        color: "#788635",
      },
      {
        id: "aril",
        label: "Creamy Golden Aril",
        latin: "Arillus",
        detail: "Custard-like edible pulp rich in healthy fats, potassium, and energy that lures elephants, orangutans, and humans.",
        position: [-0.38, 0.08, 0.62],
        color: "#facc15",
      },
      {
        id: "locule",
        label: "Five-Chambered Husk",
        latin: "Loculus",
        detail: "Natural white seams split cleanly into five compartments once the durian reaches full ripeness.",
        position: [-0.1, -0.35, 0.55],
        color: "#efe5cf",
      },
      {
        id: "stalk",
        label: "Reinforced Canopy Stalk",
        latin: "Pedunculus",
        detail: "Strong fibrous stem that supports kilograms of hanging fruit before releasing naturally at night.",
        position: [0.0, 0.96, 0.0],
        color: "#6b4f2b",
      },
    ],
    traits: [
      "Pyramidal Thorn Armor",
      "Creamy Golden Aril",
      "Five-Chambered Husk",
      "Reinforced Canopy Stalk",
    ],
    deepNote:
      "Durian flowers open only at dusk and drop by morning, relying primarily on cave nectar bats (Eonycteris spelaea) to carry pollen between forest giants.",
    funFact:
      "Durian's famous scent is a mix of over 50 aroma molecules—some smell like roasted onion while others smell like honey, caramel, and ripe fruit!",
    sortOrder: 2,
  },
  {
    realmSlug: "fruits",
    slug: "mangosteen",
    name: "Mangosteen",
    scientificName: "Garcinia mangostana",
    subtitle: "Queen of tropical fruits",
    systemCategory: "Berry · Clusiaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "Crowned with four persistent green calyx leaves, the deep-purple mangosteen hides snow-white, melt-in-the-mouth segments with a delicate sweet-tangy flavor prized throughout Southeast Asia.",
    accentColor: "#7e22ce",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#581c67",
      secondaryColor: "#faf7f2",
      accentColor: "#3f7d3a",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/mangosteen.svg",
    },
    facts: [
      { label: "Nickname", value: "Queen of Tropical Fruits" },
      { label: "Inside segments", value: "4–8 snow-white juicy arils" },
      { label: "Rind pigments", value: "Xanthones & purple anthocyanins" },
      { label: "Origin", value: "Sunda Islands & Maluku, Indonesia" },
      { label: "Growth", value: "Slow-growing evergreen (7–10 yrs to fruit)" },
    ],
    hotspots: [
      {
        id: "rind",
        label: "Deep Purple Pericarp",
        latin: "Pericarpium",
        detail: "Thick leathery rind packed with antioxidant xanthones and purple tannins that protect the delicate interior.",
        position: [0.65, 0.12, 0.45],
        color: "#7e22ce",
      },
      {
        id: "segments",
        label: "Snow-White Segments",
        latin: "Arilli",
        detail: "Translucent fragrant wedges bursting with balanced citrus-peach sweetness.",
        position: [-0.35, -0.05, 0.62],
        color: "#f8fafc",
      },
      {
        id: "calyx",
        label: "Four-Lobe Calyx Crown",
        latin: "Calyx",
        detail: "Four sturdy green sepals sit like a royal hat atop the fruit and signal freshness when bright green.",
        position: [0.0, 0.78, 0.08],
        color: "#3f7d3a",
      },
      {
        id: "stigma-star",
        label: "Bottom Stigma Petals",
        latin: "Stigma",
        detail: "The flower-like star pattern at the base usually matches the exact number of white segments hidden inside!",
        position: [0.0, -0.78, 0.12],
        color: "#4c1d57",
      },
    ],
    traits: [
      "Deep Purple Pericarp",
      "Snow-White Segments",
      "Four-Lobe Calyx Crown",
      "Bottom Stigma Petals",
    ],
    deepNote:
      "Mangosteen trees reproduce primarily through apomixis (asexual seed formation), meaning almost every cultivated mangosteen tree shares nearly identical genetics.",
    funFact:
      "Flip a mangosteen upside down and count the little petals on its bottom star—that number tells you how many juicy white segments are waiting inside!",
    sortOrder: 3,
  },
  {
    realmSlug: "fruits",
    slug: "banana",
    name: "Banana",
    scientificName: "Musa acuminata",
    subtitle: "Curved solar-seeking botanical berry",
    systemCategory: "Berry · Musaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "Growing in tiered 'hands' on giant herbaceous plants rather than woody trees, bananas curve upward toward the sun as they ripen—packing quick natural energy, potassium, and soft creamy texture inside an easy-peel jacket.",
    accentColor: "#eab308",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#facc15",
      secondaryColor: "#fef9c3",
      accentColor: "#65a30d",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/banana.svg",
    },
    facts: [
      { label: "Botanical class", value: "True berry (seedless cultivar)" },
      { label: "Plant type", value: "Giant herb (pseudostem, not wood)" },
      { label: "Key mineral", value: "Potassium (~358 mg / 100 g)" },
      { label: "Growth habit", value: "Curves upward (negative geotropism)" },
      { label: "Origin", value: "Southeast Asia & New Guinea" },
    ],
    hotspots: [
      {
        id: "peel",
        label: "Protective Yellow Peel",
        latin: "Pericarpium",
        detail: "Flexible chlorophyll-rich jacket that turns sunny yellow as ethylene gas triggers ripening.",
        position: [0.35, 0.05, 0.52],
        color: "#eab308",
      },
      {
        id: "pulp",
        label: "Creamy Starchy Flesh",
        latin: "Endocarpium",
        detail: "Starch converts into sweet natural sugars as the fruit ripens, dotted with tiny vestigial ovule specks.",
        position: [-0.42, 0.55, 0.35],
        color: "#fef08a",
      },
      {
        id: "crown",
        label: "Cluster Crown Stem",
        latin: "Rachis",
        detail: "Fibrous cushion binding individual banana 'fingers' into a curved 'hand' on the bunch.",
        position: [0.05, 0.92, -0.15],
        color: "#65a30d",
      },
      {
        id: "tip",
        label: "Blossom End Tip",
        latin: "Apex",
        detail: "The dark remnant of the original banana flower—monkeys often pinch this end to peel bananas cleanly!",
        position: [0.58, -0.72, 0.22],
        color: "#78350f",
      },
    ],
    traits: [
      "Protective Yellow Peel",
      "Creamy Starchy Flesh",
      "Cluster Crown Stem",
      "Blossom End Tip",
    ],
    deepNote:
      "Bananas curve upward because of negative geotropism: after the heavy flower stalk hangs downward, the developing fruits bend skyward to chase sunlight.",
    funFact:
      "Botanically, a banana is a true berry—while a strawberry is not! And a banana 'tree' has no wood at all; its trunk is made of tightly wrapped leaf bases.",
    sortOrder: 4,
  },
  {
    realmSlug: "fruits",
    slug: "pineapple",
    name: "Pineapple",
    scientificName: "Ananas comosus",
    subtitle: "Fibonacci spiral multiple fruit",
    systemCategory: "Multiple Fruit · Bromeliaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "A pineapple is not a single berry—it is a fused cluster of 100 to 200 individual flowers whose hexagonal 'eyes' spiral around the golden core in mathematical Fibonacci numbers, topped by a leafy rosette crown.",
    accentColor: "#d97706",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#eab308",
      secondaryColor: "#b45309",
      accentColor: "#16a34a",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/pineapple.svg",
    },
    facts: [
      { label: "Fruit type", value: "Multiple fruit (100–200 fused flowers)" },
      { label: "Spiral pattern", value: "Fibonacci spirals (8, 13 & 21)" },
      { label: "Unique enzyme", value: "Bromelain (breaks down proteins)" },
      { label: "Origin", value: "South America (Paraná–Paraguay basin)" },
      { label: "Harvest time", value: "18–24 months per fruit" },
    ],
    hotspots: [
      {
        id: "crown",
        label: "Spiky Leafy Crown",
        latin: "Corona",
        detail: "A rosette of tough waxy leaves that can actually be planted in soil to sprout a brand-new pineapple plant!",
        position: [0.0, 1.05, 0.12],
        color: "#16a34a",
      },
      {
        id: "eyes",
        label: "Fibonacci Flower Eyes",
        latin: "Fruitlets",
        detail: "Each diamond-shaped scale is a separate fused berry arranged in interlocking spirals of 8 and 13.",
        position: [0.58, 0.1, 0.45],
        color: "#d97706",
      },
      {
        id: "core",
        label: "Fibrous Central Stem",
        latin: "Axis",
        detail: "The continuation of the plant's flowering stalk runs straight up the middle, feeding every fused fruitlet.",
        position: [0.0, -0.15, 0.52],
        color: "#fde047",
      },
      {
        id: "base",
        label: "Sturdy Peduncle Base",
        latin: "Pedunculus",
        detail: "Supports the heavy compound fruit high above the spiky bromeliad leaves.",
        position: [0.0, -0.82, 0.1],
        color: "#65a30d",
      },
    ],
    traits: [
      "Spiky Leafy Crown",
      "Fibonacci Flower Eyes",
      "Fibrous Central Stem",
      "Sturdy Peduncle Base",
    ],
    deepNote:
      "Pineapple flesh contains bromelain, a protein-digesting enzyme that causes the slight tingling sensation on your tongue and naturally tenderizes marinades.",
    funFact:
      "Count the diagonal rows of scales on any real pineapple: you will almost always count Fibonacci numbers—8 spirals one way and 13 the other!",
    sortOrder: 5,
  },
  {
    realmSlug: "fruits",
    slug: "dragon-fruit",
    name: "Dragon Fruit",
    scientificName: "Selenicereus undatus",
    subtitle: "Flame-scaled cactus berry",
    systemCategory: "Cactus Berry · Cactaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "Born from huge white night-blooming cactus flowers, dragon fruit (pitaya) dazzles with magenta-pink scales tipped in lime green and crisp refreshing flesh speckled with hundreds of crunchy black seeds.",
    accentColor: "#db2777",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#ec4899",
      secondaryColor: "#f8fafc",
      accentColor: "#65a30d",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/dragon-fruit.svg",
    },
    facts: [
      { label: "Plant family", value: "Climbing tropical cactus (Cactaceae)" },
      { label: "Flower habit", value: "Blooms for only one single night" },
      { label: "Flesh colors", value: "Snow-white, magenta-red, or yellow" },
      { label: "Nutrition", value: "High fiber, magnesium & antioxidants" },
      { label: "Origin", value: "Central America · widely grown in Asia" },
    ],
    hotspots: [
      {
        id: "scales",
        label: "Green-Tipped Flame Scales",
        latin: "Bracteae",
        detail: "Flared leafy bracts overlap like mythical dragon scales along the bright magenta rind.",
        position: [0.68, 0.35, 0.38],
        color: "#84cc16",
      },
      {
        id: "rind",
        label: "Vibrant Magenta Skin",
        latin: "Pericarpium",
        detail: "Colored by betalain pigments rather than anthocyanins, giving dragon fruit its neon fuchsia glow.",
        position: [-0.55, 0.25, 0.45],
        color: "#db2777",
      },
      {
        id: "pulp-seeds",
        label: "Seed-Speckled Flesh",
        latin: "Pulpa",
        detail: "Mild, hydrating flesh packed with hundreds of tiny edible black seeds rich in omega oils.",
        position: [0.0, -0.05, 0.72],
        color: "#f8fafc",
      },
      {
        id: "calyx-end",
        label: "Night-Blossom Apex",
        latin: "Apex",
        detail: "Where the giant fragrant 'Moonflower' bloomed for a single night to attract bats and hawk moths.",
        position: [0.0, 0.88, 0.05],
        color: "#be185d",
      },
    ],
    traits: [
      "Green-Tipped Flame Scales",
      "Vibrant Magenta Skin",
      "Seed-Speckled Flesh",
      "Night-Blossom Apex",
    ],
    deepNote:
      "Dragon fruit cacti use CAM photosynthesis—opening their pores only at cool night temperatures to conserve water in warm climates.",
    funFact:
      "Each dragon fruit flower opens at sunset and wilts by sunrise—earning the climbing plant the poetic nickname 'Queen of the Night'!",
    sortOrder: 6,
  },
  {
    realmSlug: "fruits",
    slug: "apple",
    name: "Apple",
    scientificName: "Malus domestica",
    subtitle: "Crisp five-star orchard pome",
    systemCategory: "Pome · Rosaceae",
    subGroup: "Orchard & Temperate",
    description:
      "One of the world's most beloved orchard fruits, the apple is a 'pome' whose crisp juicy flesh grows from the swollen flower base surrounding a five-chambered star-shaped seed core.",
    accentColor: "#dc2626",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#dc2626",
      secondaryColor: "#fef3c7",
      accentColor: "#22a06b",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/apple.svg",
    },
    facts: [
      { label: "Fruit type", value: "Accessory pome (Rose family)" },
      { label: "Air content", value: "~25% air (that is why apples float!)" },
      { label: "Cultivars", value: "Over 7,500 varieties worldwide" },
      { label: "Wild ancestor", value: "Malus sieversii (Central Asia)" },
      { label: "Key fiber", value: "Soluble pectin in skin & flesh" },
    ],
    hotspots: [
      {
        id: "skin",
        label: "Glossy Waxed Skin",
        latin: "Exocarpium",
        detail: "Naturally coated in protective plant wax and rich in quercetin antioxidants and red anthocyanins.",
        position: [0.68, 0.15, 0.42],
        color: "#dc2626",
      },
      {
        id: "flesh",
        label: "Crisp Airy Flesh",
        latin: "Hypanthium",
        detail: "Tiny air pockets between crisp juice-filled cells create the signature loud crunch when you bite in.",
        position: [-0.45, 0.0, 0.62],
        color: "#fef3c7",
      },
      {
        id: "core-seeds",
        label: "Five-Pointed Seed Core",
        latin: "Endocarpium",
        detail: "Five papery carpels arranged in a neat star hold dark brown pips—slice an apple sideways to reveal the star!",
        position: [-0.15, -0.05, 0.45],
        color: "#78350f",
      },
      {
        id: "stem-leaf",
        label: "Woody Stem & Leaf",
        latin: "Pedicellus",
        detail: "Anchors the fruit to the orchard branch while serrated green leaves supply sugars all summer long.",
        position: [0.12, 0.88, 0.08],
        color: "#22a06b",
      },
    ],
    traits: [
      "Glossy Waxed Skin",
      "Crisp Airy Flesh",
      "Five-Pointed Seed Core",
      "Woody Stem & Leaf",
    ],
    deepNote:
      "Apples are members of the rose family (Rosaceae), closely related to pears, peaches, cherries, and wild roses—all sharing five-petaled blossoms.",
    funFact:
      "Because roughly 25% of an apple's volume is tiny trapped air pockets, fresh apples float effortlessly in a bucket of water!",
    sortOrder: 7,
  },
  {
    realmSlug: "fruits",
    slug: "avocado",
    name: "Avocado",
    scientificName: "Persea americana",
    subtitle: "Creamy giant-seeded berry",
    systemCategory: "Single-Seed Berry · Lauraceae",
    subGroup: "Orchard & Temperate",
    description:
      "Unlike sweet sugary fruits, the pear-shaped avocado stores buttery monounsaturated oils inside rich pale-green flesh wrapped around an oversized glossy central seed.",
    accentColor: "#3f6212",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#365314",
      secondaryColor: "#bef264",
      accentColor: "#78350f",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/avocado.svg",
    },
    facts: [
      { label: "Botanical class", value: "Single-seeded berry (Laurel family)" },
      { label: "Healthy fats", value: "Rich in oleic acid (heart-healthy oil)" },
      { label: "Ripening trick", value: "Ripens only AFTER picked from tree" },
      { label: "Origin", value: "South-central Mexico (~7,000 yrs ago)" },
      { label: "Ancient dispersers", value: "Ice-Age giant ground sloths!" },
    ],
    hotspots: [
      {
        id: "peel",
        label: "Pebbled Dark Skin",
        latin: "Exocarpium",
        detail: "Leathery bumpy rind that shields the soft buttery interior from bruising during transport.",
        position: [0.62, 0.05, -0.35],
        color: "#365314",
      },
      {
        id: "flesh",
        label: "Buttery Green Flesh",
        latin: "Mesocarpium",
        detail: "Grades from deep emerald right under the skin to creamy pale yellow near the seed—loaded with vitamin E and fiber.",
        position: [-0.42, 0.22, 0.35],
        color: "#a3e635",
      },
      {
        id: "pit",
        label: "Giant Glossy Seed",
        latin: "Semen",
        detail: "Stores massive starch reserves so a seedling can shoot straight up through shady rainforest floors.",
        position: [0.0, -0.15, 0.45],
        color: "#92400e",
      },
      {
        id: "stem-neck",
        label: "Tapered Stem Neck",
        latin: "Pedicellus",
        detail: "Carries water and nutrients from the branch; mature avocados can hang safely on the tree for months without softening.",
        position: [0.0, 0.92, 0.0],
        color: "#65a30d",
      },
    ],
    traits: [
      "Pebbled Dark Skin",
      "Buttery Green Flesh",
      "Giant Glossy Seed",
      "Tapered Stem Neck",
    ],
    deepNote:
      "Avocados evolved their giant pit alongside Pleistocene megafauna like giant ground sloths and gomphotheres, which swallowed the fruit whole and dispersed the seeds.",
    funFact:
      "Avocados never ripen while still hanging on the tree—they wait until they are picked before turning soft and creamy!",
    sortOrder: 8,
  },
  {
    realmSlug: "fruits",
    slug: "orange",
    name: "Sweet Orange",
    scientificName: "Citrus × sinensis",
    subtitle: "Zesty segmented vitamin sphere",
    systemCategory: "Hesperidium · Rutaceae",
    subGroup: "Citrus",
    description:
      "A bright citrus hesperidium wrapped in an oil-dotted aromatic rind, neatly divided inside by thin white membranes into 10 to 12 juicy radial segments packed with vitamin C.",
    accentColor: "#ea580c",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#f97316",
      secondaryColor: "#fed7aa",
      accentColor: "#16a34a",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/orange.svg",
    },
    facts: [
      { label: "Botanical class", value: "Hesperidium (leathery-rind berry)" },
      { label: "Genetic origin", value: "Ancient hybrid of pomelo × mandarin" },
      { label: "Vitamin C", value: "~53 mg / 100 g (~70% daily need)" },
      { label: "Zest oil", value: "Limonene inside surface oil glands" },
      { label: "Segments", value: "Typically 10–12 radial carpels" },
    ],
    hotspots: [
      {
        id: "zest",
        label: "Oil-Gland Zest Peel",
        latin: "Flavedo",
        detail: "Thousands of tiny dimples hold fragrant limonene essential oil that sprays out when you bend the peel.",
        position: [0.68, 0.22, 0.42],
        color: "#f97316",
      },
      {
        id: "pith",
        label: "Spongy White Pith",
        latin: "Albedo",
        detail: "Cushiony inner layer rich in pectin and flavonoids that protects the juicy wedges from bumps.",
        position: [-0.52, 0.35, 0.45],
        color: "#fff7ed",
      },
      {
        id: "vesicles",
        label: "Juice-Filled Segments",
        latin: "Endocarpium",
        detail: "Each triangular wedge holds hundreds of tiny tear-shaped juice sacs bursting with citric acid and vitamin C.",
        position: [-0.22, -0.1, 0.72],
        color: "#fb923c",
      },
      {
        id: "calyx-leaf",
        label: "Star Calyx & Citrus Leaf",
        latin: "Calyx",
        detail: "Green button-like stem cap paired with a fragrant oil-gland leaf.",
        position: [0.15, 0.84, 0.05],
        color: "#16a34a",
      },
    ],
    traits: [
      "Oil-Gland Zest Peel",
      "Spongy White Pith",
      "Juice-Filled Segments",
      "Star Calyx & Citrus Leaf",
    ],
    deepNote:
      "Sweet oranges do not exist in the wild—DNA studies reveal they arose thousands of years ago in southern China as a natural cross between pomelo and mandarin.",
    funFact:
      "The color 'orange' in English was actually named AFTER the fruit—before oranges reached Europe, people called the color 'yellow-red'!",
    sortOrder: 9,
  },
  {
    realmSlug: "fruits",
    slug: "watermelon",
    name: "Watermelon",
    scientificName: "Citrullus lanatus",
    subtitle: "Hydrating striped desert melon",
    systemCategory: "Pepo · Cucurbitaceae",
    subGroup: "Melons & Berries",
    description:
      "Composed of roughly 92% water, the striped watermelon is a giant botanical 'pepo' that originally evolved in sunny African savannas as a natural living canteen filled with lycopene-rich ruby flesh.",
    accentColor: "#16a34a",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#15803d",
      secondaryColor: "#ef4444",
      accentColor: "#86efac",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/watermelon.svg",
    },
    facts: [
      { label: "Water content", value: "~92% refreshing water" },
      { label: "Botanical class", value: "Pepo (gourd & cucumber family)" },
      { label: "Red pigment", value: "Lycopene (same antioxidant as tomatoes)" },
      { label: "Origin", value: "Northeast Africa (~5,000+ yrs ago)" },
      { label: "Edible parts", value: "Flesh, roasted seeds & pickled rind" },
    ],
    hotspots: [
      {
        id: "stripes",
        label: "Camouflage Striped Rind",
        latin: "Exocarpium",
        detail: "Thick waterproof green armor keeps moisture locked inside even under scorching summer sun.",
        position: [0.72, 0.25, -0.25],
        color: "#15803d",
      },
      {
        id: "flesh",
        label: "Lycopene Ruby Flesh",
        latin: "Mesocarpium",
        detail: "Crisp, watery cellular matrix colored bright crimson by lycopene and sweetened with natural fructose.",
        position: [-0.28, 0.08, 0.72],
        color: "#ef4444",
      },
      {
        id: "seeds",
        label: "Teardrop Black Seeds",
        latin: "Semina",
        detail: "Arranged in curved pockets inside the flesh; roasted watermelon seeds are a crunchy protein-rich snack.",
        position: [-0.08, -0.18, 0.78],
        color: "#1f2937",
      },
      {
        id: "white-rind",
        label: "Crisp White Inner Rind",
        latin: "Mesocarpium externum",
        detail: "Rich in citrulline amino acid and totally edible when stir-fried or pickled!",
        position: [-0.58, -0.32, 0.55],
        color: "#dcfce7",
      },
    ],
    traits: [
      "Camouflage Striped Rind",
      "Lycopene Ruby Flesh",
      "Teardrop Black Seeds",
      "Crisp White Inner Rind",
    ],
    deepNote:
      "Archaeologists found watermelon seeds in ancient Egyptian tombs—including King Tutankhamun's—showing humans treasured watermelons as portable water sources 4,000 years ago.",
    funFact:
      "Farmers in Japan even grow cube-shaped watermelons inside transparent square boxes so they stack neatly in small refrigerators!",
    sortOrder: 10,
  },
  {
    realmSlug: "fruits",
    slug: "strawberry",
    name: "Strawberry",
    scientificName: "Fragaria × ananassa",
    subtitle: "Heart-shaped inside-out seed carrier",
    systemCategory: "Aggregate Accessory Fruit · Rosaceae",
    subGroup: "Melons & Berries",
    description:
      "Bright ruby and sweetly perfumed, the strawberry is a botanical marvel: every tiny golden 'seed' dotting its outside skin is actually its own miniature dry fruit called an achene!",
    accentColor: "#e11d48",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#e11d48",
      secondaryColor: "#fde047",
      accentColor: "#16a34a",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/strawberry.svg",
    },
    facts: [
      { label: "Botanical class", value: "Aggregate accessory fruit" },
      { label: "Outer achenes", value: "~200 tiny fruitlets per berry" },
      { label: "Vitamin C", value: "More per gram than an orange!" },
      { label: "Propagation", value: "Spreads via creeping runner stems" },
      { label: "Aroma", value: "350+ sweet volatile aroma molecules" },
    ],
    hotspots: [
      {
        id: "achenes",
        label: "External Golden Achenes",
        latin: "Achenia",
        detail: "Around 200 tiny dry fruitlets dot the surface—making the strawberry the only common fruit wearing its seeds outside.",
        position: [0.56, 0.05, 0.45],
        color: "#facc15",
      },
      {
        id: "receptacle",
        label: "Swollen Red Receptacle",
        latin: "Receptaculum",
        detail: "The juicy heart-shaped body is actually the swollen stem tip of the flower turning ruby red and sweet.",
        position: [-0.45, -0.22, 0.48],
        color: "#e11d48",
      },
      {
        id: "calyx",
        label: "Green Leafy Calyx",
        latin: "Calyx",
        detail: "A starburst of green sepals left over from the white strawberry blossom crowns the top.",
        position: [0.0, 0.78, 0.12],
        color: "#16a34a",
      },
      {
        id: "apex",
        label: "Sweet Ruby Tip",
        latin: "Apex",
        detail: "Sugars concentrate most strongly near the pointed tip, making the very first bite the sweetest!",
        position: [0.0, -0.78, 0.08],
        color: "#fb7185",
      },
    ],
    traits: [
      "External Golden Achenes",
      "Swollen Red Receptacle",
      "Green Leafy Calyx",
      "Sweet Ruby Tip",
    ],
    deepNote:
      "Modern garden strawberries (Fragaria × ananassa) were first bred in 18th-century France by crossing a Virginia strawberry with a large Chilean beach strawberry.",
    funFact:
      "A single medium strawberry carries about 200 tiny seeds on its outside—and packs even more vitamin C per 100 grams than a fresh orange!",
    sortOrder: 11,
  },
  {
    realmSlug: "fruits",
    slug: "coconut",
    name: "Coconut",
    scientificName: "Cocos nucifera",
    subtitle: "Ocean-voyaging tropical drupe",
    systemCategory: "Fibrous Drupe · Arecaceae",
    subGroup: "Tropical & Nusantara",
    description:
      "Built like a living lifeboat, the coconut wears a buoyant fibrous husk around a rock-hard shell filled with sweet electrolyte water and crisp white meat—allowing it to float across oceans and sprout on distant beaches.",
    accentColor: "#0d9488",
    archetype: "fruit",
    modelConfig: {
      primaryColor: "#7c4a24",
      secondaryColor: "#fafaf9",
      accentColor: "#15803d",
      pattern: "fruit-3d",
      imageUrl: "/worlds/fruits/coconut.svg",
    },
    facts: [
      { label: "Botanical class", value: "Fibrous drupe (not a true nut)" },
      { label: "Ocean range", value: "Floats up to 4,500 km & still sprouts" },
      { label: "Inside water", value: "Liquid endosperm rich in electrolytes" },
      { label: "Tree nickname", value: "Tree of Life (Pohon Kehidupan)" },
      { label: "Three eyes", value: "3 germination pores at shell base" },
    ],
    hotspots: [
      {
        id: "husk",
        label: "Buoyant Coir Husk",
        latin: "Mesocarpium",
        detail: "Thick air-trapping fibers act like a built-in life jacket so coconuts survive salty ocean voyages and 20-meter drops.",
        position: [0.68, 0.18, -0.28],
        color: "#92400e",
      },
      {
        id: "shell",
        label: "Hard Woody Endocarp",
        latin: "Endocarpium",
        detail: "Dense protective shell marked with three dark 'eyes'—one soft pore lets the new palm shoot poke out.",
        position: [0.32, -0.58, 0.32],
        color: "#573218",
      },
      {
        id: "meat",
        label: "Crisp White Copra Meat",
        latin: "Endospermium solidum",
        detail: "Rich solid endosperm lining the shell; pressed into coconut milk, cooking oil, and delicious tropical snacks.",
        position: [-0.42, 0.18, 0.56],
        color: "#fafaf9",
      },
      {
        id: "water",
        label: "Refreshing Coconut Water",
        latin: "Endospermium liquidum",
        detail: "Naturally sterile liquid inside young coconuts loaded with potassium and electrolytes to nourish the growing embryo.",
        position: [-0.1, -0.05, 0.45],
        color: "#38bdf8",
      },
    ],
    traits: [
      "Buoyant Coir Husk",
      "Hard Woody Endocarp",
      "Crisp White Copra Meat",
      "Refreshing Coconut Water",
    ],
    deepNote:
      "Every part of the coconut palm serves human life—trunks for timber, leaves for roofs and ketupat weaving, husk coir for ropes, shell for charcoal, and fruit for food and drink.",
    funFact:
      "A coconut can drift across the ocean for more than 100 days and 4,000 kilometers, wash ashore on a sandy island, and still sprout into a tall palm tree!",
    sortOrder: 12,
  },
];

export const FRUIT_NAMES_ID: Record<string, { name: string; subtitle: string }> = {
  mango: { name: "Mangga", subtitle: "Raja buah berbiji batu tropis" },
  durian: { name: "Durian", subtitle: "Harta karun berduri khas Asia Tenggara" },
  mangosteen: { name: "Manggis", subtitle: "Ratu buah tropis Nusantara" },
  banana: { name: "Pisang", subtitle: "Buah beri melengkung pengejar matahari" },
  pineapple: { name: "Nanas", subtitle: "Buah majemuk berpola spiral Fibonacci" },
  "dragon-fruit": { name: "Buah Naga", subtitle: "Buah kaktus bersisik merah menyala" },
  apple: { name: "Apel", subtitle: "Buah pome renyah berinti bintang lima" },
  avocado: { name: "Alpukat", subtitle: "Buah beri lembut berbiji besar" },
  orange: { name: "Jeruk Manis", subtitle: "Bola sitrus berjuring kaya vitamin C" },
  watermelon: { name: "Semangka", subtitle: "Melon bergaris penyimpan air alami" },
  strawberry: { name: "Stroberi", subtitle: "Buah berbentuk hati berbiji di luar" },
  coconut: { name: "Kelapa", subtitle: "Buah pelaut samudra dari pohon kehidupan" },
};

export const FRUITS_ID_CATALOGUE: Record<string, SpecimenIdCatalogueEntry> = {
  mango: {
    systemCategory: "Buah Batu · Anacardiaceae",
    description:
      "Buah tropis harum dengan daging kuning keemasan yang membungkus satu biji pipih berserat. Berasal dari Asia Selatan dan Tenggara, mangga telah dibudidayakan lebih dari 4.000 tahun dan tumbuh subur di seluruh Indonesia.",
    funFact:
      "Beberapa pohon mangga tua di India dan Indonesia berusia lebih dari 300 tahun dan masih terus menghasilkan keranjang buah manis setiap musim!",
    deepNote:
      "Secara botani, mangga berada dalam keluarga tumbuhan yang sama (Anacardiaceae) dengan jambu mete dan pistachio.",
    facts: [
      { label: "Jenis buah", value: "Drupa berdaging (satu biji batu)" },
      { label: "Vitamin utama", value: "Vitamin C & Vitamin A (beta-karoten)" },
      { label: "Asal", value: "Asia Selatan & Tenggara (~4.000 thn)" },
      { label: "Tinggi pohon", value: "Hingga 30–35 meter" },
      { label: "Varietas terkenal", value: "Harum Manis, Gedong Gincu, Alphonso" },
    ],
    hotspots: {
      skin: {
        label: "Kulit Eksokarp Merona",
        detail: "Kulit licin berlilin yang berubah dari hijau menjadi kuning emas dan merah merona saat terkena sinar matahari.",
      },
      flesh: {
        label: "Daging Emas Manis",
        detail: "Daging buah berair kaya beta-karoten, gula alami, serat, dan senyawa aroma tropis yang harum.",
      },
      stone: {
        label: "Biji Pipih Berserat",
        detail: "Cangkang berkayu keras yang melindungi satu biji besar di dalamnya—ciri khas buah batu (drupa).",
      },
      "stem-leaf": {
        label: "Tangkai & Daun Hijau",
        detail: "Tangkai kuat yang menopang buah di ujung ranting; daunnya berfotosintesis memasok rasa manis buah.",
      },
    },
  },
  durian: {
    systemCategory: "Buah Kapsul Berduri · Malvaceae",
    description:
      "Dijuluki 'Raja Buah' di Nusantara, durian dibalut zirah duri piramida tajam yang menjaga lima ruang berisi daging kuning lembut mirip kustar dengan aroma khas yang tak tertandingi.",
    funFact:
      "Aroma khas durian berasal dari lebih dari 50 molekul bau—ada yang beraroma seperti bawang panggang dan ada pula yang harum seperti madu dan karamel!",
    deepNote:
      "Bunga durian hanya mekar saat senja dan gugur menjelang pagi, mengandalkan kelelawar pemakan nektar untuk penyerbukan.",
    facts: [
      { label: "Jenis buah", value: "Kapsul berduri merekah" },
      { label: "Berat rata-rata", value: "1,5–4 kg per buah" },
      { label: "Penyerbuk utama", value: "Kelelawar nektar gua & lebah raksasa" },
      { label: "Senyawa aroma", value: "50+ senyawa sulfur & ester buah" },
      { label: "Habitat asli", value: "Kalimantan, Sumatra & Semenanjung Malaya" },
    ],
    hotspots: {
      thorns: {
        label: "Zirah Duri Piramida",
        detail: "Duri berkayu tebal melindungi buah berat saat jatuh dari cabang pohon setinggi 30 meter ke tanah hutan.",
      },
      aril: {
        label: "Daging Aril Kuning Lembut",
        detail: "Daging buah lembut seperti kustar yang kaya lemak sehat, kalium, dan energi tinggi.",
      },
      locule: {
        label: "Kulit Lima Ruang",
        detail: "Garis alami membelah kulit menjadi lima ruang rapi begitu buah durian matang sempurna.",
      },
      stalk: {
        label: "Tangkai Kanopi Kokoh",
        detail: "Tangkai berserat kuat menahan bobot beberapa kilogram sebelum buah gugur alami di malam hari.",
      },
    },
  },
  mangosteen: {
    systemCategory: "Buah Beri · Clusiaceae",
    description:
      "Bermahkota empat kelopak hijau abadi, manggis berkulit ungu pekat menyimpan juring-juring putih salju yang lembut dengan perpaduan rasa manis dan segar yang istimewa.",
    funFact:
      "Balikkan buah manggis dan hitung kelopak bintang kecil di bagian bawahnya—jumlahnya hampir selalu sama persis dengan jumlah juring putih di dalamnya!",
    deepNote:
      "Pohon manggis berkembang biak terutama lewat apomiksis (biji tanpa penyerbukan), sehingga hampir semua pohon manggis budidaya memiliki genetik yang nyaris identik.",
    facts: [
      { label: "Julukan", value: "Ratu Buah Tropis" },
      { label: "Isi juring", value: "4–8 juring putih salju berair" },
      { label: "Pigmen kulit", value: "Xanton & antosianin ungu" },
      { label: "Asal", value: "Kepulauan Sunda & Maluku, Indonesia" },
      { label: "Pertumbuhan", value: "Pohon hijau abadi (7–10 thn berbuah)" },
    ],
    hotspots: {
      rind: {
        label: "Kulit Ungu Tebal",
        detail: "Kulit tebal kaya antioksidan xanton dan tanin ungu yang melindungi daging buah lembut di dalam.",
      },
      segments: {
        label: "Juring Putih Salju",
        detail: "Potongan buah bening harum dengan rasa manis-asam menyegarkan.",
      },
      calyx: {
        label: "Mahkota Empat Kelopak",
        detail: "Empat kelopak hijau kokoh bertengger bak mahkota raja dan menandakan kesegaran buah.",
      },
      "stigma-star": {
        label: "Bintang Kepala Putik",
        detail: "Pola bunga di dasar buah ini menunjukkan jumlah juring putih yang tersembunyi di dalam manggis!",
      },
    },
  },
  banana: {
    systemCategory: "Buah Beri · Musaceae",
    description:
      "Tumbuh bertingkat dalam sisir pada tumbuhan herba raksasa (bukan pohon berkayu), pisang melengkung ke atas mengejar sinar matahari—menyimpan energi cepat dan kalium dalam kulit kuning yang mudah dikupas.",
    funFact:
      "Secara botani, pisang termasuk buah beri sejati—sedangkan stroberi bukan! Batang pisang juga tidak berkayu, melainkan tumpukan pelepah daun.",
    deepNote:
      "Pisang melengkung ke atas berkat geotropisme negatif: setelah tandan bunga menggantung ke bawah, buah muda membelok naik mencari cahaya matahari.",
    facts: [
      { label: "Kelas botani", value: "Buah beri sejati (kultivar tanpa biji)" },
      { label: "Jenis tumbuhan", value: "Herba raksasa (batang semu)" },
      { label: "Mineral utama", value: "Kalium (~358 mg / 100 g)" },
      { label: "Pola tumbuh", value: "Melengkung naik (geotropisme negatif)" },
      { label: "Asal", value: "Asia Tenggara & Papua" },
    ],
    hotspots: {
      peel: {
        label: "Kulit Kuning Pelindung",
        detail: "Jaket lentur berklorofil yang berubah menjadi kuning cerah saat gas etilen memicu pematangan.",
      },
      pulp: {
        label: "Daging Lembut Berenergi",
        detail: "Pati berubah menjadi gula alami saat matang, berbintik sisa bakal biji halus di bagian tengah.",
      },
      crown: {
        label: "Pangkal Sisir Pisang",
        detail: "Bantalan berserat yang menyatukan jari-jari pisang dalam satu sisir melengkung.",
      },
      tip: {
        label: "Ujung Bekas Bunga",
        detail: "Sisa bunga pisang berwarna gelap—monyet sering menjepit ujung ini agar pisang mudah dikupas!",
      },
    },
  },
  pineapple: {
    systemCategory: "Buah Majemuk · Bromeliaceae",
    description:
      "Nanas bukanlah satu buah tunggal, melainkan gabungan 100 hingga 200 bunga kecil yang menyatu membentuk mata heksagonal berpola spiral Fibonacci, dimahkotai daun roset berduri.",
    funFact:
      "Hitung barisan diagonal mata nanas asli: hampir selalu ditemukan angka Fibonacci—8 spiral ke satu arah dan 13 spiral ke arah berlawanan!",
    deepNote:
      "Daging nanas mengandung enzim bromelain pemecah protein yang menimbulkan rasa sedikit geli di lidah sekaligus ampuh mengempukkan daging.",
    facts: [
      { label: "Jenis buah", value: "Buah majemuk (100–200 bunga menyatu)" },
      { label: "Pola spiral", value: "Spiral Fibonacci (8, 13 & 21)" },
      { label: "Enzim unik", value: "Bromelain (pemecah protein)" },
      { label: "Asal", value: "Amerika Selatan (lembah Paraná)" },
      { label: "Masa panen", value: "18–24 bulan per buah" },
    ],
    hotspots: {
      crown: {
        label: "Mahkota Daun Berduri",
        detail: "Roset daun berlilin tangguh yang bahkan bisa ditanam kembali di tanah untuk menumbuhkan tanaman nanas baru!",
      },
      eyes: {
        label: "Mata Bunga Spiral Fibonacci",
        detail: "Setiap sisik berlian adalah satu buah kecil hasil penyatuan bunga yang tersusun dalam spiral 8 dan 13.",
      },
      core: {
        label: "Sumbu Tengah Berserat",
        detail: "Lanjutan batang bunga yang menembus pusat buah untuk mengalirkan nutrisi ke setiap bakal buah.",
      },
      base: {
        label: "Pangkal Tangkai Kokoh",
        detail: "Menopang buah majemuk yang berat di atas rumpun daun bromelia berduri.",
      },
    },
  },
  "dragon-fruit": {
    systemCategory: "Buah Beri Kaktus · Cactaceae",
    description:
      "Lahir dari bunga kaktus putih raksasa yang mekar hanya semalam, buah naga memukau lewat sisik merah magenta berujung hijau dan daging segar bertabur ratusan biji hitam renyah.",
    funFact:
      "Setiap bunga buah naga hanya mekar saat matahari terbenam lalu layu saat fajar—sehingga dijuluki 'Ratu Malam'!",
    deepNote:
      "Kaktus buah naga memakai fotosintesis CAM: membuka stomata hanya pada malam hari yang sejuk demi menghemat air.",
    facts: [
      { label: "Keluarga tanaman", value: "Kaktus merambat tropis (Cactaceae)" },
      { label: "Kebiasaan bunga", value: "Hanya mekar satu malam saja" },
      { label: "Warna daging", value: "Putih salju, merah magenta, atau kuning" },
      { label: "Nutrisi", value: "Tinggi serat, magnesium & antioksidan" },
      { label: "Asal", value: "Amerika Tengah · populer di Asia" },
    ],
    hotspots: {
      scales: {
        label: "Sisik Api Berujung Hijau",
        detail: "Daun pelindung melengkung bertumpuk seperti sisik naga pada kulit merah menyala.",
      },
      rind: {
        label: "Kulit Magenta Cerah",
        detail: "Diwarnai pigmen betalain yang memberi kilau merah muda neon khas buah naga.",
      },
      "pulp-seeds": {
        label: "Daging Bertabur Biji",
        detail: "Daging menyegarkan yang penuh ratusan biji hitam kecil dapat dimakan dan kaya minyak nabati sehat.",
      },
      "calyx-end": {
        label: "Ujung Bekas Bunga Malam",
        detail: "Tempat mekarnya bunga putih harum selama semalam untuk mengundang kelelawar dan ngengat elang.",
      },
    },
  },
  apple: {
    systemCategory: "Buah Pome · Rosaceae",
    description:
      "Salah satu buah kebun paling populer di dunia, apel adalah buah 'pome' dengan daging renyah yang tumbuh dari dasar bunga membesar, membungkus inti biji berbentuk bintang lima.",
    funFact:
      "Sekitar 25% volume apel adalah kantong udara mungil—itulah sebabnya apel segar selalu mengapung di dalam air!",
    deepNote:
      "Apel termasuk keluarga mawar (Rosaceae), berkerabat dekat dengan pir, persik, ceri, dan bunga mawar liar.",
    facts: [
      { label: "Jenis buah", value: "Pome (keluarga bunga mawar)" },
      { label: "Kandungan udara", value: "~25% udara (membuat apel mengapung!)" },
      { label: "Varietas", value: "Lebih dari 7.500 jenis di dunia" },
      { label: "Leluhur liar", value: "Malus sieversii (Asia Tengah)" },
      { label: "Serat utama", value: "Pektin larut pada kulit & daging" },
    ],
    hotspots: {
      skin: {
        label: "Kulit Mengilap Berlilin",
        detail: "Dilapisi lilin alami pelindung serta kaya antioksidan kuersetin dan antosianin merah.",
      },
      flesh: {
        label: "Daging Renyah Berongga Udara",
        detail: "Kantong udara mikro di antara sel berair menghasilkan bunyi renyah khas saat digigit.",
      },
      "core-seeds": {
        label: "Inti Biji Bintang Lima",
        detail: "Lima ruang karpel tersusun bagai bintang menyimpan biji cokelat—potong apel melintang untuk melihat bintangnya!",
      },
      "stem-leaf": {
        label: "Tangkai Kayu & Daun",
        detail: "Menggantung buah di dahan kebun sementara daun hijau memasok gula sepanjang musim.",
      },
    },
  },
  avocado: {
    systemCategory: "Buah Beri Biji Tunggal · Lauraceae",
    description:
      "Berbeda dari buah manis bergula, alpukat berbentuk pir menyimpan lemak nabati lembut mirip mentega di dalam daging hijau pucat yang membungkus satu biji besar mengilap.",
    funFact:
      "Buah alpukat tidak pernah matang saat masih bergantung di pohon—ia baru melunak dan matang setelah dipetik!",
    deepNote:
      "Alpukat berevolusi dengan biji raksasa bersama satwa purba Zaman Es seperti kungkang tanah raksasa yang menelan buah utuh dan menyebarkan bijinya.",
    facts: [
      { label: "Kelas botani", value: "Beri berbiji tunggal (keluarga salam)" },
      { label: "Lemak sehat", value: "Kaya asam oleat baik untuk jantung" },
      { label: "Uniknya matang", value: "Matang hanya SETELAH dipetik" },
      { label: "Asal", value: "Meksiko tengah-selatan (~7.000 thn lalu)" },
      { label: "Penyebar purba", value: "Kungkang tanah raksasa Zaman Es!" },
    ],
    hotspots: {
      peel: {
        label: "Kulit Gelap Berbintil",
        detail: "Kulit tebal lentur yang melindungi daging lembut seperti mentega dari memar.",
      },
      flesh: {
        label: "Daging Hijau Lembut",
        detail: "Bergradasi dari hijau zamrud di dekat kulit ke kuning krem di sekitar biji—kaya vitamin E dan serat.",
      },
      pit: {
        label: "Biji Raksasa Mengilap",
        detail: "Menyimpan cadangan pati besar agar tunas muda bisa tumbuh cepat menembus lantai hutan yang teduh.",
      },
      "stem-neck": {
        label: "Leher Tangkai Meruncing",
        detail: "Menyalurkan air dan nutrisi; alpukat tua bisa bertahan berbulan-bulan di pohon tanpa melunak.",
      },
    },
  },
  orange: {
    systemCategory: "Buah Hesperidium · Rutaceae",
    description:
      "Buah sitrus berwarna cerah dengan kulit berpori minyak harum, terbagi rapi oleh selaput tipis menjadi 10 hingga 12 juring berair yang kaya vitamin C.",
    funFact:
      "Nama warna 'oranye' (orange) justru diambil dari nama buah jeruk ini—sebelumnya orang Eropa menyebutnya 'kuning-merah'!",
    deepNote:
      "Jeruk manis tidak ditemukan di alam liar; penelitian DNA menunjukkan ia hasil persilangan kuno antara jeruk bali (pomelo) dan jeruk mandarin.",
    facts: [
      { label: "Kelas botani", value: "Hesperidium (beri berkulit lentur)" },
      { label: "Asal genetik", value: "Persilangan kuno pomelo × mandarin" },
      { label: "Vitamin C", value: "~53 mg / 100 g (~70% kebutuhan harian)" },
      { label: "Minyak kulit", value: "Limonena di kelenjar minyak kulit" },
      { label: "Jumlah juring", value: "Umumnya 10–12 juring melingkar" },
    ],
    hotspots: {
      zest: {
        label: "Kulit Berpori Minyak Harum",
        detail: "Ribuan bintik pori menyimpan minyak atsiri limonena harum yang menyemprot saat kulit ditekuk.",
      },
      pith: {
        label: "Lapisan Putih Spons",
        detail: "Lapisan dalam kaya pektin dan flavonoid yang meredam benturan bagi juring berair.",
      },
      vesicles: {
        label: "Juring Penuh Kantong Sari",
        detail: "Setiap potongan berisi ratusan bulir sari buah segar yang kaya asam sitrat dan vitamin C.",
      },
      "calyx-leaf": {
        label: "Kelopak Bintang & Daun Sitrus",
        detail: "Tutup pangkal hijau berbentuk bintang ditemani daun sitrus berkelenjar minyak wangi.",
      },
    },
  },
  watermelon: {
    systemCategory: "Buah Pepo · Cucurbitaceae",
    description:
      "Tersusun dari sekitar 92% air, semangka bergaris adalah buah 'pepo' raksasa yang berevolusi di sabana Afrika sebagai kantong air hidup berisi daging merah rubi kaya likopen.",
    funFact:
      "Petani di Jepang bahkan menanam semangka berbentuk kubus di dalam kotak transparan agar mudah ditata di kulkas kecil!",
    deepNote:
      "Arkeolog menemukan biji semangka di makam Mesir kuno—termasuk makam Firaun Tutankhamun—membuktikan manusia menyimpannya sebagai sumber air 4.000 tahun lalu.",
    facts: [
      { label: "Kandungan air", value: "~92% air menyegarkan" },
      { label: "Kelas botani", value: "Pepo (keluarga labu & mentimun)" },
      { label: "Pigmen merah", value: "Likopen (antioksidan seperti tomat)" },
      { label: "Asal", value: "Afrika Timur Laut (~5.000+ thn lalu)" },
      { label: "Bagian dapat dimakan", value: "Daging, kuaci biji & kulit acar" },
    ],
    hotspots: {
      stripes: {
        label: "Kulit Bergaris Hijau",
        detail: "Zirah hijau kedap air yang menjaga kelembapan tetap terkunci di bawah terik matahari.",
      },
      flesh: {
        label: "Daging Merah Kaya Likopen",
        detail: "Jaringan sel renyah berair berwarna merah terang dari likopen dan manis berkat fruktosa alami.",
      },
      seeds: {
        label: "Biji Hitam Tetes Air",
        detail: "Tersusun melingkar di dalam daging; biji semangka panggang menjadi camilan kuaci tinggi protein.",
      },
      "white-rind": {
        label: "Kulit Dalam Putih Renyah",
        detail: "Kaya asam amino sitrulina dan bisa diolah menjadi tumisan atau acar segar!",
      },
    },
  },
  strawberry: {
    systemCategory: "Buah Agregat Semu · Rosaceae",
    description:
      "Merah rubi dan harum manis, stroberi adalah keajaiban botani: setiap titik keemasan di permukaan kulitnya sejatinya adalah buah kering mungil tersendiri bernama akenium!",
    funFact:
      "Satu buah stroberi berukuran sedang memiliki sekitar 200 biji di bagian luarnya—dan mengandung vitamin C lebih tinggi per 100 gram daripada jeruk!",
    deepNote:
      "Stroberi kebun modern pertama kali disilangkan di Prancis abad ke-18 dari stroberi Virginia dan stroberi pantai Cile.",
    facts: [
      { label: "Kelas botani", value: "Buah agregat semu (keluarga mawar)" },
      { label: "Akenium luar", value: "~200 buah kering mungil per stroberi" },
      { label: "Vitamin C", value: "Lebih tinggi per gram daripada jeruk!" },
      { label: "Perbanyakan", value: "Menjalar lewat sulur (stolon)" },
      { label: "Aroma", value: "350+ molekul aroma manis alami" },
    ],
    hotspots: {
      achenes: {
        label: "Akenium Emas di Luar",
        detail: "Sekitar 200 buah kering mungil bertabur di luar kulit—menjadikan stroberi unik karena bijinya tampak di luar.",
      },
      receptacle: {
        label: "Dasar Bunga Merah Berair",
        detail: "Tubuh berbentuk hati ini sejatinya dasar bunga yang membesar, memerah, dan manis.",
      },
      calyx: {
        label: "Kelopak Daun Hijau",
        detail: "Bintang daun hijau sisa bunga putih stroberi yang memahkotai bagian atas buah.",
      },
      apex: {
        label: "Ujung Rubi Paling Manis",
        detail: "Kadar gula paling pekat di ujung lancipnya, membuat gigitan pertama terasa paling manis!",
      },
    },
  },
  coconut: {
    systemCategory: "Buah Batu Bersabut · Arecaceae",
    description:
      "Dirancang layaknya perahu penyelamat alami, kelapa memiliki sabut pengapung di luar tempurung keras yang berisi air elektrolit segar dan daging putih renyah—memungkinkannya mengarungi samudra dan tumbuh di pantai jauh.",
    funFact:
      "Buah kelapa bisa mengapung di laut lebih dari 100 hari sejauh 4.000 kilometer, terdampar di pulau berpasir, lalu tetap tumbuh menjadi pohon kelapa tinggi!",
    deepNote:
      "Seluruh bagian pohon kelapa bermanfaat bagi manusia—batang untuk kayu, daun untuk atap dan ketupat, sabut untuk tali, tempurung untuk arang, dan buah untuk pangan.",
    facts: [
      { label: "Kelas botani", value: "Drupa bersabut (bukan kacang sejati)" },
      { label: "Jarak apung", value: "Mengapung hingga 4.500 km di laut" },
      { label: "Air kelapa", value: "Endosperma cair kaya elektrolit" },
      { label: "Julukan pohon", value: "Pohon Kehidupan (Tree of Life)" },
      { label: "Tiga mata", value: "3 pori perkecambahan di tempurung" },
    ],
    hotspots: {
      husk: {
        label: "Sabut Pengapung",
        detail: "Serat tebal penyimpan udara berfungsi seperti pelampung saat mengarungi laut dan peredam jatuh dari pohon setinggi 20 meter.",
      },
      shell: {
        label: "Tempurung Kayu Keras",
        detail: "Cangkang padat bertanda tiga 'mata'—satu pori lunak menjadi jalan keluarnya tunas palem baru.",
      },
      meat: {
        label: "Daging Putih Renyah",
        detail: "Endosperma padat melapisi dinding tempurung; diolah menjadi santan, minyak kelapa, dan camilan.",
      },
      water: {
        label: "Air Kelapa Segar",
        detail: "Cairan steril alami di dalam kelapa muda yang kaya kalium dan elektrolit bagi pertumbuhan embrio.",
      },
    },
  },
};

export const FRUIT_LESSONS: Record<string, Row> = {
  mango: {
    e: [
      "Mangoes are juicy golden fruits with one big flat pit hiding right in the middle!",
      "Mangga adalah buah keemasan yang berair dengan satu biji pipih besar bersembunyi di tengahnya!",
    ],
    s: FRUITS_ID_CATALOGUE.mango.description,
    q: [
      "What kind of seed sits inside the center of a mango?",
      "Seperti apa biji yang ada di tengah buah mangga?",
    ],
    a: [
      ["One large flat fibrous pit", "Satu biji pipih besar berserat"],
      ["Hundreds of tiny black seeds", "Ratusan biji hitam kecil"],
      ["No seed at all", "Tidak punya biji sama sekali"],
    ],
    d: [
      "Why do mangoes turn from green to bright yellow or red when they are ready to eat?",
      "Mengapa kulit mangga berubah dari hijau menjadi kuning atau merah saat sudah matang?",
    ],
  },
  durian: {
    e: [
      "Durian wears spiky armor on the outside to guard its super soft, creamy golden pods inside!",
      "Durian memakai zirah berduri di luar untuk melindungi daging kuning lembut di dalamnya!",
    ],
    s: FRUITS_ID_CATALOGUE.durian.description,
    q: [
      "Which night-flying animal helps pollinate durian flowers?",
      "Hewan malam apa yang membantu menyerbuki bunga durian?",
    ],
    a: [
      ["Nectar bats", "Kelelawar pemakan nektar"],
      ["Penguins", "Penguin"],
      ["Dolphins", "Lumba-lumba"],
    ],
    d: [
      "How does durian's strong smell help its seeds spread through the rainforest?",
      "Bagaimana aroma kuat durian membantu penyebaran bijinya di hutan hujan?",
    ],
  },
  mangosteen: {
    e: [
      "Count the little star petals on the bottom of a mangosteen to guess how many white slices hide inside!",
      "Hitung kelopak bintang kecil di dasar manggis untuk menebak berapa juring putih di dalamnya!",
    ],
    s: FRUITS_ID_CATALOGUE.mangosteen.description,
    q: [
      "What clue on the outside of a mangosteen hints at the number of white segments inside?",
      "Petunjuk apa di luar manggis yang menandakan jumlah juring putih di dalamnya?",
    ],
    a: [
      ["The star petals on the bottom", "Kelopak bintang di bagian bawah"],
      ["The height of the tree", "Tinggi pohonnya"],
      ["The number of leaves on the branch", "Jumlah daun di dahannya"],
    ],
    d: [
      "Why do people call mangosteen the 'Queen of Fruits' alongside durian as the 'King'?",
      "Mengapa orang menjuluki manggis 'Ratu Buah' berdampingan dengan durian sebagai 'Rajanya'?",
    ],
  },
  banana: {
    e: [
      "Bananas grow in big bunches and curve upward as they reach toward the warm sunlight!",
      "Pisang tumbuh bertandan dan melengkung ke atas saat mengejar sinar matahari hangat!",
    ],
    s: FRUITS_ID_CATALOGUE.banana.description,
    q: [
      "Why do bananas grow in a curved shape?",
      "Mengapa buah pisang tumbuh melengkung?",
    ],
    a: [
      ["They bend upward toward sunlight", "Mereka membelok ke atas mengejar sinar matahari"],
      ["Wind blows them sideways", "Angin meniupnya ke samping"],
      ["Farmers bend them by hand", "Petani membengkokkannya dengan tangan"],
    ],
    d: [
      "Is a banana plant a true woody tree or a giant herb? How can you tell?",
      "Apakah tanaman pisang itu pohon berkayu sejati atau herba raksasa? Bagaimana membedakannya?",
    ],
  },
  pineapple: {
    e: [
      "A pineapple is actually over a hundred tiny flowers fused together into one spiky golden fruit!",
      "Satu nanas sebenarnya gabungan lebih dari seratus bunga kecil yang menyatu menjadi satu buah keemasan!",
    ],
    s: FRUITS_ID_CATALOGUE.pineapple.description,
    q: [
      "Which math pattern appears in the spirals of a pineapple's diamond scales?",
      "Pola matematika apa yang tampak pada spiral mata buah nanas?",
    ],
    a: [
      ["Fibonacci numbers (8 and 13)", "Bilangan Fibonacci (8 dan 13)"],
      ["Only straight square grids", "Hanya kotak persegi lurus"],
      ["Random scattered dots", "Titik acak tanpa pola"],
    ],
    d: [
      "What happens if you plant the green leafy crown of a pineapple in moist soil?",
      "Apa yang terjadi jika kamu menanam mahkota daun hijau nanas di tanah lembap?",
    ],
  },
  "dragon-fruit": {
    e: [
      "Dragon fruit grows on a climbing cactus whose giant white flowers bloom for just one magical night!",
      "Buah naga tumbuh di kaktus merambat yang bunga putih raksasanya hanya mekar satu malam!",
    ],
    s: FRUITS_ID_CATALOGUE["dragon-fruit"].description,
    q: [
      "What kind of plant grows dragon fruit?",
      "Tanaman jenis apa yang menghasilkan buah naga?",
    ],
    a: [
      ["A climbing tropical cactus", "Kaktus tropis yang merambat"],
      ["An underwater seaweed", "Rumput laut bawah air"],
      ["A tall pine tree", "Pohon pinus tinggi"],
    ],
    d: [
      "Why do desert and climbing cacti open their big flowers at night instead of noon?",
      "Mengapa bunga kaktus besar memilih mekar pada malam hari daripada siang terik?",
    ],
  },
  apple: {
    e: [
      "Apples are super crunchy and full of tiny air pockets—that is why they float in water!",
      "Apel sangat renyah dan penuh kantong udara mungil—itulah sebabnya apel bisa mengapung di air!",
    ],
    s: FRUITS_ID_CATALOGUE.apple.description,
    q: [
      "Why do fresh apples float when you drop them in water?",
      "Mengapa apel segar mengapung saat dimasukkan ke dalam air?",
    ],
    a: [
      ["About 25% of an apple is air", "Sekitar 25% isi apel adalah udara"],
      ["Their skin is made of foam", "Kulitnya terbuat dari busa"],
      ["Their seeds act like magnets", "Bijinya bekerja seperti magnet"],
    ],
    d: [
      "Try slicing an apple sideways across its middle—what hidden shape do the seeds form?",
      "Coba potong apel melintang di bagian tengah—bentuk rahasia apa yang dibentuk susunan bijinya?",
    ],
  },
  avocado: {
    e: [
      "Avocados are creamy green berries with a huge glossy pit—and they only soften after being picked!",
      "Alpukat adalah buah beri hijau lembut berbiji besar—dan baru melunak setelah dipetik!",
    ],
    s: FRUITS_ID_CATALOGUE.avocado.description,
    q: [
      "When does an avocado finish ripening and turn soft?",
      "Kapan buah alpukat menjadi matang dan lunak?",
    ],
    a: [
      ["After it is picked from the tree", "Setelah dipetik dari pohonnya"],
      ["While frozen in ice", "Saat dibekukan di es"],
      ["Before the flower blooms", "Sebelum bunganya mekar"],
    ],
    d: [
      "How is an avocado different from sweet fruits like apples or watermelons?",
      "Apa perbedaan alpukat dibandingkan buah manis seperti apel atau semangka?",
    ],
  },
  orange: {
    e: [
      "Oranges are neat little packages of juicy wedges bursting with vitamin C and zesty scent!",
      "Jeruk adalah paket rapi berisi juring berair yang kaya vitamin C dan aroma segar!",
    ],
    s: FRUITS_ID_CATALOGUE.orange.description,
    q: [
      "Which vitamin are sweet oranges most famous for supplying?",
      "Vitamin apa yang paling terkenal banyak terkandung dalam jeruk manis?",
    ],
    a: [
      ["Vitamin C", "Vitamin C"],
      ["Vitamin B12", "Vitamin B12"],
      ["Vitamin K only", "Hanya Vitamin K"],
    ],
    d: [
      "Why does an orange peel smell so fresh when you gently bend it?",
      "Mengapa kulit jeruk langsung tercium harum segar saat kamu menekuknya?",
    ],
  },
  watermelon: {
    e: [
      "Watermelons are nature's cool water bottles—more than nine-tenths of every slice is pure water!",
      "Semangka adalah botol air alami—lebih dari sembilan per sepuluh potongannya adalah air segar!",
    ],
    s: FRUITS_ID_CATALOGUE.watermelon.description,
    q: [
      "Roughly how much of a fresh watermelon is water?",
      "Kira-kira berapa persen kandungan air dalam semangka segar?",
    ],
    a: [
      ["About 92%", "Sekitar 92%"],
      ["About 15%", "Sekitar 15%"],
      ["About 40%", "Sekitar 40%"],
    ],
    d: [
      "Why did ancient travelers in hot deserts love carrying watermelons on long journeys?",
      "Mengapa pengelana kuno di gurun panas gemar membawa semangka dalam perjalanan jauh?",
    ],
  },
  strawberry: {
    e: [
      "Strawberries are sweet red hearts that wear about 200 tiny golden seeds right on the outside!",
      "Stroberi adalah buah merah berbentuk hati yang memakai sekitar 200 biji emas mungil di bagian luarnya!",
    ],
    s: FRUITS_ID_CATALOGUE.strawberry.description,
    q: [
      "Where are a strawberry's tiny seeds (achenes) located?",
      "Di mana letak biji-biji kecil (akenium) pada buah stroberi?",
    ],
    a: [
      ["On the outside of the skin", "Di permukaan luar kulitnya"],
      ["Inside a hard wooden pit", "Di dalam tempurung kayu keras"],
      ["Only inside the green leaves", "Hanya di dalam daun hijaunya"],
    ],
    d: [
      "How do strawberry plants spread new baby plants even without planting seeds?",
      "Bagaimana tanaman stroberi memperbanyak tunas baru meski tanpa menanam biji?",
    ],
  },
  coconut: {
    e: [
      "Coconuts wear thick fibrous life jackets so they can float across entire oceans and grow on new beaches!",
      "Kelapa memakai pelampung sabut tebal agar bisa mengarungi samudra dan tumbuh di pantai baru!",
    ],
    s: FRUITS_ID_CATALOGUE.coconut.description,
    q: [
      "Which part of a coconut helps it float across the sea for thousands of kilometers?",
      "Bagian kelapa mana yang membantunya mengapung melintasi laut ribuan kilometer?",
    ],
    a: [
      ["Its thick, air-trapping fibrous husk", "Sabut tebal yang menyimpan udara"],
      ["Its heavy iron core", "Inti besinya yang berat"],
      ["Little fins on its shell", "Sirip kecil di tempurungnya"],
    ],
    d: [
      "How many different uses of the coconut tree can you spot in everyday Indonesian life?",
      "Berapa banyak manfaat pohon kelapa yang bisa kamu temukan dalam kehidupan sehari-hari di Indonesia?",
    ],
  },
};
