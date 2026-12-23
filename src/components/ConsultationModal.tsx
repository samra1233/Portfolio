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
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-white/12 bg-[#111115] shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#111115] px-6 py-4">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#F5F5F7]">
                <Calendar className="h-4 w-4 text-[#10B981]" />
                <span id="consultation-modal-title" className="font-display font-semibold">
                  Schedule a Consultation
                </span>
              </div>

              <button
                type="button"
                aria-label="Close consultation scheduler"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-[#D4D4D8] transition-colors hover:border-white/30 hover:text-[#F5F5F7] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {confirmed ? (
                <div data-testid="consultation-confirmation" className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#10B981]/15 text-[#10B981]">
                      <Check className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                        Meeting slot selected
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">
                        {confirmed.dateLabel} at {confirmed.timeSlot} PKT · {confirmed.service}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#D4D4D8]">
                    Your consultation request is ready. Confirm directly on WhatsApp (<span className="font-mono whitespace-nowrap text-[#F5F5F7]">{CONTACT_INFO.whatsappDisplay}</span>) or email (<span className="whitespace-nowrap text-[#F5F5F7]">{CONTACT_INFO.email}</span>) using the links below.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        buildConsultationMessage(confirmed),
                        CONTACT_INFO.whatsappNumber,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-[#041A12] transition-colors hover:bg-[#34D399]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Open WhatsApp
                    </a>
                    <a
                      href={buildConsultationMailto(confirmed, CONTACT_INFO.email)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F5F5F7] transition-colors hover:border-white/30"
                    >
                      <Mail className="h-4 w-4" />
                      Send Email
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmed(null)}
                      className="ml-auto text-xs font-medium text-[#A1A1AA] hover:text-[#F5F5F7] cursor-pointer"
                    >
                      Change time
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    Pick a convenient day and time (PKT / UTC+5), then send your slot directly via WhatsApp (<span className="font-mono whitespace-nowrap text-[#D4D4D8]">{CONTACT_INFO.whatsappDisplay}</span>) or email.
                  </p>

                  {/* Day selector */}
                  <div>
                    <p className="mb-2.5 text-xs font-medium text-[#D4D4D8]">Select Day</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {days.map((day) => {
                        const active = day.iso === selectedDayIso;
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            onClick={() => setSelectedDayIso(day.iso)}
                            aria-pressed={active}
                            className={`flex flex-col items-center rounded-md border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                              active
                                ? 'border-[#10B981] bg-[#10B981]/15 text-[#F5F5F7]'
                                : 'border-white/10 bg-[#0A0A0C] text-[#A1A1AA] hover:border-white/25 hover:text-[#F5F5F7]'
                            }`}
                          >
                            <span className="text-[11px] font-medium">{day.weekday}</span>
                            <span className="mt-0.5 text-xs font-semibold tabular-nums">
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
                      <span className="font-medium text-[#D4D4D8]">Select Time</span>
                      <span className="inline-flex items-center gap-1 text-[#8E8E98]">
                        <Clock className="h-3.5 w-3.5" />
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
                            className={`rounded-md border px-3 py-2.5 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                              active
                                ? 'border-[#10B981] bg-[#10B981] text-[#041A12] font-semibold'
                                : 'border-white/10 bg-[#0A0A0C] text-[#D4D4D8] hover:border-white/25'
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
                      <label htmlFor="consult-name" className="block text-xs font-medium text-[#D4D4D8]">
                        Your Name <span className="text-[#10B981]">*</span>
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
                        className="mt-1.5 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6B6B75] focus:border-[#10B981]"
                      />
                    </div>
                    <div>
                      <label htmlFor="consult-company" className="block text-xs font-medium text-[#D4D4D8]">
                        Company / Brand
                      </label>
                      <input
                        id="consult-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Optional"
                        className="mt-1.5 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6B6B75] focus:border-[#10B981]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="consult-service" className="block text-xs font-medium text-[#D4D4D8]">
                      Topic / Service
                    </label>
                    <select
                      id="consult-service"
                      value={service}
                      onChange={(e) => setService(e.target.value as ServiceOption)}
                      className="mt-1.5 w-full rounded-md border border-white/12 bg-[#0A0A0C] px-3.5 py-2.5 text-sm text-[#F5F5F7] focus:border-[#10B981]"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#111115] text-[#F5F5F7]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs text-rose-400">
                      {error}
                    </p>
                  )}

                  {/* Booking action buttons */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#041A12] transition-colors hover:bg-[#34D399] whitespace-nowrap cursor-pointer"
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
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md border border-white/15 bg-[#16161C] px-4 py-2.5 text-sm font-medium text-[#F5F5F7] transition-colors hover:border-white/30 whitespace-nowrap"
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
