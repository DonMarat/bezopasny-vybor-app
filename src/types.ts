export type AllergenId =
  | 'lactose'
  | 'nuts'
  | 'gluten'
  | 'eggs'
  | 'fish'
  | 'soy'
  | string;

export interface AllergenOption {
  id: AllergenId;
  label: string;
  keywords: string[];
}

export interface EAdditive {
  code: string;
  name: string;
  category: string;
  safetyLevel: 'safe' | 'caution' | 'danger';
  badgeLabel: string;
  description: string;
  isChildRestricted?: boolean;
}

export interface IngredientToken {
  text: string;
  allergenId?: AllergenId;
  allergenTag?: string;
  additiveCode?: string;
  riskType?: 'danger' | 'caution';
}

export interface ProductNutrition {
  calories: number;
  sugar: number;
  fat: number;
  protein: number;
}

export type ProductCategory = 'bread' | 'dairy' | 'drinks' | 'snacks';

export interface Product {
  id: string;
  barcode: string;
  name: string;
  shortName: string;
  brand: string;
  categoryLabel: string;
  category: ProductCategory;
  weight: string;
  standard: string;
  image: string;
  isOrganic?: boolean;
  hasPalmOil: boolean;
  hasHiddenTraces: boolean;
  hiddenTracesText?: string;
  allergens: AllergenId[];
  allergenLabels: Record<string, string>;
  ingredientsText: string;
  ingredientTokens: IngredientToken[];
  additives: EAdditive[];
  nutrition: ProductNutrition;
  advantages: { title: string; subtitle: string; icon: string }[];
  safeAlternativeId?: string;
}

export type SafetyStatus = 'red' | 'yellow' | 'green';

export interface SafetyVerdict {
  status: SafetyStatus;
  headline: string;
  summary: string;
  guidance: string;
  matchedAllergens: { id: string; label: string }[];
  cautionReasons: string[];
  matchPercent: number;
}

export interface DietaryRules {
  warnExcessSugar: boolean;
  excludePalmOil: boolean;
  flagCriticalEAdditives: boolean;
  strictChildColorants: boolean;
  strictChildSugar: boolean;
  hideTraces: boolean;
}

export interface FamilyProfile {
  id: string;
  name: string;
  initials: string;
  isChild: boolean;
  ageGroup?: 'under3' | '4to7' | '8to14';
  ageLabel?: string;
  subtitle: string;
  allergens: AllergenId[];
  rules: DietaryRules;
}

export interface ScanHistoryItem {
  id: string;
  productId: string;
  barcode: string;
  scannedAt: string;
  timestamp: number;
}

export interface ErrorReport {
  id: string;
  productId: string;
  productName: string;
  issueType: 'allergen' | 'composition' | 'photo_name';
  comment: string;
  photoName?: string;
  createdAt: string;
}

export type ScreenId =
  | 'welcome'
  | 'onboarding_step1'
  | 'onboarding_step2'
  | 'child_profile'
  | 'scanner'
  | 'manual_search'
  | 'product_detail'
  | 'ingredients_breakdown'
  | 'comparison'
  | 'not_found'
  | 'history'
  | 'favorites'
  | 'profile'
  | 'report_error';
