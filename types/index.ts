export type Occasion =
  | "Casual"
  | "Formal"
  | "Party"
  | "Work"
  | "Date Night"
  | "Wedding"
  | "Sports";

export type StylePreference =
  | "Minimalist"
  | "Streetwear"
  | "Bohemian"
  | "Classic"
  | "Trendy"
  | "Vintage";

export type Gender = "Women" | "Men" | "Unisex";

export type Budget = "Under $50" | "$50-$150" | "$150-$300" | "$300+";

export const OCCASIONS: Occasion[] = [
  "Casual",
  "Formal",
  "Party",
  "Work",
  "Date Night",
  "Wedding",
  "Sports",
];

export const STYLES: StylePreference[] = [
  "Minimalist",
  "Streetwear",
  "Bohemian",
  "Classic",
  "Trendy",
  "Vintage",
];

export const GENDERS: Gender[] = ["Women", "Men", "Unisex"];

export const BUDGETS: Budget[] = [
  "Under $50",
  "$50-$150",
  "$150-$300",
  "$300+",
];

export interface OutfitPiece {
  item: string;
  color: string;
  brand: string;
  priceRange: string;
}

export interface OutfitResult {
  outfitName: string;
  pieces: OutfitPiece[];
  stylingTips: string[];
  colorPalette: string[];
  occasion: string;
  totalEstimatedCost: string;
}

export interface OutfitRequest {
  occasion: Occasion;
  style: StylePreference;
  gender: Gender;
  budget: Budget;
  notes?: string;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: Date;
}

export interface ChatWireMessage {
  role: ChatRole;
  content: string;
}

export interface SavedLook {
  id: string;
  outfit: OutfitResult;
  savedAt: string;
}

export interface RecommendationCard {
  id: string;
  outfitName: string;
  occasion: string;
  styleTags: string[];
  gradient: string;
}
