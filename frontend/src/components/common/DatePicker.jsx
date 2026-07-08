import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval,
  addMonths, isSameDay, isSameMonth, isToday,
} from 'date-fns';
import { useOverlay } from '../../hooks/useOverlay.js';
import { cn } from '../../utils/cn.js';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const POPUP_HEIGHT = 380; // approximate, for flip-above logic

const parseValue = (v) => {
  if (!v) return null;
  const d = new Date(`${v}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
};

// Themed replacement for <input type="date">. `value` and `onChange` speak
// 'yyyy-MM-dd' strings, same as the native input. Popup renders in a portal
// (fixed position) so it never clips inside scrollable modals, and registers
// with the overlay stack so Escape closes the picker, not the modal under it.
const DatePicker = ({ value, onChange, placeholder = 'Pick a date', clearable = false, className = '', ...rest }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const triggerRef = useRef(null);
  const popupRef = useRef(null);
  const selected = parseValue(value);
  const [month, setMonth] = useState(() => startOfMonth(selected || new Date()));

  useOverlay({ isOpen: open, onClose: () => setOpen(false), panelRef: popupRef });

  const openPicker = () => {
    setMonth(startOfMonth(parseValue(value) || new Date()));
    const r = triggerRef.current.getBoundingClientRect();
    const width = Math.min(300, window.innerWidth - 16);
    const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8);
    const spaceBelow = window.innerHeight - r.bottom;
    const top = spaceBelow >= POPUP_HEIGHT ? r.bottom + 6 : Math.max(8, r.top - POPUP_HEIGHT - 6);
    setPos({ top, left, width });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!popupRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const days = useMemo(
    () => eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) }),
    [month]
  );

  const pick = (day) => {
    onChange(format(day, 'yyyy-MM-dd'));
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => (open ? setOpen(false) : openPicker())}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn('input-field flex items-center gap-2 text-left', className)}
        {...rest}
      >
        <CalendarDays className="w-4 h-4 text-accent shrink-0" />
        <span className={cn('flex-1 truncate', !selected && 'text-content-faint')}>
          {selected ? format(selected, 'MMM d, yyyy') : placeholder}
        </span>
        {clearable && selected && (
          <span
            role="button"
            aria-label="Clear date"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            className="p-1 -m-1 rounded-full hover:bg-accent/15 text-content-faint"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {createPortal(
        <AnimatePresence>
          {open && pos && (
            <motion.div
              ref={popupRef}
              tabIndex={-1}
              role="dialog"
              aria-label="Choose a date"
              initial={{ opacity: 0, scale: 0.95, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width }}
              className="card-cosmic z-[70] p-3 outline-none"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-display text-base pl-1">{format(month, 'MMMM yyyy')}</p>
                <div className="flex gap-0.5">
                  <button
                    type="button"
                    onClick={() => setMonth((m) => addMonths(m, -1))}
                    aria-label="Previous month"
                    className="p-1.5 rounded-full hover:bg-accent/15"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonth((m) => addMonths(m, 1))}
                    aria-label="Next month"
                    className="p-1.5 rounded-full hover:bg-accent/15"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7">
                {WEEKDAYS.map((d, i) => (
                  <span key={i} className="text-center text-[10px] font-bold text-content-faint py-1">{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-0.5">
                {days.map((day) => {
                  const inMonth = isSameMonth(day, month);
                  const isSelected = selected && isSameDay(day, selected);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => pick(day)}
                      className={`h-9 rounded-xl text-sm transition-colors ${
                        isSelected
                          ? 'bg-gradient-to-br from-accent to-accent-2 text-white font-semibold shadow-glow-accent'
                          : isToday(day)
                            ? 'text-accent font-semibold hover:bg-accent/10'
                            : inMonth
                              ? 'hover:bg-accent/10'
                              : 'text-content-faint/50 hover:bg-accent/5'
                      }`}
                    >
                      {format(day, 'd')}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end mt-2 pt-2 border-t border-line/40 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => pick(new Date())}
                  className="text-xs font-semibold text-accent px-2 py-1 rounded-lg hover:bg-accent/10 transition"
                >
                  Today
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default DatePicker;
