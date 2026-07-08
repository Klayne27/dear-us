import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { emitToUser } from '../socket.js';

// Notify everyone except the actor (it's a two-person site, so: the partner).
// Persists the notification, then pushes it over the socket for real-time
// badges. Fire-and-forget — a notification failure must never break the main
// action.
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
      emitToUser(doc.recipient, 'notification:new', {
        ...doc.toObject(),
        actor, // pre-populated so the client can render it directly
      });
    });
  } catch (err) {
    console.error('notifyPartner failed:', err.message);
  }
};
