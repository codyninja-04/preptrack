// Hand-written to mirror supabase/migrations/001_initial_schema.sql.
// Regenerate with `npx supabase gen types typescript` once your project is live
// if you change the schema. This file is the single source of DB shape truth.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Difficulty = 'easy' | 'medium' | 'hard';
export type ProblemStatus = 'attempted' | 'solved_with_help' | 'solved_clean' | 'need_review';
export type ExperienceLevel = 'entry' | 'mid' | 'senior';
export type RoundType = 'technical_coding' | 'system_design' | 'behavioral' | 'mixed';
export type SessionStatus = 'active' | 'completed' | 'abandoned';

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          user_id: string;
          updated_at: string;
          target_companies: string[] | null;
          primary_language: string;
          experience_level: ExperienceLevel | null;
          target_role: string | null;
          weeks_available: number;
          study_hours_per_day: number;
          onboarding_complete: boolean;
        };
        Insert: {
          user_id: string;
          updated_at?: string;
          target_companies?: string[] | null;
          primary_language?: string;
          experience_level?: ExperienceLevel | null;
          target_role?: string | null;
          weeks_available?: number;
          study_hours_per_day?: number;
          onboarding_complete?: boolean;
        };
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>;
        Relationships: [];
      };
      problem_logs: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          updated_at: string;
          leetcode_id: number | null;
          problem_title: string;
          difficulty: Difficulty;
          topics: string[];
          companies: string[] | null;
          status: ProblemStatus;
          attempt_count: number;
          time_taken_minutes: number | null;
          solution_code: string | null;
          solution_language: string;
          time_complexity: string | null;
          space_complexity: string | null;
          ai_feedback: string | null;
          ai_score: number | null;
          notes: string | null;
          is_starred: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          updated_at?: string;
          leetcode_id?: number | null;
          problem_title: string;
          difficulty: Difficulty;
          topics: string[];
          companies?: string[] | null;
          status?: ProblemStatus;
          attempt_count?: number;
          time_taken_minutes?: number | null;
          solution_code?: string | null;
          solution_language?: string;
          time_complexity?: string | null;
          space_complexity?: string | null;
          ai_feedback?: string | null;
          ai_score?: number | null;
          notes?: string | null;
          is_starred?: boolean;
        };
        Update: Partial<Database['public']['Tables']['problem_logs']['Insert']>;
        Relationships: [];
      };
      mock_sessions: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          ended_at: string | null;
          company: string | null;
          round_type: RoundType | null;
          difficulty: string | null;
          messages: Json;
          overall_score: number | null;
          feedback_summary: string | null;
          strengths: string[] | null;
          improvement_areas: string[] | null;
          status: SessionStatus;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          ended_at?: string | null;
          company?: string | null;
          round_type?: RoundType | null;
          difficulty?: string | null;
          messages?: Json;
          overall_score?: number | null;
          feedback_summary?: string | null;
          strengths?: string[] | null;
          improvement_areas?: string[] | null;
          status?: SessionStatus;
        };
        Update: Partial<Database['public']['Tables']['mock_sessions']['Insert']>;
        Relationships: [];
      };
      study_plans: {
        Row: {
          id: string;
          user_id: string;
          generated_at: string;
          plan_markdown: string;
          weeks: number;
          target_companies: string[] | null;
          is_current: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          generated_at?: string;
          plan_markdown: string;
          weeks: number;
          target_companies?: string[] | null;
          is_current?: boolean;
        };
        Update: Partial<Database['public']['Tables']['study_plans']['Insert']>;
        Relationships: [];
      };
    };
    Views: { [key: string]: never };
    Functions: { [key: string]: never };
    Enums: { [key: string]: never };
    CompositeTypes: { [key: string]: never };
  };
}
