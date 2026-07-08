// Extract the 11-char video id from any common YouTube URL shape.
export const getYouTubeId = (url = '') => {
  const m = String(url).match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
  );
  return m ? m[1] : null;
};

export const youTubeThumb = (id, quality = 'mqdefault') =>
  id ? `https://i.ytimg.com/vi/${id}/${quality}.jpg` : undefined;

// Title/channel via YouTube's public oEmbed endpoint (CORS-friendly).
export const fetchYouTubeMeta = async (url) => {
  const res = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
  );
  if (!res.ok) throw new Error('Video not found');
  return res.json(); // { title, author_name, ... }
};
