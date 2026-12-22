import { Flag, Navigation, Share2, Siren, WifiOff, type LucideIcon } from 'lucide-react';

import type { Feature } from '@/data/features';

/** One icon for each feature, beside its title and in the row of links to them. */
export const featureIcons: Record<Feature['id'], LucideIcon> = {
  navigation: Navigation,
  reports: Flag,
  sharing: Share2,
  offline: WifiOff,
  sos: Siren,
};
