import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { SERVICES, STUDIO_CONTACT, type ServiceId } from '../data/studioData';
import { validateContactForm, type ContactFormValues } from '../utils/studioLogic';
import { sendInquiry } from '../utils/sendInquiry';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  selectedService: ServiceId | 'general';
  prefillNote: string;
  focusTrigger: number;
}

interface SubmittedRecord {
  name: string;
  email: string;
  serviceLabel: string;
  submittedAt: string;
}

const SERVICE_LABEL_MAP: Record<ServiceId | 'general', string> = {
  general: 'General Consultation',
  erp: 'Software and ERP',
  'web-ui': 'Websites and UI Design',
  marketing: 'Google Marketing',
  hosting: 'Hosting and Care',
};

export function ContactSection({
  selectedService,
  prefillNote,
  focusTrigger,
}: ContactSectionProps) {
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    phone: '',
    service: selectedService,
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitted, setSubmitted] = useState<SubmittedRecord | null>(null);
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      service: selectedService,
      message: prefillNote && !prev.message.trim() ? prefillNote : prev.message,
    }));
  }, [selectedService, prefillNote]);

  useEffect(() => {
    if (focusTrigger > 0) {
      setSubmitted(null);
      window.setTimeout(() => {
        nameInputRef.current?.focus();
      }, 350);
    }
  }, [focusTrigger]);

  const handleFieldChange = <K extends keyof ContactFormValues>(
    field: K,
    nextValue: ContactFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) {
      return;
    }
    const validation = validateContactForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSendError(null);
    setSending(true);

    const serviceLabel = SERVICE_LABEL_MAP[values.service];
    const result = await sendInquiry(values, serviceLabel);
    setSending(false);

    if (!result.ok) {
      setSendError(result.error ?? 'Could not send your message. Please try again.');
      return;
    }

    setSubmitted({
      name: values.name.trim(),
      email: values.email.trim(),
      serviceLabel,
      submittedAt: new Intl.DateTimeFormat('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        day: 'numeric',
        month: 'short',
      }).format(new Date()),
    });

    setValues({
      name: '',
      email: '',
      phone: '',
      service: 'general',
      message: '',
    });
  };

  const handleCopy = async (field: 'phone' | 'email', text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 2000);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative z-10 scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-medium tracking-wide text-[#F4E2B0]">
            Free consultation
          </p>
          <h2
            id="contact-heading"
            className="font-display text-3xl font-bold tracking-tight text-[#F4E2B0] [text-wrap:balance] sm:text-4xl lg:text-5xl"
          >
            Let&apos;s <span className="text-[#F4E2B0]">talk</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#F4E2B0]/74">
            Share what you are planning—an ERP rollout, a new website, Google Search growth, or dependable hosting. We respond within one business day.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact form */}
          <Reveal className="lg:col-span-7">
            <div className="rounded-2xl border border-[#2EC4B6]/55 bg-[#111F38]/95 p-6 sm:p-8">
              {submitted ? (
                <div
                  data-testid="contact-confirmation"
                  role="status"
                  aria-live="polite"
                  className="py-6"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#2EC4B6]/40 bg-[#1A2B45] text-[#2EC4B6]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#F4E2B0]">
                    Thank you, {submitted.name}.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#F4E2B0]/78">
                    Your inquiry regarding <span className="font-medium text-[#F4E2B0]">{submitted.serviceLabel}</span> has been received. Our studio team will reach out to <span className="text-[#F4E2B0]">{submitted.email}</span> shortly.
                  </p>
                  <p className="mt-4 text-xs text-[#F4E2B0]/58">
                    Sent {submitted.submittedAt} · Need an immediate reply? Message us on WhatsApp directly.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="btn-outline-gold font-display min-h-[44px] cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold"
                    >
                      Send another message
                    </button>
                    <a
                      href={STUDIO_CONTACT.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold font-display inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-[#F4E2B0]/88">
                        Your name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="e.g. Rohan Kulkarni"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className={`min-h-[48px] w-full rounded-xl border bg-[#0A1428] px-4 py-3 text-sm text-[#F4E2B0] placeholder:text-[#F4E2B0]/38 transition-colors ${
                          errors.name
                            ? 'border-red-400/80'
                            : 'border-[#2EC4B6]/60 focus:border-[#E6CC8A]'
                        }`}
                      />
                      {errors.name && (
                        <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-red-300">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-[#F4E2B0]/88">
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        placeholder="rohan@company.in"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className={`min-h-[48px] w-full rounded-xl border bg-[#0A1428] px-4 py-3 text-sm text-[#F4E2B0] placeholder:text-[#F4E2B0]/38 transition-colors ${
                          errors.email
                            ? 'border-red-400/80'
                            : 'border-[#2EC4B6]/60 focus:border-[#E6CC8A]'
                        }`}
                      />
                      {errors.email && (
                        <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-red-300">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-phone" className="mb-2 block text-sm font-medium text-[#F4E2B0]/88">
                        Phone or WhatsApp <span className="text-[#F4E2B0]/48">(optional)</span>
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                        className={`min-h-[48px] w-full rounded-xl border bg-[#0A1428] px-4 py-3 text-sm text-[#F4E2B0] placeholder:text-[#F4E2B0]/38 transition-colors ${
                          errors.phone
                            ? 'border-red-400/80'
                            : 'border-[#2EC4B6]/60 focus:border-[#E6CC8A]'
                        }`}
                      />
                      {errors.phone && (
                        <p id="contact-phone-error" role="alert" className="mt-1.5 text-xs text-red-300">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-service" className="mb-2 block text-sm font-medium text-[#F4E2B0]/88">
                        Service needed
                      </label>
                      <select
                        id="contact-service"
                        name="service"
                        value={values.service}
                        onChange={(e) =>
                          handleFieldChange('service', e.target.value as ServiceId | 'general')
                        }
                        className="min-h-[48px] w-full rounded-xl border border-[#2EC4B6]/60 bg-[#0A1428] px-4 py-3 text-sm text-[#F4E2B0] transition-colors focus:border-[#E6CC8A]"
                      >
                        <option value="general">General Consultation</option>
                        {SERVICES.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-2 block text-sm font-medium text-[#F4E2B0]/88">
                      Tell us about your project
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      placeholder="Describe your business, goals, and timeline..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className={`w-full rounded-xl border bg-[#0A1428] px-4 py-3 text-sm text-[#F4E2B0] placeholder:text-[#F4E2B0]/38 transition-colors ${
                        errors.message
                          ? 'border-red-400/80'
                          : 'border-[#2EC4B6]/60 focus:border-[#E6CC8A]'
                      }`}
                    />
                    {errors.message && (
                      <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-red-300">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {sendError && (
                    <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                      {sendError}
                    </p>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-gold font-display inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                    >
                      <span>{sending ? 'Sending...' : 'Send message'}</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>

          {/* Direct contact channels: Phone, Email, WhatsApp */}
          <Reveal delayMs={90} className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#2EC4B6]/50 bg-[#111F38]/95 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2EC4B6]/70 bg-[#1A2B45] text-[#F4E2B0]">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#F4E2B0]/58">Phone</p>
                    <a
                      href={STUDIO_CONTACT.phoneHref}
                      className="font-display mt-0.5 block text-lg font-semibold tabular-nums text-[#F4E2B0] transition-colors hover:text-[#F4E2B0]"
                    >
                      {STUDIO_CONTACT.phoneDisplay}
                    </a>
                    <p className="mt-1 text-xs text-[#F4E2B0]/58">{STUDIO_CONTACT.hours}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Copy phone number"
                  onClick={() => handleCopy('phone', STUDIO_CONTACT.phoneDisplay)}
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2EC4B6]/55 text-[#F4E2B0]/75 transition-colors hover:border-[#E6CC8A]/70 hover:text-[#F4E2B0]"
                >
                  {copiedField === 'phone' ? <Check className="h-4 w-4 text-[#2EC4B6]" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2EC4B6]/50 bg-[#111F38]/95 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2EC4B6]/70 bg-[#1A2B45] text-[#F4E2B0]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#F4E2B0]/58">Email</p>
                    <a
                      href={STUDIO_CONTACT.emailHref}
                      className="font-display mt-0.5 block text-lg font-semibold text-[#F4E2B0] transition-colors hover:text-[#F4E2B0]"
                    >
                      {STUDIO_CONTACT.email}
                    </a>
                    <p className="mt-1 text-xs text-[#F4E2B0]/58">Proposals, RFPs, and technical briefs</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Copy email address"
                  onClick={() => handleCopy('email', STUDIO_CONTACT.email)}
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2EC4B6]/55 text-[#F4E2B0]/75 transition-colors hover:border-[#E6CC8A]/70 hover:text-[#F4E2B0]"
                >
                  {copiedField === 'email' ? <Check className="h-4 w-4 text-[#2EC4B6]" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <a
              href={STUDIO_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-[#2EC4B6]/35 bg-[#0f2242]/95 p-6 transition-colors hover:border-[#2EC4B6]/80"
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2EC4B6]/40 bg-[#2EC4B6]/12 text-[#2EC4B6]">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#2EC4B6]">WhatsApp Direct</p>
                  <p className="font-display mt-0.5 text-lg font-semibold text-[#F4E2B0] transition-colors group-hover:text-[#F4E2B0]">
                    Start a WhatsApp chat
                  </p>
                  <p className="mt-1 text-xs text-[#F4E2B0]/68">
                    Quick project estimates and live consultation scheduling on {STUDIO_CONTACT.phoneDisplay}.
                  </p>
                </div>
              </div>
            </a>

            <div className="rounded-2xl border border-[#2EC4B6]/40 bg-[#111F38]/88 p-6">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2EC4B6]/60 bg-[#1A2B45] text-[#F4E2B0]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#F4E2B0]/58">Studio Presence</p>
                  <p className="font-display mt-0.5 text-base font-semibold text-[#F4E2B0]">
                    {STUDIO_CONTACT.locations}
                  </p>
                  <p className="mt-1 text-xs text-[#F4E2B0]/60">
                    Serving shops, enterprises, and institutions across India.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
