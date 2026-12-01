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
  Leaf, GlassWater, Citrus, PlusCircle, Gift, Snowflake, IceCream2,
} from 'lucide-react';

export const ROLE_ICON = {
  admin: Shield,
  manager: Briefcase,
  waiter: ConciergeBell,
  kitchen: ChefHat,
  rider: Bike,
};

export const CATEGORY_ICON = {
  // Three Coffee Roasters Categories
  c_cheese_escape: IceCream2,
  c_filter_coffee: Droplets,
  c_smoothie_rush: CupSoda,
  c_chillers: GlassWater,
  c_frappes: Sparkles,
  c_black: Coffee,
  c_iced_coffee: CupSoda,
  c_hot_coffee: Flame,
  c_mojito: Citrus,
  c_matcha: Leaf,
  c_sandwiches: Sandwich,
  c_wraps: Utensils,
  c_pizzas: Pizza,
  c_pastas: Soup,
  // Fallbacks
  c_basics: Coffee,
  c_v60: Droplets,
  c_signatures: Sparkles,
  c_rituals: CupSoda,
  c_winter: Snowflake,
  c_non_coffee: GlassWater,
  c_deli: Sandwich,
  c_desserts: CakeSlice,
  c_gift_shop: Gift,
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

export function BrandMark({ size = 32, className = '' }) {
  return (
    <img
      src="/three/logo-wordmark.svg"
      alt="Three Coffee Roasters"
      style={{ height: Math.max(26, size) }}
      className={`w-auto object-contain shrink-0 ${className}`}
    />
  );
}

export function YdcWordmark({ height = 36, className = '' }) {
  return (
    <img
      src="/three/logo-wordmark.svg"
      alt="Three Coffee Roasters"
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
  Leaf, GlassWater, Citrus, PlusCircle, Gift, Snowflake, IceCream2,
};
