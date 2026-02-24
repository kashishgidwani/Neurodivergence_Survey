import { NextResponse } from "next/server";
import { google } from "googleapis";

const sheetsScope = ["https://www.googleapis.com/auth/spreadsheets"];

function getJwtClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY;

  if (!email || !key) {
    throw new Error("Missing Google service account env vars");
  }

  const parsedKey = key.replace(/\\n/g, "\n");

  return new google.auth.JWT({
    email,
    key: parsedKey,
    scopes: sheetsScope,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid payload" },
        { status: 400 },
      );
    }

    const participantIdRaw = String(body.participantId ?? "").trim();
    const participantIdNum = Number(participantIdRaw);

    if (
      !participantIdRaw ||
      !Number.isInteger(participantIdNum) ||
      participantIdNum < 101 ||
      participantIdNum > 115
    ) {
      return NextResponse.json(
        {
          error:
            "Participant ID must be a whole number between 101 and 115.",
        },
        { status: 400 },
      );
    }

    const spreadsheetId = process.env.GOOGLE_SHEETS_DAILY_LOG_ID;
    const range =
      process.env.GOOGLE_SHEETS_DAILY_LOG_RANGE &&
      process.env.GOOGLE_SHEETS_DAILY_LOG_RANGE.trim().length > 0
        ? process.env.GOOGLE_SHEETS_DAILY_LOG_RANGE
        : "Sheet2!A:Z";

    if (!spreadsheetId) {
      throw new Error("GOOGLE_SHEETS_DAILY_LOG_ID is not set");
    }

    const auth = getJwtClient();
    await auth.authorize();
    const sheets = google.sheets({ version: "v4", auth });

    const timestamp = new Date().toISOString();

    const orderedFields = [
      "participantId",
      "sessionNumber",
      "date",
      "startTime",
      "endTime",
      "timeOfDay",
      "location",
      "noiseLevel",
      "lighting",
      "roomTemperature",
      "whoElsePresent",
      "primarySubject",
      "activityTypes",
      "activityOther",
      "contentFormat",
      "difficulty",
      "plannedOrSpontaneous",
    ] as const;

    const row = [
      timestamp,
      ...orderedFields.map((field) =>
        body[field] !== undefined &&
        body[field] !== null &&
        String(body[field]).trim() !== ""
          ? String(body[field])
          : "NaN",
      ),
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [row],
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Daily log submission error", error);
    return NextResponse.json(
      { error: "Failed to process daily log submission" },
      { status: 500 },
    );
  }
}

