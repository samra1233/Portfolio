import type { CaseStudy, CaseStudyCategory, ServiceOption } from '../data/portfolioData';

export interface InquiryFormValues {
  name: string;
  email: string;
  company: string;
  service: ServiceOption;
  budget: string;
  goal: string;
}

export type InquiryFieldErrors = Partial<Record<keyof InquiryFormValues, string>>;

export interface InquiryValidationResult {
  isValid: boolean;
  errors: InquiryFieldErrors;
}

export interface ScrollPose {
  posX: number;
  posY: number;
  posZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  explode: number;
  scale: number;
}

export const DEFAULT_INQUIRY_EMAIL = 'bussinessworkpk@gmail.com';
export const DEFAULT_WHATSAPP_NUMBER = '923066003307';
export const INQUIRY_STORAGE_KEY = 'samra_portfolio_last_inquiry_v1';
export const CONSULTATION_STORAGE_KEY = 'samra_portfolio_last_consultation_v1';

export interface ConsultationDetails {
  dateIso: string;
  dateLabel: string;
  timeSlot: string;
  service: ServiceOption;
  name: string;
  email?: string;
  company: string;
}

export type EmailSendState = 'sent' | 'needs_activation' | 'error';

export interface EmailSendResult {
  state: EmailSendState;
  message: string;
}

export interface ConsultationDayOption {
  iso: string;
  weekday: string;
  dayLabel: string;
  fullLabel: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function filterCaseStudies(
  studies: CaseStudy[],
  category: CaseStudyCategory,
): CaseStudy[] {
  if (category === 'all') return studies;
  return studies.filter((study) => study.category === category);
}

export function validateInquiryForm(values: InquiryFormValues): InquiryValidationResult {
  const errors: InquiryFieldErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your work email.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.company.trim() || values.company.trim().length < 2) {
    errors.company = 'Please include your company or brand name.';
  }

  if (!values.goal.trim() || values.goal.trim().length < 15) {
    errors.goal = 'Share at least a short sentence describing your goal (15+ characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildInquiryBriefText(values: InquiryFormValues): string {
  return [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Company / Brand: ${values.company.trim()}`,
    `Service Needed: ${values.service}`,
    `Budget Range: ${values.budget}`,
    '',
    'Project Goal:',
    values.goal.trim(),
  ].join('\n');
}

export function buildInquiryMailto(
  values: InquiryFormValues,
  recipient: string = DEFAULT_INQUIRY_EMAIL,
): string {
  const subject = `B2B Project Inquiry — ${values.company.trim() || 'New Project'} (${values.service})`;
  const body = buildInquiryBriefText(values);
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGmailComposeUrl(
  subject: string,
  body: string,
  recipient: string = DEFAULT_INQUIRY_EMAIL,
): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildInquiryGmailUrl(
  values: InquiryFormValues,
  recipient: string = DEFAULT_INQUIRY_EMAIL,
): string {
  const subject = `B2B Project Inquiry — ${values.company.trim() || 'New Project'} (${values.service})`;
  return buildGmailComposeUrl(subject, buildInquiryBriefText(values), recipient);
}

export function buildWhatsAppUrl(
  message: string,
  phone: string = DEFAULT_WHATSAPP_NUMBER,
): string {
  const digits = phone.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildInquiryWhatsAppUrl(
  values: InquiryFormValues,
  phone: string = DEFAULT_WHATSAPP_NUMBER,
): string {
  const message = `Hi Samra, I submitted a B2B project inquiry:\n\n${buildInquiryBriefText(values)}`;
  return buildWhatsAppUrl(message, phone);
}

export function buildConsultationMessage(details: ConsultationDetails): string {
  const lines = [
    'Hi Samra, I would like to schedule a consultation call.',
    '',
    `Date: ${details.dateLabel}`,
    `Time: ${details.timeSlot} PKT (UTC+5)`,
    `Service: ${details.service}`,
  ];
  if (details.name.trim()) lines.push(`Name: ${details.name.trim()}`);
  if (details.email?.trim()) lines.push(`Email: ${details.email.trim()}`);
  if (details.company.trim()) lines.push(`Company / Brand: ${details.company.trim()}`);
  return lines.join('\n');
}

export function buildConsultationMailto(
  details: ConsultationDetails,
  recipient: string = DEFAULT_INQUIRY_EMAIL,
): string {
  const subject = `Consultation Request — ${details.dateLabel} at ${details.timeSlot} PKT (${details.service})`;
  const body = buildConsultationMessage(details);
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildConsultationGmailUrl(
  details: ConsultationDetails,
  recipient: string = DEFAULT_INQUIRY_EMAIL,
): string {
  const subject = `Consultation Request — ${details.dateLabel} at ${details.timeSlot} PKT (${details.service})`;
  return buildGmailComposeUrl(subject, buildConsultationMessage(details), recipient);
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export async function sendEmailViaFormSubmit(
  payload: Record<string, string>,
  recipient: string = DEFAULT_INQUIRY_EMAIL,
): Promise<EmailSendResult> {
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        _captcha: 'false',
        _template: 'table',
      }),
    });

    const data = (await response.json().catch(() => null)) as {
      success?: boolean | string;
      message?: string;
    } | null;

    const rawMessage = typeof data?.message === 'string' ? data.message : '';
    const lowerMessage = rawMessage.toLowerCase();

    if (
      lowerMessage.includes('activat') ||
      lowerMessage.includes('confirm') ||
      lowerMessage.includes('verify')
    ) {
      return {
        state: 'needs_activation',
        message: rawMessage || 'Form requires one-time email activation.',
      };
    }

    if (response.ok && (data?.success === true || data?.success === 'true')) {
      return {
        state: 'sent',
        message: rawMessage || 'Email sent successfully.',
      };
    }

    return {
      state: 'error',
      message: rawMessage || 'Could not deliver automatically right now.',
    };
  } catch {
    return {
      state: 'error',
      message: 'Network error while sending email.',
    };
  }
}

export function getUpcomingConsultationDays(
  count: number = 6,
  fromDate: Date = new Date(),
): ConsultationDayOption[] {
  const result: ConsultationDayOption[] = [];
  const cursor = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  cursor.setDate(cursor.getDate() + 1);

  const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const fullFmt = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  while (result.length < count) {
    // Skip Sunday (0) to focus on typical B2B availability Mon-Sat
    if (cursor.getDay() !== 0) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      result.push({
        iso: `${y}-${m}-${d}`,
        weekday: weekdayFmt.format(cursor),
        dayLabel: dayFmt.format(cursor),
        fullLabel: fullFmt.format(cursor),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

const KEYFRAMES: Array<{ at: number; pose: ScrollPose }> = [
  // Hero: right-side focal anchor, crisp architectural tension
  {
    at: 0.0,
    pose: { posX: 2.85, posY: 0.1, posZ: -0.25, rotX: 0.28, rotY: -0.48, rotZ: 0.08, explode: 0.0, scale: 0.9 },
  },
  // Core Disciplines: drift gently behind center, slightly expand layers
  {
    at: 0.24,
    pose: { posX: -1.85, posY: -0.08, posZ: -1.45, rotX: 0.55, rotY: 0.85, rotZ: -0.12, explode: 0.45, scale: 0.86 },
  },
  // Case Studies: open exploded architectural vista cleanly behind showcase
  {
    at: 0.48,
    pose: { posX: 1.75, posY: 0.28, posZ: -1.85, rotX: 0.22, rotY: 2.05, rotZ: 0.18, explode: 0.92, scale: 0.84 },
  },
  // Process Timeline: tighten into vertical precision stack on right flank
  {
    at: 0.72,
    pose: { posX: -2.15, posY: 0.05, posZ: -1.2, rotX: 0.72, rotY: 3.1, rotZ: 0.0, explode: 0.28, scale: 0.84 },
  },
  // About & Contact: serene balanced framing visible behind footer
  {
    at: 1.0,
    pose: { posX: 2.45, posY: 0.2, posZ: -1.15, rotX: 0.3, rotY: 4.1, rotZ: -0.06, explode: 0.18, scale: 0.88 },
  },
];

export function computeScrollPose(scrollProgress: number, isMobile = false): ScrollPose {
  const p = clamp01(scrollProgress);

  let from = KEYFRAMES[0];
  let to = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (p >= KEYFRAMES[i].at && p <= KEYFRAMES[i + 1].at) {
      from = KEYFRAMES[i];
      to = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, to.at - from.at);
  const t = smoothstep(clamp01((p - from.at) / span));

  const mobileFactorX = isMobile ? 0.22 : 1.0;
  const mobileScale = isMobile ? 0.62 : 1.0;
  const mobileOffsetZ = isMobile ? -1.4 : 0.0;
  const mobileOffsetY = isMobile ? 0.45 : 0.0;

  return {
    posX: lerp(from.pose.posX, to.pose.posX, t) * mobileFactorX,
    posY: lerp(from.pose.posY, to.pose.posY, t) + mobileOffsetY,
    posZ: lerp(from.pose.posZ, to.pose.posZ, t) + mobileOffsetZ,
    rotX: lerp(from.pose.rotX, to.pose.rotX, t),
    rotY: lerp(from.pose.rotY, to.pose.rotY, t),
    rotZ: lerp(from.pose.rotZ, to.pose.rotZ, t),
    explode: lerp(from.pose.explode, to.pose.explode, t),
    scale: lerp(from.pose.scale, to.pose.scale, t) * mobileScale,
  };
}
