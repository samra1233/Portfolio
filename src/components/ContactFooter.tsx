import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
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
  buildInquiryMailto,
  buildInquiryWhatsAppUrl,
  buildWhatsAppUrl,
  validateInquiryForm,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateInquiryForm(values);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitted(values);
    try {
      window.localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleResetInquiry = () => {
    setSubmitted(null);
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
            className="lg:col-span-5"
          >
            <p
              className="italic text-[#A31B24] select-none"
              style={{
                fontFamily: 'var(--font-script)',
                fontSize: 'clamp(1.85rem, 2.8vw, 2.45rem)',
                fontWeight: 600,
                lineHeight: 1.05,
              }}
            >
              Start a Conversation
            </p>

            <h2
              id="contact-heading"
              className="mt-2 uppercase text-[#6E0F14]"
              style={{
                fontFamily: 'var(--font-barlow-condensed)',
                fontSize: 'clamp(2.55rem, 4.7vw, 4.1rem)',
                fontWeight: 800,
                lineHeight: 0.94,
                letterSpacing: '-0.015em',
                textWrap: 'balance',
              }}
            >
              Ready to build a system that actually converts?
            </h2>

            <p
              className="mt-4 max-w-md text-[15px] leading-relaxed text-[#3A3330] md:text-base"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              Pick a meeting time for a discovery call or message directly on WhatsApp for a fast response on scope, timeline, and pricing.
            </p>

            <div
              className="mt-8 flex flex-wrap items-center gap-3"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              <button
                type="button"
                onClick={() => setConsultOpen(true)}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl bg-[#8B1518] px-5 py-3 text-sm font-semibold text-[#F7F2EB] shadow-[0_12px_26px_-10px_rgba(110,15,20,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6E0F14] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                Schedule a Consultation
              </button>

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#8B1518]/25 bg-white/85 px-5 py-3 text-sm font-semibold text-[#6E0F14] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8B1518] hover:bg-white whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#A31B24]" />
                WhatsApp Direct
              </a>
            </div>

            {/* Direct links ledger */}
            <div
              className="mt-10 divide-y divide-[#8B1518]/15 border-y border-[#8B1518]/15 text-sm"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              <div className="flex items-center justify-between gap-4 py-4">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex min-w-0 items-center gap-2.5 font-medium text-[#1A1412] transition-colors hover:text-[#8B1518]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#A31B24]" />
                  <span className="truncate">{CONTACT_INFO.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(CONTACT_INFO.email, setCopiedEmail)}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E0F14]/75 transition-colors hover:text-[#6E0F14] whitespace-nowrap shrink-0 cursor-pointer"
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

              <div className="flex items-center justify-between gap-4 py-4">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center gap-2.5 font-medium text-[#1A1412] transition-colors hover:text-[#8B1518]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#A31B24]" />
                  <span className="font-mono font-semibold tabular-nums">{CONTACT_INFO.whatsappDisplay}</span>
                  <span className="text-xs font-medium text-[#5A514C]">WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(CONTACT_INFO.whatsappDisplay.replace(/-/g, ''), setCopiedPhone)}
                  aria-label="Copy WhatsApp number"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E0F14]/75 transition-colors hover:text-[#6E0F14] whitespace-nowrap shrink-0 cursor-pointer"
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

              <a
                href={CONTACT_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-4 font-medium text-[#1A1412] transition-colors hover:text-[#8B1518]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4 text-[#A31B24] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-4 font-medium text-[#1A1412] transition-colors hover:text-[#8B1518]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4 text-[#A31B24] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            <p
              className="mt-6 text-xs font-medium text-[#5A514C]"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              {CONTACT_INFO.location} · {CONTACT_INFO.availability}
            </p>
          </motion.div>

          {/* Right B2B Inquiry Card */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.52, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div
              className="rounded-[24px] border border-[#8B1518]/15 bg-white p-6 shadow-[0_24px_60px_-20px_rgba(110,15,20,0.18)] md:p-9"
              style={{ fontFamily: 'var(--font-jakarta)' }}
            >
              {submitted ? (
                <div data-testid="inquiry-confirmation" className="space-y-6">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B1518] text-[#F7F2EB]">
                      <Check className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold tracking-tight text-[#6E0F14]">
                        Inquiry brief prepared
                      </h3>
                      <p className="text-xs font-medium text-[#5A514C]">
                        Saved locally for {submitted.company} · Send via email or WhatsApp to finalize directly.
                      </p>
                    </div>
                  </div>

                  <dl className="divide-y divide-[#8B1518]/12 border-y border-[#8B1518]/12 text-sm">
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="font-medium text-[#5A514C]">Name</dt>
                      <dd className="col-span-2 font-semibold text-[#1A1412]">{submitted.name}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="font-medium text-[#5A514C]">Email</dt>
                      <dd className="col-span-2 break-all font-medium text-[#1A1412]">{submitted.email}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="font-medium text-[#5A514C]">Company</dt>
                      <dd className="col-span-2 font-semibold text-[#1A1412]">{submitted.company}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="font-medium text-[#5A514C]">Service</dt>
                      <dd className="col-span-2 font-bold text-[#8B1518]">{submitted.service}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="font-medium text-[#5A514C]">Budget</dt>
                      <dd className="col-span-2 font-medium text-[#1A1412]">{submitted.budget}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="font-medium text-[#5A514C]">Goal</dt>
                      <dd className="col-span-2 leading-relaxed text-[#3A3330]">{submitted.goal}</dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildInquiryMailto(submitted)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#8B1518] px-5 py-2.5 text-sm font-semibold text-[#F7F2EB] transition-colors hover:bg-[#6E0F14]"
                    >
                      <Send className="h-4 w-4" />
                      Send via Email
                    </a>

                    <a
                      href={buildInquiryWhatsAppUrl(submitted, CONTACT_INFO.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8B1518]/25 bg-[#F7F2EB] px-4 py-2.5 text-sm font-semibold text-[#6E0F14] transition-colors hover:border-[#8B1518]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send via WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={() => copyText(buildInquiryBriefText(submitted), setCopiedBrief)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8B1518]/18 px-4 py-2.5 text-sm font-medium text-[#3A3330] transition-colors hover:border-[#8B1518] hover:text-[#6E0F14] cursor-pointer"
                    >
                      {copiedBrief ? <Check className="h-4 w-4 text-[#8B1518]" /> : <Copy className="h-4 w-4" />}
                      {copiedBrief ? 'Brief Copied' : 'Copy Brief'}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetInquiry}
                      className="ml-auto text-sm font-semibold text-[#6E0F14]/80 transition-colors hover:text-[#6E0F14] cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#8B1518]/12 pb-4">
                    <h3 className="text-lg font-bold tracking-tight text-[#6E0F14]">
                      Project Scope Brief
                    </h3>
                    <span className="text-xs font-semibold text-[#A31B24]">
                      Direct response within 1 business day
                    </span>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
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
                        className="mt-2 w-full rounded-xl border border-[#8B1518]/18 bg-[#F7F2EB]/65 px-3.5 py-2.5 text-sm text-[#1A1412] placeholder:text-[#8E847E] transition-colors focus:border-[#8B1518] focus:bg-white focus:outline-none"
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
                        className="mt-2 w-full rounded-xl border border-[#8B1518]/18 bg-[#F7F2EB]/65 px-3.5 py-2.5 text-sm text-[#1A1412] placeholder:text-[#8E847E] transition-colors focus:border-[#8B1518] focus:bg-white focus:outline-none"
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
                      className="mt-2 w-full rounded-xl border border-[#8B1518]/18 bg-[#F7F2EB]/65 px-3.5 py-2.5 text-sm text-[#1A1412] placeholder:text-[#8E847E] transition-colors focus:border-[#8B1518] focus:bg-white focus:outline-none"
                    />
                    {errors.company && (
                      <p id="error-company" role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.company}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inquiry-service" className="block text-xs font-bold text-[#6E0F14]">
                        Service Needed
                      </label>
                      <select
                        id="inquiry-service"
                        value={values.service}
                        onChange={(e) => handleFieldChange('service', e.target.value)}
                        className="mt-2 w-full rounded-xl border border-[#8B1518]/18 bg-[#F7F2EB]/65 px-3.5 py-2.5 text-sm text-[#1A1412] transition-colors focus:border-[#8B1518] focus:bg-white focus:outline-none"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-white text-[#1A1412]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="inquiry-budget" className="block text-xs font-bold text-[#6E0F14]">
                        Budget Range
                      </label>
                      <select
                        id="inquiry-budget"
                        value={values.budget}
                        onChange={(e) => handleFieldChange('budget', e.target.value)}
                        className="mt-2 w-full rounded-xl border border-[#8B1518]/18 bg-[#F7F2EB]/65 px-3.5 py-2.5 text-sm text-[#1A1412] transition-colors focus:border-[#8B1518] focus:bg-white focus:outline-none"
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-white text-[#1A1412]">
                            {opt}
                          </option>
                        ))}
                      </select>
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
                      className="mt-2 w-full resize-none rounded-xl border border-[#8B1518]/18 bg-[#F7F2EB]/65 px-3.5 py-2.5 text-sm text-[#1A1412] placeholder:text-[#8E847E] transition-colors focus:border-[#8B1518] focus:bg-white focus:outline-none"
                    />
                    {errors.goal && (
                      <p id="error-goal" role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.goal}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs font-medium text-[#5A514C]">
                      No spam — direct founder-to-founder reply.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#8B1518] px-6 py-2.5 text-sm font-semibold text-[#F7F2EB] shadow-[0_12px_26px_-10px_rgba(110,15,20,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6E0F14] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Send Project Brief
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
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
