import {
  Home,
  BarChart3,
  TrendingUp,
  ClipboardPen,
  CircleUser,
  Shield,
  type LucideIcon,
} from 'lucide-react'

export type SectionKey =
  | 'home'
  | 'team'
  | 'charts'
  | 'analysis'
  | 'input'
  | 'profile'

// ---- Single source for desktop sidebar and mobile tab bar ----
// ---- Labels come from the `nav` messages, keyed by section ----
export const navItems: { key: SectionKey; icon: LucideIcon }[] = [
  { key: 'home', icon: Home },
  { key: 'team', icon: Shield },
  { key: 'charts', icon: BarChart3 },
  { key: 'analysis', icon: TrendingUp },
  { key: 'input', icon: ClipboardPen },
  { key: 'profile', icon: CircleUser },
]
