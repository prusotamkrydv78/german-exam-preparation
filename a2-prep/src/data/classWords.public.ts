// Stands in for classWords.ts in the public edition: the handout belongs to the class teacher or its publisher.
import type { Topic } from "./vocab";

export const CLASS_TOPICS: (Topic & { note: string })[] = [];
export const getClassTopic = (id: string) => CLASS_TOPICS.find((t) => t.id === id);
