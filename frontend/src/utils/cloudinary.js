// First frame of a Cloudinary video as a jpg poster (so_0 = start offset 0s).
export const videoPoster = (url) =>
  url?.includes('/upload/')
    ? url.replace('/upload/', '/upload/so_0/').replace(/\.[^/.]+$/, '.jpg')
    : undefined;
