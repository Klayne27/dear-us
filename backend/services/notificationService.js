import Notification from '../models/Notification.js';
import User from '../models/User.js';

// Notify everyone except the actor (it's a two-person site, so: the partner).
// Fire-and-forget — a notification failure must never break the main action.
export const notifyPartner = async (actorId, type, title = '') => {
  try {
    const others = await User.find({ _id: { $ne: actorId } }).select('_id');
    if (others.length === 0) return;
    await Notification.insertMany(
      others.map((u) => ({ recipient: u._id, actor: actorId, type, title }))
    );
  } catch (err) {
    console.error('notifyPartner failed:', err.message);
  }
};
