import { NextResponse } from "next/server";
import { google } from "googleapis";

type QuizPayload = {
  answers: Record<string, unknown>;
};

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
    const body = (await request.json()) as QuizPayload;

    if (!body || typeof body !== "object" || !body.answers) {
      return NextResponse.json(
        { error: "Invalid payload" },
        { status: 400 },
      );
    }

    const answers = body.answers as Record<string, unknown>;

    const participantIdRaw = String(
      answers.q1_student_id_email ?? "",
    ).trim();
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

    const spreadsheetId = process.env.GOOGLE_SHEETS_QUIZ_ID;
    const range =
      process.env.GOOGLE_SHEETS_QUIZ_RANGE && process.env.GOOGLE_SHEETS_QUIZ_RANGE.trim().length > 0
        ? process.env.GOOGLE_SHEETS_QUIZ_RANGE
        : "Sheet1!A:Z";

    if (!spreadsheetId) {
      throw new Error("GOOGLE_SHEETS_QUIZ_ID is not set");
    }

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
    console.error("Quiz submission error", error);
    return NextResponse.json(
      { error: "Failed to process quiz submission" },
      { status: 500 },
    );
  }
}

