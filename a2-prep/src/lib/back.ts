"use client";

/** What the phone's back button does in a full-screen session: ask the session first, then close it.
    guard saves what is on the screen and returns false when the student wants to stay. */
export const onBack = (guard: { current: (() => boolean) | null }, close: () => void) => () => {
  if (guard.current && !guard.current()) window.history.pushState(window.history.state, ""); // take the step back again
  else close();
};
