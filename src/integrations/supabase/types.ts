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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_type: string
          after: Json | null
          at: string
          before: Json | null
          error_code: string | null
          error_message: string | null
          id: string
          request_id: string | null
          resource_id: string | null
          resource_type: string | null
          result: string
          source: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_type: string
          after?: Json | null
          at?: string
          before?: Json | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          request_id?: string | null
          resource_id?: string | null
          resource_type?: string | null
          result?: string
          source?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_type?: string
          after?: Json | null
          at?: string
          before?: Json | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          request_id?: string | null
          resource_id?: string | null
          resource_type?: string | null
          result?: string
          source?: string | null
        }
        Relationships: []
      }
      agent_actors: {
        Row: {
          capabilities: Json
          display_name: string
          id: string
          key: string
          last_error: string | null
          last_handoff_at: string | null
          last_seen_at: string | null
          role: string
          status: string
        }
        Insert: {
          capabilities?: Json
          display_name: string
          id?: string
          key: string
          last_error?: string | null
          last_handoff_at?: string | null
          last_seen_at?: string | null
          role: string
          status?: string
        }
        Update: {
          capabilities?: Json
          display_name?: string
          id?: string
          key?: string
          last_error?: string | null
          last_handoff_at?: string | null
          last_seen_at?: string | null
          role?: string
          status?: string
        }
        Relationships: []
      }
      alerts: {
        Row: {
          dedupe_key: string | null
          first_seen: string
          id: string
          kind: string
          last_seen: string
          next_action: string | null
          owner: string | null
          related_id: string | null
          related_type: string | null
          resolution_note: string | null
          severity: string
          source: string | null
          status: string
          title: string
        }
        Insert: {
          dedupe_key?: string | null
          first_seen?: string
          id?: string
          kind: string
          last_seen?: string
          next_action?: string | null
          owner?: string | null
          related_id?: string | null
          related_type?: string | null
          resolution_note?: string | null
          severity: string
          source?: string | null
          status?: string
          title: string
        }
        Update: {
          dedupe_key?: string | null
          first_seen?: string
          id?: string
          kind?: string
          last_seen?: string
          next_action?: string | null
          owner?: string | null
          related_id?: string | null
          related_type?: string | null
          resolution_note?: string | null
          severity?: string
          source?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      control_requests: {
        Row: {
          acknowledged_at: string | null
          command: string
          created_at: string
          id: string
          params: Json | null
          requested_by: string | null
          status: string
          target: string
        }
        Insert: {
          acknowledged_at?: string | null
          command: string
          created_at?: string
          id?: string
          params?: Json | null
          requested_by?: string | null
          status?: string
          target: string
        }
        Update: {
          acknowledged_at?: string | null
          command?: string
          created_at?: string
          id?: string
          params?: Json | null
          requested_by?: string | null
          status?: string
          target?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_requests: {
        Row: {
          at: string
          idempotency_key: string
          kind: string
          source: string
        }
        Insert: {
          at?: string
          idempotency_key: string
          kind: string
          source: string
        }
        Update: {
          at?: string
          idempotency_key?: string
          kind?: string
          source?: string
        }
        Relationships: []
      }
      integrations: {
        Row: {
          capabilities: Json
          display_name: string
          id: string
          last_error_at: string | null
          last_error_summary: string | null
          last_success_at: string | null
          metadata: Json
          provider: string
          status: string
          updated_at: string
        }
        Insert: {
          capabilities?: Json
          display_name: string
          id?: string
          last_error_at?: string | null
          last_error_summary?: string | null
          last_success_at?: string | null
          metadata?: Json
          provider: string
          status?: string
          updated_at?: string
        }
        Update: {
          capabilities?: Json
          display_name?: string
          id?: string
          last_error_at?: string | null
          last_error_summary?: string | null
          last_success_at?: string | null
          metadata?: Json
          provider?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      listing_jobs: {
        Row: {
          attempt_count: number
          completed_at: string | null
          created_at: string
          error_code: string | null
          error_summary: string | null
          id: string
          idempotency_key: string | null
          publish_mode: string
          shopify_product_id: string | null
          started_at: string | null
          status: string
          supplier_match_id: string | null
          trend_pick_id: string | null
        }
        Insert: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          error_summary?: string | null
          id?: string
          idempotency_key?: string | null
          publish_mode?: string
          shopify_product_id?: string | null
          started_at?: string | null
          status?: string
          supplier_match_id?: string | null
          trend_pick_id?: string | null
        }
        Update: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          error_summary?: string | null
          id?: string
          idempotency_key?: string | null
          publish_mode?: string
          shopify_product_id?: string | null
          started_at?: string | null
          status?: string
          supplier_match_id?: string | null
          trend_pick_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_jobs_trend_pick_id_fkey"
            columns: ["trend_pick_id"]
            isOneToOne: false
            referencedRelation: "trend_picks"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          name: string
          order_id: string
          price: number
          product_id: string | null
          quantity: number
        }
        Insert: {
          id?: string
          name: string
          order_id: string
          price: number
          product_id?: string | null
          quantity: number
        }
        Update: {
          id?: string
          name?: string
          order_id?: string
          price?: number
          product_id?: string | null
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          currency: string
          id: string
          status: Database["public"]["Enums"]["order_status"]
          total: number
          user_id: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          status?: Database["public"]["Enums"]["order_status"]
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          status?: Database["public"]["Enums"]["order_status"]
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      policies: {
        Row: {
          effective_at: string
          id: string
          key: string
          owner: string
          scope: string
          value: Json
          version: number
        }
        Insert: {
          effective_at?: string
          id?: string
          key: string
          owner?: string
          scope?: string
          value: Json
          version: number
        }
        Update: {
          effective_at?: string
          id?: string
          key?: string
          owner?: string
          scope?: string
          value?: Json
          version?: number
        }
        Relationships: []
      }
      product_notes: {
        Row: {
          listing_source: string | null
          note: string
          shopify_product_id: string
          supplier: string | null
          supplier_sku: string | null
          updated_at: string
        }
        Insert: {
          listing_source?: string | null
          note?: string
          shopify_product_id: string
          supplier?: string | null
          supplier_sku?: string | null
          updated_at?: string
        }
        Update: {
          listing_source?: string | null
          note?: string
          shopify_product_id?: string
          supplier?: string | null
          supplier_sku?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          currency: string
          description: string | null
          dimensions: string | null
          editor_notes: string | null
          id: string
          image_url: string | null
          is_new: boolean
          lifestyle_image_url: string | null
          material: string | null
          name: string
          price: number
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["product_status"]
          weight: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          dimensions?: string | null
          editor_notes?: string | null
          id?: string
          image_url?: string | null
          is_new?: boolean
          lifestyle_image_url?: string | null
          material?: string | null
          name: string
          price: number
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["product_status"]
          weight?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          dimensions?: string | null
          editor_notes?: string | null
          id?: string
          image_url?: string | null
          is_new?: boolean
          lifestyle_image_url?: string | null
          material?: string | null
          name?: string
          price?: number
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["product_status"]
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      purchase_requests: {
        Row: {
          amount: number | null
          created_at: string
          currency: string | null
          decided_at: string | null
          decided_by: string | null
          description: string
          id: string
          requested_by: string | null
          status: string
          trend_pick_id: string | null
        }
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          description: string
          id?: string
          requested_by?: string | null
          status?: string
          trend_pick_id?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          description?: string
          id?: string
          requested_by?: string | null
          status?: string
          trend_pick_id?: string | null
        }
        Relationships: []
      }
      quality_checks: {
        Row: {
          check_type: string
          checked_at: string
          checked_by: string | null
          evidence: Json | null
          id: string
          resource_id: string
          resource_type: string
          result: string
        }
        Insert: {
          check_type: string
          checked_at?: string
          checked_by?: string | null
          evidence?: Json | null
          id?: string
          resource_id: string
          resource_type: string
          result: string
        }
        Update: {
          check_type?: string
          checked_at?: string
          checked_by?: string | null
          evidence?: Json | null
          id?: string
          resource_id?: string
          resource_type?: string
          result?: string
        }
        Relationships: []
      }
      restock_runs: {
        Row: {
          actor: string | null
          actual_count: number | null
          completed_at: string | null
          created_at: string
          error_summary: string | null
          external_id: string | null
          id: string
          results: Json | null
          scheduled_at: string | null
          started_at: string | null
          status: string
          supplier: string
          target_categories: string[]
          target_count: number | null
        }
        Insert: {
          actor?: string | null
          actual_count?: number | null
          completed_at?: string | null
          created_at?: string
          error_summary?: string | null
          external_id?: string | null
          id?: string
          results?: Json | null
          scheduled_at?: string | null
          started_at?: string | null
          status?: string
          supplier?: string
          target_categories?: string[]
          target_count?: number | null
        }
        Update: {
          actor?: string | null
          actual_count?: number | null
          completed_at?: string | null
          created_at?: string
          error_summary?: string | null
          external_id?: string | null
          id?: string
          results?: Json | null
          scheduled_at?: string | null
          started_at?: string | null
          status?: string
          supplier?: string
          target_categories?: string[]
          target_count?: number | null
        }
        Relationships: []
      }
      run_events: {
        Row: {
          at: string
          detail: Json | null
          event: string
          id: string
          run_id: string
        }
        Insert: {
          at?: string
          detail?: Json | null
          event: string
          id?: string
          run_id: string
        }
        Update: {
          at?: string
          detail?: Json | null
          event?: string
          id?: string
          run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "run_events_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "restock_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      slack_events: {
        Row: {
          actor: string | null
          at: string
          channel: string | null
          id: string
          related_id: string | null
          related_type: string | null
          result: string | null
          text_excerpt: string | null
        }
        Insert: {
          actor?: string | null
          at?: string
          channel?: string | null
          id?: string
          related_id?: string | null
          related_type?: string | null
          result?: string | null
          text_excerpt?: string | null
        }
        Update: {
          actor?: string | null
          at?: string
          channel?: string | null
          id?: string
          related_id?: string | null
          related_type?: string | null
          result?: string | null
          text_excerpt?: string | null
        }
        Relationships: []
      }
      slack_watch_status: {
        Row: {
          bot_identity: string | null
          channel: string | null
          enabled: boolean | null
          id: string
          lag_seconds: number | null
          last_error: string | null
          last_mention_at: string | null
          last_poll_at: string | null
          last_reply_at: string | null
          poll_cadence_seconds: number | null
          scopes: Json | null
          updated_at: string
          workspace: string | null
        }
        Insert: {
          bot_identity?: string | null
          channel?: string | null
          enabled?: boolean | null
          id?: string
          lag_seconds?: number | null
          last_error?: string | null
          last_mention_at?: string | null
          last_poll_at?: string | null
          last_reply_at?: string | null
          poll_cadence_seconds?: number | null
          scopes?: Json | null
          updated_at?: string
          workspace?: string | null
        }
        Update: {
          bot_identity?: string | null
          channel?: string | null
          enabled?: boolean | null
          id?: string
          lag_seconds?: number | null
          last_error?: string | null
          last_mention_at?: string | null
          last_poll_at?: string | null
          last_reply_at?: string | null
          poll_cadence_seconds?: number | null
          scopes?: Json | null
          updated_at?: string
          workspace?: string | null
        }
        Relationships: []
      }
      supplier_matches: {
        Row: {
          available_quantity: number | null
          cost: number | null
          currency: string | null
          fetched_at: string
          id: string
          media: Json | null
          shipping_estimate: string | null
          supplier: string
          supplier_product_id: string | null
          supplier_url: string | null
          trend_pick_id: string
          variants: Json | null
          warehouse: string | null
        }
        Insert: {
          available_quantity?: number | null
          cost?: number | null
          currency?: string | null
          fetched_at?: string
          id?: string
          media?: Json | null
          shipping_estimate?: string | null
          supplier: string
          supplier_product_id?: string | null
          supplier_url?: string | null
          trend_pick_id: string
          variants?: Json | null
          warehouse?: string | null
        }
        Update: {
          available_quantity?: number | null
          cost?: number | null
          currency?: string | null
          fetched_at?: string
          id?: string
          media?: Json | null
          shipping_estimate?: string | null
          supplier?: string
          supplier_product_id?: string | null
          supplier_url?: string | null
          trend_pick_id?: string
          variants?: Json | null
          warehouse?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_matches_trend_pick_id_fkey"
            columns: ["trend_pick_id"]
            isOneToOne: false
            referencedRelation: "trend_picks"
            referencedColumns: ["id"]
          },
        ]
      }
      trend_picks: {
        Row: {
          created_at: string
          duplicate_result: Json | null
          evidence_urls: string[]
          external_id: string
          flags: string[]
          gb_decided_at: string | null
          gb_decision: string | null
          gb_notes: string | null
          id: string
          image_url: string | null
          owner: string | null
          product_name: string
          proposed_price: number | null
          score: number | null
          selected_match_id: string | null
          shopify_product_id: string | null
          source: string
          status: string
          submitted_at: string
          trend_summary: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          duplicate_result?: Json | null
          evidence_urls?: string[]
          external_id: string
          flags?: string[]
          gb_decided_at?: string | null
          gb_decision?: string | null
          gb_notes?: string | null
          id?: string
          image_url?: string | null
          owner?: string | null
          product_name: string
          proposed_price?: number | null
          score?: number | null
          selected_match_id?: string | null
          shopify_product_id?: string | null
          source: string
          status?: string
          submitted_at?: string
          trend_summary?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          duplicate_result?: Json | null
          evidence_urls?: string[]
          external_id?: string
          flags?: string[]
          gb_decided_at?: string | null
          gb_decision?: string | null
          gb_notes?: string | null
          id?: string
          image_url?: string | null
          owner?: string | null
          product_name?: string
          proposed_price?: number | null
          score?: number | null
          selected_match_id?: string | null
          shopify_product_id?: string | null
          source?: string
          status?: string
          submitted_at?: string
          trend_summary?: string | null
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      order_status: "pending" | "paid" | "fulfilled" | "cancelled" | "refunded"
      product_status: "draft" | "active"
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
      app_role: ["admin", "moderator", "user"],
      order_status: ["pending", "paid", "fulfilled", "cancelled", "refunded"],
      product_status: ["draft", "active"],
    },
  },
} as const
