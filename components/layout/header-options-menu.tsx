"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Check,
  LayoutDashboard,
  LogIn,
  Moon,
  MoreHorizontal,
  Phone,
  ShoppingBag,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BRAND } from "@/lib/brand";
import { ROLE_HOME } from "@/lib/auth/constants";
import { useCartStore } from "@/stores/cart-store";
import type { UserRole } from "@/src/generated/prisma/enums";

type AuthUser = {
  id: string;
  name: string;
  role: UserRole;
};

export function HeaderOptionsMenu() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const totalItems = useCartStore((s) => s.totalItems());

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user))
      .finally(() => setAuthLoaded(true));
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="More options">
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem asChild>
          <a href={BRAND.locations[0].phoneHref}>
            <Phone className="size-4" />
            Call {BRAND.locations[0].shortName}
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={BRAND.locations[1].phoneHref}>
            <Phone className="size-4" />
            Call {BRAND.locations[1].shortName}
          </a>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-xs text-muted-foreground">Theme</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="size-4" />
          Light
          {mounted && theme === "light" && <Check className="ml-auto size-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="size-4" />
          Dark
          {mounted && theme === "dark" && <Check className="ml-auto size-4" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {authLoaded &&
          (user ? (
            <DropdownMenuItem asChild>
              <Link href={ROLE_HOME[user.role]}>
                <LayoutDashboard className="size-4" />
                Dashboard
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild>
              <Link href="/login">
                <LogIn className="size-4" />
                Sign in
              </Link>
            </DropdownMenuItem>
          ))}

        <DropdownMenuItem asChild>
          <Link href="/checkout">
            <ShoppingBag className="size-4" />
            Cart{totalItems > 0 ? ` (${totalItems})` : ""}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
