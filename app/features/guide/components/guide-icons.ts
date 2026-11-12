import {
  BookOpen, BriefcaseBusiness, Building2, CreditCard, Factory, Handshake, Lightbulb, Package, ShieldCheck,
  ShoppingBasket, Store, UserPlus, type LucideIcon,
} from "lucide-react";
import type { GuideRoleId } from "../services/guide.types";

/** Same icons as the role cards on the storefront's /rehber page. */
export const GUIDE_ROLE_ICONS: Record<GuideRoleId, LucideIcon> = {
  tedarikci: Factory,
  alici: ShoppingBasket,
  "bayilik-veren": BriefcaseBusiness,
  girisimci: Lightbulb,
  "bayilik-alan": Handshake,
};

const GROUP_ICONS: Record<string, LucideIcon> = {
  kayit: UserPlus,
  "hesap-profil": Building2,
  urunler: Package,
  abonelik: CreditCard,
  "teklif-anlasma": Handshake,
  "bayilik-franchise": Store,
  "guvenlik-destek": ShieldCheck,
};

export const guideGroupIcon = (groupId: string): LucideIcon => GROUP_ICONS[groupId] ?? BookOpen;
