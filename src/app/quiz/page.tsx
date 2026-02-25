"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

type LikertScale = 1 | 2 | 3 | 4 | 5;

type QuestionBase = {
  id: string;
  text: string;
  helperText?: string;
};

type TextQuestion = QuestionBase & {
  type: "text";
  placeholder?: string;
};

type MatrixScaleQuestion = QuestionBase & {
  type: "matrixScale";
  items: {
    id: string;
    label: string;
  }[];
  scaleLabels: {
    1: string;
    3: string;
    5: string;
  };
};

type ScaleQuestion = QuestionBase & {
  type: "scale";
  scaleLabels: {
    1: string;
    3: string;
    5: string;
  };
};

type MultipleChoiceQuestion = QuestionBase & {
  type: "multipleChoice";
  options: string[];
  allowMultiple?: false;
};

type CheckboxQuestion = QuestionBase & {
  type: "checkbox";
  options: string[];
  allowMultiple: true;
};

type RankQuestion = QuestionBase & {
  type: "rank";
  options: string[];
};

type Question =
  | TextQuestion
  | MatrixScaleQuestion
  | ScaleQuestion
  | MultipleChoiceQuestion
  | CheckboxQuestion
  | RankQuestion;

type Section = {
  id: string;
  title: string;
  description: string;
  questions: Question[];
};

const sections: Section[] = [
  // 1. PARTICIPANT INFORMATION
  {
    id: "about-you",
    title: "About You",
    description:
      "Basic information so we can understand your context. There are no right or wrong answers.",
    questions: [
      {
        id: "q1_student_id_email",
        type: "text",
        text: "Student ID or Email",
        helperText: "Used only to match your responses to your profile.",
        placeholder: "e.g., 101, 102, 103, etc.",
      },
      {
        id: "q2_age",
        type: "text",
        text: "Age",
        placeholder: "Your age in years",
      },
      {
        id: "q3_gender",
        type: "multipleChoice",
        text: "Gender",
        options: [
          "Male",
          "Female",
          "Non-binary",
          "Gender diverse",
          "Prefer not to say",
        ],
      },
      {
        id: "q4_academic_level",
        type: "multipleChoice",
        text: "Current Academic Level",
        options: [
          "Undergraduate - Year 1",
          "Undergraduate - Year 2",
          "Undergraduate - Year 3",
          "Undergraduate - Year 4",
          "Graduate/Postgraduate",
          "Other",
        ],
      },
      {
        id: "q5_field_of_study",
        type: "text",
        text: "Field of Study",
        placeholder: "e.g., Psychology, Computer Science, Biology…",
      },
      {
        id: "q6_accommodations",
        type: "multipleChoice",
        text: "Have you ever received academic accommodations or support?",
        options: [
          "Yes, currently using",
          "Yes, in the past",
          "No, but would like to",
          "No",
          "Prefer not to say",
        ],
      },
      {
        id: "q7_self_study_hours",
        type: "multipleChoice",
        text: "On average, how many hours per week do you spend in self-study (outside of classes)?",
        options: [
          "Less than 5 hours",
          "5-10 hours",
          "10-15 hours",
          "15-20 hours",
          "More than 20 hours",
        ],
      },
    ],
  },
  // 2. FOCUS & ATTENTION PATTERNS
  {
    id: "focus-attention",
    title: "How You Focus & Pay Attention",
    description:
      "Everyone's attention works differently. Help us understand your focus patterns so we can suggest strategies that work with your brain.",
    questions: [
      {
        id: "focus_matrix_q1_9",
        type: "matrixScale",
        text: "For each statement below, choose how often this feels true for you.",
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
        items: [
          {
            id: "q8_focus_scale",
            label:
              "I have trouble wrapping up the final details of a project once the challenging parts are done.",
          },
          {
            id: "q9_focus_scale",
            label:
              "I have difficulty organizing tasks that require several steps.",
          },
          {
            id: "q10_focus_scale",
            label: "I have problems remembering appointments or obligations.",
          },
          {
            id: "q11_focus_scale",
            label:
              "When I have a task requiring lots of thought, I avoid or delay starting it.",
          },
          {
            id: "q12_focus_scale",
            label: "I fidget or move around when sitting for long periods.",
          },
          {
            id: "q13_focus_scale",
            label:
              "I feel overly active or restless, like I'm “driven by a motor”.",
          },
          {
            id: "q14_focus_scale",
            label:
              "I make careless mistakes when working on tedious or difficult tasks.",
          },
          {
            id: "q15_focus_scale",
            label:
              "I have difficulty staying focused during long lectures or readings.",
          },
          {
            id: "q16_focus_scale",
            label:
              "I leave my seat in situations where I'm expected to stay seated.",
          },
        ],
      } as MatrixScaleQuestion,
      {
        id: "q10_focus_duration",
        type: "multipleChoice",
        text: "How long can you typically maintain focus on a single learning task before needing a break?",
        options: [
          "Less than 10 minutes",
          "10-20 minutes",
          "20-30 minutes",
          "30-45 minutes",
          "45-60 minutes",
          "More than 60 minutes",
        ],
      },
      {
        id: "q11_hyperfocus_frequency",
        type: "multipleChoice",
        text: "How often do you experience “hyperfocus” – getting so absorbed in something that you lose track of time?",
        options: [
          "Never",
          "Rarely (few times per year)",
          "Sometimes (monthly)",
          "Often (weekly)",
          "Very Often (daily)",
        ],
      },
    ],
  },
  // 3. SOCIAL & ENVIRONMENTAL PREFERENCES
  {
    id: "social-environment",
    title: "Your Social & Learning Environment",
    description:
      "Some people think best in groups, others need complete solitude. Some love surprises, others prefer predictability.",
    questions: [
      ...[
        "I notice small sounds or visual details that others don't seem to notice.",
        "I find it difficult to understand what someone is thinking or feeling just from their facial expression.",
        "I prefer to study completely alone rather than with others.",
        "New or unpredictable situations make me anxious.",
        "I find it easy to “read between the lines” when someone talks to me.",
        "I tend to have very strong, focused interests in specific topics.",
        "I prefer the same study routine and get upset when it changes unexpectedly.",
        "I find small talk or casual conversation difficult or exhausting.",
        "I often take things literally and miss sarcasm or jokes.",
        "I need time to mentally prepare before social interactions (like classes or group work).",
        "I notice patterns and connections that others seem to miss.",
        "I struggle to filter which sensory information is important vs. unimportant (sounds, sights, etc.).",
      ].map((text, index) => ({
        id: `q${12 + index}_social`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Definitely Disagree",
          3: "Neither Agree nor Disagree",
          5: "Definitely Agree",
        },
      })),
    ],
  },
  // 4. ENERGY & ADAPTATION PATTERNS
  {
    id: "energy-adaptation",
    title: "Managing Your Energy & Interactions",
    description:
      "We all use strategies to navigate social and academic situations. Understanding how much energy different situations require helps us support you.",
    questions: [
      ...[
        "I deliberately copy other people's body language or facial expressions to fit in.",
        "I practice or rehearse conversations in my head before having them.",
        "I use learned scripts or phrases in social situations.",
        "I force myself to make eye contact even when it's uncomfortable.",
        "I study how other people act and copy their behaviors.",
        "I prepare answers to common questions in advance.",
        "I suppress fidgeting, stimming, or repetitive movements in public.",
        "I hide my true reactions or emotions to seem more “normal”.",
        "I pretend to be interested in conversations that bore me.",
        "I act more outgoing or social than I naturally feel.",
        "I constantly monitor my behavior to make sure I'm acting “appropriately”.",
        "I try hard not to seem “too much” or “too intense” about my interests.",
        "I adjust my personality to match the people I'm with.",
        "I feel like I'm “performing” or “acting” rather than being myself.",
        "After social interactions, I replay everything I said to check for mistakes.",
      ].map((text, index) => ({
        id: `q${24 + index}_masking`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
    ],
  },
  // 5. INFORMATION PROCESSING – READING, WRITING, MATH
  {
    id: "information-processing",
    title: "How You Process Written Information & Numbers",
    description:
      "You can also answer based on childhood experiences. Everyone processes information differently. This section explores reading, writing, and maths, with no judgment.",
    questions: [
      // Reading Q39–47 (Never → Sometimes → Always)
      ...[
        "I find it difficult to read words I haven't seen before (sounding them out).",
        "I confuse visually similar words (e.g., “cat” and “cot”).",
        "I confuse or mix up letters or numbers (b/d, 6/9, p/q).",
        "I need to re-read sentences or paragraphs multiple times to understand them.",
        "I lose my place when reading or skip lines accidentally.",
        "I avoid reading aloud because it's stressful or difficult.",
        "My spelling is inconsistent, even for common words.",
        "I take longer than others to read the same material.",
        "I prefer listening to information rather than reading it.",
      ].map((text, index) => ({
        id: `q${39 + index}_reading`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      // Writing Q48–50 (same scale)
      ...[
        "When writing, I have difficulty organizing my thoughts on paper.",
        "I get confused when given several verbal instructions at once.",
        "Taking written notes during lectures is challenging for me.",
      ].map((text, index) => ({
        id: `q${48 + index}_writing`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      // Math Q51–58 (Very Easy → Moderate → Very Difficult)
      ...[
        "Mental arithmetic (e.g., calculating 17 + 26 without a calculator).",
        "Remembering multiplication tables.",
        "Understanding place value (hundreds, tens, ones).",
        "Estimating quantities or distances.",
        "Reading analog clocks or telling time.",
        "Managing money or calculating tips/change.",
        "Understanding graphs, charts, or data visualizations.",
        "Remembering sequences of numbers (like phone numbers or PINs).",
      ].map((text, index) => ({
        id: `q${51 + index}_math`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Very Easy",
          3: "Moderate",
          5: "Very Difficult",
        },
      })),
      {
        id: "q59_confuse_symbols",
        type: "multipleChoice",
        text: "Do you confuse mathematical symbols (+, −, ×, ÷)?",
        options: ["Never", "Rarely", "Sometimes", "Often", "Always"],
      },
      {
        id: "q60_use_fingers",
        type: "multipleChoice",
        text: "Do you use your fingers or other aids to count?",
        options: [
          "Never",
          "Only for complex calculations",
          "For most calculations",
          "For all calculations",
        ],
      },
    ],
  },
  // 6. HANDWRITING & PHYSICAL TASKS
  {
    id: "handwriting-motor",
    title: "Writing by Hand & Fine Motor Tasks",
    description:
      "You can also answer based on childhood experiences. This section is about the physical act of writing and other fine motor tasks.",
    questions: [
      ...[
        "My handwriting is difficult for others (or myself) to read.",
        "My hand gets tired or cramped when writing.",
        "I have inconsistent spacing between words or letters when writing by hand.",
        "I mix upper and lower case letters inappropriately.",
        "I grip my pen/pencil too tightly or in an unusual way.",
        "I avoid writing by hand whenever possible.",
        "My writing speed is much slower than my thinking speed.",
        "I have difficulty copying text from the board or from a book.",
      ].map((text, index) => ({
        id: `q${61 + index}_handwriting`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      {
        id: "q69_writing_preference",
        type: "multipleChoice",
        text: "Writing preference:",
        options: [
          "Strongly prefer handwriting",
          "Slightly prefer handwriting",
          "No preference",
          "Slightly prefer typing",
          "Strongly prefer typing",
        ],
      },
    ],
  },
  // 7. SENSORY EXPERIENCES
  {
    id: "sensory",
    title: "How Your Senses Affect Your Learning",
    description:
      "Everyone experiences sensory input differently. These questions explore which environments help you learn best.",
    questions: [
      // SOUND 70–74
      ...[
        "I am distracted by background noises (traffic, conversations, appliances humming).",
        "I need complete silence to concentrate effectively.",
        "Sudden or unexpected sounds startle me more than they seem to startle others.",
        "I can easily tune out background noise when I need to focus.",
        "Certain sounds (chewing, tapping, humming) irritate me intensely.",
      ].map((text, index) => ({
        id: `q${70 + index}_sound`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      // LIGHT & VISION 75–79
      ...[
        "Bright lights bother me or cause discomfort.",
        "Fluorescent lights give me headaches or eyestrain.",
        "Busy visual environments (cluttered rooms, lots of patterns) overwhelm me.",
        "I notice tiny visual details that others miss.",
        "I prefer dim or filtered lighting over bright lights.",
      ].map((text, index) => ({
        id: `q${75 + index}_vision`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      // TOUCH & TEMPERATURE 80–83
      ...[
        "I am bothered by clothing tags, seams, or certain fabric textures.",
        "I notice room temperature a lot, and it affects my ability to concentrate.",
        "I dislike unexpected or light touch from others.",
        "I seek out certain textures that feel comforting to me.",
      ].map((text, index) => ({
        id: `q${80 + index}_touch_temp`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      // MOVEMENT 84–87
      ...[
        "I need to move, fidget, or pace to think clearly.",
        "Sitting still for long periods is physically uncomfortable for me.",
        "I am very aware of my body position and adjust it frequently.",
        "I enjoy or seek activities with strong physical input (exercise, pressure, etc.).",
      ].map((text, index) => ({
        id: `q${84 + index}_movement`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
      // INTERNAL SIGNALS 88–90
      ...[
        "I have difficulty recognizing when I'm hungry or thirsty.",
        "I don't notice I need the bathroom until it's urgent.",
        "I struggle to identify physical discomfort (like pain or temperature) until it's intense.",
      ].map((text, index) => ({
        id: `q${88 + index}_internal_signals`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      })),
    ],
  },
  // 8. PLANNING, ORGANIZATION, EMOTIONS & FLEXIBILITY
  {
    id: "planning-organization",
    title: "How You Manage Tasks, Time & Emotions",
    description:
      "Everyone has their own approach to planning, time management, and handling emotions.",
    questions: [
      // PLANNING & ORGANIZATION 91–94
      ...[
        "I have trouble breaking large projects into manageable steps.",
        "I underestimate how long tasks will take.",
        "I struggle to prioritize tasks effectively (deciding what to do first).",
        "My study materials and notes are disorganized.",
      ].map((text, index) => ({
        id: `q${91 + index}_planning`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
      // TIME MANAGEMENT 95–97
      ...[
        "I lose track of time easily.",
        "I'm frequently late to appointments or deadlines.",
        "I have difficulty estimating how much time has passed.",
      ].map((text, index) => ({
        id: `q${95 + index}_time_mgmt`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
      // STARTING & FINISHING 98–100
      ...[
        "I procrastinate even on important tasks.",
        "I start projects but struggle to finish them.",
        "I need external pressure (like deadlines) to start working.",
      ].map((text, index) => ({
        id: `q${98 + index}_starting_finishing`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
      // MEMORY 101–103
      ...[
        "If I'm interrupted, I forget what I was doing.",
        "I have trouble following multi-step instructions.",
        "I forget information immediately after hearing it.",
      ].map((text, index) => ({
        id: `q${101 + index}_memory`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
      // EMOTIONS 104–106
      ...[
        "Small frustrations cause intense emotional reactions in me.",
        "Once I'm upset, I have difficulty calming down.",
        "My moods shift quickly and unpredictably.",
      ].map((text, index) => ({
        id: `q${104 + index}_emotions`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
      // FLEXIBILITY 107–109
      ...[
        "When plans change unexpectedly, I struggle to adapt.",
        "I get “stuck” on ideas and have trouble seeing alternative approaches.",
        "Transitioning between tasks is mentally difficult for me.",
      ].map((text, index) => ({
        id: `q${107 + index}_flexibility`,
        type: "scale" as const,
        text,
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Very Often",
        },
      })),
    ],
  },
  // 9. LEARNING PREFERENCES
  {
    id: "learning-preferences",
    title: "Your Ideal Learning Environment",
    description:
      "Final section! Tell us about how you prefer to learn and study.",
    questions: [
      {
        id: "q110_rank_modalities",
        type: "rank",
        text: "When learning new material, rank these from 1 (most preferred) to 5 (least preferred):",
        helperText:
          "Each number 1–5 can be used only once. It's okay if you change your mind while ranking.",
        options: [
          "Reading text",
          "Watching videos/demonstrations",
          "Listening to audio/lectures",
          "Hands-on practice",
          "Discussion/verbal explanation",
        ],
      },
      {
        id: "q111_understand_best",
        type: "multipleChoice",
        text: "I understand concepts best through:",
        options: [
          "Visual diagrams and images",
          "Written explanations",
          "Verbal/auditory explanation",
          "Physical manipulation/doing it myself",
        ],
      },
      {
        id: "q112_problem_solving_style",
        type: "multipleChoice",
        text: "When solving problems, I tend to:",
        options: [
          "Follow step-by-step logical processes",
          "See the big picture first, then work out details",
          "Try different approaches until one works",
          "Use memorized formulas/methods",
        ],
      },
      {
        id: "q113_study_company",
        type: "multipleChoice",
        text: "I prefer to study:",
        options: [
          "Completely alone",
          "With one partner",
          "Small group (3–4 people)",
          "Larger group setting",
          "In public spaces (library, café)",
        ],
      },
      {
        id: "q114_note_taking",
        type: "multipleChoice",
        text: "I take notes:",
        options: [
          "Always - detailed and organized",
          "Often - key points only",
          "Sometimes - only when material is difficult",
          "Rarely",
          "Never - I remember better without notes",
        ],
      },
      {
        id: "q115_importance_same_time",
        type: "scale",
        text: "How important is studying at the same time each day?",
        scaleLabels: {
          1: "Not important - flexibility is fine",
          3: "Moderately important",
          5: "Extremely important - changes cause distress",
        },
      },
      {
        id: "q116_importance_same_location",
        type: "scale",
        text: "How important is studying in the same location?",
        scaleLabels: {
          1: "Not important - anywhere works",
          3: "Moderately important",
          5: "Extremely important - new places are distracting",
        },
      },
      {
        id: "q117_reaction_to_changes",
        type: "scale",
        text: "Unexpected changes to my study plan cause me:",
        scaleLabels: {
          1: "No stress - I adapt easily",
          3: "Some stress",
          5: "Severe stress - I struggle to refocus",
        },
      },
      {
        id: "q118_structured_time_mgmt",
        type: "multipleChoice",
        text: "Do you use structured time management (like Pomodoro technique or time blocking)?",
        options: [
          "Yes, always - I need structure",
          "Yes, sometimes - it helps when I remember",
          "I've tried but can't stick to it",
          "No, I prefer flexibility",
          "No, structure feels constraining",
        ],
      },
      {
        id: "q119_after_social_interaction",
        type: "multipleChoice",
        text: "After social interaction (classes, group work), I:",
        options: [
          "Feel energized and can continue",
          "Feel neutral",
          "Need 15–30 minutes alone to recharge",
          "Need 1+ hours alone to recharge",
          "Feel completely drained and can't focus",
        ],
      },
      {
        id: "q120_presence_of_others",
        type: "multipleChoice",
        text: "The presence of others while I study:",
        options: [
          "Significantly improves my focus",
          "Slightly improves my focus",
          "Has no effect",
          "Slightly decreases my focus",
          "Significantly decreases my focus",
        ],
      },
      {
        id: "q121_emotional_exhaustion_frequency",
        type: "scale",
        text: "How often do you feel emotionally exhausted from social interactions?",
        scaleLabels: {
          1: "Never",
          3: "Sometimes",
          5: "Always",
        },
      },
    ],
  },
  // 10. OPTIONAL BACKGROUND
  {
    id: "optional-background",
    title: "Optional Background Information",
    description:
      "These questions are optional. Answer only what you feel comfortable sharing.",
    questions: [
      {
        id: "q126_diagnoses",
        type: "checkbox",
        text: "Have you ever been formally diagnosed with any learning differences or conditions? (optional)",
        options: [
          "ADHD",
          "Autism/Autism Spectrum",
          "Dyslexia",
          "Dyscalculia",
          "Dysgraphia",
          "Anxiety disorder",
          "Depression",
          "Other learning difference",
          "No formal diagnosis",
          "Prefer not to say",
        ],
        allowMultiple: true,
      },
      {
        id: "q127_suspected_differences",
        type: "multipleChoice",
        text: "Have you ever suspected you might have learning differences but not pursued formal diagnosis? (optional)",
        options: ["Yes", "No", "Unsure", "Prefer not to say"],
      },
    ],
  },
];

type AnswerValue =
  | LikertScale
  | string
  | string[]
  | { [option: string]: LikertScale | null }
  | { [option: string]: number | null }
  | null;

type AnswersState = Record<string, AnswerValue>;

const STORAGE_KEY = "learning-profile-quiz-v1";

const pageVariants = {
  enter: {
    opacity: 0,
    x: 20,
  },
  center: {
    opacity: 1,
    x: 0,
  },
  exit: {
    opacity: 0,
    x: -20,
  },
};

function ProgressBar({ currentIndex }: { currentIndex: number }) {
  const total = sections.length;
  const percent = ((currentIndex + 1) / total) * 100;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>Progress</span>
        <span>
          Page {currentIndex + 1} of {total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div
          className="h-2 rounded-full bg-sky-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500"
    />
  );
}

function ScaleInput({
  value,
  onChange,
  labels,
}: {
  value: LikertScale | null;
  onChange: (next: LikertScale) => void;
  labels: ScaleQuestion["scaleLabels"];
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>{labels[1]}</span>
        <span>{labels[3]}</span>
        <span>{labels[5]}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const checked = value === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n as LikertScale)}
              className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition ${
                checked
                  ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50"
              }`}
              aria-pressed={checked}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MatrixScaleInput({
  value,
  onChange,
  question,
}: {
  value: { [option: string]: LikertScale | null };
  onChange: (next: { [option: string]: LikertScale | null }) => void;
  question: MatrixScaleQuestion;
}) {
  const handleSelect = (id: string, n: LikertScale) => {
    onChange({
      ...value,
      [id]: n,
    });
  };

  const labelsRow = [1, 2, 3, 4, 5] as const;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-100 bg-slate-50/60">
      <table className="min-w-full border-separate border-spacing-y-2 text-xs text-slate-800">
        <thead>
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">
              Statement
            </th>
            {labelsRow.map((n) => (
              <th
                key={n}
                className="px-2 pb-2 text-center text-[11px] font-medium text-slate-500"
              >
                <div>{n}</div>
                <div className="mt-0.5 text-[10px] text-slate-400">
                  {n === 1
                    ? question.scaleLabels[1]
                    : n === 3
                      ? question.scaleLabels[3]
                      : n === 5
                        ? question.scaleLabels[5]
                        : ""}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {question.items.map((item) => (
            <tr key={item.id}>
              <td className="max-w-sm px-3 py-1.5 align-middle text-left text-xs text-slate-800">
                {item.label}
              </td>
              {labelsRow.map((n) => {
                const checked = value[item.id] === n;
                return (
                  <td key={n} className="px-2 py-1.5 text-center align-middle">
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id, n)}
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] transition ${
                        checked
                          ? "border-sky-600 bg-sky-600 text-white"
                          : "border-slate-300 bg-white text-transparent hover:border-sky-400 hover:bg-sky-50"
                      }`}
                      aria-pressed={checked}
                    >
                      ●
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MultipleChoiceInput({
  value,
  onChange,
  options,
}: {
  value: string | null;
  onChange: (next: string) => void;
  options: string[];
}) {
  return (
    <div className="space-y-2">
      {options.map((option) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
              selected
                ? "border-sky-600 bg-sky-50 text-sky-900"
                : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50"
            }`}
          >
            <span>{option}</span>
            <span
              className={`h-4 w-4 rounded-full border ${
                selected
                  ? "border-sky-600 bg-sky-600"
                  : "border-slate-300 bg-white"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

function CheckboxGroupInput({
  value,
  onChange,
  options,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  options: string[];
}) {
  const toggle = (option: string) => {
    if (value.includes(option)) {
      onChange(value.filter((v) => v !== option));
    } else {
      onChange([...value, option]);
    }
  };

  return (
    <div className="space-y-2">
      {options.map((option) => {
        const checked = value.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
              checked
                ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60"
            }`}
          >
            <span>{option}</span>
            <span
              className={`flex h-4 w-4 items-center justify-center rounded border ${
                checked
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-slate-300 bg-white text-transparent"
              }`}
            >
              ✓
            </span>
          </button>
        );
      })}
    </div>
  );
}

function RankInput({
  value,
  onChange,
  options,
}: {
  value: { [option: string]: number | null };
  onChange: (next: { [option: string]: number | null }) => void;
  options: string[];
}) {
  const usedRanks = useMemo(
    () =>
      new Set(
        Object.values(value)
          .filter((v): v is number => typeof v === "number")
          .map((n) => n),
      ),
    [value],
  );

  const handleChange = (option: string, rank: number | null) => {
    const next: { [option: string]: number | null } = { ...value };
    next[option] = rank;
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {options.map((option) => (
        <div
          key={option}
          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <span className="flex-1 text-slate-800">{option}</span>
          <select
            className="h-8 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            value={value[option] ?? ""}
            onChange={(e) => {
              const raw = e.target.value;
              if (!raw) {
                handleChange(option, null);
                return;
              }
              const numeric = Number(raw);
              if (Number.isNaN(numeric)) return;
              handleChange(option, numeric);
            }}
          >
            <option value="">Rank…</option>
            {options.map((_, idx) => {
              const rank = idx + 1;
              const disabled =
                usedRanks.has(rank) && value[option] !== rank
                  ? true
                  : false;
              return (
                <option key={rank} value={rank} disabled={disabled}>
                  {rank}
                </option>
              );
            })}
          </select>
        </div>
      ))}
    </div>
  );
}

function SectionView({
  section,
  answers,
  setAnswers,
}: {
  section: Section;
  answers: AnswersState;
  setAnswers: (fn: (prev: AnswersState) => AnswersState) => void;
}) {
  const handleAnswerChange = (id: string, value: AnswerValue) => {
    setAnswers((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          {section.title}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          {section.description}
        </p>
      </header>

      <div className="space-y-5">
        {section.questions.map((q) => {
          const value = answers[q.id] ?? null;

          return (
            <div
              key={q.id}
              className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-900">
                  {q.text}
                </p>
                {q.helperText ? (
                  <p className="text-xs text-slate-500">{q.helperText}</p>
                ) : null}
              </div>

              <div className="mt-3">
                {q.type === "scale" ? (
                  <ScaleInput
                    value={(value as LikertScale | null) ?? null}
                    onChange={(next) => handleAnswerChange(q.id, next)}
                    labels={q.scaleLabels}
                  />
                ) : null}

                {q.type === "matrixScale" ? (
                  <MatrixScaleInput
                    question={q}
                    value={
                      (value as { [option: string]: LikertScale | null }) ??
                      Object.fromEntries(
                        q.items.map((item) => [item.id, null]),
                      )
                    }
                    onChange={(next) => {
                      // store the whole matrix object under the question id
                      handleAnswerChange(q.id, next as AnswerValue);
                      // also flatten each row into its own top-level answer id
                      q.items.forEach((item) => {
                        handleAnswerChange(
                          item.id,
                          (next[item.id] ?? null) as AnswerValue,
                        );
                      });
                    }}
                  />
                ) : null}

                {q.type === "text" ? (
                  <TextInput
                    value={(value as string | null) ?? ""}
                    onChange={(next) => handleAnswerChange(q.id, next)}
                    placeholder={q.placeholder}
                  />
                ) : null}

                {q.type === "multipleChoice" ? (
                  <MultipleChoiceInput
                    value={(value as string | null) ?? null}
                    onChange={(next) => handleAnswerChange(q.id, next)}
                    options={q.options}
                  />
                ) : null}

                {q.type === "checkbox" ? (
                  <CheckboxGroupInput
                    value={(Array.isArray(value) ? value : []) as string[]}
                    onChange={(next) => handleAnswerChange(q.id, next)}
                    options={q.options}
                  />
                ) : null}

                {q.type === "rank" ? (
                  <RankInput
                    value={
                      (value as { [option: string]: number | null }) ??
                      Object.fromEntries(
                        q.options.map((opt) => [opt, null]),
                      )
                    }
                    onChange={(next) =>
                      handleAnswerChange(q.id, next as AnswerValue)
                    }
                    options={q.options}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function QuizPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswersState>({});
  const [hasLoadedFromStorage, setHasLoadedFromStorage] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(
    null,
  );
  const submittingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AnswersState;
        setAnswers(parsed);
      }
    } catch {
      // ignore
    } finally {
      setHasLoadedFromStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedFromStorage) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
      setHasSaved(true);
    } catch {
      // ignore
    }
  }, [answers, hasLoadedFromStorage]);

  const handleNext = () => {
    setCurrentIndex((idx) =>
      idx < sections.length - 1 ? idx + 1 : idx,
    );
  };

  const handleBack = () => {
    setCurrentIndex((idx) => (idx > 0 ? idx - 1 : 0));
  };

  const atLastPage = currentIndex === sections.length - 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (submitStatus === "success") return;
    submittingRef.current = true;
    setSubmitErrorMessage(null);
    setSubmitStatus("submitting");
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const message =
          typeof data.message === "string"
            ? data.message
            : data.error_type === "VALIDATION_ERROR"
              ? "Participant ID must be a whole number between 101 and 115."
              : data.error_type === "MISSING_REQUIRED_FIELD"
                ? "Participant ID is required and must be between 101 and 115."
                : "Something went wrong. Please try again.";
        setSubmitErrorMessage(message);
        setSubmitStatus("error");
        return;
      }

      setSubmitStatus("success");
    } catch {
      setSubmitErrorMessage(
        "Network or unexpected error. Your answers are saved in this browser.",
      );
      setSubmitStatus("error");
    } finally {
      submittingRef.current = false;
    }
  };

  const currentSection = sections[currentIndex];

  return (
    <div className="min-h-screen bg-sky-50/60 px-4 py-8 text-slate-900">
      <main className="mx-auto flex max-w-4xl flex-col gap-6 rounded-3xl bg-white/90 p-4 shadow-sm ring-1 ring-sky-100 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-sky-700">
              Learning Style Questionnaire
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              A multi-page survey about your learning style
            </h1>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Only one section of questions is visible at a time. You can step
              forward and back without losing your answers.
            </p>
          </div>
          <Link
            href="/"
            className="hidden text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-700 hover:underline sm:inline-block"
          >
            Exit
          </Link>
        </div>

        <ProgressBar currentIndex={currentIndex} />

        {!hasLoadedFromStorage ? (
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            Loading your saved progress…
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
            aria-live="polite"
          >
            <div className="mt-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSection.id}
                  variants={pageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                >
                  <SectionView
                    section={currentSection}
                    answers={answers}
                    setAnswers={setAnswers}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>
                  Auto-save:{" "}
                  {hasSaved ? "On (this device only)" : "Saving…"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Back
                </button>

                {!atLastPage ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center rounded-full bg-sky-700 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                  >
                    Next page
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitStatus === "submitting"}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
                    }}
                    className="inline-flex items-center justify-center rounded-full bg-emerald-700 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
                  >
                    {submitStatus === "submitting"
                      ? "Submitting…"
                      : "Submit questionnaire"}
                  </button>
                )}
              </div>
            </div>

            {submitStatus === "success" && (
              <p className="text-xs text-emerald-700">
                Thank you – your responses have been sent to our server. In
                production, this is where they will be written into our Google
                Sheet.
              </p>
            )}
            {submitStatus === "error" && (
              <p className="text-xs text-red-600" role="alert">
                {submitErrorMessage ??
                  "Something went wrong while submitting. Your answers are still saved in this browser; please try again."}
              </p>
            )}
          </form>
        )}
      </main>
    </div>
  );
}

