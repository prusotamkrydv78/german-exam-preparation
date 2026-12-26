"use client";

import { createStore } from "./store";

export type Lang = "both" | "ne" | "en";
/** Which meanings to show. Words without a Nepali meaning always show English. */
export const lang = createStore<Lang>("a2prep:lang", "both", (raw) => (raw === "ne" || raw === "en" ? raw : "both"));
