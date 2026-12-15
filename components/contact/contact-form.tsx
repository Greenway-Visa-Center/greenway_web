"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitEnquiry, type EnquiryField, type EnquiryState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Field, RadioPill, inputClass } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { TurnstileField, type TurnstileHandle } from "@/components/ui/turnstile-field";
import { AlertCircleIcon, AlertTriangleIcon, SpinnerIcon } from "@/components/icons";
import { SuccessCheck } from "@/components/motion/effects";
import { ApprovalStamp } from "@/components/motion/premium";
import { FestiveStampDecoration, useFestiveStampNote } from "@/components/festive/festival-provider";
import { formMessage } from "@/lib/form-messages";
import { formatDay, type PublicBatch } from "@/lib/ielts";

const IELTS_SERVICE = "IELTS Preparation";
import { contactMethods, enquiryServices } from "@/lib/site";
import { useContact } from "@/components/site/site-data";
import { cn } from "@/lib/utils";

const initial: EnquiryState = { status: "idle" };

/** Remounting with a new key resets the form and its action state without reloading the page. */
export function ContactForm({ defaultService, ieltsBatches = [] }: { defaultService?: string; ieltsBatches?: PublicBatch[] }) {
  const [formKey, setFormKey] = useState(0);
  return <EnquiryForm key={formKey} defaultService={defaultService} ieltsBatches={ieltsBatches} onReset={() => setFormKey((k) => k + 1)} />;
}

function EnquiryForm({ defaultService, ieltsBatches, onReset }: { defaultService?: string; ieltsBatches: PublicBatch[]; onReset: () => void }) {
  const contact = useContact();
  const festiveNote = useFestiveStampNote();
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const alertRef = useRef<HTMLDivElement>(null);
  const turnstileRef = useRef<TurnstileHandle>(undefined);
  // Tracked so the IELTS batch picker can appear when "IELTS Preparation" is chosen
  const [selectedService, setSelectedService] = useState(
    defaultService && (enquiryServices as readonly string[]).includes(defaultService) ? defaultService : "",
  );

  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" || state.status === "server-error" ? state.values : {};
  const errorCount = Object.keys(errors).length;
  const err = (f: EnquiryField) => (errors[f] ? formMessage(errors[f]) : undefined);
  const invalid = (f: EnquiryField) => (errors[f] ? true : undefined);

  useEffect(() => {
    if (state.status === "error" || state.status === "server-error") alertRef.current?.focus();
    // A bot-check token works once; get a fresh one after a failed attempt
    if (state.status === "server-error") turnstileRef.current?.reset();
  }, [state]);

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-3.5 py-6">
        <div className="flex items-center gap-5">
          <SuccessCheck />
          {/* During a festival (Admin → Festival themes) the stamp gets a small decoration and a greeting line */}
          <span className="relative inline-block">
            <ApprovalStamp label="Received" sub={state.ref} note={festiveNote} />
            <FestiveStampDecoration />
          </span>
        </div>
        <h2 id="form-h" className="font-display text-[30px] text-heading">Thank you — your enquiry is in</h2>
        <p className="text-base leading-relaxed text-muted">
          A consultant will contact you by your chosen method within one working day. Reference:{" "}
          <strong className="text-heading">{state.ref}</strong>
        </p>
        <div className="flex flex-wrap gap-2.5">
          <a href={contact.whatsappHref} className={cn("inline-flex h-[52px] items-center rounded-[14px] bg-whatsapp px-5 font-semibold text-white no-underline hover:text-white")}>
            Chat on WhatsApp now
          </a>
          <Button variant="outline" size="cta" onClick={onReset}>
            Send another enquiry
          </Button>
        </div>
      </div>
    );
  }

  const defaultServiceValue =
    values.service ?? (defaultService && (enquiryServices as readonly string[]).includes(defaultService) ? defaultService : "");
  const method = values.method ?? "WhatsApp";
  const showBatches = selectedService === IELTS_SERVICE && ieltsBatches.length > 0;

  return (
    <form action={action} noValidate className="relative flex flex-col gap-[18px]">
      <Honeypot />
      <h2 id="form-h" className="font-display text-[28px] text-heading">Send us an enquiry</h2>

      {state.status === "error" && (
        <div ref={alertRef} tabIndex={-1} role="alert" className="flex items-start gap-3 rounded-[14px] border border-error-border bg-error-bg px-4 py-3.5 text-sm text-error-foreground">
          <AlertCircleIcon size={20} className="text-error" />
          <span>
            <strong>Please fix {errorCount} {errorCount === 1 ? "field" : "fields"}</strong> before sending.
          </span>
        </div>
      )}
      {state.status === "server-error" && (
        <div ref={alertRef} tabIndex={-1} role="alert" className="flex items-start gap-3 rounded-[14px] border border-error-border bg-error-bg px-4 py-3.5 text-sm text-error-foreground">
          <AlertTriangleIcon size={20} className="text-error" />
          {state.code === "sendFailed" ? (
            <span>
              <strong>We couldn&apos;t send your enquiry.</strong> Your details are still here — try again, or WhatsApp us on {contact.whatsappDisplay}.
            </span>
          ) : (
            <span>
              <strong>{formMessage(state.code)}</strong> Need us sooner? WhatsApp {contact.whatsappDisplay}.
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="c-name" error={err("name")} errorId="c-name-e">
          <input id="c-name" name="name" autoComplete="name" placeholder="e.g. Nimali Perera" defaultValue={values.name} aria-invalid={invalid("name")} aria-describedby={err("name") ? "c-name-e" : undefined} className={inputClass} />
        </Field>
        <Field label="Phone / WhatsApp" htmlFor="c-phone" error={err("phone")} errorId="c-phone-e">
          <input id="c-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" defaultValue={values.phone} aria-invalid={invalid("phone")} aria-describedby={err("phone") ? "c-phone-e" : undefined} className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Email" hint="(optional)" htmlFor="c-email" error={err("email")} errorId="c-email-e">
          <input id="c-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={values.email} aria-invalid={invalid("email")} aria-describedby={err("email") ? "c-email-e" : undefined} className={inputClass} />
        </Field>
        <Field label="Service interested in" htmlFor="c-svc" error={err("service")} errorId="c-svc-e">
          <select id="c-svc" name="service" key={defaultServiceValue} defaultValue={defaultServiceValue} onChange={(e) => setSelectedService(e.target.value)} aria-invalid={invalid("service")} aria-describedby={err("service") ? "c-svc-e" : undefined} className={cn(inputClass, "px-3")}>
            <option value="">Choose a service</option>
            {enquiryServices.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>

      {/* IELTS: which batch they're asking about (Admin → IELTS). Records interest only, uses no seat;
          staff register students when they enrol. */}
      {showBatches && (
        <Field label="Which batch are you interested in?" htmlFor="c-batch" hint="(optional)">
          <select id="c-batch" name="ieltsBatch" defaultValue={values.ieltsBatch ?? ""} className={cn(inputClass, "px-3")}>
            <option value="">Not sure yet / just asking</option>
            {ieltsBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} · starts {formatDay(b.startsOn)} · {b.schedule}
                {b.seatsLeft === 0 ? " · full (waiting list)" : b.seatsLeft <= 5 ? ` · ${b.seatsLeft} seats left` : ""}
              </option>
            ))}
          </select>
        </Field>
      )}

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 p-0 text-sm font-semibold">Preferred contact method</legend>
        <div className="flex flex-wrap gap-2">
          {contactMethods.map((m) => (
            <RadioPill key={m} name="method" value={m} defaultChecked={method === m}>
              {m}
            </RadioPill>
          ))}
        </div>
      </fieldset>

      <Field label="Message" htmlFor="c-msg">
        <textarea id="c-msg" name="message" rows={5} defaultValue={values.message} placeholder="Tell us a little about your plans — destination, course, timing…" className={cn(inputClass, "h-auto resize-y py-3 leading-normal")} />
      </Field>

      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2.5 text-sm leading-normal text-muted">
          <input type="checkbox" name="consent" defaultChecked={values.consent === "on"} aria-invalid={invalid("consent")} aria-describedby={err("consent") ? "c-consent-e" : undefined} className="m-0 size-5 shrink-0 accent-primary" />
          <span>
            I agree to be contacted about this enquiry. See our <a href="/privacy" target="_blank">Privacy Policy</a>.
          </span>
        </label>
        {err("consent") && <span id="c-consent-e" className="text-[13px] text-error">{err("consent")}</span>}
      </div>

      {/* Usually invisible; only shows a checkbox if Cloudflare needs the visitor to confirm they're human */}
      <TurnstileField ref={turnstileRef} />

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={pending} aria-busy={pending || undefined} className={cn("px-7", pending && "disabled:bg-primary disabled:text-on-primary disabled:opacity-85")}>
          {pending ? (
            <>
              <SpinnerIcon size={18} className="motion-safe:animate-spin" />
              Sending…
            </>
          ) : state.status === "server-error" ? (
            "Try again"
          ) : (
            "Send enquiry"
          )}
        </Button>
        <span className="text-sm text-muted">
          or <a href={contact.whatsappHref} className="font-semibold">WhatsApp us directly</a>
        </span>
      </div>
    </form>
  );
}
