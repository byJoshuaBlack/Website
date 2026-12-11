"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import type { LinkItem } from "@/content/types";
import { cn } from "@/lib/cn";
import { isValidEmail } from "@/store/phone";

type Copy = {
  formTitle: string;
  formNote?: string;
  payLabel: string;
  firstNameLabel: string;
  lastNameLabel: string;
  emailLabel: string;
  emailInvalid: string;
  agreement: string;
};

type Props = { book: string; copy: Copy; policies: LinkItem[] };

type Field = "firstName" | "lastName" | "email" | "agree" | "form";

const inputClasses =
  "h-12 w-full appearance-none border border-rule bg-transparent px-4 text-body text-ink outline-none transition-colors focus:border-ink";

function Row({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-tiny uppercase text-mute">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="mt-2 text-label text-ink">
          {error}
        </p>
      )}
    </div>
  );
}

// The ebook's order form: name and email, then straight to Paystack. No cart, no delivery details.
export function BuyBook({ book, copy, policies }: Props) {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sending, setSending] = useState(false);

  // Safari shows this page from its back cache when buyers come back from Paystack; free Pay Now again.
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => event.persisted && setSending(false);
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  const checkEmail = () =>
    setErrors((current) => ({ ...current, email: email.trim() && !isValidEmail(email) ? copy.emailInvalid : undefined }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!isValidEmail(email)) {
      setErrors({ email: copy.emailInvalid });
      document.getElementById("book-email")?.focus();
      return;
    }
    setSending(true);
    setErrors({});
    try {
      const response = await fetch("/api/bookstore/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          book,
          firstName: data.get("firstName"),
          lastName: data.get("lastName"),
          email,
          agree: data.get("agree") === "on",
        }),
      });
      const result = (await response.json()) as { authorizationUrl?: string; message?: string; field?: Field };
      if (response.ok && result.authorizationUrl) {
        window.location.assign(result.authorizationUrl);
        return;
      }
      setErrors({ [result.field ?? "form"]: result.message ?? "Something went wrong. Please try again." });
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
    }
    setSending(false);
  }

  return (
    <form onSubmit={submit} noValidate aria-labelledby="book-form-title">
      <h2 id="book-form-title" className="heading-sm">
        {copy.formTitle}
      </h2>
      {copy.formNote && <p className="mt-2 text-label text-mute">{copy.formNote}</p>}
      <div className="mt-6 space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          <Row label={copy.firstNameLabel} htmlFor="book-firstName" error={errors.firstName}>
            <input id="book-firstName" name="firstName" autoComplete="given-name" required className={inputClasses} />
          </Row>
          <Row label={copy.lastNameLabel} htmlFor="book-lastName" error={errors.lastName}>
            <input id="book-lastName" name="lastName" autoComplete="family-name" required className={inputClasses} />
          </Row>
        </div>
        <Row label={copy.emailLabel} htmlFor="book-email" error={errors.email}>
          <input
            id="book-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email && isValidEmail(event.target.value)) setErrors((current) => ({ ...current, email: undefined }));
            }}
            onBlur={checkEmail}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? "book-email-error" : undefined}
            className={cn(inputClasses, errors.email && "border-ink")}
          />
        </Row>
      </div>

      <label className="mt-6 flex items-start gap-3 text-label">
        <input type="checkbox" name="agree" required className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-pine)]" />
        <span>
          {copy.agreement}{" "}
          {policies.length === 0 && "policies"}
          {policies.map((policy, index) => (
            <span key={policy.href}>
              {index > 0 && (index === policies.length - 1 ? " and " : ", ")}
              <Link href={policy.href} target="_blank" className="link-line-in text-pine">
                {policy.label.toLowerCase()}
              </Link>
            </span>
          ))}
          .
        </span>
      </label>
      {errors.agree && (
        <p role="alert" className="mt-2 text-label text-ink">
          {errors.agree}
        </p>
      )}
      {errors.form && (
        <p role="alert" className="mt-4 text-label text-ink">
          {errors.form}
        </p>
      )}
      <button type="submit" disabled={sending} className={buttonClasses("pine", "default", "mt-6 disabled:opacity-60")}>
        {sending ? "…" : copy.payLabel}
      </button>
    </form>
  );
}
