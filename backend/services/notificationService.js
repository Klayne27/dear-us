import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { emitToUser } from '../socket.js';
import { sendPushToUsers } from './webpush.js';

// Per-type copy + the in-app page a notification links to.
const TYPE_META = {
  timeline: { verb: 'added a milestone', url: '/timeline' },
  memory: { verb: 'added a memory', url: '/us' },
  polaroid: { verb: 'pinned a polaroid', url: '/booth' },
  letter: { verb: 'sent you a letter', url: '/letters' },
  voiceNote: { verb: 'left a voice note', url: '/voice-notes' },
  event: { verb: 'added a plan to the calendar', url: '/calendar' },
  strip: { verb: 'saved a photo-booth strip', url: '/booth' },
  idea: { verb: 'pitched a new idea', url: '/bucketlist' },
  bucketlist: { verb: 'sealed an idea into your bucketlist', url: '/bucketlist' },
  nudge: { verb: 'nudged you to heart an idea', url: '/bucketlist' },
  hearts: { verb: 'sent you hearts 💗', url: '/' },
};

// Notify everyone except the actor (a two-person site, so: the partner).
// Persists the notification, pushes it over the socket for live badges, and
// sends a Web Push so it arrives even when the app is closed. Fire-and-forget.
export const notifyPartner = async (actorId, type, title = '') => {
  try {
    const [others, actor] = await Promise.all([
      User.find({ _id: { $ne: actorId } }).select('_id'),
      User.findById(actorId).select('name avatar'),
    ]);
    if (others.length === 0) return;

    const docs = await Notification.insertMany(
      others.map((u) => ({ recipient: u._id, actor: actorId, type, title }))
    );

    docs.forEach((doc) => {
      emitToUser(doc.recipient, 'notification:new', { ...doc.toObject(), actor });
    });

    const meta = TYPE_META[type] || { verb: 'shared something', url: '/' };
    await sendPushToUsers(
      others.map((u) => u._id),
      {
        title: 'Ourverse',
        body: `${actor?.name || 'Your partner'} ${meta.verb}${title ? `: ${title}` : ''}`,
        url: meta.url,
        tag: type,
      }
    );
  } catch (err) {
    console.error('notifyPartner failed:', err.message);
  }
};
