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
      access_logs: {
        Row: {
          account_owner_id: string
          action: string
          created_at: string
          fields_changed: string[] | null
          fields_viewed: string[] | null
          id: string
          ip_address: string | null
          metadata: Json | null
          module: string
          target_id: string | null
          target_type: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          action: string
          created_at?: string
          fields_changed?: string[] | null
          fields_viewed?: string[] | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          module: string
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
          user_role?: string | null
        }
        Update: {
          account_owner_id?: string
          action?: string
          created_at?: string
          fields_changed?: string[] | null
          fields_viewed?: string[] | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          module?: string
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      account_payment_methods: {
        Row: {
          brand: string | null
          created_at: string
          expiration_month: string | null
          expiration_year: string | null
          gateway: string
          holder_name: string | null
          id: string
          is_default: boolean
          last_four_digits: string | null
          owner_user_id: string
          status: string
          subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          expiration_month?: string | null
          expiration_year?: string | null
          gateway?: string
          holder_name?: string | null
          id?: string
          is_default?: boolean
          last_four_digits?: string | null
          owner_user_id: string
          status?: string
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          expiration_month?: string | null
          expiration_year?: string | null
          gateway?: string
          holder_name?: string | null
          id?: string
          is_default?: boolean
          last_four_digits?: string | null
          owner_user_id?: string
          status?: string
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_payment_methods_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "account_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      account_subscriptions: {
        Row: {
          asaas_customer_id: string | null
          asaas_payment_id: string | null
          asaas_subscription_id: string | null
          billing_cycle: string
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          discount_percentage: number
          final_price: number | null
          grace_ends_at: string | null
          id: string
          is_grandfathered: boolean
          monthly_price: number | null
          next_billing_at: string | null
          owner_user_id: string
          payment_provider: string
          plan_tier: number | null
          purge_postponed_until: string | null
          purge_warnings_sent: NonNullable<Json>
          reactivated_at: string | null
          seat_limit: number
          status: string
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          suspended_at: string | null
          trial_ends_at: string | null
          trial_start_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asaas_customer_id?: string | null
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          billing_cycle?: string
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          discount_percentage?: number
          final_price?: number | null
          grace_ends_at?: string | null
          id?: string
          is_grandfathered?: boolean
          monthly_price?: number | null
          next_billing_at?: string | null
          owner_user_id: string
          payment_provider?: string
          plan_tier?: number | null
          purge_postponed_until?: string | null
          purge_warnings_sent?: NonNullable<Json>
          reactivated_at?: string | null
          seat_limit?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          suspended_at?: string | null
          trial_ends_at?: string | null
          trial_start_at?: string | null
          updated_at?: string
        }
        Update: {
          asaas_customer_id?: string | null
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          billing_cycle?: string
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          discount_percentage?: number
          final_price?: number | null
          grace_ends_at?: string | null
          id?: string
          is_grandfathered?: boolean
          monthly_price?: number | null
          next_billing_at?: string | null
          owner_user_id?: string
          payment_provider?: string
          plan_tier?: number | null
          purge_postponed_until?: string | null
          purge_warnings_sent?: NonNullable<Json>
          reactivated_at?: string | null
          seat_limit?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          suspended_at?: string | null
          trial_ends_at?: string | null
          trial_start_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      app_data_migrations: {
        Row: {
          details: Json | null
          executed_at: string
          executed_by: string | null
          id: string
          migration_key: string
        }
        ComputedFields: never
        Insert: {
          details?: Json | null
          executed_at?: string
          executed_by?: string | null
          id?: string
          migration_key: string
        }
        Update: {
          details?: Json | null
          executed_at?: string
          executed_by?: string | null
          id?: string
          migration_key?: string
        }
        Relationships: []
      }
      app_version_events: {
        Row: {
          created_at: string
          current_version: string | null
          detected_version: string | null
          event_type: string
          id: string
          metadata: Json | null
          trigger_source: string | null
          url: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_version?: string | null
          detected_version?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          trigger_source?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          current_version?: string | null
          detected_version?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          trigger_source?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      application_attachments: {
        Row: {
          application_id: string
          attachment_type: string
          created_at: string
          document_id: string | null
          id: string
          photo_id: string | null
        }
        ComputedFields: never
        Insert: {
          application_id: string
          attachment_type: string
          created_at?: string
          document_id?: string | null
          id?: string
          photo_id?: string | null
        }
        Update: {
          application_id?: string
          attachment_type?: string
          created_at?: string
          document_id?: string | null
          id?: string
          photo_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "application_attachments_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "application_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_attachments_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "client_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_attachments_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "treatment_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      application_field_values: {
        Row: {
          application_id: string
          field_id: string
          id: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          application_id: string
          field_id: string
          id?: string
          value?: string | null
        }
        Update: {
          application_id?: string
          field_id?: string
          id?: string
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "application_field_values_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "application_records"
            referencedColumns: ["id"]
          },
        ]
      }
      application_items: {
        Row: {
          application_id: string
          created_at: string
          dilution: string | null
          expiration_date: string | null
          id: string
          instrument: string | null
          lot_number: string | null
          manufacturer_snapshot: string | null
          notes: string | null
          position: number
          product_id: string | null
          product_name_snapshot: string
          quantity: number | null
          region: string
          side: string | null
          technique: string | null
          unit: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          created_at?: string
          dilution?: string | null
          expiration_date?: string | null
          id?: string
          instrument?: string | null
          lot_number?: string | null
          manufacturer_snapshot?: string | null
          notes?: string | null
          position?: number
          product_id?: string | null
          product_name_snapshot?: string
          quantity?: number | null
          region?: string
          side?: string | null
          technique?: string | null
          unit?: string
        }
        Update: {
          application_id?: string
          created_at?: string
          dilution?: string | null
          expiration_date?: string | null
          id?: string
          instrument?: string | null
          lot_number?: string | null
          manufacturer_snapshot?: string | null
          notes?: string | null
          position?: number
          product_id?: string | null
          product_name_snapshot?: string
          quantity?: number | null
          region?: string
          side?: string | null
          technique?: string | null
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_items_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "application_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      application_records: {
        Row: {
          account_owner_id: string
          amendment_reason: string | null
          amends_id: string | null
          appointment_id: string | null
          based_on_id: string | null
          client_id: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string | null
          follow_up_date: string | null
          id: string
          performed_at: string
          procedure_name: string
          procedure_template_id: string | null
          professional_id: string | null
          reason: string | null
          room: string | null
          status: string
          template_snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          amendment_reason?: string | null
          amends_id?: string | null
          appointment_id?: string | null
          based_on_id?: string | null
          client_id: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          follow_up_date?: string | null
          id?: string
          performed_at?: string
          procedure_name: string
          procedure_template_id?: string | null
          professional_id?: string | null
          reason?: string | null
          room?: string | null
          status?: string
          template_snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          amendment_reason?: string | null
          amends_id?: string | null
          appointment_id?: string | null
          based_on_id?: string | null
          client_id?: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          follow_up_date?: string | null
          id?: string
          performed_at?: string
          procedure_name?: string
          procedure_template_id?: string | null
          professional_id?: string | null
          reason?: string | null
          room?: string | null
          status?: string
          template_snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_records_amends_id_fkey"
            columns: ["amends_id"]
            isOneToOne: false
            referencedRelation: "application_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_records_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_records_based_on_id_fkey"
            columns: ["based_on_id"]
            isOneToOne: false
            referencedRelation: "application_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_records_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_records_procedure_template_id_fkey"
            columns: ["procedure_template_id"]
            isOneToOne: false
            referencedRelation: "procedure_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_records_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_additional_items: {
        Row: {
          account_owner_id: string
          appointment_id: string
          created_at: string
          created_by: string | null
          id: string
          item_type: string
          notes: string | null
          product_id: string | null
          product_name_snapshot: string | null
          professional_id: string | null
          quantity: number
          service_id: string | null
          total_amount: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          item_type: string
          notes?: string | null
          product_id?: string | null
          product_name_snapshot?: string | null
          professional_id?: string | null
          quantity?: number
          service_id?: string | null
          total_amount?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          item_type?: string
          notes?: string | null
          product_id?: string | null
          product_name_snapshot?: string | null
          professional_id?: string | null
          quantity?: number
          service_id?: string | null
          total_amount?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_additional_items_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_additional_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_additional_items_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_additional_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_edit_locks: {
        Row: {
          account_owner_id: string
          appointment_id: string
          created_at: string
          expires_at: string
          holder_name: string | null
          id: string
          last_seen_at: string
          locked_at: string
          session_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id: string
          created_at?: string
          expires_at?: string
          holder_name?: string | null
          id?: string
          last_seen_at?: string
          locked_at?: string
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string
          created_at?: string
          expires_at?: string
          holder_name?: string | null
          id?: string
          last_seen_at?: string
          locked_at?: string
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      appointment_product_consumption: {
        Row: {
          account_owner_id: string
          appointment_id: string
          created_at: string
          id: string
          product_id: string
          quantity_used: number
          source_id: string
          source_type: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id: string
          created_at?: string
          id?: string
          product_id: string
          quantity_used?: number
          source_id: string
          source_type: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string
          created_at?: string
          id?: string
          product_id?: string
          quantity_used?: number
          source_id?: string
          source_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_product_consumption_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_product_consumption_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_reminder_log: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          channel: string
          error: string | null
          hours_before: number
          id: string
          provider: string
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id?: string | null
          channel: string
          error?: string | null
          hours_before: number
          id?: string
          provider: string
          sent_at?: string
          status?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          channel?: string
          error?: string | null
          hours_before?: number
          id?: string
          provider?: string
          sent_at?: string
          status?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          account_owner_id: string
          amount_paid: number | null
          booking_origin: string | null
          client_id: string
          commission_type_snapshot: string | null
          commission_value_snapshot: number | null
          composite_group_id: string | null
          composite_sequence_order: number | null
          confirmation_responded_at: string | null
          confirmation_token: string | null
          created_at: string
          created_by: string | null
          discount_amount: number
          end_time: string
          equipment_id: string | null
          financial_model:
            | Database["public"]["Enums"]["appointment_financial_model"]
            | null
          id: string
          notes: string | null
          package_appointment_id: string | null
          package_name_snapshot: string | null
          payment_date: string | null
          payment_methods: string[] | null
          payment_status: string | null
          price_snapshot: number | null
          professional_id: string | null
          recurring_group_id: string | null
          room_id: string | null
          service_id: string | null
          service_name_snapshot: string | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"]
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          amount_paid?: number | null
          booking_origin?: string | null
          client_id: string
          commission_type_snapshot?: string | null
          commission_value_snapshot?: number | null
          composite_group_id?: string | null
          composite_sequence_order?: number | null
          confirmation_responded_at?: string | null
          confirmation_token?: string | null
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          end_time: string
          equipment_id?: string | null
          financial_model?:
            | Database["public"]["Enums"]["appointment_financial_model"]
            | null
          id?: string
          notes?: string | null
          package_appointment_id?: string | null
          package_name_snapshot?: string | null
          payment_date?: string | null
          payment_methods?: string[] | null
          payment_status?: string | null
          price_snapshot?: number | null
          professional_id?: string | null
          recurring_group_id?: string | null
          room_id?: string | null
          service_id?: string | null
          service_name_snapshot?: string | null
          start_time: string
          status?: Database["public"]["Enums"]["appointment_status"]
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          account_owner_id?: string
          amount_paid?: number | null
          booking_origin?: string | null
          client_id?: string
          commission_type_snapshot?: string | null
          commission_value_snapshot?: number | null
          composite_group_id?: string | null
          composite_sequence_order?: number | null
          confirmation_responded_at?: string | null
          confirmation_token?: string | null
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          end_time?: string
          equipment_id?: string | null
          financial_model?:
            | Database["public"]["Enums"]["appointment_financial_model"]
            | null
          id?: string
          notes?: string | null
          package_appointment_id?: string | null
          package_name_snapshot?: string | null
          payment_date?: string | null
          payment_methods?: string[] | null
          payment_status?: string | null
          price_snapshot?: number | null
          professional_id?: string | null
          recurring_group_id?: string | null
          room_id?: string | null
          service_id?: string | null
          service_name_snapshot?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_package_appointment_id_fkey"
            columns: ["package_appointment_id"]
            isOneToOne: false
            referencedRelation: "package_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          account_owner_id: string | null
          command_tag: string | null
          detail: Json | null
          event_time: string | null
          event_type: string | null
          id: number
          object_identity: string | null
          object_type: string | null
          role_name: string | null
          sql_text: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          command_tag?: string | null
          detail?: Json | null
          event_time?: string | null
          event_type?: string | null
          id?: number
          object_identity?: string | null
          object_type?: string | null
          role_name?: string | null
          sql_text?: string | null
          username?: string | null
        }
        Update: {
          account_owner_id?: string | null
          command_tag?: string | null
          detail?: Json | null
          event_time?: string | null
          event_type?: string | null
          id?: number
          object_identity?: string | null
          object_type?: string | null
          role_name?: string | null
          sql_text?: string | null
          username?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          account_owner_id: string
          action: string
          created_at: string
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          account_owner_id?: string
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      auto_schedule_rules: {
        Row: {
          created_at: string
          created_by: string
          group_id: string
          group_type: string
          preferred_day_of_week: number | null
          preferred_time: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          group_id: string
          group_type: string
          preferred_day_of_week?: number | null
          preferred_time?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          group_id?: string
          group_type?: string
          preferred_day_of_week?: number | null
          preferred_time?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      banks: {
        Row: {
          account_number: string | null
          account_owner_id: string
          agency: string | null
          bank_code: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          account_owner_id?: string
          agency?: string | null
          bank_code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_number?: string | null
          account_owner_id?: string
          agency?: string | null
          bank_code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      billing_payment_links: {
        Row: {
          active: boolean
          asaas_payment_link_id: string | null
          billing_months: number
          created_at: string
          cycle_key: string
          id: string
          seats: number
          total_cents: number
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          asaas_payment_link_id?: string | null
          billing_months: number
          created_at?: string
          cycle_key: string
          id?: string
          seats: number
          total_cents: number
          updated_at?: string
          url?: string | null
        }
        Update: {
          active?: boolean
          asaas_payment_link_id?: string | null
          billing_months?: number
          created_at?: string
          cycle_key?: string
          id?: string
          seats?: number
          total_cents?: number
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      boleto_audit_log: {
        Row: {
          account_owner_id: string
          boleto_installment_id: string | null
          created_at: string
          event_source: string
          event_type: string
          id: string
          metadata: Json | null
          new_amount: number | null
          new_status: string | null
          notes: string | null
          performed_by: string | null
          previous_amount: number | null
          previous_status: string | null
          sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          boleto_installment_id?: string | null
          created_at?: string
          event_source: string
          event_type: string
          id?: string
          metadata?: Json | null
          new_amount?: number | null
          new_status?: string | null
          notes?: string | null
          performed_by?: string | null
          previous_amount?: number | null
          previous_status?: string | null
          sale_id?: string | null
        }
        Update: {
          account_owner_id?: string
          boleto_installment_id?: string | null
          created_at?: string
          event_source?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          new_amount?: number | null
          new_status?: string | null
          notes?: string | null
          performed_by?: string | null
          previous_amount?: number | null
          previous_status?: string | null
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "boleto_audit_log_boleto_installment_id_fkey"
            columns: ["boleto_installment_id"]
            isOneToOne: false
            referencedRelation: "boleto_installments"
            referencedColumns: ["id"]
          },
        ]
      }
      boleto_installments: {
        Row: {
          account_owner_id: string
          amount: number
          beneficiary_snapshot: Json | null
          created_at: string
          created_by: string | null
          discount_amount: number | null
          discount_until_date: string | null
          document_number: string | null
          due_date: string
          fine_percent: number | null
          id: string
          installment_number: number
          interest_percent_per_day: number | null
          nosso_numero: string | null
          notes: string | null
          paid_date: string | null
          payer_snapshot: Json | null
          sale_id: string
          service_description: string | null
          status: string
          total_installments: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          amount?: number
          beneficiary_snapshot?: Json | null
          created_at?: string
          created_by?: string | null
          discount_amount?: number | null
          discount_until_date?: string | null
          document_number?: string | null
          due_date: string
          fine_percent?: number | null
          id?: string
          installment_number: number
          interest_percent_per_day?: number | null
          nosso_numero?: string | null
          notes?: string | null
          paid_date?: string | null
          payer_snapshot?: Json | null
          sale_id: string
          service_description?: string | null
          status?: string
          total_installments: number
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          amount?: number
          beneficiary_snapshot?: Json | null
          created_at?: string
          created_by?: string | null
          discount_amount?: number | null
          discount_until_date?: string | null
          document_number?: string | null
          due_date?: string
          fine_percent?: number | null
          id?: string
          installment_number?: number
          interest_percent_per_day?: number | null
          nosso_numero?: string | null
          notes?: string | null
          paid_date?: string | null
          payer_snapshot?: Json | null
          sale_id?: string
          service_description?: string | null
          status?: string
          total_installments?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "boleto_installments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "single_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          account_owner_id: string
          auto_complete_appointments: boolean
          automation_gap_finder: boolean | null
          automation_occupancy_dashboard: boolean | null
          automation_smart_recurrence: boolean | null
          automation_waitlist: boolean | null
          automation_whatsapp_reminders: boolean | null
          business_type: string | null
          business_type_label: string | null
          clinic_address: string | null
          clinic_cep: string | null
          clinic_city: string | null
          clinic_cnpj: string | null
          clinic_code: string | null
          clinic_complement: string | null
          clinic_email: string | null
          clinic_logo_url: string | null
          clinic_name: string | null
          clinic_neighborhood: string | null
          clinic_number: string | null
          clinic_phone: string | null
          clinic_state: string | null
          clinic_street: string | null
          closing_time: string
          created_at: string
          currency: string
          drag_and_drop_enabled: boolean
          id: string
          onboarding_completed_at: string | null
          opening_time: string
          overdue_days_threshold: number
          professional_name: string | null
          reminder_hours_before: number[]
          reminder_provider: string
          saturday_closing_time: string | null
          saturday_opening_time: string | null
          slot_interval: number
          sunday_closing_time: string | null
          sunday_opening_time: string | null
          timezone: string | null
          twilio_from_number: string | null
          updated_at: string
          work_saturdays: boolean
          work_sundays: boolean
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          auto_complete_appointments?: boolean
          automation_gap_finder?: boolean | null
          automation_occupancy_dashboard?: boolean | null
          automation_smart_recurrence?: boolean | null
          automation_waitlist?: boolean | null
          automation_whatsapp_reminders?: boolean | null
          business_type?: string | null
          business_type_label?: string | null
          clinic_address?: string | null
          clinic_cep?: string | null
          clinic_city?: string | null
          clinic_cnpj?: string | null
          clinic_code?: string | null
          clinic_complement?: string | null
          clinic_email?: string | null
          clinic_logo_url?: string | null
          clinic_name?: string | null
          clinic_neighborhood?: string | null
          clinic_number?: string | null
          clinic_phone?: string | null
          clinic_state?: string | null
          clinic_street?: string | null
          closing_time?: string
          created_at?: string
          currency?: string
          drag_and_drop_enabled?: boolean
          id?: string
          onboarding_completed_at?: string | null
          opening_time?: string
          overdue_days_threshold?: number
          professional_name?: string | null
          reminder_hours_before?: number[]
          reminder_provider?: string
          saturday_closing_time?: string | null
          saturday_opening_time?: string | null
          slot_interval?: number
          sunday_closing_time?: string | null
          sunday_opening_time?: string | null
          timezone?: string | null
          twilio_from_number?: string | null
          updated_at?: string
          work_saturdays?: boolean
          work_sundays?: boolean
        }
        Update: {
          account_owner_id?: string
          auto_complete_appointments?: boolean
          automation_gap_finder?: boolean | null
          automation_occupancy_dashboard?: boolean | null
          automation_smart_recurrence?: boolean | null
          automation_waitlist?: boolean | null
          automation_whatsapp_reminders?: boolean | null
          business_type?: string | null
          business_type_label?: string | null
          clinic_address?: string | null
          clinic_cep?: string | null
          clinic_city?: string | null
          clinic_cnpj?: string | null
          clinic_code?: string | null
          clinic_complement?: string | null
          clinic_email?: string | null
          clinic_logo_url?: string | null
          clinic_name?: string | null
          clinic_neighborhood?: string | null
          clinic_number?: string | null
          clinic_phone?: string | null
          clinic_state?: string | null
          clinic_street?: string | null
          closing_time?: string
          created_at?: string
          currency?: string
          drag_and_drop_enabled?: boolean
          id?: string
          onboarding_completed_at?: string | null
          opening_time?: string
          overdue_days_threshold?: number
          professional_name?: string | null
          reminder_hours_before?: number[]
          reminder_provider?: string
          saturday_closing_time?: string | null
          saturday_opening_time?: string | null
          slot_interval?: number
          sunday_closing_time?: string | null
          sunday_opening_time?: string | null
          timezone?: string | null
          twilio_from_number?: string | null
          updated_at?: string
          work_saturdays?: boolean
          work_sundays?: boolean
        }
        Relationships: []
      }
      card_brand_fees: {
        Row: {
          account_owner_id: string
          card_brand_id: string
          created_at: string
          created_by: string | null
          fee_percentage: number
          id: string
          installment_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          card_brand_id: string
          created_at?: string
          created_by?: string | null
          fee_percentage?: number
          id?: string
          installment_number?: number
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          card_brand_id?: string
          created_at?: string
          created_by?: string | null
          fee_percentage?: number
          id?: string
          installment_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_brand_fees_card_brand_id_fkey"
            columns: ["card_brand_id"]
            isOneToOne: false
            referencedRelation: "card_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      card_brands: {
        Row: {
          account_owner_id: string
          created_at: string
          created_by: string | null
          fee_behavior: string
          id: string
          is_active: boolean
          name: string
          split_fee: boolean
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          fee_behavior?: string
          id?: string
          is_active?: boolean
          name: string
          split_fee?: boolean
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          fee_behavior?: string
          id?: string
          is_active?: boolean
          name?: string
          split_fee?: boolean
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      cash_register_entries: {
        Row: {
          account_owner_id: string
          affects_cash: boolean | null
          amount: number | null
          cash_register_id: string | null
          client_id: string | null
          created_at: string | null
          created_by: string | null
          id: string
          payment_method: string | null
          professional_id: string | null
          single_sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          affects_cash?: boolean | null
          amount?: number | null
          cash_register_id?: string | null
          client_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          payment_method?: string | null
          professional_id?: string | null
          single_sale_id?: string | null
        }
        Update: {
          account_owner_id?: string
          affects_cash?: boolean | null
          amount?: number | null
          cash_register_id?: string | null
          client_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          payment_method?: string | null
          professional_id?: string | null
          single_sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_register_entries_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "cash_registers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_register_entries_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_registers: {
        Row: {
          account_owner_id: string
          bank_deposits: Json | null
          cash_amount: number | null
          check_amount: number | null
          closed_at: string | null
          closed_by: string | null
          closing_balance: number | null
          created_at: string
          difference: number | null
          expected_balance: number | null
          id: string
          notes: string | null
          opened_at: string
          opened_by: string | null
          opening_balance: number
          payment_breakdown: Json | null
          payments_count: number | null
          professional_id: string | null
          register_number: number
          status: string
          total_receivables: number | null
          total_received: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          bank_deposits?: Json | null
          cash_amount?: number | null
          check_amount?: number | null
          closed_at?: string | null
          closed_by?: string | null
          closing_balance?: number | null
          created_at?: string
          difference?: number | null
          expected_balance?: number | null
          id?: string
          notes?: string | null
          opened_at?: string
          opened_by?: string | null
          opening_balance?: number
          payment_breakdown?: Json | null
          payments_count?: number | null
          professional_id?: string | null
          register_number: number
          status?: string
          total_receivables?: number | null
          total_received?: number | null
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          bank_deposits?: Json | null
          cash_amount?: number | null
          check_amount?: number | null
          closed_at?: string | null
          closed_by?: string | null
          closing_balance?: number | null
          created_at?: string
          difference?: number | null
          expected_balance?: number | null
          id?: string
          notes?: string | null
          opened_at?: string
          opened_by?: string | null
          opening_balance?: number
          payment_breakdown?: Json | null
          payments_count?: number | null
          professional_id?: string | null
          register_number?: number
          status?: string
          total_receivables?: number | null
          total_received?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_registers_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_transactions: {
        Row: {
          account_owner_id: string
          amount: number
          bank_id: string | null
          card_fee_amount: number | null
          cash_register_id: string | null
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          installments: number | null
          payment_method: string | null
          professional_id: string | null
          reference_id: string | null
          reference_type: string | null
          request_id: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          amount?: number
          bank_id?: string | null
          card_fee_amount?: number | null
          cash_register_id?: string | null
          category: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          installments?: number | null
          payment_method?: string | null
          professional_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          request_id?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          amount?: number
          bank_id?: string | null
          card_fee_amount?: number | null
          cash_register_id?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          installments?: number | null
          payment_method?: string | null
          professional_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          request_id?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_transactions_bank_id_fkey"
            columns: ["bank_id"]
            isOneToOne: false
            referencedRelation: "banks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_transactions_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "cash_registers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_transactions_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      charge_installments: {
        Row: {
          account_owner_id: string
          amount: number
          charge_id: string
          created_at: string
          due_date: string
          id: string
          installment_number: number
          paid_date: string | null
          payment_method: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          amount: number
          charge_id: string
          created_at?: string
          due_date: string
          id?: string
          installment_number: number
          paid_date?: string | null
          payment_method?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          amount?: number
          charge_id?: string
          created_at?: string
          due_date?: string
          id?: string
          installment_number?: number
          paid_date?: string | null
          payment_method?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "charge_installments_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
        ]
      }
      charges: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          client_id: string | null
          created_at: string
          created_by: string | null
          id: string
          installments_count: number
          notes: string | null
          professional_id: string | null
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          appointment_id?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          installments_count?: number
          notes?: string | null
          professional_id?: string | null
          status?: string
          total_amount: number
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          installments_count?: number
          notes?: string | null
          professional_id?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "charges_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charges_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charges_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      client_consultation_notes: {
        Row: {
          account_owner_id: string | null
          appointment_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          embedding: string | null
          id: string
          owner_professional_id: string | null
          raw_notes: string
          summary: string
          updated_at: string
          visibility: Database["public"]["Enums"]["data_visibility"]
          embedding_input_consultation_note: string | null
        }
        ComputedFields: "embedding_input_consultation_note"
        Insert: {
          account_owner_id?: string | null
          appointment_id?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          embedding?: string | null
          id?: string
          owner_professional_id?: string | null
          raw_notes?: string
          summary?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["data_visibility"]
        }
        Update: {
          account_owner_id?: string | null
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          embedding?: string | null
          id?: string
          owner_professional_id?: string | null
          raw_notes?: string
          summary?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["data_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "client_consultation_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_consultation_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_consultation_notes_owner_professional_id_fkey"
            columns: ["owner_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      client_credit_transactions: {
        Row: {
          account_owner_id: string
          amount: number
          appointment_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          description: string
          id: string
          new_balance: number
          previous_balance: number
          professional_id: string | null
          sale_id: string | null
          transaction_type: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          amount?: number
          appointment_id?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          new_balance?: number
          previous_balance?: number
          professional_id?: string | null
          sale_id?: string | null
          transaction_type: string
        }
        Update: {
          account_owner_id?: string
          amount?: number
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          new_balance?: number
          previous_balance?: number
          professional_id?: string | null
          sale_id?: string | null
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_credit_transactions_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      client_documents: {
        Row: {
          account_owner_id: string
          client_id: string
          content: string | null
          created_at: string
          description: string | null
          embedding: string | null
          file_path: string | null
          file_url: string | null
          filled_variables: Json | null
          id: string
          owner_professional_id: string | null
          signed_at: string | null
          signed_by: string | null
          template_id: string | null
          title: string
          type: Database["public"]["Enums"]["document_type"]
          updated_at: string
          visibility: Database["public"]["Enums"]["data_visibility"] | null
          embedding_input_client_document: string | null
        }
        ComputedFields: "embedding_input_client_document"
        Insert: {
          account_owner_id?: string
          client_id: string
          content?: string | null
          created_at?: string
          description?: string | null
          embedding?: string | null
          file_path?: string | null
          file_url?: string | null
          filled_variables?: Json | null
          id?: string
          owner_professional_id?: string | null
          signed_at?: string | null
          signed_by?: string | null
          template_id?: string | null
          title: string
          type: Database["public"]["Enums"]["document_type"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Update: {
          account_owner_id?: string
          client_id?: string
          content?: string | null
          created_at?: string
          description?: string | null
          embedding?: string | null
          file_path?: string | null
          file_url?: string | null
          filled_variables?: Json | null
          id?: string
          owner_professional_id?: string | null
          signed_at?: string | null
          signed_by?: string | null
          template_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["document_type"]
          updated_at?: string
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "client_documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      client_registration_links: {
        Row: {
          account_owner_id: string
          created_at: string
          created_by: string | null
          created_client_id: string | null
          expires_at: string | null
          id: string
          professional_id: string
          single_use: boolean
          template_ids: string[]
          token: string
          updated_at: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          created_client_id?: string | null
          expires_at?: string | null
          id?: string
          professional_id: string
          single_use?: boolean
          template_ids?: string[]
          token?: string
          updated_at?: string
          used_at?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          created_client_id?: string | null
          expires_at?: string | null
          id?: string
          professional_id?: string
          single_use?: boolean
          template_ids?: string[]
          token?: string
          updated_at?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_registration_links_created_client_id_fkey"
            columns: ["created_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_registration_links_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      client_services: {
        Row: {
          account_owner_id: string
          amount_paid: number
          appointment_id: string | null
          client_id: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          notes: string | null
          sale_id: string | null
          service_id: string
          status: string
          updated_at: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          amount_paid?: number
          appointment_id?: string | null
          client_id: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          notes?: string | null
          sale_id?: string | null
          service_id: string
          status?: string
          updated_at?: string
          used_at?: string | null
        }
        Update: {
          account_owner_id?: string
          amount_paid?: number
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          notes?: string | null
          sale_id?: string | null
          service_id?: string
          status?: string
          updated_at?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_services_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_services_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_services_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "single_sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          account_owner_id: string
          address_city: string | null
          address_complement: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          assigned_professional_id: string | null
          birthdate: string | null
          cep: string | null
          cnpj: string | null
          company_name: string | null
          complementary_info: string | null
          cpf: string | null
          created_at: string
          credit_balance: number
          email: string | null
          embedding: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          owner_professional_id: string | null
          phone: string
          referral_source: string | null
          registration_source: string | null
          updated_at: string
          updated_by: string | null
          visibility: Database["public"]["Enums"]["data_visibility"] | null
          embedding_input_client: string | null
        }
        ComputedFields: "embedding_input_client"
        Insert: {
          account_owner_id?: string
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          assigned_professional_id?: string | null
          birthdate?: string | null
          cep?: string | null
          cnpj?: string | null
          company_name?: string | null
          complementary_info?: string | null
          cpf?: string | null
          created_at?: string
          credit_balance?: number
          email?: string | null
          embedding?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          owner_professional_id?: string | null
          phone: string
          referral_source?: string | null
          registration_source?: string | null
          updated_at?: string
          updated_by?: string | null
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Update: {
          account_owner_id?: string
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          assigned_professional_id?: string | null
          birthdate?: string | null
          cep?: string | null
          cnpj?: string | null
          company_name?: string | null
          complementary_info?: string | null
          cpf?: string | null
          created_at?: string
          credit_balance?: number
          email?: string | null
          embedding?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          owner_professional_id?: string | null
          phone?: string
          referral_source?: string | null
          registration_source?: string | null
          updated_at?: string
          updated_by?: string | null
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_assigned_professional_id_fkey"
            columns: ["assigned_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_rules: {
        Row: {
          account_owner_id: string
          clinic_percentage: number
          created_at: string
          deduct_fees: boolean
          deduct_materials: boolean
          id: string
          is_active: boolean
          payment_rule: Database["public"]["Enums"]["commission_payment_rule"]
          professional_id: string
          professional_percentage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          clinic_percentage?: number
          created_at?: string
          deduct_fees?: boolean
          deduct_materials?: boolean
          id?: string
          is_active?: boolean
          payment_rule?: Database["public"]["Enums"]["commission_payment_rule"]
          professional_id: string
          professional_percentage?: number
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          clinic_percentage?: number
          created_at?: string
          deduct_fees?: boolean
          deduct_materials?: boolean
          id?: string
          is_active?: boolean
          payment_rule?: Database["public"]["Enums"]["commission_payment_rule"]
          professional_id?: string
          professional_percentage?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_rules_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      commissions: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          charge_installment_id: string | null
          clinic_amount: number
          commission_rule_id: string | null
          created_at: string
          fees_amount: number
          gross_amount: number
          id: string
          materials_amount: number
          paid_at: string | null
          professional_amount: number
          professional_id: string
          released_at: string | null
          status: Database["public"]["Enums"]["commission_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          appointment_id?: string | null
          charge_installment_id?: string | null
          clinic_amount?: number
          commission_rule_id?: string | null
          created_at?: string
          fees_amount?: number
          gross_amount?: number
          id?: string
          materials_amount?: number
          paid_at?: string | null
          professional_amount?: number
          professional_id: string
          released_at?: string | null
          status?: Database["public"]["Enums"]["commission_status"]
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          charge_installment_id?: string | null
          clinic_amount?: number
          commission_rule_id?: string | null
          created_at?: string
          fees_amount?: number
          gross_amount?: number
          id?: string
          materials_amount?: number
          paid_at?: string | null
          professional_amount?: number
          professional_id?: string
          released_at?: string | null
          status?: Database["public"]["Enums"]["commission_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commissions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_charge_installment_id_fkey"
            columns: ["charge_installment_id"]
            isOneToOne: false
            referencedRelation: "charge_installments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_commission_rule_id_fkey"
            columns: ["commission_rule_id"]
            isOneToOne: false
            referencedRelation: "commission_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_change_verifications: {
        Row: {
          attempts: number
          code: string
          created_at: string
          expires_at: string
          id: string
          new_value: string
          type: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          expires_at: string
          id?: string
          new_value: string
          type: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          new_value?: string
          type?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      daily_summary_log: {
        Row: {
          account_owner_id: string
          bills_count: number
          created_at: string
          id: string
          reminders_count: number
          sent_date: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          bills_count?: number
          created_at?: string
          id?: string
          reminders_count?: number
          sent_date: string
        }
        Update: {
          account_owner_id?: string
          bills_count?: number
          created_at?: string
          id?: string
          reminders_count?: number
          sent_date?: string
        }
        Relationships: []
      }
      deleted_account_blocklist: {
        Row: {
          blocked_until: string
          canceled_by: string | null
          cancellation_type: string
          cnpj_hash: string | null
          cnpj_last4: string | null
          cpf_hash: string | null
          cpf_last4: string | null
          created_at: string
          deleted_at: string
          email_hash: string | null
          email_masked: string | null
          full_name_hash: string | null
          had_paid: boolean
          id: string
          phone_hash: string | null
          phone_masked: string | null
          reason: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_until?: string
          canceled_by?: string | null
          cancellation_type?: string
          cnpj_hash?: string | null
          cnpj_last4?: string | null
          cpf_hash?: string | null
          cpf_last4?: string | null
          created_at?: string
          deleted_at?: string
          email_hash?: string | null
          email_masked?: string | null
          full_name_hash?: string | null
          had_paid?: boolean
          id?: string
          phone_hash?: string | null
          phone_masked?: string | null
          reason?: string | null
          user_id?: string | null
        }
        Update: {
          blocked_until?: string
          canceled_by?: string | null
          cancellation_type?: string
          cnpj_hash?: string | null
          cnpj_last4?: string | null
          cpf_hash?: string | null
          cpf_last4?: string | null
          created_at?: string
          deleted_at?: string
          email_hash?: string | null
          email_masked?: string | null
          full_name_hash?: string | null
          had_paid?: boolean
          id?: string
          phone_hash?: string | null
          phone_masked?: string | null
          reason?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      dismissed_notifications: {
        Row: {
          account_owner_id: string
          dismissed_at: string
          id: string
          notification_id: string
          signature: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          dismissed_at?: string
          id?: string
          notification_id: string
          signature: string
          user_id?: string
        }
        Update: {
          account_owner_id?: string
          dismissed_at?: string
          id?: string
          notification_id?: string
          signature?: string
          user_id?: string
        }
        Relationships: []
      }
      document_events: {
        Row: {
          account_owner_id: string | null
          created_at: string
          event_type: string
          id: number
          link_id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          created_at?: string
          event_type: string
          id?: number
          link_id: string
          payload?: NonNullable<Json>
        }
        Update: {
          account_owner_id?: string | null
          created_at?: string
          event_type?: string
          id?: number
          link_id?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      document_fill_links: {
        Row: {
          account_owner_id: string
          client_id: string | null
          created_at: string
          expires_at: string | null
          filled_at: string | null
          filled_content: string | null
          filled_variables: Json | null
          id: string
          professional_id: string | null
          status: string | null
          template_id: string
          template_snapshot: Json | null
          template_version: number | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          client_id?: string | null
          created_at?: string
          expires_at?: string | null
          filled_at?: string | null
          filled_content?: string | null
          filled_variables?: Json | null
          id?: string
          professional_id?: string | null
          status?: string | null
          template_id: string
          template_snapshot?: Json | null
          template_version?: number | null
          token: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          client_id?: string | null
          created_at?: string
          expires_at?: string | null
          filled_at?: string | null
          filled_content?: string | null
          filled_variables?: Json | null
          id?: string
          professional_id?: string | null
          status?: string | null
          template_id?: string
          template_snapshot?: Json | null
          template_version?: number | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_fill_links_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_fill_links_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_fill_links_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          account_owner_id: string
          category: string
          content: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          owner_professional_id: string | null
          title: string
          updated_at: string
          updated_by: string | null
          variables: string[] | null
          version: number
          visibility: Database["public"]["Enums"]["data_visibility"] | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          category?: string
          content: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          owner_professional_id?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
          variables?: string[] | null
          version?: number
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Update: {
          account_owner_id?: string
          category?: string
          content?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          owner_professional_id?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
          variables?: string[] | null
          version?: number
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Relationships: []
      }
      documents: {
        Row: {
          content: string
          embedding: string | null
          id: number
          title: string
          embedding_input: string | null
        }
        ComputedFields: "embedding_input"
        Insert: {
          content: string
          embedding?: string | null
          id?: never
          title: string
        }
        Update: {
          content?: string
          embedding?: string | null
          id?: never
          title?: string
        }
        Relationships: []
      }
      email_verification_ip_log: {
        Row: {
          created_at: string
          id: string
          ip: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip: string
        }
        Update: {
          created_at?: string
          id?: string
          ip?: string
        }
        Relationships: []
      }
      equipment: {
        Row: {
          account_owner_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          serial_number: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          serial_number?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          serial_number?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      financial_accounts: {
        Row: {
          account_owner_id: string
          created_at: string
          id: string
          is_active: boolean
          is_clinic: boolean
          name: string
          professional_id: string | null
          public_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_clinic?: boolean
          name: string
          professional_id?: string | null
          public_code?: string | null
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_clinic?: boolean
          name?: string
          professional_id?: string | null
          public_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_accounts_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_categories: {
        Row: {
          account_owner_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          is_recurring: boolean
          name: string
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_recurring?: boolean
          name: string
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_recurring?: boolean
          name?: string
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      financial_entries: {
        Row: {
          account_owner_id: string
          amount: number
          appointment_id: string | null
          bank_id: string | null
          category_id: string | null
          client_id: string | null
          created_at: string
          created_by: string | null
          description: string
          due_date: string
          id: string
          installments: number | null
          is_recurring: boolean
          notes: string | null
          original_amount: number | null
          original_total_amount: number | null
          overdue_tolerance_days: number
          paid_by: string | null
          paid_date: string | null
          parent_entry_id: string | null
          payment_method_id: string | null
          professional_id: string | null
          recurring_count: number | null
          recurring_day: number | null
          recurring_frequency: string | null
          root_entry_id: string | null
          sale_id: string | null
          source_id: string | null
          source_type: string | null
          status: string
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          amount?: number
          appointment_id?: string | null
          bank_id?: string | null
          category_id?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          due_date: string
          id?: string
          installments?: number | null
          is_recurring?: boolean
          notes?: string | null
          original_amount?: number | null
          original_total_amount?: number | null
          overdue_tolerance_days?: number
          paid_by?: string | null
          paid_date?: string | null
          parent_entry_id?: string | null
          payment_method_id?: string | null
          professional_id?: string | null
          recurring_count?: number | null
          recurring_day?: number | null
          recurring_frequency?: string | null
          root_entry_id?: string | null
          sale_id?: string | null
          source_id?: string | null
          source_type?: string | null
          status?: string
          type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          amount?: number
          appointment_id?: string | null
          bank_id?: string | null
          category_id?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          due_date?: string
          id?: string
          installments?: number | null
          is_recurring?: boolean
          notes?: string | null
          original_amount?: number | null
          original_total_amount?: number | null
          overdue_tolerance_days?: number
          paid_by?: string | null
          paid_date?: string | null
          parent_entry_id?: string | null
          payment_method_id?: string | null
          professional_id?: string | null
          recurring_count?: number | null
          recurring_day?: number | null
          recurring_frequency?: string | null
          root_entry_id?: string | null
          sale_id?: string | null
          source_id?: string | null
          source_type?: string | null
          status?: string
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_entries_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_bank_id_fkey"
            columns: ["bank_id"]
            isOneToOne: false
            referencedRelation: "banks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_parent_entry_id_fkey"
            columns: ["parent_entry_id"]
            isOneToOne: false
            referencedRelation: "financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_root_entry_id_fkey"
            columns: ["root_entry_id"]
            isOneToOne: false
            referencedRelation: "financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "single_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_movements: {
        Row: {
          account_owner_id: string
          amount: number
          appointment_id: string | null
          cash_session_id: string | null
          category: string | null
          counterpart_account_id: string | null
          counterpart_movement_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          financial_account_id: string
          id: string
          movement_date: string
          movement_type: Database["public"]["Enums"]["financial_movement_type"]
          payment_method: string | null
          professional_id: string | null
          status: Database["public"]["Enums"]["financial_movement_status"]
          transfer_group_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          amount: number
          appointment_id?: string | null
          cash_session_id?: string | null
          category?: string | null
          counterpart_account_id?: string | null
          counterpart_movement_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          financial_account_id: string
          id?: string
          movement_date?: string
          movement_type: Database["public"]["Enums"]["financial_movement_type"]
          payment_method?: string | null
          professional_id?: string | null
          status?: Database["public"]["Enums"]["financial_movement_status"]
          transfer_group_id?: string | null
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          amount?: number
          appointment_id?: string | null
          cash_session_id?: string | null
          category?: string | null
          counterpart_account_id?: string | null
          counterpart_movement_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          financial_account_id?: string
          id?: string
          movement_date?: string
          movement_type?: Database["public"]["Enums"]["financial_movement_type"]
          payment_method?: string | null
          professional_id?: string | null
          status?: Database["public"]["Enums"]["financial_movement_status"]
          transfer_group_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_movements_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_movements_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_registers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_movements_counterpart_account_id_fkey"
            columns: ["counterpart_account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_movements_counterpart_movement_id_fkey"
            columns: ["counterpart_movement_id"]
            isOneToOne: false
            referencedRelation: "financial_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_movements_financial_account_id_fkey"
            columns: ["financial_account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_movements_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          account_owner_id: string
          created_at: string
          created_by: string | null
          current_value: number
          description: string | null
          end_date: string
          id: string
          is_active: boolean
          name: string
          service_id: string | null
          start_date: string
          status: string
          target_value: number
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          current_value?: number
          description?: string | null
          end_date: string
          id?: string
          is_active?: boolean
          name: string
          service_id?: string | null
          start_date: string
          status?: string
          target_value: number
          type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          current_value?: number
          description?: string | null
          end_date?: string
          id?: string
          is_active?: boolean
          name?: string
          service_id?: string | null
          start_date?: string
          status?: string
          target_value?: number
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "goals_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      index_audit_candidates: {
        Row: {
          detected_at: string | null
          id: number
          idx_scan: number | null
          idx_tup_fetch: number | null
          idx_tup_read: number | null
          index_name: string
          schema_name: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          detected_at?: string | null
          id?: number
          idx_scan?: number | null
          idx_tup_fetch?: number | null
          idx_tup_read?: number | null
          index_name: string
          schema_name: string
          table_name: string
        }
        Update: {
          detected_at?: string | null
          id?: number
          idx_scan?: number | null
          idx_tup_fetch?: number | null
          idx_tup_read?: number | null
          index_name?: string
          schema_name?: string
          table_name?: string
        }
        Relationships: []
      }
      interest_leads: {
        Row: {
          business_area: string | null
          contacted_at: string | null
          contacted_by: string | null
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          source: string | null
          user_agent: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          business_area?: string | null
          contacted_at?: string | null
          contacted_by?: string | null
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          source?: string | null
          user_agent?: string | null
          whatsapp?: string | null
        }
        Update: {
          business_area?: string | null
          contacted_at?: string | null
          contacted_by?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          source?: string | null
          user_agent?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          account_owner_id: string | null
          content: Json | null
          created_at: string | null
          direction: string
          error: string | null
          id: string
          provider: string | null
          provider_message_id: string | null
          room_id: string
          sender_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          content?: Json | null
          created_at?: string | null
          direction?: string
          error?: string | null
          id?: string
          provider?: string | null
          provider_message_id?: string | null
          room_id: string
          sender_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          account_owner_id?: string | null
          content?: Json | null
          created_at?: string | null
          direction?: string
          error?: string | null
          id?: string
          provider?: string | null
          provider_message_id?: string | null
          room_id?: string
          sender_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      monitor_jobs: {
        Row: {
          created_at: string | null
          id: number
          job_name: string
          schedule_interval: string
          target_table: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          job_name: string
          schedule_interval: string
          target_table: string
        }
        Update: {
          created_at?: string | null
          id?: number
          job_name?: string
          schedule_interval?: string
          target_table?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          owner_user_id: string
          read_at: string | null
          title: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          owner_user_id: string
          read_at?: string | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          owner_user_id?: string
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      package_appointment_history: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          change_reason: string
          changed_by: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          new_scheduled_date: string | null
          new_status: string | null
          package_appointment_id: string
          package_id: string
          previous_scheduled_date: string | null
          previous_status: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id?: string | null
          change_reason?: string
          changed_by?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          new_scheduled_date?: string | null
          new_status?: string | null
          package_appointment_id: string
          package_id: string
          previous_scheduled_date?: string | null
          previous_status?: string | null
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          change_reason?: string
          changed_by?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          new_scheduled_date?: string | null
          new_status?: string | null
          package_appointment_id?: string
          package_id?: string
          previous_scheduled_date?: string | null
          previous_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_appointment_history_package_appointment_id_fkey"
            columns: ["package_appointment_id"]
            isOneToOne: false
            referencedRelation: "package_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_appointment_history_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      package_appointments: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          created_at: string
          display_session_number: number | null
          id: string
          interval_after_days: number
          notes: string | null
          original_session_number: number
          package_id: string
          scheduled_date: string | null
          sequence_order: number | null
          service_id: string | null
          session_number: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id?: string | null
          created_at?: string
          display_session_number?: number | null
          id?: string
          interval_after_days?: number
          notes?: string | null
          original_session_number: number
          package_id: string
          scheduled_date?: string | null
          sequence_order?: number | null
          service_id?: string | null
          session_number: number
          status?: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          created_at?: string
          display_session_number?: number | null
          id?: string
          interval_after_days?: number
          notes?: string | null
          original_session_number?: number
          package_id?: string
          scheduled_date?: string | null
          sequence_order?: number | null
          service_id?: string | null
          session_number?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_appointments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_appointments_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      package_audit_logs: {
        Row: {
          account_owner_id: string
          action: string
          actor_id: string | null
          appointment_id: string | null
          code_version: string
          created_at: string
          id: number
          idempotency_key: string
          new_state: NonNullable<Json>
          origin: string
          package_appointment_id: string | null
          package_id: string
          previous_state: NonNullable<Json>
          reason: string
          request_id: string
          result: NonNullable<Json>
          session_number: number | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          action: string
          actor_id?: string | null
          appointment_id?: string | null
          code_version?: string
          created_at?: string
          id?: never
          idempotency_key: string
          new_state?: NonNullable<Json>
          origin: string
          package_appointment_id?: string | null
          package_id: string
          previous_state?: NonNullable<Json>
          reason: string
          request_id: string
          result?: NonNullable<Json>
          session_number?: number | null
        }
        Update: {
          account_owner_id?: string
          action?: string
          actor_id?: string | null
          appointment_id?: string | null
          code_version?: string
          created_at?: string
          id?: never
          idempotency_key?: string
          new_state?: NonNullable<Json>
          origin?: string
          package_appointment_id?: string | null
          package_id?: string
          previous_state?: NonNullable<Json>
          reason?: string
          request_id?: string
          result?: NonNullable<Json>
          session_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "package_audit_logs_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      package_template_products: {
        Row: {
          account_owner_id: string
          container_amount: number | null
          container_unit: string | null
          created_at: string
          estimated_appointments: number | null
          id: string
          notes: string | null
          product_id: string
          quantity_per_use: number
          template_id: string
          tracking_method: string | null
          updated_at: string
          usage_end_date: string | null
          usage_start_date: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          container_amount?: number | null
          container_unit?: string | null
          created_at?: string
          estimated_appointments?: number | null
          id?: string
          notes?: string | null
          product_id: string
          quantity_per_use?: number
          template_id: string
          tracking_method?: string | null
          updated_at?: string
          usage_end_date?: string | null
          usage_start_date?: string | null
        }
        Update: {
          account_owner_id?: string
          container_amount?: number | null
          container_unit?: string | null
          created_at?: string
          estimated_appointments?: number | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity_per_use?: number
          template_id?: string
          tracking_method?: string | null
          updated_at?: string
          usage_end_date?: string | null
          usage_start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_template_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_template_products_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "package_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      package_template_steps: {
        Row: {
          account_owner_id: string
          commission_type: string | null
          commission_value: number | null
          created_at: string
          default_equipment: string[]
          default_professional_id: string | null
          default_room_id: string | null
          duration_minutes: number | null
          id: string
          interval_after_days: number
          sequence_order: number
          service_id: string | null
          step_name: string | null
          template_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          commission_type?: string | null
          commission_value?: number | null
          created_at?: string
          default_equipment?: string[]
          default_professional_id?: string | null
          default_room_id?: string | null
          duration_minutes?: number | null
          id?: string
          interval_after_days?: number
          sequence_order: number
          service_id?: string | null
          step_name?: string | null
          template_id: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          commission_type?: string | null
          commission_value?: number | null
          created_at?: string
          default_equipment?: string[]
          default_professional_id?: string | null
          default_room_id?: string | null
          duration_minutes?: number | null
          id?: string
          interval_after_days?: number
          sequence_order?: number
          service_id?: string | null
          step_name?: string | null
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_template_steps_default_professional_id_fkey"
            columns: ["default_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_template_steps_default_room_id_fkey"
            columns: ["default_room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      package_templates: {
        Row: {
          account_owner_id: string
          category: string | null
          created_at: string
          description: string | null
          duration: number
          embedding: string | null
          equipment: string[] | null
          id: string
          interval_days: number | null
          is_active: boolean
          name: string
          owner_professional_id: string | null
          package_type: string
          payment_type: string | null
          price: number
          professional_id: string | null
          return_days: number | null
          room_id: string | null
          total_sessions: number
          updated_at: string
          visibility: Database["public"]["Enums"]["data_visibility"] | null
          embedding_input_package_template: string | null
        }
        ComputedFields: "embedding_input_package_template"
        Insert: {
          account_owner_id?: string
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: number
          embedding?: string | null
          equipment?: string[] | null
          id?: string
          interval_days?: number | null
          is_active?: boolean
          name: string
          owner_professional_id?: string | null
          package_type?: string
          payment_type?: string | null
          price: number
          professional_id?: string | null
          return_days?: number | null
          room_id?: string | null
          total_sessions?: number
          updated_at?: string
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Update: {
          account_owner_id?: string
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: number
          embedding?: string | null
          equipment?: string[] | null
          id?: string
          interval_days?: number | null
          is_active?: boolean
          name?: string
          owner_professional_id?: string | null
          package_type?: string
          payment_type?: string | null
          price?: number
          professional_id?: string | null
          return_days?: number | null
          room_id?: string | null
          total_sessions?: number
          updated_at?: string
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "package_templates_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_templates_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          account_owner_id: string
          card_fee: number | null
          created_at: string
          created_by: string | null
          debit_fee: number | null
          description: string | null
          id: string
          installment_fee: number | null
          is_active: boolean
          max_installments: number | null
          name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          card_fee?: number | null
          created_at?: string
          created_by?: string | null
          debit_fee?: number | null
          description?: string | null
          id?: string
          installment_fee?: number | null
          is_active?: boolean
          max_installments?: number | null
          name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          card_fee?: number | null
          created_at?: string
          created_by?: string | null
          debit_fee?: number | null
          description?: string | null
          id?: string
          installment_fee?: number | null
          is_active?: boolean
          max_installments?: number | null
          name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payment_webhook_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string
          gateway: string
          gateway_event_id: string
          id: string
          payload_hash: string | null
          processed: boolean
          processed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: string
          gateway?: string
          gateway_event_id: string
          id?: string
          payload_hash?: string | null
          processed?: boolean
          processed_at?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string
          gateway?: string
          gateway_event_id?: string
          id?: string
          payload_hash?: string | null
          processed?: boolean
          processed_at?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          billing_cycle: string | null
          created_at: string
          discount_amount: number
          due_at: string | null
          failed_at: string | null
          failure_reason: string | null
          final_amount: number | null
          gateway_payment_id: string | null
          id: string
          owner_user_id: string
          paid_at: string | null
          period_end: string | null
          period_start: string | null
          plan_users: number | null
          retry_count: number
          status: string
          subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          billing_cycle?: string | null
          created_at?: string
          discount_amount?: number
          due_at?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          final_amount?: number | null
          gateway_payment_id?: string | null
          id?: string
          owner_user_id: string
          paid_at?: string | null
          period_end?: string | null
          period_start?: string | null
          plan_users?: number | null
          retry_count?: number
          status?: string
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          billing_cycle?: string | null
          created_at?: string
          discount_amount?: number
          due_at?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          final_amount?: number | null
          gateway_payment_id?: string | null
          id?: string
          owner_user_id?: string
          paid_at?: string | null
          period_end?: string | null
          period_start?: string | null
          plan_users?: number | null
          retry_count?: number
          status?: string
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "account_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      payments_audit: {
        Row: {
          account_owner_id: string | null
          amount: number | null
          client_id: string | null
          created_at: string | null
          id: string
          note: string | null
          payment_method: string | null
          payment_type: string | null
          processed_by: string | null
          single_sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          amount?: number | null
          client_id?: string | null
          created_at?: string | null
          id?: string
          note?: string | null
          payment_method?: string | null
          payment_type?: string | null
          processed_by?: string | null
          single_sale_id?: string | null
        }
        Update: {
          account_owner_id?: string | null
          amount?: number | null
          client_id?: string | null
          created_at?: string | null
          id?: string
          note?: string | null
          payment_method?: string | null
          payment_type?: string | null
          processed_by?: string | null
          single_sale_id?: string | null
        }
        Relationships: []
      }
      phone_contacts: {
        Row: {
          account_owner_id: string
          created_at: string | null
          display_name: string | null
          id: string
          phone: string
          room_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string | null
          display_name?: string | null
          id?: string
          phone: string
          room_id?: string
        }
        Update: {
          account_owner_id?: string
          created_at?: string | null
          display_name?: string | null
          id?: string
          phone?: string
          room_id?: string
        }
        Relationships: []
      }
      phone_verification_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string
          expires_at: string
          id: string
          phone: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          expires_at: string
          id?: string
          phone: string
          used_at?: string | null
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          used_at?: string | null
        }
        Relationships: []
      }
      phone_verification_ip_log: {
        Row: {
          created_at: string
          id: string
          ip: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip: string
        }
        Update: {
          created_at?: string
          id?: string
          ip?: string
        }
        Relationships: []
      }
      policies_backup: {
        Row: {
          dumped_at: string | null
          id: number
          policy_cmd: string | null
          policy_name: string | null
          table_name: string | null
          table_schema: string | null
          using_expr: string | null
          with_check: string | null
        }
        ComputedFields: never
        Insert: {
          dumped_at?: string | null
          id?: number
          policy_cmd?: string | null
          policy_name?: string | null
          table_name?: string | null
          table_schema?: string | null
          using_expr?: string | null
          with_check?: string | null
        }
        Update: {
          dumped_at?: string | null
          id?: number
          policy_cmd?: string | null
          policy_name?: string | null
          table_name?: string | null
          table_schema?: string | null
          using_expr?: string | null
          with_check?: string | null
        }
        Relationships: []
      }
      pricing_cache: {
        Row: {
          active: boolean
          created_at: string
          currency: string
          interval_months: number
          lookup_key: string
          price_id: string
          unit_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          currency?: string
          interval_months: number
          lookup_key: string
          price_id: string
          unit_amount: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          currency?: string
          interval_months?: number
          lookup_key?: string
          price_id?: string
          unit_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      procedure_templates: {
        Row: {
          account_owner_id: string | null
          created_at: string
          fields: NonNullable<Json>
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          created_at?: string
          fields?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
          version?: number
        }
        Update: {
          account_owner_id?: string | null
          created_at?: string
          fields?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      processed_asaas_events: {
        Row: {
          created_at: string
          event_id: string
          event_type: string
          id: string
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          event_type: string
          id?: string
          payload?: Json | null
        }
        Update: {
          created_at?: string
          event_id?: string
          event_type?: string
          id?: string
          payload?: Json | null
        }
        Relationships: []
      }
      processed_stripe_events: {
        Row: {
          event_id: string
          event_type: string
          processed_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          processed_at?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          processed_at?: string
        }
        Relationships: []
      }
      product_daily_consumption: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          consumption_date: string
          created_at: string
          created_by: string | null
          cycle_key: string | null
          id: string
          notes: string | null
          product_id: string
          professional_id: string | null
          quantity_used: number
          request_id: string | null
          service_id: string | null
          stock_quantity: number | null
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          consumption_date?: string
          created_at?: string
          created_by?: string | null
          cycle_key?: string | null
          id?: string
          notes?: string | null
          product_id: string
          professional_id?: string | null
          quantity_used?: number
          request_id?: string | null
          service_id?: string | null
          stock_quantity?: number | null
          unit?: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          consumption_date?: string
          created_at?: string
          created_by?: string | null
          cycle_key?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          professional_id?: string | null
          quantity_used?: number
          request_id?: string | null
          service_id?: string | null
          stock_quantity?: number | null
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_daily_consumption_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_daily_consumption_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_daily_consumption_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_daily_consumption_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      product_purchases: {
        Row: {
          account_owner_id: string
          avg_quantity_per_appointment: number | null
          created_at: string
          created_by: string | null
          cycle_appointments: number | null
          cycle_quantity: number | null
          cycle_unit: string | null
          duration_days: number | null
          expiry_date: string | null
          finished_at: string | null
          id: string
          lot_number: string | null
          manufacturer: string | null
          notes: string | null
          owner_professional_id: string | null
          payment_method: string | null
          payment_method_id: string | null
          product_id: string
          purchase_date: string
          quantity: number
          skip_cash_transaction: boolean
          started_using_at: string | null
          supplier: string | null
          supplier_id: string | null
          total_price: number
          unit_price: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          avg_quantity_per_appointment?: number | null
          created_at?: string
          created_by?: string | null
          cycle_appointments?: number | null
          cycle_quantity?: number | null
          cycle_unit?: string | null
          duration_days?: never
          expiry_date?: string | null
          finished_at?: string | null
          id?: string
          lot_number?: string | null
          manufacturer?: string | null
          notes?: string | null
          owner_professional_id?: string | null
          payment_method?: string | null
          payment_method_id?: string | null
          product_id: string
          purchase_date?: string
          quantity?: number
          skip_cash_transaction?: boolean
          started_using_at?: string | null
          supplier?: string | null
          supplier_id?: string | null
          total_price?: number
          unit_price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          avg_quantity_per_appointment?: number | null
          created_at?: string
          created_by?: string | null
          cycle_appointments?: number | null
          cycle_quantity?: number | null
          cycle_unit?: string | null
          duration_days?: never
          expiry_date?: string | null
          finished_at?: string | null
          id?: string
          lot_number?: string | null
          manufacturer?: string | null
          notes?: string | null
          owner_professional_id?: string | null
          payment_method?: string | null
          payment_method_id?: string | null
          product_id?: string
          purchase_date?: string
          quantity?: number
          skip_cash_transaction?: boolean
          started_using_at?: string | null
          supplier?: string | null
          supplier_id?: string | null
          total_price?: number
          unit_price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_purchases_owner_professional_id_fkey"
            columns: ["owner_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_purchases_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      product_usage_events: {
        Row: {
          account_owner_id: string
          changed_by: string | null
          created_at: string
          event_type: string
          id: string
          new_data: Json | null
          old_data: Json | null
          product_id: string
          reason: string | null
          stock_delta: number
          usage_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          changed_by?: string | null
          created_at?: string
          event_type: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          product_id: string
          reason?: string | null
          stock_delta?: number
          usage_id?: string | null
        }
        Update: {
          account_owner_id?: string
          changed_by?: string | null
          created_at?: string
          event_type?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          product_id?: string
          reason?: string | null
          stock_delta?: number
          usage_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_usage_events_usage_id_fkey"
            columns: ["usage_id"]
            isOneToOne: false
            referencedRelation: "product_usage_records"
            referencedColumns: ["id"]
          },
        ]
      }
      product_usage_records: {
        Row: {
          account_owner_id: string
          appointment_ids: string[]
          appointments_counted: number
          avg_quantity_per_appointment: number | null
          calc_mode: string
          cancellation_reason: string | null
          container_amount: number
          container_unit: string
          container_yield: number | null
          created_at: string
          created_by: string | null
          cycle_key: string | null
          duration_days: number | null
          end_date: string | null
          id: string
          package_template_id: string | null
          product_id: string
          purchase_id: string | null
          quantity_per_appointment: number | null
          service_id: string | null
          start_date: string | null
          status: string
          stock_after: number | null
          stock_quantity: number | null
          total_consumed: number | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_ids?: string[]
          appointments_counted?: number
          avg_quantity_per_appointment?: number | null
          calc_mode?: string
          cancellation_reason?: string | null
          container_amount: number
          container_unit: string
          container_yield?: number | null
          created_at?: string
          created_by?: string | null
          cycle_key?: string | null
          duration_days?: number | null
          end_date?: string | null
          id?: string
          package_template_id?: string | null
          product_id: string
          purchase_id?: string | null
          quantity_per_appointment?: number | null
          service_id?: string | null
          start_date?: string | null
          status?: string
          stock_after?: number | null
          stock_quantity?: number | null
          total_consumed?: number | null
          updated_at?: string
          version?: number
        }
        Update: {
          account_owner_id?: string
          appointment_ids?: string[]
          appointments_counted?: number
          avg_quantity_per_appointment?: number | null
          calc_mode?: string
          cancellation_reason?: string | null
          container_amount?: number
          container_unit?: string
          container_yield?: number | null
          created_at?: string
          created_by?: string | null
          cycle_key?: string | null
          duration_days?: number | null
          end_date?: string | null
          id?: string
          package_template_id?: string | null
          product_id?: string
          purchase_id?: string | null
          quantity_per_appointment?: number | null
          service_id?: string | null
          start_date?: string | null
          status?: string
          stock_after?: number | null
          stock_quantity?: number | null
          total_consumed?: number | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_usage_records_package_template_id_fkey"
            columns: ["package_template_id"]
            isOneToOne: false
            referencedRelation: "package_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_usage_records_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_usage_records_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "product_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_usage_records_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          account_owner_id: string
          brand: string | null
          category: string | null
          created_at: string
          created_by: string | null
          current_stock: number
          cycle_quantity: number | null
          cycle_unit: string | null
          description: string | null
          embedding: string | null
          expected_duration_days: number | null
          expiry_date: string | null
          finished_at: string | null
          id: string
          is_active: boolean
          is_for_sale: boolean
          min_stock_alert: number | null
          name: string
          notes: string | null
          owner_professional_id: string | null
          product_type: string
          purchase_date: string | null
          quantity_purchased: number
          sale_price: number | null
          started_using_at: string | null
          supplier: string | null
          supplier_id: string | null
          total_price: number
          unit: string
          unit_price: number
          updated_at: string
          updated_by: string | null
          usage_scope: string
          visibility: Database["public"]["Enums"]["data_visibility"] | null
          _can_manage_product_purchase: boolean | null
          embedding_input_product: string | null
        }
        ComputedFields:
          | "_can_manage_product_purchase"
          | "embedding_input_product"
        Insert: {
          account_owner_id?: string
          brand?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          current_stock?: number
          cycle_quantity?: number | null
          cycle_unit?: string | null
          description?: string | null
          embedding?: string | null
          expected_duration_days?: number | null
          expiry_date?: string | null
          finished_at?: string | null
          id?: string
          is_active?: boolean
          is_for_sale?: boolean
          min_stock_alert?: number | null
          name: string
          notes?: string | null
          owner_professional_id?: string | null
          product_type?: string
          purchase_date?: string | null
          quantity_purchased?: number
          sale_price?: number | null
          started_using_at?: string | null
          supplier?: string | null
          supplier_id?: string | null
          total_price?: number
          unit?: string
          unit_price?: number
          updated_at?: string
          updated_by?: string | null
          usage_scope?: string
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Update: {
          account_owner_id?: string
          brand?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          current_stock?: number
          cycle_quantity?: number | null
          cycle_unit?: string | null
          description?: string | null
          embedding?: string | null
          expected_duration_days?: number | null
          expiry_date?: string | null
          finished_at?: string | null
          id?: string
          is_active?: boolean
          is_for_sale?: boolean
          min_stock_alert?: number | null
          name?: string
          notes?: string | null
          owner_professional_id?: string | null
          product_type?: string
          purchase_date?: string | null
          quantity_purchased?: number
          sale_price?: number | null
          started_using_at?: string | null
          supplier?: string | null
          supplier_id?: string | null
          total_price?: number
          unit?: string
          unit_price?: number
          updated_at?: string
          updated_by?: string | null
          usage_scope?: string
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_absences: {
        Row: {
          account_owner_id: string
          created_at: string
          created_by: string | null
          end_time: string
          id: string
          notes: string | null
          professional_id: string
          reason: string | null
          start_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          end_time: string
          id?: string
          notes?: string | null
          professional_id: string
          reason?: string | null
          start_time: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          end_time?: string
          id?: string
          notes?: string | null
          professional_id?: string
          reason?: string | null
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_absences_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_credentials: {
        Row: {
          account_owner_id: string
          must_change_password: boolean
          password_changed_at: string | null
          professional_id: string
          set_at: string
          set_by: string | null
          temp_password: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          must_change_password?: boolean
          password_changed_at?: string | null
          professional_id: string
          set_at?: string
          set_by?: string | null
          temp_password?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_owner_id?: string
          must_change_password?: boolean
          password_changed_at?: string | null
          professional_id?: string
          set_at?: string
          set_by?: string | null
          temp_password?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_credentials_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: true
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_preferences: {
        Row: {
          account_owner_id: string
          animations: boolean | null
          auto_complete_appointments: boolean | null
          automation_gap_finder: boolean | null
          automation_occupancy_dashboard: boolean | null
          automation_smart_recurrence: boolean | null
          automation_waitlist: boolean | null
          automation_whatsapp_reminders: boolean | null
          closing_time: string | null
          created_at: string
          dark_mode: boolean | null
          drag_and_drop_enabled: boolean | null
          opening_time: string | null
          primary_color: string | null
          push_appointment_cancelled: boolean
          push_appointment_confirmed: boolean
          push_appointment_new: boolean
          push_enabled: boolean
          push_products: boolean
          push_reminders: boolean
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          reminder_hours_before: number[] | null
          saturday_closing_time: string | null
          saturday_opening_time: string | null
          shared_room_mode: string
          shared_room_see_client: boolean
          shared_room_see_documents: boolean
          shared_room_see_financial: boolean
          shared_room_see_notes: boolean
          shared_room_see_professional: boolean
          shared_room_see_service: boolean
          shared_room_see_status: boolean
          shared_room_see_value: boolean
          slot_interval: number | null
          sunday_closing_time: string | null
          sunday_opening_time: string | null
          timezone: string | null
          updated_at: string
          user_id: string
          work_saturdays: boolean | null
          work_sundays: boolean | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          animations?: boolean | null
          auto_complete_appointments?: boolean | null
          automation_gap_finder?: boolean | null
          automation_occupancy_dashboard?: boolean | null
          automation_smart_recurrence?: boolean | null
          automation_waitlist?: boolean | null
          automation_whatsapp_reminders?: boolean | null
          closing_time?: string | null
          created_at?: string
          dark_mode?: boolean | null
          drag_and_drop_enabled?: boolean | null
          opening_time?: string | null
          primary_color?: string | null
          push_appointment_cancelled?: boolean
          push_appointment_confirmed?: boolean
          push_appointment_new?: boolean
          push_enabled?: boolean
          push_products?: boolean
          push_reminders?: boolean
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          reminder_hours_before?: number[] | null
          saturday_closing_time?: string | null
          saturday_opening_time?: string | null
          shared_room_mode?: string
          shared_room_see_client?: boolean
          shared_room_see_documents?: boolean
          shared_room_see_financial?: boolean
          shared_room_see_notes?: boolean
          shared_room_see_professional?: boolean
          shared_room_see_service?: boolean
          shared_room_see_status?: boolean
          shared_room_see_value?: boolean
          slot_interval?: number | null
          sunday_closing_time?: string | null
          sunday_opening_time?: string | null
          timezone?: string | null
          updated_at?: string
          user_id: string
          work_saturdays?: boolean | null
          work_sundays?: boolean | null
        }
        Update: {
          account_owner_id?: string
          animations?: boolean | null
          auto_complete_appointments?: boolean | null
          automation_gap_finder?: boolean | null
          automation_occupancy_dashboard?: boolean | null
          automation_smart_recurrence?: boolean | null
          automation_waitlist?: boolean | null
          automation_whatsapp_reminders?: boolean | null
          closing_time?: string | null
          created_at?: string
          dark_mode?: boolean | null
          drag_and_drop_enabled?: boolean | null
          opening_time?: string | null
          primary_color?: string | null
          push_appointment_cancelled?: boolean
          push_appointment_confirmed?: boolean
          push_appointment_new?: boolean
          push_enabled?: boolean
          push_products?: boolean
          push_reminders?: boolean
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          reminder_hours_before?: number[] | null
          saturday_closing_time?: string | null
          saturday_opening_time?: string | null
          shared_room_mode?: string
          shared_room_see_client?: boolean
          shared_room_see_documents?: boolean
          shared_room_see_financial?: boolean
          shared_room_see_notes?: boolean
          shared_room_see_professional?: boolean
          shared_room_see_service?: boolean
          shared_room_see_status?: boolean
          shared_room_see_value?: boolean
          slot_interval?: number | null
          sunday_closing_time?: string | null
          sunday_opening_time?: string | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
          work_saturdays?: boolean | null
          work_sundays?: boolean | null
        }
        Relationships: []
      }
      professional_service_commissions: {
        Row: {
          account_owner_id: string
          commission_fixed_value: number | null
          commission_percentage: number | null
          commission_type: string
          created_at: string
          id: string
          professional_id: string
          service_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          commission_fixed_value?: number | null
          commission_percentage?: number | null
          commission_type?: string
          created_at?: string
          id?: string
          professional_id: string
          service_id: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          commission_fixed_value?: number | null
          commission_percentage?: number | null
          commission_type?: string
          created_at?: string
          id?: string
          professional_id?: string
          service_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_service_commissions_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_service_commissions_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_whatsapp_credentials: {
        Row: {
          account_owner_id: string
          api_url: string | null
          created_at: string
          id: string
          instance_id: string
          is_active: boolean
          last_checked_at: string | null
          last_connected_at: string | null
          professional_id: string
          provider: string
          token: string | null
          token_encrypted: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          api_url?: string | null
          created_at?: string
          id?: string
          instance_id: string
          is_active?: boolean
          last_checked_at?: string | null
          last_connected_at?: string | null
          professional_id: string
          provider?: string
          token?: string | null
          token_encrypted?: string | null
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          api_url?: string | null
          created_at?: string
          id?: string
          instance_id?: string
          is_active?: boolean
          last_checked_at?: string | null
          last_connected_at?: string | null
          professional_id?: string
          provider?: string
          token?: string | null
          token_encrypted?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_whatsapp_credentials_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: true
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      professionals: {
        Row: {
          account_owner_id: string
          agenda_color: string | null
          allowed_equipment_ids: string[]
          allowed_room_ids: string[]
          app_role: string | null
          avatar_url: string | null
          beneficiary_address: string | null
          beneficiary_cep: string | null
          beneficiary_city: string | null
          beneficiary_state: string | null
          bio: string | null
          birthdate: string | null
          cep: string | null
          city: string | null
          cnpj: string | null
          commission_fixed_value: number | null
          commission_frequency: string | null
          commission_payment_day: number | null
          commission_percentage: number | null
          commission_type: string | null
          company_name: string | null
          complement: string | null
          cpf: string | null
          created_at: string
          email: string | null
          employment_type:
            | Database["public"]["Enums"]["professional_employment_type"]
            | null
          id: string
          is_active: boolean
          is_commission_based: boolean | null
          name: string
          neighborhood: string | null
          number: string | null
          permissions: Json | null
          phone: string | null
          public_code: string | null
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          specialties: string[] | null
          state: string | null
          street: string | null
          updated_at: string
          updated_by: string | null
          user_id: string | null
          whatsapp_from_number: string | null
          whatsapp_release_approved: boolean
          whatsapp_release_approved_at: string | null
          whatsapp_release_approved_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          agenda_color?: string | null
          allowed_equipment_ids?: string[]
          allowed_room_ids?: string[]
          app_role?: string | null
          avatar_url?: string | null
          beneficiary_address?: string | null
          beneficiary_cep?: string | null
          beneficiary_city?: string | null
          beneficiary_state?: string | null
          bio?: string | null
          birthdate?: string | null
          cep?: string | null
          city?: string | null
          cnpj?: string | null
          commission_fixed_value?: number | null
          commission_frequency?: string | null
          commission_payment_day?: number | null
          commission_percentage?: number | null
          commission_type?: string | null
          company_name?: string | null
          complement?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          employment_type?:
            | Database["public"]["Enums"]["professional_employment_type"]
            | null
          id?: string
          is_active?: boolean
          is_commission_based?: boolean | null
          name: string
          neighborhood?: string | null
          number?: string | null
          permissions?: Json | null
          phone?: string | null
          public_code?: string | null
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          specialties?: string[] | null
          state?: string | null
          street?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string | null
          whatsapp_from_number?: string | null
          whatsapp_release_approved?: boolean
          whatsapp_release_approved_at?: string | null
          whatsapp_release_approved_by?: string | null
        }
        Update: {
          account_owner_id?: string
          agenda_color?: string | null
          allowed_equipment_ids?: string[]
          allowed_room_ids?: string[]
          app_role?: string | null
          avatar_url?: string | null
          beneficiary_address?: string | null
          beneficiary_cep?: string | null
          beneficiary_city?: string | null
          beneficiary_state?: string | null
          bio?: string | null
          birthdate?: string | null
          cep?: string | null
          city?: string | null
          cnpj?: string | null
          commission_fixed_value?: number | null
          commission_frequency?: string | null
          commission_payment_day?: number | null
          commission_percentage?: number | null
          commission_type?: string | null
          company_name?: string | null
          complement?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          employment_type?:
            | Database["public"]["Enums"]["professional_employment_type"]
            | null
          id?: string
          is_active?: boolean
          is_commission_based?: boolean | null
          name?: string
          neighborhood?: string | null
          number?: string | null
          permissions?: Json | null
          phone?: string | null
          public_code?: string | null
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          specialties?: string[] | null
          state?: string | null
          street?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string | null
          whatsapp_from_number?: string | null
          whatsapp_release_approved?: boolean
          whatsapp_release_approved_at?: string | null
          whatsapp_release_approved_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_owner_id: string
          avatar_url: string | null
          created_at: string
          deactivated_at: string | null
          deactivated_by: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean
          must_change_password: boolean
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          avatar_url?: string | null
          created_at?: string
          deactivated_at?: string | null
          deactivated_by?: string | null
          email: string
          full_name: string
          id: string
          is_active?: boolean
          must_change_password?: boolean
          phone?: string | null
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          avatar_url?: string | null
          created_at?: string
          deactivated_at?: string | null
          deactivated_by?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          must_change_password?: boolean
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_notification_log: {
        Row: {
          body: string | null
          created_at: string
          dedupe_key: string
          delivered_count: number
          id: string
          title: string | null
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          dedupe_key: string
          delivered_count?: number
          id?: string
          title?: string | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          dedupe_key?: string
          delivered_count?: number
          id?: string
          title?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          account_owner_id: string | null
          auth: string
          created_at: string
          enabled: boolean
          endpoint: string
          failure_count: number
          id: string
          last_success_at: string | null
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          auth: string
          created_at?: string
          enabled?: boolean
          endpoint: string
          failure_count?: number
          id?: string
          last_success_at?: string | null
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          account_owner_id?: string | null
          auth?: string
          created_at?: string
          enabled?: boolean
          endpoint?: string
          failure_count?: number
          id?: string
          last_success_at?: string | null
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      quotes: {
        Row: {
          account_owner_id: string
          client_id: string
          created_at: string
          id: string
          items: NonNullable<Json>
          notes: string | null
          sent_at: string | null
          sent_via: string | null
          status: Database["public"]["Enums"]["quote_status"]
          total_amount: number
          updated_at: string
          updated_by: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          client_id: string
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          sent_at?: string | null
          sent_via?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          total_amount?: number
          updated_at?: string
          updated_by?: string | null
          valid_until?: string | null
        }
        Update: {
          account_owner_id?: string
          client_id?: string
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          sent_at?: string | null
          sent_via?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          total_amount?: number
          updated_at?: string
          updated_by?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      receptionist_professional_grants: {
        Row: {
          account_owner_id: string
          created_at: string
          id: string
          professional_id: string
          receptionist_professional_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id: string
          created_at?: string
          id?: string
          professional_id: string
          receptionist_professional_id: string
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          id?: string
          professional_id?: string
          receptionist_professional_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receptionist_professional_gra_receptionist_professional_id_fkey"
            columns: ["receptionist_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receptionist_professional_grants_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          account_owner_id: string
          category: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          is_completed: boolean
          is_recurring: boolean
          priority: string | null
          recurring_days: number[] | null
          recurring_frequency: string | null
          reminder_date: string | null
          reminder_time: string | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          category?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_completed?: boolean
          is_recurring?: boolean
          priority?: string | null
          recurring_days?: number[] | null
          recurring_frequency?: string | null
          reminder_date?: string | null
          reminder_time?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          category?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_completed?: boolean
          is_recurring?: boolean
          priority?: string | null
          recurring_days?: number[] | null
          recurring_frequency?: string | null
          reminder_date?: string | null
          reminder_time?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      room_members: {
        Row: {
          account_owner_id: string
          created_at: string | null
          id: string
          role: string | null
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string | null
          id?: string
          role?: string | null
          room_id: string
          user_id: string
        }
        Update: {
          account_owner_id?: string
          created_at?: string | null
          id?: string
          role?: string | null
          room_id?: string
          user_id?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          account_owner_id: string
          capacity: number | null
          created_at: string
          description: string | null
          equipment: string[] | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          capacity?: number | null
          created_at?: string
          description?: string | null
          equipment?: string[] | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          capacity?: number | null
          created_at?: string
          description?: string | null
          equipment?: string[] | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      service_packages: {
        Row: {
          account_owner_id: string
          auto_schedule: boolean
          category: string | null
          client_id: string | null
          created_at: string
          description: string | null
          duration: number | null
          equipment: string[] | null
          id: string
          interval_days: number | null
          is_active: boolean
          name: string
          owner_professional_id: string | null
          package_type: string
          payment_method: string | null
          payment_methods: string[] | null
          payment_type: string | null
          preferred_day_of_week: number | null
          preferred_time: string | null
          professional_id: string | null
          room_id: string | null
          service_id: string | null
          sessions_scheduled: number
          template_id: string | null
          total_price: number
          total_sessions: number
          updated_at: string
          updated_by: string | null
          visibility: Database["public"]["Enums"]["data_visibility"] | null
          whatsapp_reminder: boolean
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          auto_schedule?: boolean
          category?: string | null
          client_id?: string | null
          created_at?: string
          description?: string | null
          duration?: number | null
          equipment?: string[] | null
          id?: string
          interval_days?: number | null
          is_active?: boolean
          name: string
          owner_professional_id?: string | null
          package_type?: string
          payment_method?: string | null
          payment_methods?: string[] | null
          payment_type?: string | null
          preferred_day_of_week?: number | null
          preferred_time?: string | null
          professional_id?: string | null
          room_id?: string | null
          service_id?: string | null
          sessions_scheduled?: number
          template_id?: string | null
          total_price: number
          total_sessions?: number
          updated_at?: string
          updated_by?: string | null
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
          whatsapp_reminder?: boolean
        }
        Update: {
          account_owner_id?: string
          auto_schedule?: boolean
          category?: string | null
          client_id?: string | null
          created_at?: string
          description?: string | null
          duration?: number | null
          equipment?: string[] | null
          id?: string
          interval_days?: number | null
          is_active?: boolean
          name?: string
          owner_professional_id?: string | null
          package_type?: string
          payment_method?: string | null
          payment_methods?: string[] | null
          payment_type?: string | null
          preferred_day_of_week?: number | null
          preferred_time?: string | null
          professional_id?: string | null
          room_id?: string | null
          service_id?: string | null
          sessions_scheduled?: number
          template_id?: string | null
          total_price?: number
          total_sessions?: number
          updated_at?: string
          updated_by?: string | null
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
          whatsapp_reminder?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "service_packages_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_packages_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_packages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_packages_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_packages_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "package_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      service_products: {
        Row: {
          account_owner_id: string
          container_amount: number | null
          container_unit: string | null
          created_at: string
          estimated_appointments: number | null
          id: string
          notes: string | null
          product_id: string
          quantity_per_use: number
          service_id: string
          tracking_method: string | null
          updated_at: string
          usage_end_date: string | null
          usage_start_date: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          container_amount?: number | null
          container_unit?: string | null
          created_at?: string
          estimated_appointments?: number | null
          id?: string
          notes?: string | null
          product_id: string
          quantity_per_use?: number
          service_id: string
          tracking_method?: string | null
          updated_at?: string
          usage_end_date?: string | null
          usage_start_date?: string | null
        }
        Update: {
          account_owner_id?: string
          container_amount?: number | null
          container_unit?: string | null
          created_at?: string
          estimated_appointments?: number | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity_per_use?: number
          service_id?: string
          tracking_method?: string | null
          updated_at?: string
          usage_end_date?: string | null
          usage_start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_products_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          account_owner_id: string
          category: string
          component_service_ids: string[]
          created_at: string
          description: string | null
          duration: number
          embedding: string | null
          equipment: string[] | null
          id: string
          is_active: boolean
          name: string
          owner_professional_id: string | null
          price: number
          professional_id: string | null
          return_days: number | null
          room_id: string | null
          service_components: NonNullable<Json>
          updated_at: string
          updated_by: string | null
          visibility: Database["public"]["Enums"]["data_visibility"] | null
          embedding_input_service: string | null
        }
        ComputedFields: "embedding_input_service"
        Insert: {
          account_owner_id?: string
          category: string
          component_service_ids?: string[]
          created_at?: string
          description?: string | null
          duration?: number
          embedding?: string | null
          equipment?: string[] | null
          id?: string
          is_active?: boolean
          name: string
          owner_professional_id?: string | null
          price: number
          professional_id?: string | null
          return_days?: number | null
          room_id?: string | null
          service_components?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Update: {
          account_owner_id?: string
          category?: string
          component_service_ids?: string[]
          created_at?: string
          description?: string | null
          duration?: number
          embedding?: string | null
          equipment?: string[] | null
          id?: string
          is_active?: boolean
          name?: string
          owner_professional_id?: string | null
          price?: number
          professional_id?: string | null
          return_days?: number | null
          room_id?: string | null
          service_components?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          visibility?: Database["public"]["Enums"]["data_visibility"] | null
        }
        Relationships: [
          {
            foreignKeyName: "services_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_notifications: {
        Row: {
          created_at: string
          email_sent: boolean
          id: string
          notified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_sent?: boolean
          id?: string
          notified_at?: string | null
        }
        Update: {
          created_at?: string
          email_sent?: boolean
          id?: string
          notified_at?: string | null
        }
        Relationships: []
      }
      signup_verification_grants: {
        Row: {
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          request_id: string
          token_hash: string
          updated_at: string
          verification_code_id: string | null
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          request_id: string
          token_hash: string
          updated_at?: string
          verification_code_id?: string | null
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          request_id?: string
          token_hash?: string
          updated_at?: string
          verification_code_id?: string | null
        }
        Relationships: []
      }
      single_sales: {
        Row: {
          account_owner_id: string
          bank_id: string | null
          batch_payload: Json | null
          batch_request_id: string | null
          card_fee_amount: number | null
          client_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          discount_amount: number
          final_amount: number
          id: string
          installments: number | null
          item_type: string | null
          notes: string | null
          original_amount: number
          package_id: string | null
          paid_at: string | null
          paid_by: string | null
          payment_method_id: string | null
          request_id: string | null
          sale_committed: boolean
          sale_date: string
          service_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          bank_id?: string | null
          batch_payload?: Json | null
          batch_request_id?: string | null
          card_fee_amount?: number | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_amount?: number
          final_amount?: number
          id?: string
          installments?: number | null
          item_type?: string | null
          notes?: string | null
          original_amount?: number
          package_id?: string | null
          paid_at?: string | null
          paid_by?: string | null
          payment_method_id?: string | null
          request_id?: string | null
          sale_committed?: boolean
          sale_date?: string
          service_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          bank_id?: string | null
          batch_payload?: Json | null
          batch_request_id?: string | null
          card_fee_amount?: number | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_amount?: number
          final_amount?: number
          id?: string
          installments?: number | null
          item_type?: string | null
          notes?: string | null
          original_amount?: number
          package_id?: string | null
          paid_at?: string | null
          paid_by?: string | null
          payment_method_id?: string | null
          request_id?: string | null
          sale_committed?: boolean
          sale_date?: string
          service_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "single_sales_bank_id_fkey"
            columns: ["bank_id"]
            isOneToOne: false
            referencedRelation: "banks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_sales_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_sales_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_sales_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_sales_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_cleanup_jobs: {
        Row: {
          attempts: number
          bucket: string
          created_at: string
          id: string
          last_error: string | null
          path: string
          source_table: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          bucket: string
          created_at?: string
          id?: string
          last_error?: string | null
          path: string
          source_table?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          bucket?: string
          created_at?: string
          id?: string
          last_error?: string | null
          path?: string
          source_table?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      supabase_migrations: {
        Row: {
          applied_by: string | null
          created_at: string | null
          name: string
          status: string
          version: string
        }
        ComputedFields: never
        Insert: {
          applied_by?: string | null
          created_at?: string | null
          name: string
          status: string
          version: string
        }
        Update: {
          applied_by?: string | null
          created_at?: string | null
          name?: string
          status?: string
          version?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          account_owner_id: string
          address: string | null
          cnpj: string | null
          company_name: string | null
          contact_name: string | null
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          is_active: boolean
          municipal_registration: string | null
          name: string
          notes: string | null
          phone: string | null
          state_registration: string | null
          uf: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          address?: string | null
          cnpj?: string | null
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          municipal_registration?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          state_registration?: string | null
          uf?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          address?: string | null
          cnpj?: string | null
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          municipal_registration?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          state_registration?: string | null
          uf?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      terms_acceptances: {
        Row: {
          accepted_at: string
          context: string | null
          created_at: string
          document: string
          email: string
          id: string
          ip: string | null
          user_agent: string | null
          user_id: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          context?: string | null
          created_at?: string
          document: string
          email: string
          id?: string
          ip?: string | null
          user_agent?: string | null
          user_id?: string | null
          version?: string
        }
        Update: {
          accepted_at?: string
          context?: string | null
          created_at?: string
          document?: string
          email?: string
          id?: string
          ip?: string | null
          user_agent?: string | null
          user_id?: string | null
          version?: string
        }
        Relationships: []
      }
      treatment_photos: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          client_id: string
          created_at: string
          file_path: string
          file_url: string | null
          id: string
          notes: string | null
          stage: Database["public"]["Enums"]["treatment_stage"]
          taken_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id?: string | null
          client_id: string
          created_at?: string
          file_path: string
          file_url?: string | null
          id?: string
          notes?: string | null
          stage: Database["public"]["Enums"]["treatment_stage"]
          taken_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          file_path?: string
          file_url?: string | null
          id?: string
          notes?: string | null
          stage?: Database["public"]["Enums"]["treatment_stage"]
          taken_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treatment_photos_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treatment_photos_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      trial_registrations: {
        Row: {
          city: string | null
          cnpj: string | null
          company_name: string | null
          cpf: string | null
          created_at: string
          email: string
          email_verified_at: string | null
          full_name: string
          has_paid: boolean | null
          id: string
          phone: string | null
          phone_verified_at: string | null
          state: string | null
          subscription_status: string | null
          trial_days: number | null
          trial_ended_at: string | null
          trial_started_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          cnpj?: string | null
          company_name?: string | null
          cpf?: string | null
          created_at?: string
          email: string
          email_verified_at?: string | null
          full_name: string
          has_paid?: boolean | null
          id?: string
          phone?: string | null
          phone_verified_at?: string | null
          state?: string | null
          subscription_status?: string | null
          trial_days?: number | null
          trial_ended_at?: string | null
          trial_started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string | null
          cnpj?: string | null
          company_name?: string | null
          cpf?: string | null
          created_at?: string
          email?: string
          email_verified_at?: string | null
          full_name?: string
          has_paid?: boolean | null
          id?: string
          phone?: string | null
          phone_verified_at?: string | null
          state?: string | null
          subscription_status?: string | null
          trial_days?: number | null
          trial_ended_at?: string | null
          trial_started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      twilio_message_events: {
        Row: {
          account_sid: string | null
          created_at: string
          error_code: string | null
          error_message: string | null
          from_number: string | null
          id: string
          message_sid: string
          message_status: string | null
          raw_payload: NonNullable<Json>
          received_at: string
          to_number: string | null
        }
        ComputedFields: never
        Insert: {
          account_sid?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          from_number?: string | null
          id?: string
          message_sid: string
          message_status?: string | null
          raw_payload?: NonNullable<Json>
          received_at?: string
          to_number?: string | null
        }
        Update: {
          account_sid?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          from_number?: string | null
          id?: string
          message_sid?: string
          message_status?: string | null
          raw_payload?: NonNullable<Json>
          received_at?: string
          to_number?: string | null
        }
        Relationships: []
      }
      ultramsg_instance_pool: {
        Row: {
          activated_at: string | null
          api_url: string | null
          assigned_at: string | null
          assigned_professional_id: string | null
          created_at: string
          id: string
          instance_id: string
          monthly_cost_usd: number
          notes: string | null
          status: string
          token_encrypted: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          api_url?: string | null
          assigned_at?: string | null
          assigned_professional_id?: string | null
          created_at?: string
          id?: string
          instance_id: string
          monthly_cost_usd?: number
          notes?: string | null
          status?: string
          token_encrypted?: string | null
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          api_url?: string | null
          assigned_at?: string | null
          assigned_professional_id?: string | null
          created_at?: string
          id?: string
          instance_id?: string
          monthly_cost_usd?: number
          notes?: string | null
          status?: string
          token_encrypted?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ultramsg_instance_pool_assigned_professional_id_fkey"
            columns: ["assigned_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activity: {
        Row: {
          created_at: string
          event_type: string
          id: number
          metadata: Json | null
          page: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: number
          metadata?: Json | null
          page?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: number
          metadata?: Json | null
          page?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          can_create: boolean
          can_delete: boolean
          can_delete_others: boolean
          can_edit: boolean
          can_edit_others: boolean
          can_export: boolean
          can_print: boolean
          can_share: boolean
          can_view: boolean
          can_view_others: boolean
          can_view_values: boolean
          created_at: string
          data_scope: string
          id: string
          module: Database["public"]["Enums"]["app_module"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_create?: boolean
          can_delete?: boolean
          can_delete_others?: boolean
          can_edit?: boolean
          can_edit_others?: boolean
          can_export?: boolean
          can_print?: boolean
          can_share?: boolean
          can_view?: boolean
          can_view_others?: boolean
          can_view_values?: boolean
          created_at?: string
          data_scope?: string
          id?: string
          module: Database["public"]["Enums"]["app_module"]
          updated_at?: string
          user_id: string
        }
        Update: {
          can_create?: boolean
          can_delete?: boolean
          can_delete_others?: boolean
          can_edit?: boolean
          can_edit_others?: boolean
          can_export?: boolean
          can_print?: boolean
          can_share?: boolean
          can_view?: boolean
          can_view_others?: boolean
          can_view_values?: boolean
          created_at?: string
          data_scope?: string
          id?: string
          module?: Database["public"]["Enums"]["app_module"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          account_owner_id: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          account_owner_id?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verificacoes_whatsapp: {
        Row: {
          codigo_verificacao: string
          criado_em: string
          id: string
          telefone: string
          verificado: boolean
        }
        ComputedFields: never
        Insert: {
          codigo_verificacao: string
          criado_em?: string
          id?: string
          telefone: string
          verificado?: boolean
        }
        Update: {
          codigo_verificacao?: string
          criado_em?: string
          id?: string
          telefone?: string
          verificado?: boolean
        }
        Relationships: []
      }
      verification_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string
          email: string
          expires_at: string
          id: string
          type: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          type?: string
          used_at?: string | null
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          type?: string
          used_at?: string | null
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          account_owner_id: string
          client_id: string
          created_at: string
          created_by: string
          id: string
          notes: string | null
          preferred_date: string | null
          preferred_time_end: string | null
          preferred_time_start: string | null
          professional_id: string | null
          service_id: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          client_id: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string | null
          preferred_date?: string | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          professional_id?: string | null
          service_id?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          client_id?: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string | null
          preferred_date?: string | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          professional_id?: string | null
          service_id?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_logs: {
        Row: {
          account_owner_id: string
          created_at: string | null
          detail: Json | null
          event: string | null
          id: number
          queue_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string | null
          detail?: Json | null
          event?: string | null
          id?: number
          queue_id?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string | null
          detail?: Json | null
          event?: string | null
          id?: number
          queue_id?: string | null
        }
        Relationships: []
      }
      whatsapp_messages: {
        Row: {
          account_owner_id: string
          body: string | null
          created_at: string | null
          direction: string | null
          from_number: string | null
          id: string
          provider_message_id: string | null
          provider_payload: Json | null
          status: string | null
          to_number: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          body?: string | null
          created_at?: string | null
          direction?: string | null
          from_number?: string | null
          id?: string
          provider_message_id?: string | null
          provider_payload?: Json | null
          status?: string | null
          to_number?: string | null
          user_id?: string | null
        }
        Update: {
          account_owner_id?: string
          body?: string | null
          created_at?: string | null
          direction?: string | null
          from_number?: string | null
          id?: string
          provider_message_id?: string | null
          provider_payload?: Json | null
          status?: string | null
          to_number?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      whatsapp_pricing_config: {
        Row: {
          id: boolean
          updated_at: string
          usd_to_brl_rate: number
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          updated_at?: string
          usd_to_brl_rate?: number
        }
        Update: {
          id?: boolean
          updated_at?: string
          usd_to_brl_rate?: number
        }
        Relationships: []
      }
      whatsapp_queue: {
        Row: {
          account_owner_id: string
          client_id: string | null
          created_at: string | null
          document_path: string | null
          id: string
          last_error: string | null
          payload: Json | null
          phone: string
          scheduled_at: string | null
          status: string
          template: string | null
          tries: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          client_id?: string | null
          created_at?: string | null
          document_path?: string | null
          id?: string
          last_error?: string | null
          payload?: Json | null
          phone: string
          scheduled_at?: string | null
          status?: string
          template?: string | null
          tries?: number
          updated_at?: string | null
        }
        Update: {
          account_owner_id?: string
          client_id?: string | null
          created_at?: string | null
          document_path?: string | null
          id?: string
          last_error?: string | null
          payload?: Json | null
          phone?: string
          scheduled_at?: string | null
          status?: string
          template?: string | null
          tries?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      whatsapp_send_queue: {
        Row: {
          account_owner_id: string
          appointment_id: string | null
          attempts: number
          body: string
          created_at: string
          dedup_key: string | null
          hours_before: number | null
          id: string
          last_error: string | null
          max_attempts: number
          next_attempt_at: string
          professional_id: string | null
          provider: string | null
          reason: string | null
          status: string
          template_type: string | null
          to_phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          appointment_id?: string | null
          attempts?: number
          body: string
          created_at?: string
          dedup_key?: string | null
          hours_before?: number | null
          id?: string
          last_error?: string | null
          max_attempts?: number
          next_attempt_at?: string
          professional_id?: string | null
          provider?: string | null
          reason?: string | null
          status?: string
          template_type?: string | null
          to_phone: string
          updated_at?: string
        }
        Update: {
          account_owner_id?: string
          appointment_id?: string | null
          attempts?: number
          body?: string
          created_at?: string
          dedup_key?: string | null
          hours_before?: number | null
          id?: string
          last_error?: string | null
          max_attempts?: number
          next_attempt_at?: string
          professional_id?: string | null
          provider?: string | null
          reason?: string | null
          status?: string
          template_type?: string | null
          to_phone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_send_queue_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_send_queue_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          account_owner_id: string
          created_at: string
          created_by: string | null
          hours_before: number | null
          id: string
          include_confirmation_buttons: boolean
          is_active: boolean
          message: string
          name: string
          professional_id: string | null
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          send_offset_hours: number | null
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          hours_before?: number | null
          id?: string
          include_confirmation_buttons?: boolean
          is_active?: boolean
          message: string
          name: string
          professional_id?: string | null
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          send_offset_hours?: number | null
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_owner_id?: string
          created_at?: string
          created_by?: string | null
          hours_before?: number | null
          id?: string
          include_confirmation_buttons?: boolean
          is_active?: boolean
          message?: string
          name?: string
          professional_id?: string | null
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          send_offset_hours?: number | null
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_templates_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_volume_pricing_tiers: {
        Row: {
          active: boolean
          created_at: string
          id: string
          max_quantity: number | null
          min_quantity: number
          unit_price_usd: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          max_quantity?: number | null
          min_quantity: number
          unit_price_usd: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          max_quantity?: number | null
          min_quantity?: number
          unit_price_usd?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      professional_whatsapp_status: {
        Row: {
          account_owner_id: string | null
          instance_id: string | null
          is_active: boolean | null
          last_checked_at: string | null
          last_connected_at: string | null
          professional_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_owner_id?: string | null
          instance_id?: string | null
          is_active?: boolean | null
          last_checked_at?: string | null
          last_connected_at?: string | null
          professional_id?: string | null
          updated_at?: string | null
        }
        Update: {
          account_owner_id?: string | null
          instance_id?: string | null
          is_active?: boolean | null
          last_checked_at?: string | null
          last_connected_at?: string | null
          professional_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "professional_whatsapp_credentials_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: true
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _assert_professional_admin: {
        Args: { _professional_id: string }
        Returns: string
      }
      _can_manage_product_purchase: {
        Args: {
          _product: Omit<
            Database["public"]["Tables"]["products"]["Row"],
            Database["public"]["Tables"]["products"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      activate_product_usage: {
        Args: {
          _expected_version: number
          _start_date: string
          _usage_id: string
        }
        Returns: Json
      }
      adjust_product_stock: {
        Args: { p_delta: number; p_product_id: string }
        Returns: number
      }
      adjust_product_stock_audited: {
        Args: {
          _expected_stock: number
          _new_stock: number
          _product_id: string
          _reason: string
        }
        Returns: Json
      }
      amend_application_record: {
        Args: { _id: string; _reason: string }
        Returns: Json
      }
      appointment_conflict_reason: {
        Args: {
          p_end: string
          p_equipment_id: string
          p_id: string
          p_professional_id: string
          p_room_id: string
          p_start: string
          p_status: string
        }
        Returns: string
      }
      appointment_conflict_reasons: { Args: { p_slots: Json }; Returns: Json }
      appointment_has_conflict: {
        Args: {
          p_end: string
          p_id: string
          p_professional_id: string
          p_start: string
          p_status: string
        }
        Returns: string
      }
      assert_not_super_admin_reading_tenant: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      attach_document_trigger: { Args: { table_name: string }; Returns: string }
      attach_document_trigger_2: {
        Args: { schema_name: string; table_name: string }
        Returns: string
      }
      audit_package_reschedule: {
        Args: { p_appointment_id: string; p_new_start?: string }
        Returns: Json
      }
      audit_package_session_integrity: {
        Args: Record<PropertyKey, never>
        Returns: {
          client_id: string
          duplicate_sequences: number
          existing_sessions: number
          issue: string
          package_id: string
          package_name: string
          total_sessions: number
        }[]
      }
      audit_payment_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      audit_sale_flow_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      authenticate_document_fill_link: {
        Args: { p_cpf: string; p_token: string }
        Returns: Json
      }
      autoheal_package_schedule: {
        Args: { p_package_id: string }
        Returns: Json
      }
      backfill_reset_unbacked_paid_appointments: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      bulk_delete_items: {
        Args: { _entity: string; _ids: string[] }
        Returns: Json
      }
      can_access_appointment: {
        Args: { _appointment_id: string }
        Returns: boolean
      }
      can_access_client_photo: { Args: { _photo_id: string }; Returns: boolean }
      can_access_client_record: {
        Args: { _client_id: string }
        Returns: boolean
      }
      can_access_client_storage_object: {
        Args: { _bucket_id: string; _object_name: string }
        Returns: boolean
      }
      can_access_package_appointment: {
        Args: { _package_appointment_id: string }
        Returns: boolean
      }
      can_access_service_package: {
        Args: { _package_id: string }
        Returns: boolean
      }
      can_manage_card_brand: { Args: { _brand_id: string }; Returns: boolean }
      can_manage_package_appointment: {
        Args: { _package_appointment_id: string }
        Returns: boolean
      }
      can_read_application_technical: {
        Args: { _rec_id: string }
        Returns: boolean
      }
      can_see_all_appointments: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_see_appointment_row: {
        Args: { _professional_id: string }
        Returns: boolean
      }
      can_see_card_brand: { Args: { _brand_id: string }; Returns: boolean }
      can_see_financial_account: {
        Args: { _account_id: string }
        Returns: boolean
      }
      can_see_financial_entry: {
        Args: { _appointment_id: string; _created_by: string; _sale_id: string }
        Returns: boolean
      }
      can_see_own_financial_record: {
        Args: { _created_by: string }
        Returns: boolean
      }
      can_see_professional_register: {
        Args: { _professional_id: string }
        Returns: boolean
      }
      can_see_record: {
        Args: {
          _module: string
          _owner: string
          _visibility: Database["public"]["Enums"]["data_visibility"]
        }
        Returns: boolean
      }
      can_upload_client_storage_object: {
        Args: { _bucket_id: string; _object_name: string }
        Returns: boolean
      }
      can_use_financial_account: {
        Args: { _account_id: string }
        Returns: boolean
      }
      can_use_financial_module: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_write_application: { Args: { _rec_id: string }; Returns: boolean }
      can_write_record: {
        Args: { _action: string; _module: string; _owner: string }
        Returns: boolean
      }
      cancel_application_record: { Args: { _id: string }; Returns: Json }
      cancel_manual_product_consumption: {
        Args: { _id: string; _reason: string }
        Returns: Json
      }
      cascade_package_intervals_after_anchor: {
        Args: {
          _anchor_start: string
          _from_start?: string
          _package_id: string
        }
        Returns: number
      }
      change_product_usage_record: {
        Args: {
          _action?: string
          _end_date: string
          _expected_version: number
          _reason: string
          _start_date: string
          _usage_id: string
        }
        Returns: Json
      }
      check_trial_eligibility:
        | {
            Args: { p_cnpj?: string; p_email: string; p_phone?: string }
            Returns: Json
          }
        | {
            Args: {
              p_cnpj?: string
              p_cpf?: string
              p_email: string
              p_phone?: string
            }
            Returns: Json
          }
      claim_ultramsg_pool_instance: {
        Args: { p_professional_id: string }
        Returns: {
          activated_at: string
          api_url: string
          id: string
          instance_id: string
          token: string
        }[]
      }
      close_cash_register: {
        Args: { p_cash_register_id: string; p_closed_by: string }
        Returns: undefined
      }
      complete_application_record: { Args: { _id: string }; Returns: Json }
      confirm_appointment_by_token: {
        Args: { p_action: string; p_token: string }
        Returns: Json
      }
      confirm_verification_code: {
        Args: {
          p_code: string
          p_email: string
          p_grant_expires_at: string
          p_request_id: string
          p_token_hash: string
          p_type: string
        }
        Returns: Json
      }
      confirmar_codigo_whatsapp: {
        Args: { p_codigo: string; p_id: string }
        Returns: boolean
      }
      consume_signup_verification_grant: {
        Args: { p_email: string; p_token_hash: string }
        Returns: Json
      }
      consume_verification_code: {
        Args: { p_code: string; p_email: string; p_type: string }
        Returns: boolean
      }
      convert_product_quantity: {
        Args: { _from: string; _to: string; _value: number }
        Returns: number
      }
      corrigir_agendamentos_duplicados: {
        Args: Record<PropertyKey, never>
        Returns: {
          appointment_id: string
          new_start: string
          old_start: string
        }[]
      }
      count_account_seats: { Args: { _owner: string }; Returns: number }
      create_cash_transaction_atomic: {
        Args: { _request_id: string; _transaction: Json }
        Returns: Json
      }
      create_client_document: {
        Args: {
          _client_id: string
          _content?: string
          _description?: string
          _file_path?: string
          _file_url?: string
          _filled_variables?: Json
          _signed_at?: string
          _signed_by?: string
          _template_id?: string
          _title: string
          _type: Database["public"]["Enums"]["document_type"]
        }
        Returns: {
          account_owner_id: string
          client_id: string
          content: string | null
          created_at: string
          description: string | null
          embedding: string | null
          file_path: string | null
          file_url: string | null
          filled_variables: Json | null
          id: string
          owner_professional_id: string | null
          signed_at: string | null
          signed_by: string | null
          template_id: string | null
          title: string
          type: Database["public"]["Enums"]["document_type"]
          updated_at: string
          visibility: Database["public"]["Enums"]["data_visibility"] | null
        }
        SetofOptions: {
          from: "*"
          to: "client_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_composite_kit_appointments: {
        Args: { p_client_id: string; p_group_id?: string; p_items: Json }
        Returns: Json
      }
      create_multi_item_sale_atomic: {
        Args: { _input: Json; _request_id: string }
        Returns: Json
      }
      create_product_usage_plan: {
        Args: {
          _product_id: string
          _purchase_id?: string
          _quantity: number
          _unit: string
        }
        Returns: Json
      }
      create_single_sale_atomic: {
        Args: { _request_id: string; _sale: Json }
        Returns: Json
      }
      create_treatment_photo: {
        Args: {
          _appointment_id?: string
          _client_id: string
          _file_path?: string
          _file_url?: string
          _notes?: string
          _stage?: Database["public"]["Enums"]["treatment_stage"]
          _taken_at?: string
        }
        Returns: {
          account_owner_id: string
          appointment_id: string | null
          client_id: string
          created_at: string
          file_path: string
          file_url: string | null
          id: string
          notes: string | null
          stage: Database["public"]["Enums"]["treatment_stage"]
          taken_at: string
        }
        SetofOptions: {
          from: "*"
          to: "treatment_photos"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_account_owner_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      delete_appointment_cascade: {
        Args: { _appointment_id: string }
        Returns: Json
      }
      delete_boleto_installment_full: { Args: { _id: string }; Returns: Json }
      delete_cash_register_full: {
        Args: { _register_id: string }
        Returns: Json
      }
      delete_client_registration_only: {
        Args: { _client_id: string }
        Returns: undefined
      }
      delete_completed_or_cancelled_client_package: {
        Args: { _package_id: string }
        Returns: Json
      }
      delete_financial_entry_full: {
        Args: { _entry_id: string }
        Returns: Json
      }
      delete_kit_appointments: {
        Args: { p_appointment_id: string; p_reason?: string; p_scope: string }
        Returns: Json
      }
      delete_manual_product_consumption: {
        Args: { _id: string }
        Returns: Json
      }
      delete_product_purchase: { Args: { p_id: string }; Returns: Json }
      delete_product_safe: { Args: { p_id: string }; Returns: Json }
      delete_service_full: { Args: { _service_id: string }; Returns: Json }
      embedding_input: {
        Args: {
          doc: Omit<
            Database["public"]["Tables"]["documents"]["Row"],
            Database["public"]["Tables"]["documents"]["ComputedFields"]
          >
        }
        Returns: string
      }
      embedding_input_client: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["clients"]["Row"],
            Database["public"]["Tables"]["clients"]["ComputedFields"]
          >
        }
        Returns: string
      }
      embedding_input_client_document: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["client_documents"]["Row"],
            Database["public"]["Tables"]["client_documents"]["ComputedFields"]
          >
        }
        Returns: string
      }
      embedding_input_consultation_note: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["client_consultation_notes"]["Row"],
            Database["public"]["Tables"]["client_consultation_notes"]["ComputedFields"]
          >
        }
        Returns: string
      }
      embedding_input_package_template: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["package_templates"]["Row"],
            Database["public"]["Tables"]["package_templates"]["ComputedFields"]
          >
        }
        Returns: string
      }
      embedding_input_product: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["products"]["Row"],
            Database["public"]["Tables"]["products"]["ComputedFields"]
          >
        }
        Returns: string
      }
      embedding_input_service: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["services"]["Row"],
            Database["public"]["Tables"]["services"]["ComputedFields"]
          >
        }
        Returns: string
      }
      enforce_temp_password_column_privileges: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ensure_admin_professional: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      ensure_financial_accounts: {
        Args: { _owner: string }
        Returns: undefined
      }
      ensure_primary_admin_setup: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      expire_old_temp_passwords: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      find_package_session_for_appointment: {
        Args: { p_appointment_id: string }
        Returns: string
      }
      finish_product_usage_cycle: {
        Args: {
          _appointment_dates: string[]
          _appointment_ids: string[]
          _end_date: string
          _product_id: string
          _purchase_id: string
          _service_ids?: string[]
          _unit: string
        }
        Returns: Json
      }
      finish_product_usage_record: {
        Args: {
          _end_date: string
          _expected_version: number
          _usage_id: string
        }
        Returns: Json
      }
      force_delete_client: { Args: { _client_id: string }; Returns: Json }
      force_delete_professional: {
        Args: { _mode?: string; _professional_id: string }
        Returns: Json
      }
      get_account_owner: { Args: { _user_id: string }; Returns: string }
      get_account_owner_for_user: {
        Args: { _user_id: string }
        Returns: string
      }
      get_agenda_package_integrity_report: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_client_outstanding_balance: {
        Args: { _client_id: string }
        Returns: number
      }
      get_client_registration_link_by_token: {
        Args: { p_token: string }
        Returns: Json
      }
      get_document_fill_link_by_token: {
        Args: { p_token: string }
        Returns: Json
      }
      get_document_fill_link_token: {
        Args: { _link_id: string }
        Returns: string
      }
      get_effective_business_settings: {
        Args: { _user_id?: string }
        Returns: Json
      }
      get_financial_entry_root: { Args: { _entry_id: string }; Returns: string }
      get_my_subscription: {
        Args: Record<PropertyKey, never>
        Returns: {
          asaas_customer_id: string | null
          asaas_payment_id: string | null
          asaas_subscription_id: string | null
          billing_cycle: string
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          discount_percentage: number
          final_price: number | null
          grace_ends_at: string | null
          id: string
          is_grandfathered: boolean
          monthly_price: number | null
          next_billing_at: string | null
          owner_user_id: string
          payment_provider: string
          plan_tier: number | null
          purge_postponed_until: string | null
          purge_warnings_sent: NonNullable<Json>
          reactivated_at: string | null
          seat_limit: number
          status: string
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          suspended_at: string | null
          trial_ends_at: string | null
          trial_start_at: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "account_subscriptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_product_ledger: { Args: { p_product_id: string }; Returns: Json }
      get_professional_id_by_user_or_email: {
        Args: { _user_id: string }
        Returns: string
      }
      get_professional_id_for_user: {
        Args: { _user_id: string }
        Returns: string
      }
      get_professional_sensitive_data: {
        Args: { _professional_id: string }
        Returns: Json
      }
      get_professional_temp_password: {
        Args: { _user_id: string }
        Returns: string
      }
      get_professional_whatsapp_token: {
        Args: { _professional_id: string }
        Returns: {
          api_url: string
          instance_id: string
          is_active: boolean
          provider: string
          token: string
        }[]
      }
      get_seat_usage: {
        Args: { _owner?: string }
        Returns: {
          available: number
          is_grandfathered: boolean
          seat_limit: number
          used: number
        }[]
      }
      get_seat_usage_report: {
        Args: Record<PropertyKey, never>
        Returns: {
          owner_user_id: string
          seat_limit: number
          used: number
        }[]
      }
      get_sensitive_business_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          clinic_cnpj: string
          twilio_from_number: string
        }[]
      }
      get_sequential_package_integrity_report: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_shared_resource_bookings: {
        Args: { _from: string; _to: string }
        Returns: {
          amount: number
          client_name: string
          end_time: string
          id: string
          notes: string
          professional_color: string
          professional_id: string
          professional_name: string
          resource_id: string
          resource_name: string
          resource_type: string
          service_name: string
          start_time: string
          status: string
        }[]
      }
      get_shared_room_bookings: {
        Args: { _from: string; _to: string }
        Returns: {
          amount: number
          client_name: string
          end_time: string
          id: string
          notes: string
          professional_name: string
          room_id: string
          room_name: string
          service_name: string
          start_time: string
          status: string
        }[]
      }
      get_ultramsg_pool_assigned: {
        Args: Record<PropertyKey, never>
        Returns: {
          api_url: string
          assigned_professional_id: string
          id: string
          instance_id: string
          token: string
        }[]
      }
      get_ultramsg_pool_row: {
        Args: { _id: string }
        Returns: {
          api_url: string
          id: string
          instance_id: string
          token: string
        }[]
      }
      get_user_account_owner_id: { Args: { _user_id: string }; Returns: string }
      get_whatsapp_instance_cost_brl: {
        Args: { qty: number }
        Returns: {
          qty_out: number
          rate: number
          total_brl: number
          unit_brl: number
          unit_usd: number
        }[]
      }
      get_whatsapp_unit_price: { Args: { qty: number }; Returns: number }
      hard_purge_service_package: {
        Args: { _package_id: string }
        Returns: Json
      }
      has_own_financial_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_permission: {
        Args: {
          _action: string
          _module: Database["public"]["Enums"]["app_module"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hash_identifier: { Args: { _value: string }; Returns: string }
      heal_client_package_appointments: {
        Args: { _client_id: string }
        Returns: Json
      }
      heal_legacy_data: { Args: Record<PropertyKey, never>; Returns: Json }
      heal_orphan_service_packages: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      heal_package_sales_payment: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      heal_package_service_links: {
        Args: { _package_id: string }
        Returns: Json
      }
      heal_packages_without_sale: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      heal_phantom_package_sessions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      heal_uncommitted_sales: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      is_account_active: { Args: { _user_id: string }; Returns: boolean }
      is_account_admin: { Args: { _user_id?: string }; Returns: boolean }
      is_boleto_installment_sale: {
        Args: { _sale_id: string }
        Returns: boolean
      }
      is_identifier_blocked: {
        Args: {
          p_cnpj?: string
          p_cpf?: string
          p_email?: string
          p_phone?: string
        }
        Returns: Json
      }
      is_receptionist_only: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id?: string }; Returns: boolean }
      is_tenant_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      issue_verification_code: {
        Args: {
          p_code: string
          p_email: string
          p_expires_at: string
          p_type: string
        }
        Returns: Json
      }
      link_current_user_professional: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      link_package_session_to_appointment: {
        Args: {
          _appointment_id: string
          _package_appointment_id?: string
          _package_id: string
        }
        Returns: Json
      }
      list_account_seat_usage_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          available: number
          current_period_end: string
          email: string
          is_grandfathered: boolean
          owner_user_id: string
          seat_limit: number
          status: string
          trial_ends_at: string
          used: number
        }[]
      }
      list_all_accounts_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          current_period_end: string
          email: string
          is_grandfathered: boolean
          owner_user_id: string
          plan_tier: number
          seat_limit: number
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          trial_ends_at: string
        }[]
      }
      list_kit_appointments: {
        Args: { p_appointment_id: string }
        Returns: {
          amount_paid: number
          end_time: string
          id: string
          payment_status: string
          sequence_order: number
          service_id: string
          service_name: string
          start_time: string
          status: string
        }[]
      }
      list_unpaid_purge_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          blocked_at: string
          email: string
          owner_user_id: string
          purge_at: string
          status: string
        }[]
      }
      log_access: {
        Args: {
          p_action: string
          p_fields_changed?: string[]
          p_fields_viewed?: string[]
          p_metadata?: Json
          p_module: string
          p_target_id?: string
          p_target_type?: string
        }
        Returns: string
      }
      log_document_event: {
        Args: { p_event: string; p_payload?: Json; p_token: string }
        Returns: undefined
      }
      mark_password_changed: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      must_change_password_for_current_user: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      my_employment_type: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["professional_employment_type"]
      }
      my_professional_id: { Args: Record<PropertyKey, never>; Returns: string }
      perm: { Args: { _action: string; _module: string }; Returns: boolean }
      perm_scope: { Args: { _module: string }; Returns: string }
      postpone_unpaid_purge: { Args: { _owner: string }; Returns: string }
      preview_package_appointment_cascade: {
        Args: { _appointment_id: string; _new_start: string }
        Returns: Json
      }
      process_package_session_operation: {
        Args: {
          p_action: string
          p_code_version?: string
          p_end_time?: string
          p_idempotency_key: string
          p_origin?: string
          p_package_id: string
          p_reason: string
          p_request_id: string
          p_session_number: number
          p_start_time?: string
        }
        Returns: Json
      }
      process_payment_low: {
        Args: {
          p_amount: number
          p_change_amount?: number
          p_client_id: string
          p_note?: string
          p_payment_method: string
          p_payment_type: string
          p_processed_by: string
          p_single_sale_id: string
        }
        Returns: undefined
      }
      product_scope_is_clinic: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      product_usage_result: { Args: { _id: string }; Returns: Json }
      professional_deletion_impact: {
        Args: { _professional_id: string }
        Returns: Json
      }
      professional_permission: { Args: { _key: string }; Returns: boolean }
      professional_share_flag: {
        Args: { _module: string; _owner: string }
        Returns: boolean
      }
      purge_audit_for_deleted: {
        Args: { _ids: string[]; _table: string }
        Returns: undefined
      }
      purge_inactive_client_package_artifacts: {
        Args: { _account_owner_id?: string; _client_id?: string }
        Returns: Json
      }
      purge_my_account_test_data: {
        Args: { _before_date?: string }
        Returns: Json
      }
      purge_orphan_cancelled_appointments: {
        Args: { _account_owner_id?: string; _client_id?: string }
        Returns: Json
      }
      purge_orphan_rows: { Args: Record<PropertyKey, never>; Returns: Json }
      purge_single_sale_cascade: { Args: { _sale_id: string }; Returns: Json }
      realtime_topic_suffix_uuid: { Args: { _topic: string }; Returns: string }
      rebuild_package_appointments: {
        Args: { _package_id: string }
        Returns: number
      }
      recalculate_package_minimum_intervals: {
        Args: { _package_appointment_id: string }
        Returns: number
      }
      recalculate_product_cycles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reconcile_account_seats: { Args: { _owner?: string }; Returns: number }
      reconcile_product_purchase_totals: {
        Args: { p_product_id: string }
        Returns: Json
      }
      record_completed_product_usage: {
        Args: {
          _end_date: string
          _product_id: string
          _quantity: number
          _start_date: string
          _unit: string
        }
        Returns: Json
      }
      record_data_migration: {
        Args: { p_details?: Json; p_key: string }
        Returns: boolean
      }
      record_manual_product_consumption: {
        Args: { _input: Json; _request_id: string }
        Returns: Json
      }
      record_migration: {
        Args: {
          p_applied_by?: string
          p_name: string
          p_status: string
          p_version: string
        }
        Returns: undefined
      }
      recount_service_package_sessions: {
        Args: { _package_id: string }
        Returns: undefined
      }
      register_product_purchase: {
        Args: {
          p_expiry_date?: string
          p_lot_number?: string
          p_manufacturer?: string
          p_notes?: string
          p_payment_method?: string
          p_payment_method_id?: string
          p_product_id: string
          p_purchase_date?: string
          p_quantity: number
          p_skip_cash_transaction?: boolean
          p_supplier?: string
          p_supplier_id?: string
          p_total_price?: number
          p_unit_price?: number
        }
        Returns: Json
      }
      repair_agenda_package_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      repair_all_sequential_packages: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      repair_client_package_schedule_and_history: {
        Args: { _client_id?: string }
        Returns: Json
      }
      repair_package_cancelled_history: {
        Args: { _client_id?: string }
        Returns: Json
      }
      repair_payment_integrity: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      repair_sequential_package_steps: {
        Args: { _package_id: string }
        Returns: Json
      }
      reschedule_appointment: {
        Args: {
          p_appointment_id: string
          p_expected_version?: number
          p_field_updates?: Json
          p_new_end?: string
          p_new_start?: string
        }
        Returns: {
          account_owner_id: string
          amount_paid: number | null
          booking_origin: string | null
          client_id: string
          commission_type_snapshot: string | null
          commission_value_snapshot: number | null
          composite_group_id: string | null
          composite_sequence_order: number | null
          confirmation_responded_at: string | null
          confirmation_token: string | null
          created_at: string
          created_by: string | null
          discount_amount: number
          end_time: string
          equipment_id: string | null
          financial_model:
            | Database["public"]["Enums"]["appointment_financial_model"]
            | null
          id: string
          notes: string | null
          package_appointment_id: string | null
          package_name_snapshot: string | null
          payment_date: string | null
          payment_methods: string[] | null
          payment_status: string | null
          price_snapshot: number | null
          professional_id: string | null
          recurring_group_id: string | null
          room_id: string | null
          service_id: string | null
          service_name_snapshot: string | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"]
          updated_at: string
          updated_by: string | null
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "appointments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reschedule_kit_appointments: {
        Args: {
          p_appointment_id: string
          p_new_end?: string
          p_new_start: string
          p_scope: string
        }
        Returns: Json
      }
      reschedule_package_appointment_safely: {
        Args: {
          p_appointment_id: string
          p_expected_version?: number
          p_field_updates?: Json
          p_new_end?: string
          p_new_start?: string
        }
        Returns: {
          account_owner_id: string
          amount_paid: number | null
          booking_origin: string | null
          client_id: string
          commission_type_snapshot: string | null
          commission_value_snapshot: number | null
          composite_group_id: string | null
          composite_sequence_order: number | null
          confirmation_responded_at: string | null
          confirmation_token: string | null
          created_at: string
          created_by: string | null
          discount_amount: number
          end_time: string
          equipment_id: string | null
          financial_model:
            | Database["public"]["Enums"]["appointment_financial_model"]
            | null
          id: string
          notes: string | null
          package_appointment_id: string | null
          package_name_snapshot: string | null
          payment_date: string | null
          payment_methods: string[] | null
          payment_status: string | null
          price_snapshot: number | null
          professional_id: string | null
          recurring_group_id: string | null
          room_id: string | null
          service_id: string | null
          service_name_snapshot: string | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"]
          updated_at: string
          updated_by: string | null
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "appointments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      resolve_boleto_payment_method: {
        Args: { _owner: string }
        Returns: string
      }
      resolve_financial_destination: {
        Args: { p_owner?: string; p_professional_id?: string }
        Returns: {
          cash_register_id: string
          employment_type: string
          financial_account_id: string
          professional_id: string
        }[]
      }
      resolve_service_id_for_package: {
        Args: { _package_id: string; _sequence_order?: number }
        Returns: string
      }
      reverse_payable_payment: { Args: { _entry_id: string }; Returns: Json }
      save_application_record_atomic: {
        Args: {
          _expected_updated_at?: string
          _finalize?: boolean
          _id: string
          _items: Json
          _record: Json
          _values: Json
        }
        Returns: Json
      }
      schedule_package_sessions_batch: {
        Args: {
          p_batch_key?: string
          p_client_id: string
          p_items: Json
          p_package_id: string
        }
        Returns: Json
      }
      search_hora_pro_ai: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          client_id: string
          registro_id: string
          resumo: string
          similaridade: number
          tabela: string
          titulo: string
        }[]
      }
      security_check_temp_password_protected: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      seed_default_document_templates: {
        Args: { p_account_owner_id: string }
        Returns: undefined
      }
      seed_default_payment_methods: {
        Args: { _owner_id: string }
        Returns: undefined
      }
      set_appointment_status_with_package_mode: {
        Args: {
          p_appointment_id: string
          p_expected_version?: number
          p_mode: string
          p_status: string
        }
        Returns: {
          account_owner_id: string
          amount_paid: number | null
          booking_origin: string | null
          client_id: string
          commission_type_snapshot: string | null
          commission_value_snapshot: number | null
          composite_group_id: string | null
          composite_sequence_order: number | null
          confirmation_responded_at: string | null
          confirmation_token: string | null
          created_at: string
          created_by: string | null
          discount_amount: number
          end_time: string
          equipment_id: string | null
          financial_model:
            | Database["public"]["Enums"]["appointment_financial_model"]
            | null
          id: string
          notes: string | null
          package_appointment_id: string | null
          package_name_snapshot: string | null
          payment_date: string | null
          payment_methods: string[] | null
          payment_status: string | null
          price_snapshot: number | null
          professional_id: string | null
          recurring_group_id: string | null
          room_id: string | null
          service_id: string | null
          service_name_snapshot: string | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"]
          updated_at: string
          updated_by: string | null
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "appointments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_ultramsg_pool_token: {
        Args: { _id: string; _token: string }
        Returns: undefined
      }
      short_code: { Args: { _prefix: string; _seed: string }; Returns: string }
      start_product_usage_cycle: {
        Args: {
          _product_id: string
          _purchase_id?: string
          _quantity: number
          _start_date: string
          _unit: string
        }
        Returns: Json
      }
      submit_document_fill_by_token:
        | {
            Args: {
              p_filled_content: string
              p_filled_variables?: Json
              p_token: string
            }
            Returns: string
          }
        | {
            Args: {
              p_cpf?: string
              p_filled_content: string
              p_filled_variables?: Json
              p_token: string
            }
            Returns: string
          }
      submit_document_fill_validated: {
        Args: {
          p_cpf?: string
          p_fields: Json
          p_filled_content: string
          p_filled_variables: Json
          p_template_version?: number
          p_token: string
        }
        Returns: Json
      }
      super_admin_approve_whatsapp_release: {
        Args: { p_request_id: string }
        Returns: Json
      }
      super_admin_list_pending_whatsapp_releases: {
        Args: Record<PropertyKey, never>
        Returns: {
          approved_at: string
          created_at: string
          email_hint: string
          free_pool_instances: number
          has_pool_instance: boolean
          is_approved: boolean
          request_id: string
        }[]
      }
      super_admin_purge_owner_data: {
        Args: { _owner_user_id: string }
        Returns: Json
      }
      super_admin_revoke_whatsapp_release: {
        Args: { p_request_id: string }
        Returns: Json
      }
      suspend_overdue_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sync_appointments_with_paid_sale: {
        Args: { _sale_id: string }
        Returns: number
      }
      sync_package_sale_from_appointments: {
        Args: { _package_id: string }
        Returns: number
      }
      sync_product_purchase_finance: {
        Args: { _purchase_id: string }
        Returns: undefined
      }
      sync_recurring_session_notes: {
        Args: { p_recurring_group_id: string }
        Returns: number
      }
      update_product_purchase: {
        Args: {
          p_finished_at: string
          p_id: string
          p_payment_method: string
          p_payment_method_id: string
          p_purchase_date: string
          p_quantity: number
          p_skip_cash_transaction?: boolean
          p_started_using_at: string
          p_supplier: string
          p_total_price: number
          p_unit_price: number
        }
        Returns: Json
      }
      verify_package_schedule_batch: {
        Args: { p_expected: Json; p_package_id: string }
        Returns: Json
      }
    }
    Enums: {
      app_module:
        | "agenda"
        | "clientes"
        | "financeiro"
        | "caixa"
        | "produtos"
        | "servicos"
        | "cadastros"
        | "relatorios"
        | "documentos"
        | "lembretes"
        | "configuracoes"
        | "auditoria"
        | "assinatura"
        | "unidades"
        | "salas_compartilhadas"
      app_role: "admin" | "receptionist" | "professional" | "super_admin"
      appointment_financial_model: "independente" | "comissionado" | "clinica"
      appointment_status:
        | "scheduled"
        | "confirmed"
        | "completed"
        | "cancelled"
        | "missed"
        | "rescheduled"
      commission_payment_rule:
        | "no_atendimento"
        | "no_pagamento"
        | "proporcional_parcelas"
      commission_status: "pendente" | "disponivel" | "pago"
      data_visibility: "private" | "shared" | "clinic"
      document_type:
        | "anamnese"
        | "contract"
        | "quote"
        | "photo"
        | "other"
        | "consent"
      financial_movement_status: "pendente" | "confirmado" | "cancelado"
      financial_movement_type:
        | "entrada"
        | "saida"
        | "transferencia"
        | "estorno"
        | "ajuste"
      professional_employment_type:
        | "independente"
        | "comissionado"
        | "funcionario"
        | "administrador"
      quote_status: "draft" | "sent" | "accepted" | "rejected" | "expired"
      treatment_stage: "before" | "during" | "after"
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
      app_module: [
        "agenda",
        "clientes",
        "financeiro",
        "caixa",
        "produtos",
        "servicos",
        "cadastros",
        "relatorios",
        "documentos",
        "lembretes",
        "configuracoes",
        "auditoria",
        "assinatura",
        "unidades",
        "salas_compartilhadas",
      ],
      app_role: ["admin", "receptionist", "professional", "super_admin"],
      appointment_financial_model: ["independente", "comissionado", "clinica"],
      appointment_status: [
        "scheduled",
        "confirmed",
        "completed",
        "cancelled",
        "missed",
        "rescheduled",
      ],
      commission_payment_rule: [
        "no_atendimento",
        "no_pagamento",
        "proporcional_parcelas",
      ],
      commission_status: ["pendente", "disponivel", "pago"],
      data_visibility: ["private", "shared", "clinic"],
      document_type: [
        "anamnese",
        "contract",
        "quote",
        "photo",
        "other",
        "consent",
      ],
      financial_movement_status: ["pendente", "confirmado", "cancelado"],
      financial_movement_type: [
        "entrada",
        "saida",
        "transferencia",
        "estorno",
        "ajuste",
      ],
      professional_employment_type: [
        "independente",
        "comissionado",
        "funcionario",
        "administrador",
      ],
      quote_status: ["draft", "sent", "accepted", "rejected", "expired"],
      treatment_stage: ["before", "during", "after"],
    },
  },
} as const
