export const LEAD_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'call_scheduled', label: 'Call Scheduled' },
  { value: 'converted', label: 'Converted' },
  { value: 'not_interested', label: 'Not Interested' },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]['value'];

export const statusLabel = (s: string) => LEAD_STATUSES.find((x) => x.value === s)?.label ?? s;

export const SERVICE_OPTIONS = [
  'Virtual Assistant', 'Acquisition', 'Enterprise', 'Cold Calling', 'Lead Generation', 'Customer Service', 'Not sure yet',
] as const;
export const TEAM_SIZE_OPTIONS = ['Just me', '2–5', '6–15', '16–50', '50+'] as const;
export const TIME_OPTIONS = [
  'Any time', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
] as const;
export const TIME_ZONE_OPTIONS = [
  'Eastern (ET)', 'Central (CT)', 'Mountain (MT)', 'Pacific (PT)', 'Alaska (AKT)', 'Hawaii (HT)',
] as const;

export interface Lead {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  team_size: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  time_zone: string | null;
  message: string | null;
  consent: boolean;
  consent_at: string;
  status: LeadStatus;
  is_important: boolean;
  is_read: boolean;
  next_follow_up_at: string | null;
  source: string;
  campaign: string | null;
  page_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PersonRef {
  email: string;
  full_name: string | null;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
  author?: PersonRef | null;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  actor_id: string | null;
  type: string;
  summary: string | null;
  details: Record<string, unknown>;
  created_at: string;
  actor?: PersonRef | null;
  lead?: { full_name: string } | null;
}

export interface EmailLog {
  id: string;
  lead_id: string | null;
  kind: 'admin_notification' | 'customer_confirmation';
  recipient: string;
  status: 'pending' | 'sent' | 'failed' | 'skipped';
  error: string | null;
  attempts: number;
  created_at: string;
  updated_at: string;
}

export interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  call_scheduled: number;
  converted: number;
  not_interested: number;
  unread: number;
  last_30_days: number;
  by_service: Record<string, number>;
  daily: { day: string; count: number }[];
}

export interface BookingPayload {
  client_submission_id: string;
  full_name: string;
  email: string;
  phone: string;
  company: string;
  service_interest: string;
  team_size: string;
  preferred_date: string;
  preferred_time: string;
  time_zone: string;
  message: string;
  consent: boolean;
  website: string; // honeypot
  page_url?: string;
  campaign?: string;
}
