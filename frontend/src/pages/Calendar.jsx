import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  isSameDay,
  isSameMonth,
  isToday,
  startOfDay,
} from "date-fns";
import { useEvents, useCreateEvent, useDeleteEvent } from "../hooks/useEvents.js";
import { useAuthStore } from "../stores/authStore.js";
import PageHeader from "../components/common/PageHeader.jsx";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import Button from "../components/common/Button.jsx";
import FormField from "../components/common/FormField.jsx";
import DatePicker from "../components/common/DatePicker.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";
import { useOverlay } from "../hooks/useOverlay.js";
import { EVENT_ICONS, iconTint, prettyTime } from "../components/calendar/eventMeta.js";

const SectionLabel = ({ children }) => (
  <p className="text-[10px] font-bold uppercase tracking-widest text-content-faint mb-2 px-1">
    {children}
  </p>
);

const EventCard = ({ event, onDelete, currentUserId }) => {
  const Icon = EVENT_ICONS[event.icon] || CalendarIcon;
  const date = new Date(event.date);
  const subtitle = [format(date, "EEE"), prettyTime(event.time), event.location]
    .filter(Boolean)
    .join(" · ");
  const canDelete = (event.createdBy?._id || event.createdBy) === currentUserId;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-cosmic p-3.5 flex items-center gap-3"
    >
      <div className="text-center w-10 shrink-0">
        <p className="text-[10px] font-bold uppercase text-accent leading-none">
          {format(date, "MMM")}
        </p>
        <p className="font-display text-2xl leading-tight">{format(date, "d")}</p>
      </div>
      <span
        className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${iconTint(event.icon)}`}
      >
        <Icon className="w-5 h-5" />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{event.title}</p>
        {subtitle && <p className="text-xs text-content-faint truncate">{subtitle}</p>}
        {event.note && (
          <p className="text-xs text-content-muted truncate">{event.note}</p>
        )}
        {/* {event.createdBy?.name && (
          <p className="text-[10px] text-content-faint mt-0.5">
            added by {event.createdBy.name}
          </p>
        )} */}
      </div>
      {canDelete && (
        <button
          onClick={() => onDelete(event._id)}
          aria-label={`Delete ${event.title}`}
          className="p-2 rounded-full hover:bg-red-400/10 text-content-faint hover:text-red-400 shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
};

const ListView = ({ events, onDelete, currentUserId }) => {
  const today = startOfDay(new Date());
  const upcoming = events.filter((e) => new Date(e.date) >= today);
  const past = events.filter((e) => new Date(e.date) < today).reverse();

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title="Nothing planned yet"
        subtitle="Add your first date to the calendar."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Upcoming</SectionLabel>
        {upcoming.length > 0 ? (
          <div className="space-y-3">
            {upcoming.map((e) => (
              <EventCard
                key={e._id}
                event={e}
                onDelete={onDelete}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-content-muted px-1">
            Nothing coming up — plan something sweet.
          </p>
        )}
      </div>
      {past.length > 0 && (
        <div className="opacity-70">
          <SectionLabel>Past</SectionLabel>
          <div className="space-y-3">
            {past.map((e) => (
              <EventCard
                key={e._id}
                event={e}
                onDelete={onDelete}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

const CalendarView = ({ events, onDelete, currentUserId, selected, onSelect }) => {
  const [month, setMonth] = useState(() => startOfMonth(selected || new Date()));

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month)),
        end: endOfWeek(endOfMonth(month)),
      }),
    [month],
  );

  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((e) => {
      const key = format(new Date(e.date), "yyyy-MM-dd");
      map.set(key, [...(map.get(key) || []), e]);
    });
    return map;
  }, [events]);

  const dayEvents = eventsByDay.get(format(selected, "yyyy-MM-dd")) || [];

  return (
    <div className="space-y-5">
      <div className="card-cosmic p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-lg">{format(month, "MMMM yyyy")}</h3>
          <div className="flex gap-1">
            <button
              onClick={() => setMonth((m) => addMonths(m, -1))}
              aria-label="Previous month"
              className="p-1.5 rounded-full hover:bg-accent/15"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMonth((m) => addMonths(m, 1))}
              aria-label="Next month"
              className="p-1.5 rounded-full hover:bg-accent/15"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((d, i) => (
            <span
              key={i}
              className="text-center text-[10px] font-bold text-content-faint py-1"
            >
              {d}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1">
          {days.map((day) => {
            const inMonth = isSameMonth(day, month);
            const isSelected = isSameDay(day, selected);
            const hasEvents = eventsByDay.has(format(day, "yyyy-MM-dd"));
            return (
              <button
                key={day.toISOString()}
                onClick={() => {
                  onSelect(day);
                  if (!inMonth) setMonth(startOfMonth(day));
                }}
                className={`relative h-10 rounded-xl text-sm transition-colors ${
                  isSelected
                    ? "bg-gradient-to-br from-accent to-accent-2 text-white font-semibold shadow-glow-accent"
                    : isToday(day)
                      ? "text-accent font-semibold hover:bg-accent/10"
                      : inMonth
                        ? "hover:bg-accent/10"
                        : "text-content-faint/50 hover:bg-accent/5"
                }`}
              >
                {format(day, "d")}
                {hasEvents && (
                  <span
                    className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                      isSelected ? "bg-white" : "bg-accent"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <SectionLabel>{format(selected, "EEEE, MMM d")}</SectionLabel>
        {dayEvents.length > 0 ? (
          <div className="space-y-3">
            {dayEvents.map((e) => (
              <EventCard
                key={e._id}
                event={e}
                onDelete={onDelete}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-content-muted px-1">Nothing planned this day.</p>
        )}
      </div>
    </div>
  );
};

const emptyForm = {
  title: "",
  icon: "calendar",
  date: "",
  time: "",
  location: "",
  note: "",
};

const EventFormSheet = ({ isOpen, onClose, initialDate }) => {
  const panelRef = useRef(null);
  useOverlay({ isOpen, onClose, panelRef });
  const createEvent = useCreateEvent();
  const [form, setForm] = useState(emptyForm);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required("What are you two planning?")],
    date: [required("Pick a date")],
  });

  // whenever the sheet opens, seed the date field with whatever day
  // the user had selected on the calendar (falls back to empty)
  useEffect(() => {
    if (isOpen) {
      setForm({
        ...emptyForm,
        date: initialDate ? format(initialDate, "yyyy-MM-dd") : "",
      });
      clearAll();
    }
  }, [isOpen, initialDate]);

  const SelectedIcon = EVENT_ICONS[form.icon] || CalendarIcon;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    createEvent.mutate(form, {
      onSuccess: () => {
        setForm(emptyForm);
        clearAll();
        onClose();
      },
    });
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="New event"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="absolute bottom-0 inset-x-0 mx-auto w-full max-w-md card-cosmic !rounded-b-none !rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] outline-none max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              aria-hidden
              className="block mx-auto mb-4 w-10 h-1 rounded-full bg-content/15"
            />
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl">New event</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="p-2 rounded-full hover:bg-accent/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <FormField error={errors.title}>
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${iconTint(form.icon)}`}
                  >
                    <SelectedIcon className="w-5 h-5" />
                  </span>
                  <input
                    placeholder="e.g. Anniversary dinner"
                    className="input-field"
                    value={form.title}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, title: e.target.value }));
                      clearError("title");
                    }}
                  />
                </div>
              </FormField>

              <div className="flex flex-wrap gap-2">
                {Object.entries(EVENT_ICONS).map(([key, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, icon: key }))}
                    aria-label={`Icon: ${key}`}
                    aria-pressed={form.icon === key}
                    className={`w-10 h-10 rounded-xl grid place-items-center transition ${iconTint(key)} ${
                      form.icon === key
                        ? "ring-2 ring-accent scale-105"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Date" error={errors.date}>
                  <DatePicker
                    placeholder="Pick a date"
                    value={form.date}
                    onChange={(date) => {
                      setForm((f) => ({ ...f, date }));
                      clearError("date");
                    }}
                  />
                </FormField>
                <FormField label="Time (optional)">
                  <input
                    type="time"
                    className="input-field"
                    value={form.time}
                    onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                  />
                </FormField>
              </div>

              <input
                placeholder="Location (optional)"
                className="input-field"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              />
              <input
                placeholder="Note (optional)"
                className="input-field"
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              />

              <Button
                type="submit"
                disabled={createEvent.isPending}
                className="w-full !py-3"
              >
                {createEvent.isPending ? "Adding..." : "Add event"}
              </Button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

const Calendar = () => {
  const { data: events, isLoading } = useEvents();
  const deleteEvent = useDeleteEvent();
  const currentUserId = useAuthStore((s) => s.user?._id);
  const [tab, setTab] = useState("list");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const list = events || [];

  return (
    <div className="page-container">
      {/* <PageHeader title="Calendar" subtitle="Plans, together" /> */}

      <div className="relative flex rounded-full bg-surface/70 dark:bg-white/5 border border-line/40 dark:border-white/10 p-1 mb-6">
        {[
          { key: "list", label: "List" },
          { key: "calendar", label: "Calendar" },
        ].map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`relative flex-1 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              tab === key ? "text-white" : "text-content-muted"
            }`}
          >
            {tab === key && (
              <motion.span
                layoutId="calendar-tab-thumb"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-accent to-accent-2 shadow-soft"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{label}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <Loader label="Fetching our plans..." />
      ) : tab === "list" ? (
        <ListView events={list} onDelete={setDeleteId} currentUserId={currentUserId} />
      ) : (
        <CalendarView
          events={list}
          onDelete={setDeleteId}
          currentUserId={currentUserId}
          selected={selectedDate}
          onSelect={setSelectedDate}
        />
      )}

      <Button onClick={() => setFormOpen(true)} className="w-full !py-3.5 mt-6">
        <Plus className="w-4 h-4" /> Add an event
      </Button>

      <EventFormSheet
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialDate={selectedDate}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteEvent.mutate(deleteId)}
        confirmLabel="Remove"
        description="This plan will be removed from the calendar."
      />
    </div>
  );
};

export default Calendar;
