"use client";

import { useActionState } from "react";
import { submitGulmargLead } from "@/actions/gulmarg-lead";
import { usePackageChoice, winterOffer } from "@/components/gulmarg-winter/package-choice";
import { initialFormState } from "@/lib/forms";

export function GulmargLeadForm({ minDate, landingPage = "/kashmir-new-year-gulmarg" }: { minDate: string; landingPage?: string }) {
  const [state, action, pending] = useActionState(submitGulmargLead, initialFormState);
  const choice = usePackageChoice();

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

  return (
    <form className="gulmarg-lp__form" action={action} noValidate>
      <input type="hidden" name="landing" value={landingPage} />
      {choice?.selected ? (
        <>
          <input type="hidden" name="packageTitle" value={choice.selected.title} />
          <input type="hidden" name="packagePrice" value={choice.selected.priceLabel} />
        </>
      ) : null}
      {state.error ? (
        <p className="gulmarg-lp__form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="gulmarg-lp__form-row">
        <label>
          Name
          <input name="name" autoComplete="name" required defaultValue={state.values?.name ?? ""} />
        </label>
        <label>
          Phone
          <input
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="9876543210"
            required
            defaultValue={state.values?.phone ?? ""}
          />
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
          />
        </label>
        <label>
          Travellers
          <select name="travellers" required defaultValue={state.values?.travellers || "2"}>
            {Array.from({ length: 11 }, (_, index) => index + 2).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </label>
      </div>
      {choice ? (
        <label className="gulmarg-lp__wide">
          Package
          <select name="packageSlug" value={choice.slug} onChange={(event) => choice.choose(event.target.value)}>
            <option value="unsure">Help me choose</option>
            {choice.packages.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title} · {winterOffer(item.priceFrom).wasLabel} {item.priceLabel}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Get the itinerary and price"}
      </button>
    </form>
  );
}
