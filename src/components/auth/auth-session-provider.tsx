"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { SessionProvider, signOut, useSession } from "next-auth/react";

type AuthSessionProviderProps = {
  children: ReactNode;
};

function SessionExpirationWatcher() {
  const { data: session, status } = useSession();
  const isSigningOutRef = useRef(false);

  useEffect(() => {
    if (status !== "authenticated" || !session?.expires) {
      return;
    }

    const expiresAt = new Date(session.expires).getTime();

    if (!Number.isFinite(expiresAt)) {
      return;
    }

    const logoutBecauseExpired = async () => {
      if (isSigningOutRef.current) {
        return;
      }

      isSigningOutRef.current = true;

      await signOut({
        redirectTo: "/login?error=SessionExpired",
      });
    };

    const remainingTime = expiresAt - Date.now();

    if (remainingTime <= 0) {
      void logoutBecauseExpired();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void logoutBecauseExpired();
    }, remainingTime);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [session?.expires, status]);

  return null;
}

export default function AuthSessionProvider({
  children,
}: AuthSessionProviderProps) {
  return (
    <SessionProvider
      refetchInterval={0}
      refetchOnWindowFocus
      refetchWhenOffline={false}
    >
      <SessionExpirationWatcher />

      {children}
    </SessionProvider>
  );
}
