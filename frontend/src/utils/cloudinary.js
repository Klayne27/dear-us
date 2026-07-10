// Cloudinary delivery optimization. All helpers pass non-Cloudinary URLs
// (blob:, data:, YouTube thumbs, local assets) through untouched, and never
// double-apply transforms (raw secure_urls always look like /upload/v123/...).
//
// f_auto  → AVIF/WebP per browser        q_auto → perceptual quality tuning
// c_limit → downscale only, never upscale  c_fill/g_face → smart crops

const isRawCloudinary = (url) =>
  typeof url === 'string' && /res\.cloudinary\.com\/.+\/upload\/v\d+\//.test(url);

const inject = (url, transform) =>
  isRawCloudinary(url) ? url.replace('/upload/', `/upload/${transform}/`) : url;

// Small square thumbnails (timeline strips, reorder rows, tiny previews).
export const imgThumb = (url, w = 240) => inject(url, `f_auto,q_auto,w_${w},h_${w},c_fill`);

// Card/grid images and in-content photos — capped width, quality preserved.
export const imgCard = (url, w = 800) => inject(url, `f_auto,q_auto:good,w_${w},c_limit`);

// Avatars — square, face-aware crop.
export const imgAvatar = (url, w = 128) => inject(url, `f_auto,q_auto,w_${w},h_${w},c_fill,g_face`);

// Lightbox / full-screen viewing — big but bounded, near-lossless quality.
export const imgFull = (url, w = 1600) => inject(url, `f_auto,q_auto:best,w_${w},c_limit`);

// Video delivery (lightbox playback): smart quality, capped width.
export const videoSrc = (url) => inject(url, 'q_auto,w_1280,c_limit');

// First frame of a Cloudinary video as an optimized jpg poster.
export const videoPoster = (url) =>
  url?.includes('/upload/')
    ? url
        .replace('/upload/', '/upload/so_0,w_800,c_limit,q_auto/')
        .replace(/\.[^/.]+$/, '.jpg')
    : undefined;
