import type { ContactFormValues } from './studioLogic';

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

export interface SendInquiryResult {
  ok: boolean;
  error?: string;
}

/**
 * Sends a contact inquiry to the studio inbox through Web3Forms.
 * The access key lives in VITE_WEB3FORMS_KEY (see .env.example), never in the code.
 */
export async function sendInquiry(
  values: ContactFormValues,
  serviceLabel: string
): Promise<SendInquiryResult> {
  const accessKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

  if (!accessKey) {
    return {
      ok: false,
      error: 'Contact form is not configured yet. Please use WhatsApp or phone for now.',
    };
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

    const data = (await response.json()) as { success?: boolean; message?: string };
    if (response.ok && data.success) {
      return { ok: true };
    }
    return { ok: false, error: data.message || 'Could not send your message. Please try again.' };
  } catch {
    return {
      ok: false,
      error: 'Network problem. Please check your connection and try again, or use WhatsApp.',
    };
  }
}
