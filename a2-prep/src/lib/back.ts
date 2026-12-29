"use client";

type Guard = { current: (() => boolean) | null };
// Every open session has its own number in the history. After a reload an old number means nothing.
const push = (id: number) => window.history.pushState({ ...window.history.state, session: id }, "");
export const openStep = () => { const id = Date.now(); push(id); return id; };

/** What the phone's back button does in a full-screen session: ask the session first, then close it.
    guard saves what is on the screen and returns false when the student wants to stay. */
export const onBack = (guard: Guard, id: { current: number }, close: () => void) => (e: PopStateEvent) => {
  if (e.state?.session === id.current) return; // only the dictionary above the session was closed
  if (guard.current && !guard.current()) push(id.current); // take the step back again
  else close();
};
