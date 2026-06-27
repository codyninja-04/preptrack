import type { Database } from '@/lib/supabase/types';

// App-facing aliases for the row shapes, so components import from one place
// instead of reaching into the generated Database type everywhere.
export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
export type ProblemLog = Database['public']['Tables']['problem_logs']['Row'];
export type MockSession = Database['public']['Tables']['mock_sessions']['Row'];
export type StudyPlan = Database['public']['Tables']['study_plans']['Row'];

export type {
  Difficulty,
  ProblemStatus,
  ExperienceLevel,
  RoundType,
  SessionStatus,
} from '@/lib/supabase/types';

// Shape of a single turn in a mock interview, stored in mock_sessions.messages.
export interface ChatMessage {
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
}

// The result of the readiness algorithm, surfaced on the dashboard.
export interface ReadinessResult {
  score: number;
  label: string;
  gaps: string[];
}
