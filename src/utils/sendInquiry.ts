import type { ContactFormValues } from './studioLogic';

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const SUPABASE_URL = 'https://hlkusmdchusobtgfcyly.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_v7hJfJuEjzh9uCn1tSSsXQ_vC6FYOAB';

export interface SendInquiryResult {
  ok: boolean;
  error?: string;
}

/**
 * Step 1: save the inquiry in the Supabase table, so every lead is on record.
 * The publishable key is safe in the browser: row level security only lets
 * visitors add rows, never read them.
 */
async function saveToSupabase(values: ContactFormValues, serviceLabel: string): Promise<boolean> {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/inquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || null,
        service: serviceLabel,
        message: values.message.trim(),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Step 2: email the inquiry to the studio inbox through Web3Forms.
 * The access key lives in VITE_WEB3FORMS_KEY (see .env.example).
 * Returns null when no key is set, so the email step is simply skipped.
 */
async function sendEmail(values: ContactFormValues, serviceLabel: string): Promise<boolean | null> {
  const accessKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
  if (!accessKey) {
    return null;
  }

  try {
    const response = await fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `New inquiry from ${values.name.trim()} - ${serviceLabel}`,
        from_name: 'Nishkalya Website',
        name: values.name.trim(),
        email: values.email.trim(),
        replyto: values.email.trim(),
        phone: values.phone.trim() || 'Not provided',
        service: serviceLabel,
        message: values.message.trim(),
      }),
    });
    const data = (await response.json()) as { success?: boolean };
    return response.ok && Boolean(data.success);
  } catch {
    return false;
  }
}

/**
 * Saves the lead and emails it. The visitor sees success if at least one of
 * the two worked, because then the studio has the inquiry.
 */
export async function sendInquiry(
  values: ContactFormValues,
  serviceLabel: string
): Promise<SendInquiryResult> {
  const [saved, emailed] = await Promise.all([
    saveToSupabase(values, serviceLabel),
    sendEmail(values, serviceLabel),
  ]);

  if (saved || emailed === true) {
    return { ok: true };
  }

  return {
    ok: false,
    error: 'We could not send your message right now. Please try again, or reach us on WhatsApp.',
  };
}
