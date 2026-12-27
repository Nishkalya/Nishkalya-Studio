import type { ContactFormValues } from './studioLogic';

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const DEFAULT_WEB3FORMS_ACCESS_KEY = '5d1a0397-9b06-461a-86d5-13b281e392eb';
const SUPABASE_URL = 'https://hlkusmdchusobtgfcyly.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_v7hJfJuEjzh9uCn1tSSsXQ_vC6FYOAB';

export interface SendInquiryResult {
  ok: boolean;
  error?: string;
}

export function resolveWeb3FormsKey(envKey?: string): string {
  const trimmed = envKey?.trim();
  return trimmed ? trimmed : DEFAULT_WEB3FORMS_ACCESS_KEY;
}

export function buildWeb3FormsPayload(
  values: ContactFormValues,
  serviceLabel: string,
  accessKey: string
) {
  return {
    access_key: accessKey,
    subject: `New inquiry from ${values.name.trim()} - ${serviceLabel}`,
    from_name: 'Nishkalya Website',
    name: values.name.trim(),
    email: values.email.trim(),
    replyto: values.email.trim(),
    phone: values.phone.trim() || 'Not provided',
    service: serviceLabel,
    message: values.message.trim(),
  };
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
 * Uses the configured public Web3Forms access key (overridable via VITE_WEB3FORMS_KEY).
 */
async function sendEmail(values: ContactFormValues, serviceLabel: string): Promise<boolean> {
  const envKey = (
    import.meta as ImportMeta & { env?: Record<string, string | undefined> }
  ).env?.VITE_WEB3FORMS_KEY;
  const accessKey = resolveWeb3FormsKey(envKey);

  try {
    const response = await fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(buildWeb3FormsPayload(values, serviceLabel, accessKey)),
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
