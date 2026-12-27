/** The name of the platform, in one place. */
export const SITE = "German Prep Nepal";
/** The public address, for link previews and search engines. Set SITE_URL when you build. */
export const SITE_URL = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
