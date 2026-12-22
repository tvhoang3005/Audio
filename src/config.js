/** Song API to use. Without one, the app plays the demo songs it ships with. */
export const API_URL = import.meta.env.VITE_API_URL;

/** Resolves a file from `public/` against the app's base URL. */
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;
