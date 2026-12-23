import { useState, useEffect, useRef } from 'react';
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
      className="relative z-10 bg-[#0A0A0C]/72 px-6 pt-24 pb-12 md:px-10 md:pt-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left Conversion Pitch & Direct Links */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#10B981]">
              Start a Conversation
            </p>
            <h2
              className="mt-3 font-display font-semibold tracking-tight text-[#F5F5F7]"
              style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.85rem)', lineHeight: 1.1 }}
            >
              Ready to build a system that actually converts?
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#A1A1AA] md:text-base">
              Pick a meeting time for a discovery call or message directly on WhatsApp for a fast response on scope, timeline, and pricing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setConsultOpen(true)}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-md bg-[#10B981] px-5 py-3 text-sm font-semibold text-[#041A12] transition-colors hover:bg-[#34D399] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                Schedule a Consultation
              </button>

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-white/15 bg-[#16161C]/90 px-5 py-3 text-sm font-medium text-[#F5F5F7] transition-colors hover:border-[#10B981]/60 hover:text-[#34D399] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#10B981]" />
                WhatsApp Direct
              </a>
            </div>

            {/* Direct links ledger */}
            <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
              <div className="flex items-center justify-between gap-4 py-4">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex min-w-0 items-center gap-2.5 text-[#F5F5F7] transition-colors hover:text-[#34D399]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#10B981]" />
                  <span className="truncate">{CONTACT_INFO.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(CONTACT_INFO.email, setCopiedEmail)}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F5F5F7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" />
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
                  className="inline-flex min-w-0 items-center gap-2.5 text-[#F5F5F7] transition-colors hover:text-[#34D399]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#10B981]" />
                  <span className="font-mono tabular-nums">{CONTACT_INFO.whatsappDisplay}</span>
                  <span className="text-xs text-[#8E8E98]">WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyText(CONTACT_INFO.whatsappDisplay.replace(/-/g, ''), setCopiedPhone)}
                  aria-label="Copy WhatsApp number"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F5F5F7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" />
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
                className="flex items-center justify-between py-4 text-[#D4D4D8] transition-colors hover:text-[#F5F5F7]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4 text-[#8E8E98]" />
              </a>

              <a
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-4 text-[#D4D4D8] transition-colors hover:text-[#F5F5F7]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4 text-[#8E8E98]" />
              </a>
            </div>

            <p className="mt-6 text-xs text-[#8E8E98]">
              {CONTACT_INFO.location} · {CONTACT_INFO.availability}
            </p>
          </div>

          {/* Right B2B Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-xl p-6 md:p-8">
              {submitted ? (
                <div data-testid="inquiry-confirmation" className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#10B981]/15 text-[#10B981]">
                      <Check className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F5F5F7]">
                        Inquiry brief prepared
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">
                        Saved locally for {submitted.company} · Send via email to finalize directly.
                      </p>
                    </div>
                  </div>

                  <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="text-[#8E8E98]">Name</dt>
                      <dd className="col-span-2 text-[#F5F5F7]">{submitted.name}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="text-[#8E8E98]">Email</dt>
                      <dd className="col-span-2 break-all text-[#F5F5F7]">{submitted.email}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="text-[#8E8E98]">Company</dt>
                      <dd className="col-span-2 text-[#F5F5F7]">{submitted.company}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="text-[#8E8E98]">Service</dt>
                      <dd className="col-span-2 text-[#34D399]">{submitted.service}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="text-[#8E8E98]">Budget</dt>
                      <dd className="col-span-2 text-[#F5F5F7]">{submitted.budget}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 py-3">
                      <dt className="text-[#8E8E98]">Goal</dt>
                      <dd className="col-span-2 leading-relaxed text-[#D4D4D8]">{submitted.goal}</dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildInquiryMailto(submitted)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-[#041A12] transition-colors hover:bg-[#34D399]"
                    >
                      <Send className="h-4 w-4" />
                      Send via Email
                    </a>

                    <a
                      href={buildInquiryWhatsAppUrl(submitted, CONTACT_INFO.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-2.5 text-sm font-medium text-[#34D399] transition-colors hover:bg-[#10B981]/20"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send via WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={() => copyText(buildInquiryBriefText(submitted), setCopiedBrief)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F7] transition-colors hover:border-white/30 cursor-pointer"
                    >
                      {copiedBrief ? <Check className="h-4 w-4 text-[#10B981]" /> : <Copy className="h-4 w-4" />}
                      {copiedBrief ? 'Brief Copied' : 'Copy Brief'}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetInquiry}
                      className="ml-auto text-sm font-medium text-[#A1A1AA] transition-colors hover:text-[#F5F5F7] cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inquiry-name" className="block text-xs font-medium text-[#D4D4D8]">
                        Full Name <span className="text-[#10B981]">*</span>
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
                        className="mt-2 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6B6B75] transition-colors focus:border-[#10B981]"
                      />
                      {errors.name && (
                        <p id="error-name" role="alert" className="mt-1.5 text-xs text-rose-400">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inquiry-email" className="block text-xs font-medium text-[#D4D4D8]">
                        Work Email <span className="text-[#10B981]">*</span>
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
                        className="mt-2 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6B6B75] transition-colors focus:border-[#10B981]"
                      />
                      {errors.email && (
                        <p id="error-email" role="alert" className="mt-1.5 text-xs text-rose-400">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inquiry-company" className="block text-xs font-medium text-[#D4D4D8]">
                      Company / Brand <span className="text-[#10B981]">*</span>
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
                      className="mt-2 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6B6B75] transition-colors focus:border-[#10B981]"
                    />
                    {errors.company && (
                      <p id="error-company" role="alert" className="mt-1.5 text-xs text-rose-400">
                        {errors.company}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inquiry-service" className="block text-xs font-medium text-[#D4D4D8]">
                        Service Needed
                      </label>
                      <select
                        id="inquiry-service"
                        value={values.service}
                        onChange={(e) => handleFieldChange('service', e.target.value)}
                        className="mt-2 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] transition-colors focus:border-[#10B981]"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#111115] text-[#F5F5F7]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="inquiry-budget" className="block text-xs font-medium text-[#D4D4D8]">
                        Budget Range
                      </label>
                      <select
                        id="inquiry-budget"
                        value={values.budget}
                        onChange={(e) => handleFieldChange('budget', e.target.value)}
                        className="mt-2 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] transition-colors focus:border-[#10B981]"
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#111115] text-[#F5F5F7]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inquiry-goal" className="block text-xs font-medium text-[#D4D4D8]">
                      Project Goal <span className="text-[#10B981]">*</span>
                    </label>
                    <textarea
                      id="inquiry-goal"
                      rows={4}
                      value={values.goal}
                      onChange={(e) => handleFieldChange('goal', e.target.value)}
                      aria-invalid={Boolean(errors.goal)}
                      aria-describedby={errors.goal ? 'error-goal' : undefined}
                      placeholder="Briefly describe what you are building, current bottlenecks, and target timeline."
                      className="mt-2 w-full resize-none rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6B6B75] transition-colors focus:border-[#10B981]"
                    />
                    {errors.goal && (
                      <p id="error-goal" role="alert" className="mt-1.5 text-xs text-rose-400">
                        {errors.goal}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#8E8E98]">
                      Direct response within 1 business day.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#F5F5F7] px-6 py-2.5 text-sm font-semibold text-[#0A0A0C] transition-colors hover:bg-[#10B981] hover:text-[#041A12] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Send Project Brief
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Quiet bottom footer bar */}
        <div className="mt-20 flex flex-col gap-4 border-t border-white/[0.08] pt-8 text-xs text-[#8E8E98] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Samra Razzaq. All rights reserved.</p>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            <a
              href="#disciplines"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('disciplines');
              }}
              className="transition-colors hover:text-[#F5F5F7]"
            >
              Disciplines
            </a>
            <a
              href="#case-studies"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('case-studies');
              }}
              className="transition-colors hover:text-[#F5F5F7]"
            >
              Case Studies
            </a>
            <a
              href="#process"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('process');
              }}
              className="transition-colors hover:text-[#F5F5F7]"
            >
              Process
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="transition-colors hover:text-[#F5F5F7]"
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
