export type NavSection = "home" | "browse" | "submit-mod" | "developer";
export interface SubView { type: "mod-detail" | "submit-review"; modId: string }

export type Category =
  | "Farming" | "Dungeons" | "Economy" | "Combat"
  | "Mining" | "Fishing" | "Rift" | "UI/HUD" | "Miscellaneous";

export const CATEGORIES: Category[] = [
  "Farming", "Dungeons", "Economy", "Combat",
  "Mining", "Fishing", "Rift", "UI/HUD", "Miscellaneous",
];

export const VERSIONS = ["v1.21.11", "v1.26.1", "v1.26.2"] as const;

export const CATEGORY_META: Record<Category, { color: string; bg: string; border: string; emoji: string }> = {
  Farming:       { color: "#4ade80", bg: "#0f2e0a", border: "#166534",  emoji: "🌾" },
  Dungeons:      { color: "#c084fc", bg: "#1e0a2e", border: "#6b21a8",  emoji: "⚔️" },
  Economy:       { color: "#fcd34d", bg: "#2e1a00", border: "#92400e",  emoji: "💰" },
  Combat:        { color: "#f87171", bg: "#2e0a0a", border: "#991b1b",  emoji: "🗡️" },
  Mining:        { color: "#60a5fa", bg: "#0a1e2e", border: "#1e3a5f",  emoji: "⛏️" },
  Fishing:       { color: "#34d399", bg: "#0a252e", border: "#065f46",  emoji: "🎣" },
  Rift:          { color: "#a855f7", bg: "#1a0a2e", border: "#6b21a8",  emoji: "🌌" },
  "UI/HUD":      { color: "#818cf8", bg: "#18163a", border: "#3730a3",  emoji: "📊" },
  Miscellaneous: { color: "#94a3b8", bg: "#1a1f29", border: "#334155",  emoji: "✨" },
};

export interface Review {
  id: string;
  author: string;
  date: string;
  rating: number;
  title: string;
  description: string;
  screenshots: string[];
  bugs?: string;
}

export interface Mod {
  id: string;
  name: string;
  author: string;
  version: string;
  category: Category;
  tags: string[];
  description: string;
  longDescription: string;
  baseRating: number;
  baseReviewCount: number;
  downloadCount: string;
  lastUpdated: string;
  compatibility: { version: string; supported: boolean }[];
  reviews: Review[];
  featured?: boolean;
  downloadUrl: string;
  screenshots?: string[];
}

export const computeRating = (mod: Mod): number => {
  const total = mod.baseReviewCount + mod.reviews.length;
  if (total === 0) return 0;
  const sum = mod.baseRating * mod.baseReviewCount + mod.reviews.reduce((s, r) => s + r.rating, 0);
  return Math.round((sum / total) * 10) / 10;
};

export const parseDownloads = (s: string): number => {
  if (s.endsWith("k")) return parseFloat(s) * 1000;
  if (s.endsWith("M")) return parseFloat(s) * 1_000_000;
  return parseFloat(s);
};

export const INITIAL_MODS: Mod[] = [
  {
    id: "1",
    name: "Farming Simulator Pro",
    author: "FarmKing99",
    version: "2.1.4",
    category: "Farming",
    tags: ["farming", "visitor solver", "fortune tracker", "crop rotation", "garden", "pest hunter", "sugarcanerobot", "qol"],
    description: "The ultimate farming companion. Auto-detects crop rotations, shows visitor solutions instantly, and tracks your real-time farming fortune.",
    longDescription: "Farming Simulator Pro is the most comprehensive farming QOL mod for Hypixel Skyblock, built from the ground up for the Garden update.\n\nKey features include instant visitor solution lookup (no more tabbing out), real-time farming fortune tracking with all bonus sources calculated, crop rotation optimizer based on your equipment tier, pest spawn alerts with navigation arrows, and a full garden level progress tracker.\n\nCompatible with all garden tiers and updates within 24 hours of any Hypixel patch. Trusted by over 140k farmers.",
    baseRating: 4.9,
    baseReviewCount: 215,
    downloadCount: "142.3k",
    lastUpdated: "Jun 12, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r1", author: "SkyBlock_Pro", date: "Jun 10, 2026", rating: 5, title: "Essential for any serious farmer", description: "The visitor solver alone saves me 20+ minutes every day. Fortune tracking is pixel-perfect accurate and the pest alerts have never led me astray. This mod has noticeably increased my farming coins/hr.", screenshots: [], bugs: "" },
      { id: "r2", author: "GardenGuru", date: "May 28, 2026", rating: 5, title: "Best farming mod, period", description: "I've tried every alternative and this one is by far the most feature-complete and reliable. The dev is super active and responds to bug reports within a day.", screenshots: [] },
      { id: "r3", author: "CropMaster99", date: "May 15, 2026", rating: 4, title: "Almost perfect", description: "Incredibly useful overall. Knocked one star off because the pest navigation arrows can be slightly off on Tier 7+ garden plots, but the developer said a fix is incoming.", screenshots: [] },
    ],
    featured: true,
    downloadUrl: "#",
  },
  {
    id: "2",
    name: "DungeonMap Ultra",
    author: "DungeonDiver",
    version: "3.0.1",
    category: "Dungeons",
    tags: ["dungeons", "minimap", "room scanner", "score tracker", "watcher", "f7", "m7", "path finder", "secrets", "catacombs", "qol"],
    description: "Full-featured dungeon minimap with room detection, live score tracking, watcher call alerts, secret count overlays, and optimal path routing for all floors.",
    longDescription: "DungeonMap Ultra is the definitive dungeon companion for Hypixel Skyblock. From Floor 1 all the way to Master Mode 7, this mod has you covered.\n\nFeatures include a fully accurate minimap with all room types color-coded, real-time score tracker (death count, crypts, rooms cleared), watcher call estimation, secret count overlay per room, spirit leap target highlighting, and optimal clear-path suggestions based on your party composition.\n\nRegularly maintained and updated for every dungeon rework. A must-have for any player above Floor 5.",
    baseRating: 4.9,
    baseReviewCount: 412,
    downloadCount: "289.1k",
    lastUpdated: "Jun 18, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r4", author: "Zergling_Pro", date: "Jun 15, 2026", rating: 5, title: "Can't do dungeons without this", description: "The secret count overlay has improved my clear speed dramatically. Room detection is instant and the score tracker has never been wrong. Absolute essential.", screenshots: [] },
      { id: "r5", author: "M7Runner", date: "Jun 5, 2026", rating: 5, title: "Perfect for Master Mode", description: "The watcher estimation has never been wrong for me across hundreds of M7 runs. Spirit leap highlighting is a game-changer for 5-man parties.", screenshots: [] },
    ],
    featured: true,
    downloadUrl: "#",
  },
  {
    id: "3",
    name: "AH Price Tracker",
    author: "BazaarBaron",
    version: "1.8.2",
    category: "Economy",
    tags: ["auction house", "bazaar", "price check", "flip finder", "profit tracker", "economy", "coins", "bin", "trading", "qol"],
    description: "Live auction house price lookups, bazaar flip opportunities sorted by profit margin, and a portfolio tracker for all your active listings.",
    longDescription: "AH Price Tracker connects directly to the Hypixel API to pull real-time auction house and bazaar data into your game without ever opening a browser.\n\nClick any item in your inventory to see its current lowest BIN price, recent sales history graph, and 7-day price trend. The flip finder surfaces profitable bazaar flips sorted by margin and trading volume. Track all your active AH listings and receive an in-game ping when items sell.\n\nAlso includes a crafting cost calculator and a profit-per-hour tracker for popular grinding methods.",
    baseRating: 4.6,
    baseReviewCount: 134,
    downloadCount: "98.7k",
    lastUpdated: "Jun 8, 2026",
    compatibility: [
      { version: "v1.21.11", supported: false },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r6", author: "FlipKing", date: "Jun 7, 2026", rating: 5, title: "Made billions following flip suggestions", description: "Bought a setup upgrade in a week just following the flip finder. The data is always accurate and the interface is super clean. Highly recommend.", screenshots: [] },
      { id: "r7", author: "TraderJoe", date: "May 30, 2026", rating: 4, title: "Very accurate, needs more filter options", description: "Price data is extremely accurate. The flip finder could use more advanced filters (item type, buy order vs instabuy) but for what it does it's excellent.", screenshots: [] },
    ],
    featured: false,
    downloadUrl: "#",
  },
  {
    id: "4",
    name: "Combat Stats HUD",
    author: "HitSplat",
    version: "1.4.0",
    category: "Combat",
    tags: ["combat", "damage", "ehp", "crit chance", "stats", "hud", "overlay", "dps", "strength", "defense", "qol"],
    description: "Real-time combat HUD showing effective HP, crit chance, crit damage, and a live DPS meter. Essential for optimizing your combat setup.",
    longDescription: "Combat Stats HUD puts all your critical combat numbers in a clean, fully configurable overlay so you can optimize on the fly without pausing your grind.\n\nDisplays: effective HP (EHP) with shield and absorption layers, current crit chance and crit damage values, live DPS calculated from your last 10 seconds of combat, kill counter with session totals, and a damage history graph. All overlay elements are independently draggable and resizable.\n\nGreat for testing armor and weapon swaps mid-session. Note: EHP display is temporarily broken on v0.21.0 — fix expected in next update.",
    baseRating: 4.5,
    baseReviewCount: 91,
    downloadCount: "67.2k",
    lastUpdated: "May 29, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: false },
    ],
    reviews: [
      { id: "r8", author: "SlayerMax", date: "May 25, 2026", rating: 5, title: "DPS meter is incredibly accurate", description: "This helped me figure out my sword enchant setup was completely wrong. The live DPS readout is super accurate and the kill counter keeps me motivated during long sessions.", screenshots: [] },
      { id: "r9", author: "PvPKing", date: "May 10, 2026", rating: 4, title: "Solid but has v0.21 issues", description: "Great mod overall. Be aware the EHP display is currently bugged on v0.21.0. The dev confirmed a patch is coming.", screenshots: [], bugs: "EHP display shows incorrect values on v0.21.0. All other overlays still work correctly." },
    ],
    featured: false,
    downloadUrl: "#",
  },
  {
    id: "5",
    name: "Mining Fortune Plus",
    author: "DrillBit",
    version: "2.3.0",
    category: "Mining",
    tags: ["mining", "fortune", "powder", "hotspot", "gemstone", "glacite", "tunnels", "dwarven", "commission", "qol"],
    description: "Mining fortune tracker, powder counter, hotspot navigator for gemstone and glacite tunnels, and a commission progress overlay.",
    longDescription: "Mining Fortune Plus is built for dedicated miners grinding in the Crystal Hollows, Glacite Tunnels, or Dwarven Mines.\n\nShows your current mining fortune with all active bonuses broken down by source, powder gains per hour with a projection to your next upgrade cost, real-time hotspot highlighting for gemstone and glacite clusters, commission progress with ETA to completion, and an integrated Glacite Tunnels map showing rare frost tunnel locations.\n\nHighly configurable — show only what you need, hide what you don't.",
    baseRating: 4.7,
    baseReviewCount: 118,
    downloadCount: "83.4k",
    lastUpdated: "Jun 1, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r10", author: "DiamondDigger", date: "May 28, 2026", rating: 5, title: "Powder tracker is incredible", description: "Knowing exactly when I'll hit my next upgrade milestone makes grinding so much more satisfying. The hotspot navigator works perfectly in Crystal Hollows.", screenshots: [] },
      { id: "r11", author: "GemHunter", date: "May 20, 2026", rating: 4, title: "Great mod with minor delay", description: "Hotspot navigator is very helpful. The fortune tracker can be a few seconds behind when swapping equipment rapidly, but it catches up quickly.", screenshots: [] },
    ],
    featured: false,
    downloadUrl: "#",
  },
  {
    id: "6",
    name: "Fishing Timer Pro",
    author: "AnglersCode",
    version: "1.2.1",
    category: "Fishing",
    tags: ["fishing", "timer", "trophy fish", "sea creature", "alert", "bobber", "lava fishing", "jawbus", "magma", "qol"],
    description: "Precision fishing timer with sea creature alerts, trophy fish collection tracker, and lava fishing support for the Magma Fields.",
    longDescription: "Fishing Timer Pro maximizes your catches per hour with pixel-precise bobber movement detection and configurable sea creature alerts.\n\nFeatures include: accurate bobber movement detection for perfect-timing pulls, rare sea creature sound and visual screen-edge alerts, trophy fish tracker with collection progress toward each tier, lava fishing mode for Magma Fields with unique loot tracking, and a session stats panel showing catches per hour, rare find rate, and estimated coins earned.\n\nGreat for Jawbus, Mycelium Chicken, and other rare sea creature hunting.",
    baseRating: 4.4,
    baseReviewCount: 60,
    downloadCount: "45.8k",
    lastUpdated: "May 18, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r12", author: "FishMaster", date: "May 14, 2026", rating: 4, title: "Best timer accuracy of any fishing mod", description: "The bobber detection is much more accurate than competing mods. Rare sea creature alerts have massively helped my Jawbus hunting efficiency. Would love a loot log feature.", screenshots: [] },
    ],
    featured: false,
    downloadUrl: "#",
  },
  {
    id: "7",
    name: "Skill Progress Overlay",
    author: "XPGrinder",
    version: "1.6.3",
    category: "UI/HUD",
    tags: ["skills", "xp", "progress", "level", "hud", "overlay", "jacob", "farming xp", "combat xp", "all skills", "qol"],
    description: "Clean overlay showing XP gained, level progress bars for all 9 skills, and projected time-to-next-level based on your current XP/hr rate.",
    longDescription: "Skill Progress Overlay is the cleanest and most configurable skill tracker available for Hypixel Skyblock.\n\nTrack all 9 skills simultaneously with compact progress bars, see XP gained this session and lifetime totals, get time-to-level predictions based on your last-hour average XP rate, toggle between display layouts (compact / detailed / minimal), and export a skill snapshot to share with friends.\n\nAlso integrates with the Jacob's Contest system to show your personal best and current medal-tier progress per crop.",
    baseRating: 4.6,
    baseReviewCount: 162,
    downloadCount: "110.2k",
    lastUpdated: "Jun 3, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r13", author: "MaxSkills", date: "Jun 1, 2026", rating: 5, title: "Super clean, very configurable", description: "I use the minimal layout during grind sessions so it barely takes up screen space. Time-to-level prediction is surprisingly accurate even for skills I'm grinding inconsistently.", screenshots: [] },
      { id: "r14", author: "LvL60Fan", date: "May 20, 2026", rating: 4, title: "Great, just one wish", description: "Everything works perfectly. Only wish: option to display XP bar as a raw number instead of a percentage. Otherwise a flawless mod.", screenshots: [] },
    ],
    featured: false,
    downloadUrl: "#",
  },
  {
    id: "8",
    name: "Slayer Counter Pro",
    author: "SlayerGG",
    version: "2.0.5",
    category: "Combat",
    tags: ["slayer", "rng meter", "boss", "zombie", "spider", "wolf", "enderman", "blaze", "vampire", "kill counter", "qol"],
    description: "Tracks all 5 slayer boss types, RNG meter progress, drop rates, and calculates approximate slayer session profits.",
    longDescription: "Slayer Counter Pro is the most complete slayer tracking solution for Hypixel Skyblock, covering every slayer type in one unified dashboard.\n\nFeatures: kill counters for all 5 slayer types (Zombie, Spider, Wolf, Enderman, Blaze, Vampire), real-time RNG meter visualization with percentage display, rare drop tracker with probability estimates, session profit/loss calculator, and animated screen alerts when the RNG meter fills.\n\nSupports all tiers from T1 through T5. One of the most downloaded mods on SkyMod Reviews.",
    baseRating: 4.7,
    baseReviewCount: 231,
    downloadCount: "156.9k",
    lastUpdated: "Jun 14, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r15", author: "VampireHunter", date: "Jun 12, 2026", rating: 5, title: "RNG meter is spot-on", description: "Vampire slayer RNG meter tracking is perfectly accurate. I've completely stopped losing track of my meter progress. The animated alert when it fills is a nice touch.", screenshots: [] },
      { id: "r16", author: "ZombieSlayer", date: "Jun 2, 2026", rating: 4, title: "Works great for all types", description: "Reliable across all slayer types. Drop rate display is great for knowing when a grind session is worth continuing. Profit calculator is very accurate.", screenshots: [] },
    ],
    featured: true,
    downloadUrl: "#",
  },
  {
    id: "9",
    name: "Rift Navigator",
    author: "RiftWalker",
    version: "1.1.0",
    category: "Miscellaneous",
    tags: ["rift", "dimension", "montezuma", "blood effusion", "volt", "navigate", "trophy", "soul pieces", "qol"],
    description: "Navigation helper for the Rift dimension — mob locators, Montezuma soul piece tracker, Blood Effusion progress, and a Volt event timer.",
    longDescription: "Rift Navigator makes the confusing Rift dimension much more manageable by adding navigation aids and progress tracking that Hypixel doesn't provide natively.\n\nIncludes: directional mob-locator arrows for hard-to-find Rift creatures, Montezuma's soul piece tracker showing which of the 15 pieces you've collected, Blood Effusion progress bar with completion ETA, Volt candy event timer, and an interactive Rift map overlay highlighting unexplored zones and key landmarks.\n\nPerfect for players working through the Rift storyline or grinding for unique Rift items like the Vampire Mask.",
    baseRating: 4.3,
    baseReviewCount: 38,
    downloadCount: "29.6k",
    lastUpdated: "May 10, 2026",
    compatibility: [
      { version: "v1.21.11", supported: false },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r17", author: "RiftExplorer", date: "May 8, 2026", rating: 4, title: "Montezuma tracker is a lifesaver", description: "I had been randomly wandering the Rift for weeks trying to find the last soul pieces. This mod found them in minutes. Map overlay could use more detail but it's still great.", screenshots: [] },
    ],
    featured: false,
    downloadUrl: "#",
  },
  {
    id: "10",
    name: "Item Stat Viewer",
    author: "StatGeek",
    version: "3.1.1",
    category: "UI/HUD",
    tags: ["item stats", "reforge", "comparison", "armor", "weapon", "tooltip", "enchants", "set bonus", "damage formula", "qol"],
    description: "Expanded item tooltips with full stat breakdowns, side-by-side reforge comparisons, enchant value calculations, and armor set bonus summaries.",
    longDescription: "Item Stat Viewer replaces Hypixel Skyblock's default item tooltips with a fully expanded, data-rich view that gives you total clarity on every item you own.\n\nSee your true total stats including all hidden modifiers and buffs, compare two reforges side-by-side to instantly find the optimal choice for your build, see the exact coin value of each enchantment at current bazaar prices, get armor set bonuses displayed on every individual piece, and view a complete damage formula breakdown showing exactly where each point of damage comes from.\n\nConfigurable detail levels let you choose how much info to display.",
    baseRating: 4.8,
    baseReviewCount: 307,
    downloadCount: "201.5k",
    lastUpdated: "Jun 16, 2026",
    compatibility: [
      { version: "v1.21.11", supported: true },
      { version: "v1.26.1", supported: true },
      { version: "v1.26.2", supported: true },
    ],
    reviews: [
      { id: "r18", author: "StatNerd", date: "Jun 14, 2026", rating: 5, title: "Saved me billions in reforge mistakes", description: "The side-by-side reforge comparison alone has saved me billions of coins. I no longer guess — I know exactly which reforge is better for every piece. Absolutely essential.", screenshots: [] },
      { id: "r19", author: "EnchantCalc", date: "Jun 8, 2026", rating: 5, title: "Most accurate enchant values anywhere", description: "The enchant value calculations pull live from bazaar and are always accurate. I use this to decide which enchants to sell and which to keep. No other mod comes close.", screenshots: [] },
    ],
    featured: false,
    downloadUrl: "#",
  },
];
