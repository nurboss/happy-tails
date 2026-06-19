"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogIn, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_HOME } from "@/lib/auth/constants";
import type { UserRole } from "@/src/generated/prisma/enums";

type AuthUser = {
  id: string;
  name: string;
  role: UserRole;
};

export function AuthButton() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user))
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded) return null;

  if (user) {
    return (
      <Button variant="ghost" size="sm" className="gap-1.5" asChild>
        <Link href={ROLE_HOME[user.role]}>
          <LayoutDashboard className="size-4" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
      </Button>
    );
  }

  return (
    <Button variant="ghost" size="sm" className="gap-1.5" asChild>
      <Link href="/login">
        <LogIn className="size-4" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    </Button>
  );
}
