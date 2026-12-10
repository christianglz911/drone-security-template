"use server";

export type ContactField = "firstName" | "lastName" | "email" | "message";

export type ContactState = {
  status: "idle" | "error" | "success";
  /** Something went wrong with the whole form, not one field. */
  message?: string;
  errors?: Partial<Record<ContactField, string>>;
  // What was typed, so a failed submit doesn't wipe the form.
  values?: Partial<Record<ContactField, string>>;
};

// How long the webhook has to answer before the visitor is told it failed.
const TIMEOUT_MS = 10_000;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The contact form. Validates on the server, then posts the message as JSON
 * to CONTACT_WEBHOOK_URL (see .env.example). In development it prints to the
 * terminal when that isn't set.
 */
export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // A field people can't see; bots fill it in. Telling them it worked keeps
  // them from trying again.
  if (formData.get("website")) {
    console.warn("[contact] Dropped a message as spam.");
    return { status: "success" };
  }

  const values = {
    firstName: String(formData.get("firstName") ?? "").trim(),
    lastName: String(formData.get("lastName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  const errors: ContactState["errors"] = {};
  if (!values.firstName) errors.firstName = "Enter your first name.";
  else if (values.firstName.length > 80) errors.firstName = "Keep it under 80 characters.";
  if (!values.lastName) errors.lastName = "Enter your last name.";
  else if (values.lastName.length > 80) errors.lastName = "Keep it under 80 characters.";
  if (values.email.length > 254 || !EMAIL.test(values.email)) errors.email = "Enter a valid email address.";
  if (!values.message) errors.message = "Add a short message.";
  else if (values.message.length > 5000) errors.message = "Keep it under 5,000 characters.";

  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  try {
    await deliver(values);
  } catch (error) {
    console.error("[contact]", error);
    return {
      status: "error",
      message: "We couldn't send your message. Please try again later.",
      values,
    };
  }
  return { status: "success" };
}

async function deliver(values: Record<ContactField, string>) {
  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) {
    // Never tell a visitor their message was sent when it went nowhere.
    if (process.env.NODE_ENV === "production") throw new Error("CONTACT_WEBHOOK_URL is not set.");
    console.info("[contact] new message", values);
    return;
  }
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`The webhook answered ${response.status}.`);
}
