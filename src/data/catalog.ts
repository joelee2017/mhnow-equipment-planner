import type { Catalog, Equipment, Material } from '../domain/types';

/**
 * 此檔由 scripts/generate-catalog.mjs 產生，請勿手改成本數字；
 * 要更新資料請重跑腳本（來源與查證日期見腳本註解）。
 *
 * 逐級成本：模板 steps[k] = 到達第 k 個狀態（最低階 Lv1 起算）的成本，
 * 需求 = 目前位置之後到目標位置的 steps 加總，未製作從 steps[0]（含製作）起算。
 * 來源：https://guide.ludens.com.tw/mhnow/upgrade/ 內嵌 DATA JSON，2026-12-23 查證。
 * 焰狐龍素材清單與稀有度來自官方魔物頁面；焰狐龍、碎龍成本來源尚未收錄，標示資料未齊。
 * 稀有度查不到的素材以 null 表示（顯示「未知」），不編造。
 */

const LUDENS = 'https://guide.ludens.com.tw/mhnow/upgrade/（內嵌逐級資料，2026-12-23 查證）';

const materials: Material[] = [
  {
    "id": "barioth-claw",
    "name": "冰牙龍的爪",
    "rarity": null,
    "category": "冰牙龍",
    "sources": [
      "冰牙龍"
    ]
  },
  {
    "id": "barioth-shell",
    "name": "冰牙龍的甲殼",
    "rarity": null,
    "category": "冰牙龍",
    "sources": [
      "冰牙龍"
    ]
  },
  {
    "id": "barioth-tail",
    "name": "冰牙龍的尾巴",
    "rarity": null,
    "category": "冰牙龍",
    "sources": [
      "冰牙龍"
    ]
  },
  {
    "id": "barioth-spike",
    "name": "冰牙龍的棘",
    "rarity": null,
    "category": "冰牙龍",
    "sources": [
      "冰牙龍"
    ]
  },
  {
    "id": "barioth-primeclaw",
    "name": "冰牙龍的優質利爪",
    "rarity": null,
    "category": "冰牙龍",
    "sources": [
      "冰牙龍"
    ]
  },
  {
    "id": "amber-tusk",
    "name": "琥珀色的牙",
    "rarity": null,
    "category": "冰牙龍",
    "sources": [
      "冰牙龍"
    ]
  },
  {
    "id": "mat-1afc6639",
    "name": "古龍之血",
    "rarity": null,
    "category": "鋼龍",
    "sources": [
      "鋼龍"
    ]
  },
  {
    "id": "mat-05b0e915",
    "name": "鋼的龍鱗",
    "rarity": null,
    "category": "鋼龍",
    "sources": [
      "鋼龍"
    ]
  },
  {
    "id": "mat-28366ab4",
    "name": "鋼龍的甲殼",
    "rarity": null,
    "category": "鋼龍",
    "sources": [
      "鋼龍"
    ]
  },
  {
    "id": "mat-3fcef370",
    "name": "鋼龍的尾巴",
    "rarity": null,
    "category": "鋼龍",
    "sources": [
      "鋼龍"
    ]
  },
  {
    "id": "mat-76293960",
    "name": "鋼龍的角",
    "rarity": null,
    "category": "鋼龍",
    "sources": [
      "鋼龍"
    ]
  },
  {
    "id": "mat-f7a610dc",
    "name": "雪鬼獸的毛",
    "rarity": null,
    "category": "雪鬼獸",
    "sources": [
      "雪鬼獸"
    ]
  },
  {
    "id": "mat-04c40e53",
    "name": "雪鬼獸的皮",
    "rarity": null,
    "category": "雪鬼獸",
    "sources": [
      "雪鬼獸"
    ]
  },
  {
    "id": "mat-00122507",
    "name": "雪鬼獸的角",
    "rarity": null,
    "category": "雪鬼獸",
    "sources": [
      "雪鬼獸"
    ]
  },
  {
    "id": "mat-60dd079a",
    "name": "雪鬼獸的拳爪",
    "rarity": null,
    "category": "雪鬼獸",
    "sources": [
      "雪鬼獸"
    ]
  },
  {
    "id": "mat-2578e59c",
    "name": "雪鬼獸的優質毛",
    "rarity": null,
    "category": "雪鬼獸",
    "sources": [
      "雪鬼獸"
    ]
  },
  {
    "id": "mat-e58c4a7f",
    "name": "雪鬼獸的臂甲",
    "rarity": null,
    "category": "雪鬼獸",
    "sources": [
      "雪鬼獸"
    ]
  },
  {
    "id": "mat-d6ca0558",
    "name": "水妖鳥的甲殼",
    "rarity": null,
    "category": "水妖鳥",
    "sources": [
      "水妖鳥"
    ]
  },
  {
    "id": "mat-8d8ed4d6",
    "name": "水妖鳥的羽毛",
    "rarity": null,
    "category": "水妖鳥",
    "sources": [
      "水妖鳥"
    ]
  },
  {
    "id": "mat-569e7dec",
    "name": "水妖鳥的尾巴",
    "rarity": null,
    "category": "水妖鳥",
    "sources": [
      "水妖鳥"
    ]
  },
  {
    "id": "mat-de0a688a",
    "name": "水妖鳥的喉袋",
    "rarity": null,
    "category": "水妖鳥",
    "sources": [
      "水妖鳥"
    ]
  },
  {
    "id": "mat-76c04b7f",
    "name": "水妖鳥的優質鱗",
    "rarity": null,
    "category": "水妖鳥",
    "sources": [
      "水妖鳥"
    ]
  },
  {
    "id": "mat-4b0ab09b",
    "name": "水妖鳥的鱗",
    "rarity": null,
    "category": "水妖鳥",
    "sources": [
      "水妖鳥"
    ]
  },
  {
    "id": "mat-885cb534",
    "name": "蠻顎龍的牙",
    "rarity": null,
    "category": "蠻顎龍",
    "sources": [
      "蠻顎龍"
    ]
  },
  {
    "id": "mat-bfd5252f",
    "name": "蠻顎龍的尾巴",
    "rarity": null,
    "category": "蠻顎龍",
    "sources": [
      "蠻顎龍"
    ]
  },
  {
    "id": "mat-8735a7ca",
    "name": "蠻顎龍的逆鱗",
    "rarity": null,
    "category": "蠻顎龍",
    "sources": [
      "蠻顎龍"
    ]
  },
  {
    "id": "mat-fd7f33d6",
    "name": "蠻顎龍的鼻骨",
    "rarity": null,
    "category": "蠻顎龍",
    "sources": [
      "蠻顎龍"
    ]
  },
  {
    "id": "mat-3c77b226",
    "name": "蠻顎龍的優質鱗",
    "rarity": null,
    "category": "蠻顎龍",
    "sources": [
      "蠻顎龍"
    ]
  },
  {
    "id": "mat-7e2d6b76",
    "name": "蠻顎龍的鱗",
    "rarity": null,
    "category": "蠻顎龍",
    "sources": [
      "蠻顎龍"
    ]
  },
  {
    "id": "mat-33fc82d6",
    "name": "炎尾龍的引火液",
    "rarity": null,
    "category": "炎尾龍",
    "sources": [
      "炎尾龍"
    ]
  },
  {
    "id": "mat-5d4c1056",
    "name": "炎尾龍的皮",
    "rarity": null,
    "category": "炎尾龍",
    "sources": [
      "炎尾龍"
    ]
  },
  {
    "id": "mat-234a4a16",
    "name": "炎尾龍的尾巴",
    "rarity": null,
    "category": "炎尾龍",
    "sources": [
      "炎尾龍"
    ]
  },
  {
    "id": "mat-a8cd9659",
    "name": "炎尾龍的頭冠",
    "rarity": null,
    "category": "炎尾龍",
    "sources": [
      "炎尾龍"
    ]
  },
  {
    "id": "mat-1b65c41d",
    "name": "炎尾龍的優質鱗",
    "rarity": null,
    "category": "炎尾龍",
    "sources": [
      "炎尾龍"
    ]
  },
  {
    "id": "mat-35acd3f1",
    "name": "炎尾龍的鱗",
    "rarity": null,
    "category": "炎尾龍",
    "sources": [
      "炎尾龍"
    ]
  },
  {
    "id": "mat-e55298e3",
    "name": "蒼火龍的尾巴",
    "rarity": null,
    "category": "蒼火龍",
    "sources": [
      "蒼火龍"
    ]
  },
  {
    "id": "mat-7cecf18e",
    "name": "蒼火龍的逆鱗",
    "rarity": null,
    "category": "蒼火龍",
    "sources": [
      "蒼火龍"
    ]
  },
  {
    "id": "mat-96d42730",
    "name": "蒼火龍的骨髓",
    "rarity": null,
    "category": "蒼火龍",
    "sources": [
      "蒼火龍"
    ]
  },
  {
    "id": "mat-d58c892a",
    "name": "蒼火龍的優質鱗",
    "rarity": null,
    "category": "蒼火龍",
    "sources": [
      "蒼火龍"
    ]
  },
  {
    "id": "mat-f991d5ef",
    "name": "蒼火龍的翼爪",
    "rarity": null,
    "category": "蒼火龍",
    "sources": [
      "蒼火龍"
    ]
  },
  {
    "id": "mat-5b2162aa",
    "name": "蒼火龍的鱗",
    "rarity": null,
    "category": "蒼火龍",
    "sources": [
      "蒼火龍"
    ]
  },
  {
    "id": "mat-262a9888",
    "name": "上龍骨",
    "rarity": null,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "earth-crystal",
    "name": "大地結晶",
    "rarity": 3,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "mat-07708c3f",
    "name": "火炎草",
    "rarity": null,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "sharp-claw",
    "name": "尖爪",
    "rarity": 1,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "armor-refining-parts",
    "name": "防具精鍊素材",
    "rarity": 3,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "weapon-refining-parts",
    "name": "武器精鍊素材",
    "rarity": 3,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "mat-309a97f3",
    "name": "流水草",
    "rarity": null,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "dragonite-ore",
    "name": "輝龍石",
    "rarity": 3,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "machalite-ore",
    "name": "燕雀石",
    "rarity": 2,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "wyvern-gem-shard",
    "name": "龍玉碎片",
    "rarity": 6,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "mat-2af556dc",
    "name": "龍骨【大】",
    "rarity": null,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "mat-6e559da4",
    "name": "龍骨【小】",
    "rarity": null,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "mat-b69bb3f2",
    "name": "龍骨【中】",
    "rarity": null,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "wingdrake-hide",
    "name": "翼龍的皮",
    "rarity": 1,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "snow-herb",
    "name": "霜降草",
    "rarity": 1,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  },
  {
    "id": "iron-ore",
    "name": "鐵礦石",
    "rarity": 1,
    "category": "通用素材",
    "sources": [
      "採集／小型魔物"
    ]
  }
];

// 焰狐龍（官方頁面素材與稀有度，成本未齊）
const violetMaterials: Material[] = [
  { id: 'violet-mizutsune-scale', name: '焰狐龍的鱗', rarity: 1, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-fur', name: '焰狐龍的白毛', rarity: 1, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-tail', name: '焰狐龍的尾巴', rarity: 2, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-claw', name: '焰狐龍的爪', rarity: 3, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-primefur', name: '焰狐龍的優質白毛', rarity: 4, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-primeclaw', name: '焰狐龍的優質利爪', rarity: 5, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-plate', name: '焰狐龍的逆鱗', rarity: 6, category: '焰狐龍', sources: ['焰狐龍'] },
];

// 碎龍（素材名自 guide.ludens.com.tw 魔物素材一覽，2026-12-23 查證；稀有度未查證，成本未齊）
const brachydiosMaterials: Material[] = [
  '碎龍的黑曜甲', '碎龍的甲殼', '碎龍的高品質頭殼', '碎龍的拳部',
  '碎龍的骨髓', '碎龍的頭殼', '碎龍的尾巴',
].map((name, i) => ({
  id: `brachydios-mat-${i}`,
  name,
  rarity: null,
  category: '碎龍',
  sources: ['碎龍'],
}));

const equipment: Equipment[] = [
  {
    "id": "barioth-weapon-0",
    "name": "冰牙龍大劍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-1",
    "name": "冰牙龍單手劍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-2",
    "name": "冰牙龍雙劍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "雙劍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-3",
    "name": "冰牙龍太刀",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "太刀",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-4",
    "name": "冰牙龍大錘",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "大錘",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-5",
    "name": "冰牙龍狩獵笛",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "狩獵笛",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-6",
    "name": "冰牙龍長槍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "長槍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-7",
    "name": "冰牙龍銃槍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "銃槍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-8",
    "name": "冰牙龍斬擊斧",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "斬擊斧",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-9",
    "name": "冰牙龍充能斧",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "充能斧",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-10",
    "name": "冰牙龍操蟲棍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "操蟲棍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-11",
    "name": "冰牙龍弓",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "弓",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-12",
    "name": "冰牙龍重弩槍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "重弩槍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-weapon-13",
    "name": "冰牙龍輕弩槍",
    "family": "冰牙龍",
    "kind": "weapon",
    "slot": "輕弩槍",
    "templateId": "barioth-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-armor-0",
    "name": "冰牙龍頭盔",
    "family": "冰牙龍",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "barioth-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-armor-1",
    "name": "冰牙龍鎧甲",
    "family": "冰牙龍",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "barioth-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-armor-2",
    "name": "冰牙龍腕甲",
    "family": "冰牙龍",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "barioth-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-armor-3",
    "name": "冰牙龍腰甲",
    "family": "冰牙龍",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "barioth-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "barioth-armor-4",
    "name": "冰牙龍護腿",
    "family": "冰牙龍",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "barioth-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-0",
    "name": "鋼龍大劍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-1",
    "name": "鋼龍單手劍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-2",
    "name": "鋼龍雙劍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "雙劍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-3",
    "name": "鋼龍太刀",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "太刀",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-4",
    "name": "鋼龍大錘",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "大錘",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-5",
    "name": "鋼龍狩獵笛",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "狩獵笛",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-6",
    "name": "鋼龍長槍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "長槍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-7",
    "name": "鋼龍銃槍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "銃槍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-8",
    "name": "鋼龍斬擊斧",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "斬擊斧",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-9",
    "name": "鋼龍充能斧",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "充能斧",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-10",
    "name": "鋼龍操蟲棍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "操蟲棍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-11",
    "name": "鋼龍弓",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "弓",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-12",
    "name": "鋼龍重弩槍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "重弩槍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-weapon-13",
    "name": "鋼龍輕弩槍",
    "family": "鋼龍",
    "kind": "weapon",
    "slot": "輕弩槍",
    "templateId": "kushala-weapon",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-armor-0",
    "name": "鋼龍頭盔",
    "family": "鋼龍",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "kushala-armor",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-armor-1",
    "name": "鋼龍鎧甲",
    "family": "鋼龍",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "kushala-armor",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-armor-2",
    "name": "鋼龍腕甲",
    "family": "鋼龍",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "kushala-armor",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-armor-3",
    "name": "鋼龍腰甲",
    "family": "鋼龍",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "kushala-armor",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "kushala-armor-4",
    "name": "鋼龍護腿",
    "family": "鋼龍",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "kushala-armor",
    "minGrade": 6,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-0",
    "name": "雪鬼獸大劍",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-1",
    "name": "雪鬼獸單手劍",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-2",
    "name": "雪鬼獸大錘",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "大錘",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-3",
    "name": "雪鬼獸長槍",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "長槍",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-4",
    "name": "雪鬼獸充能斧",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "充能斧",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-5",
    "name": "雪鬼獸操蟲棍",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "操蟲棍",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-weapon-6",
    "name": "雪鬼獸輕弩槍",
    "family": "雪鬼獸",
    "kind": "weapon",
    "slot": "輕弩槍",
    "templateId": "goss-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-armor-0",
    "name": "雪鬼獸頭盔",
    "family": "雪鬼獸",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "goss-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-armor-1",
    "name": "雪鬼獸鎧甲",
    "family": "雪鬼獸",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "goss-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-armor-2",
    "name": "雪鬼獸腕甲",
    "family": "雪鬼獸",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "goss-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-armor-3",
    "name": "雪鬼獸腰甲",
    "family": "雪鬼獸",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "goss-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "goss-armor-4",
    "name": "雪鬼獸護腿",
    "family": "雪鬼獸",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "goss-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-0",
    "name": "水妖鳥大劍",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-1",
    "name": "水妖鳥單手劍",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-2",
    "name": "水妖鳥大錘",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "大錘",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-3",
    "name": "水妖鳥狩獵笛",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "狩獵笛",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-4",
    "name": "水妖鳥長槍",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "長槍",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-5",
    "name": "水妖鳥斬擊斧",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "斬擊斧",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-6",
    "name": "水妖鳥操蟲棍",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "操蟲棍",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-7",
    "name": "水妖鳥弓",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "弓",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-8",
    "name": "水妖鳥重弩槍",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "重弩槍",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-weapon-9",
    "name": "水妖鳥輕弩槍",
    "family": "水妖鳥",
    "kind": "weapon",
    "slot": "輕弩槍",
    "templateId": "coralpukei-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-armor-0",
    "name": "水妖鳥頭盔",
    "family": "水妖鳥",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "coralpukei-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-armor-1",
    "name": "水妖鳥鎧甲",
    "family": "水妖鳥",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "coralpukei-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-armor-2",
    "name": "水妖鳥腕甲",
    "family": "水妖鳥",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "coralpukei-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-armor-3",
    "name": "水妖鳥腰甲",
    "family": "水妖鳥",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "coralpukei-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "coralpukei-armor-4",
    "name": "水妖鳥護腿",
    "family": "水妖鳥",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "coralpukei-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-0",
    "name": "蠻顎龍大劍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-1",
    "name": "蠻顎龍單手劍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-2",
    "name": "蠻顎龍雙劍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "雙劍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-3",
    "name": "蠻顎龍太刀",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "太刀",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-4",
    "name": "蠻顎龍大錘",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "大錘",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-5",
    "name": "蠻顎龍狩獵笛",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "狩獵笛",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-6",
    "name": "蠻顎龍銃槍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "銃槍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-7",
    "name": "蠻顎龍斬擊斧",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "斬擊斧",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-8",
    "name": "蠻顎龍操蟲棍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "操蟲棍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-9",
    "name": "蠻顎龍弓",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "弓",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-10",
    "name": "蠻顎龍重弩槍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "重弩槍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-weapon-11",
    "name": "蠻顎龍輕弩槍",
    "family": "蠻顎龍",
    "kind": "weapon",
    "slot": "輕弩槍",
    "templateId": "anjanath-weapon",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-armor-0",
    "name": "蠻顎龍頭盔",
    "family": "蠻顎龍",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "anjanath-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-armor-1",
    "name": "蠻顎龍鎧甲",
    "family": "蠻顎龍",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "anjanath-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-armor-2",
    "name": "蠻顎龍腕甲",
    "family": "蠻顎龍",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "anjanath-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-armor-3",
    "name": "蠻顎龍腰甲",
    "family": "蠻顎龍",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "anjanath-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "anjanath-armor-4",
    "name": "蠻顎龍護腿",
    "family": "蠻顎龍",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "anjanath-armor",
    "minGrade": 4,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-0",
    "name": "炎尾龍大劍",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-1",
    "name": "炎尾龍單手劍",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-2",
    "name": "炎尾龍雙劍",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "雙劍",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-3",
    "name": "炎尾龍太刀",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "太刀",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-4",
    "name": "炎尾龍長槍",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "長槍",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-5",
    "name": "炎尾龍銃槍",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "銃槍",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-weapon-6",
    "name": "炎尾龍弓",
    "family": "炎尾龍",
    "kind": "weapon",
    "slot": "弓",
    "templateId": "quematrice-weapon",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-armor-0",
    "name": "炎尾龍頭盔",
    "family": "炎尾龍",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "quematrice-armor",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-armor-1",
    "name": "炎尾龍鎧甲",
    "family": "炎尾龍",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "quematrice-armor",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-armor-2",
    "name": "炎尾龍腕甲",
    "family": "炎尾龍",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "quematrice-armor",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-armor-3",
    "name": "炎尾龍腰甲",
    "family": "炎尾龍",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "quematrice-armor",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "quematrice-armor-4",
    "name": "炎尾龍護腿",
    "family": "炎尾龍",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "quematrice-armor",
    "minGrade": 2,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-0",
    "name": "蒼火龍大劍",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "大劍",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-1",
    "name": "蒼火龍單手劍",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "單手劍",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-2",
    "name": "蒼火龍太刀",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "太刀",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-3",
    "name": "蒼火龍長槍",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "長槍",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-4",
    "name": "蒼火龍銃槍",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "銃槍",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-5",
    "name": "蒼火龍斬擊斧",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "斬擊斧",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-6",
    "name": "蒼火龍充能斧",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "充能斧",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-7",
    "name": "蒼火龍操蟲棍",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "操蟲棍",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-8",
    "name": "蒼火龍弓",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "弓",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-weapon-9",
    "name": "蒼火龍輕弩槍",
    "family": "蒼火龍",
    "kind": "weapon",
    "slot": "輕弩槍",
    "templateId": "azurerathalos-weapon",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-armor-0",
    "name": "蒼火龍頭盔",
    "family": "蒼火龍",
    "kind": "armor",
    "slot": "頭盔",
    "templateId": "azurerathalos-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-armor-1",
    "name": "蒼火龍鎧甲",
    "family": "蒼火龍",
    "kind": "armor",
    "slot": "鎧甲",
    "templateId": "azurerathalos-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-armor-2",
    "name": "蒼火龍腕甲",
    "family": "蒼火龍",
    "kind": "armor",
    "slot": "腕甲",
    "templateId": "azurerathalos-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-armor-3",
    "name": "蒼火龍腰甲",
    "family": "蒼火龍",
    "kind": "armor",
    "slot": "腰甲",
    "templateId": "azurerathalos-armor",
    "minGrade": 5,
    "maxGrade": 10
  },
  {
    "id": "azurerathalos-armor-4",
    "name": "蒼火龍護腿",
    "family": "蒼火龍",
    "kind": "armor",
    "slot": "護腿",
    "templateId": "azurerathalos-armor",
    "minGrade": 5,
    "maxGrade": 10
  }
];

export const catalog: Catalog = {
  version: '2026.12.23-self-use-2',
  updatedAt: '2026-12-23',
  sourceNote:
    '逐級成本轉錄自 guide.ludens.com.tw 強化素材計算內嵌資料（2026-12-23 查證）；焰狐龍素材清單與稀有度來自官方魔物頁面，焰狐龍與碎龍成本數量尚未收錄。第三方資料無授權聲明，僅供自用。',
  materials: [
    ...materials.filter((m) => m.category !== '通用素材'),
    ...violetMaterials,
    ...brachydiosMaterials,
    ...materials.filter((m) => m.category === '通用素材'),
    { id: 'zenny', name: 'ZENNY', rarity: null, category: '通用素材', sources: ['狩獵／任務'] },
  ],
  templates: [
    {
      id: "barioth-weapon",
      family: "冰牙龍",
      kind: "weapon",
      minGrade: 4,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":400,"cost":[{"materialId":"barioth-claw","quantity":2},{"materialId":"barioth-spike","quantity":1},{"materialId":"barioth-primeclaw","quantity":1},{"materialId":"machalite-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":2},{"materialId":"barioth-tail","quantity":2},{"materialId":"snow-herb","quantity":1}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":2},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":500,"cost":[{"materialId":"barioth-claw","quantity":5},{"materialId":"barioth-spike","quantity":2},{"materialId":"barioth-primeclaw","quantity":2},{"materialId":"machalite-ore","quantity":3}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":5},{"materialId":"barioth-tail","quantity":3},{"materialId":"snow-herb","quantity":2}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":5},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":600,"cost":[{"materialId":"barioth-claw","quantity":9},{"materialId":"barioth-primeclaw","quantity":4},{"materialId":"amber-tusk","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":9},{"materialId":"barioth-tail","quantity":10},{"materialId":"barioth-spike","quantity":10},{"materialId":"snow-herb","quantity":4}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":9},{"materialId":"machalite-ore","quantity":4},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":4}]},{"zenny":700,"cost":[{"materialId":"barioth-claw","quantity":15},{"materialId":"barioth-primeclaw","quantity":8},{"materialId":"amber-tusk","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":15},{"materialId":"barioth-tail","quantity":20},{"materialId":"barioth-spike","quantity":12},{"materialId":"snow-herb","quantity":5}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":15},{"materialId":"machalite-ore","quantity":6},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":800,"cost":[{"materialId":"amber-tusk","quantity":5},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"barioth-tail","quantity":30},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"barioth-spike","quantity":20},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":8},{"materialId":"snow-herb","quantity":6}]},{"zenny":0,"cost":[{"materialId":"barioth-primeclaw","quantity":14},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":50},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":8}]},{"zenny":900,"cost":[{"materialId":"amber-tusk","quantity":10},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"barioth-tail","quantity":40},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"barioth-spike","quantity":30},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":8},{"materialId":"snow-herb","quantity":10}]},{"zenny":0,"cost":[{"materialId":"barioth-primeclaw","quantity":20},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":80},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":4},{"materialId":"earth-crystal","quantity":10}]},{"zenny":1000,"cost":[{"materialId":"amber-tusk","quantity":20},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"barioth-tail","quantity":50},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"barioth-spike","quantity":40},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"machalite-ore","quantity":10},{"materialId":"snow-herb","quantity":15}]},{"zenny":0,"cost":[{"materialId":"barioth-primeclaw","quantity":30},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"barioth-claw","quantity":120},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"dragonite-ore","quantity":6},{"materialId":"earth-crystal","quantity":15}]}],
    },
    {
      id: "barioth-armor",
      family: "冰牙龍",
      kind: "armor",
      minGrade: 4,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":900,"cost":[{"materialId":"barioth-shell","quantity":2},{"materialId":"barioth-spike","quantity":1},{"materialId":"barioth-primeclaw","quantity":2},{"materialId":"machalite-ore","quantity":4}]},{"zenny":300,"cost":[{"materialId":"barioth-shell","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"iron-ore","quantity":6}]},{"zenny":450,"cost":[{"materialId":"barioth-shell","quantity":4},{"materialId":"barioth-tail","quantity":4},{"materialId":"snow-herb","quantity":3}]},{"zenny":600,"cost":[{"materialId":"barioth-shell","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"iron-ore","quantity":6}]},{"zenny":750,"cost":[{"materialId":"barioth-shell","quantity":4},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":1500,"cost":[{"materialId":"barioth-shell","quantity":6},{"materialId":"barioth-spike","quantity":3},{"materialId":"barioth-primeclaw","quantity":3},{"materialId":"machalite-ore","quantity":6}]},{"zenny":500,"cost":[{"materialId":"barioth-shell","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":750,"cost":[{"materialId":"barioth-shell","quantity":6},{"materialId":"barioth-tail","quantity":5},{"materialId":"snow-herb","quantity":9}]},{"zenny":1000,"cost":[{"materialId":"barioth-shell","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":1250,"cost":[{"materialId":"barioth-shell","quantity":6},{"materialId":"dragonite-ore","quantity":3},{"materialId":"earth-crystal","quantity":9}]},{"zenny":3000,"cost":[{"materialId":"barioth-shell","quantity":13},{"materialId":"barioth-primeclaw","quantity":3},{"materialId":"amber-tusk","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"barioth-shell","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":1500,"cost":[{"materialId":"barioth-shell","quantity":13},{"materialId":"barioth-tail","quantity":10},{"materialId":"barioth-spike","quantity":8},{"materialId":"snow-herb","quantity":14}]},{"zenny":2000,"cost":[{"materialId":"barioth-shell","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":2500,"cost":[{"materialId":"barioth-shell","quantity":13},{"materialId":"machalite-ore","quantity":14},{"materialId":"dragonite-ore","quantity":5},{"materialId":"earth-crystal","quantity":14}]},{"zenny":6000,"cost":[{"materialId":"barioth-shell","quantity":17},{"materialId":"barioth-primeclaw","quantity":6},{"materialId":"amber-tusk","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"barioth-shell","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":3000,"cost":[{"materialId":"barioth-shell","quantity":17},{"materialId":"barioth-tail","quantity":15},{"materialId":"barioth-spike","quantity":10},{"materialId":"snow-herb","quantity":22}]},{"zenny":4000,"cost":[{"materialId":"barioth-shell","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":5000,"cost":[{"materialId":"barioth-shell","quantity":17},{"materialId":"machalite-ore","quantity":21},{"materialId":"dragonite-ore","quantity":8},{"materialId":"earth-crystal","quantity":22}]},{"zenny":12000,"cost":[{"materialId":"amber-tusk","quantity":3},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"barioth-tail","quantity":20},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":6000,"cost":[{"materialId":"barioth-spike","quantity":15},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":28},{"materialId":"snow-herb","quantity":29}]},{"zenny":8000,"cost":[{"materialId":"barioth-primeclaw","quantity":10},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":10000,"cost":[{"materialId":"barioth-shell","quantity":70},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":12},{"materialId":"earth-crystal","quantity":29}]},{"zenny":30000,"cost":[{"materialId":"amber-tusk","quantity":5},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"barioth-tail","quantity":25},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":15000,"cost":[{"materialId":"barioth-spike","quantity":20},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":34},{"materialId":"snow-herb","quantity":36}]},{"zenny":20000,"cost":[{"materialId":"barioth-primeclaw","quantity":15},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":25000,"cost":[{"materialId":"barioth-shell","quantity":140},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":15},{"materialId":"earth-crystal","quantity":36}]},{"zenny":75000,"cost":[{"materialId":"amber-tusk","quantity":10},{"materialId":"wyvern-gem-shard","quantity":5},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"barioth-tail","quantity":30},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":37500,"cost":[{"materialId":"barioth-spike","quantity":25},{"materialId":"wyvern-gem-shard","quantity":10},{"materialId":"machalite-ore","quantity":41},{"materialId":"snow-herb","quantity":44}]},{"zenny":50000,"cost":[{"materialId":"barioth-primeclaw","quantity":20},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":62500,"cost":[{"materialId":"barioth-shell","quantity":210},{"materialId":"wyvern-gem-shard","quantity":15},{"materialId":"dragonite-ore","quantity":22},{"materialId":"earth-crystal","quantity":44}]}],
    },
    {
      id: "kushala-weapon",
      family: "鋼龍",
      kind: "weapon",
      minGrade: 6,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":3000,"cost":[{"materialId":"mat-05b0e915","quantity":8},{"materialId":"mat-1afc6639","quantity":4},{"materialId":"mat-3fcef370","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-05b0e915","quantity":6}]},{"zenny":1500,"cost":[{"materialId":"mat-05b0e915","quantity":4},{"materialId":"mat-1afc6639","quantity":2}]},{"zenny":2000,"cost":[{"materialId":"mat-05b0e915","quantity":6},{"materialId":"mat-3fcef370","quantity":2}]},{"zenny":2500,"cost":[{"materialId":"mat-05b0e915","quantity":8},{"materialId":"mat-1afc6639","quantity":4}]},{"zenny":6000,"cost":[{"materialId":"mat-1afc6639","quantity":8},{"materialId":"mat-3fcef370","quantity":4},{"materialId":"weapon-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-05b0e915","quantity":12}]},{"zenny":3000,"cost":[{"materialId":"mat-05b0e915","quantity":10},{"materialId":"mat-1afc6639","quantity":4}]},{"zenny":4000,"cost":[{"materialId":"mat-05b0e915","quantity":8},{"materialId":"mat-3fcef370","quantity":4}]},{"zenny":5000,"cost":[{"materialId":"mat-05b0e915","quantity":12},{"materialId":"mat-1afc6639","quantity":6}]},{"zenny":12000,"cost":[{"materialId":"mat-1afc6639","quantity":16},{"materialId":"mat-3fcef370","quantity":8},{"materialId":"mat-76293960","quantity":6},{"materialId":"weapon-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-05b0e915","quantity":24}]},{"zenny":6000,"cost":[{"materialId":"mat-05b0e915","quantity":20},{"materialId":"mat-1afc6639","quantity":10},{"materialId":"mat-76293960","quantity":4}]},{"zenny":8000,"cost":[{"materialId":"mat-05b0e915","quantity":16},{"materialId":"mat-3fcef370","quantity":8}]},{"zenny":10000,"cost":[{"materialId":"mat-05b0e915","quantity":24},{"materialId":"mat-1afc6639","quantity":16},{"materialId":"mat-76293960","quantity":4}]},{"zenny":30000,"cost":[{"materialId":"mat-1afc6639","quantity":40},{"materialId":"mat-3fcef370","quantity":16},{"materialId":"mat-76293960","quantity":6},{"materialId":"weapon-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-05b0e915","quantity":50}]},{"zenny":15000,"cost":[{"materialId":"mat-05b0e915","quantity":40},{"materialId":"mat-1afc6639","quantity":50},{"materialId":"mat-76293960","quantity":4}]},{"zenny":20000,"cost":[{"materialId":"mat-05b0e915","quantity":40},{"materialId":"mat-3fcef370","quantity":16}]},{"zenny":25000,"cost":[{"materialId":"mat-05b0e915","quantity":50},{"materialId":"mat-1afc6639","quantity":40},{"materialId":"mat-76293960","quantity":4}]},{"zenny":75000,"cost":[{"materialId":"mat-1afc6639","quantity":80},{"materialId":"mat-3fcef370","quantity":30},{"materialId":"mat-76293960","quantity":6},{"materialId":"weapon-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-05b0e915","quantity":100}]},{"zenny":37500,"cost":[{"materialId":"mat-05b0e915","quantity":80},{"materialId":"mat-1afc6639","quantity":60},{"materialId":"mat-76293960","quantity":4}]},{"zenny":50000,"cost":[{"materialId":"mat-05b0e915","quantity":80},{"materialId":"mat-3fcef370","quantity":30}]},{"zenny":62500,"cost":[{"materialId":"mat-05b0e915","quantity":200},{"materialId":"mat-1afc6639","quantity":100},{"materialId":"mat-3fcef370","quantity":50},{"materialId":"mat-76293960","quantity":10}]}],
    },
    {
      id: "kushala-armor",
      family: "鋼龍",
      kind: "armor",
      minGrade: 6,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":3000,"cost":[{"materialId":"mat-28366ab4","quantity":4},{"materialId":"mat-1afc6639","quantity":2},{"materialId":"mat-3fcef370","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-28366ab4","quantity":3}]},{"zenny":1500,"cost":[{"materialId":"mat-28366ab4","quantity":2},{"materialId":"mat-1afc6639","quantity":1}]},{"zenny":2000,"cost":[{"materialId":"mat-28366ab4","quantity":3},{"materialId":"mat-3fcef370","quantity":1}]},{"zenny":2500,"cost":[{"materialId":"mat-28366ab4","quantity":4},{"materialId":"mat-1afc6639","quantity":2}]},{"zenny":6000,"cost":[{"materialId":"mat-1afc6639","quantity":4},{"materialId":"mat-3fcef370","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-28366ab4","quantity":6}]},{"zenny":3000,"cost":[{"materialId":"mat-28366ab4","quantity":5},{"materialId":"mat-1afc6639","quantity":2}]},{"zenny":4000,"cost":[{"materialId":"mat-28366ab4","quantity":4},{"materialId":"mat-3fcef370","quantity":2}]},{"zenny":5000,"cost":[{"materialId":"mat-28366ab4","quantity":6},{"materialId":"mat-1afc6639","quantity":3}]},{"zenny":12000,"cost":[{"materialId":"mat-1afc6639","quantity":8},{"materialId":"mat-3fcef370","quantity":4},{"materialId":"mat-76293960","quantity":3},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-28366ab4","quantity":12}]},{"zenny":6000,"cost":[{"materialId":"mat-28366ab4","quantity":10},{"materialId":"mat-1afc6639","quantity":5},{"materialId":"mat-76293960","quantity":2}]},{"zenny":8000,"cost":[{"materialId":"mat-28366ab4","quantity":8},{"materialId":"mat-3fcef370","quantity":4}]},{"zenny":10000,"cost":[{"materialId":"mat-28366ab4","quantity":12},{"materialId":"mat-1afc6639","quantity":8},{"materialId":"mat-76293960","quantity":2}]},{"zenny":30000,"cost":[{"materialId":"mat-1afc6639","quantity":20},{"materialId":"mat-3fcef370","quantity":8},{"materialId":"mat-76293960","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-28366ab4","quantity":25}]},{"zenny":15000,"cost":[{"materialId":"mat-28366ab4","quantity":20},{"materialId":"mat-1afc6639","quantity":25},{"materialId":"mat-76293960","quantity":2}]},{"zenny":20000,"cost":[{"materialId":"mat-28366ab4","quantity":20},{"materialId":"mat-3fcef370","quantity":8}]},{"zenny":25000,"cost":[{"materialId":"mat-28366ab4","quantity":25},{"materialId":"mat-1afc6639","quantity":20},{"materialId":"mat-76293960","quantity":2}]},{"zenny":75000,"cost":[{"materialId":"mat-1afc6639","quantity":40},{"materialId":"mat-3fcef370","quantity":15},{"materialId":"mat-76293960","quantity":3},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-28366ab4","quantity":50}]},{"zenny":37500,"cost":[{"materialId":"mat-28366ab4","quantity":40},{"materialId":"mat-1afc6639","quantity":30},{"materialId":"mat-76293960","quantity":2}]},{"zenny":50000,"cost":[{"materialId":"mat-28366ab4","quantity":40},{"materialId":"mat-3fcef370","quantity":15}]},{"zenny":62500,"cost":[{"materialId":"mat-28366ab4","quantity":100},{"materialId":"mat-1afc6639","quantity":50},{"materialId":"mat-3fcef370","quantity":25},{"materialId":"mat-76293960","quantity":5}]}],
    },
    {
      id: "goss-weapon",
      family: "雪鬼獸",
      kind: "weapon",
      minGrade: 4,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":400,"cost":[{"materialId":"mat-f7a610dc","quantity":2},{"materialId":"mat-00122507","quantity":1},{"materialId":"mat-e58c4a7f","quantity":1},{"materialId":"machalite-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":2},{"materialId":"mat-60dd079a","quantity":2},{"materialId":"snow-herb","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":2},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":500,"cost":[{"materialId":"mat-f7a610dc","quantity":5},{"materialId":"mat-00122507","quantity":2},{"materialId":"mat-e58c4a7f","quantity":2},{"materialId":"machalite-ore","quantity":3}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":5},{"materialId":"mat-60dd079a","quantity":3},{"materialId":"snow-herb","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":5},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":600,"cost":[{"materialId":"mat-f7a610dc","quantity":9},{"materialId":"mat-e58c4a7f","quantity":4},{"materialId":"mat-2578e59c","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":9},{"materialId":"mat-60dd079a","quantity":10},{"materialId":"mat-00122507","quantity":10},{"materialId":"snow-herb","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":9},{"materialId":"machalite-ore","quantity":4},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":4}]},{"zenny":700,"cost":[{"materialId":"mat-f7a610dc","quantity":15},{"materialId":"mat-e58c4a7f","quantity":8},{"materialId":"mat-2578e59c","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":15},{"materialId":"mat-60dd079a","quantity":20},{"materialId":"mat-00122507","quantity":12},{"materialId":"snow-herb","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":15},{"materialId":"machalite-ore","quantity":6},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":800,"cost":[{"materialId":"mat-2578e59c","quantity":5},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-60dd079a","quantity":30},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-00122507","quantity":20},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":8},{"materialId":"snow-herb","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-e58c4a7f","quantity":14},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":50},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":8}]},{"zenny":900,"cost":[{"materialId":"mat-2578e59c","quantity":10},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-60dd079a","quantity":40},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-00122507","quantity":30},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":8},{"materialId":"snow-herb","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-e58c4a7f","quantity":20},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":80},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":4},{"materialId":"earth-crystal","quantity":10}]},{"zenny":1000,"cost":[{"materialId":"mat-2578e59c","quantity":20},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-60dd079a","quantity":50},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-00122507","quantity":40},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"machalite-ore","quantity":10},{"materialId":"snow-herb","quantity":15}]},{"zenny":0,"cost":[{"materialId":"mat-e58c4a7f","quantity":30},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-f7a610dc","quantity":120},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"dragonite-ore","quantity":6},{"materialId":"earth-crystal","quantity":15}]}],
    },
    {
      id: "goss-armor",
      family: "雪鬼獸",
      kind: "armor",
      minGrade: 4,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":900,"cost":[{"materialId":"mat-04c40e53","quantity":2},{"materialId":"mat-00122507","quantity":1},{"materialId":"mat-e58c4a7f","quantity":2},{"materialId":"machalite-ore","quantity":4}]},{"zenny":300,"cost":[{"materialId":"mat-04c40e53","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"iron-ore","quantity":6}]},{"zenny":450,"cost":[{"materialId":"mat-04c40e53","quantity":4},{"materialId":"mat-60dd079a","quantity":4},{"materialId":"snow-herb","quantity":3}]},{"zenny":600,"cost":[{"materialId":"mat-04c40e53","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"iron-ore","quantity":6}]},{"zenny":750,"cost":[{"materialId":"mat-04c40e53","quantity":4},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":1500,"cost":[{"materialId":"mat-04c40e53","quantity":6},{"materialId":"mat-00122507","quantity":3},{"materialId":"mat-e58c4a7f","quantity":3},{"materialId":"machalite-ore","quantity":6}]},{"zenny":500,"cost":[{"materialId":"mat-04c40e53","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":750,"cost":[{"materialId":"mat-04c40e53","quantity":6},{"materialId":"mat-60dd079a","quantity":5},{"materialId":"snow-herb","quantity":9}]},{"zenny":1000,"cost":[{"materialId":"mat-04c40e53","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":1250,"cost":[{"materialId":"mat-04c40e53","quantity":6},{"materialId":"dragonite-ore","quantity":3},{"materialId":"earth-crystal","quantity":9}]},{"zenny":3000,"cost":[{"materialId":"mat-04c40e53","quantity":13},{"materialId":"mat-e58c4a7f","quantity":3},{"materialId":"mat-2578e59c","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-04c40e53","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":1500,"cost":[{"materialId":"mat-04c40e53","quantity":13},{"materialId":"mat-60dd079a","quantity":10},{"materialId":"mat-00122507","quantity":8},{"materialId":"snow-herb","quantity":14}]},{"zenny":2000,"cost":[{"materialId":"mat-04c40e53","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":2500,"cost":[{"materialId":"mat-04c40e53","quantity":13},{"materialId":"machalite-ore","quantity":14},{"materialId":"dragonite-ore","quantity":5},{"materialId":"earth-crystal","quantity":14}]},{"zenny":6000,"cost":[{"materialId":"mat-04c40e53","quantity":17},{"materialId":"mat-e58c4a7f","quantity":6},{"materialId":"mat-2578e59c","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-04c40e53","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":3000,"cost":[{"materialId":"mat-04c40e53","quantity":17},{"materialId":"mat-60dd079a","quantity":15},{"materialId":"mat-00122507","quantity":10},{"materialId":"snow-herb","quantity":22}]},{"zenny":4000,"cost":[{"materialId":"mat-04c40e53","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":5000,"cost":[{"materialId":"mat-04c40e53","quantity":17},{"materialId":"machalite-ore","quantity":21},{"materialId":"dragonite-ore","quantity":8},{"materialId":"earth-crystal","quantity":22}]},{"zenny":12000,"cost":[{"materialId":"mat-2578e59c","quantity":3},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-60dd079a","quantity":20},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":6000,"cost":[{"materialId":"mat-00122507","quantity":15},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":28},{"materialId":"snow-herb","quantity":29}]},{"zenny":8000,"cost":[{"materialId":"mat-e58c4a7f","quantity":10},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":10000,"cost":[{"materialId":"mat-04c40e53","quantity":70},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":12},{"materialId":"earth-crystal","quantity":29}]},{"zenny":30000,"cost":[{"materialId":"mat-2578e59c","quantity":5},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-60dd079a","quantity":25},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":15000,"cost":[{"materialId":"mat-00122507","quantity":20},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":34},{"materialId":"snow-herb","quantity":36}]},{"zenny":20000,"cost":[{"materialId":"mat-e58c4a7f","quantity":15},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":25000,"cost":[{"materialId":"mat-04c40e53","quantity":140},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":15},{"materialId":"earth-crystal","quantity":36}]},{"zenny":75000,"cost":[{"materialId":"mat-2578e59c","quantity":10},{"materialId":"wyvern-gem-shard","quantity":5},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-60dd079a","quantity":30},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":37500,"cost":[{"materialId":"mat-00122507","quantity":25},{"materialId":"wyvern-gem-shard","quantity":10},{"materialId":"machalite-ore","quantity":41},{"materialId":"snow-herb","quantity":44}]},{"zenny":50000,"cost":[{"materialId":"mat-e58c4a7f","quantity":20},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":62500,"cost":[{"materialId":"mat-04c40e53","quantity":210},{"materialId":"wyvern-gem-shard","quantity":15},{"materialId":"dragonite-ore","quantity":22},{"materialId":"earth-crystal","quantity":44}]}],
    },
    {
      id: "coralpukei-weapon",
      family: "水妖鳥",
      kind: "weapon",
      minGrade: 5,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":500,"cost":[{"materialId":"mat-4b0ab09b","quantity":5},{"materialId":"mat-de0a688a","quantity":2},{"materialId":"mat-8d8ed4d6","quantity":2},{"materialId":"machalite-ore","quantity":3}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":5},{"materialId":"mat-569e7dec","quantity":3},{"materialId":"mat-309a97f3","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":5},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":600,"cost":[{"materialId":"mat-4b0ab09b","quantity":9},{"materialId":"mat-8d8ed4d6","quantity":4},{"materialId":"mat-76c04b7f","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":9},{"materialId":"mat-569e7dec","quantity":10},{"materialId":"mat-de0a688a","quantity":10},{"materialId":"mat-309a97f3","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":9},{"materialId":"machalite-ore","quantity":4},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":4}]},{"zenny":700,"cost":[{"materialId":"mat-4b0ab09b","quantity":15},{"materialId":"mat-8d8ed4d6","quantity":8},{"materialId":"mat-76c04b7f","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":15},{"materialId":"mat-569e7dec","quantity":20},{"materialId":"mat-de0a688a","quantity":12},{"materialId":"mat-309a97f3","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":15},{"materialId":"machalite-ore","quantity":6},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":800,"cost":[{"materialId":"mat-76c04b7f","quantity":5},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-569e7dec","quantity":30},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-de0a688a","quantity":20},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":8},{"materialId":"mat-309a97f3","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-8d8ed4d6","quantity":14},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":50},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":8}]},{"zenny":900,"cost":[{"materialId":"mat-76c04b7f","quantity":10},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-569e7dec","quantity":40},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-de0a688a","quantity":30},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":8},{"materialId":"mat-309a97f3","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-8d8ed4d6","quantity":20},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":80},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":4},{"materialId":"earth-crystal","quantity":10}]},{"zenny":1000,"cost":[{"materialId":"mat-76c04b7f","quantity":20},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-569e7dec","quantity":50},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-de0a688a","quantity":40},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"machalite-ore","quantity":10},{"materialId":"mat-309a97f3","quantity":15}]},{"zenny":0,"cost":[{"materialId":"mat-8d8ed4d6","quantity":30},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-4b0ab09b","quantity":120},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"dragonite-ore","quantity":6},{"materialId":"earth-crystal","quantity":15}]}],
    },
    {
      id: "coralpukei-armor",
      family: "水妖鳥",
      kind: "armor",
      minGrade: 5,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":1500,"cost":[{"materialId":"mat-d6ca0558","quantity":3},{"materialId":"mat-de0a688a","quantity":2},{"materialId":"mat-8d8ed4d6","quantity":2},{"materialId":"machalite-ore","quantity":6}]},{"zenny":500,"cost":[{"materialId":"mat-d6ca0558","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":750,"cost":[{"materialId":"mat-d6ca0558","quantity":6},{"materialId":"mat-569e7dec","quantity":5},{"materialId":"mat-309a97f3","quantity":9}]},{"zenny":1000,"cost":[{"materialId":"mat-d6ca0558","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":1250,"cost":[{"materialId":"mat-d6ca0558","quantity":6},{"materialId":"dragonite-ore","quantity":3},{"materialId":"earth-crystal","quantity":9}]},{"zenny":3000,"cost":[{"materialId":"mat-d6ca0558","quantity":13},{"materialId":"mat-8d8ed4d6","quantity":3},{"materialId":"mat-76c04b7f","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-d6ca0558","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":1500,"cost":[{"materialId":"mat-d6ca0558","quantity":13},{"materialId":"mat-569e7dec","quantity":10},{"materialId":"mat-de0a688a","quantity":8},{"materialId":"mat-309a97f3","quantity":14}]},{"zenny":2000,"cost":[{"materialId":"mat-d6ca0558","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":2500,"cost":[{"materialId":"mat-d6ca0558","quantity":13},{"materialId":"machalite-ore","quantity":14},{"materialId":"dragonite-ore","quantity":5},{"materialId":"earth-crystal","quantity":14}]},{"zenny":6000,"cost":[{"materialId":"mat-d6ca0558","quantity":17},{"materialId":"mat-8d8ed4d6","quantity":6},{"materialId":"mat-76c04b7f","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-d6ca0558","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":3000,"cost":[{"materialId":"mat-d6ca0558","quantity":17},{"materialId":"mat-569e7dec","quantity":15},{"materialId":"mat-de0a688a","quantity":10},{"materialId":"mat-309a97f3","quantity":22}]},{"zenny":4000,"cost":[{"materialId":"mat-d6ca0558","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":5000,"cost":[{"materialId":"mat-d6ca0558","quantity":17},{"materialId":"machalite-ore","quantity":21},{"materialId":"dragonite-ore","quantity":8},{"materialId":"earth-crystal","quantity":22}]},{"zenny":12000,"cost":[{"materialId":"mat-76c04b7f","quantity":3},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-569e7dec","quantity":20},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":6000,"cost":[{"materialId":"mat-de0a688a","quantity":15},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":28},{"materialId":"mat-309a97f3","quantity":29}]},{"zenny":8000,"cost":[{"materialId":"mat-8d8ed4d6","quantity":10},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":10000,"cost":[{"materialId":"mat-d6ca0558","quantity":70},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":12},{"materialId":"earth-crystal","quantity":29}]},{"zenny":30000,"cost":[{"materialId":"mat-76c04b7f","quantity":5},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-569e7dec","quantity":25},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":15000,"cost":[{"materialId":"mat-de0a688a","quantity":20},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":34},{"materialId":"mat-309a97f3","quantity":36}]},{"zenny":20000,"cost":[{"materialId":"mat-8d8ed4d6","quantity":15},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":25000,"cost":[{"materialId":"mat-d6ca0558","quantity":140},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":15},{"materialId":"earth-crystal","quantity":36}]},{"zenny":75000,"cost":[{"materialId":"mat-76c04b7f","quantity":10},{"materialId":"wyvern-gem-shard","quantity":5},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-569e7dec","quantity":30},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":37500,"cost":[{"materialId":"mat-de0a688a","quantity":25},{"materialId":"wyvern-gem-shard","quantity":10},{"materialId":"machalite-ore","quantity":41},{"materialId":"mat-309a97f3","quantity":44}]},{"zenny":50000,"cost":[{"materialId":"mat-8d8ed4d6","quantity":20},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":62500,"cost":[{"materialId":"mat-d6ca0558","quantity":210},{"materialId":"wyvern-gem-shard","quantity":15},{"materialId":"dragonite-ore","quantity":22},{"materialId":"earth-crystal","quantity":44}]}],
    },
    {
      id: "anjanath-weapon",
      family: "蠻顎龍",
      kind: "weapon",
      minGrade: 4,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":400,"cost":[{"materialId":"mat-885cb534","quantity":2},{"materialId":"mat-fd7f33d6","quantity":1},{"materialId":"mat-3c77b226","quantity":1},{"materialId":"mat-b69bb3f2","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"mat-6e559da4","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":2},{"materialId":"mat-bfd5252f","quantity":2},{"materialId":"mat-07708c3f","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"mat-6e559da4","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":2},{"materialId":"mat-2af556dc","quantity":1},{"materialId":"mat-262a9888","quantity":1}]},{"zenny":500,"cost":[{"materialId":"mat-885cb534","quantity":5},{"materialId":"mat-fd7f33d6","quantity":2},{"materialId":"mat-3c77b226","quantity":2},{"materialId":"mat-b69bb3f2","quantity":3}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"mat-6e559da4","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":5},{"materialId":"mat-bfd5252f","quantity":3},{"materialId":"mat-07708c3f","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"mat-6e559da4","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":5},{"materialId":"mat-2af556dc","quantity":1},{"materialId":"mat-262a9888","quantity":1}]},{"zenny":600,"cost":[{"materialId":"mat-885cb534","quantity":9},{"materialId":"mat-3c77b226","quantity":4},{"materialId":"mat-8735a7ca","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"mat-6e559da4","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":9},{"materialId":"mat-bfd5252f","quantity":10},{"materialId":"mat-fd7f33d6","quantity":10},{"materialId":"mat-07708c3f","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"mat-6e559da4","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":9},{"materialId":"mat-b69bb3f2","quantity":4},{"materialId":"mat-2af556dc","quantity":1},{"materialId":"mat-262a9888","quantity":4}]},{"zenny":700,"cost":[{"materialId":"mat-885cb534","quantity":15},{"materialId":"mat-3c77b226","quantity":8},{"materialId":"mat-8735a7ca","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"mat-6e559da4","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":15},{"materialId":"mat-bfd5252f","quantity":20},{"materialId":"mat-fd7f33d6","quantity":12},{"materialId":"mat-07708c3f","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"mat-6e559da4","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":15},{"materialId":"mat-b69bb3f2","quantity":6},{"materialId":"mat-2af556dc","quantity":2},{"materialId":"mat-262a9888","quantity":6}]},{"zenny":800,"cost":[{"materialId":"mat-8735a7ca","quantity":5},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-bfd5252f","quantity":30},{"materialId":"sharp-claw","quantity":12},{"materialId":"mat-6e559da4","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-fd7f33d6","quantity":20},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"mat-b69bb3f2","quantity":8},{"materialId":"mat-07708c3f","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-3c77b226","quantity":14},{"materialId":"sharp-claw","quantity":12},{"materialId":"mat-6e559da4","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":50},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"mat-2af556dc","quantity":2},{"materialId":"mat-262a9888","quantity":8}]},{"zenny":900,"cost":[{"materialId":"mat-8735a7ca","quantity":10},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-bfd5252f","quantity":40},{"materialId":"sharp-claw","quantity":14},{"materialId":"mat-6e559da4","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-fd7f33d6","quantity":30},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"mat-b69bb3f2","quantity":8},{"materialId":"mat-07708c3f","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-3c77b226","quantity":20},{"materialId":"sharp-claw","quantity":14},{"materialId":"mat-6e559da4","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":80},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"mat-2af556dc","quantity":4},{"materialId":"mat-262a9888","quantity":10}]},{"zenny":1000,"cost":[{"materialId":"mat-8735a7ca","quantity":20},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-bfd5252f","quantity":50},{"materialId":"sharp-claw","quantity":20},{"materialId":"mat-6e559da4","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-fd7f33d6","quantity":40},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"mat-b69bb3f2","quantity":10},{"materialId":"mat-07708c3f","quantity":15}]},{"zenny":0,"cost":[{"materialId":"mat-3c77b226","quantity":30},{"materialId":"sharp-claw","quantity":20},{"materialId":"mat-6e559da4","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-885cb534","quantity":120},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"mat-2af556dc","quantity":6},{"materialId":"mat-262a9888","quantity":15}]}],
    },
    {
      id: "anjanath-armor",
      family: "蠻顎龍",
      kind: "armor",
      minGrade: 4,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":900,"cost":[{"materialId":"mat-7e2d6b76","quantity":2},{"materialId":"mat-fd7f33d6","quantity":1},{"materialId":"mat-3c77b226","quantity":2},{"materialId":"mat-b69bb3f2","quantity":4}]},{"zenny":300,"cost":[{"materialId":"mat-7e2d6b76","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"mat-6e559da4","quantity":6}]},{"zenny":450,"cost":[{"materialId":"mat-7e2d6b76","quantity":4},{"materialId":"mat-bfd5252f","quantity":4},{"materialId":"mat-07708c3f","quantity":3}]},{"zenny":600,"cost":[{"materialId":"mat-7e2d6b76","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"mat-6e559da4","quantity":6}]},{"zenny":750,"cost":[{"materialId":"mat-7e2d6b76","quantity":4},{"materialId":"mat-2af556dc","quantity":2},{"materialId":"mat-262a9888","quantity":6}]},{"zenny":1500,"cost":[{"materialId":"mat-7e2d6b76","quantity":6},{"materialId":"mat-fd7f33d6","quantity":3},{"materialId":"mat-3c77b226","quantity":3},{"materialId":"mat-b69bb3f2","quantity":6}]},{"zenny":500,"cost":[{"materialId":"mat-7e2d6b76","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"mat-6e559da4","quantity":11}]},{"zenny":750,"cost":[{"materialId":"mat-7e2d6b76","quantity":6},{"materialId":"mat-bfd5252f","quantity":5},{"materialId":"mat-07708c3f","quantity":9}]},{"zenny":1000,"cost":[{"materialId":"mat-7e2d6b76","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"mat-6e559da4","quantity":11}]},{"zenny":1250,"cost":[{"materialId":"mat-7e2d6b76","quantity":6},{"materialId":"mat-2af556dc","quantity":3},{"materialId":"mat-262a9888","quantity":9}]},{"zenny":3000,"cost":[{"materialId":"mat-7e2d6b76","quantity":13},{"materialId":"mat-3c77b226","quantity":3},{"materialId":"mat-8735a7ca","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-7e2d6b76","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"mat-6e559da4","quantity":22}]},{"zenny":1500,"cost":[{"materialId":"mat-7e2d6b76","quantity":13},{"materialId":"mat-bfd5252f","quantity":10},{"materialId":"mat-fd7f33d6","quantity":8},{"materialId":"mat-07708c3f","quantity":14}]},{"zenny":2000,"cost":[{"materialId":"mat-7e2d6b76","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"mat-6e559da4","quantity":22}]},{"zenny":2500,"cost":[{"materialId":"mat-7e2d6b76","quantity":13},{"materialId":"mat-b69bb3f2","quantity":14},{"materialId":"mat-2af556dc","quantity":5},{"materialId":"mat-262a9888","quantity":14}]},{"zenny":6000,"cost":[{"materialId":"mat-7e2d6b76","quantity":17},{"materialId":"mat-3c77b226","quantity":6},{"materialId":"mat-8735a7ca","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-7e2d6b76","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"mat-6e559da4","quantity":29}]},{"zenny":3000,"cost":[{"materialId":"mat-7e2d6b76","quantity":17},{"materialId":"mat-bfd5252f","quantity":15},{"materialId":"mat-fd7f33d6","quantity":10},{"materialId":"mat-07708c3f","quantity":22}]},{"zenny":4000,"cost":[{"materialId":"mat-7e2d6b76","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"mat-6e559da4","quantity":29}]},{"zenny":5000,"cost":[{"materialId":"mat-7e2d6b76","quantity":17},{"materialId":"mat-b69bb3f2","quantity":21},{"materialId":"mat-2af556dc","quantity":8},{"materialId":"mat-262a9888","quantity":22}]},{"zenny":12000,"cost":[{"materialId":"mat-8735a7ca","quantity":3},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-bfd5252f","quantity":20},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"mat-6e559da4","quantity":37}]},{"zenny":6000,"cost":[{"materialId":"mat-fd7f33d6","quantity":15},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"mat-b69bb3f2","quantity":28},{"materialId":"mat-07708c3f","quantity":29}]},{"zenny":8000,"cost":[{"materialId":"mat-3c77b226","quantity":10},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"mat-6e559da4","quantity":37}]},{"zenny":10000,"cost":[{"materialId":"mat-7e2d6b76","quantity":70},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"mat-2af556dc","quantity":12},{"materialId":"mat-262a9888","quantity":29}]},{"zenny":30000,"cost":[{"materialId":"mat-8735a7ca","quantity":5},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-bfd5252f","quantity":25},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"mat-6e559da4","quantity":43}]},{"zenny":15000,"cost":[{"materialId":"mat-fd7f33d6","quantity":20},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"mat-b69bb3f2","quantity":34},{"materialId":"mat-07708c3f","quantity":36}]},{"zenny":20000,"cost":[{"materialId":"mat-3c77b226","quantity":15},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"mat-6e559da4","quantity":43}]},{"zenny":25000,"cost":[{"materialId":"mat-7e2d6b76","quantity":140},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"mat-2af556dc","quantity":15},{"materialId":"mat-262a9888","quantity":36}]},{"zenny":75000,"cost":[{"materialId":"mat-8735a7ca","quantity":10},{"materialId":"wyvern-gem-shard","quantity":5},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-bfd5252f","quantity":30},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"mat-6e559da4","quantity":51}]},{"zenny":37500,"cost":[{"materialId":"mat-fd7f33d6","quantity":25},{"materialId":"wyvern-gem-shard","quantity":10},{"materialId":"mat-b69bb3f2","quantity":41},{"materialId":"mat-07708c3f","quantity":44}]},{"zenny":50000,"cost":[{"materialId":"mat-3c77b226","quantity":20},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"mat-6e559da4","quantity":51}]},{"zenny":62500,"cost":[{"materialId":"mat-7e2d6b76","quantity":210},{"materialId":"wyvern-gem-shard","quantity":15},{"materialId":"mat-2af556dc","quantity":22},{"materialId":"mat-262a9888","quantity":44}]}],
    },
    {
      id: "quematrice-weapon",
      family: "炎尾龍",
      kind: "weapon",
      minGrade: 2,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":200,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"mat-a8cd9659","quantity":1},{"materialId":"machalite-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"sharp-claw","quantity":1},{"materialId":"iron-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"mat-234a4a16","quantity":1},{"materialId":"mat-07708c3f","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"sharp-claw","quantity":1},{"materialId":"iron-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":300,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"mat-a8cd9659","quantity":1},{"materialId":"machalite-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"sharp-claw","quantity":1},{"materialId":"iron-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"mat-234a4a16","quantity":1},{"materialId":"mat-07708c3f","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"sharp-claw","quantity":1},{"materialId":"iron-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":400,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"mat-a8cd9659","quantity":1},{"materialId":"mat-1b65c41d","quantity":1},{"materialId":"machalite-ore","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"mat-234a4a16","quantity":2},{"materialId":"mat-07708c3f","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"sharp-claw","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":2},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":500,"cost":[{"materialId":"mat-35acd3f1","quantity":5},{"materialId":"mat-a8cd9659","quantity":2},{"materialId":"mat-1b65c41d","quantity":2},{"materialId":"machalite-ore","quantity":3}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":5},{"materialId":"mat-234a4a16","quantity":3},{"materialId":"mat-07708c3f","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":5},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":600,"cost":[{"materialId":"mat-35acd3f1","quantity":9},{"materialId":"mat-1b65c41d","quantity":4},{"materialId":"mat-33fc82d6","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":9},{"materialId":"mat-234a4a16","quantity":10},{"materialId":"mat-a8cd9659","quantity":10},{"materialId":"mat-07708c3f","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":9},{"materialId":"machalite-ore","quantity":4},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":4}]},{"zenny":700,"cost":[{"materialId":"mat-35acd3f1","quantity":15},{"materialId":"mat-1b65c41d","quantity":8},{"materialId":"mat-33fc82d6","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":15},{"materialId":"mat-234a4a16","quantity":20},{"materialId":"mat-a8cd9659","quantity":12},{"materialId":"mat-07708c3f","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":15},{"materialId":"machalite-ore","quantity":6},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":800,"cost":[{"materialId":"mat-33fc82d6","quantity":5},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-234a4a16","quantity":30},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-a8cd9659","quantity":20},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":8},{"materialId":"mat-07708c3f","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-1b65c41d","quantity":14},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":50},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":8}]},{"zenny":900,"cost":[{"materialId":"mat-33fc82d6","quantity":10},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-234a4a16","quantity":40},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-a8cd9659","quantity":30},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":8},{"materialId":"mat-07708c3f","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-1b65c41d","quantity":20},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":80},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":4},{"materialId":"earth-crystal","quantity":10}]},{"zenny":1000,"cost":[{"materialId":"mat-33fc82d6","quantity":20},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-234a4a16","quantity":50},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-a8cd9659","quantity":40},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"machalite-ore","quantity":10},{"materialId":"mat-07708c3f","quantity":15}]},{"zenny":0,"cost":[{"materialId":"mat-1b65c41d","quantity":30},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-35acd3f1","quantity":120},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"dragonite-ore","quantity":6},{"materialId":"earth-crystal","quantity":15}]}],
    },
    {
      id: "quematrice-armor",
      family: "炎尾龍",
      kind: "armor",
      minGrade: 2,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":300,"cost":[{"materialId":"mat-5d4c1056","quantity":2},{"materialId":"mat-a8cd9659","quantity":1},{"materialId":"machalite-ore","quantity":1}]},{"zenny":100,"cost":[{"materialId":"mat-5d4c1056","quantity":2},{"materialId":"wingdrake-hide","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":150,"cost":[{"materialId":"mat-5d4c1056","quantity":2},{"materialId":"mat-234a4a16","quantity":2},{"materialId":"mat-07708c3f","quantity":1}]},{"zenny":200,"cost":[{"materialId":"mat-5d4c1056","quantity":2},{"materialId":"wingdrake-hide","quantity":2},{"materialId":"iron-ore","quantity":2}]},{"zenny":250,"cost":[{"materialId":"mat-5d4c1056","quantity":2},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":600,"cost":[{"materialId":"mat-5d4c1056","quantity":3},{"materialId":"mat-a8cd9659","quantity":2},{"materialId":"machalite-ore","quantity":2}]},{"zenny":200,"cost":[{"materialId":"mat-5d4c1056","quantity":3},{"materialId":"wingdrake-hide","quantity":6},{"materialId":"iron-ore","quantity":3}]},{"zenny":300,"cost":[{"materialId":"mat-5d4c1056","quantity":3},{"materialId":"mat-234a4a16","quantity":3},{"materialId":"mat-07708c3f","quantity":2}]},{"zenny":400,"cost":[{"materialId":"mat-5d4c1056","quantity":3},{"materialId":"wingdrake-hide","quantity":6},{"materialId":"iron-ore","quantity":3}]},{"zenny":500,"cost":[{"materialId":"mat-5d4c1056","quantity":3},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":3}]},{"zenny":900,"cost":[{"materialId":"mat-5d4c1056","quantity":4},{"materialId":"mat-a8cd9659","quantity":2},{"materialId":"mat-1b65c41d","quantity":2},{"materialId":"machalite-ore","quantity":4}]},{"zenny":300,"cost":[{"materialId":"mat-5d4c1056","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"iron-ore","quantity":6}]},{"zenny":450,"cost":[{"materialId":"mat-5d4c1056","quantity":4},{"materialId":"mat-234a4a16","quantity":4},{"materialId":"mat-07708c3f","quantity":3}]},{"zenny":600,"cost":[{"materialId":"mat-5d4c1056","quantity":4},{"materialId":"wingdrake-hide","quantity":12},{"materialId":"iron-ore","quantity":6}]},{"zenny":750,"cost":[{"materialId":"mat-5d4c1056","quantity":4},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":1500,"cost":[{"materialId":"mat-5d4c1056","quantity":6},{"materialId":"mat-a8cd9659","quantity":3},{"materialId":"mat-1b65c41d","quantity":3},{"materialId":"machalite-ore","quantity":6}]},{"zenny":500,"cost":[{"materialId":"mat-5d4c1056","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":750,"cost":[{"materialId":"mat-5d4c1056","quantity":6},{"materialId":"mat-234a4a16","quantity":5},{"materialId":"mat-07708c3f","quantity":9}]},{"zenny":1000,"cost":[{"materialId":"mat-5d4c1056","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":1250,"cost":[{"materialId":"mat-5d4c1056","quantity":6},{"materialId":"dragonite-ore","quantity":3},{"materialId":"earth-crystal","quantity":9}]},{"zenny":3000,"cost":[{"materialId":"mat-5d4c1056","quantity":13},{"materialId":"mat-1b65c41d","quantity":3},{"materialId":"mat-33fc82d6","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-5d4c1056","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":1500,"cost":[{"materialId":"mat-5d4c1056","quantity":13},{"materialId":"mat-234a4a16","quantity":10},{"materialId":"mat-a8cd9659","quantity":8},{"materialId":"mat-07708c3f","quantity":14}]},{"zenny":2000,"cost":[{"materialId":"mat-5d4c1056","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":2500,"cost":[{"materialId":"mat-5d4c1056","quantity":13},{"materialId":"machalite-ore","quantity":14},{"materialId":"dragonite-ore","quantity":5},{"materialId":"earth-crystal","quantity":14}]},{"zenny":6000,"cost":[{"materialId":"mat-5d4c1056","quantity":17},{"materialId":"mat-1b65c41d","quantity":6},{"materialId":"mat-33fc82d6","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-5d4c1056","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":3000,"cost":[{"materialId":"mat-5d4c1056","quantity":17},{"materialId":"mat-234a4a16","quantity":15},{"materialId":"mat-a8cd9659","quantity":10},{"materialId":"mat-07708c3f","quantity":22}]},{"zenny":4000,"cost":[{"materialId":"mat-5d4c1056","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":5000,"cost":[{"materialId":"mat-5d4c1056","quantity":17},{"materialId":"machalite-ore","quantity":21},{"materialId":"dragonite-ore","quantity":8},{"materialId":"earth-crystal","quantity":22}]},{"zenny":12000,"cost":[{"materialId":"mat-33fc82d6","quantity":3},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-234a4a16","quantity":20},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":6000,"cost":[{"materialId":"mat-a8cd9659","quantity":15},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":28},{"materialId":"mat-07708c3f","quantity":29}]},{"zenny":8000,"cost":[{"materialId":"mat-1b65c41d","quantity":10},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":10000,"cost":[{"materialId":"mat-5d4c1056","quantity":70},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":12},{"materialId":"earth-crystal","quantity":29}]},{"zenny":30000,"cost":[{"materialId":"mat-33fc82d6","quantity":5},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-234a4a16","quantity":25},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":15000,"cost":[{"materialId":"mat-a8cd9659","quantity":20},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":34},{"materialId":"mat-07708c3f","quantity":36}]},{"zenny":20000,"cost":[{"materialId":"mat-1b65c41d","quantity":15},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":25000,"cost":[{"materialId":"mat-5d4c1056","quantity":140},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":15},{"materialId":"earth-crystal","quantity":36}]},{"zenny":75000,"cost":[{"materialId":"mat-33fc82d6","quantity":10},{"materialId":"wyvern-gem-shard","quantity":5},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-234a4a16","quantity":30},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":37500,"cost":[{"materialId":"mat-a8cd9659","quantity":25},{"materialId":"wyvern-gem-shard","quantity":10},{"materialId":"machalite-ore","quantity":41},{"materialId":"mat-07708c3f","quantity":44}]},{"zenny":50000,"cost":[{"materialId":"mat-1b65c41d","quantity":20},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":62500,"cost":[{"materialId":"mat-5d4c1056","quantity":210},{"materialId":"wyvern-gem-shard","quantity":15},{"materialId":"dragonite-ore","quantity":22},{"materialId":"earth-crystal","quantity":44}]}],
    },
    {
      id: "azurerathalos-weapon",
      family: "蒼火龍",
      kind: "weapon",
      minGrade: 5,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":500,"cost":[{"materialId":"mat-5b2162aa","quantity":5},{"materialId":"mat-96d42730","quantity":2},{"materialId":"mat-d58c892a","quantity":2},{"materialId":"machalite-ore","quantity":3}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":5},{"materialId":"mat-e55298e3","quantity":3},{"materialId":"mat-07708c3f","quantity":2}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":5},{"materialId":"sharp-claw","quantity":4},{"materialId":"iron-ore","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":5},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":1}]},{"zenny":600,"cost":[{"materialId":"mat-5b2162aa","quantity":9},{"materialId":"mat-d58c892a","quantity":4},{"materialId":"mat-7cecf18e","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":9},{"materialId":"mat-e55298e3","quantity":10},{"materialId":"mat-96d42730","quantity":10},{"materialId":"mat-07708c3f","quantity":4}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":9},{"materialId":"sharp-claw","quantity":8},{"materialId":"iron-ore","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":9},{"materialId":"machalite-ore","quantity":4},{"materialId":"dragonite-ore","quantity":1},{"materialId":"earth-crystal","quantity":4}]},{"zenny":700,"cost":[{"materialId":"mat-5b2162aa","quantity":15},{"materialId":"mat-d58c892a","quantity":8},{"materialId":"mat-7cecf18e","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":15},{"materialId":"mat-e55298e3","quantity":20},{"materialId":"mat-96d42730","quantity":12},{"materialId":"mat-07708c3f","quantity":5}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":15},{"materialId":"sharp-claw","quantity":10},{"materialId":"iron-ore","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":15},{"materialId":"machalite-ore","quantity":6},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":6}]},{"zenny":800,"cost":[{"materialId":"mat-7cecf18e","quantity":5},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-e55298e3","quantity":30},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-96d42730","quantity":20},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":8},{"materialId":"mat-07708c3f","quantity":6}]},{"zenny":0,"cost":[{"materialId":"mat-d58c892a","quantity":14},{"materialId":"sharp-claw","quantity":12},{"materialId":"iron-ore","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":50},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":2},{"materialId":"earth-crystal","quantity":8}]},{"zenny":900,"cost":[{"materialId":"mat-7cecf18e","quantity":10},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-e55298e3","quantity":40},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-96d42730","quantity":30},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":8},{"materialId":"mat-07708c3f","quantity":10}]},{"zenny":0,"cost":[{"materialId":"mat-d58c892a","quantity":20},{"materialId":"sharp-claw","quantity":14},{"materialId":"iron-ore","quantity":12}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":80},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":4},{"materialId":"earth-crystal","quantity":10}]},{"zenny":1000,"cost":[{"materialId":"mat-7cecf18e","quantity":20},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"weapon-refining-parts","quantity":1}]},{"zenny":0,"cost":[{"materialId":"mat-e55298e3","quantity":50},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-96d42730","quantity":40},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"machalite-ore","quantity":10},{"materialId":"mat-07708c3f","quantity":15}]},{"zenny":0,"cost":[{"materialId":"mat-d58c892a","quantity":30},{"materialId":"sharp-claw","quantity":20},{"materialId":"iron-ore","quantity":16}]},{"zenny":0,"cost":[{"materialId":"mat-5b2162aa","quantity":120},{"materialId":"wyvern-gem-shard","quantity":4},{"materialId":"dragonite-ore","quantity":6},{"materialId":"earth-crystal","quantity":15}]}],
    },
    {
      id: "azurerathalos-armor",
      family: "蒼火龍",
      kind: "armor",
      minGrade: 5,
      source: LUDENS,
      verifiedAt: '2026-12-23',
      steps: [{"zenny":1500,"cost":[{"materialId":"mat-f991d5ef","quantity":4},{"materialId":"mat-96d42730","quantity":2},{"materialId":"mat-d58c892a","quantity":2},{"materialId":"machalite-ore","quantity":7}]},{"zenny":500,"cost":[{"materialId":"mat-f991d5ef","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":750,"cost":[{"materialId":"mat-f991d5ef","quantity":6},{"materialId":"mat-e55298e3","quantity":5},{"materialId":"mat-07708c3f","quantity":9}]},{"zenny":1000,"cost":[{"materialId":"mat-f991d5ef","quantity":6},{"materialId":"wingdrake-hide","quantity":15},{"materialId":"iron-ore","quantity":11}]},{"zenny":1250,"cost":[{"materialId":"mat-f991d5ef","quantity":6},{"materialId":"dragonite-ore","quantity":3},{"materialId":"earth-crystal","quantity":9}]},{"zenny":3000,"cost":[{"materialId":"mat-f991d5ef","quantity":13},{"materialId":"mat-d58c892a","quantity":3},{"materialId":"mat-7cecf18e","quantity":2},{"materialId":"armor-refining-parts","quantity":1}]},{"zenny":1000,"cost":[{"materialId":"mat-f991d5ef","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":1500,"cost":[{"materialId":"mat-f991d5ef","quantity":13},{"materialId":"mat-e55298e3","quantity":10},{"materialId":"mat-96d42730","quantity":8},{"materialId":"mat-07708c3f","quantity":14}]},{"zenny":2000,"cost":[{"materialId":"mat-f991d5ef","quantity":13},{"materialId":"wingdrake-hide","quantity":31},{"materialId":"iron-ore","quantity":22}]},{"zenny":2500,"cost":[{"materialId":"mat-f991d5ef","quantity":13},{"materialId":"machalite-ore","quantity":14},{"materialId":"dragonite-ore","quantity":5},{"materialId":"earth-crystal","quantity":14}]},{"zenny":6000,"cost":[{"materialId":"mat-f991d5ef","quantity":17},{"materialId":"mat-d58c892a","quantity":6},{"materialId":"mat-7cecf18e","quantity":2},{"materialId":"armor-refining-parts","quantity":3}]},{"zenny":2000,"cost":[{"materialId":"mat-f991d5ef","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":3000,"cost":[{"materialId":"mat-f991d5ef","quantity":17},{"materialId":"mat-e55298e3","quantity":15},{"materialId":"mat-96d42730","quantity":10},{"materialId":"mat-07708c3f","quantity":22}]},{"zenny":4000,"cost":[{"materialId":"mat-f991d5ef","quantity":17},{"materialId":"wingdrake-hide","quantity":36},{"materialId":"iron-ore","quantity":29}]},{"zenny":5000,"cost":[{"materialId":"mat-f991d5ef","quantity":17},{"materialId":"machalite-ore","quantity":21},{"materialId":"dragonite-ore","quantity":8},{"materialId":"earth-crystal","quantity":22}]},{"zenny":12000,"cost":[{"materialId":"mat-7cecf18e","quantity":3},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"armor-refining-parts","quantity":5}]},{"zenny":4000,"cost":[{"materialId":"mat-e55298e3","quantity":20},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":6000,"cost":[{"materialId":"mat-96d42730","quantity":15},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"machalite-ore","quantity":28},{"materialId":"mat-07708c3f","quantity":29}]},{"zenny":8000,"cost":[{"materialId":"mat-d58c892a","quantity":10},{"materialId":"wingdrake-hide","quantity":45},{"materialId":"iron-ore","quantity":37}]},{"zenny":10000,"cost":[{"materialId":"mat-f991d5ef","quantity":70},{"materialId":"wyvern-gem-shard","quantity":2},{"materialId":"dragonite-ore","quantity":12},{"materialId":"earth-crystal","quantity":29}]},{"zenny":30000,"cost":[{"materialId":"mat-7cecf18e","quantity":5},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"armor-refining-parts","quantity":7}]},{"zenny":10000,"cost":[{"materialId":"mat-e55298e3","quantity":25},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":15000,"cost":[{"materialId":"mat-96d42730","quantity":20},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"machalite-ore","quantity":34},{"materialId":"mat-07708c3f","quantity":36}]},{"zenny":20000,"cost":[{"materialId":"mat-d58c892a","quantity":15},{"materialId":"wingdrake-hide","quantity":51},{"materialId":"iron-ore","quantity":43}]},{"zenny":25000,"cost":[{"materialId":"mat-f991d5ef","quantity":140},{"materialId":"wyvern-gem-shard","quantity":3},{"materialId":"dragonite-ore","quantity":15},{"materialId":"earth-crystal","quantity":36}]},{"zenny":75000,"cost":[{"materialId":"mat-7cecf18e","quantity":10},{"materialId":"wyvern-gem-shard","quantity":5},{"materialId":"armor-refining-parts","quantity":9}]},{"zenny":25000,"cost":[{"materialId":"mat-e55298e3","quantity":30},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":37500,"cost":[{"materialId":"mat-96d42730","quantity":25},{"materialId":"wyvern-gem-shard","quantity":10},{"materialId":"machalite-ore","quantity":41},{"materialId":"mat-07708c3f","quantity":44}]},{"zenny":50000,"cost":[{"materialId":"mat-d58c892a","quantity":20},{"materialId":"wingdrake-hide","quantity":60},{"materialId":"iron-ore","quantity":51}]},{"zenny":62500,"cost":[{"materialId":"mat-f991d5ef","quantity":210},{"materialId":"wyvern-gem-shard","quantity":15},{"materialId":"dragonite-ore","quantity":22},{"materialId":"earth-crystal","quantity":44}]}],
    },
  ],
  equipment: [
    ...equipment,
    {
      id: 'violet-mizutsune-hbg',
      name: '焰狐龍重弩槍',
      family: '焰狐龍',
      kind: 'weapon',
      slot: '重弩槍',
      templateId: null,
      minGrade: null,
      maxGrade: 10,
      note: '資料未齊：2026-12-17 季度 12 新登場，成本數量尚未收錄，不可計算。',
    },
    ...(['頭盔', '鎧甲', '腕甲', '腰甲', '護腿'] as const).map((slot, i) => ({
      id: `brachydios-armor-${i}`,
      name: `碎龍${slot}`,
      family: '碎龍',
      kind: 'armor' as const,
      slot,
      templateId: null,
      minGrade: null,
      maxGrade: 10,
      note: '資料未齊：來源尚未收錄碎龍升級成本，不可計算。',
    })),
  ],
};
