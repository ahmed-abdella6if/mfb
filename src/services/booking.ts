import { functionsUrl, isSupabaseConfigured, supabaseAnonKey } from '../lib/supabase';
import type { BookingPayload } from '../types/lead';

export class BookingError extends Error {
  fields?: Record<string, string>;
  constructor(message: string, fields?: Record<string, string>) {
    super(message);
    this.fields = fields;
  }
}

/** Sends the booking request to the `submit-lead` Edge Function (server-side validation + email). */
export async function submitBooking(payload: BookingPayload): Promise<{ lead_id: string }> {
  if (!isSupabaseConfigured) {
    throw new BookingError('Online booking is temporarily unavailable. Please try again later.');
  }
  let res: Response;
  try {
    res = await fetch(`${functionsUrl}/submit-lead`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new BookingError('We could not reach our server. Please check your connection and try again.');
  }

  const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string>; lead_id?: string };
  if (!res.ok) {
    throw new BookingError(data.error ?? 'We could not submit your request. Please try again.', data.fields);
  }
  return { lead_id: data.lead_id ?? '' };
}
