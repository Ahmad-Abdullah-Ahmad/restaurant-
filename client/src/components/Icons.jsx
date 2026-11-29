// Centralized Lucide icon registry — zero emojis anywhere in the app.
import {
  UtensilsCrossed, Shield, Briefcase, ConciergeBell, ChefHat, Bike,
  Sandwich, Pizza, Flame, Soup, CupSoda, CakeSlice, Cookie, Coffee,
  Bell, Sparkles, Receipt, Droplets, Utensils, FileText, MessageSquare,
  Armchair, ShoppingBag, Clock, CheckCircle2, XCircle, PackageCheck,
  ThumbsUp, Star, Crown, User, CreditCard, Banknote, Smartphone, Building2,
  MapPin, Home, Store, Gamepad2, Heart, Music, Zap, Trophy, TrendingUp,
  TrendingDown, Boxes, Truck, BarChart3, Calculator, Settings, Users,
  AlertTriangle, Check, Circle, Layers, Navigation, Search, Wallet,
  Leaf, GlassWater, Citrus, PlusCircle,
} from 'lucide-react';

export const ROLE_ICON = {
  admin: Shield,
  manager: Briefcase,
  waiter: ConciergeBell,
  kitchen: ChefHat,
  rider: Bike,
};

export const CATEGORY_ICON = {
  // YDC — Your Daily Coffee Categories
  c_classics: Coffee,
  c_signatures: Sparkles,
  c_frappe: CupSoda,
  c_hot_choco: Flame,
  c_matcha: Leaf,
  c_daiquiris: Citrus,
  c_iced_teas: GlassWater,
  c_desserts: CakeSlice,
  c_cravings: UtensilsCrossed,
  c_addons: PlusCircle,
  // Legacy fallback mappings
  c_burgers: Sandwich,
  c_pizza: Pizza,
  c_desi: Flame,
  c_bowls: Soup,
  c_sides: Cookie,
  c_drinks: CupSoda,
  c_dessert: CakeSlice,
};

export const REQUEST_ICON = {
  waiter: ConciergeBell,
  cleaning: Sparkles,
  bill: Receipt,
  water: Droplets,
  cutlery: Utensils,
  napkins: FileText,
  other: MessageSquare,
};

export const STATUS_ICON = {
  pending: Bell,
  accepted: ThumbsUp,
  preparing: Flame,
  ready: CheckCircle2,
  served: UtensilsCrossed,
  out_for_delivery: Bike,
  delivered: PackageCheck,
  completed: Check,
  cancelled: XCircle,
};

export const TYPE_ICON = {
  'dine-in': Armchair,
  takeaway: ShoppingBag,
  delivery: Bike,
};

export const PAYMENT_ICON = {
  cash: Banknote,
  card: CreditCard,
  wallet: Smartphone,
  bank: Building2,
};

export function RoleIcon({ role, size = 18, className = '' }) {
  const Icon = ROLE_ICON[role] || User;
  return <Icon size={size} className={className} />;
}

export function CategoryIcon({ categoryId, size = 18, className = '' }) {
  const Icon = CATEGORY_ICON[categoryId] || Coffee;
  return <Icon size={size} className={className} />;
}

export function RequestIcon({ type, size = 18, className = '' }) {
  const Icon = REQUEST_ICON[type] || MessageSquare;
  return <Icon size={size} className={className} />;
}

export function StatusIcon({ status, size = 13, className = '' }) {
  const Icon = STATUS_ICON[status] || Circle;
  return <Icon size={size} className={className} />;
}

export function TypeIcon({ type, size = 13, className = '' }) {
  const Icon = TYPE_ICON[type] || Coffee;
  return <Icon size={size} className={className} />;
}

export function BrandMark({ size = 28, className = '' }) {
  return (
    <img
      src="/ydc/logo-wordmark.png"
      alt="YDC — Your Daily Coffee"
      style={{ height: Math.max(22, size) }}
      className={`w-auto object-contain shrink-0 ${className}`}
    />
  );
}

export function YdcWordmark({ height = 40, className = '' }) {
  return (
    <img
      src="/ydc/logo-wordmark.png"
      alt="YDC — Your Daily Coffee"
      style={{ height }}
      className={`w-auto object-contain shrink-0 ${className}`}
    />
  );
}

export {
  UtensilsCrossed, Shield, Briefcase, ConciergeBell, ChefHat, Bike,
  Sandwich, Pizza, Flame, Soup, CupSoda, CakeSlice, Cookie, Coffee,
  Bell, Sparkles, Receipt, Droplets, Utensils, FileText, MessageSquare,
  Armchair, ShoppingBag, Clock, CheckCircle2, XCircle, PackageCheck,
  ThumbsUp, Star, Crown, User, CreditCard, Banknote, Smartphone, Building2,
  MapPin, Home, Store, Gamepad2, Heart, Music, Zap, Trophy, TrendingUp,
  TrendingDown, Boxes, Truck, BarChart3, Calculator, Settings, Users,
  AlertTriangle, Check, Circle, Layers, Navigation, Search, Wallet,
  Leaf, GlassWater, Citrus, PlusCircle,
};
