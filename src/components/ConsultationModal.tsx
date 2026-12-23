import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, MessageCircle, Mail, Check } from 'lucide-react';
import {
  CONSULTATION_TIME_SLOTS,
  CONTACT_INFO,
  SERVICE_OPTIONS,
  type ServiceOption,
} from '../data/portfolioData';
import {
  CONSULTATION_STORAGE_KEY,
  buildConsultationMailto,
  buildConsultationMessage,
  buildWhatsAppUrl,
  getUpcomingConsultationDays,
  type ConsultationDetails,
} from '../utils/portfolioLogic';

interface ConsultationModalProps {
  isOpen: boolean;
  defaultService: ServiceOption;
  onClose: () => void;
}

export default function ConsultationModal({
  isOpen,
  defaultService,
  onClose,
}: ConsultationModalProps) {
  const days = useMemo(() => getUpcomingConsultationDays(6), []);

  const [selectedDayIso, setSelectedDayIso] = useState(days[0]?.iso ?? '');
  const [selectedTime, setSelectedTime] = useState<string>(CONSULTATION_TIME_SLOTS[2]);
  const [service, setService] = useState<ServiceOption>(defaultService);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<ConsultationDetails | null>(null);

  useEffect(() => {
    setService(defaultService);
  }, [defaultService]);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setConfirmed(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const activeDay = days.find((d) => d.iso === selectedDayIso) ?? days[0];

  const buildDetails = (): ConsultationDetails => ({
    dateIso: activeDay.iso,
    dateLabel: activeDay.fullLabel,
    timeSlot: selectedTime,
    service,
    name: name.trim(),
    company: company.trim(),
  });

  const handleConfirm = () => {
    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your name before confirming the meeting slot.');
      return;
    }
    setError('');
    const details = buildDetails();
    setConfirmed(details);
    try {
      window.localStorage.setItem(CONSULTATION_STORAGE_KEY, JSON.stringify(details));
    } catch {
      // Ignore storage issues
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultation-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1A0809]/70 backdrop-blur-xs p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ fontFamily: 'var(--font-jakarta)' }}
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[24px] border border-[#8B1518]/20 bg-[#F7F2EB] text-[#1A1412] shadow-[0_32px_72px_-16px_rgba(26,8,9,0.55)]"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#8B1518]/15 bg-[#F7F2EB]/95 backdrop-blur-md px-6 py-4">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#6E0F14]">
                <Calendar className="h-4 w-4 text-[#A31B24]" />
                <span id="consultation-modal-title">Schedule a Consultation</span>
              </div>

              <button
                type="button"
                aria-label="Close consultation scheduler"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#8B1518]/20 bg-white/70 text-[#6E0F14] transition-colors hover:border-[#8B1518] hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {confirmed ? (
                <div data-testid="consultation-confirmation" className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1518] text-[#F7F2EB]">
                      <Check className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#6E0F14]">
                        Meeting slot selected
                      </h3>
                      <p className="text-xs font-medium text-[#5A514C]">
                        {confirmed.dateLabel} at {confirmed.timeSlot} PKT · {confirmed.service}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#3A3330]">
                    Your consultation request is ready. Confirm directly on WhatsApp (
                    <span className="font-mono font-semibold whitespace-nowrap text-[#6E0F14]">
                      {CONTACT_INFO.whatsappDisplay}
                    </span>
                    ) or email (
                    <span className="font-semibold whitespace-nowrap text-[#6E0F14]">
                      {CONTACT_INFO.email}
                    </span>
                    ) using the links below.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        buildConsultationMessage(confirmed),
                        CONTACT_INFO.whatsappNumber,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#8B1518] px-5 py-2.5 text-sm font-semibold text-[#F7F2EB] transition-colors hover:bg-[#6E0F14]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Open WhatsApp
                    </a>
                    <a
                      href={buildConsultationMailto(confirmed, CONTACT_INFO.email)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8B1518]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#6E0F14] transition-colors hover:border-[#8B1518]"
                    >
                      <Mail className="h-4 w-4" />
                      Send Email
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmed(null)}
                      className="ml-auto text-xs font-semibold text-[#6E0F14]/80 hover:text-[#6E0F14] cursor-pointer"
                    >
                      Change time
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm leading-relaxed text-[#3A3330]">
                    Pick a convenient day and time (PKT / UTC+5), then send your slot directly via WhatsApp (
                    <span className="font-mono font-semibold whitespace-nowrap text-[#6E0F14]">
                      {CONTACT_INFO.whatsappDisplay}
                    </span>
                    ) or email.
                  </p>

                  {/* Day selector */}
                  <div>
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.06em] text-[#6E0F14]">
                      Select Day
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {days.map((day) => {
                        const active = day.iso === selectedDayIso;
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            onClick={() => setSelectedDayIso(day.iso)}
                            aria-pressed={active}
                            className={`flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer ${
                              active
                                ? 'border-[#8B1518] bg-[#8B1518] text-[#F7F2EB] shadow-sm'
                                : 'border-[#8B1518]/18 bg-white text-[#3A3330] hover:border-[#8B1518]/50 hover:text-[#6E0F14]'
                            }`}
                          >
                            <span className="text-[11px] font-semibold">{day.weekday}</span>
                            <span className="mt-0.5 text-xs font-bold tabular-nums">
                              {day.dayLabel.split(' ')[1]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time selector */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-[0.06em] text-[#6E0F14]">
                        Select Time
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#5A514C]">
                        <Clock className="h-3.5 w-3.5 text-[#A31B24]" />
                        Pakistan Time (PKT · UTC+5)
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {CONSULTATION_TIME_SLOTS.map((slot) => {
                        const active = slot === selectedTime;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedTime(slot)}
                            aria-pressed={active}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                              active
                                ? 'border-[#8B1518] bg-[#8B1518] text-[#F7F2EB] shadow-sm'
                                : 'border-[#8B1518]/18 bg-white text-[#3A3330] hover:border-[#8B1518]/50 hover:text-[#6E0F14]'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Service + Details */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="consult-name" className="block text-xs font-bold text-[#6E0F14]">
                        Your Name <span className="text-[#A31B24]">*</span>
                      </label>
                      <input
                        id="consult-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Your full name"
                        className="mt-1.5 w-full rounded-xl border border-[#8B1518]/20 bg-white px-3.5 py-2.5 text-sm text-[#1A1412] placeholder:text-[#8E847E] focus:border-[#8B1518] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="consult-company" className="block text-xs font-bold text-[#6E0F14]">
                        Company / Brand
                      </label>
                      <input
                        id="consult-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Optional"
                        className="mt-1.5 w-full rounded-xl border border-[#8B1518]/20 bg-white px-3.5 py-2.5 text-sm text-[#1A1412] placeholder:text-[#8E847E] focus:border-[#8B1518] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="consult-service" className="block text-xs font-bold text-[#6E0F14]">
                      Topic / Service
                    </label>
                    <select
                      id="consult-service"
                      value={service}
                      onChange={(e) => setService(e.target.value as ServiceOption)}
                      className="mt-1.5 w-full rounded-xl border border-[#8B1518]/20 bg-white px-3.5 py-2.5 text-sm text-[#1A1412] focus:border-[#8B1518] focus:outline-none"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-white text-[#1A1412]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  {/* Booking action buttons */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-[#8B1518]/15 pt-5">
                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#8B1518] px-4 py-2.5 text-sm font-semibold text-[#F7F2EB] transition-colors hover:bg-[#6E0F14] whitespace-nowrap cursor-pointer"
                    >
                      <Calendar className="h-4 w-4" />
                      Reserve This Slot
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        buildConsultationMessage(buildDetails()),
                        CONTACT_INFO.whatsappNumber,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#8B1518]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#6E0F14] transition-colors hover:border-[#8B1518] whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Direct WhatsApp
                    </a>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
