import Notification from '../models/Notification.js';
import User from '../models/User.js';
import PushSubscription from '../models/PushSubscription.js';
import { emitToUser } from '../socket.js';
import { isPushEnabled, sendPush } from './webpush.js';

// Per-type copy + the in-app page a notification links to.
const TYPE_META = {
  timeline: { verb: 'added a milestone', url: '/timeline' },
  memory: { verb: 'added a memory', url: '/memories' },
  polaroid: { verb: 'pinned a polaroid', url: '/booth' },
  letter: { verb: 'sent you a letter', url: '/letters' },
  voiceNote: { verb: 'left a voice note', url: '/voice-notes' },
  event: { verb: 'added a plan to the calendar', url: '/calendar' },
  strip: { verb: 'saved a photo-booth strip', url: '/booth' },
};

// Deliver a Web Push to all of the recipients' devices; prune dead subscriptions.
const pushToUsers = async (recipientIds, payload) => {
  if (!isPushEnabled()) return;
  const subs = await PushSubscription.find({ user: { $in: recipientIds } });
  await Promise.all(
    subs.map((s) =>
      sendPush({ endpoint: s.endpoint, keys: s.keys }, payload).catch((err) => {
        if (err.statusCode === 404 || err.statusCode === 410) {
          return PushSubscription.deleteOne({ _id: s._id });
        }
        console.error('push send failed:', err.statusCode || err.message);
        return null;
      })
    )
  );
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
    await pushToUsers(
      others.map((u) => u._id),
      {
        title: 'Our Universe 💗',
        body: `${actor?.name || 'Your partner'} ${meta.verb}${title ? `: ${title}` : ''}`,
        url: meta.url,
        tag: type,
      }
    );
  } catch (err) {
    console.error('notifyPartner failed:', err.message);
  }
};
