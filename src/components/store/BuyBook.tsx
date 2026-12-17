"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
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

const FORM_ID = "book-form";
const END_ID = "book-pay-end";

function showForm() {
  const form = document.getElementById(FORM_ID);
  form?.scrollIntoView({ block: "start" });
  form?.focus({ preventScroll: true });
}

/** Pay Now at the end of the book's text, below lg only. It leads back up to the form; the floating one stops at its
 *  marker, which stays at every width. */
export function PayAtEnd({ label }: { label: string }) {
  return (
    <>
      <button type="button" onClick={showForm} className={buttonClasses("pine", "default", "lg:hidden")}>
        {label}
      </button>
      <span id={END_ID} aria-hidden="true" className="block" />
    </>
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

  // Pay Now floats at the foot of the window while the page is scrolled and the form off screen, until the
  // end marker under the text rises to the same spot (the tall top margin keeps it reached).
  const form = useRef<HTMLFormElement>(null);
  const [formSeen, setFormSeen] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const floating = scrolled && !formSeen && !atEnd;
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 0);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  useEffect(() => {
    if (!form.current) return;
    const formObserver = new IntersectionObserver(([entry]) => setFormSeen(entry.isIntersecting), { rootMargin: "-72px 0px -88px" });
    const endObserver = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting), {
      rootMargin: "100000px 0px -16px",
    });
    formObserver.observe(form.current);
    const end = document.getElementById(END_ID);
    if (end) endObserver.observe(end);
    return () => {
      formObserver.disconnect();
      endObserver.disconnect();
    };
  }, []);

  const checkEmail = () =>
    setErrors((current) => ({ ...current, email: email.trim() && !isValidEmail(email) ? copy.emailInvalid : undefined }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const missing: typeof errors = {};
    if (!String(data.get("firstName") ?? "").trim()) missing.firstName = "Enter your first name.";
    if (!isValidEmail(email)) missing.email = email.trim() ? copy.emailInvalid : "Enter your email.";
    if (data.get("agree") !== "on") missing.agree = "Please agree to the policies.";
    const first = (["firstName", "email", "agree"] as const).find((field) => missing[field]);
    if (first) {
      setErrors(missing);
      document.getElementById(`book-${first}`)?.focus();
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
    <form
      ref={form}
      id={FORM_ID}
      tabIndex={-1}
      onSubmit={submit}
      noValidate
      aria-labelledby="book-form-title"
      className="scroll-mt-[calc(var(--header-h)+1.5rem)] outline-none"
    >
      <h2 id="book-form-title" className="heading-sm">
        {copy.formTitle}
      </h2>
      {copy.formNote && <p className="mt-2 text-label text-mute">{copy.formNote}</p>}
      <div className="mt-6 space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          <Row label={copy.firstNameLabel} htmlFor="book-firstName" error={errors.firstName}>
            <input
              id="book-firstName"
              name="firstName"
              autoComplete="given-name"
              required
              onChange={(event) => {
                if (errors.firstName && event.target.value.trim()) setErrors((current) => ({ ...current, firstName: undefined }));
              }}
              aria-invalid={Boolean(errors.firstName) || undefined}
              aria-describedby={errors.firstName ? "book-firstName-error" : undefined}
              className={cn(inputClasses, errors.firstName && "border-ink")}
            />
          </Row>
          <Row label={copy.lastNameLabel} htmlFor="book-lastName" error={errors.lastName}>
            <input id="book-lastName" name="lastName" autoComplete="family-name" className={inputClasses} />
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
        <input id="book-agree" type="checkbox" name="agree" required defaultChecked className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-pine)]" />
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

      {/* It lines up with the form: the same columns and gutters as the page. */}
      <div
        data-pay-bar
        className={cn(
          "page-width pointer-events-none fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 transition-[opacity,visibility] duration-200 ease-editorial md:cover-columns",
          !floating && "invisible opacity-0",
        )}
      >
        <div className="gutter md:col-start-2 lg:px-16 xl:px-24">
          <button type="button" onClick={showForm} className={buttonClasses("pine", "default", "pointer-events-auto max-w-sm hover:bg-paper!")}>
            {copy.payLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
