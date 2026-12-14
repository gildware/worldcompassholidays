"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { detailsWithEnquiryReceived } from "@/lib/booking-activity";
import { bookingReference } from "@/lib/bookings";
import { prisma } from "@/lib/db";
import { firstIssue, type FormState } from "@/lib/forms";
import { websiteEnquiryKind } from "@/lib/enquiries";

const PACKAGE = "Gulmarg snow package";

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function indianMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return null;
}

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "Use a shorter name."),
  phone: z.string().trim().min(1, "Enter a phone number."),
  arrival: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose an arrival date."),
  travellers: z.coerce.number().int().min(2, "This price is for at least 2 people.").max(12, "For more than 12 people, call the desk."),
});

export async function submitGulmargLead(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    name: text(formData.get("name")),
    phone: text(formData.get("phone")),
    arrival: text(formData.get("arrival")),
    travellers: text(formData.get("travellers")),
  };

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return { error: firstIssue(parsed.error), fields: fieldErrors(parsed.error), values };
  }

  const phone = indianMobile(parsed.data.phone);
  if (!phone) {
    return {
      error: "Enter a 10-digit Indian mobile number.",
      fields: { phone: "Enter a 10-digit Indian mobile number." },
      values,
    };
  }

  if (parsed.data.arrival < todayInIndia()) {
    return {
      error: "Choose an arrival date that is today or later.",
      fields: { arrival: "Choose an arrival date that is today or later." },
      values,
    };
  }

  const landingPage = "/kashmir-new-year-gulmarg";
  const departureDay = addDays(parsed.data.arrival, 4);
  const arrival = new Date(`${parsed.data.arrival}T12:00:00+05:30`);
  const departure = new Date(`${departureDay}T12:00:00+05:30`);
  const packageTitle = text(formData.get("packageTitle"));
  const packagePrice = text(formData.get("packagePrice"));
  const packageSlug = text(formData.get("packageSlug"));
  const message = [
    packageSlug === "unsure" ? `${PACKAGE}. Package: help me choose.` : packageTitle || PACKAGE,
    `Arrival: ${parsed.data.arrival}`,
    `Travellers: ${parsed.data.travellers}`,
    packagePrice
      ? `Price shown: ${packagePrice} per person, before GST. GST is extra on the quote.`
      : "Price shown: ₹15,999 per person for January and February, before GST. GST is extra on the quote.",
    "Gondola is extra: about ₹800 for Phase 1 and ₹1,000 for Phase 2. The quote uses the live cable-car price.",
  ].join("\n");

  const booking = await prisma.booking.create({
    data: {
      reference: bookingReference(),
      module: "tour",
      status: "enquiry",
      title: `${packageTitle || PACKAGE} enquiry`,
      startDate: arrival,
      endDate: departure,
      guests: parsed.data.travellers,
      notes: message,
      details: detailsWithEnquiryReceived({
        kind: websiteEnquiryKind,
        interest: "tour",
        interestLabel: packageTitle || PACKAGE,
        interestLabelSource: PACKAGE,
        message,
        messageEn: message,
        contactNameEn: parsed.data.name,
        locale: "en",
        channel: "form",
        landingPage,
      }),
      contactName: parsed.data.name,
      contactEmail: "",
      contactPhone: phone,
    },
  });

  revalidatePath("/admin/bookings");
  revalidatePath("/admin/enquiries");

  redirect(`/kashmir-new-year-gulmarg/thank-you?ref=${encodeURIComponent(booking.reference)}`);
}

function fieldErrors(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}
