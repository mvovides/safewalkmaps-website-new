import { Gauge, House, Info, MessageCircleQuestion, Route, type LucideIcon } from 'lucide-react';

import type { NavIcon } from '@/data/navigation';

/**
 * One icon for each page the header links to, from the set the rest of the
 * site already draws with. The score is a gauge rather than a shield: it
 * measures a route, it does not promise one is safe. The FAQ is a speech
 * bubble so it does not read as a second copy of About's circled "i".
 */
export const navIcons: Record<NavIcon, LucideIcon> = {
  home: House,
  score: Gauge,
  features: Route,
  about: Info,
  faq: MessageCircleQuestion,
};
