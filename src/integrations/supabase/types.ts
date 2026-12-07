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
      admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      attempts: {
        Row: {
          child_id: string
          correct: boolean
          created_at: string
          id: string
          lesson_id: string
          opportunities: number
          prompt_level: string
          session_id: string
          step_index: number
          step_key: string | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          correct?: boolean
          created_at?: string
          id?: string
          lesson_id: string
          opportunities?: number
          prompt_level: string
          session_id: string
          step_index: number
          step_key?: string | null
        }
        Update: {
          child_id?: string
          correct?: boolean
          created_at?: string
          id?: string
          lesson_id?: string
          opportunities?: number
          prompt_level?: string
          session_id?: string
          step_index?: number
          step_key?: string | null
        }
        Relationships: []
      }
      caregiver_notes: {
        Row: {
          author_id: string
          child_id: string
          created_at: string
          id: string
          lesson_id: string | null
          note: string
          step_index: number | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          child_id: string
          created_at?: string
          id?: string
          lesson_id?: string | null
          note: string
          step_index?: number | null
        }
        Update: {
          author_id?: string
          child_id?: string
          created_at?: string
          id?: string
          lesson_id?: string | null
          note?: string
          step_index?: number | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      child_settings: {
        Row: {
          calm_mode: boolean
          child_id: string
          mastery_pct: number
          mastery_sessions: number
          reward_name: string
          token_goal: number
          tokens: number
        }
        ComputedFields: never
        Insert: {
          calm_mode?: boolean
          child_id: string
          mastery_pct?: number
          mastery_sessions?: number
          reward_name?: string
          token_goal?: number
          tokens?: number
        }
        Update: {
          calm_mode?: boolean
          child_id?: string
          mastery_pct?: number
          mastery_sessions?: number
          reward_name?: string
          token_goal?: number
          tokens?: number
        }
        Relationships: []
      }
      class_students: {
        Row: {
          child_id: string
          class_id: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          class_id: string
        }
        Update: {
          child_id?: string
          class_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          created_at: string
          id: string
          join_code: string
          name: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          join_code?: string
          name: string
          teacher_id: string
        }
        Update: {
          created_at?: string
          id?: string
          join_code?: string
          name?: string
          teacher_id?: string
        }
        Relationships: []
      }
      custom_lessons: {
        Row: {
          class_id: string | null
          created_at: string
          emoji: string
          id: string
          steps: NonNullable<Json>
          teacher_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          emoji?: string
          id?: string
          steps?: NonNullable<Json>
          teacher_id: string
          title: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          emoji?: string
          id?: string
          steps?: NonNullable<Json>
          teacher_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_lessons_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_levels: {
        Row: {
          child_id: string
          created_at: string
          created_by: string
          emoji: string
          id: string
          program: string
          steps: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          created_by?: string
          emoji?: string
          id?: string
          program: string
          steps?: NonNullable<Json>
          title: string
        }
        Update: {
          child_id?: string
          created_at?: string
          created_by?: string
          emoji?: string
          id?: string
          program?: string
          steps?: NonNullable<Json>
          title?: string
        }
        Relationships: []
      }
      extra_levels: {
        Row: {
          child_id: string
          games: string[]
          sections: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          games?: string[]
          sections?: string[]
          updated_at?: string
        }
        Update: {
          child_id?: string
          games?: string[]
          sections?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      learning_profiles: {
        Row: {
          aac_buttons: NonNullable<Json>
          animations: boolean
          arabic_config: NonNullable<Json>
          audio_volume: number
          child_id: string
          communication_method: string
          errorless: boolean
          fade_after_sessions: number
          goals: NonNullable<Json>
          learning_preferences: string[]
          locked_supports: string[]
          low_brightness: boolean
          pathway: string[]
          praise: boolean
          prompt_hierarchy: string[]
          reduced_motion: boolean
          response_mode: string
          sensory_preferences: string[]
          simplified_layout: boolean
          skill_level: string
          sound_effects: boolean
          token_board: boolean
          updated_at: string
          updated_by: string | null
          visual_over_sound: boolean
          wait_time_sec: number
        }
        ComputedFields: never
        Insert: {
          aac_buttons?: NonNullable<Json>
          animations?: boolean
          arabic_config?: NonNullable<Json>
          audio_volume?: number
          child_id: string
          communication_method?: string
          errorless?: boolean
          fade_after_sessions?: number
          goals?: NonNullable<Json>
          learning_preferences?: string[]
          locked_supports?: string[]
          low_brightness?: boolean
          pathway?: string[]
          praise?: boolean
          prompt_hierarchy?: string[]
          reduced_motion?: boolean
          response_mode?: string
          sensory_preferences?: string[]
          simplified_layout?: boolean
          skill_level?: string
          sound_effects?: boolean
          token_board?: boolean
          updated_at?: string
          updated_by?: string | null
          visual_over_sound?: boolean
          wait_time_sec?: number
        }
        Update: {
          aac_buttons?: NonNullable<Json>
          animations?: boolean
          arabic_config?: NonNullable<Json>
          audio_volume?: number
          child_id?: string
          communication_method?: string
          errorless?: boolean
          fade_after_sessions?: number
          goals?: NonNullable<Json>
          learning_preferences?: string[]
          locked_supports?: string[]
          low_brightness?: boolean
          pathway?: string[]
          praise?: boolean
          prompt_hierarchy?: string[]
          reduced_motion?: boolean
          response_mode?: string
          sensory_preferences?: string[]
          simplified_layout?: boolean
          skill_level?: string
          sound_effects?: boolean
          token_board?: boolean
          updated_at?: string
          updated_by?: string | null
          visual_over_sound?: boolean
          wait_time_sec?: number
        }
        Relationships: []
      }
      parent_children: {
        Row: {
          child_id: string
          parent_id: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          parent_id: string
        }
        Update: {
          child_id?: string
          parent_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar: string
          created_at: string
          display_name: string
          id: string
          kid_username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar?: string
          created_at?: string
          display_name?: string
          id: string
          kid_username?: string | null
        }
        Update: {
          avatar?: string
          created_at?: string
          display_name?: string
          id?: string
          kid_username?: string | null
        }
        Relationships: []
      }
      step_customizations: {
        Row: {
          child_id: string
          lesson_id: string
          steps: NonNullable<Json>
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          lesson_id: string
          steps?: NonNullable<Json>
          updated_at?: string
          updated_by?: string
        }
        Update: {
          child_id?: string
          lesson_id?: string
          steps?: NonNullable<Json>
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      task_assignments: {
        Row: {
          assigned_by: string
          child_id: string
          created_at: string
          id: string
          purpose: string | null
          removed_at: string | null
          removed_by: string | null
          task_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string
          child_id: string
          created_at?: string
          id?: string
          purpose?: string | null
          removed_at?: string | null
          removed_by?: string | null
          task_id: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string
          child_id?: string
          created_at?: string
          id?: string
          purpose?: string | null
          removed_at?: string | null
          removed_by?: string | null
          task_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_see_child: { Args: { _child: string }; Returns: boolean }
      child_in_class: { Args: { _class: string }; Returns: boolean }
      claim_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_parent_of: { Args: { _child: string }; Returns: boolean }
      is_teacher_of: { Args: { _child: string }; Returns: boolean }
      join_class: { Args: { _child: string; _code: string }; Returns: string }
    }
    Enums: {
      app_role: "kid" | "parent" | "teacher"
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
    Enums: {
      app_role: ["kid", "parent", "teacher"],
    },
  },
} as const
