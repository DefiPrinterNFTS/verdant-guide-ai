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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      care_logs: {
        Row: {
          care_type: string
          created_at: string
          id: string
          notes: string | null
          performed_at: string
          photo_url: string | null
          plant_id: string
          user_id: string
        }
        Insert: {
          care_type: string
          created_at?: string
          id?: string
          notes?: string | null
          performed_at?: string
          photo_url?: string | null
          plant_id: string
          user_id: string
        }
        Update: {
          care_type?: string
          created_at?: string
          id?: string
          notes?: string | null
          performed_at?: string
          photo_url?: string | null
          plant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "care_logs_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_logs_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants_with_next_care"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          ai_response: string
          conversation_context: Json | null
          created_at: string
          id: string
          plant_id: string | null
          response_time_ms: number | null
          session_id: string | null
          tokens_used: number | null
          user_id: string
          user_message: string
          user_rating: number | null
        }
        Insert: {
          ai_response: string
          conversation_context?: Json | null
          created_at?: string
          id?: string
          plant_id?: string | null
          response_time_ms?: number | null
          session_id?: string | null
          tokens_used?: number | null
          user_id: string
          user_message: string
          user_rating?: number | null
        }
        Update: {
          ai_response?: string
          conversation_context?: Json | null
          created_at?: string
          id?: string
          plant_id?: string | null
          response_time_ms?: number | null
          session_id?: string | null
          tokens_used?: number | null
          user_id?: string
          user_message?: string
          user_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversations_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_conversations_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants_with_next_care"
            referencedColumns: ["id"]
          },
        ]
      }
      plantes: {
        Row: {
          care_notes: Json | null
          common_name: string | null
          created_at: string | null
          description: string | null
          fertilizer_days: number | null
          id: number
          light_level: string | null
          plant_name: string | null
          repotting_months: number | null
          scientific_name: string | null
          updated_at: string | null
          watering_days: number | null
        }
        Insert: {
          care_notes?: Json | null
          common_name?: string | null
          created_at?: string | null
          description?: string | null
          fertilizer_days?: number | null
          id?: number
          light_level?: string | null
          plant_name?: string | null
          repotting_months?: number | null
          scientific_name?: string | null
          updated_at?: string | null
          watering_days?: number | null
        }
        Update: {
          care_notes?: Json | null
          common_name?: string | null
          created_at?: string | null
          description?: string | null
          fertilizer_days?: number | null
          id?: number
          light_level?: string | null
          plant_name?: string | null
          repotting_months?: number | null
          scientific_name?: string | null
          updated_at?: string | null
          watering_days?: number | null
        }
        Relationships: []
      }
      plants: {
        Row: {
          common_name: string | null
          created_at: string
          description: string | null
          fertilizing_frequency: number | null
          health_status: string | null
          id: string
          last_fertilizing: string | null
          last_repotting: string | null
          last_watering: string | null
          light_condition: string | null
          name: string
          next_fertilizing: string | null
          next_repotting: string | null
          next_watering: string | null
          notes: string | null
          photo_url: string | null
          repotting_frequency: number | null
          room: string | null
          species: string | null
          updated_at: string
          user_id: string
          watering_frequency: number | null
        }
        Insert: {
          common_name?: string | null
          created_at?: string
          description?: string | null
          fertilizing_frequency?: number | null
          health_status?: string | null
          id?: string
          last_fertilizing?: string | null
          last_repotting?: string | null
          last_watering?: string | null
          light_condition?: string | null
          name: string
          next_fertilizing?: string | null
          next_repotting?: string | null
          next_watering?: string | null
          notes?: string | null
          photo_url?: string | null
          repotting_frequency?: number | null
          room?: string | null
          species?: string | null
          updated_at?: string
          user_id: string
          watering_frequency?: number | null
        }
        Update: {
          common_name?: string | null
          created_at?: string
          description?: string | null
          fertilizing_frequency?: number | null
          health_status?: string | null
          id?: string
          last_fertilizing?: string | null
          last_repotting?: string | null
          last_watering?: string | null
          light_condition?: string | null
          name?: string
          next_fertilizing?: string | null
          next_repotting?: string | null
          next_watering?: string | null
          notes?: string | null
          photo_url?: string | null
          repotting_frequency?: number | null
          room?: string | null
          species?: string | null
          updated_at?: string
          user_id?: string
          watering_frequency?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          id: string
          last_login_at: string | null
          name: string
          notification_preferences: Json
          onboarding_completed: boolean
          onboarding_step: string | null
          phone: string | null
          plan_type: string
          signup_source: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_end_date: string | null
          subscription_status: string
          trial_end_date: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          id: string
          last_login_at?: string | null
          name: string
          notification_preferences?: Json
          onboarding_completed?: boolean
          onboarding_step?: string | null
          phone?: string | null
          plan_type?: string
          signup_source?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_end_date?: string | null
          subscription_status?: string
          trial_end_date?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          last_login_at?: string | null
          name?: string
          notification_preferences?: Json
          onboarding_completed?: boolean
          onboarding_step?: string | null
          phone?: string | null
          plan_type?: string
          signup_source?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_end_date?: string | null
          subscription_status?: string
          trial_end_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          notification_sent: boolean | null
          notification_type: string | null
          plant_id: string
          reminder_type: string
          scheduled_for: string
          sent_at: string | null
          snoozed_until: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          notification_sent?: boolean | null
          notification_type?: string | null
          plant_id: string
          reminder_type: string
          scheduled_for: string
          sent_at?: string | null
          snoozed_until?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          notification_sent?: boolean | null
          notification_type?: string | null
          plant_id?: string
          reminder_type?: string
          scheduled_for?: string
          sent_at?: string | null
          snoozed_until?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants_with_next_care"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      plants_with_next_care: {
        Row: {
          common_name: string | null
          created_at: string | null
          description: string | null
          fertilizing_frequency: number | null
          health_status: string | null
          id: string | null
          last_fertilizing: string | null
          last_repotting: string | null
          last_watering: string | null
          light_condition: string | null
          name: string | null
          next_care_date: string | null
          next_fertilizing: string | null
          next_repotting: string | null
          next_watering: string | null
          notes: string | null
          photo_url: string | null
          repotting_frequency: number | null
          room: string | null
          species: string | null
          updated_at: string | null
          urgent_care_needed: string | null
          user_id: string | null
          watering_frequency: number | null
        }
        Insert: {
          common_name?: string | null
          created_at?: string | null
          description?: string | null
          fertilizing_frequency?: number | null
          health_status?: string | null
          id?: string | null
          last_fertilizing?: string | null
          last_repotting?: string | null
          last_watering?: string | null
          light_condition?: string | null
          name?: string | null
          next_care_date?: never
          next_fertilizing?: string | null
          next_repotting?: string | null
          next_watering?: string | null
          notes?: string | null
          photo_url?: string | null
          repotting_frequency?: number | null
          room?: string | null
          species?: string | null
          updated_at?: string | null
          urgent_care_needed?: never
          user_id?: string | null
          watering_frequency?: number | null
        }
        Update: {
          common_name?: string | null
          created_at?: string | null
          description?: string | null
          fertilizing_frequency?: number | null
          health_status?: string | null
          id?: string | null
          last_fertilizing?: string | null
          last_repotting?: string | null
          last_watering?: string | null
          light_condition?: string | null
          name?: string | null
          next_care_date?: never
          next_fertilizing?: string | null
          next_repotting?: string | null
          next_watering?: string | null
          notes?: string | null
          photo_url?: string | null
          repotting_frequency?: number | null
          room?: string | null
          species?: string | null
          updated_at?: string | null
          urgent_care_needed?: never
          user_id?: string | null
          watering_frequency?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_user_daily_tasks: {
        Args: { p_user_id: string }
        Returns: {
          care_type: string
          days_overdue: number
          plant_id: string
          plant_name: string
        }[]
      }
      update_next_care_date: {
        Args: { p_care_type: string; p_plant_id: string }
        Returns: undefined
      }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
