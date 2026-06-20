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
      api_logs: {
        Row: {
          action: string
          created_at: string
          firm_id: string | null
          id: string
          user_id: string | null
        }
        Insert: {
          action?: string
          created_at?: string
          firm_id?: string | null
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          firm_id?: string | null
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_logs_firm_id_fkey"
            columns: ["firm_id"]
            isOneToOne: false
            referencedRelation: "firms"
            referencedColumns: ["id"]
          },
        ]
      }
      apollo_enrollments: {
        Row: {
          apollo_contact_id: string | null
          emails_opened: number
          emails_replied: number
          emails_sent: number
          enrolled_at: string
          id: string
          last_synced_at: string | null
          profile_id: string
          sequence_id: string
          sequence_name: string
          status: string
        }
        Insert: {
          apollo_contact_id?: string | null
          emails_opened?: number
          emails_replied?: number
          emails_sent?: number
          enrolled_at?: string
          id?: string
          last_synced_at?: string | null
          profile_id: string
          sequence_id: string
          sequence_name: string
          status?: string
        }
        Update: {
          apollo_contact_id?: string | null
          emails_opened?: number
          emails_replied?: number
          emails_sent?: number
          enrolled_at?: string
          id?: string
          last_synced_at?: string | null
          profile_id?: string
          sequence_id?: string
          sequence_name?: string
          status?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string
          table_name: string
        }
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_statements: {
        Row: {
          beginning_nav: number | null
          contributions: number | null
          created_at: string
          distributions: number | null
          ending_nav: number | null
          file_path: string
          formidium_id: string
          fund_name: string | null
          id: string
          investor_id: string | null
          net_return: number | null
          period: string
          updated_at: string
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          beginning_nav?: number | null
          contributions?: number | null
          created_at?: string
          distributions?: number | null
          ending_nav?: number | null
          file_path: string
          formidium_id: string
          fund_name?: string | null
          id?: string
          investor_id?: string | null
          net_return?: number | null
          period: string
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          beginning_nav?: number | null
          contributions?: number | null
          created_at?: string
          distributions?: number | null
          ending_nav?: number | null
          file_path?: string
          formidium_id?: string
          fund_name?: string | null
          id?: string
          investor_id?: string | null
          net_return?: number | null
          period?: string
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_statements_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_statements_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_tax_documents: {
        Row: {
          created_at: string
          document_type: string
          file_path: string
          formidium_id: string
          id: string
          investor_id: string | null
          tax_year: number
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          document_type?: string
          file_path: string
          formidium_id: string
          id?: string
          investor_id?: string | null
          tax_year: number
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          document_type?: string
          file_path?: string
          formidium_id?: string
          id?: string
          investor_id?: string | null
          tax_year?: number
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_tax_documents_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_tax_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          allocation_pct: number
          assigned_to: string
          aum: number
          aum_display: string
          city: string
          company: string
          created_at: string
          created_by: string | null
          email: string
          full_name: string
          id: string
          investor_type: string
          notes: string | null
          opportunity_aum: number
          opportunity_aum_display: string
          phone: string
          state: string
          status: string
          updated_at: string
        }
        Insert: {
          allocation_pct?: number
          assigned_to?: string
          aum?: number
          aum_display?: string
          city?: string
          company?: string
          created_at?: string
          created_by?: string | null
          email?: string
          full_name: string
          id?: string
          investor_type?: string
          notes?: string | null
          opportunity_aum?: number
          opportunity_aum_display?: string
          phone?: string
          state?: string
          status?: string
          updated_at?: string
        }
        Update: {
          allocation_pct?: number
          assigned_to?: string
          aum?: number
          aum_display?: string
          city?: string
          company?: string
          created_at?: string
          created_by?: string | null
          email?: string
          full_name?: string
          id?: string
          investor_type?: string
          notes?: string | null
          opportunity_aum?: number
          opportunity_aum_display?: string
          phone?: string
          state?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      collateral: {
        Row: {
          category: string
          created_at: string
          description: string
          display_order: number
          generated_content: Json | null
          id: string
          native_route: string | null
          pdf_url: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string
          display_order?: number
          generated_content?: Json | null
          id?: string
          native_route?: string | null
          pdf_url?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          display_order?: number
          generated_content?: Json | null
          id?: string
          native_route?: string | null
          pdf_url?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      compliance_attestations: {
        Row: {
          attested_at: string
          id: string
          policy_key: string
          policy_title: string
          profile_id: string
        }
        Insert: {
          attested_at?: string
          id?: string
          policy_key: string
          policy_title: string
          profile_id: string
        }
        Update: {
          attested_at?: string
          id?: string
          policy_key?: string
          policy_title?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "compliance_attestations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          advisor_name: string
          amount: string
          archived_at: string | null
          archived_by: string | null
          created_at: string
          created_by: string | null
          firm_name: string
          fund: string
          id: string
          last_activity: string | null
          owner_id: string | null
          probability: number
          stage: string
          updated_at: string
        }
        Insert: {
          advisor_name: string
          amount: string
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string
          created_by?: string | null
          firm_name: string
          fund: string
          id?: string
          last_activity?: string | null
          owner_id?: string | null
          probability?: number
          stage: string
          updated_at?: string
        }
        Update: {
          advisor_name?: string
          amount?: string
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string
          created_by?: string | null
          firm_name?: string
          fund?: string
          id?: string
          last_activity?: string | null
          owner_id?: string | null
          probability?: number
          stage?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      distributions: {
        Row: {
          advisor_name: string
          created_at: string
          firm_name: string
          id: string
          product_name: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sent_at: string
          sent_by: string | null
          updated_at: string
        }
        Insert: {
          advisor_name: string
          created_at?: string
          firm_name: string
          id?: string
          product_name: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sent_at?: string
          sent_by?: string | null
          updated_at?: string
        }
        Update: {
          advisor_name?: string
          created_at?: string
          firm_name?: string
          id?: string
          product_name?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sent_at?: string
          sent_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "distributions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributions_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_drafts: {
        Row: {
          amount: string | null
          body: string | null
          context: Json | null
          created_at: string
          custom_prompt: string | null
          firm_name: string | null
          fund: string | null
          id: string
          recipient_email: string | null
          recipient_name: string | null
          stage: string | null
          subject: string | null
          tone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: string | null
          body?: string | null
          context?: Json | null
          created_at?: string
          custom_prompt?: string | null
          firm_name?: string | null
          fund?: string | null
          id?: string
          recipient_email?: string | null
          recipient_name?: string | null
          stage?: string | null
          subject?: string | null
          tone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: string | null
          body?: string | null
          context?: Json | null
          created_at?: string
          custom_prompt?: string | null
          firm_name?: string | null
          fund?: string | null
          id?: string
          recipient_email?: string | null
          recipient_name?: string | null
          stage?: string | null
          subject?: string | null
          tone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_sequence_enrollments: {
        Row: {
          apollo_contact_id: string | null
          contact_id: string
          current_step: number
          enrolled_at: string
          id: string
          sequence_id: string
          status: string
          updated_at: string
        }
        Insert: {
          apollo_contact_id?: string | null
          contact_id: string
          current_step?: number
          enrolled_at?: string
          id?: string
          sequence_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          apollo_contact_id?: string | null
          contact_id?: string
          current_step?: number
          enrolled_at?: string
          id?: string
          sequence_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sequence_enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sequence_enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      email_sequence_events: {
        Row: {
          created_at: string
          enrollment_id: string
          event_type: string
          id: string
          step_id: string
        }
        Insert: {
          created_at?: string
          enrollment_id: string
          event_type?: string
          id?: string
          step_id: string
        }
        Update: {
          created_at?: string
          enrollment_id?: string
          event_type?: string
          id?: string
          step_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sequence_events_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "email_sequence_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sequence_events_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "email_sequence_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      email_sequence_steps: {
        Row: {
          body_template: string
          created_at: string
          delay_days: number
          id: string
          sequence_id: string
          step_order: number
          subject: string
          updated_at: string
        }
        Insert: {
          body_template?: string
          created_at?: string
          delay_days?: number
          id?: string
          sequence_id: string
          step_order?: number
          subject?: string
          updated_at?: string
        }
        Update: {
          body_template?: string
          created_at?: string
          delay_days?: number
          id?: string
          sequence_id?: string
          step_order?: number
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sequence_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      email_sequences: {
        Row: {
          apollo_sequence_id: string | null
          created_at: string
          created_by: string | null
          description: string
          id: string
          name: string
          status: string
          updated_at: string
        }
        Insert: {
          apollo_sequence_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          apollo_sequence_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sequences_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          email_style: string
          id: string
          item_key: string
          name: string
          subject: string
          updated_at: string
        }
        Insert: {
          body?: string
          created_at?: string
          created_by?: string | null
          email_style?: string
          id?: string
          item_key: string
          name?: string
          subject?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          email_style?: string
          id?: string
          item_key?: string
          name?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_offices: {
        Row: {
          allocation_pct: number
          aum: number
          aum_display: string
          city: string
          created_at: string
          created_by: string | null
          email: string
          id: string
          notes: string | null
          office_name: string
          opportunity_aum: number
          opportunity_aum_display: string
          phone: string
          primary_contact: string
          state: string
          status: string
          updated_at: string
        }
        Insert: {
          allocation_pct?: number
          aum?: number
          aum_display?: string
          city?: string
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          notes?: string | null
          office_name: string
          opportunity_aum?: number
          opportunity_aum_display?: string
          phone?: string
          primary_contact?: string
          state?: string
          status?: string
          updated_at?: string
        }
        Update: {
          allocation_pct?: number
          aum?: number
          aum_display?: string
          city?: string
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          notes?: string | null
          office_name?: string
          opportunity_aum?: number
          opportunity_aum_display?: string
          phone?: string
          primary_contact?: string
          state?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_offices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      firm_executives: {
        Row: {
          created_at: string
          department: string | null
          email: string | null
          firm_id: string
          full_name: string
          id: string
          linkedin_url: string | null
          photo_url: string | null
          seniority: string | null
          source: string
          title: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          email?: string | null
          firm_id: string
          full_name: string
          id?: string
          linkedin_url?: string | null
          photo_url?: string | null
          seniority?: string | null
          source?: string
          title?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          email?: string | null
          firm_id?: string
          full_name?: string
          id?: string
          linkedin_url?: string | null
          photo_url?: string | null
          seniority?: string | null
          source?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "firm_executives_firm_id_fkey"
            columns: ["firm_id"]
            isOneToOne: false
            referencedRelation: "firms"
            referencedColumns: ["id"]
          },
        ]
      }
      firm_intel: {
        Row: {
          analyzed_at: string
          blog_posts_analyzed: number | null
          created_at: string
          executives_found: number | null
          firm_id: string
          id: string
          investment_committee: string | null
          kpc_hook: string | null
          lead_score: number | null
          mentions_passive_only: boolean | null
          mentions_private_credit: boolean | null
          perplexity_summary: string | null
          raw_analysis: string | null
          recent_sentiment: string | null
          red_flags: string | null
          sec_crd: string | null
          sec_num_accounts: number | null
          sec_registration_status: string | null
          stance: string | null
          target_urls_scraped: string[] | null
          updated_at: string
          uses_alternatives: boolean | null
        }
        Insert: {
          analyzed_at?: string
          blog_posts_analyzed?: number | null
          created_at?: string
          executives_found?: number | null
          firm_id: string
          id?: string
          investment_committee?: string | null
          kpc_hook?: string | null
          lead_score?: number | null
          mentions_passive_only?: boolean | null
          mentions_private_credit?: boolean | null
          perplexity_summary?: string | null
          raw_analysis?: string | null
          recent_sentiment?: string | null
          red_flags?: string | null
          sec_crd?: string | null
          sec_num_accounts?: number | null
          sec_registration_status?: string | null
          stance?: string | null
          target_urls_scraped?: string[] | null
          updated_at?: string
          uses_alternatives?: boolean | null
        }
        Update: {
          analyzed_at?: string
          blog_posts_analyzed?: number | null
          created_at?: string
          executives_found?: number | null
          firm_id?: string
          id?: string
          investment_committee?: string | null
          kpc_hook?: string | null
          lead_score?: number | null
          mentions_passive_only?: boolean | null
          mentions_private_credit?: boolean | null
          perplexity_summary?: string | null
          raw_analysis?: string | null
          recent_sentiment?: string | null
          red_flags?: string | null
          sec_crd?: string | null
          sec_num_accounts?: number | null
          sec_registration_status?: string | null
          stance?: string | null
          target_urls_scraped?: string[] | null
          updated_at?: string
          uses_alternatives?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "firm_intel_firm_id_fkey"
            columns: ["firm_id"]
            isOneToOne: true
            referencedRelation: "firms"
            referencedColumns: ["id"]
          },
        ]
      }
      firms: {
        Row: {
          adv_notes: string | null
          advisor_count: number
          allocation_pct: number
          alts_exposure: string | null
          aum: number
          aum_display: string
          city: string
          crd: string
          created_at: string
          created_by: string | null
          custodian: string
          description: string | null
          employee_count: number | null
          hubspot_id: string | null
          hubspot_synced_at: string | null
          id: string
          industry: string | null
          last_contacted: string | null
          linkedin_url: string | null
          name: string
          num_clients: string | null
          opportunity_aum: number
          opportunity_aum_display: string
          owner_id: string | null
          state: string
          status: string
          tier: number
          updated_at: string
          website: string | null
        }
        Insert: {
          adv_notes?: string | null
          advisor_count?: number
          allocation_pct?: number
          alts_exposure?: string | null
          aum?: number
          aum_display?: string
          city?: string
          crd?: string
          created_at?: string
          created_by?: string | null
          custodian?: string
          description?: string | null
          employee_count?: number | null
          hubspot_id?: string | null
          hubspot_synced_at?: string | null
          id?: string
          industry?: string | null
          last_contacted?: string | null
          linkedin_url?: string | null
          name: string
          num_clients?: string | null
          opportunity_aum?: number
          opportunity_aum_display?: string
          owner_id?: string | null
          state?: string
          status?: string
          tier?: number
          updated_at?: string
          website?: string | null
        }
        Update: {
          adv_notes?: string | null
          advisor_count?: number
          allocation_pct?: number
          alts_exposure?: string | null
          aum?: number
          aum_display?: string
          city?: string
          crd?: string
          created_at?: string
          created_by?: string | null
          custodian?: string
          description?: string | null
          employee_count?: number | null
          hubspot_id?: string | null
          hubspot_synced_at?: string | null
          id?: string
          industry?: string | null
          last_contacted?: string | null
          linkedin_url?: string | null
          name?: string
          num_clients?: string | null
          opportunity_aum?: number
          opportunity_aum_display?: string
          owner_id?: string | null
          state?: string
          status?: string
          tier?: number
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "firms_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "firms_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_up_tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          delivery_id: string
          done: boolean
          due_date: string
          id: string
          note: string
          recipient_email: string
          recipient_name: string
          sender_profile_id: string | null
          trigger_type: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          delivery_id: string
          done?: boolean
          due_date: string
          id?: string
          note: string
          recipient_email: string
          recipient_name: string
          sender_profile_id?: string | null
          trigger_type?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          delivery_id?: string
          done?: boolean
          due_date?: string
          id?: string
          note?: string
          recipient_email?: string
          recipient_name?: string
          sender_profile_id?: string | null
          trigger_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_up_tasks_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "fund_update_deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_up_tasks_sender_profile_id_fkey"
            columns: ["sender_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fund_reports: {
        Row: {
          annualized_itd: number | null
          audio_duration: string | null
          audio_url: string | null
          created_at: string
          created_by: string | null
          display_name: string
          id: string
          inception: string | null
          minimum: string | null
          slug: string
          status: string
          strategy_aum: string | null
          subtitle: string | null
          total_invested: number | null
          updated_at: string
        }
        Insert: {
          annualized_itd?: number | null
          audio_duration?: string | null
          audio_url?: string | null
          created_at?: string
          created_by?: string | null
          display_name: string
          id?: string
          inception?: string | null
          minimum?: string | null
          slug: string
          status?: string
          strategy_aum?: string | null
          subtitle?: string | null
          total_invested?: number | null
          updated_at?: string
        }
        Update: {
          annualized_itd?: number | null
          audio_duration?: string | null
          audio_url?: string | null
          created_at?: string
          created_by?: string | null
          display_name?: string
          id?: string
          inception?: string | null
          minimum?: string | null
          slug?: string
          status?: string
          strategy_aum?: string | null
          subtitle?: string | null
          total_invested?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fund_reports_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fund_update_deliveries: {
        Row: {
          bounced_at: string | null
          click_count: number
          clicked_at: string | null
          created_at: string
          created_by: string | null
          email_status: string | null
          fund_report_id: string | null
          generated_intro: string | null
          id: string
          note: string | null
          open_count: number
          opened_at: string | null
          recipient_email: string
          recipient_name: string
          resend_message_id: string | null
          status: string
        }
        Insert: {
          bounced_at?: string | null
          click_count?: number
          clicked_at?: string | null
          created_at?: string
          created_by?: string | null
          email_status?: string | null
          fund_report_id?: string | null
          generated_intro?: string | null
          id?: string
          note?: string | null
          open_count?: number
          opened_at?: string | null
          recipient_email: string
          recipient_name: string
          resend_message_id?: string | null
          status?: string
        }
        Update: {
          bounced_at?: string | null
          click_count?: number
          clicked_at?: string | null
          created_at?: string
          created_by?: string | null
          email_status?: string | null
          fund_report_id?: string | null
          generated_intro?: string | null
          id?: string
          note?: string | null
          open_count?: number
          opened_at?: string | null
          recipient_email?: string
          recipient_name?: string
          resend_message_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "fund_update_deliveries_fund_report_id_fkey"
            columns: ["fund_report_id"]
            isOneToOne: false
            referencedRelation: "fund_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      fund_update_share_links: {
        Row: {
          created_at: string
          delivery_id: string
          expires_at: string
          id: string
          share_url: string
          token: string
        }
        Insert: {
          created_at?: string
          delivery_id: string
          expires_at: string
          id?: string
          share_url: string
          token: string
        }
        Update: {
          created_at?: string
          delivery_id?: string
          expires_at?: string
          id?: string
          share_url?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "fund_update_share_links_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "fund_update_deliveries"
            referencedColumns: ["id"]
          },
        ]
      }
      historical_context: {
        Row: {
          body: string | null
          created_at: string
          created_by: string | null
          entry_type: string
          firm_id: string | null
          id: string
          metadata: Json | null
          profile_id: string | null
          recipient_email: string | null
          recipient_name: string | null
          source: string
          subject: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          entry_type: string
          firm_id?: string | null
          id?: string
          metadata?: Json | null
          profile_id?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          source?: string
          subject?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          entry_type?: string
          firm_id?: string | null
          id?: string
          metadata?: Json | null
          profile_id?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          source?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historical_context_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historical_context_firm_id_fkey"
            columns: ["firm_id"]
            isOneToOne: false
            referencedRelation: "firms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historical_context_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_allocations: {
        Row: {
          allocation_pct: number
          created_at: string
          display_order: number
          est_balance: number | null
          fund_portfolio: string
          id: string
          investor_id: string
          mtd_return: number | null
          statement_id: string
          ytd_return: number | null
        }
        Insert: {
          allocation_pct?: number
          created_at?: string
          display_order?: number
          est_balance?: number | null
          fund_portfolio: string
          id?: string
          investor_id: string
          mtd_return?: number | null
          statement_id: string
          ytd_return?: number | null
        }
        Update: {
          allocation_pct?: number
          created_at?: string
          display_order?: number
          est_balance?: number | null
          fund_portfolio?: string
          id?: string
          investor_id?: string
          mtd_return?: number | null
          statement_id?: string
          ytd_return?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_allocations_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_allocations_statement_id_fkey"
            columns: ["statement_id"]
            isOneToOne: false
            referencedRelation: "client_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      investors: {
        Row: {
          address: string | null
          advisor_id: string | null
          aum: number
          aum_display: string
          created_at: string
          created_by: string | null
          email: string
          firm_id: string | null
          formidium_id: string | null
          full_name: string
          id: string
          investor_type: Database["public"]["Enums"]["investor_type"]
          notes: string | null
          owner_id: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          advisor_id?: string | null
          aum?: number
          aum_display?: string
          created_at?: string
          created_by?: string | null
          email?: string
          firm_id?: string | null
          formidium_id?: string | null
          full_name: string
          id?: string
          investor_type?: Database["public"]["Enums"]["investor_type"]
          notes?: string | null
          owner_id?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          advisor_id?: string | null
          aum?: number
          aum_display?: string
          created_at?: string
          created_by?: string | null
          email?: string
          firm_id?: string | null
          formidium_id?: string | null
          full_name?: string
          id?: string
          investor_type?: Database["public"]["Enums"]["investor_type"]
          notes?: string | null
          owner_id?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investors_advisor_id_fkey"
            columns: ["advisor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investors_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investors_firm_id_fkey"
            columns: ["firm_id"]
            isOneToOne: false
            referencedRelation: "firms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investors_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kpc_news: {
        Row: {
          audience: string
          body: string
          category: string
          created_at: string
          created_by: string | null
          icon_key: string
          id: string
          pinned: boolean
          title: string
          updated_at: string
        }
        Insert: {
          audience?: string
          body?: string
          category?: string
          created_at?: string
          created_by?: string | null
          icon_key?: string
          id?: string
          pinned?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string
          body?: string
          category?: string
          created_at?: string
          created_by?: string | null
          icon_key?: string
          id?: string
          pinned?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpc_news_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          approved_at: string | null
          calendar_event_id: string | null
          category: string
          company: string | null
          created_at: string | null
          dnc_status: string | null
          email: string | null
          estimated_net_worth: number | null
          follow_up_due_at: string | null
          full_name: string
          id: string
          investor_tier: string | null
          is_qualified_client: boolean | null
          last_enriched_at: string | null
          nurtured_at: string | null
          outreach_disclosure_sent: boolean | null
          sequence_started_at: string | null
          signal_reason: string | null
          signal_status: string
          source_link: string | null
          source_name: string | null
        }
        Insert: {
          approved_at?: string | null
          calendar_event_id?: string | null
          category?: string
          company?: string | null
          created_at?: string | null
          dnc_status?: string | null
          email?: string | null
          estimated_net_worth?: number | null
          follow_up_due_at?: string | null
          full_name: string
          id?: string
          investor_tier?: string | null
          is_qualified_client?: boolean | null
          last_enriched_at?: string | null
          nurtured_at?: string | null
          outreach_disclosure_sent?: boolean | null
          sequence_started_at?: string | null
          signal_reason?: string | null
          signal_status?: string
          source_link?: string | null
          source_name?: string | null
        }
        Update: {
          approved_at?: string | null
          calendar_event_id?: string | null
          category?: string
          company?: string | null
          created_at?: string | null
          dnc_status?: string | null
          email?: string | null
          estimated_net_worth?: number | null
          follow_up_due_at?: string | null
          full_name?: string
          id?: string
          investor_tier?: string | null
          is_qualified_client?: boolean | null
          last_enriched_at?: string | null
          nurtured_at?: string | null
          outreach_disclosure_sent?: boolean | null
          sequence_started_at?: string | null
          signal_reason?: string | null
          signal_status?: string
          source_link?: string | null
          source_name?: string | null
        }
        Relationships: []
      }
      model_portfolio_allocations: {
        Row: {
          allocation_pct: number
          category: string
          created_at: string
          display_order: number
          fund_name: string
          id: string
          model_portfolio_id: string
          strategy_slug: string
          target_return: string
        }
        Insert: {
          allocation_pct: number
          category: string
          created_at?: string
          display_order?: number
          fund_name: string
          id?: string
          model_portfolio_id: string
          strategy_slug: string
          target_return: string
        }
        Update: {
          allocation_pct?: number
          category?: string
          created_at?: string
          display_order?: number
          fund_name?: string
          id?: string
          model_portfolio_id?: string
          strategy_slug?: string
          target_return?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_portfolio_allocations_model_portfolio_id_fkey"
            columns: ["model_portfolio_id"]
            isOneToOne: false
            referencedRelation: "model_portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      model_portfolios: {
        Row: {
          created_at: string
          description: string
          display_order: number
          icon_key: string
          id: string
          name: string
          pdf_url: string | null
          portfolio_fit: string[]
          risk_level: string
          slug: string
          status: string
          target_return: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string
          display_order?: number
          icon_key?: string
          id?: string
          name: string
          pdf_url?: string | null
          portfolio_fit?: string[]
          risk_level: string
          slug: string
          status?: string
          target_return: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          icon_key?: string
          id?: string
          name?: string
          pdf_url?: string | null
          portfolio_fit?: string[]
          risk_level?: string
          slug?: string
          status?: string
          target_return?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_initials: string
          bio: string | null
          city: string
          contact_type: Database["public"]["Enums"]["contact_type"]
          crd: string | null
          created_at: string
          data_visibility: string
          email: string
          enriched_at: string | null
          firm_aum: string | null
          firm_id: string | null
          firm_strategy: string | null
          firm_website: string | null
          full_name: string
          has_signed_manual: boolean
          hubspot_id: string | null
          hubspot_synced_at: string | null
          id: string
          job_title: string | null
          linkedin_url: string | null
          location: string | null
          net_worth: number | null
          office_address: string | null
          onboarding_completed: boolean
          owner_id: string | null
          phone: string | null
          photo_url: string | null
          role: string
          source_metadata: Json | null
          state: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          avatar_initials?: string
          bio?: string | null
          city?: string
          contact_type?: Database["public"]["Enums"]["contact_type"]
          crd?: string | null
          created_at?: string
          data_visibility?: string
          email: string
          enriched_at?: string | null
          firm_aum?: string | null
          firm_id?: string | null
          firm_strategy?: string | null
          firm_website?: string | null
          full_name: string
          has_signed_manual?: boolean
          hubspot_id?: string | null
          hubspot_synced_at?: string | null
          id?: string
          job_title?: string | null
          linkedin_url?: string | null
          location?: string | null
          net_worth?: number | null
          office_address?: string | null
          onboarding_completed?: boolean
          owner_id?: string | null
          phone?: string | null
          photo_url?: string | null
          role?: string
          source_metadata?: Json | null
          state?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avatar_initials?: string
          bio?: string | null
          city?: string
          contact_type?: Database["public"]["Enums"]["contact_type"]
          crd?: string | null
          created_at?: string
          data_visibility?: string
          email?: string
          enriched_at?: string | null
          firm_aum?: string | null
          firm_id?: string | null
          firm_strategy?: string | null
          firm_website?: string | null
          full_name?: string
          has_signed_manual?: boolean
          hubspot_id?: string | null
          hubspot_synced_at?: string | null
          id?: string
          job_title?: string | null
          linkedin_url?: string | null
          location?: string | null
          net_worth?: number | null
          office_address?: string | null
          onboarding_completed?: boolean
          owner_id?: string | null
          phone?: string | null
          photo_url?: string | null
          role?: string
          source_metadata?: Json | null
          state?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_firm_id_fkey"
            columns: ["firm_id"]
            isOneToOne: false
            referencedRelation: "firms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_advance_deal_on_engagement: {
        Args: { _event_type?: string; _recipient_email: string }
        Returns: undefined
      }
      auto_create_prospecting_deal: {
        Args: {
          _advisor_email?: string
          _advisor_name: string
          _firm_name: string
          _fund?: string
        }
        Returns: string
      }
      increment_click_count: {
        Args: { clicked_timestamp: string; delivery_id: string }
        Returns: undefined
      }
      increment_open_count: {
        Args: { delivery_id: string; opened_timestamp: string }
        Returns: undefined
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_superuser: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      contact_type:
        | "ria_advisor"
        | "lp_investor"
        | "fund_contact"
        | "service_provider"
        | "wealth_advisor"
        | "prospect_advisor"
        | "family_office"
        | "friend_of_firm"
      investor_type: "direct" | "advised"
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
    Enums: {
      contact_type: [
        "ria_advisor",
        "lp_investor",
        "fund_contact",
        "service_provider",
        "wealth_advisor",
        "prospect_advisor",
        "family_office",
        "friend_of_firm",
      ],
      investor_type: ["direct", "advised"],
    },
  },
} as const
