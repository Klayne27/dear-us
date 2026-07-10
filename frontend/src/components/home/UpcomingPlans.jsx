import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfDay, differenceInCalendarDays } from 'date-fns';
import { useEvents } from '../../hooks/useEvents.js';
import { EVENT_ICONS, iconTint, prettyTime } from '../calendar/eventMeta.js';

const countdown = (date) => {
  const days = differenceInCalendarDays(date, new Date());
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
};

// The next few calendar plans, surfaced on Home.
const UpcomingPlans = () => {
  const { data: events, isLoading } = useEvents();

  const upcoming = useMemo(() => {
    const today = startOfDay(new Date());
    return (events || []).filter((e) => new Date(e.date) >= today).slice(0, 3);
  }, [events]);

  if (isLoading) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2 px-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-content-faint">Future plans</p>
        <Link to="/calendar" className="flex items-center gap-1 text-xs font-semibold text-accent">
          See all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <Link to="/calendar">
          <motion.div whileHover={{ y: -2 }} className="card-cosmic p-4 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0 bg-accent/15 text-accent">
              <CalendarIcon className="w-5 h-5" />
            </span>
            <p className="text-sm text-content-muted">
              Nothing planned yet — plan something together <span className="text-accent">→</span>
            </p>
          </motion.div>
        </Link>
      ) : (
        <div className="space-y-3">
          {upcoming.map((event, i) => {
            const Icon = EVENT_ICONS[event.icon] || CalendarIcon;
            const date = new Date(event.date);
            const subtitle = [format(date, 'EEE'), prettyTime(event.time), event.location]
              .filter(Boolean)
              .join(' · ');
            return (
              <Link key={event._id} to="/calendar">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -2 }}
                  className="card-cosmic p-3 flex items-center gap-3 mb-2"
                >
                  <div className="text-center w-10 shrink-0">
                    <p className="text-[10px] font-bold uppercase text-accent leading-none">
                      {format(date, 'MMM')}
                    </p>
                    <p className="font-display text-2xl leading-tight">{format(date, 'd')}</p>
                  </div>
                  <span className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${iconTint(event.icon)}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{event.title}</p>
                    {subtitle && <p className="text-xs text-content-faint truncate">{subtitle}</p>}
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold px-2 py-1 rounded-full bg-accent/10 text-accent">
                    {countdown(date)}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingPlans;
