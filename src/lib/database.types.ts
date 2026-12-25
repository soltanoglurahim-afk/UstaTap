export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      areas: {
        Row: {
          created_at: string;
          id: number;
          is_active: boolean;
          kind: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          is_active?: boolean;
          kind?: string;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: never;
          is_active?: boolean;
          kind?: string;
          name?: string;
        };
        Relationships: [];
      };
      complaints: {
        Row: {
          created_at: string;
          decided_at: string | null;
          decided_by: string | null;
          id: string;
          master_id: string;
          note: string;
          reason: string;
          review_id: string;
          status: Database["public"]["Enums"]["complaint_status"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          master_id: string;
          note?: string;
          reason: string;
          review_id: string;
          status?: Database["public"]["Enums"]["complaint_status"];
        };
        Update: {
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          master_id?: string;
          note?: string;
          reason?: string;
          review_id?: string;
          status?: Database["public"]["Enums"]["complaint_status"];
        };
        Relationships: [
          {
            foreignKeyName: "complaints_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "complaints_review_id_fkey";
            columns: ["review_id"];
            isOneToOne: true;
            referencedRelation: "reviews";
            referencedColumns: ["id"];
          },
        ];
      };
      districts: {
        Row: {
          created_at: string;
          id: number;
          is_active: boolean;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          is_active?: boolean;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: never;
          is_active?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      email_accounts: {
        Row: {
          confirmed_at: string | null;
          created_at: string;
          email: string;
          is_gmail: boolean;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          confirmed_at?: string | null;
          created_at?: string;
          email: string;
          is_gmail?: never;
          user_id: string;
        };
        Update: {
          confirmed_at?: string | null;
          created_at?: string;
          email?: string;
          is_gmail?: never;
          user_id?: string;
        };
        Relationships: [];
      };
      master_areas: {
        Row: {
          area_id: number;
          master_id: string;
        };
        ComputedFields: never;
        Insert: {
          area_id: number;
          master_id: string;
        };
        Update: {
          area_id?: number;
          master_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "master_areas_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "master_areas_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      master_decisions: {
        Row: {
          created_at: string;
          decided_by: string | null;
          id: string;
          master_id: string;
          note: string | null;
          reason: string | null;
          status: Database["public"]["Enums"]["master_status"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          decided_by?: string | null;
          id?: string;
          master_id: string;
          note?: string | null;
          reason?: string | null;
          status: Database["public"]["Enums"]["master_status"];
        };
        Update: {
          created_at?: string;
          decided_by?: string | null;
          id?: string;
          master_id?: string;
          note?: string | null;
          reason?: string | null;
          status?: Database["public"]["Enums"]["master_status"];
        };
        Relationships: [
          {
            foreignKeyName: "master_decisions_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      master_districts: {
        Row: {
          district_id: number;
          master_id: string;
        };
        ComputedFields: never;
        Insert: {
          district_id: number;
          master_id: string;
        };
        Update: {
          district_id?: number;
          master_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "master_districts_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "master_districts_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      master_profiles: {
        Row: {
          accepts_urgent: boolean;
          bio: string;
          created_at: string;
          status: Database["public"]["Enums"]["master_status"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          accepts_urgent?: boolean;
          bio?: string;
          created_at?: string;
          status?: Database["public"]["Enums"]["master_status"];
          user_id: string;
        };
        Update: {
          accepts_urgent?: boolean;
          bio?: string;
          created_at?: string;
          status?: Database["public"]["Enums"]["master_status"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "master_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      master_work_images: {
        Row: {
          created_at: string;
          id: string;
          master_id: string;
          path: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          master_id: string;
          path: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          master_id?: string;
          path?: string;
        };
        Relationships: [
          {
            foreignKeyName: "master_work_images_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      notifications: {
        Row: {
          created_at: string;
          id: string;
          kind: string;
          read_at: string | null;
          request_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          kind: string;
          read_at?: string | null;
          request_id?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: string;
          read_at?: string | null;
          request_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: false;
            referencedRelation: "requests";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      private_details: {
        Row: {
          phone: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          phone?: string | null;
          user_id: string;
        };
        Update: {
          phone?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "private_details_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          district_id: number | null;
          full_name: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          district_id?: number | null;
          full_name: string;
          id: string;
        };
        Update: {
          created_at?: string;
          district_id?: number | null;
          full_name?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
        ];
      };
      request_contacts: {
        Row: {
          phone: string;
          request_id: string;
        };
        ComputedFields: never;
        Insert: {
          phone: string;
          request_id: string;
        };
        Update: {
          phone?: string;
          request_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "request_contacts_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: true;
            referencedRelation: "requests";
            referencedColumns: ["id"];
          },
        ];
      };
      request_images: {
        Row: {
          id: string;
          path: string;
          position: number;
          request_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          path: string;
          position: number;
          request_id: string;
        };
        Update: {
          id?: string;
          path?: string;
          position?: number;
          request_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "request_images_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: false;
            referencedRelation: "requests";
            referencedColumns: ["id"];
          },
        ];
      };
      requests: {
        Row: {
          area_id: number;
          created_at: string;
          description: string;
          district_id: number;
          expires_at: string;
          id: string;
          matched_count: number;
          resident_id: string;
          response_count: number;
          selected_response_id: string | null;
          status: Database["public"]["Enums"]["request_status"];
          timing: Database["public"]["Enums"]["request_timing"];
        };
        ComputedFields: never;
        Insert: {
          area_id: number;
          created_at?: string;
          description: string;
          district_id: number;
          expires_at?: string;
          id?: string;
          matched_count?: number;
          resident_id: string;
          response_count?: number;
          selected_response_id?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          timing: Database["public"]["Enums"]["request_timing"];
        };
        Update: {
          area_id?: number;
          created_at?: string;
          description?: string;
          district_id?: number;
          expires_at?: string;
          id?: string;
          matched_count?: number;
          resident_id?: string;
          response_count?: number;
          selected_response_id?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          timing?: Database["public"]["Enums"]["request_timing"];
        };
        Relationships: [
          {
            foreignKeyName: "requests_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "requests_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "requests_resident_id_fkey";
            columns: ["resident_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "requests_selected_response_fkey";
            columns: ["selected_response_id"];
            isOneToOne: false;
            referencedRelation: "responses";
            referencedColumns: ["id"];
          },
        ];
      };
      responses: {
        Row: {
          arrival_day: Database["public"]["Enums"]["arrival_day"];
          arrival_time: string;
          created_at: string;
          id: string;
          master_id: string;
          message: string;
          price_max: number;
          price_min: number;
          request_id: string;
        };
        ComputedFields: never;
        Insert: {
          arrival_day: Database["public"]["Enums"]["arrival_day"];
          arrival_time: string;
          created_at?: string;
          id?: string;
          master_id: string;
          message?: string;
          price_max: number;
          price_min: number;
          request_id: string;
        };
        Update: {
          arrival_day?: Database["public"]["Enums"]["arrival_day"];
          arrival_time?: string;
          created_at?: string;
          id?: string;
          master_id?: string;
          message?: string;
          price_max?: number;
          price_min?: number;
          request_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "responses_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "responses_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: false;
            referencedRelation: "requests";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          author_label: string;
          body: string;
          created_at: string;
          id: string;
          is_hidden: boolean;
          master_id: string;
          rating: number;
          reply: string | null;
          request_id: string;
        };
        ComputedFields: never;
        Insert: {
          author_label: string;
          body?: string;
          created_at?: string;
          id?: string;
          is_hidden?: boolean;
          master_id: string;
          rating: number;
          reply?: string | null;
          request_id: string;
        };
        Update: {
          author_label?: string;
          body?: string;
          created_at?: string;
          id?: string;
          is_hidden?: boolean;
          master_id?: string;
          rating?: number;
          reply?: string | null;
          request_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "reviews_request_id_fkey";
            columns: ["request_id"];
            isOneToOne: true;
            referencedRelation: "requests";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          granted_by: string | null;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          granted_by?: string | null;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          granted_by?: string | null;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      master_ratings: {
        Row: {
          master_id: string | null;
          rating: number | null;
          review_count: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "reviews_master_id_fkey";
            columns: ["master_id"];
            isOneToOne: false;
            referencedRelation: "master_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
    };
    Functions: {
      cancel_request: { Args: { p_request_id: string }; Returns: undefined };
      complete_request: { Args: { p_request_id: string }; Returns: undefined };
      consume_ai_quota: { Args: Record<PropertyKey, never>; Returns: boolean };
      create_request: {
        Args: {
          p_area_id: number;
          p_description: string;
          p_district_id: number;
          p_image_paths?: string[];
          p_phone: string;
          p_timing: Database["public"]["Enums"]["request_timing"];
        };
        Returns: string;
      };
      decide_master: {
        Args: {
          p_master_id: string;
          p_note?: string;
          p_reason?: string;
          p_status: Database["public"]["Enums"]["master_status"];
        };
        Returns: undefined;
      };
      get_request_contact: {
        Args: { p_request_id: string };
        Returns: {
          full_name: string;
          phone: string;
        }[];
      };
      grant_admin: { Args: { p_email: string }; Returns: undefined };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      list_admins: {
        Args: Record<PropertyKey, never>;
        Returns: {
          created_at: string;
          email: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        }[];
      };
      reply_to_review: {
        Args: { p_reply: string; p_review_id: string };
        Returns: undefined;
      };
      report_review: {
        Args: { p_note?: string; p_reason: string; p_review_id: string };
        Returns: undefined;
      };
      resolve_complaint: {
        Args: {
          p_complaint_id: string;
          p_status: Database["public"]["Enums"]["complaint_status"];
        };
        Returns: undefined;
      };
      revoke_admin: { Args: { p_user_id: string }; Returns: undefined };
      save_master_profile: {
        Args: {
          p_accepts_urgent: boolean;
          p_area_ids: number[];
          p_bio: string;
          p_district_ids: number[];
        };
        Returns: undefined;
      };
      select_master: { Args: { p_response_id: string }; Returns: undefined };
      submit_response: {
        Args: {
          p_arrival_day: Database["public"]["Enums"]["arrival_day"];
          p_arrival_time: string;
          p_message?: string;
          p_price_max: number;
          p_price_min: number;
          p_request_id: string;
        };
        Returns: string;
      };
      submit_review: {
        Args: { p_body?: string; p_rating: number; p_request_id: string };
        Returns: string;
      };
    };
    Enums: {
      app_role: "sakin" | "usta" | "admin" | "super_admin";
      arrival_day: "Bu gün" | "Sabah" | "Bu həftə";
      complaint_status: "pending" | "kept" | "hidden";
      master_status: "pending" | "approved" | "rejected";
      request_status: "open" | "selected" | "completed" | "cancelled" | "expired";
      request_timing: "Təcili" | "Bu həftə" | "Razılaşma ilə";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["sakin", "usta", "admin", "super_admin"],
      arrival_day: ["Bu gün", "Sabah", "Bu həftə"],
      complaint_status: ["pending", "kept", "hidden"],
      master_status: ["pending", "approved", "rejected"],
      request_status: ["open", "selected", "completed", "cancelled", "expired"],
      request_timing: ["Təcili", "Bu həftə", "Razılaşma ilə"],
    },
  },
} as const;
