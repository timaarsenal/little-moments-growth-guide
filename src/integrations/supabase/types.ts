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
      activity_logs: {
        Row: {
          activity_key: string
          category: string
          created_at: string
          duration_min: number
          id: string
          plan_date: string
          reaction: string | null
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_key: string
          category: string
          created_at?: string
          duration_min?: number
          id?: string
          plan_date: string
          reaction?: string | null
          status: string
          title: string
          user_id: string
        }
        Update: {
          activity_key?: string
          category?: string
          created_at?: string
          duration_min?: number
          id?: string
          plan_date?: string
          reaction?: string | null
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          activity_key: string | null
          activity_title: string | null
          content: string
          created_at: string
          id: string
          role: string
          show_help: boolean
          thread_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_key?: string | null
          activity_title?: string | null
          content: string
          created_at?: string
          id?: string
          role: string
          show_help?: boolean
          thread_id?: string | null
          user_id: string
        }
        Update: {
          activity_key?: string | null
          activity_title?: string | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          show_help?: boolean
          thread_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_owner_fk"
            columns: ["thread_id", "user_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          activity_key: string | null
          created_at: string
          id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_key?: string | null
          created_at?: string
          id?: string
          title?: string
          user_id: string
        }
        Update: {
          activity_key?: string | null
          created_at?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      child_profiles: {
        Row: {
          bed_time: string
          bilingual: boolean
          birth_date: string
          child_name: string
          city: string
          created_at: string
          evening_minutes: number
          id: string
          interest_tags: string[]
          interests: string
          morning_minutes: number
          nap_end: string
          nap_start: string
          naps: NonNullable<Json>
          photo_consent_at: string | null
          updated_at: string
          user_id: string
          wake_time: string
          weekend_minutes: number
        }
        ComputedFields: never
        Insert: {
          bed_time?: string
          bilingual?: boolean
          birth_date: string
          child_name: string
          city?: string
          created_at?: string
          evening_minutes?: number
          id?: string
          interest_tags?: string[]
          interests?: string
          morning_minutes?: number
          nap_end?: string
          nap_start?: string
          naps?: NonNullable<Json>
          photo_consent_at?: string | null
          updated_at?: string
          user_id: string
          wake_time?: string
          weekend_minutes?: number
        }
        Update: {
          bed_time?: string
          bilingual?: boolean
          birth_date?: string
          child_name?: string
          city?: string
          created_at?: string
          evening_minutes?: number
          id?: string
          interest_tags?: string[]
          interests?: string
          morning_minutes?: number
          nap_end?: string
          nap_start?: string
          naps?: NonNullable<Json>
          photo_consent_at?: string | null
          updated_at?: string
          user_id?: string
          wake_time?: string
          weekend_minutes?: number
        }
        Relationships: []
      }
      daily_plans: {
        Row: {
          activities: NonNullable<Json>
          created_at: string
          id: string
          language: string
          plan_date: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activities?: NonNullable<Json>
          created_at?: string
          id?: string
          language?: string
          plan_date: string
          source?: string
          user_id: string
        }
        Update: {
          activities?: NonNullable<Json>
          created_at?: string
          id?: string
          language?: string
          plan_date?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      milestone_checks: {
        Row: {
          created_at: string
          id: string
          milestone_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          milestone_id: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          milestone_id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      moments: {
        Row: {
          activity_key: string
          activity_title: string
          created_at: string
          id: string
          photo_path: string
          plan_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_key: string
          activity_title: string
          created_at?: string
          id?: string
          photo_path: string
          plan_date: string
          user_id: string
        }
        Update: {
          activity_key?: string
          activity_title?: string
          created_at?: string
          id?: string
          photo_path?: string
          plan_date?: string
          user_id?: string
        }
        Relationships: []
      }
      parent_moods: {
        Row: {
          created_at: string
          id: string
          mood: string
          mood_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mood: string
          mood_date: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mood?: string
          mood_date?: string
          user_id?: string
        }
        Relationships: []
      }
      ritual_checks: {
        Row: {
          check_date: string
          created_at: string
          id: string
          minutes: number
          ritual_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          check_date: string
          created_at?: string
          id?: string
          minutes?: number
          ritual_id: string
          user_id: string
        }
        Update: {
          check_date?: string
          created_at?: string
          id?: string
          minutes?: number
          ritual_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ritual_checks_ritual_id_fkey"
            columns: ["ritual_id"]
            isOneToOne: false
            referencedRelation: "rituals"
            referencedColumns: ["id"]
          },
        ]
      }
      rituals: {
        Row: {
          anchor: string
          created_at: string
          id: string
          minutes: number
          template_key: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anchor: string
          created_at?: string
          id?: string
          minutes?: number
          template_key?: string | null
          title?: string
          user_id: string
        }
        Update: {
          anchor?: string
          created_at?: string
          id?: string
          minutes?: number
          template_key?: string | null
          title?: string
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
