import { NextResponse } from "next/server";
import { google } from "googleapis";

type QuizPayload = {
  answers?: Record<string, unknown>;
};

type LogLevel = "info" | "warn" | "error";

type ErrorType =
  | "METHOD_NOT_ALLOWED"
  | "INVALID_CONTENT_TYPE"
  | "JSON_PARSE_ERROR"
  | "VALIDATION_ERROR"
  | "MISSING_REQUIRED_FIELD"
  | "GOOGLE_AUTH_ERROR"
  | "GOOGLE_QUOTA_ERROR"
  | "GOOGLE_APPEND_ERROR"
  | "CONFIG_ERROR"
  | "UNEXPECTED_ERROR";

const sheetsScope = ["https://www.googleapis.com/auth/spreadsheets"];

// All quiz question answer ids in the order they should appear as columns
const QUIZ_QUESTION_IDS = [
  "q1_student_id_email",
  "q2_age",
  "q3_gender",
  "q4_academic_level",
  "q5_field_of_study",
  "q6_accommodations",
  "q7_self_study_hours",
  "q8_focus_scale",
  "q9_focus_scale",
  "q10_focus_scale",
  "q11_focus_scale",
  "q12_focus_scale",
  "q13_focus_scale",
  "q14_focus_scale",
  "q15_focus_scale",
  "q16_focus_scale",
  "q10_focus_duration",
  "q11_hyperfocus_frequency",
  // Social & environment
  "q12_social",
  "q13_social",
  "q14_social",
  "q15_social",
  "q16_social",
  "q17_social",
  "q18_social",
  "q19_social",
  "q20_social",
  "q21_social",
  "q22_social",
  "q23_social",
  // Energy & adaptation
  "q24_masking",
  "q25_masking",
  "q26_masking",
  "q27_masking",
  "q28_masking",
  "q29_masking",
  "q30_masking",
  "q31_masking",
  "q32_masking",
  "q33_masking",
  "q34_masking",
  "q35_masking",
  "q36_masking",
  "q37_masking",
  "q38_masking",
  // Reading
  "q39_reading",
  "q40_reading",
  "q41_reading",
  "q42_reading",
  "q43_reading",
  "q44_reading",
  "q45_reading",
  "q46_reading",
  "q47_reading",
  // Writing
  "q48_writing",
  "q49_writing",
  "q50_writing",
  // Math
  "q51_math",
  "q52_math",
  "q53_math",
  "q54_math",
  "q55_math",
  "q56_math",
  "q57_math",
  "q58_math",
  "q59_confuse_symbols",
  "q60_use_fingers",
  // Handwriting & motor
  "q61_handwriting",
  "q62_handwriting",
  "q63_handwriting",
  "q64_handwriting",
  "q65_handwriting",
  "q66_handwriting",
  "q67_handwriting",
  "q68_handwriting",
  "q69_writing_preference",
  // Sensory – sound
  "q70_sound",
  "q71_sound",
  "q72_sound",
  "q73_sound",
  "q74_sound",
  // Sensory – light & vision
  "q75_vision",
  "q76_vision",
  "q77_vision",
  "q78_vision",
  "q79_vision",
  // Sensory – touch & temperature
  "q80_touch_temp",
  "q81_touch_temp",
  "q82_touch_temp",
  "q83_touch_temp",
  // Sensory – movement
  "q84_movement",
  "q85_movement",
  "q86_movement",
  "q87_movement",
  // Sensory – internal signals
  "q88_internal_signals",
  "q89_internal_signals",
  "q90_internal_signals",
  // Planning & organisation
  "q91_planning",
  "q92_planning",
  "q93_planning",
  "q94_planning",
  // Time management
  "q95_time_mgmt",
  "q96_time_mgmt",
  "q97_time_mgmt",
  // Starting & finishing
  "q98_starting_finishing",
  "q99_starting_finishing",
  "q100_starting_finishing",
  // Memory
  "q101_memory",
  "q102_memory",
  "q103_memory",
  // Emotions
  "q104_emotions",
  "q105_emotions",
  "q106_emotions",
  // Flexibility
  "q107_flexibility",
  "q108_flexibility",
  "q109_flexibility",
  // Learning preferences
  "q110_rank_modalities",
  "q111_understand_best",
  "q112_problem_solving_style",
  "q113_study_company",
  "q114_note_taking",
  "q115_importance_same_time",
  "q116_importance_same_location",
  "q117_reaction_to_changes",
  "q118_structured_time_mgmt",
  "q119_after_social_interaction",
  "q120_presence_of_others",
  "q121_emotional_exhaustion_frequency",
  // Optional background
  "q126_diagnoses",
  "q127_suspected_differences",
] as const;

function generateRequestId(): string {
  try {
    // eslint-disable-next-line no-restricted-globals
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      // @ts-ignore
      return crypto.randomUUID() as string;
    }
  } catch {
    // ignore
  }
  return `req_${Math.random().toString(36).slice(2, 10)}`;
}

function getSafeHeaders(headers: Headers): Record<string, string> {
  const safe: Record<string, string> = {};
  headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === "cookie" || lower === "authorization") return;
    safe[key] = value;
  });
  return safe;
}

function sanitizeBody(body: unknown): unknown {
  if (!body || typeof body !== "object") return body;
  try {
    const clone = JSON.parse(JSON.stringify(body)) as any;
    if (clone && typeof clone === "object" && "answers" in clone) {
      const a = clone.answers;
      if (a && typeof a === "object") {
        if ("q1_student_id_email" in a) {
          a.q1_student_id_email = "[REDACTED]";
        }
      }
    }
    return clone;
  } catch {
    return body;
  }
}

function log(
  level: LogLevel,
  requestId: string,
  payload: Record<string, unknown>,
) {
  const entry = {
    level,
    requestId,
    timestamp: new Date().toISOString(),
    ...payload,
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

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

function buildErrorResponse(options: {
  status: number;
  errorType: ErrorType;
  message: string;
  requestId: string;
  missingFields?: string[];
}) {
  const { status, errorType, message, requestId, missingFields } = options;
  const body: Record<string, unknown> = {
    error_type: errorType,
    message,
    request_id: requestId,
  };
  if (missingFields && missingFields.length > 0) {
    body.missing_fields = missingFields;
  }
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  const requestId = generateRequestId();
  const method = request.method || "UNKNOWN";
  const contentType = request.headers.get("content-type") || "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";

  log("info", requestId, {
    event: "request_received",
    route: "/api/quiz",
    method,
    contentType,
    userAgent,
    headers: getSafeHeaders(request.headers),
  });

  if (method.toUpperCase() !== "POST") {
    log("warn", requestId, {
      event: "method_not_allowed",
      allowed: "POST",
    });
    return buildErrorResponse({
      status: 405,
      errorType: "METHOD_NOT_ALLOWED",
      message: "Only POST requests are allowed.",
      requestId,
    });
  }

  if (!contentType.toLowerCase().includes("application/json")) {
    log("warn", requestId, {
      event: "invalid_content_type",
      contentType,
    });
    return buildErrorResponse({
      status: 400,
      errorType: "INVALID_CONTENT_TYPE",
      message: "Content-Type must be application/json.",
      requestId,
    });
  }

  let parsedBody: QuizPayload;

  try {
    parsedBody = (await request.json()) as QuizPayload;
  } catch (error) {
    log("error", requestId, {
      event: "json_parse_error",
      error_type: "JSON_PARSE_ERROR",
      error_message: (error as Error).message,
    });
    return buildErrorResponse({
      status: 400,
      errorType: "JSON_PARSE_ERROR",
      message: "Request body could not be parsed as valid JSON.",
      requestId,
    });
  }

  log("info", requestId, {
    event: "request_body_parsed",
    body: sanitizeBody(parsedBody),
  });

  if (!parsedBody || typeof parsedBody !== "object") {
    log("warn", requestId, {
      event: "validation_error",
      reason: "Body is not an object",
    });
    return buildErrorResponse({
      status: 400,
      errorType: "VALIDATION_ERROR",
      message: "Request body must be a JSON object.",
      requestId,
    });
  }

  if (!parsedBody.answers || typeof parsedBody.answers !== "object") {
    log("warn", requestId, {
      event: "missing_required_field",
      missingFields: ["answers"],
    });
    return buildErrorResponse({
      status: 400,
      errorType: "MISSING_REQUIRED_FIELD",
      message: "Field 'answers' is required and must be an object.",
      requestId,
      missingFields: ["answers"],
    });
  }

  const answers = parsedBody.answers as Record<string, unknown>;

  const participantIdRaw = String(
    answers.q1_student_id_email ?? "",
  ).trim();
  const participantIdNum = Number(participantIdRaw);

  if (!participantIdRaw) {
    log("warn", requestId, {
      event: "missing_required_field",
      missingFields: ["q1_student_id_email"],
    });
    return buildErrorResponse({
      status: 400,
      errorType: "MISSING_REQUIRED_FIELD",
      message:
        "Participant ID (q1_student_id_email) is required and must be between 101 and 115.",
      requestId,
      missingFields: ["q1_student_id_email"],
    });
  }

  if (
    !Number.isInteger(participantIdNum) ||
    participantIdNum < 101 ||
    participantIdNum > 115
  ) {
    log("warn", requestId, {
      event: "validation_error",
      field: "q1_student_id_email",
      value: "[REDACTED]",
      reason: "Participant ID must be integer between 101 and 115",
    });
    return buildErrorResponse({
      status: 400,
      errorType: "VALIDATION_ERROR",
      message:
        "Participant ID must be a whole number between 101 and 115.",
      requestId,
      missingFields: [],
    });
  }

  const spreadsheetId = process.env.GOOGLE_SHEETS_QUIZ_ID;
  const range =
    process.env.GOOGLE_SHEETS_QUIZ_RANGE &&
    process.env.GOOGLE_SHEETS_QUIZ_RANGE.trim().length > 0
      ? process.env.GOOGLE_SHEETS_QUIZ_RANGE
      : "Sheet1!A:Z";

  if (!spreadsheetId) {
    log("error", requestId, {
      event: "config_error",
      error_type: "CONFIG_ERROR",
      message: "GOOGLE_SHEETS_QUIZ_ID is not set",
    });
    return buildErrorResponse({
      status: 500,
      errorType: "CONFIG_ERROR",
      message: "Server configuration error.",
      requestId,
    });
  }

  try {
    const auth = getJwtClient();
    await auth.authorize();
    const sheets = google.sheets({ version: "v4", auth });

    const timestamp = new Date().toISOString();

    const row = [
      timestamp,
      participantIdRaw,
      ...QUIZ_QUESTION_IDS.map((id) => {
        const value = answers[id];
        return value !== undefined &&
          value !== null &&
          String(value).trim() !== ""
          ? String(value)
          : "NaN";
      }),
    ];

    log("info", requestId, {
      event: "google_append_attempt",
      spreadsheetId,
      range,
      rowLength: row.length,
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [row],
      },
    });

    log("info", requestId, {
      event: "google_append_success",
    });

    return NextResponse.json(
      { ok: true, request_id: requestId },
      { status: 200 },
    );
  } catch (error) {
    const err = error as any;
    const status =
      err?.code ?? err?.response?.status ?? err?.status ?? 500;

    let errorType: ErrorType = "UNEXPECTED_ERROR";
    let message = "Unexpected error while submitting quiz.";

    const googleErrors: unknown =
      err?.errors || err?.response?.data?.error || err?.data;

    if (status === 401 || status === 403) {
      errorType = "GOOGLE_AUTH_ERROR";
      message = "Authentication error while writing to Google Sheets.";
    } else if (
      status === 403 &&
      JSON.stringify(googleErrors).includes("quota")
    ) {
      errorType = "GOOGLE_QUOTA_ERROR";
      message = "Google Sheets API quota exceeded.";
    } else if (status === 404) {
      errorType = "GOOGLE_APPEND_ERROR";
      message =
        "Google Sheets target (spreadsheet or range) was not found.";
    } else if (status >= 400 && status < 500) {
      errorType = "GOOGLE_APPEND_ERROR";
      message = "Google Sheets rejected the request.";
    }

    log("error", requestId, {
      event: "google_api_error",
      error_type: errorType,
      http_status: status,
      google_errors: googleErrors,
      error_message: err?.message ?? String(err),
      stack: err?.stack,
    });

    return buildErrorResponse({
      status: status >= 400 && status < 600 ? status : 500,
      errorType,
      message,
      requestId,
    });
  }
}


