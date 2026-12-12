export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          content: string
          created_at: string
          exam: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          exam?: string
          id?: string
          role: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          exam?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_study_state: {
        Row: { exam: string; state: NonNullable<Json>; updated_at: string; user_id: string }
        Insert: { exam: string; state?: NonNullable<Json>; updated_at?: string; user_id?: string }
        Update: { exam?: string; state?: NonNullable<Json>; updated_at?: string; user_id?: string }
        Relationships: []
      }
      tutor_messages: {
        Row: { content: string; created_at: string; exam: string; id: string; question_id: string; role: string; user_id: string }
        Insert: { content: string; created_at?: string; exam: string; id?: string; question_id: string; role: string; user_id?: string }
        Update: { content?: string; created_at?: string; exam?: string; id?: string; question_id?: string; role?: string; user_id?: string }
        Relationships: []
      }
      exam_study_goals: {
        Row: {
          daily_minutes: number
          exam: string
          study_days: number[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_minutes?: number
          exam: string
          study_days?: number[]
          updated_at?: string
          user_id?: string
        }
        Update: {
          daily_minutes?: number
          exam?: string
          study_days?: number[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          exam: string
          question_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam?: string
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          exam?: string
          question_id?: string
          user_id?: string
        }
        Relationships: []
      }
      generated_attempts: {
        Row: {
          chosen: string
          correct: boolean
          created_at: string
          exam: string
          id: string
          question_id: string
          subject: string
          time_ms: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chosen: string
          correct: boolean
          created_at?: string
          exam: string
          id?: string
          question_id: string
          subject: string
          time_ms?: number | null
          user_id?: string
        }
        Update: {
          chosen?: string
          correct?: boolean
          created_at?: string
          exam?: string
          id?: string
          question_id?: string
          subject?: string
          time_ms?: number | null
          user_id?: string
        }
        Relationships: []
      }
      generated_questions: {
        Row: {
          created_at: string
          difficulty: string
          exam: string
          explanation: string
          id: string
          kind: string
          payload: NonNullable<Json>
          quality_notes: string | null
          quality_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          subject: string
          topic_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          difficulty: string
          exam: string
          explanation: string
          id: string
          kind: string
          payload: NonNullable<Json>
          quality_notes?: string | null
          quality_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          subject: string
          topic_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          difficulty?: string
          exam?: string
          explanation?: string
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          quality_notes?: string | null
          quality_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          subject?: string
          topic_id?: string
          user_id?: string
        }
        Relationships: []
      }
      question_attempts: {
        Row: {
          chosen: string
          correct: boolean
          created_at: string
          exam: string
          id: string
          question_id: string
          subject: string
          time_ms: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chosen: string
          correct: boolean
          created_at?: string
          exam?: string
          id?: string
          question_id: string
          subject: string
          time_ms?: number | null
          user_id: string
        }
        Update: {
          chosen?: string
          correct?: boolean
          created_at?: string
          exam?: string
          id?: string
          question_id?: string
          subject?: string
          time_ms?: number | null
          user_id?: string
        }
        Relationships: []
      }
      question_explanations: {
        Row: {
          content: string
          created_at: string
          model: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          model: string
          question_id: string
        }
        Update: {
          content?: string
          created_at?: string
          model?: string
          question_id?: string
        }
        Relationships: []
      }
      review_items: {
        Row: {
          due_at: string
          exam: string
          question_id: string
          stage: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          due_at: string
          exam?: string
          question_id: string
          stage?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          due_at?: string
          exam?: string
          question_id?: string
          stage?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      simulados: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          duration_s: number
          exam: string
          id: string
          question_ids: string[]
          score: number
          source: string
          total: number
          used_s: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          duration_s: number
          exam?: string
          id?: string
          question_ids: string[]
          score: number
          source?: string
          total: number
          used_s: number
          user_id?: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          duration_s?: number
          exam?: string
          id?: string
          question_ids?: string[]
          score?: number
          source?: string
          total?: number
          used_s?: number
          user_id?: string
        }
        Relationships: []
      }
      study_goals: {
        Row: {
          daily_minutes: number
          study_days: number[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_minutes?: number
          study_days?: number[]
          updated_at?: string
          user_id?: string
        }
        Update: {
          daily_minutes?: number
          study_days?: number[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      study_sessions: {
        Row: {
          created_at: string
          exam: string
          id: string
          minutes: number
          studied_on: string
          subject: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam?: string
          id?: string
          minutes: number
          studied_on?: string
          subject?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          exam?: string
          id?: string
          minutes?: number
          studied_on?: string
          subject?: string | null
          user_id?: string
        }
        Relationships: []
      }
      topic_progress: {
        Row: {
          exam: string
          status: string
          topic_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          exam?: string
          status?: string
          topic_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          exam?: string
          status?: string
          topic_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
