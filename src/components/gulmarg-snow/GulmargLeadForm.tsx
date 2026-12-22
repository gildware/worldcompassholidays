"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { submitGulmargLead } from "@/actions/gulmarg-lead";
import { usePackageChoice } from "@/components/gulmarg-winter/package-choice";
import { initialFormState } from "@/lib/forms";
import { indianMobile } from "@/lib/indian-mobile";

type Field = "name" | "phone" | "arrival" | "travellers";
type Errors = Partial<Record<Field, string>>;

const fieldOrder: Field[] = ["name", "phone", "arrival", "travellers"];

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function validate(form: HTMLFormElement, minDate: string): Errors {
  const data = new FormData(form);
  const value = (key: Field) => String(data.get(key) ?? "").trim();
  const errors: Errors = {};
  if (value("name").length < 2) errors.name = "Enter your full name.";
  if (!value("phone")) errors.phone = "Enter your WhatsApp number.";
  else if (!indianMobile(value("phone"))) errors.phone = "Enter a valid 10-digit Indian mobile number.";
  const arrival = value("arrival");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(arrival)) errors.arrival = "Choose your arrival date.";
  else if (arrival < minDate) errors.arrival = "Choose today or a later date.";
  if (!value("travellers")) errors.travellers = "Choose the number of travellers.";
  return errors;
}

function openPicker(input: HTMLInputElement) {
  try {
    input.showPicker?.();
  } catch {
    // Some browsers only allow showPicker from certain gestures; the native control still works.
  }
}

export function GulmargLeadForm({ minDate, landingPage = "/kashmir-new-year-gulmarg" }: { minDate: string; landingPage?: string }) {
  const [state, action, pending] = useActionState(submitGulmargLead, initialFormState);
  const choice = usePackageChoice();
  const [errors, setErrors] = useState<Errors>({});
  const [shownState, setShownState] = useState(state);
  const submitting = useRef(false);

  if (shownState !== state) {
    setShownState(state);
    setErrors((state.fields ?? {}) as Errors);
  }

  useEffect(() => {
    if (!pending) submitting.current = false;
  }, [pending]);

  if (state.success && state.reference) {
    return (
      <div className="gulmarg-lp__success" role="status">
        <p className="gulmarg-lp__success-title">{state.success}</p>
        <p>
          Reference <strong>{state.reference}</strong>. We reply the same day, before 9pm, with the itinerary and price.
        </p>
      </div>
    );
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (submitting.current || pending) {
      event.preventDefault();
      return;
    }
    const found = validate(event.currentTarget, todayInIndia());
    setErrors(found);
    const first = fieldOrder.find((key) => found[key]);
    if (first) {
      event.preventDefault();
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    submitting.current = true;
  };

  const clear = (key: Field) => {
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const errorProps = (key: Field) =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `gw-${key}-error` } : {};

  const fieldError = (key: Field) =>
    errors[key] ? (
      <span className="gw-field-error" id={`gw-${key}-error`}>
        {errors[key]}
      </span>
    ) : null;

  const hasClientErrors = fieldOrder.some((key) => errors[key]);
  const banner = state.error && !state.fields ? state.error : hasClientErrors ? "Please check the highlighted fields." : null;

  return (
    <form className="gulmarg-lp__form" action={action} onSubmit={onSubmit} noValidate aria-busy={pending}>
      <input type="hidden" name="landing" value={landingPage} />
      {choice?.selected ? (
        <>
          <input type="hidden" name="packageTitle" value={choice.selected.title} />
          <input type="hidden" name="packagePrice" value={choice.selected.priceLabel} />
        </>
      ) : null}
      {banner ? (
        <p className="gulmarg-lp__form-error" role="alert">
          {banner}
        </p>
      ) : null}
      <div className="gulmarg-lp__form-row">
        <label>
          Full name
          <input
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={state.values?.name ?? ""}
            onInput={() => clear("name")}
            {...errorProps("name")}
          />
          {fieldError("name")}
        </label>
        <label>
          WhatsApp number
          <span className="gw-phone">
            <span className="gw-phone__code" aria-hidden="true">
              +91
            </span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel-national"
              placeholder="Enter your WhatsApp number"
              aria-label="WhatsApp number, India +91"
              required
              maxLength={16}
              defaultValue={state.values?.phone ?? ""}
              onInput={() => clear("phone")}
              {...errorProps("phone")}
            />
          </span>
          {fieldError("phone")}
        </label>
      </div>
      <div className="gulmarg-lp__form-row">
        <label>
          Arrival date
          <input
            name="arrival"
            type="date"
            required
            min={minDate}
            defaultValue={state.values?.arrival ?? ""}
            onClick={(event) => openPicker(event.currentTarget)}
            onInput={() => clear("arrival")}
            {...errorProps("arrival")}
          />
          {fieldError("arrival")}
        </label>
        <label>
          Travellers
          <select
            name="travellers"
            required
            defaultValue={state.values?.travellers || "2"}
            onChange={() => clear("travellers")}
            {...errorProps("travellers")}
          >
            {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                {count === 1 ? "1 (single room on quote)" : count}
              </option>
            ))}
          </select>
          {fieldError("travellers")}
        </label>
      </div>
      {choice ? (
        <label className="gulmarg-lp__wide">
          Package preference
          <select name="packageSlug" value={choice.slug} onChange={(event) => choice.choose(event.target.value)}>
            <option value="unsure">Help me choose</option>
            {choice.packages.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title} · {item.priceLabel} per person
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <button type="submit" disabled={pending}>
        {pending ? "Sending your enquiry…" : "Get my free Kashmir tour quote"}
      </button>
      <p className="gw-form-note">
        No booking fee. No obligation. Get your personalised itinerary and final price on WhatsApp.
      </p>
      <p className="gw-form-privacy">
        By sending, you agree that we may contact you on WhatsApp or by phone about this enquiry.{" "}
        <a href="/privacy">Privacy policy</a>
      </p>
    </form>
  );
}
