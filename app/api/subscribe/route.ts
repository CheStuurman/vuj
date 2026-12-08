import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*
 * Newsletter sign-up.
 *
 * Adds the email address as a Brevo contact (optionally to
 * the list configured via BREVO_LIST_ID — comma separated
 * IDs are accepted). updateEnabled:true keeps the call
 * idempotent for people who sign up more than once.
 */
export async function POST(request: Request) {
  try {
    let email: unknown;

    try {
      ({ email } = (await request.json()) as { email?: unknown });
    } catch {
      return NextResponse.json(
        { success: false, error: "Missing email address." },
        { status: 400 }
      );
    }

    if (
      typeof email !== "string" ||
      !EMAIL_PATTERN.test(email.trim())
    ) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const apiKey = process.env.BREVO_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "Newsletter sign-up is not configured yet." },
        { status: 500 }
      );
    }

    const listIds = (process.env.BREVO_LIST_ID ?? "")
      .split(",")
      .map((id) => Number(id.trim()))
      .filter(Number.isFinite);

    const body: Record<string, unknown> = {
      email: email.trim().toLowerCase(),
      updateEnabled: true,
    };

    if (listIds.length) {
      body.listIds = listIds;
    }

    const response = await fetch(
      "https://api.brevo.com/v3/contacts",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "Brevo subscribe failed:",
        response.status,
        errorText
      );

      return NextResponse.json(
        { success: false, error: "Could not sign you up. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not sign you up. Please try again." },
      { status: 500 }
    );
  }
}
