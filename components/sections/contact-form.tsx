"use client";

import { useActionState } from "react";
import { type ContactField, type ContactState, submitContact } from "@/app/actions/contact";
import { BUTTON } from "@/components/ui/button";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

const { consent, privacy, messagePlaceholder, success } = site.contact;

const INPUT =
  "w-full rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder:text-white/40 transition-colors outline-none focus:border-brand focus:bg-white/[0.06] aria-invalid:border-alert/70";

function Field({
  name,
  label,
  state,
  children,
}: {
  name: ContactField;
  label: string;
  state: ContactState;
  children: (props: {
    id: string;
    name: string;
    defaultValue?: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }) => React.ReactNode;
}) {
  const id = `contact-${name}`;
  const error = state.errors?.[name];
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-medium tracking-[0.12em] text-white/70 uppercase">
        {label}
      </label>
      {children({
        id,
        name,
        defaultValue: state.values?.[name],
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="text-xs text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, { status: "idle" });

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-card border border-brand/40 bg-brand/10 p-8">
        <span className="font-mono text-xs tracking-[0.2em] text-brand-bright uppercase">Message received</span>
        <p className="text-lg text-white">{success}</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="firstName" label="First name" state={state}>
          {(props) => <input {...props} type="text" autoComplete="given-name" required className={INPUT} />}
        </Field>
        <Field name="lastName" label="Last name" state={state}>
          {(props) => <input {...props} type="text" autoComplete="family-name" required className={INPUT} />}
        </Field>
      </div>
      <Field name="email" label="Email" state={state}>
        {(props) => (
          <input {...props} type="email" autoComplete="email" required placeholder="you@company.com" className={INPUT} />
        )}
      </Field>
      <Field name="message" label="Message" state={state}>
        {(props) => (
          <textarea {...props} required rows={5} placeholder={messagePlaceholder} className={cn(INPUT, "resize-y")} />
        )}
      </Field>

      {/* Spam trap: hidden from people, and anything typed in it drops the message. */}
      <div aria-hidden="true" className="hidden">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="text-xs leading-relaxed text-white/65">
        {consent}{" "}
        <a href={privacy.href} className="text-white/80 underline underline-offset-2 hover:text-white">
          {privacy.label}
        </a>
      </p>

      {state.message && (
        <p role="alert" className="text-sm text-alert">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className={cn(BUTTON, "h-11 w-fit px-6")}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
