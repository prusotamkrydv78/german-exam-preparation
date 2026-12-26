// The normal (public) edition leaves out the class handout and every word without a Nepali meaning and sentence.
// "full" is only for our own computers, set in .env.local.
export const PUBLIC = process.env.NEXT_PUBLIC_EDITION !== "full";
