export type QuestionType = 'scale10' | 'scale5' | 'boolean' | 'text' | 'checkboxes';

export interface LogQuestion {
  id: string;
  label: string;
  subtitle: string;
  type: QuestionType;
  category: string;
  options?: string[]; // for checkboxes/multi-select
  placeholder?: string;
}

export interface CustomQuestion {
  id: string;
  label: string;
  type: 'boolean' | 'scale5' | 'text';
  category: string;
}

export interface SymptomLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  ratings: Record<string, any>; // Key: Question ID, Value: rating score or text/boolean/custom questions
  notes: string;
  createdAt: string; // ISO string
  foodDiary?: string; // Optional food tracker log
  weatherSynced?: {
    temp?: string;
    pressure?: string;
    condition?: string;
  };
  appleHealthSynced?: {
    sleepHours?: number;
    activityMinutes?: number;
  };
}

export interface UserSetup {
  name: string;
  selectedQuestionIds: string[];
  streak: number;
  lastLoggedDate: string | null; // YYYY-MM-DD
  onboarded: boolean;
  remindersEnabled: boolean;
  reminderTime: string; // e.g. "20:00"
  
  // Custom tracker features requested by user
  baselines: Record<string, number>; // Baseline ratings for core items
  appleHealthConnected: boolean; // Sync sleep/exercise
  passiveLogWeather: boolean; // Sync weather barometric metrics
  foodTrackerEnabled: boolean; // Enable food diary tracking
  customQuestions: CustomQuestion[]; // User custom self-defined tracking variables
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Pre-defined questions, generalized for modern chronic conditions (POTS, EDS, MCAS, Fibromyalgia, CFS, etc.)
export const DEFAULT_QUESTIONS: LogQuestion[] = [
  {
    id: 'pain',
    label: 'Pain Level',
    subtitle: 'Overall severity of physical pain, muscle aches, or joint discomfort',
    type: 'scale10',
    category: 'Core Symptoms',
  },
  {
    id: 'fatigue',
    label: 'Fatigue & Exhaustion',
    subtitle: 'How drained or physically tired did you feel today?',
    type: 'scale10',
    category: 'Core Symptoms',
  },
  {
    id: 'brainFog',
    label: 'Brain Fog & Cognition',
    subtitle: 'Rate mental clarity, focus capabilities, or processing delay',
    type: 'scale10',
    category: 'Core Symptoms',
  },
  {
    id: 'orthostaticLog',
    label: 'Orthostatic Symptoms / Dizziness',
    subtitle: 'Heart rate spikes, lightheadedness, or instability when standing up',
    type: 'scale5',
    category: 'Core Symptoms',
  },
  {
    id: 'sleepQuality',
    label: 'Sleep Quality',
    subtitle: 'How restorative, deep, and peaceful was your night of sleep?',
    type: 'scale5',
    category: 'Lifestyle Factors',
  },
  {
    id: 'activityLevel',
    label: 'Physical Activity Level',
    subtitle: 'Pacing movement, physical therapy compliance, or light exercises',
    type: 'scale5',
    category: 'Lifestyle Factors',
  },
  {
    id: 'mood',
    label: 'Emotional Mood & Coping',
    subtitle: 'Mental stamina, anxiety levels, or nervous system tenderness',
    type: 'scale5',
    category: 'Lifestyle Factors',
  },
  {
    id: 'symptomAreas',
    label: 'Socio-Somatic Symptom Focus',
    subtitle: 'Where is your primary flare concentration concentrated today?',
    type: 'checkboxes',
    category: 'Symptom Mapping',
    options: [
      'Upper Body / Neck / Shoulders', 
      'Lower Back & Spine', 
      'Joints & Tendons (Hands/Feet)', 
      'Gastric System (Bloating/Nausea)', 
      'Chest Congestion / Dyspnea', 
      'Head (Migraine/Tension)', 
      'General Muscle Sensation', 
      'Skin Flare / Temperature Sensitivity'
    ],
  },
  {
    id: 'medsTaken',
    label: 'Medications & Therapies',
    subtitle: 'Did you follow your prescribed medication, infusion, or therapy regimen?',
    type: 'boolean',
    category: 'Symptom Mapping',
  },
  {
    id: 'triggers',
    label: 'Triggers & Stress Exposure',
    subtitle: 'Sudden sensory, climate, social, or emotional triggers identified',
    type: 'text',
    category: 'Context & Notes',
    placeholder: 'Stress spike, sudden barometric shift, histamine-rich foods, high sitting strain...',
  },
];
