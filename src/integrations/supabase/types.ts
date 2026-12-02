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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      ai_estimate_requests: {
        Row: {
          address: string | null
          created_at: string
          description: string
          id: string
          items_identified: string[]
          load_size: string | null
          name: string
          phone: string
          photo_count: number
          photo_paths: string[]
          price_high: number | null
          price_low: number | null
          status: string
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          description: string
          id?: string
          items_identified?: string[]
          load_size?: string | null
          name: string
          phone: string
          photo_count?: number
          photo_paths?: string[]
          price_high?: number | null
          price_low?: number | null
          status?: string
          summary?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          description?: string
          id?: string
          items_identified?: string[]
          load_size?: string | null
          name?: string
          phone?: string
          photo_count?: number
          photo_paths?: string[]
          price_high?: number | null
          price_low?: number | null
          status?: string
          summary?: string | null
        }
        Relationships: []
      }
      blg_articles: {
        Row: {
          article_created_at: string | null
          article_updated_at: string | null
          content_html: string | null
          faq_json_ld: Json | null
          hero_image_url: string | null
          id: number
          json_ld: Json | null
          language_code: string | null
          meta_description: string | null
          previous_slugs: string[]
          slug: string
          synced_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          article_created_at?: string | null
          article_updated_at?: string | null
          content_html?: string | null
          faq_json_ld?: Json | null
          hero_image_url?: string | null
          id: number
          json_ld?: Json | null
          language_code?: string | null
          meta_description?: string | null
          previous_slugs?: string[]
          slug: string
          synced_at?: string
          title: string
        }
        Update: {
          article_created_at?: string | null
          article_updated_at?: string | null
          content_html?: string | null
          faq_json_ld?: Json | null
          hero_image_url?: string | null
          id?: number
          json_ld?: Json | null
          language_code?: string | null
          meta_description?: string | null
          previous_slugs?: string[]
          slug?: string
          synced_at?: string
          title?: string
        }
        Relationships: []
      }
      blg_sync_state: {
        Row: {
          backoff_seconds: number
          id: number
          last_run_at: string | null
          lease_until: string | null
          list_complete: boolean
          list_offset: number
          next_allowed_at: string | null
        }
        ComputedFields: never
        Insert: {
          backoff_seconds?: number
          id?: number
          last_run_at?: string | null
          lease_until?: string | null
          list_complete?: boolean
          list_offset?: number
          next_allowed_at?: string | null
        }
        Update: {
          backoff_seconds?: number
          id?: number
          last_run_at?: string | null
          lease_until?: string | null
          list_complete?: boolean
          list_offset?: number
          next_allowed_at?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      estimate_events: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          description: string | null
          device: string | null
          est_credits: number | null
          id: string
          input_tokens: number | null
          items_identified: string[]
          load_size: string | null
          locked_in: boolean
          locked_in_at: string | null
          output_tokens: number | null
          page: string | null
          photo_count: number
          photo_paths: string[]
          price_high: number | null
          price_low: number | null
          referrer: string | null
          region: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          device?: string | null
          est_credits?: number | null
          id?: string
          input_tokens?: number | null
          items_identified?: string[]
          load_size?: string | null
          locked_in?: boolean
          locked_in_at?: string | null
          output_tokens?: number | null
          page?: string | null
          photo_count?: number
          photo_paths?: string[]
          price_high?: number | null
          price_low?: number | null
          referrer?: string | null
          region?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          device?: string | null
          est_credits?: number | null
          id?: string
          input_tokens?: number | null
          items_identified?: string[]
          load_size?: string | null
          locked_in?: boolean
          locked_in_at?: string | null
          output_tokens?: number | null
          page?: string | null
          photo_count?: number
          photo_paths?: string[]
          price_high?: number | null
          price_low?: number | null
          referrer?: string | null
          region?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      google_reviews_cache: {
        Row: {
          fetched_at: string
          id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          id: string
          payload?: NonNullable<Json>
        }
        Update: {
          fetched_at?: string
          id?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      jobs_and_schedule: {
        Row: {
          address: string | null
          assigned_crew: string | null
          created_at: string
          customer_name: string | null
          id: string
          load_size: string | null
          notes: string | null
          phone: string | null
          price: number | null
          scheduled_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          assigned_crew?: string | null
          created_at?: string
          customer_name?: string | null
          id?: string
          load_size?: string | null
          notes?: string | null
          phone?: string | null
          price?: number | null
          scheduled_at?: string | null
          status?: string
          title: string
        }
        Update: {
          address?: string | null
          assigned_crew?: string | null
          created_at?: string
          customer_name?: string | null
          id?: string
          load_size?: string | null
          notes?: string | null
          phone?: string | null
          price?: number | null
          scheduled_at?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      quote_requests: {
        Row: {
          created_at: string
          details: string
          id: string
          location: string
          name: string
          phone: string
          photo_paths: string[]
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: string
          id?: string
          location: string
          name: string
          phone: string
          photo_paths?: string[]
          status?: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          location?: string
          name?: string
          phone?: string
          photo_paths?: string[]
          status?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      blg_claim_lease: {
        Args: Record<PropertyKey, never>
        Returns: {
          backoff_seconds: number
          id: number
          last_run_at: string | null
          lease_until: string | null
          list_complete: boolean
          list_offset: number
          next_allowed_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "blg_sync_state"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      blg_mark_call: { Args: { _gap_ms: number }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "staff" | "user"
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
      app_role: ["admin", "staff", "user"],
    },
  },
} as const
