"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { AuthProvider } from "./AuthContext";
import type { PublicUser } from "@/lib/db/types";

export function Providers({
  initialUser,
  children,
}: {
  initialUser: PublicUser | null;
  children: ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider initialUser={initialUser}>{children}</AuthProvider>
    </MotionConfig>
  );
}
