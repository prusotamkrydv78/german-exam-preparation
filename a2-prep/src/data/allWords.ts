import { TOPICS, type Word } from "./vocab";
import { CLASS_TOPICS } from "@/data/classWords";

// Every word in the app (main topics + class chapters): used for review and progress.
export const TOPIC_WORDS: Word[] = TOPICS.flatMap((t) => t.words);
export const ALL_WORDS: Word[] = [...TOPIC_WORDS, ...CLASS_TOPICS.flatMap((t) => t.words)];
