"use server";

import { redirect } from "next/navigation";

// Server Actions: run on the server only. Wire these to your email provider / CRM / database.

export async function subscribe(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email.includes("@")) return;
  console.log("[newsletter] subscribe:", email);
}

export async function sendEnquiry(formData: FormData) {
  const data = Object.fromEntries(formData.entries());
  console.log("[enquiry]", data);
  redirect("/contact?sent=1");
}

export async function placeOrder(formData: FormData) {
  const data = Object.fromEntries(formData.entries());
  console.log("[order]", data);
  redirect("/cart?ordered=1");
}
