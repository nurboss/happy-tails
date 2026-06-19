import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Register to manage pets, orders, and appointments at {BRAND.name}.
      </p>
      <div className="mt-8 rounded-xl border border-border/60 bg-card p-6 shadow-sm">
        <RegisterForm />
      </div>
    </div>
  );
}
