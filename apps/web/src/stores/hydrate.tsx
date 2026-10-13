"use client";

import { useEffect } from "react";
import { useProgress } from "./progress-store";
import { useSessions } from "./session-store";
import { useAccount } from "./account-store";

/**
 * Stores start from the same seed on server and client, then load what this phone
 * saved after the first paint. That keeps hydration exact and still restores progress.
 */
export function StoreHydrator() {
  useEffect(() => {
    void useProgress.persist.rehydrate();
    void useSessions.persist.rehydrate();
    void useAccount.persist.rehydrate();
  }, []);
  return null;
}
