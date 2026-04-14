import type { Occasion, OutfitPiece } from "@/types";

const U = (id: string, w = 800, h = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

export const INSPIRATION_BY_OCCASION: Record<Occasion, string[]> = {
  Casual: [
    U("photo-1490481651871-ab68de25d43d"),
    U("photo-1483985988355-763728e1935b"),
    U("photo-1529139574466-a303027c1d8b"),
  ],
  Formal: [
    U("photo-1594938298603-c2b9d0b16eaf"),
    U("photo-1593030761757-71fae45fa0e7"),
    U("photo-1617137968427-85924c800a22"),
  ],
  Party: [
    U("photo-1515886657613-9f3515b0c78f"),
    U("photo-1566174053879-31528523f8ae"),
    U("photo-1519408469771-2586093c3f14"),
  ],
  Work: [
    U("photo-1617137968427-85924c800a22"),
    U("photo-1580657018950-c7f7d6a6d990"),
    U("photo-1507679799987-c73779587ccf"),
  ],
  "Date Night": [
    U("photo-1496747611176-843222e1e57c"),
    U("photo-1509631179647-0177331693ae"),
    U("photo-1485518882345-15568b007407"),
  ],
  Wedding: [
    U("photo-1594633313593-bab3825d0caf"),
    U("photo-1583391733956-6c78276477e2"),
    U("photo-1596394516093-501ba68a0ba6"),
  ],
  Sports: [
    U("photo-1571019613454-1cb2f99b2d8b"),
    U("photo-1518644730709-0835105d9daa"),
    U("photo-1483721310020-03333e577078"),
  ],
};

interface Category {
  label: string;
  keywords: string[];
  image: string;
}

const CATEGORIES: Category[] = [
  {
    label: "Dress",
    keywords: ["dress", "gown", "frock"],
    image: U("photo-1595777457583-95e059d581b8"),
  },
  {
    label: "Shirt",
    keywords: ["shirt", "blouse", "button-up", "button up", "top"],
    image: U("photo-1602810318383-e386cc2a3ccf"),
  },
  {
    label: "T-Shirt",
    keywords: ["t-shirt", "tee", "tshirt"],
    image: U("photo-1521572163474-6864f9cf17ab"),
  },
  {
    label: "Sweater",
    keywords: ["sweater", "knit", "cardigan", "pullover", "hoodie", "sweatshirt"],
    image: U("photo-1576566588028-4147f3842f27"),
  },
  {
    label: "Blazer",
    keywords: ["blazer", "suit jacket", "sport coat"],
    image: U("photo-1507679799987-c73779587ccf"),
  },
  {
    label: "Jacket",
    keywords: ["jacket", "coat", "trench", "parka", "bomber", "denim jacket"],
    image: U("photo-1551028719-00167b16eac5"),
  },
  {
    label: "Jeans",
    keywords: ["jeans", "denim"],
    image: U("photo-1541099649105-f69ad21f3246"),
  },
  {
    label: "Chinos",
    keywords: ["chino", "chinos", "khaki"],
    image: U("photo-1624378439575-d8705ad7ae80"),
  },
  {
    label: "Pants",
    keywords: ["pants", "trouser", "trousers", "slacks"],
    image: U("photo-1473966968600-fa801b869a1a"),
  },
  {
    label: "Shorts",
    keywords: ["shorts"],
    image: U("photo-1591195853828-11db59a44f6b"),
  },
  {
    label: "Skirt",
    keywords: ["skirt"],
    image: U("photo-1583496661160-fb5886a0aaaa"),
  },
  {
    label: "Sneakers",
    keywords: ["sneaker", "trainer", "running shoe", "athletic shoe"],
    image: U("photo-1542291026-7eec264c27ff"),
  },
  {
    label: "Loafers",
    keywords: ["loafer", "moccasin"],
    image: U("photo-1533867617858-e7b97e060509"),
  },
  {
    label: "Heels",
    keywords: ["heel", "heels", "pump", "stiletto"],
    image: U("photo-1518049362265-d5b2a6b00b37"),
  },
  {
    label: "Boots",
    keywords: ["boot", "boots", "chelsea"],
    image: U("photo-1520639888713-7851133b1ed0"),
  },
  {
    label: "Shoes",
    keywords: ["shoe", "shoes", "oxford", "derby", "brogue", "footwear"],
    image: U("photo-1449505278894-297fdb3edbc1"),
  },
  {
    label: "Belt",
    keywords: ["belt"],
    image: U("photo-1624222247344-550fb60583dc"),
  },
  {
    label: "Bag",
    keywords: ["bag", "handbag", "purse", "clutch", "tote", "backpack"],
    image: U("photo-1548036328-c9fa89d128fa"),
  },
  {
    label: "Watch",
    keywords: ["watch"],
    image: U("photo-1523170335258-f5ed11844a49"),
  },
  {
    label: "Accessory",
    keywords: ["scarf", "hat", "cap", "tie", "glasses", "sunglasses", "jewelry", "necklace", "earring", "bracelet", "ring"],
    image: U("photo-1491637639811-60e2756cc1c7"),
  },
];

const FALLBACK = U("photo-1445205170230-053b83016050");

export function getPieceImage(piece: OutfitPiece): string {
  const item = piece.item.toLowerCase();
  for (const cat of CATEGORIES) {
    if (cat.keywords.some((kw) => item.includes(kw))) return cat.image;
  }
  return FALLBACK;
}

export function getInspirationImage(occasion: string, seed: string): string {
  const list = INSPIRATION_BY_OCCASION[occasion as Occasion];
  if (!list || list.length === 0) return FALLBACK;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return list[Math.abs(hash) % list.length];
}
