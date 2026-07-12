import Event from '../models/Event.js';
import User from '../models/User.js';
import { sendPushToUsers } from './webpush.js';

// "HH:mm" -> "h:mm AM/PM" (mirrors the frontend's prettyTime)
const prettyTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const hr = h % 12 || 12;
  return `${hr}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

// Push a heads-up to BOTH partners the day before a plan. Runs hourly (no
// cron dependency — same pattern as the keep-alive ping); `reminderSent` on
// the event guarantees exactly one reminder per plan, whichever hourly tick
// happens to catch it first.
const checkUpcoming = async () => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() + 1); // tomorrow 00:00 (server time)
    const end = new Date(start);
    end.setDate(end.getDate() + 1); // the day after, exclusive

    const events = await Event.find({
      date: { $gte: start, $lt: end },
      reminderSent: { $ne: true },
    });
    if (events.length === 0) return;

    const users = await User.find().select('_id');
    const userIds = users.map((u) => u._id);

    for (const event of events) {
      const when = [prettyTime(event.time), event.location].filter(Boolean).join(' · ');
      await sendPushToUsers(userIds, {
        title: 'Tomorrow 💗',
        body: `"${event.title}" is coming up tomorrow${when ? ` — ${when}` : ''}`,
        url: '/calendar',
        tag: `event-reminder-${event._id}`,
      });
      event.reminderSent = true;
      await event.save();
    }
  } catch (err) {
    console.error('event reminder check failed:', err.message);
  }
};

export const startEventReminders = () => {
  checkUpcoming(); // catch anything due right at boot
  setInterval(checkUpcoming, 60 * 60 * 1000);
  console.log("⏰ Event reminders enabled — hourly check for tomorrow's plans");
};
