import { useEffect, useRef } from "react";

/**
 * Move keyboard focus to an element when it mounts (or when `deps` change),
 * mirroring the original game's behavior of focusing each new screen's heading
 * so keyboard / screen-reader users follow transitions.
 */
export function useAutoFocus<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}
