import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Loader2,
  Mail,
  RotateCcw,
  Send,
  Calendar,
  MessageCircle,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  CONTACT_INFO,
  SERVICE_OPTIONS,
  type ServiceOption,
} from '../data/portfolioData';
import {
  INQUIRY_STORAGE_KEY,
  buildInquiryBriefText,
  buildInquiryGmailUrl,
  buildInquiryMailto,
  buildInquiryWhatsAppUrl,
  buildWhatsAppUrl,
  sendEmailViaFormSubmit,
  validateInquiryForm,
  type EmailSendState,
  type InquiryFieldErrors,
  type InquiryFormValues,
} from '../utils/portfolioLogic';
import ConsultationModal from './ConsultationModal';

interface ContactFooterProps {
  selectedService: ServiceOption;
  projectReferenceNote: string;
  focusTrigger: number;
  onNavigate: (sectionId: string) => void;
}

function loadSavedInquiry(): InquiryFormValues | null {
  try {
    const raw = window.localStorage.getItem(INQUIRY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as InquiryFormValues;
    if (parsed && parsed.name && parsed.email && parsed.company && parsed.goal) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function ContactFooter({
  selectedService,
  projectReferenceNote,
  focusTrigger,
  onNavigate,
}: ContactFooterProps) {
  const [values, setValues] = useState<InquiryFormValues>({
    name: '',
    email: '',
    company: '',
    service: selectedService,
    budget: BUDGET_OPTIONS[1],
    goal: '',
  });
  const [errors, setErrors] = useState<InquiryFieldErrors>({});
  const [submitted, setSubmitted] = useState<InquiryFormValues | null>(() => loadSavedInquiry());
  const [isSending, setIsSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailSendState | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  const prefersReducedMotion = useReducedMotion();
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      service: selectedService,
      goal:
        projectReferenceNote && !prev.goal.includes(projectReferenceNote)
          ? `Interested in a project similar to ${projectReferenceNote}. `
          : prev.goal,
    }));
  }, [selectedService, projectReferenceNote]);

  useEffect(() => {
    if (focusTrigger > 0) {
      setSubmitted(null);
      window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 420);
    }
  }, [focusTrigger]);

  const handleFieldChange = (field: keyof InquiryFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    const result = validateInquiryForm(values);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setIsSending(true);
    try {
      window.localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage quota issues
    }

    const sendResult = await sendEmailViaFormSubmit(
      {
        _subject: `B2B Project Inquiry — ${values.company.trim()} (${values.service})`,
        _replyto: values.email.trim(),
        Inquiry_Type: 'Project Scope Brief',
        Name: values.name.trim(),
        Email: values.email.trim(),
        Company: values.company.trim(),
        Service: values.service,
        Budget: values.budget,
        Goal: values.goal.trim(),
      },
      CONTACT_INFO.email,
    );

    setEmailStatus(sendResult.state);
    setSubmitted(values);
    setIsSending(false);
  };

  const handleResetInquiry = () => {
    setSubmitted(null);
    setEmailStatus(null);
    setValues({
      name: '',
      email: '',
      company: '',
      service: selectedService,
      budget: BUDGET_OPTIONS[1],
      goal: '',
    });
    setErrors({});
    try {
      window.localStorage.removeItem(INQUIRY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => nameInputRef.current?.focus(), 60);
  };

  const copyText = async (text: string, onDone: (state: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      window.setTimeout(() => onDone(false), 2000);
    } catch {
      onDone(false);
    }
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    'Hi Samra, I would like to discuss a project for our business.',
    CONTACT_INFO.whatsappNumber,
  );

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 w-full bg-[#F7F2EB] px-6 pt-24 pb-12 text-[#1A1412] sm:px-8 md:px-12 md:pt-28 lg:pt-32"
    >
      {/* Subtle ivory paper grain overlays */}
      <div
        aria-hidden="true"
        className="paper-grain-mottle pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="paper-grain-fine pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Conversion Pitch & Direct Links */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <p
              className="italic text-[#A31B24] select-none"
              style={{
                fontFamily: 'var(--font-script)',
                fontSize: 'clamp(1.85rem, 2.7vw, 2.4rem)',
                fontWeight: 600,
                lineHeight: 1.05,
              }}
            >
              Start a Conversation
            </p>

            <h2
              id="contact-heading"
              className="mt-2.5 max-w-[14ch] uppercase text-[#6E0F14]"
              style={{
                fontFamily: 'var(--font-barlow-condensed)',
                fontSize: 'clamp(2.55rem, 4.35vw, 3.85rem)',
                fontWeight: 800,
                lineHeight: 0.93,
                letterSpacing: '-0.015em',
                textWrap: 'balance',
              }}
            >
              Ready to build a system that actually converts?
            </h2>

            <p
              className="mt-4 max-w-[44ch] text-[15px] leading-[1.6] text-[#433A36]"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              Pick a meeting time for a discovery call or message directly on WhatsApp for a fast response on scope, timeline, and pricing.
            </p>

            {/* Matched ruby-glass & frosted-ivory CTAs */}
            <div
              className="mt-7 flex flex-wrap items-center gap-3"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              <button
                type="button"
                onClick={() => setConsultOpen(true)}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl bg-gradient-to-br from-[#A11A21] via-[#8B1518] to-[#650D11] px-5 py-3 text-sm font-semibold text-[#F7F2EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_14px_28px_-10px_rgba(110,15,20,0.62)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#8B1518] hover:to-[#560A0D] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                Schedule a Consultation
              </button>

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/85 bg-white/65 px-5 py-3 text-sm font-semibold text-[#6E0F14] ring-1 ring-[#8B1518]/18 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_8px_20px_-12px_rgba(110,15,20,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/90 hover:ring-[#8B1518]/40 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#A31B24]" />
                WhatsApp Direct
              </a>
            </div>

            {/* Unified frosted-glass direct contact ledger matching the right brief card */}
            <div
              className="relative mt-9 overflow-hidden rounded-[22px] border border-white/85 bg-gradient-to-br from-white/70 via-[#FBF7F2]/52 to-white/40 ring-1 ring-[#8B1518]/12 backdrop-blur-xl backdrop-saturate-[1.35] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_22px_48px_-26px_rgba(110,15,20,0.26)]"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
              />

              <div className="divide-y divide-[#8B1518]/10 text-sm">
                {/* Email row */}
                <div className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-200 hover:bg-white/35 sm:px-5">
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="flex min-w-0 items-center gap-3.5 text-[#1A1412] transition-colors group-hover:text-[#8B1518]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8B1518]/[0.08] text-[#8B1518] ring-1 ring-[#8B1518]/10 transition-colors duration-200 group-hover:bg-[#8B1518] group-hover:text-[#F7F2EB]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold tracking-wide text-[#6E0F14]/65">
                        Email
                      </span>
                      <span className="block truncate text-[14px] font-semibold text-[#1A1412] transition-colors group-hover:text-[#6E0F14]">
                        {CONTACT_INFO.email}
                      </span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText(CONTACT_INFO.email, setCopiedEmail)}
                    aria-label="Copy email address"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/80 bg-white/55 px-3 text-xs font-semibold text-[#6E0F14]/80 ring-1 ring-[#8B1518]/10 transition-all duration-200 hover:bg-white hover:text-[#6E0F14] hover:ring-[#8B1518]/28 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#8B1518]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                {/* WhatsApp row */}
                <div className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-200 hover:bg-white/35 sm:px-5">
                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-3.5 text-[#1A1412] transition-colors group-hover:text-[#8B1518]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8B1518]/[0.08] text-[#8B1518] ring-1 ring-[#8B1518]/10 transition-colors duration-200 group-hover:bg-[#8B1518] group-hover:text-[#F7F2EB]">
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold tracking-wide text-[#6E0F14]/65">
                        WhatsApp
                      </span>
                      <span className="block text-[14px] font-semibold tabular-nums tracking-[0.01em] text-[#1A1412] transition-colors group-hover:text-[#6E0F14]">
                        {CONTACT_INFO.whatsappDisplay}
                      </span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText(CONTACT_INFO.whatsappDisplay.replace(/-/g, ''), setCopiedPhone)}
                    aria-label="Copy WhatsApp number"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/80 bg-white/55 px-3 text-xs font-semibold text-[#6E0F14]/80 ring-1 ring-[#8B1518]/10 transition-all duration-200 hover:bg-white hover:text-[#6E0F14] hover:ring-[#8B1518]/28 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#8B1518]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                {/* Balanced 2-column social footer inside glass ledger */}
                <div className="grid grid-cols-2 divide-x divide-[#8B1518]/10">
                  <a
                    href={CONTACT_INFO.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between px-4 py-3.5 text-[14px] font-semibold text-[#1A1412] transition-colors duration-200 hover:bg-white/40 hover:text-[#6E0F14] sm:px-5"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4 text-[#A31B24] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>

                  <a
                    href={CONTACT_INFO.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between px-4 py-3.5 text-[14px] font-semibold text-[#1A1412] transition-colors duration-200 hover:bg-white/40 hover:text-[#6E0F14] sm:px-5"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-4 w-4 text-[#A31B24] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>

            <p
              className="mt-5 text-xs font-medium tracking-[0.005em] text-[#5A514C]"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              {CONTACT_INFO.location} · {CONTACT_INFO.availability}
            </p>
          </motion.div>

          {/* Right B2B Inquiry Card — Frosted Glass Dossier */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.52, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-7"
          >
            {/* Optical glass-refraction accents behind the frosted card (sharp outside, blurred through the glass) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 -right-6 h-24 w-24 rounded-full bg-gradient-to-br from-[#B4212B]/85 via-[#8B1518]/80 to-[#5E0C10]/85 shadow-[0_14px_30px_-10px_rgba(110,15,20,0.45)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 -left-6 h-24 w-24 rounded-full bg-gradient-to-tr from-[#8B1518]/65 via-[#C45C5F]/45 to-[#E6C2A3]/55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 -bottom-4 h-10 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(110, 15, 20, 0.22) 0%, transparent 72%)',
              }}
            />

            <div
              className="relative overflow-hidden rounded-[28px] border border-white/90 bg-gradient-to-br from-white/78 via-[#FBF7F2]/56 to-white/44 p-6 ring-1 ring-[#8B1518]/14 backdrop-blur-2xl backdrop-saturate-[1.5] shadow-[inset_0_1px_1px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(110,15,20,0.06),0_32px_72px_-24px_rgba(110,15,20,0.28),0_12px_28px_-14px_rgba(110,15,20,0.12)] sm:p-7 md:p-9"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              {/* Delicate frosted glass specular sheen & top bevel accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent opacity-95"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-16 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#A31B24]/40 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 -left-20 h-72 w-96 -rotate-12 bg-gradient-to-br from-white/70 via-white/18 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-gradient-to-tl from-white/45 via-white/12 to-transparent"
              />

              <div className="relative z-10">
                <AnimatePresence mode="wait" initial={false}>
                  {submitted ? (
                    <motion.div
                      key="confirmation"
                      data-testid="inquiry-confirmation"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      {/* Header lockup */}
                      <div className="flex flex-col gap-4 border-b border-[#8B1518]/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4 sm:items-center">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A31B24] via-[#8B1518] to-[#5E0C10] text-[#F7F2EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_24px_-8px_rgba(110,15,20,0.58)]">
                            <Check className="h-5 w-5" strokeWidth={2.5} />
                          </div>
                          <div className="min-w-0">
                            <h3
                              className="uppercase tracking-tight text-[#6E0F14]"
                              style={{
                                fontFamily: 'var(--font-barlow-condensed)',
                                fontSize: 'clamp(1.65rem, 2.3vw, 2rem)',
                                fontWeight: 800,
                                lineHeight: 0.98,
                              }}
                            >
                              {emailStatus === 'sent' ? 'Project brief sent' : 'Inquiry brief prepared'}
                            </h3>
                            <p className="mt-1 text-xs font-medium leading-relaxed text-[#5A514C]">
                              {emailStatus === 'sent' ? (
                                <>
                                  Delivered to <span className="font-semibold text-[#1A1412]">{CONTACT_INFO.email}</span> for <span className="font-semibold text-[#1A1412]">{submitted.company}</span>.
                                </>
                              ) : emailStatus === 'needs_activation' ? (
                                <>
                                  One-time activation link sent to <span className="font-semibold text-[#1A1412]">{CONTACT_INFO.email}</span> · Or send directly via Gmail / WhatsApp below.
                                </>
                              ) : emailStatus === 'error' ? (
                                <>
                                  Auto-send unavailable right now · Use Send via Gmail or WhatsApp below to deliver directly.
                                </>
                              ) : (
                                <>
                                  Saved locally for <span className="font-semibold text-[#1A1412]">{submitted.company}</span> · Send via Gmail or WhatsApp to finalize directly.
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Clean editorial glass dossier summary */}
                      <dl className="space-y-4 text-sm">
                        <div className="grid gap-4 border-b border-[#8B1518]/10 pb-4 sm:grid-cols-2 sm:gap-6">
                          <div className="min-w-0">
                            <dt className="text-[11px] font-semibold tracking-wide text-[#6E0F14]/70">
                              Name
                            </dt>
                            <dd className="mt-1 truncate text-[15px] font-semibold text-[#1A1412]">
                              {submitted.name}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[11px] font-semibold tracking-wide text-[#6E0F14]/70">
                              Company
                            </dt>
                            <dd className="mt-1 truncate text-[15px] font-semibold text-[#1A1412]">
                              {submitted.company}
                            </dd>
                          </div>
                        </div>

                        <div className="grid gap-4 pb-1 sm:grid-cols-2 sm:gap-6">
                          <div className="min-w-0">
                            <dt className="text-[11px] font-semibold tracking-wide text-[#6E0F14]/70">
                              Email
                            </dt>
                            <dd className="mt-1 break-all font-medium text-[#1A1412]">
                              {submitted.email}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[11px] font-semibold tracking-wide text-[#6E0F14]/70">
                              Budget
                            </dt>
                            <dd className="mt-1 font-medium tabular-nums text-[#1A1412]">
                              {submitted.budget}
                            </dd>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-white/80 bg-gradient-to-r from-[#8B1518]/[0.07] via-white/55 to-[#8B1518]/[0.04] px-4 py-3 ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                          <dt className="text-[11px] font-semibold tracking-wide text-[#6E0F14]/80">
                            Service
                          </dt>
                          <dd className="text-[15px] font-bold text-[#8B1518]">
                            {submitted.service}
                          </dd>
                        </div>

                        <div className="pt-1">
                          <dt className="text-[11px] font-semibold tracking-wide text-[#6E0F14]/70">
                            Goal
                          </dt>
                          <dd className="mt-1.5 text-[14px] leading-relaxed text-[#2F2825]">
                            {submitted.goal}
                          </dd>
                        </div>
                      </dl>

                      {/* Balanced single-row primary actions */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <a
                          href={buildInquiryGmailUrl(submitted, CONTACT_INFO.email)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#A11A21] via-[#8B1518] to-[#650D11] px-5 py-2.5 text-sm font-semibold text-[#F7F2EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_14px_28px_-10px_rgba(110,15,20,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#8B1518] hover:to-[#560A0D] active:translate-y-0 whitespace-nowrap shrink-0"
                        >
                          <Send className="h-4 w-4" />
                          Send via Gmail
                        </a>

                        <a
                          href={buildInquiryWhatsAppUrl(submitted, CONTACT_INFO.whatsappNumber)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#8B1518]/20 bg-white/65 px-5 py-2.5 text-sm font-semibold text-[#6E0F14] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_16px_-10px_rgba(110,15,20,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8B1518]/45 hover:bg-white/90 whitespace-nowrap shrink-0"
                        >
                          <MessageCircle className="h-4 w-4 text-[#A31B24]" />
                          Send via WhatsApp
                        </a>

                        <button
                          type="button"
                          onClick={() => copyText(buildInquiryBriefText(submitted), setCopiedBrief)}
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/85 bg-white/50 px-4 py-2.5 text-sm font-medium text-[#3A3330] ring-1 ring-[#8B1518]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/80 hover:text-[#6E0F14] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedBrief ? (
                            <Check className="h-4 w-4 text-[#8B1518]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                          {copiedBrief ? 'Brief Copied' : 'Copy Brief'}
                        </button>
                      </div>

                      {/* Clean reset footer line + Mail app fallback */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#8B1518]/10 pt-4">
                        <a
                          href={buildInquiryMailto(submitted, CONTACT_INFO.email)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A514C] transition-colors duration-200 hover:text-[#6E0F14] whitespace-nowrap shrink-0"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Open default Mail app
                        </a>

                        <button
                          type="button"
                          onClick={handleResetInquiry}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E0F14]/80 transition-colors duration-200 hover:text-[#6E0F14] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Submit Another Inquiry
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      noValidate
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-5"
                    >
                      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5 border-b border-[#8B1518]/12 pb-4">
                        <h3
                          className="uppercase tracking-tight text-[#6E0F14]"
                          style={{
                            fontFamily: 'var(--font-barlow-condensed)',
                            fontSize: 'clamp(1.6rem, 2.2vw, 1.95rem)',
                            fontWeight: 800,
                            lineHeight: 0.98,
                          }}
                        >
                          Project Scope Brief
                        </h3>
                        <span className="text-xs font-semibold text-[#A31B24]">
                          Direct response within 1 business day
                        </span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                        <div>
                          <label htmlFor="inquiry-name" className="block text-xs font-bold text-[#6E0F14]">
                            Full Name <span className="text-[#A31B24]">*</span>
                          </label>
                          <input
                            ref={nameInputRef}
                            id="inquiry-name"
                            type="text"
                            autoComplete="name"
                            value={values.name}
                            onChange={(e) => handleFieldChange('name', e.target.value)}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? 'error-name' : undefined}
                            placeholder="Ayesha Malik"
                            className="mt-1.5 w-full rounded-xl border border-white/85 bg-white/55 px-3.5 py-2.5 text-sm text-[#1A1412] ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_2px_rgba(110,15,20,0.05),0_1px_0_rgba(255,255,255,0.8)] placeholder:text-[#8E847E] transition-all duration-200 hover:bg-white/70 hover:ring-[#8B1518]/22 focus:border-[#8B1518]/50 focus:bg-white/88 focus:outline-none focus:ring-4 focus:ring-[#8B1518]/10"
                          />
                          {errors.name && (
                            <p id="error-name" role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                              {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="inquiry-email" className="block text-xs font-bold text-[#6E0F14]">
                            Work Email <span className="text-[#A31B24]">*</span>
                          </label>
                          <input
                            id="inquiry-email"
                            type="email"
                            autoComplete="email"
                            value={values.email}
                            onChange={(e) => handleFieldChange('email', e.target.value)}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'error-email' : undefined}
                            placeholder="you@company.com"
                            className="mt-1.5 w-full rounded-xl border border-white/85 bg-white/55 px-3.5 py-2.5 text-sm text-[#1A1412] ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_2px_rgba(110,15,20,0.05),0_1px_0_rgba(255,255,255,0.8)] placeholder:text-[#8E847E] transition-all duration-200 hover:bg-white/70 hover:ring-[#8B1518]/22 focus:border-[#8B1518]/50 focus:bg-white/88 focus:outline-none focus:ring-4 focus:ring-[#8B1518]/10"
                          />
                          {errors.email && (
                            <p id="error-email" role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                              {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="inquiry-company" className="block text-xs font-bold text-[#6E0F14]">
                          Company / Brand <span className="text-[#A31B24]">*</span>
                        </label>
                        <input
                          id="inquiry-company"
                          type="text"
                          autoComplete="organization"
                          value={values.company}
                          onChange={(e) => handleFieldChange('company', e.target.value)}
                          aria-invalid={Boolean(errors.company)}
                          aria-describedby={errors.company ? 'error-company' : undefined}
                          placeholder="Your company or brand name"
                          className="mt-1.5 w-full rounded-xl border border-white/85 bg-white/55 px-3.5 py-2.5 text-sm text-[#1A1412] ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_2px_rgba(110,15,20,0.05),0_1px_0_rgba(255,255,255,0.8)] placeholder:text-[#8E847E] transition-all duration-200 hover:bg-white/70 hover:ring-[#8B1518]/22 focus:border-[#8B1518]/50 focus:bg-white/88 focus:outline-none focus:ring-4 focus:ring-[#8B1518]/10"
                        />
                        {errors.company && (
                          <p id="error-company" role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                            {errors.company}
                          </p>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                        <div>
                          <label htmlFor="inquiry-service" className="block text-xs font-bold text-[#6E0F14]">
                            Service Needed
                          </label>
                          <div className="relative mt-1.5">
                            <select
                              id="inquiry-service"
                              value={values.service}
                              onChange={(e) => handleFieldChange('service', e.target.value)}
                              className="w-full appearance-none rounded-xl border border-white/85 bg-white/55 py-2.5 pl-3.5 pr-10 text-sm font-medium text-[#1A1412] ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_2px_rgba(110,15,20,0.05),0_1px_0_rgba(255,255,255,0.8)] transition-all duration-200 hover:bg-white/70 hover:ring-[#8B1518]/22 focus:border-[#8B1518]/50 focus:bg-white/88 focus:outline-none focus:ring-4 focus:ring-[#8B1518]/10 cursor-pointer"
                            >
                              {SERVICE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt} className="bg-white text-[#1A1412]">
                                  {opt}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#8B1518]/70"
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="inquiry-budget" className="block text-xs font-bold text-[#6E0F14]">
                            Budget Range
                          </label>
                          <div className="relative mt-1.5">
                            <select
                              id="inquiry-budget"
                              value={values.budget}
                              onChange={(e) => handleFieldChange('budget', e.target.value)}
                              className="w-full appearance-none rounded-xl border border-white/85 bg-white/55 py-2.5 pl-3.5 pr-10 text-sm font-medium tabular-nums text-[#1A1412] ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_2px_rgba(110,15,20,0.05),0_1px_0_rgba(255,255,255,0.8)] transition-all duration-200 hover:bg-white/70 hover:ring-[#8B1518]/22 focus:border-[#8B1518]/50 focus:bg-white/88 focus:outline-none focus:ring-4 focus:ring-[#8B1518]/10 cursor-pointer"
                            >
                              {BUDGET_OPTIONS.map((opt) => (
                                <option key={opt} value={opt} className="bg-white text-[#1A1412]">
                                  {opt}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#8B1518]/70"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="inquiry-goal" className="block text-xs font-bold text-[#6E0F14]">
                          Project Goal <span className="text-[#A31B24]">*</span>
                        </label>
                        <textarea
                          id="inquiry-goal"
                          rows={4}
                          value={values.goal}
                          onChange={(e) => handleFieldChange('goal', e.target.value)}
                          aria-invalid={Boolean(errors.goal)}
                          aria-describedby={errors.goal ? 'error-goal' : undefined}
                          placeholder="Briefly describe what you are building, current bottlenecks, and target timeline."
                          className="mt-1.5 w-full resize-none rounded-xl border border-white/85 bg-white/55 px-3.5 py-2.5 text-sm leading-relaxed text-[#1A1412] ring-1 ring-[#8B1518]/12 shadow-[inset_0_1px_2px_rgba(110,15,20,0.05),0_1px_0_rgba(255,255,255,0.8)] placeholder:text-[#8E847E] transition-all duration-200 hover:bg-white/70 hover:ring-[#8B1518]/22 focus:border-[#8B1518]/50 focus:bg-white/88 focus:outline-none focus:ring-4 focus:ring-[#8B1518]/10"
                        />
                        {errors.goal && (
                          <p id="error-goal" role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                            {errors.goal}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#8B1518]/10 pt-5">
                        <p className="text-xs font-medium text-[#5A514C]">
                          No spam — direct founder-to-founder reply.
                        </p>
                        <button
                          type="submit"
                          disabled={isSending}
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-br from-[#A11A21] via-[#8B1518] to-[#650D11] px-6 py-2.5 text-sm font-semibold text-[#F7F2EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_14px_28px_-10px_rgba(110,15,20,0.62)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#8B1518] hover:to-[#560A0D] active:translate-y-0 disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isSending ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              Send Project Brief
                              <Send className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quiet editorial bottom footer bar */}
        <div
          className="mt-20 flex flex-col gap-4 border-t border-[#8B1518]/18 pt-8 text-xs font-medium text-[#5A514C] sm:flex-row sm:items-center sm:justify-between"
          style={{ fontFamily: 'var(--font-jakarta)' }}
        >
          <p>© {new Date().getFullYear()} Samra Razzaq. All rights reserved.</p>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            <a
              href="#disciplines"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('disciplines');
              }}
              className="transition-colors hover:text-[#8B1518]"
            >
              Disciplines
            </a>
            <a
              href="#case-studies"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('case-studies');
              }}
              className="transition-colors hover:text-[#8B1518]"
            >
              Case Studies
            </a>
            <a
              href="#process"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('process');
              }}
              className="transition-colors hover:text-[#8B1518]"
            >
              Process
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="transition-colors hover:text-[#8B1518]"
            >
              About
            </a>
          </nav>
        </div>
      </div>

      <ConsultationModal
        isOpen={consultOpen}
        defaultService={selectedService}
        onClose={() => setConsultOpen(false)}
      />
    </footer>
  );
}
