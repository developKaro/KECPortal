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
      accounts: {
        Row: {
          account_code: string
          account_name: string
          account_type: string
          created_at: string | null
          id: string
          is_active: boolean | null
          parent_account_id: string | null
          updated_at: string | null
        }
        Insert: {
          account_code: string
          account_name: string
          account_type: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          parent_account_id?: string | null
          updated_at?: string | null
        }
        Update: {
          account_code?: string
          account_name?: string
          account_type?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          parent_account_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_parent_account_id_fkey"
            columns: ["parent_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_logs: {
        Row: {
          action: string
          created_at: string | null
          description: string | null
          id: string
          ip_address: string | null
          module_name: string | null
          reference_id: string | null
          reference_table: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          description?: string | null
          id?: string
          ip_address?: string | null
          module_name?: string | null
          reference_id?: string | null
          reference_table?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          description?: string | null
          id?: string
          ip_address?: string | null
          module_name?: string | null
          reference_id?: string | null
          reference_table?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_recommendations: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          id: string
          recommendation: Json | null
          recommendation_type: string
          reference_id: string | null
          reference_table: string | null
          status: string
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          recommendation?: Json | null
          recommendation_type?: string
          reference_id?: string | null
          reference_table?: string | null
          status?: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          recommendation?: Json | null
          recommendation_type?: string
          reference_id?: string | null
          reference_table?: string | null
          status?: string
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          api_key_hash: string
          created_at: string | null
          created_by: string | null
          expires_at: string | null
          id: string
          key_name: string
          last_used_at: string | null
          scopes: Json | null
          status: string
        }
        Insert: {
          api_key_hash: string
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          key_name: string
          last_used_at?: string | null
          scopes?: Json | null
          status?: string
        }
        Update: {
          api_key_hash?: string
          created_at?: string | null
          created_by?: string | null
          expires_at?: string | null
          id?: string
          key_name?: string
          last_used_at?: string | null
          scopes?: Json | null
          status?: string
        }
        Relationships: []
      }
      application_configuration: {
        Row: {
          config_group: string | null
          config_key: string
          config_value: string | null
          created_at: string | null
          description: string | null
          id: string
          is_editable: boolean | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          config_group?: string | null
          config_key: string
          config_value?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_editable?: boolean | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          config_group?: string | null
          config_key?: string
          config_value?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_editable?: boolean | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      audit_history: {
        Row: {
          action: string
          comments: string | null
          id: string
          new_value: Json | null
          old_value: Json | null
          performed_at: string | null
          performed_by: string | null
          record_id: string
          table_name: string
        }
        Insert: {
          action: string
          comments?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          performed_at?: string | null
          performed_by?: string | null
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          comments?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          performed_at?: string | null
          performed_by?: string | null
          record_id?: string
          table_name?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          ip_address: string | null
          log_level: string
          metadata: Json | null
          performed_by: string | null
        }
        Insert: {
          action: string
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          ip_address?: string | null
          log_level?: string
          metadata?: Json | null
          performed_by?: string | null
        }
        Update: {
          action?: string
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          ip_address?: string | null
          log_level?: string
          metadata?: Json | null
          performed_by?: string | null
        }
        Relationships: []
      }
      bonus_rules: {
        Row: {
          bonus_percentage: number
          created_at: string | null
          created_by: string | null
          description: string | null
          effective_from: string
          effective_to: string | null
          id: string
          is_active: boolean | null
          min_continuous_years: number
          rule_name: string
          updated_at: string | null
        }
        Insert: {
          bonus_percentage?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          is_active?: boolean | null
          min_continuous_years?: number
          rule_name: string
          updated_at?: string | null
        }
        Update: {
          bonus_percentage?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          effective_from?: string
          effective_to?: string | null
          id?: string
          is_active?: boolean | null
          min_continuous_years?: number
          rule_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      budget_items: {
        Row: {
          allocated_amount: number
          budget_id: string
          category_id: string
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          item_name: string
          remaining_amount: number | null
          remarks: string | null
          spent_amount: number
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          allocated_amount?: number
          budget_id: string
          category_id: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          item_name: string
          remaining_amount?: number | null
          remarks?: string | null
          spent_amount?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          allocated_amount?: number
          budget_id?: string
          category_id?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          item_name?: string
          remaining_amount?: number | null
          remarks?: string | null
          spent_amount?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_items_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          budget_code: string
          budget_name: string
          budget_type: string
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          notes: string | null
          status: string
          total_allocated: number | null
          total_budget: number | null
          total_spent: number | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          budget_code: string
          budget_name: string
          budget_type?: string
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          notes?: string | null
          status?: string
          total_allocated?: number | null
          total_budget?: number | null
          total_spent?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          budget_code?: string
          budget_name?: string
          budget_type?: string
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          notes?: string | null
          status?: string
          total_allocated?: number | null
          total_budget?: number | null
          total_spent?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budgets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          all_day: boolean | null
          assigned_to: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          end_time: string | null
          event_type: string
          id: string
          location: string | null
          related_id: string | null
          related_table: string | null
          start_time: string
          status: string
          title: string
          updated_at: string | null
        }
        Insert: {
          all_day?: boolean | null
          assigned_to?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_time?: string | null
          event_type?: string
          id?: string
          location?: string | null
          related_id?: string | null
          related_table?: string | null
          start_time: string
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          all_day?: boolean | null
          assigned_to?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_time?: string | null
          event_type?: string
          id?: string
          location?: string | null
          related_id?: string | null
          related_table?: string | null
          start_time?: string
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_notes: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          credit_note_number: string
          customer_id: string | null
          id: string
          invoice_id: string | null
          issue_date: string
          reason: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          credit_note_number: string
          customer_id?: string | null
          id?: string
          invoice_id?: string | null
          issue_date?: string
          reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          credit_note_number?: string
          customer_id?: string | null
          id?: string
          invoice_id?: string | null
          issue_date?: string
          reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_notes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_activity_history: {
        Row: {
          activity_at: string | null
          activity_type: string
          created_at: string | null
          customer_id: string
          description: string
          id: string
          metadata: Json | null
          performed_by: string | null
          reference_id: string | null
          reference_table: string | null
        }
        Insert: {
          activity_at?: string | null
          activity_type: string
          created_at?: string | null
          customer_id: string
          description: string
          id?: string
          metadata?: Json | null
          performed_by?: string | null
          reference_id?: string | null
          reference_table?: string | null
        }
        Update: {
          activity_at?: string | null
          activity_type?: string
          created_at?: string | null
          customer_id?: string
          description?: string
          id?: string
          metadata?: Json | null
          performed_by?: string | null
          reference_id?: string | null
          reference_table?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_activity_history_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_communications: {
        Row: {
          attachment_url: string | null
          communicated_by: string | null
          communication_date: string | null
          communication_type: string
          created_at: string | null
          customer_id: string
          id: string
          message: string
          status: string | null
          subject: string | null
          updated_at: string | null
        }
        Insert: {
          attachment_url?: string | null
          communicated_by?: string | null
          communication_date?: string | null
          communication_type: string
          created_at?: string | null
          customer_id: string
          id?: string
          message: string
          status?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Update: {
          attachment_url?: string | null
          communicated_by?: string | null
          communication_date?: string | null
          communication_type?: string
          created_at?: string | null
          customer_id?: string
          id?: string
          message?: string
          status?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_communications_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_contacts: {
        Row: {
          alternate_phone: string | null
          anniversary_date: string | null
          contact_name: string
          created_at: string | null
          created_by: string | null
          customer_id: string
          date_of_birth: string | null
          designation: string | null
          email: string | null
          id: string
          is_active: boolean | null
          is_billing_contact: boolean | null
          is_emergency_contact: boolean | null
          is_event_contact: boolean | null
          is_primary: boolean | null
          notes: string | null
          phone: string
          preferred_contact_method: string | null
          relationship: string | null
          updated_at: string | null
          updated_by: string | null
          whatsapp_number: string | null
        }
        Insert: {
          alternate_phone?: string | null
          anniversary_date?: string | null
          contact_name: string
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          date_of_birth?: string | null
          designation?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          is_billing_contact?: boolean | null
          is_emergency_contact?: boolean | null
          is_event_contact?: boolean | null
          is_primary?: boolean | null
          notes?: string | null
          phone: string
          preferred_contact_method?: string | null
          relationship?: string | null
          updated_at?: string | null
          updated_by?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          alternate_phone?: string | null
          anniversary_date?: string | null
          contact_name?: string
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          date_of_birth?: string | null
          designation?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          is_billing_contact?: boolean | null
          is_emergency_contact?: boolean | null
          is_event_contact?: boolean | null
          is_primary?: boolean | null
          notes?: string | null
          phone?: string
          preferred_contact_method?: string | null
          relationship?: string | null
          updated_at?: string | null
          updated_by?: string | null
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_contacts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_documents: {
        Row: {
          created_at: string | null
          customer_id: string
          description: string | null
          document_name: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string | null
          id: string
          is_verified: boolean | null
          mime_type: string | null
          updated_at: string | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          description?: string | null
          document_name: string
          document_type: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_verified?: boolean | null
          mime_type?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          description?: string | null
          document_name?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_verified?: boolean | null
          mime_type?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_documents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_followups: {
        Row: {
          assigned_to: string | null
          completed_date: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string
          description: string | null
          due_date: string
          followup_type: string
          id: string
          priority: string | null
          reminder_at: string | null
          status: string | null
          subject: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          assigned_to?: string | null
          completed_date?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          description?: string | null
          due_date: string
          followup_type?: string
          id?: string
          priority?: string | null
          reminder_at?: string | null
          status?: string | null
          subject: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          completed_date?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          description?: string | null
          due_date?: string
          followup_type?: string
          id?: string
          priority?: string | null
          reminder_at?: string | null
          status?: string | null
          subject?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_followups_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_notes: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_id: string
          follow_up_date: string | null
          id: string
          is_private: boolean | null
          note: string
          note_type: string
          title: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          follow_up_date?: string | null
          id?: string
          is_private?: boolean | null
          note: string
          note_type?: string
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          follow_up_date?: string | null
          id?: string
          is_private?: boolean | null
          note?: string
          note_type?: string
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_notes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_payment_allocations: {
        Row: {
          allocated_amount: number
          allocation_type: string
          created_at: string | null
          customer_payment_id: string
          event_id: string | null
          id: string
          quotation_item_id: string | null
          remarks: string | null
          updated_at: string | null
        }
        Insert: {
          allocated_amount: number
          allocation_type?: string
          created_at?: string | null
          customer_payment_id: string
          event_id?: string | null
          id?: string
          quotation_item_id?: string | null
          remarks?: string | null
          updated_at?: string | null
        }
        Update: {
          allocated_amount?: number
          allocation_type?: string
          created_at?: string | null
          customer_payment_id?: string
          event_id?: string | null
          id?: string
          quotation_item_id?: string | null
          remarks?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_payment_allocations_customer_payment_id_fkey"
            columns: ["customer_payment_id"]
            isOneToOne: false
            referencedRelation: "customer_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_payment_allocations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_payment_allocations_quotation_item_id_fkey"
            columns: ["quotation_item_id"]
            isOneToOne: false
            referencedRelation: "quotation_items"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_payments: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          customer_id: string
          event_id: string
          id: string
          payment_code: string
          payment_date: string
          payment_method: string | null
          payment_status: string
          payment_type: string
          quotation_id: string | null
          receipt_url: string | null
          received_by: string | null
          reference_number: string | null
          remarks: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          event_id: string
          id?: string
          payment_code: string
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          quotation_id?: string | null
          receipt_url?: string | null
          received_by?: string | null
          reference_number?: string | null
          remarks?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          event_id?: string
          id?: string
          payment_code?: string
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          quotation_id?: string | null
          receipt_url?: string | null
          received_by?: string | null
          reference_number?: string | null
          remarks?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_payments_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_referrals: {
        Row: {
          created_at: string | null
          customer_id: string
          id: string
          payment_status: string | null
          referral_date: string | null
          referral_reward: number | null
          referred_customer_id: string
          remarks: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          id?: string
          payment_status?: string | null
          referral_date?: string | null
          referral_reward?: number | null
          referred_customer_id: string
          remarks?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          id?: string
          payment_status?: string | null
          referral_date?: string | null
          referral_reward?: number | null
          referred_customer_id?: string
          remarks?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_referrals_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_referrals_referred_customer_id_fkey"
            columns: ["referred_customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_sources: {
        Row: {
          campaign_name: string | null
          contact_person: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          email: string | null
          id: string
          is_active: boolean | null
          phone: string | null
          referral_reward: number | null
          source_code: string
          source_name: string
          source_type: string
          total_business: number | null
          total_customers: number | null
          updated_at: string | null
          updated_by: string | null
          website: string | null
        }
        Insert: {
          campaign_name?: string | null
          contact_person?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          phone?: string | null
          referral_reward?: number | null
          source_code: string
          source_name: string
          source_type: string
          total_business?: number | null
          total_customers?: number | null
          updated_at?: string | null
          updated_by?: string | null
          website?: string | null
        }
        Update: {
          campaign_name?: string | null
          contact_person?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          phone?: string | null
          referral_reward?: number | null
          source_code?: string
          source_name?: string
          source_type?: string
          total_business?: number | null
          total_customers?: number | null
          updated_at?: string | null
          updated_by?: string | null
          website?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          alternate_phone: string | null
          anniversary_date: string | null
          city: string | null
          communication_language: string | null
          company_name: string | null
          country: string | null
          created_at: string | null
          created_by: string | null
          customer_code: string
          customer_status: string | null
          customer_type: string
          date_of_birth: string | null
          deleted_at: string | null
          display_name: string
          district: string | null
          email: string | null
          first_name: string
          gender: string | null
          id: string
          is_active: boolean | null
          last_name: string | null
          lead_stage: string | null
          loyalty_points: number | null
          notes: string | null
          occupation: string | null
          phone: string
          postal_code: string | null
          preferred_contact_method: string | null
          profile_photo_url: string | null
          referred_by_customer_id: string | null
          source_id: string | null
          state: string | null
          total_event_value: number | null
          total_events: number | null
          total_paid: number | null
          total_pending: number | null
          updated_at: string | null
          updated_by: string | null
          website: string | null
          whatsapp_number: string | null
        }
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          alternate_phone?: string | null
          anniversary_date?: string | null
          city?: string | null
          communication_language?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_code?: string
          customer_status?: string | null
          customer_type: string
          date_of_birth?: string | null
          deleted_at?: string | null
          display_name: string
          district?: string | null
          email?: string | null
          first_name: string
          gender?: string | null
          id?: string
          is_active?: boolean | null
          last_name?: string | null
          lead_stage?: string | null
          loyalty_points?: number | null
          notes?: string | null
          occupation?: string | null
          phone: string
          postal_code?: string | null
          preferred_contact_method?: string | null
          profile_photo_url?: string | null
          referred_by_customer_id?: string | null
          source_id?: string | null
          state?: string | null
          total_event_value?: number | null
          total_events?: number | null
          total_paid?: number | null
          total_pending?: number | null
          updated_at?: string | null
          updated_by?: string | null
          website?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          alternate_phone?: string | null
          anniversary_date?: string | null
          city?: string | null
          communication_language?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_code?: string
          customer_status?: string | null
          customer_type?: string
          date_of_birth?: string | null
          deleted_at?: string | null
          display_name?: string
          district?: string | null
          email?: string | null
          first_name?: string
          gender?: string | null
          id?: string
          is_active?: boolean | null
          last_name?: string | null
          lead_stage?: string | null
          loyalty_points?: number | null
          notes?: string | null
          occupation?: string | null
          phone?: string
          postal_code?: string | null
          preferred_contact_method?: string | null
          profile_photo_url?: string | null
          referred_by_customer_id?: string | null
          source_id?: string | null
          state?: string | null
          total_event_value?: number | null
          total_events?: number | null
          total_paid?: number | null
          total_pending?: number | null
          updated_at?: string | null
          updated_by?: string | null
          website?: string | null
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      dashboard_settings: {
        Row: {
          created_at: string | null
          custom_config: Json | null
          id: string
          is_visible: boolean | null
          position: number | null
          updated_at: string | null
          user_id: string
          widget_id: string
        }
        Insert: {
          created_at?: string | null
          custom_config?: Json | null
          id?: string
          is_visible?: boolean | null
          position?: number | null
          updated_at?: string | null
          user_id: string
          widget_id: string
        }
        Update: {
          created_at?: string | null
          custom_config?: Json | null
          id?: string
          is_visible?: boolean | null
          position?: number | null
          updated_at?: string | null
          user_id?: string
          widget_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dashboard_settings_widget_id_fkey"
            columns: ["widget_id"]
            isOneToOne: false
            referencedRelation: "dashboard_widgets"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_widgets: {
        Row: {
          config: Json | null
          created_at: string | null
          id: string
          is_active: boolean | null
          module_name: string | null
          updated_at: string | null
          widget_code: string
          widget_name: string
          widget_type: string
        }
        Insert: {
          config?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          module_name?: string | null
          updated_at?: string | null
          widget_code: string
          widget_name: string
          widget_type?: string
        }
        Update: {
          config?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          module_name?: string | null
          updated_at?: string | null
          widget_code?: string
          widget_name?: string
          widget_type?: string
        }
        Relationships: []
      }
      debit_notes: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          debit_note_number: string
          id: string
          invoice_id: string | null
          issue_date: string
          reason: string | null
          status: string
          updated_at: string | null
          vendor_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          debit_note_number: string
          id?: string
          invoice_id?: string | null
          issue_date?: string
          reason?: string | null
          status?: string
          updated_at?: string | null
          vendor_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          debit_note_number?: string
          id?: string
          invoice_id?: string | null
          issue_date?: string
          reason?: string | null
          status?: string
          updated_at?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "debit_notes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debit_notes_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          content: string | null
          created_at: string | null
          created_by: string | null
          document_type_id: string | null
          file_path: string | null
          id: string
          is_active: boolean | null
          template_code: string
          template_name: string
          updated_at: string | null
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          document_type_id?: string | null
          file_path?: string | null
          id?: string
          is_active?: boolean | null
          template_code: string
          template_name: string
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          document_type_id?: string | null
          file_path?: string | null
          id?: string
          is_active?: boolean | null
          template_code?: string
          template_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_templates_document_type_id_fkey"
            columns: ["document_type_id"]
            isOneToOne: false
            referencedRelation: "document_types"
            referencedColumns: ["id"]
          },
        ]
      }
      document_types: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          type_code: string
          type_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          type_code: string
          type_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          type_code?: string
          type_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      document_versions: {
        Row: {
          change_notes: string | null
          created_at: string | null
          created_by: string | null
          document_id: string
          file_name: string
          file_path: string
          file_url: string | null
          id: string
          version_no: number
        }
        Insert: {
          change_notes?: string | null
          created_at?: string | null
          created_by?: string | null
          document_id: string
          file_name: string
          file_path: string
          file_url?: string | null
          id?: string
          version_no?: number
        }
        Update: {
          change_notes?: string | null
          created_at?: string | null
          created_by?: string | null
          document_id?: string
          file_name?: string
          file_path?: string
          file_url?: string | null
          id?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string | null
          description: string | null
          document_name: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string | null
          id: string
          is_sensitive: boolean | null
          mime_type: string | null
          related_id: string | null
          related_table: string | null
          updated_at: string | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          document_name: string
          document_type: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_sensitive?: boolean | null
          mime_type?: string | null
          related_id?: string | null
          related_table?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          document_name?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_sensitive?: boolean | null
          mime_type?: string | null
          related_id?: string | null
          related_table?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body: string
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          placeholders: Json | null
          subject: string | null
          template_code: string
          template_name: string
          updated_at: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          placeholders?: Json | null
          subject?: string | null
          template_code: string
          template_name: string
          updated_at?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          placeholders?: Json | null
          subject?: string | null
          template_code?: string
          template_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      employee_activity_logs: {
        Row: {
          activity_type: string
          created_at: string
          details: Json
          employee_id: string
          entity_id: string | null
          entity_type: string | null
          id: string
          performed_by: string | null
          summary: string
        }
        Insert: {
          activity_type: string
          created_at?: string
          details?: Json
          employee_id: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          performed_by?: string | null
          summary: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          details?: Json
          employee_id?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          performed_by?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_activity_logs_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_activity_logs_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_documents: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          document_name: string
          document_type: string
          employee_id: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          is_verified: boolean
          mime_type: string | null
          updated_at: string
          uploaded_by: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          document_name: string
          document_type?: string
          employee_id: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          is_verified?: boolean
          mime_type?: string | null
          updated_at?: string
          uploaded_by?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          document_name?: string
          document_type?: string
          employee_id?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          is_verified?: boolean
          mime_type?: string | null
          updated_at?: string
          uploaded_by?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_event_assignments: {
        Row: {
          assigned_date: string
          assignment_type: string
          attendance_status: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          employee_id: string
          event_id: string
          hours_worked: number
          id: string
          incentive_amount: number
          incentive_eligible: boolean
          incentive_rate: number
          notes: string | null
          payment_amount: number
          payment_status: string
          performance_rating: number | null
          relieved_date: string | null
          role: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          assigned_date?: string
          assignment_type: string
          attendance_status?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          employee_id: string
          event_id: string
          hours_worked?: number
          id?: string
          incentive_amount?: number
          incentive_eligible?: boolean
          incentive_rate?: number
          notes?: string | null
          payment_amount?: number
          payment_status?: string
          performance_rating?: number | null
          relieved_date?: string | null
          role: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assigned_date?: string
          assignment_type?: string
          attendance_status?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          employee_id?: string
          event_id?: string
          hours_worked?: number
          id?: string
          incentive_amount?: number
          incentive_eligible?: boolean
          incentive_rate?: number
          notes?: string | null
          payment_amount?: number
          payment_status?: string
          performance_rating?: number | null
          relieved_date?: string | null
          role?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_event_assignments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_event_assignments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_event_assignments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_incentives: {
        Row: {
          amount: number
          approved_at: string | null
          assignment_id: string | null
          base_amount: number
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          eligible_at: string
          employee_id: string
          event_id: string | null
          id: string
          incentive_type: string
          notes: string | null
          paid_at: string | null
          payment_id: string | null
          period_month: number | null
          period_year: number | null
          rate: number
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          amount?: number
          approved_at?: string | null
          assignment_id?: string | null
          base_amount?: number
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          eligible_at?: string
          employee_id: string
          event_id?: string | null
          id?: string
          incentive_type: string
          notes?: string | null
          paid_at?: string | null
          payment_id?: string | null
          period_month?: number | null
          period_year?: number | null
          rate?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number
          approved_at?: string | null
          assignment_id?: string | null
          base_amount?: number
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          eligible_at?: string
          employee_id?: string
          event_id?: string | null
          id?: string
          incentive_type?: string
          notes?: string | null
          paid_at?: string | null
          payment_id?: string | null
          period_month?: number | null
          period_year?: number | null
          rate?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_incentives_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "employee_event_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incentives_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incentives_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incentives_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incentives_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "employee_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_payments: {
        Row: {
          amount: number
          assignment_id: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          employee_id: string
          event_id: string | null
          id: string
          notes: string | null
          pay_period_from: string | null
          pay_period_to: string | null
          payment_date: string
          payment_method: string | null
          payment_status: string
          payment_type: string
          reference_number: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          amount: number
          assignment_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          employee_id: string
          event_id?: string | null
          id?: string
          notes?: string | null
          pay_period_from?: string | null
          pay_period_to?: string | null
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          reference_number?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number
          assignment_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          employee_id?: string
          event_id?: string | null
          id?: string
          notes?: string | null
          pay_period_from?: string | null
          pay_period_to?: string | null
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          reference_number?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_payments_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "employee_event_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_salary_history: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          effective_date: string
          employee_id: string
          id: string
          new_salary: number
          previous_salary: number
          reason: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          effective_date?: string
          employee_id: string
          id?: string
          new_salary: number
          previous_salary?: number
          reason: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          effective_date?: string
          employee_id?: string
          id?: string
          new_salary?: number
          previous_salary?: number
          reason?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_salary_history_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_salary_history_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          aadhaar_number: string | null
          active_events: number
          address: string | null
          alternate_phone: string | null
          auth_user_id: string | null
          average_rating: number
          bank_account_name: string | null
          bank_account_number: string | null
          bank_ifsc: string | null
          bank_name: string | null
          city: string | null
          completed_events: number
          created_at: string
          created_by: string | null
          current_salary: number
          date_of_birth: string | null
          deleted_at: string | null
          deleted_by: string | null
          department: string | null
          designation: string | null
          email: string | null
          employee_code: string
          employment_type: string
          exit_date: string | null
          exit_reason: string | null
          final_settlement_amount: number
          full_name: string
          gender: string | null
          id: string
          is_active: boolean
          join_date: string | null
          notes: string | null
          pan_number: string | null
          pending_incentives: number
          pending_payments: number
          pending_salary: number
          phone: string | null
          photo_path: string | null
          pincode: string | null
          reporting_manager_id: string | null
          salary_frequency: string
          state: string | null
          status: string
          total_events: number
          total_hours_worked: number
          total_incentives_earned: number
          total_incentives_paid: number
          total_payments: number
          updated_at: string
          updated_by: string | null
          upi_id: string | null
        }
        Insert: {
          aadhaar_number?: string | null
          active_events?: number
          address?: string | null
          alternate_phone?: string | null
          auth_user_id?: string | null
          average_rating?: number
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          city?: string | null
          completed_events?: number
          created_at?: string
          created_by?: string | null
          current_salary?: number
          date_of_birth?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_code?: string
          employment_type?: string
          exit_date?: string | null
          exit_reason?: string | null
          final_settlement_amount?: number
          full_name: string
          gender?: string | null
          id?: string
          is_active?: boolean
          join_date?: string | null
          notes?: string | null
          pan_number?: string | null
          pending_incentives?: number
          pending_payments?: number
          pending_salary?: number
          phone?: string | null
          photo_path?: string | null
          pincode?: string | null
          reporting_manager_id?: string | null
          salary_frequency?: string
          state?: string | null
          status?: string
          total_events?: number
          total_hours_worked?: number
          total_incentives_earned?: number
          total_incentives_paid?: number
          total_payments?: number
          updated_at?: string
          updated_by?: string | null
          upi_id?: string | null
        }
        Update: {
          aadhaar_number?: string | null
          active_events?: number
          address?: string | null
          alternate_phone?: string | null
          auth_user_id?: string | null
          average_rating?: number
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          city?: string | null
          completed_events?: number
          created_at?: string
          created_by?: string | null
          current_salary?: number
          date_of_birth?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_code?: string
          employment_type?: string
          exit_date?: string | null
          exit_reason?: string | null
          final_settlement_amount?: number
          full_name?: string
          gender?: string | null
          id?: string
          is_active?: boolean
          join_date?: string | null
          notes?: string | null
          pan_number?: string | null
          pending_incentives?: number
          pending_payments?: number
          pending_salary?: number
          phone?: string | null
          photo_path?: string | null
          pincode?: string | null
          reporting_manager_id?: string | null
          salary_frequency?: string
          state?: string | null
          status?: string
          total_events?: number
          total_hours_worked?: number
          total_incentives_earned?: number
          total_incentives_paid?: number
          total_payments?: number
          updated_at?: string
          updated_by?: string | null
          upi_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_reporting_manager_id_fkey"
            columns: ["reporting_manager_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_reporting_manager_id_fkey"
            columns: ["reporting_manager_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      event_additional_services: {
        Row: {
          approval_status: string
          billing_status: string
          change_request_id: string | null
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          quantity: number
          remarks: string | null
          requested_date: string | null
          service_category: string
          service_name: string
          total_amount: number | null
          unit_price: number
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          approval_status?: string
          billing_status?: string
          change_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          quantity?: number
          remarks?: string | null
          requested_date?: string | null
          service_category: string
          service_name: string
          total_amount?: number | null
          unit_price?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          approval_status?: string
          billing_status?: string
          change_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          quantity?: number
          remarks?: string | null
          requested_date?: string | null
          service_category?: string
          service_name?: string
          total_amount?: number | null
          unit_price?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_additional_services_change_request_id_fkey"
            columns: ["change_request_id"]
            isOneToOne: false
            referencedRelation: "event_change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_additional_services_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_change_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          approved_cost: number | null
          created_at: string | null
          created_by: string | null
          description: string
          estimated_cost_impact: number | null
          event_id: string
          id: string
          implementation_date: string | null
          remarks: string | null
          request_date: string | null
          request_type: string
          requested_by: string | null
          status: string
          title: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          approved_cost?: number | null
          created_at?: string | null
          created_by?: string | null
          description: string
          estimated_cost_impact?: number | null
          event_id: string
          id?: string
          implementation_date?: string | null
          remarks?: string | null
          request_date?: string | null
          request_type: string
          requested_by?: string | null
          status?: string
          title: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          approved_cost?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          estimated_cost_impact?: number | null
          event_id?: string
          id?: string
          implementation_date?: string | null
          remarks?: string | null
          request_date?: string | null
          request_type?: string
          requested_by?: string | null
          status?: string
          title?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_change_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_checklists: {
        Row: {
          assigned_to: string | null
          checklist_item: string
          completed_at: string | null
          completed_by: string | null
          created_at: string | null
          created_by: string | null
          due_date: string | null
          event_id: string
          id: string
          is_completed: boolean | null
          is_mandatory: boolean | null
          remarks: string | null
          task_id: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          assigned_to?: string | null
          checklist_item: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string | null
          created_by?: string | null
          due_date?: string | null
          event_id: string
          id?: string
          is_completed?: boolean | null
          is_mandatory?: boolean | null
          remarks?: string | null
          task_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          checklist_item?: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string | null
          created_by?: string | null
          due_date?: string | null
          event_id?: string
          id?: string
          is_completed?: boolean | null
          is_mandatory?: boolean | null
          remarks?: string | null
          task_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_checklists_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_checklists_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "event_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      event_customers: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_id: string
          customer_role: string
          event_id: string
          id: string
          is_primary: boolean | null
          remarks: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          customer_role?: string
          event_id: string
          id?: string
          is_primary?: boolean | null
          remarks?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          customer_role?: string
          event_id?: string
          id?: string
          is_primary?: boolean | null
          remarks?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_customers_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_customers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_documents: {
        Row: {
          created_at: string | null
          description: string | null
          document_name: string
          document_type: string
          event_id: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string | null
          id: string
          is_customer_visible: boolean | null
          mime_type: string | null
          updated_at: string | null
          uploaded_by: string | null
          version_no: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          document_name: string
          document_type: string
          event_id: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_customer_visible?: boolean | null
          mime_type?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
          version_no?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          document_name?: string
          document_type?: string
          event_id?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_customer_visible?: boolean | null
          mime_type?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
          version_no?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "event_documents_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_feedback: {
        Row: {
          comments: string | null
          communication_rating: number | null
          created_at: string | null
          customer_id: string | null
          event_id: string
          feedback_type: string
          id: string
          improvement_suggestions: string | null
          overall_rating: number | null
          professionalism_rating: number | null
          service_rating: number | null
          submitted_at: string | null
          submitted_by: string | null
          updated_at: string | null
          would_recommend: boolean | null
        }
        Insert: {
          comments?: string | null
          communication_rating?: number | null
          created_at?: string | null
          customer_id?: string | null
          event_id: string
          feedback_type?: string
          id?: string
          improvement_suggestions?: string | null
          overall_rating?: number | null
          professionalism_rating?: number | null
          service_rating?: number | null
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string | null
          would_recommend?: boolean | null
        }
        Update: {
          comments?: string | null
          communication_rating?: number | null
          created_at?: string | null
          customer_id?: string | null
          event_id?: string
          feedback_type?: string
          id?: string
          improvement_suggestions?: string | null
          overall_rating?: number | null
          professionalism_rating?: number | null
          service_rating?: number | null
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string | null
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "event_feedback_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_feedback_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_investors: {
        Row: {
          allocation_percentage: number | null
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          interest_rate: number | null
          investment_amount: number
          investor_id: string | null
          remarks: string | null
          repaid_amount: number | null
          repayment_due_date: string | null
          settlement_status: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          allocation_percentage?: number | null
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          interest_rate?: number | null
          investment_amount?: number
          investor_id?: string | null
          remarks?: string | null
          repaid_amount?: number | null
          repayment_due_date?: string | null
          settlement_status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          allocation_percentage?: number | null
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          interest_rate?: number | null
          investment_amount?: number
          investor_id?: string | null
          remarks?: string | null
          repaid_amount?: number | null
          repayment_due_date?: string | null
          settlement_status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_investors_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_investors_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      event_managers: {
        Row: {
          assigned_date: string | null
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          manager_id: string | null
          relieved_date: string | null
          remarks: string | null
          status: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          assigned_date?: string | null
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          manager_id?: string | null
          relieved_date?: string | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          assigned_date?: string | null
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          manager_id?: string | null
          relieved_date?: string | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_managers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_milestones: {
        Row: {
          completed_date: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          event_id: string
          id: string
          milestone_name: string
          progress_percent: number | null
          remarks: string | null
          responsible_person: string | null
          status: string
          target_date: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          completed_date?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_id: string
          id?: string
          milestone_name: string
          progress_percent?: number | null
          remarks?: string | null
          responsible_person?: string | null
          status?: string
          target_date: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          completed_date?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_id?: string
          id?: string
          milestone_name?: string
          progress_percent?: number | null
          remarks?: string | null
          responsible_person?: string | null
          status?: string
          target_date?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_milestones_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_notes: {
        Row: {
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          is_private: boolean | null
          note: string
          note_type: string
          title: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          is_private?: boolean | null
          note: string
          note_type?: string
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          is_private?: boolean | null
          note?: string
          note_type?: string
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_notes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_payments: {
        Row: {
          amount: number
          created_at: string
          event_id: string
          id: string
          payment_category: string
          payment_code: string | null
          payment_date: string
          payment_mode: string
          payment_type: string
          reference_number: string | null
          remarks: string | null
          updated_at: string
          vendor_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          event_id: string
          id?: string
          payment_category?: string
          payment_code?: string | null
          payment_date?: string
          payment_mode: string
          payment_type: string
          reference_number?: string | null
          remarks?: string | null
          updated_at?: string
          vendor_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          event_id?: string
          id?: string
          payment_category?: string
          payment_code?: string | null
          payment_date?: string
          payment_mode?: string
          payment_type?: string
          reference_number?: string | null
          remarks?: string | null
          updated_at?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_payments_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      event_staff: {
        Row: {
          assigned_date: string | null
          attendance_status: string | null
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          payment_amount: number | null
          payment_status: string | null
          remarks: string | null
          role: string
          staff_id: string | null
          staff_name: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          assigned_date?: string | null
          attendance_status?: string | null
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          payment_amount?: number | null
          payment_status?: string | null
          remarks?: string | null
          role: string
          staff_id?: string | null
          staff_name: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          assigned_date?: string | null
          attendance_status?: string | null
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          payment_amount?: number | null
          payment_status?: string | null
          remarks?: string | null
          role?: string
          staff_id?: string | null
          staff_name?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_staff_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_staff_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      event_status_history: {
        Row: {
          change_reason: string | null
          changed_at: string | null
          changed_by: string | null
          created_at: string | null
          event_id: string
          id: string
          new_status: string
          previous_status: string | null
        }
        Insert: {
          change_reason?: string | null
          changed_at?: string | null
          changed_by?: string | null
          created_at?: string | null
          event_id: string
          id?: string
          new_status: string
          previous_status?: string | null
        }
        Update: {
          change_reason?: string | null
          changed_at?: string | null
          changed_by?: string | null
          created_at?: string | null
          event_id?: string
          id?: string
          new_status?: string
          previous_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_status_history_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tasks: {
        Row: {
          assigned_to: string | null
          completed_date: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          event_id: string
          id: string
          milestone: boolean | null
          parent_task_id: string | null
          priority: string
          progress_percent: number | null
          remarks: string | null
          start_date: string | null
          status: string
          task_name: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          assigned_to?: string | null
          completed_date?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          event_id: string
          id?: string
          milestone?: boolean | null
          parent_task_id?: string | null
          priority?: string
          progress_percent?: number | null
          remarks?: string | null
          start_date?: string | null
          status?: string
          task_name: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          completed_date?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          event_id?: string
          id?: string
          milestone?: boolean | null
          parent_task_id?: string | null
          priority?: string
          progress_percent?: number | null
          remarks?: string | null
          start_date?: string | null
          status?: string
          task_name?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_tasks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "event_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      event_vendors: {
        Row: {
          advance_paid: number | null
          agreed_amount: number | null
          assigned_date: string | null
          assignment_status: string
          created_at: string | null
          created_by: string | null
          event_id: string
          final_amount: number | null
          id: string
          payment_status: string
          pending_amount: number | null
          remarks: string | null
          service_category: string
          updated_at: string | null
          updated_by: string | null
          vendor_id: string | null
          vendor_name: string
        }
        Insert: {
          advance_paid?: number | null
          agreed_amount?: number | null
          assigned_date?: string | null
          assignment_status?: string
          created_at?: string | null
          created_by?: string | null
          event_id: string
          final_amount?: number | null
          id?: string
          payment_status?: string
          pending_amount?: number | null
          remarks?: string | null
          service_category: string
          updated_at?: string | null
          updated_by?: string | null
          vendor_id?: string | null
          vendor_name: string
        }
        Update: {
          advance_paid?: number | null
          agreed_amount?: number | null
          assigned_date?: string | null
          assignment_status?: string
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          final_amount?: number | null
          id?: string
          payment_status?: string
          pending_amount?: number | null
          remarks?: string | null
          service_category?: string
          updated_at?: string | null
          updated_by?: string | null
          vendor_id?: string | null
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_vendors_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_vendors_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          actual_expense: number | null
          actual_revenue: number | null
          cancellation_reason: string | null
          city: string | null
          created_at: string | null
          created_by: string | null
          end_time: string | null
          estimated_budget: number | null
          estimated_revenue: number | null
          event_code: string
          event_date: string
          event_manager_id: string | null
          event_name: string
          event_type: string
          expected_guests: number | null
          id: string
          is_active: boolean
          primary_customer_id: string
          profit_loss: number | null
          progress_percent: number | null
          start_time: string | null
          state: string | null
          status: string
          updated_at: string | null
          updated_by: string | null
          venue_address: string | null
          venue_name: string | null
        }
        Insert: {
          actual_expense?: number | null
          actual_revenue?: number | null
          cancellation_reason?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          end_time?: string | null
          estimated_budget?: number | null
          estimated_revenue?: number | null
          event_code?: string
          event_date: string
          event_manager_id?: string | null
          event_name: string
          event_type: string
          expected_guests?: number | null
          id?: string
          is_active?: boolean
          primary_customer_id: string
          profit_loss?: number | null
          progress_percent?: number | null
          start_time?: string | null
          state?: string | null
          status?: string
          updated_at?: string | null
          updated_by?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Update: {
          actual_expense?: number | null
          actual_revenue?: number | null
          cancellation_reason?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          end_time?: string | null
          estimated_budget?: number | null
          estimated_revenue?: number | null
          event_code?: string
          event_date?: string
          event_manager_id?: string | null
          event_name?: string
          event_type?: string
          expected_guests?: number | null
          id?: string
          is_active?: boolean
          primary_customer_id?: string
          profit_loss?: number | null
          progress_percent?: number | null
          start_time?: string | null
          state?: string | null
          status?: string
          updated_at?: string | null
          updated_by?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_primary_customer_id_fkey"
            columns: ["primary_customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_approvals: {
        Row: {
          approval_level: number
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          comments: string | null
          created_at: string | null
          expense_id: string
          id: string
        }
        Insert: {
          approval_level?: number
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          comments?: string | null
          created_at?: string | null
          expense_id: string
          id?: string
        }
        Update: {
          approval_level?: number
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          comments?: string | null
          created_at?: string | null
          expense_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_approvals_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_attachments: {
        Row: {
          created_at: string | null
          description: string | null
          expense_id: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string | null
          id: string
          mime_type: string | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          expense_id: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          mime_type?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          expense_id?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          mime_type?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_attachments_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_categories: {
        Row: {
          category_code: string
          category_name: string
          category_type: string
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          parent_category_id: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          category_code: string
          category_name: string
          category_type?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          parent_category_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          category_code?: string
          category_name?: string
          category_type?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          parent_category_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_parent_category_id_fkey"
            columns: ["parent_category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          budget_id: string | null
          budget_item_id: string | null
          category_id: string
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string
          employee_id: string | null
          event_id: string | null
          expense_code: string
          expense_date: string
          expense_status: string
          id: string
          investor_id: string | null
          paid_amount: number
          payment_mode: string | null
          payment_status: string
          payment_transaction_id: string | null
          receipt_mime_type: string | null
          receipt_name: string | null
          receipt_path: string | null
          receipt_size: number | null
          receipt_url: string | null
          rejected_reason: string | null
          remarks: string | null
          submitted_at: string | null
          submitted_by: string | null
          tax_amount: number
          total_amount: number | null
          updated_at: string | null
          updated_by: string | null
          vendor_id: string | null
        }
        Insert: {
          amount?: number
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          budget_id?: string | null
          budget_item_id?: string | null
          category_id: string
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description: string
          employee_id?: string | null
          event_id?: string | null
          expense_code: string
          expense_date?: string
          expense_status?: string
          id?: string
          investor_id?: string | null
          paid_amount?: number
          payment_mode?: string | null
          payment_status?: string
          payment_transaction_id?: string | null
          receipt_mime_type?: string | null
          receipt_name?: string | null
          receipt_path?: string | null
          receipt_size?: number | null
          receipt_url?: string | null
          rejected_reason?: string | null
          remarks?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          tax_amount?: number
          total_amount?: number | null
          updated_at?: string | null
          updated_by?: string | null
          vendor_id?: string | null
        }
        Update: {
          amount?: number
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          budget_id?: string | null
          budget_item_id?: string | null
          category_id?: string
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string
          employee_id?: string | null
          event_id?: string | null
          expense_code?: string
          expense_date?: string
          expense_status?: string
          id?: string
          investor_id?: string | null
          paid_amount?: number
          payment_mode?: string | null
          payment_status?: string
          payment_transaction_id?: string | null
          receipt_mime_type?: string | null
          receipt_name?: string | null
          receipt_path?: string | null
          receipt_size?: number | null
          receipt_url?: string | null
          rejected_reason?: string | null
          remarks?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          tax_amount?: number
          total_amount?: number | null
          updated_at?: string | null
          updated_by?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_budget_item_id_fkey"
            columns: ["budget_item_id"]
            isOneToOne: false
            referencedRelation: "budget_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_summary: {
        Row: {
          created_at: string | null
          event_count: number | null
          id: string
          net_profit: number | null
          period_from: string
          period_to: string
          total_expenses: number | null
          total_investor_payout: number | null
          total_revenue: number | null
          total_staff_cost: number | null
          total_vendor_cost: number | null
        }
        Insert: {
          created_at?: string | null
          event_count?: number | null
          id?: string
          net_profit?: number | null
          period_from: string
          period_to: string
          total_expenses?: number | null
          total_investor_payout?: number | null
          total_revenue?: number | null
          total_staff_cost?: number | null
          total_vendor_cost?: number | null
        }
        Update: {
          created_at?: string | null
          event_count?: number | null
          id?: string
          net_profit?: number | null
          period_from?: string
          period_to?: string
          total_expenses?: number | null
          total_investor_payout?: number | null
          total_revenue?: number | null
          total_staff_cost?: number | null
          total_vendor_cost?: number | null
        }
        Relationships: []
      }
      integrations: {
        Row: {
          config: Json | null
          created_at: string | null
          id: string
          integration_code: string
          integration_name: string
          last_synced_at: string | null
          provider: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          config?: Json | null
          created_at?: string | null
          id?: string
          integration_code: string
          integration_name: string
          last_synced_at?: string | null
          provider?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          config?: Json | null
          created_at?: string | null
          id?: string
          integration_code?: string
          integration_name?: string
          last_synced_at?: string | null
          provider?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      inventory: {
        Row: {
          category_id: string | null
          condition: string
          created_at: string | null
          created_by: string | null
          current_value: number | null
          description: string | null
          id: string
          item_code: string
          item_name: string
          location: string | null
          notes: string | null
          purchase_price: number | null
          status: string
          unit: string | null
          updated_at: string | null
        }
        Insert: {
          category_id?: string | null
          condition?: string
          created_at?: string | null
          created_by?: string | null
          current_value?: number | null
          description?: string | null
          id?: string
          item_code: string
          item_name: string
          location?: string | null
          notes?: string | null
          purchase_price?: number | null
          status?: string
          unit?: string | null
          updated_at?: string | null
        }
        Update: {
          category_id?: string | null
          condition?: string
          created_at?: string | null
          created_by?: string | null
          current_value?: number | null
          description?: string | null
          id?: string
          item_code?: string
          item_name?: string
          location?: string | null
          notes?: string | null
          purchase_price?: number | null
          status?: string
          unit?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "inventory_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_categories: {
        Row: {
          category_code: string
          category_name: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        Insert: {
          category_code: string
          category_name: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          category_code?: string
          category_name?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      inventory_event_usage: {
        Row: {
          created_at: string | null
          created_by: string | null
          event_id: string
          id: string
          inventory_id: string
          issued_date: string | null
          quantity_used: number | null
          remarks: string | null
          returned_date: string | null
          updated_at: string | null
          usage_status: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          event_id: string
          id?: string
          inventory_id: string
          issued_date?: string | null
          quantity_used?: number | null
          remarks?: string | null
          returned_date?: string | null
          updated_at?: string | null
          usage_status?: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          event_id?: string
          id?: string
          inventory_id?: string
          issued_date?: string | null
          quantity_used?: number | null
          remarks?: string | null
          returned_date?: string | null
          updated_at?: string | null
          usage_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_event_usage_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_event_usage_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_maintenance: {
        Row: {
          cost: number | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          inventory_id: string
          maintenance_date: string
          maintenance_type: string
          next_due_date: string | null
          status: string
          updated_at: string | null
          vendor_id: string | null
        }
        Insert: {
          cost?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          inventory_id: string
          maintenance_date?: string
          maintenance_type?: string
          next_due_date?: string | null
          status?: string
          updated_at?: string | null
          vendor_id?: string | null
        }
        Update: {
          cost?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          inventory_id?: string
          maintenance_date?: string
          maintenance_type?: string
          next_due_date?: string | null
          status?: string
          updated_at?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_maintenance_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_maintenance_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_returns: {
        Row: {
          condition_on_return: string
          created_at: string | null
          id: string
          inventory_event_usage_id: string
          inventory_id: string
          quantity_returned: number | null
          received_by: string | null
          remarks: string | null
          return_date: string
        }
        Insert: {
          condition_on_return?: string
          created_at?: string | null
          id?: string
          inventory_event_usage_id: string
          inventory_id: string
          quantity_returned?: number | null
          received_by?: string | null
          remarks?: string | null
          return_date?: string
        }
        Update: {
          condition_on_return?: string
          created_at?: string | null
          id?: string
          inventory_event_usage_id?: string
          inventory_id?: string
          quantity_returned?: number | null
          received_by?: string | null
          remarks?: string | null
          return_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_returns_inventory_event_usage_id_fkey"
            columns: ["inventory_event_usage_id"]
            isOneToOne: false
            referencedRelation: "inventory_event_usage"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_returns_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_stock: {
        Row: {
          created_at: string | null
          id: string
          inventory_id: string
          last_counted_at: string | null
          location: string | null
          quantity_available: number | null
          quantity_reserved: number | null
          quantity_total: number | null
          remarks: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          inventory_id: string
          last_counted_at?: string | null
          location?: string | null
          quantity_available?: number | null
          quantity_reserved?: number | null
          quantity_total?: number | null
          remarks?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          inventory_id?: string
          last_counted_at?: string | null
          location?: string | null
          quantity_available?: number | null
          quantity_reserved?: number | null
          quantity_total?: number | null
          remarks?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_stock_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_bonus: {
        Row: {
          bonus_amount: number | null
          bonus_date: string
          bonus_percentage: number | null
          continuous_years: number | null
          created_at: string | null
          eligibility_start_date: string | null
          id: string
          investor_id: string
          remarks: string | null
          reset_reason: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          bonus_amount?: number | null
          bonus_date?: string
          bonus_percentage?: number | null
          continuous_years?: number | null
          created_at?: string | null
          eligibility_start_date?: string | null
          id?: string
          investor_id: string
          remarks?: string | null
          reset_reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          bonus_amount?: number | null
          bonus_date?: string
          bonus_percentage?: number | null
          continuous_years?: number | null
          created_at?: string | null
          eligibility_start_date?: string | null
          id?: string
          investor_id?: string
          remarks?: string | null
          reset_reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_bonus_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_interest: {
        Row: {
          created_at: string | null
          event_id: string | null
          id: string
          interest_amount: number
          interest_period_from: string | null
          interest_period_to: string | null
          investment_id: string | null
          investor_id: string
          paid_date: string | null
          payment_status: string
          remarks: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          event_id?: string | null
          id?: string
          interest_amount: number
          interest_period_from?: string | null
          interest_period_to?: string | null
          investment_id?: string | null
          investor_id: string
          paid_date?: string | null
          payment_status?: string
          remarks?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          event_id?: string | null
          id?: string
          interest_amount?: number
          interest_period_from?: string | null
          interest_period_to?: string | null
          investment_id?: string | null
          investor_id?: string
          paid_date?: string | null
          payment_status?: string
          remarks?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_interest_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_interest_investment_id_fkey"
            columns: ["investment_id"]
            isOneToOne: false
            referencedRelation: "investor_investments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_interest_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_inventory: {
        Row: {
          agreed_return_value: number | null
          created_at: string | null
          estimated_value: number | null
          id: string
          investor_id: string
          item_description: string | null
          item_name: string
          quantity: number | null
          remarks: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          agreed_return_value?: number | null
          created_at?: string | null
          estimated_value?: number | null
          id?: string
          investor_id: string
          item_description?: string | null
          item_name: string
          quantity?: number | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          agreed_return_value?: number | null
          created_at?: string | null
          estimated_value?: number | null
          id?: string
          investor_id?: string
          item_description?: string | null
          item_name?: string
          quantity?: number | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_inventory_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_investments: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          id: string
          investment_date: string
          investment_type: string
          investor_id: string
          remarks: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          id?: string
          investment_date?: string
          investment_type?: string
          investor_id: string
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          id?: string
          investment_date?: string
          investment_type?: string
          investor_id?: string
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_investments_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_notifications: {
        Row: {
          channel: string
          created_at: string | null
          id: string
          investor_id: string
          message: string
          notification_type: string | null
          read_at: string | null
          sent_at: string | null
          status: string
          title: string | null
        }
        Insert: {
          channel?: string
          created_at?: string | null
          id?: string
          investor_id: string
          message: string
          notification_type?: string | null
          read_at?: string | null
          sent_at?: string | null
          status?: string
          title?: string | null
        }
        Update: {
          channel?: string
          created_at?: string | null
          id?: string
          investor_id?: string
          message?: string
          notification_type?: string | null
          read_at?: string | null
          sent_at?: string | null
          status?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_notifications_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_payments: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          id: string
          investment_id: string | null
          investor_id: string
          payment_date: string
          payment_method_id: string | null
          payment_type: string
          reference_number: string | null
          remarks: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          id?: string
          investment_id?: string | null
          investor_id: string
          payment_date?: string
          payment_method_id?: string | null
          payment_type: string
          reference_number?: string | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          id?: string
          investment_id?: string | null
          investor_id?: string
          payment_date?: string
          payment_method_id?: string | null
          payment_type?: string
          reference_number?: string | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_payments_investment_id_fkey"
            columns: ["investment_id"]
            isOneToOne: false
            referencedRelation: "investor_investments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_payments_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_payments_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_withdrawals: {
        Row: {
          approved_amount: number | null
          approved_by: string | null
          created_at: string | null
          eligible_date: string | null
          id: string
          investor_id: string
          notice_period_days: number | null
          processed_at: string | null
          reason: string | null
          request_date: string
          requested_amount: number
          status: string
          updated_at: string | null
          withdrawal_type: string
        }
        Insert: {
          approved_amount?: number | null
          approved_by?: string | null
          created_at?: string | null
          eligible_date?: string | null
          id?: string
          investor_id: string
          notice_period_days?: number | null
          processed_at?: string | null
          reason?: string | null
          request_date?: string
          requested_amount: number
          status?: string
          updated_at?: string | null
          withdrawal_type?: string
        }
        Update: {
          approved_amount?: number | null
          approved_by?: string | null
          created_at?: string | null
          eligible_date?: string | null
          id?: string
          investor_id?: string
          notice_period_days?: number | null
          processed_at?: string | null
          reason?: string | null
          request_date?: string
          requested_amount?: number
          status?: string
          updated_at?: string | null
          withdrawal_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "investor_withdrawals_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investors: {
        Row: {
          aadhar_number: string | null
          address_line1: string | null
          address_line2: string | null
          agreement_document_url: string | null
          allocated_balance: number | null
          alternate_mobile: string | null
          available_balance: number | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_ifsc: string | null
          bank_name: string | null
          city: string | null
          country: string | null
          created_at: string | null
          created_by: string | null
          email: string | null
          id: string
          investment_start_date: string | null
          investor_code: string
          investor_name: string
          mobile: string
          notes: string | null
          pan_number: string | null
          postal_code: string | null
          state: string | null
          status: string
          total_investment: number | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          aadhar_number?: string | null
          address_line1?: string | null
          address_line2?: string | null
          agreement_document_url?: string | null
          allocated_balance?: number | null
          alternate_mobile?: string | null
          available_balance?: number | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          email?: string | null
          id?: string
          investment_start_date?: string | null
          investor_code: string
          investor_name: string
          mobile: string
          notes?: string | null
          pan_number?: string | null
          postal_code?: string | null
          state?: string | null
          status?: string
          total_investment?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          aadhar_number?: string | null
          address_line1?: string | null
          address_line2?: string | null
          agreement_document_url?: string | null
          allocated_balance?: number | null
          alternate_mobile?: string | null
          available_balance?: number | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          email?: string | null
          id?: string
          investment_start_date?: string | null
          investor_code?: string
          investor_name?: string
          mobile?: string
          notes?: string | null
          pan_number?: string | null
          postal_code?: string | null
          state?: string | null
          status?: string
          total_investment?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          created_at: string | null
          description: string
          id: string
          invoice_id: string
          line_total: number | null
          quantity: number | null
          tax_percentage: number | null
          unit_price: number | null
        }
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          invoice_id: string
          line_total?: number | null
          quantity?: number | null
          tax_percentage?: number | null
          unit_price?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          invoice_id?: string
          line_total?: number | null
          quantity?: number | null
          tax_percentage?: number | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          discount_amount: number | null
          due_date: string | null
          event_id: string | null
          id: string
          invoice_date: string
          invoice_number: string
          invoice_type: string
          notes: string | null
          paid_amount: number | null
          status: string
          subtotal: number | null
          tax_amount: number | null
          total_amount: number | null
          updated_at: string | null
          vendor_id: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          discount_amount?: number | null
          due_date?: string | null
          event_id?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          invoice_type?: string
          notes?: string | null
          paid_amount?: number | null
          status?: string
          subtotal?: number | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
          vendor_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          discount_amount?: number | null
          due_date?: string | null
          event_id?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          invoice_type?: string
          notes?: string | null
          paid_amount?: number | null
          status?: string
          subtotal?: number | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      journals: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          journal_code: string
          journal_date: string
          posted_at: string | null
          status: string
          total_credit: number | null
          total_debit: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          journal_code: string
          journal_date?: string
          posted_at?: string | null
          status?: string
          total_credit?: number | null
          total_debit?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          journal_code?: string
          journal_date?: string
          posted_at?: string | null
          status?: string
          total_credit?: number | null
          total_debit?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      kpi_definitions: {
        Row: {
          calculation_logic: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          kpi_code: string
          kpi_name: string
          module_name: string | null
          target_value: number | null
          unit: string | null
          updated_at: string | null
        }
        Insert: {
          calculation_logic?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kpi_code: string
          kpi_name: string
          module_name?: string | null
          target_value?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Update: {
          calculation_logic?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kpi_code?: string
          kpi_name?: string
          module_name?: string | null
          target_value?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      kpi_results: {
        Row: {
          actual_value: number
          created_at: string | null
          id: string
          kpi_id: string
          period_from: string
          period_to: string
          target_value: number | null
          variance: number | null
        }
        Insert: {
          actual_value: number
          created_at?: string | null
          id?: string
          kpi_id: string
          period_from: string
          period_to: string
          target_value?: number | null
          variance?: number | null
        }
        Update: {
          actual_value?: number
          created_at?: string | null
          id?: string
          kpi_id?: string
          period_from?: string
          period_to?: string
          target_value?: number | null
          variance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kpi_results_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpi_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      ledgers: {
        Row: {
          account_id: string
          balance: number | null
          created_at: string | null
          created_by: string | null
          credit_amount: number | null
          debit_amount: number | null
          description: string | null
          id: string
          journal_id: string | null
          reference_id: string | null
          reference_table: string | null
          transaction_date: string
        }
        Insert: {
          account_id: string
          balance?: number | null
          created_at?: string | null
          created_by?: string | null
          credit_amount?: number | null
          debit_amount?: number | null
          description?: string | null
          id?: string
          journal_id?: string | null
          reference_id?: string | null
          reference_table?: string | null
          transaction_date?: string
        }
        Update: {
          account_id?: string
          balance?: number | null
          created_at?: string | null
          created_by?: string | null
          credit_amount?: number | null
          debit_amount?: number | null
          description?: string | null
          id?: string
          journal_id?: string | null
          reference_id?: string | null
          reference_table?: string | null
          transaction_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledgers_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledgers_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "journals"
            referencedColumns: ["id"]
          },
        ]
      }
      login_history: {
        Row: {
          created_at: string | null
          device_info: string | null
          failure_reason: string | null
          id: string
          ip_address: string | null
          login_at: string | null
          login_status: string
          logout_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          device_info?: string | null
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          login_at?: string | null
          login_status?: string
          logout_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_info?: string | null
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          login_at?: string | null
          login_status?: string
          logout_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "login_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      lookup_values: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          lookup_code: string
          lookup_label: string
          lookup_type: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          lookup_code: string
          lookup_label: string
          lookup_type: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          lookup_code?: string
          lookup_label?: string
          lookup_type?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      loyalty_program: {
        Row: {
          created_at: string | null
          customer_id: string
          id: string
          points_balance: number | null
          points_earned: number | null
          points_redeemed: number | null
          remarks: string | null
          tier: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          id?: string
          points_balance?: number | null
          points_earned?: number | null
          points_redeemed?: number | null
          remarks?: string | null
          tier?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          id?: string
          points_balance?: number | null
          points_earned?: number | null
          points_redeemed?: number | null
          remarks?: string | null
          tier?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_program_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      mobile_devices: {
        Row: {
          created_at: string | null
          device_name: string | null
          device_token: string
          device_type: string
          id: string
          is_active: boolean | null
          last_active_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          device_name?: string | null
          device_token: string
          device_type?: string
          id?: string
          is_active?: boolean | null
          last_active_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_name?: string | null
          device_token?: string
          device_type?: string
          id?: string
          is_active?: boolean | null
          last_active_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mobile_devices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_history: {
        Row: {
          channel: string
          id: string
          notification_id: string | null
          provider_response: string | null
          recipient: string | null
          sent_at: string | null
          status: string
        }
        Insert: {
          channel: string
          id?: string
          notification_id?: string | null
          provider_response?: string | null
          recipient?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          channel?: string
          id?: string
          notification_id?: string | null
          provider_response?: string | null
          recipient?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_history_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          channel: string
          created_at: string | null
          id: string
          message: string
          notification_type: string | null
          read_at: string | null
          recipient_id: string
          recipient_type: string
          reference_id: string | null
          reference_table: string | null
          sent_at: string | null
          status: string
          title: string | null
        }
        Insert: {
          channel?: string
          created_at?: string | null
          id?: string
          message: string
          notification_type?: string | null
          read_at?: string | null
          recipient_id: string
          recipient_type: string
          reference_id?: string | null
          reference_table?: string | null
          sent_at?: string | null
          status?: string
          title?: string | null
        }
        Update: {
          channel?: string
          created_at?: string | null
          id?: string
          message?: string
          notification_type?: string | null
          read_at?: string | null
          recipient_id?: string
          recipient_type?: string
          reference_id?: string | null
          reference_table?: string | null
          sent_at?: string | null
          status?: string
          title?: string | null
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          method_code: string
          method_name: string
          method_type: string
          requires_reference: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          method_code: string
          method_name: string
          method_type?: string
          requires_reference?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          method_code?: string
          method_name?: string
          method_type?: string
          requires_reference?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount: number
          category: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          direction: string
          employee_id: string | null
          event_id: string | null
          expense_id: string | null
          id: string
          investor_id: string | null
          payment_method_id: string | null
          reference_id: string | null
          reference_number: string | null
          reference_table: string | null
          remarks: string | null
          status: string
          transaction_code: string
          transaction_date: string
          transaction_type: string
          updated_at: string | null
          vendor_id: string | null
        }
        Insert: {
          amount: number
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          direction: string
          employee_id?: string | null
          event_id?: string | null
          expense_id?: string | null
          id?: string
          investor_id?: string | null
          payment_method_id?: string | null
          reference_id?: string | null
          reference_number?: string | null
          reference_table?: string | null
          remarks?: string | null
          status?: string
          transaction_code: string
          transaction_date?: string
          transaction_type: string
          updated_at?: string | null
          vendor_id?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          direction?: string
          employee_id?: string | null
          event_id?: string | null
          expense_id?: string | null
          id?: string
          investor_id?: string | null
          payment_method_id?: string | null
          reference_id?: string | null
          reference_number?: string | null
          reference_table?: string | null
          remarks?: string | null
          status?: string
          transaction_code?: string
          transaction_date?: string
          transaction_type?: string
          updated_at?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          created_at: string | null
          description: string | null
          id: string
          module_name: string
          permission_code: string
        }
        Insert: {
          action: string
          created_at?: string | null
          description?: string | null
          id?: string
          module_name: string
          permission_code: string
        }
        Update: {
          action?: string
          created_at?: string | null
          description?: string | null
          id?: string
          module_name?: string
          permission_code?: string
        }
        Relationships: []
      }
      portal_members: {
        Row: {
          auth_user_id: string
          created_at: string
          is_active: boolean
          role: string
          updated_at: string
        }
        Insert: {
          auth_user_id: string
          created_at?: string
          is_active?: boolean
          role?: string
          updated_at?: string
        }
        Update: {
          auth_user_id?: string
          created_at?: string
          is_active?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      quotation_approvals: {
        Row: {
          approval_date: string | null
          approval_status: string | null
          approved_by: string | null
          comments: string | null
          created_at: string | null
          id: string
          quotation_id: string
        }
        Insert: {
          approval_date?: string | null
          approval_status?: string | null
          approved_by?: string | null
          comments?: string | null
          created_at?: string | null
          id?: string
          quotation_id: string
        }
        Update: {
          approval_date?: string | null
          approval_status?: string | null
          approved_by?: string | null
          comments?: string | null
          created_at?: string | null
          id?: string
          quotation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotation_approvals_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_items: {
        Row: {
          category: string | null
          created_at: string | null
          discount: number | null
          id: string
          line_total: number | null
          quantity: number | null
          quotation_id: string
          remarks: string | null
          service_name: string
          tax_percentage: number | null
          unit_price: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          discount?: number | null
          id?: string
          line_total?: number | null
          quantity?: number | null
          quotation_id: string
          remarks?: string | null
          service_name: string
          tax_percentage?: number | null
          unit_price?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          discount?: number | null
          id?: string
          line_total?: number | null
          quantity?: number | null
          quotation_id?: string
          remarks?: string | null
          service_name?: string
          tax_percentage?: number | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quotation_items_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_versions: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          quotation_id: string
          revision_notes: string | null
          version_no: number
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          quotation_id: string
          revision_notes?: string | null
          version_no: number
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          quotation_id?: string
          revision_notes?: string | null
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotation_versions_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      quotations: {
        Row: {
          advance_required: number | null
          created_at: string | null
          created_by: string | null
          customer_id: string
          discount_amount: number | null
          event_id: string
          id: string
          notes: string | null
          quotation_number: string
          status: string | null
          subtotal: number | null
          tax_amount: number | null
          total_amount: number | null
          updated_at: string | null
          updated_by: string | null
          valid_until: string | null
          version_no: number | null
        }
        Insert: {
          advance_required?: number | null
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          discount_amount?: number | null
          event_id: string
          id?: string
          notes?: string | null
          quotation_number: string
          status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
          updated_by?: string | null
          valid_until?: string | null
          version_no?: number | null
        }
        Update: {
          advance_required?: number | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          discount_amount?: number | null
          event_id?: string
          id?: string
          notes?: string | null
          quotation_number?: string
          status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
          updated_by?: string | null
          valid_until?: string | null
          version_no?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quotations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string | null
          id: string
          referral_date: string
          referral_type: string
          referred_contact: string | null
          referred_name: string | null
          referrer_id: string | null
          remarks: string | null
          reward_amount: number | null
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          referral_date?: string
          referral_type?: string
          referred_contact?: string | null
          referred_name?: string | null
          referrer_id?: string | null
          remarks?: string | null
          reward_amount?: number | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          referral_date?: string
          referral_type?: string
          referred_contact?: string | null
          referred_name?: string | null
          referrer_id?: string | null
          remarks?: string | null
          reward_amount?: number | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      refunds: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string
          customer_payment_id: string | null
          event_id: string
          id: string
          reason: string
          reference_number: string | null
          refund_code: string
          refund_date: string
          refund_method: string | null
          remarks: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          customer_payment_id?: string | null
          event_id: string
          id?: string
          reason: string
          reference_number?: string | null
          refund_code: string
          refund_date?: string
          refund_method?: string | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          customer_payment_id?: string | null
          event_id?: string
          id?: string
          reason?: string
          reference_number?: string | null
          refund_code?: string
          refund_date?: string
          refund_method?: string | null
          remarks?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_customer_payment_id_fkey"
            columns: ["customer_payment_id"]
            isOneToOne: false
            referencedRelation: "customer_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          assigned_to: string | null
          created_at: string | null
          created_by: string | null
          id: string
          message: string | null
          related_id: string | null
          related_table: string | null
          remind_at: string
          reminder_type: string
          status: string
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          message?: string | null
          related_id?: string | null
          related_table?: string | null
          remind_at: string
          reminder_type?: string
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          message?: string | null
          related_id?: string | null
          related_table?: string | null
          remind_at?: string
          reminder_type?: string
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reminders_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      report_exports: {
        Row: {
          export_format: string
          exported_at: string | null
          exported_by: string | null
          file_url: string | null
          filters: Json | null
          id: string
          report_id: string
          status: string
        }
        Insert: {
          export_format?: string
          exported_at?: string | null
          exported_by?: string | null
          file_url?: string | null
          filters?: Json | null
          id?: string
          report_id: string
          status?: string
        }
        Update: {
          export_format?: string
          exported_at?: string | null
          exported_by?: string | null
          file_url?: string | null
          filters?: Json | null
          id?: string
          report_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_exports_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          module_name: string | null
          query_definition: string | null
          report_code: string
          report_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          module_name?: string | null
          query_definition?: string | null
          report_code: string
          report_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          module_name?: string | null
          query_definition?: string | null
          report_code?: string
          report_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string | null
          id: string
          permission_id: string
          role_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          role_code: string
          role_name: string
          role_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          role_code: string
          role_name: string
          role_type?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          role_code?: string
          role_name?: string
          role_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          setting_key: string
          setting_type: string
          setting_value: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          setting_key: string
          setting_type?: string
          setting_value?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          setting_key?: string
          setting_type?: string
          setting_value?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      sms_templates: {
        Row: {
          body: string
          created_at: string | null
          id: string
          is_active: boolean | null
          placeholders: Json | null
          template_code: string
          template_name: string
          updated_at: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          placeholders?: Json | null
          template_code: string
          template_name: string
          updated_at?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          placeholders?: Json | null
          template_code?: string
          template_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      staff: {
        Row: {
          address_line1: string | null
          alternate_mobile: string | null
          average_rating: number | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_ifsc: string | null
          city: string | null
          created_at: string | null
          created_by: string | null
          current_salary: number | null
          date_of_joining: string | null
          email: string | null
          employment_type: string
          exit_date: string | null
          exit_reason: string | null
          final_settlement_amount: number | null
          full_name: string
          id: string
          mobile: string
          notes: string | null
          staff_code: string
          staff_role_id: string | null
          state: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          address_line1?: string | null
          alternate_mobile?: string | null
          average_rating?: number | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          current_salary?: number | null
          date_of_joining?: string | null
          email?: string | null
          employment_type?: string
          exit_date?: string | null
          exit_reason?: string | null
          final_settlement_amount?: number | null
          full_name: string
          id?: string
          mobile: string
          notes?: string | null
          staff_code: string
          staff_role_id?: string | null
          state?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          address_line1?: string | null
          alternate_mobile?: string | null
          average_rating?: number | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          current_salary?: number | null
          date_of_joining?: string | null
          email?: string | null
          employment_type?: string
          exit_date?: string | null
          exit_reason?: string | null
          final_settlement_amount?: number | null
          full_name?: string
          id?: string
          mobile?: string
          notes?: string | null
          staff_code?: string
          staff_role_id?: string | null
          state?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_staff_role_id_fkey"
            columns: ["staff_role_id"]
            isOneToOne: false
            referencedRelation: "staff_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_attendance: {
        Row: {
          attendance_date: string
          check_in_time: string | null
          check_out_time: string | null
          created_at: string | null
          event_id: string | null
          id: string
          remarks: string | null
          staff_id: string
          status: string
          updated_at: string | null
        }
        Insert: {
          attendance_date?: string
          check_in_time?: string | null
          check_out_time?: string | null
          created_at?: string | null
          event_id?: string | null
          id?: string
          remarks?: string | null
          staff_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          attendance_date?: string
          check_in_time?: string | null
          check_out_time?: string | null
          created_at?: string | null
          event_id?: string | null
          id?: string
          remarks?: string | null
          staff_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_attendance_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_documents: {
        Row: {
          created_at: string | null
          document_name: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string | null
          id: string
          is_verified: boolean | null
          mime_type: string | null
          staff_id: string
          updated_at: string | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string | null
          document_name: string
          document_type?: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_verified?: boolean | null
          mime_type?: string | null
          staff_id: string
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string | null
          document_name?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_verified?: boolean | null
          mime_type?: string | null
          staff_id?: string
          updated_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_documents_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_payments: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          event_staff_id: string
          id: string
          payment_date: string
          payment_method: string | null
          payment_status: string
          payment_type: string
          reference_number: string | null
          remarks: string | null
          staff_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          event_staff_id: string
          id?: string
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          reference_number?: string | null
          remarks?: string | null
          staff_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          event_staff_id?: string
          id?: string
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          reference_number?: string | null
          remarks?: string | null
          staff_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_payments_event_staff_id_fkey"
            columns: ["event_staff_id"]
            isOneToOne: false
            referencedRelation: "event_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_payments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_payroll: {
        Row: {
          base_amount: number | null
          bonus: number | null
          created_at: string | null
          deductions: number | null
          id: string
          net_amount: number | null
          paid_date: string | null
          pay_period_from: string
          pay_period_to: string
          payment_status: string
          remarks: string | null
          staff_id: string
          updated_at: string | null
        }
        Insert: {
          base_amount?: number | null
          bonus?: number | null
          created_at?: string | null
          deductions?: number | null
          id?: string
          net_amount?: number | null
          paid_date?: string | null
          pay_period_from: string
          pay_period_to: string
          payment_status?: string
          remarks?: string | null
          staff_id: string
          updated_at?: string | null
        }
        Update: {
          base_amount?: number | null
          bonus?: number | null
          created_at?: string | null
          deductions?: number | null
          id?: string
          net_amount?: number | null
          paid_date?: string | null
          pay_period_from?: string
          pay_period_to?: string
          payment_status?: string
          remarks?: string | null
          staff_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_payroll_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_performance: {
        Row: {
          comments: string | null
          evaluated_at: string | null
          evaluated_by: string | null
          event_id: string | null
          id: string
          overall_rating: number | null
          punctuality_rating: number | null
          staff_id: string
          teamwork_rating: number | null
          work_quality_rating: number | null
        }
        Insert: {
          comments?: string | null
          evaluated_at?: string | null
          evaluated_by?: string | null
          event_id?: string | null
          id?: string
          overall_rating?: number | null
          punctuality_rating?: number | null
          staff_id: string
          teamwork_rating?: number | null
          work_quality_rating?: number | null
        }
        Update: {
          comments?: string | null
          evaluated_at?: string | null
          evaluated_by?: string | null
          event_id?: string | null
          id?: string
          overall_rating?: number | null
          punctuality_rating?: number | null
          staff_id?: string
          teamwork_rating?: number | null
          work_quality_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_performance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_roles: {
        Row: {
          created_at: string | null
          default_rate: number | null
          description: string | null
          id: string
          is_active: boolean | null
          rate_unit: string | null
          role_code: string
          role_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          default_rate?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          rate_unit?: string | null
          role_code: string
          role_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          default_rate?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          rate_unit?: string | null
          role_code?: string
          role_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      staff_salary_history: {
        Row: {
          created_at: string | null
          effective_date: string
          id: string
          new_salary: number
          previous_salary: number | null
          reason: string | null
          staff_id: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          effective_date?: string
          id?: string
          new_salary: number
          previous_salary?: number | null
          reason?: string | null
          staff_id: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          effective_date?: string
          id?: string
          new_salary?: number
          previous_salary?: number | null
          reason?: string | null
          staff_id?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_salary_history_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          created_at: string | null
          description: string | null
          id: string
          priority: string
          raised_by_id: string | null
          raised_by_type: string
          resolved_at: string | null
          status: string
          subject: string
          ticket_number: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          priority?: string
          raised_by_id?: string | null
          raised_by_type?: string
          resolved_at?: string | null
          status?: string
          subject: string
          ticket_number: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          priority?: string
          raised_by_id?: string | null
          raised_by_type?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      surveys: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          questions: Json | null
          survey_name: string
          survey_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          questions?: Json | null
          survey_name: string
          survey_type?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          questions?: Json | null
          survey_name?: string
          survey_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      system_logs: {
        Row: {
          created_at: string | null
          id: string
          log_level: string
          message: string
          metadata: Json | null
          source: string | null
          stack_trace: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          log_level?: string
          message: string
          metadata?: Json | null
          source?: string | null
          stack_trace?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          log_level?: string
          message?: string
          metadata?: Json | null
          source?: string | null
          stack_trace?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          role_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          role_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          role_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          created_at: string | null
          id: string
          ip_address: string | null
          login_at: string | null
          logout_at: string | null
          session_token: string | null
          status: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          ip_address?: string | null
          login_at?: string | null
          logout_at?: string | null
          session_token?: string | null
          status?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: string | null
          login_at?: string | null
          logout_at?: string | null
          session_token?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          auth_user_id: string | null
          created_at: string | null
          created_by: string | null
          department: string | null
          designation: string | null
          email: string
          employee_code: string | null
          full_name: string
          id: string
          last_login_at: string | null
          phone: string | null
          profile_photo_url: string | null
          status: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          auth_user_id?: string | null
          created_at?: string | null
          created_by?: string | null
          department?: string | null
          designation?: string | null
          email: string
          employee_code?: string | null
          full_name: string
          id?: string
          last_login_at?: string | null
          phone?: string | null
          profile_photo_url?: string | null
          status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string | null
          created_by?: string | null
          department?: string | null
          designation?: string | null
          email?: string
          employee_code?: string | null
          full_name?: string
          id?: string
          last_login_at?: string | null
          phone?: string | null
          profile_photo_url?: string | null
          status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      vendor_availability: {
        Row: {
          availability_status: string
          created_at: string | null
          date_from: string
          date_to: string
          event_id: string | null
          id: string
          remarks: string | null
          updated_at: string | null
          vendor_id: string
        }
        Insert: {
          availability_status?: string
          created_at?: string | null
          date_from: string
          date_to: string
          event_id?: string | null
          id?: string
          remarks?: string | null
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          availability_status?: string
          created_at?: string | null
          date_from?: string
          date_to?: string
          event_id?: string | null
          id?: string
          remarks?: string | null
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_availability_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_availability_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_categories: {
        Row: {
          category_code: string
          category_name: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        Insert: {
          category_code: string
          category_name: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          category_code?: string
          category_name?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      vendor_documents: {
        Row: {
          created_at: string | null
          document_name: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          file_url: string | null
          id: string
          is_verified: boolean | null
          mime_type: string | null
          updated_at: string | null
          uploaded_by: string | null
          vendor_id: string
        }
        Insert: {
          created_at?: string | null
          document_name: string
          document_type?: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_verified?: boolean | null
          mime_type?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
          vendor_id: string
        }
        Update: {
          created_at?: string | null
          document_name?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_verified?: boolean | null
          mime_type?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_documents_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_expenses: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          description: string | null
          event_vendor_id: string
          expense_date: string
          expense_type: string
          id: string
          remarks: string | null
          updated_at: string | null
          vendor_id: string
        }
        Insert: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_vendor_id: string
          expense_date?: string
          expense_type?: string
          id?: string
          remarks?: string | null
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_vendor_id?: string
          expense_date?: string
          expense_type?: string
          id?: string
          remarks?: string | null
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_expenses_event_vendor_id_fkey"
            columns: ["event_vendor_id"]
            isOneToOne: false
            referencedRelation: "event_vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_expenses_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_feedback: {
        Row: {
          comments: string | null
          communication_rating: number | null
          cost_effectiveness_rating: number | null
          created_at: string | null
          event_vendor_id: string | null
          id: string
          overall_rating: number | null
          professionalism_rating: number | null
          quality_rating: number | null
          submitted_at: string | null
          submitted_by: string | null
          timeliness_rating: number | null
          vendor_id: string
        }
        Insert: {
          comments?: string | null
          communication_rating?: number | null
          cost_effectiveness_rating?: number | null
          created_at?: string | null
          event_vendor_id?: string | null
          id?: string
          overall_rating?: number | null
          professionalism_rating?: number | null
          quality_rating?: number | null
          submitted_at?: string | null
          submitted_by?: string | null
          timeliness_rating?: number | null
          vendor_id: string
        }
        Update: {
          comments?: string | null
          communication_rating?: number | null
          cost_effectiveness_rating?: number | null
          created_at?: string | null
          event_vendor_id?: string | null
          id?: string
          overall_rating?: number | null
          professionalism_rating?: number | null
          quality_rating?: number | null
          submitted_at?: string | null
          submitted_by?: string | null
          timeliness_rating?: number | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_feedback_event_vendor_id_fkey"
            columns: ["event_vendor_id"]
            isOneToOne: false
            referencedRelation: "event_vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_feedback_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_payment_allocations: {
        Row: {
          allocated_amount: number
          created_at: string | null
          event_vendor_id: string | null
          id: string
          remarks: string | null
          updated_at: string | null
          vendor_expense_id: string | null
          vendor_payment_id: string
        }
        Insert: {
          allocated_amount: number
          created_at?: string | null
          event_vendor_id?: string | null
          id?: string
          remarks?: string | null
          updated_at?: string | null
          vendor_expense_id?: string | null
          vendor_payment_id: string
        }
        Update: {
          allocated_amount?: number
          created_at?: string | null
          event_vendor_id?: string | null
          id?: string
          remarks?: string | null
          updated_at?: string | null
          vendor_expense_id?: string | null
          vendor_payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_payment_allocations_event_vendor_id_fkey"
            columns: ["event_vendor_id"]
            isOneToOne: false
            referencedRelation: "event_vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_payment_allocations_vendor_expense_id_fkey"
            columns: ["vendor_expense_id"]
            isOneToOne: false
            referencedRelation: "vendor_expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_payment_allocations_vendor_payment_id_fkey"
            columns: ["vendor_payment_id"]
            isOneToOne: false
            referencedRelation: "vendor_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_payments: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          event_vendor_id: string | null
          id: string
          payment_date: string
          payment_method: string | null
          payment_status: string
          payment_type: string
          reference_number: string | null
          remarks: string | null
          updated_at: string | null
          vendor_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          event_vendor_id?: string | null
          id?: string
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          reference_number?: string | null
          remarks?: string | null
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          event_vendor_id?: string | null
          id?: string
          payment_date?: string
          payment_method?: string | null
          payment_status?: string
          payment_type?: string
          reference_number?: string | null
          remarks?: string | null
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_payments_event_vendor_id_fkey"
            columns: ["event_vendor_id"]
            isOneToOne: false
            referencedRelation: "event_vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_payments_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_payments_history: {
        Row: {
          change_reason: string | null
          changed_at: string | null
          changed_by: string | null
          id: string
          new_status: string
          previous_status: string | null
          vendor_payment_id: string
        }
        Insert: {
          change_reason?: string | null
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_status: string
          previous_status?: string | null
          vendor_payment_id: string
        }
        Update: {
          change_reason?: string | null
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_status?: string
          previous_status?: string | null
          vendor_payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_payments_history_vendor_payment_id_fkey"
            columns: ["vendor_payment_id"]
            isOneToOne: false
            referencedRelation: "vendor_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_services: {
        Row: {
          base_price: number | null
          category_id: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          price_unit: string | null
          service_name: string
          updated_at: string | null
          vendor_id: string
        }
        Insert: {
          base_price?: number | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          price_unit?: string | null
          service_name: string
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          base_price?: number | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          price_unit?: string | null
          service_name?: string
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "vendor_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_services_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          alternate_mobile: string | null
          average_rating: number | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_ifsc: string | null
          bank_name: string | null
          blacklist_reason: string | null
          category_id: string | null
          city: string | null
          contact_person: string | null
          country: string | null
          created_at: string | null
          created_by: string | null
          email: string | null
          gst_number: string | null
          id: string
          mobile: string
          notes: string | null
          pan_number: string | null
          postal_code: string | null
          state: string | null
          status: string
          total_business: number | null
          total_events: number | null
          updated_at: string | null
          updated_by: string | null
          vendor_code: string
          vendor_name: string
          website: string | null
          whatsapp_number: string | null
        }
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          alternate_mobile?: string | null
          average_rating?: number | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          blacklist_reason?: string | null
          category_id?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          email?: string | null
          gst_number?: string | null
          id?: string
          mobile: string
          notes?: string | null
          pan_number?: string | null
          postal_code?: string | null
          state?: string | null
          status?: string
          total_business?: number | null
          total_events?: number | null
          updated_at?: string | null
          updated_by?: string | null
          vendor_code: string
          vendor_name: string
          website?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          alternate_mobile?: string | null
          average_rating?: number | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          blacklist_reason?: string | null
          category_id?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          email?: string | null
          gst_number?: string | null
          id?: string
          mobile?: string
          notes?: string | null
          pan_number?: string | null
          postal_code?: string | null
          state?: string | null
          status?: string
          total_business?: number | null
          total_events?: number | null
          updated_at?: string | null
          updated_by?: string | null
          vendor_code?: string
          vendor_name?: string
          website?: string | null
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendors_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "vendor_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          approval_status: string
          body: string
          created_at: string | null
          id: string
          is_active: boolean | null
          placeholders: Json | null
          template_code: string
          template_name: string
          updated_at: string | null
          whatsapp_template_id: string | null
        }
        Insert: {
          approval_status?: string
          body: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          placeholders?: Json | null
          template_code: string
          template_name: string
          updated_at?: string | null
          whatsapp_template_id?: string | null
        }
        Update: {
          approval_status?: string
          body?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          placeholders?: Json | null
          template_code?: string
          template_name?: string
          updated_at?: string | null
          whatsapp_template_id?: string | null
        }
        Relationships: []
      }
      workflow_approvals: {
        Row: {
          approval_status: string
          approved_at: string | null
          approver_id: string | null
          comments: string | null
          created_at: string | null
          id: string
          reference_id: string | null
          reference_table: string | null
          workflow_id: string
          workflow_step_id: string
        }
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approver_id?: string | null
          comments?: string | null
          created_at?: string | null
          id?: string
          reference_id?: string | null
          reference_table?: string | null
          workflow_id: string
          workflow_step_id: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approver_id?: string | null
          comments?: string | null
          created_at?: string | null
          id?: string
          reference_id?: string | null
          reference_table?: string | null
          workflow_id?: string
          workflow_step_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_approvals_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_approvals_workflow_step_id_fkey"
            columns: ["workflow_step_id"]
            isOneToOne: false
            referencedRelation: "workflow_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_history: {
        Row: {
          action: string
          comments: string | null
          from_step_id: string | null
          id: string
          performed_at: string | null
          performed_by: string | null
          reference_id: string | null
          reference_table: string | null
          to_step_id: string | null
          workflow_id: string
        }
        Insert: {
          action?: string
          comments?: string | null
          from_step_id?: string | null
          id?: string
          performed_at?: string | null
          performed_by?: string | null
          reference_id?: string | null
          reference_table?: string | null
          to_step_id?: string | null
          workflow_id: string
        }
        Update: {
          action?: string
          comments?: string | null
          from_step_id?: string | null
          id?: string
          performed_at?: string | null
          performed_by?: string | null
          reference_id?: string | null
          reference_table?: string | null
          to_step_id?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_history_from_step_id_fkey"
            columns: ["from_step_id"]
            isOneToOne: false
            referencedRelation: "workflow_steps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_history_to_step_id_fkey"
            columns: ["to_step_id"]
            isOneToOne: false
            referencedRelation: "workflow_steps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_history_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_steps: {
        Row: {
          approver_role_id: string | null
          created_at: string | null
          id: string
          is_mandatory: boolean | null
          step_name: string
          step_order: number
          updated_at: string | null
          workflow_id: string
        }
        Insert: {
          approver_role_id?: string | null
          created_at?: string | null
          id?: string
          is_mandatory?: boolean | null
          step_name: string
          step_order?: number
          updated_at?: string | null
          workflow_id: string
        }
        Update: {
          approver_role_id?: string | null
          created_at?: string | null
          id?: string
          is_mandatory?: boolean | null
          step_name?: string
          step_order?: number
          updated_at?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_steps_approver_role_id_fkey"
            columns: ["approver_role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_steps_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflows: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          module_name: string | null
          updated_at: string | null
          workflow_code: string
          workflow_name: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          module_name?: string | null
          updated_at?: string | null
          workflow_code: string
          workflow_name: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          module_name?: string | null
          updated_at?: string | null
          workflow_code?: string
          workflow_name?: string
        }
        Relationships: []
      }
    }
    Views: {
      cash_flow_daily: {
        Row: {
          inflow: number | null
          net_cash_flow: number | null
          outflow: number | null
          transaction_date: string | null
        }
        Relationships: []
      }
      employee_financial_summary: {
        Row: {
          active_events: number | null
          average_rating: number | null
          completed_events: number | null
          created_at: string | null
          current_salary: number | null
          department: string | null
          designation: string | null
          employee_code: string | null
          exit_date: string | null
          full_name: string | null
          id: string | null
          incentive_earned: number | null
          incentive_paid: number | null
          incentive_pending: number | null
          join_date: string | null
          paid_amount: number | null
          pending_incentives: number | null
          pending_payment_amount: number | null
          pending_salary: number | null
          salary_frequency: string | null
          status: string | null
          total_events: number | null
          total_hours_worked: number | null
          updated_at: string | null
        }
        Relationships: []
      }
      employee_incentive_period_summary: {
        Row: {
          earned_amount: number | null
          employee_id: string | null
          paid_amount: number | null
          pending_amount: number | null
          period_month: number | null
          period_type: string | null
          period_year: number | null
        }
        Relationships: []
      }
      financial_tracking_summary: {
        Row: {
          cash_flow: number | null
          customer_outstanding: number | null
          net_profit: number | null
          operational_expenses: number | null
          paid_incentives: number | null
          paid_salaries: number | null
          revenue: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      generate_customer_code: { Args: never; Returns: string }
      generate_event_code: { Args: never; Returns: string }
      generate_vendor_code: { Args: never; Returns: string }
      revise_employee_salary: {
        Args: {
          p_effective_date: string
          p_employee_id: string
          p_new_salary: number
          p_reason: string
        }
        Returns: {
          aadhaar_number: string | null
          active_events: number
          address: string | null
          alternate_phone: string | null
          auth_user_id: string | null
          average_rating: number
          bank_account_name: string | null
          bank_account_number: string | null
          bank_ifsc: string | null
          bank_name: string | null
          city: string | null
          completed_events: number
          created_at: string
          created_by: string | null
          current_salary: number
          date_of_birth: string | null
          deleted_at: string | null
          deleted_by: string | null
          department: string | null
          designation: string | null
          email: string | null
          employee_code: string
          employment_type: string
          exit_date: string | null
          exit_reason: string | null
          final_settlement_amount: number
          full_name: string
          gender: string | null
          id: string
          is_active: boolean
          join_date: string | null
          notes: string | null
          pan_number: string | null
          pending_incentives: number
          pending_payments: number
          pending_salary: number
          phone: string | null
          photo_path: string | null
          pincode: string | null
          reporting_manager_id: string | null
          salary_frequency: string
          state: string | null
          status: string
          total_events: number
          total_hours_worked: number
          total_incentives_earned: number
          total_incentives_paid: number
          total_payments: number
          updated_at: string
          updated_by: string | null
          upi_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "employees"
          isOneToOne: true
          isSetofReturn: false
        }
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
