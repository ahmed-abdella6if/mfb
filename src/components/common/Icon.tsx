import {
  BarChart3, Briefcase, Building2, CalendarCheck, Check, ClipboardList, Clock, FileText, Handshake, Headset, Home,
  Layers, LineChart, Mail, MessagesSquare, PhoneCall, Search, ShieldCheck, Sparkles, Target, TrendingUp, Users,
  type LucideIcon, type LucideProps,
} from 'lucide-react';

/** Icons the admin can choose for services and features. */
export const ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  'clipboard-list': { icon: ClipboardList, label: 'Clipboard' },
  target: { icon: Target, label: 'Target' },
  'phone-call': { icon: PhoneCall, label: 'Phone call' },
  'messages-square': { icon: MessagesSquare, label: 'Messages' },
  headset: { icon: Headset, label: 'Headset' },
  briefcase: { icon: Briefcase, label: 'Briefcase' },
  'building-2': { icon: Building2, label: 'Building' },
  home: { icon: Home, label: 'House' },
  'bar-chart-3': { icon: BarChart3, label: 'Bar chart' },
  'line-chart': { icon: LineChart, label: 'Line chart' },
  'trending-up': { icon: TrendingUp, label: 'Trending up' },
  layers: { icon: Layers, label: 'Layers' },
  users: { icon: Users, label: 'Team' },
  handshake: { icon: Handshake, label: 'Handshake' },
  'calendar-check': { icon: CalendarCheck, label: 'Calendar' },
  mail: { icon: Mail, label: 'Mail' },
  search: { icon: Search, label: 'Search' },
  'shield-check': { icon: ShieldCheck, label: 'Shield' },
  clock: { icon: Clock, label: 'Clock' },
  'file-text': { icon: FileText, label: 'Document' },
  sparkles: { icon: Sparkles, label: 'Sparkles' },
  check: { icon: Check, label: 'Check' },
};

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = ICONS[name]?.icon ?? Briefcase;
  return <Cmp aria-hidden="true" {...props} />;
}
