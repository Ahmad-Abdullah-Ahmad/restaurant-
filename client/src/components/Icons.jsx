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
} from 'lucide-react';

export const ROLE_ICON = {
  admin: Shield,
  manager: Briefcase,
  waiter: ConciergeBell,
  kitchen: ChefHat,
  rider: Bike,
};

export const CATEGORY_ICON = {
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
  const Icon = CATEGORY_ICON[categoryId] || UtensilsCrossed;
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
  const Icon = TYPE_ICON[type] || UtensilsCrossed;
  return <Icon size={size} className={className} />;
}

export function BrandMark({ size = 22, className = '' }) {
  return <UtensilsCrossed size={size} className={className} />;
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
};
