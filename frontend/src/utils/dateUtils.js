import { differenceInDays, format, formatDistanceToNow } from 'date-fns';

export const getDaysTogether = (startDate) => {
  if (!startDate) return null;
  return differenceInDays(new Date(), new Date(startDate));
};

export const formatDate = (date, pattern = 'MMMM d, yyyy') => (date ? format(new Date(date), pattern) : '');

export const formatRelative = (date) => (date ? formatDistanceToNow(new Date(date), { addSuffix: true }) : '');
