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
      activity_likes: {
        Row: {
          activity_type: string
          created_at: string
          id: string
          liker_id: string
          source_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          created_at?: string
          id?: string
          liker_id: string
          source_id: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          id?: string
          liker_id?: string
          source_id?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          created_at: string | null
          dismissed: boolean | null
          event_id: string | null
          id: string
          message: string
          recurrence_group_id: string | null
          snoozed_until: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          dismissed?: boolean | null
          event_id?: string | null
          id?: string
          message: string
          recurrence_group_id?: string | null
          snoozed_until?: string | null
          title: string
          type: string
        }
        Update: {
          created_at?: string | null
          dismissed?: boolean | null
          event_id?: string | null
          id?: string
          message?: string
          recurrence_group_id?: string | null
          snoozed_until?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      attendees: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          author_id: string
          body: string | null
          created_at: string
          expires_at: string | null
          flag_reason: string | null
          flagged: boolean
          id: string
          image_url: string | null
          is_paid: boolean
          neighborhood: string
          post_type: string
          rejection_note: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sextant: string
          status: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body?: string | null
          created_at?: string
          expires_at?: string | null
          flag_reason?: string | null
          flagged?: boolean
          id?: string
          image_url?: string | null
          is_paid?: boolean
          neighborhood: string
          post_type?: string
          rejection_note?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sextant: string
          status?: string
          title?: string | null
        }
        Update: {
          author_id?: string
          body?: string | null
          created_at?: string
          expires_at?: string | null
          flag_reason?: string | null
          flagged?: boolean
          id?: string
          image_url?: string | null
          is_paid?: boolean
          neighborhood?: string
          post_type?: string
          rejection_note?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sextant?: string
          status?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_posts_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_match_calls: {
        Row: {
          called_at: string
          hash_count: number
          id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          called_at?: string
          hash_count: number
          id?: number
          user_id: string
        }
        Update: {
          called_at?: string
          hash_count?: number
          id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_match_calls_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          admin_notes: string | null
          created_at: string
          id: string
          notes: string | null
          reason: string
          reporter_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_id: string
          target_kind: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          reason: string
          reporter_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_id: string
          target_kind: string
          target_user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          reason?: string
          reporter_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_id?: string
          target_kind?: string
          target_user_id?: string
        }
        Relationships: []
      }
      conversation_members: {
        Row: {
          conversation_id: string
          deleted_at: string | null
          joined_at: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          deleted_at?: string | null
          joined_at?: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          deleted_at?: string | null
          joined_at?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by: string | null
          id: string
          last_message_at: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_message_at?: string
          name?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_message_at?: string
          name?: string | null
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          created_at: string
          device_name: string | null
          id: string
          last_seen_at: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_name?: string | null
          id?: string
          last_seen_at?: string
          platform: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_name?: string | null
          id?: string
          last_seen_at?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      event_artists: {
        Row: {
          artist_id: string
          event_id: string
          id: string
          requested_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          track_url: string | null
        }
        ComputedFields: never
        Insert: {
          artist_id: string
          event_id: string
          id?: string
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          track_url?: string | null
        }
        Update: {
          artist_id?: string
          event_id?: string
          id?: string
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          track_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_artists_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_artists_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_artists_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_likes: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_likes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_views: {
        Row: {
          event_id: string
          id: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          event_id?: string
          id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_views_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_wall_posts: {
        Row: {
          body: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_id: string
          id: string
          image_url: string | null
          is_venue_post: boolean
          like_count: number
          media_height: number | null
          media_source_id: string | null
          media_type: string | null
          media_url: string | null
          media_width: number | null
          parent_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          event_id: string
          id?: string
          image_url?: string | null
          is_venue_post?: boolean
          like_count?: number
          media_height?: number | null
          media_source_id?: string | null
          media_type?: string | null
          media_url?: string | null
          media_width?: number | null
          parent_id?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          event_id?: string
          id?: string
          image_url?: string | null
          is_venue_post?: boolean
          like_count?: number
          media_height?: number | null
          media_source_id?: string | null
          media_type?: string | null
          media_url?: string | null
          media_width?: number | null
          parent_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_wall_posts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_wall_posts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "event_wall_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_wall_posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          address: string | null
          ai_confidence: number | null
          artist_name: string | null
          cancelled: boolean
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          description_breaks: boolean
          ends_at: string | null
          fill_frame: boolean | null
          flag_note: string | null
          focal_x: number | null
          focal_y: number | null
          id: string
          is_holiday: boolean
          is_recurring: boolean
          like_count: number
          lineup: string[] | null
          location_lat: number | null
          location_lng: number | null
          neighborhood: string | null
          passed_review: boolean
          poster_offset_x: number | null
          poster_offset_y: number | null
          poster_url: string | null
          recurrence_frequency: string | null
          recurrence_group_id: string | null
          recurrence_rule: string | null
          rejection_note: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          show_times: string[] | null
          sold_out: boolean
          sold_out_report_count: number
          source_url: string | null
          starts_at: string
          status: string
          time_tbd: boolean
          title: string
          title_kind: string | null
          trending_score: number
          venue_id: string | null
          view_count: number
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          ai_confidence?: number | null
          artist_name?: string | null
          cancelled?: boolean
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_breaks?: boolean
          ends_at?: string | null
          fill_frame?: boolean | null
          flag_note?: string | null
          focal_x?: number | null
          focal_y?: number | null
          id?: string
          is_holiday?: boolean
          is_recurring?: boolean
          like_count?: number
          lineup?: string[] | null
          location_lat?: number | null
          location_lng?: number | null
          neighborhood?: string | null
          passed_review?: boolean
          poster_offset_x?: number | null
          poster_offset_y?: number | null
          poster_url?: string | null
          recurrence_frequency?: string | null
          recurrence_group_id?: string | null
          recurrence_rule?: string | null
          rejection_note?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          show_times?: string[] | null
          sold_out?: boolean
          sold_out_report_count?: number
          source_url?: string | null
          starts_at: string
          status?: string
          time_tbd?: boolean
          title: string
          title_kind?: string | null
          trending_score?: number
          venue_id?: string | null
          view_count?: number
        }
        Update: {
          address?: string | null
          ai_confidence?: number | null
          artist_name?: string | null
          cancelled?: boolean
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_breaks?: boolean
          ends_at?: string | null
          fill_frame?: boolean | null
          flag_note?: string | null
          focal_x?: number | null
          focal_y?: number | null
          id?: string
          is_holiday?: boolean
          is_recurring?: boolean
          like_count?: number
          lineup?: string[] | null
          location_lat?: number | null
          location_lng?: number | null
          neighborhood?: string | null
          passed_review?: boolean
          poster_offset_x?: number | null
          poster_offset_y?: number | null
          poster_url?: string | null
          recurrence_frequency?: string | null
          recurrence_group_id?: string | null
          recurrence_rule?: string | null
          rejection_note?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          show_times?: string[] | null
          sold_out?: boolean
          sold_out_report_count?: number
          source_url?: string | null
          starts_at?: string
          status?: string
          time_tbd?: boolean
          title?: string
          title_kind?: string | null
          trending_score?: number
          venue_id?: string | null
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          accepted_at: string | null
          created_at: string
          follower_id: string
          following_id: string
          id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
          status?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ingest_orphans: {
        Row: {
          artist_name: string | null
          category: string | null
          confidence: number | null
          created_at: string | null
          created_by: string | null
          description: string | null
          event_url: string | null
          extra_dates: NonNullable<Json>
          id: string
          image_url: string | null
          lineup: string[] | null
          linked_event_id: string | null
          linked_venue_id: string | null
          raw_venue_address: string | null
          raw_venue_name: string | null
          raw_venue_website: string | null
          sold_out: boolean | null
          source_url: string | null
          starts_at: string
          status: string
          title: string
          title_kind: string | null
        }
        ComputedFields: never
        Insert: {
          artist_name?: string | null
          category?: string | null
          confidence?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_url?: string | null
          extra_dates?: NonNullable<Json>
          id?: string
          image_url?: string | null
          lineup?: string[] | null
          linked_event_id?: string | null
          linked_venue_id?: string | null
          raw_venue_address?: string | null
          raw_venue_name?: string | null
          raw_venue_website?: string | null
          sold_out?: boolean | null
          source_url?: string | null
          starts_at: string
          status?: string
          title: string
          title_kind?: string | null
        }
        Update: {
          artist_name?: string | null
          category?: string | null
          confidence?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_url?: string | null
          extra_dates?: NonNullable<Json>
          id?: string
          image_url?: string | null
          lineup?: string[] | null
          linked_event_id?: string | null
          linked_venue_id?: string | null
          raw_venue_address?: string | null
          raw_venue_name?: string | null
          raw_venue_website?: string | null
          sold_out?: boolean | null
          source_url?: string | null
          starts_at?: string
          status?: string
          title?: string
          title_kind?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingest_orphans_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          event_id: string | null
          id: string
          media_height: number | null
          media_source_id: string | null
          media_type: string | null
          media_url: string | null
          media_width: number | null
          message_type: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          event_id?: string | null
          id?: string
          media_height?: number | null
          media_source_id?: string | null
          media_type?: string | null
          media_url?: string | null
          media_width?: number | null
          message_type?: string
          sender_id: string
        }
        Update: {
          body?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          event_id?: string | null
          id?: string
          media_height?: number | null
          media_source_id?: string | null
          media_type?: string | null
          media_url?: string | null
          media_width?: number | null
          message_type?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      metrics_daily: {
        Row: {
          active_devices_30d: number | null
          active_devices_7d: number | null
          active_users_7d: number | null
          captured_at: string
          day: string
          devices_android: number | null
          devices_ios: number | null
          devices_total: number | null
          downloads_android: number | null
          downloads_fetched_at: string | null
          downloads_ios: number | null
          events_added: number
          events_pending: number
          events_published_total: number
          events_upcoming: number
          events_with_poster: number
          follows: number
          likes: number
          neighborhoods_covered: number
          orphans_open: number
          posts: number
          profiles_total: number
          redownloads_ios: number | null
          rsvps: number
          signups: number
          updates_ios: number | null
          venues_missing_coords: number
          venues_total: number
          venues_with_upcoming: number
          viewers: number
          viewers_7d: number
          views: number
        }
        ComputedFields: never
        Insert: {
          active_devices_30d?: number | null
          active_devices_7d?: number | null
          active_users_7d?: number | null
          captured_at?: string
          day: string
          devices_android?: number | null
          devices_ios?: number | null
          devices_total?: number | null
          downloads_android?: number | null
          downloads_fetched_at?: string | null
          downloads_ios?: number | null
          events_added?: number
          events_pending?: number
          events_published_total?: number
          events_upcoming?: number
          events_with_poster?: number
          follows?: number
          likes?: number
          neighborhoods_covered?: number
          orphans_open?: number
          posts?: number
          profiles_total?: number
          redownloads_ios?: number | null
          rsvps?: number
          signups?: number
          updates_ios?: number | null
          venues_missing_coords?: number
          venues_total?: number
          venues_with_upcoming?: number
          viewers?: number
          viewers_7d?: number
          views?: number
        }
        Update: {
          active_devices_30d?: number | null
          active_devices_7d?: number | null
          active_users_7d?: number | null
          captured_at?: string
          day?: string
          devices_android?: number | null
          devices_ios?: number | null
          devices_total?: number | null
          downloads_android?: number | null
          downloads_fetched_at?: string | null
          downloads_ios?: number | null
          events_added?: number
          events_pending?: number
          events_published_total?: number
          events_upcoming?: number
          events_with_poster?: number
          follows?: number
          likes?: number
          neighborhoods_covered?: number
          orphans_open?: number
          posts?: number
          profiles_total?: number
          redownloads_ios?: number | null
          rsvps?: number
          signups?: number
          updates_ios?: number | null
          venues_missing_coords?: number
          venues_total?: number
          venues_with_upcoming?: number
          viewers?: number
          viewers_7d?: number
          views?: number
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body_preview: string | null
          created_at: string
          id: string
          kind: string
          read_at: string | null
          recipient_id: string
          sender_id: string | null
          target_community_post_id: string | null
          target_conversation_id: string | null
          target_event_id: string | null
          target_post_id: string | null
        }
        ComputedFields: never
        Insert: {
          body_preview?: string | null
          created_at?: string
          id?: string
          kind: string
          read_at?: string | null
          recipient_id: string
          sender_id?: string | null
          target_community_post_id?: string | null
          target_conversation_id?: string | null
          target_event_id?: string | null
          target_post_id?: string | null
        }
        Update: {
          body_preview?: string | null
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string | null
          target_community_post_id?: string | null
          target_conversation_id?: string | null
          target_event_id?: string | null
          target_post_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_target_community_post_id_fkey"
            columns: ["target_community_post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_target_conversation_id_fkey"
            columns: ["target_conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_target_event_id_fkey"
            columns: ["target_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_target_post_id_fkey"
            columns: ["target_post_id"]
            isOneToOne: false
            referencedRelation: "event_wall_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "event_wall_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: string
          avatar_diamond_url: string | null
          avatar_full_url: string | null
          avatar_url: string | null
          banner_focal_y: number
          banner_url: string | null
          bio: string | null
          created_at: string
          email_hash: string | null
          home_neighborhood: string | null
          home_sextant: string | null
          id: string
          interests: string[]
          is_admin: boolean
          is_ingester: boolean
          is_official: boolean
          is_public: boolean
          is_suspended: boolean
          music_embed_url: string | null
          pending_account_type: string | null
          phone_hash: string | null
          show_social_publicly: boolean
          username: string | null
          username_ci: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          avatar_diamond_url?: string | null
          avatar_full_url?: string | null
          avatar_url?: string | null
          banner_focal_y?: number
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          email_hash?: string | null
          home_neighborhood?: string | null
          home_sextant?: string | null
          id: string
          interests?: string[]
          is_admin?: boolean
          is_ingester?: boolean
          is_official?: boolean
          is_public?: boolean
          is_suspended?: boolean
          music_embed_url?: string | null
          pending_account_type?: string | null
          phone_hash?: string | null
          show_social_publicly?: boolean
          username?: string | null
          username_ci?: never
          venue_id?: string | null
        }
        Update: {
          account_type?: string
          avatar_diamond_url?: string | null
          avatar_full_url?: string | null
          avatar_url?: string | null
          banner_focal_y?: number
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          email_hash?: string | null
          home_neighborhood?: string | null
          home_sextant?: string | null
          id?: string
          interests?: string[]
          is_admin?: boolean
          is_ingester?: boolean
          is_official?: boolean
          is_public?: boolean
          is_suspended?: boolean
          music_embed_url?: string | null
          pending_account_type?: string | null
          phone_hash?: string | null
          show_social_publicly?: boolean
          username?: string | null
          username_ci?: never
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      show_alert_subscriptions: {
        Row: {
          account_id: string
          created_at: string
          id: string
          subscriber_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          subscriber_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          subscriber_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "show_alert_subscriptions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "show_alert_subscriptions_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_visits: {
        Row: {
          created_at: string
          device: string | null
          id: number
          path: string
          platform: string
          referrer_host: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string | null
          id?: never
          path: string
          platform: string
          referrer_host?: string | null
          session_id: string
        }
        Update: {
          created_at?: string
          device?: string | null
          id?: never
          path?: string
          platform?: string
          referrer_host?: string | null
          session_id?: string
        }
        Relationships: []
      }
      sold_out_reports: {
        Row: {
          created_at: string | null
          event_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sold_out_reports_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      splash_images: {
        Row: {
          active: boolean
          created_at: string
          id: string
          is_bundled: boolean
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          is_bundled?: boolean
          url: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          is_bundled?: boolean
          url?: string
        }
        Relationships: []
      }
      staff_chat_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_chat_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_shifts: {
        Row: {
          clock_in: string
          clock_out: string | null
          created_at: string
          id: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          clock_in?: string
          clock_out?: string | null
          created_at?: string
          id?: string
          worker_id: string
        }
        Update: {
          clock_in?: string
          clock_out?: string | null
          created_at?: string
          id?: string
          worker_id?: string
        }
        Relationships: []
      }
      staff_venue_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          venue_id: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          venue_id: string
          worker_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          venue_id?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_venue_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_venue_assignments_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_venue_assignments_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_venue_checkoff: {
        Row: {
          checked_at: string
          venue_id: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          venue_id: string
          worker_id: string
        }
        Update: {
          checked_at?: string
          venue_id?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_venue_checkoff_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_venue_checkoff_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      superlatives: {
        Row: {
          awarded_at: string | null
          id: string
          title: string
          user_id: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string | null
          id?: string
          title: string
          user_id?: string | null
          venue_id?: string | null
        }
        Update: {
          awarded_at?: string | null
          id?: string
          title?: string
          user_id?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "superlatives_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "superlatives_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: []
      }
      user_mutes: {
        Row: {
          created_at: string
          muted_id: string
          muter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          muted_id: string
          muter_id: string
        }
        Update: {
          created_at?: string
          muted_id?: string
          muter_id?: string
        }
        Relationships: []
      }
      user_notification_prefs: {
        Row: {
          community: boolean
          follows: boolean
          likes: boolean
          messages: boolean
          new_shows: boolean
          push_enabled: boolean
          reminders: boolean
          replies: boolean
          slaps: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community?: boolean
          follows?: boolean
          likes?: boolean
          messages?: boolean
          new_shows?: boolean
          push_enabled?: boolean
          reminders?: boolean
          replies?: boolean
          slaps?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          community?: boolean
          follows?: boolean
          likes?: boolean
          messages?: boolean
          new_shows?: boolean
          push_enabled?: boolean
          reminders?: boolean
          replies?: boolean
          slaps?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      venue_account_access: {
        Row: {
          created_at: string
          delivered_at: string | null
          delivered_to: string | null
          last_generated_at: string | null
          last_generated_by: string | null
          note: string | null
          profile_id: string | null
          username: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string | null
          delivered_to?: string | null
          last_generated_at?: string | null
          last_generated_by?: string | null
          note?: string | null
          profile_id?: string | null
          username?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          delivered_to?: string | null
          last_generated_at?: string | null
          last_generated_by?: string | null
          note?: string | null
          profile_id?: string | null
          username?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_account_access_last_generated_by_fkey"
            columns: ["last_generated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_account_access_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_account_access_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_claims: {
        Row: {
          id: string
          note: string | null
          profile_id: string
          requested_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          note?: string | null
          profile_id: string
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          venue_id: string
        }
        Update: {
          id?: string
          note?: string | null
          profile_id?: string
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_claims_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_claims_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_claims_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_sources: {
        Row: {
          default_category: string
          enabled: boolean
          horizon_days: number
          id: string
          last_run_at: string | null
          last_run_note: string | null
          source_type: string
          source_url: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          default_category?: string
          enabled?: boolean
          horizon_days?: number
          id?: string
          last_run_at?: string | null
          last_run_note?: string | null
          source_type?: string
          source_url: string
          venue_id: string
        }
        Update: {
          default_category?: string
          enabled?: boolean
          horizon_days?: number
          id?: string
          last_run_at?: string | null
          last_run_note?: string | null
          source_type?: string
          source_url?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_sources_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string | null
          aliases: string[]
          avatar_diamond_url: string | null
          avatar_url: string | null
          banner_url: string | null
          cover_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          diamond_focal_x: number | null
          diamond_focal_y: number | null
          hours: string | null
          id: string
          instagram: string | null
          is_verified: boolean
          location_lat: number | null
          location_lng: number | null
          name: string
          neighborhood: string | null
          prominence: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          aliases?: string[]
          avatar_diamond_url?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          diamond_focal_x?: number | null
          diamond_focal_y?: number | null
          hours?: string | null
          id?: string
          instagram?: string | null
          is_verified?: boolean
          location_lat?: number | null
          location_lng?: number | null
          name: string
          neighborhood?: string | null
          prominence?: number | null
          website?: string | null
        }
        Update: {
          address?: string | null
          aliases?: string[]
          avatar_diamond_url?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          diamond_focal_x?: number | null
          diamond_focal_y?: number | null
          hours?: string | null
          id?: string
          instagram?: string | null
          is_verified?: boolean
          location_lat?: number | null
          location_lng?: number | null
          name?: string
          neighborhood?: string | null
          prominence?: number | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venues_created_by_fkey"
            columns: ["created_by"]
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
      accept_follow_request: {
        Args: { follower_user_id: string }
        Returns: undefined
      }
      activity_feed: {
        Args: {
          before_cursor?: string
          before_round?: number
          page_size?: number
        }
        Returns: {
          activity_type: string
          actor_account_type: string
          actor_avatar_diamond_url: string
          actor_id: string
          actor_username: string
          body_preview: string
          created_at: string
          like_count: number
          media_type: string
          media_url: string
          round_num: number
          source_id: string
          target_event_id: string
          target_event_poster_url: string
          target_event_starts_at: string
          target_event_title: string
          viewer_has_liked: boolean
        }[]
      }
      add_like_count: {
        Args: { delta: number; p_event_id: string }
        Returns: undefined
      }
      add_members_to_conversation: {
        Args: { p_conversation_id: string; p_member_ids: string[] }
        Returns: number
      }
      add_post_like_count: {
        Args: { delta: number; p_post_id: string }
        Returns: undefined
      }
      add_view_count: {
        Args: { delta: number; p_event_id: string }
        Returns: undefined
      }
      admin_approve_va_request: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      admin_approve_venue_claim: {
        Args: { p_claim_id: string }
        Returns: undefined
      }
      admin_decline_va_request: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      admin_list_venues_with_account_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_avatar_diamond_url: string
          account_banner_url: string
          account_profile_id: string
          account_username: string
          address: string
          has_account: boolean
          neighborhood: string
          venue_id: string
          venue_name: string
        }[]
      }
      admin_pending_events: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          ai_confidence: number
          category: string
          created_at: string
          created_by: string
          description: string
          description_breaks: boolean
          duplicate_of: string
          flag_note: string
          id: string
          is_duplicate: boolean
          is_holiday: boolean
          passed_review: boolean
          poster_url: string
          sold_out: boolean
          source_url: string
          starts_at: string
          time_tbd: boolean
          title: string
          uploader: string
          venue_id: string
          venue_name: string
        }[]
      }
      admin_reject_venue_claim: {
        Args: { p_claim_id: string }
        Returns: undefined
      }
      admin_resolve_report: {
        Args: {
          p_action: string
          p_admin_notes?: string
          p_report_id: string
          p_warning_message?: string
        }
        Returns: Json
      }
      admin_set_report_reviewing: {
        Args: { p_report_id: string }
        Returns: undefined
      }
      admin_unsuspend_user: { Args: { p_user_id: string }; Returns: undefined }
      are_mutual_follows: { Args: { other_user_id: string }; Returns: boolean }
      can_ingest: { Args: { user_id: string }; Returns: boolean }
      capture_daily_metrics: {
        Args: { p_day?: string; p_live?: boolean }
        Returns: undefined
      }
      capture_metrics_cron: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      confirm_sold_out: { Args: { p_event_id: string }; Returns: undefined }
      consolidate_events: {
        Args: { p_keep_id: string; p_remove_ids: string[] }
        Returns: undefined
      }
      create_conversation_with_members: {
        Args: { p_member_ids: string[]; p_name?: string }
        Returns: string
      }
      create_or_get_conversation: {
        Args: { other_user_id: string }
        Returns: string
      }
      decline_follow_request: {
        Args: { follower_user_id: string }
        Returns: undefined
      }
      delete_wall_post: { Args: { p_post_id: string }; Returns: Json }
      dismiss_conversation: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      event_artist_tags: {
        Args: { p_event_id: string }
        Returns: {
          artist_id: string
          avatar_diamond_url: string
          username: string
        }[]
      }
      event_attendee_count: { Args: { p_event_id: string }; Returns: number }
      flag_time_outliers: { Args: Record<PropertyKey, never>; Returns: number }
      follow_status: { Args: { other_user_id: string }; Returns: string }
      get_my_conversation_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_diamond_url: string
          avatar_url: string
          id: string
          username: string
        }[]
      }
      get_unread_count: { Args: Record<PropertyKey, never>; Returns: number }
      holiday_by_title: {
        Args: { p_starts_at: string; p_title: string }
        Returns: boolean
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_blocked_either_way: {
        Args: { target_id: string; viewer_id: string }
        Returns: boolean
      }
      is_caller_suspended: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_conversation_member: {
        Args: { conv_id: string; uid: string }
        Returns: boolean
      }
      is_muted_by: {
        Args: { target_id: string; viewer_id: string }
        Returns: boolean
      }
      latest_messages: {
        Args: { p_conv_ids: string[] }
        Returns: {
          body: string
          conversation_id: string
          created_at: string
          media_type: string
          sender_id: string
        }[]
      }
      like_activity: {
        Args: { in_activity_type: string; in_source_id: string }
        Returns: undefined
      }
      lineup_open_weekend_shows: {
        Args: { p_limit?: number; p_user: string }
        Returns: {
          event_id: string
          poster_url: string
          starts_at: string
          title: string
          venue_account_id: string
          venue_diamond_url: string
          venue_name: string
        }[]
      }
      list_followers: {
        Args: { target_user_id: string }
        Returns: {
          account_type: string
          avatar_diamond_url: string
          avatar_url: string
          followed_at: string
          id: string
          username: string
        }[]
      }
      list_following: {
        Args: { target_user_id: string }
        Returns: {
          account_type: string
          avatar_diamond_url: string
          avatar_url: string
          followed_at: string
          id: string
          username: string
        }[]
      }
      list_my_blocks_and_mutes: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_diamond_url: string
          avatar_url: string
          created_at: string
          id: string
          kind: string
          username: string
        }[]
      }
      match_contacts: {
        Args: { hashes: string[] }
        Returns: {
          account_type: string
          avatar_diamond_url: string
          avatar_url: string
          id: string
          matched_email_hash: string
          matched_phone_hash: string
          username: string
        }[]
      }
      nearby_venue_accounts: {
        Args: { max_results?: number; user_lat: number; user_lng: number }
        Returns: {
          avatar_diamond_url: string
          distance_km: number
          neighborhood: string
          profile_id: string
          username: string
          venue_name: string
        }[]
      }
      notification_allowed: {
        Args: { p_kind: string; p_recipient: string }
        Returns: boolean
      }
      pending_follow_request_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      pending_follow_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_diamond_url: string
          avatar_url: string
          created_at: string
          follower_id: string
          id: string
          username: string
        }[]
      }
      process_wall_post_mentions: {
        Args: { p_post_id: string }
        Returns: number
      }
      refresh_trending_scores: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      register_event_view: { Args: { p_event_id: string }; Returns: undefined }
      report_sold_out: { Args: { p_event_id: string }; Returns: number }
      scrub_my_account_data: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      search_events: {
        Args: { max_hits?: number; q: string }
        Returns: {
          fuzzy: boolean
          id: string
        }[]
      }
      search_my_messages: {
        Args: { p_query: string }
        Returns: {
          body: string
          conversation_id: string
          created_at: string
          message_id: string
          rank: number
          sender_id: string
        }[]
      }
      search_users: {
        Args: { p_query: string }
        Returns: {
          avatar_diamond_url: string
          avatar_url: string
          has_interacted: boolean
          id: string
          username: string
        }[]
      }
      send_show_reminders: { Args: Record<PropertyKey, never>; Returns: number }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      site_traffic_breakdown: {
        Args: { days?: number }
        Returns: {
          kind: string
          label: string
          visits: number
        }[]
      }
      site_traffic_daily: {
        Args: { days?: number }
        Returns: {
          day: string
          sessions: number
          visits: number
        }[]
      }
      social_diamond_row: {
        Args: { target_user_id: string }
        Returns: {
          account_type: string
          avatar_diamond_url: string
          avatar_url: string
          created_at: string
          follow_row_id: string
          id: string
          kind: string
          username: string
        }[]
      }
      soft_delete_message: {
        Args: { p_message_id: string }
        Returns: undefined
      }
      staff_roster: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_diamond_url: string
          avatar_url: string
          id: string
          is_admin: boolean
          username: string
        }[]
      }
      staff_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          approved_7d: number
          pending_count: number
          rejected_7d: number
        }[]
      }
      unfollow_user: { Args: { other_user_id: string }; Returns: undefined }
      unlike_activity: {
        Args: { in_activity_type: string; in_source_id: string }
        Returns: undefined
      }
      upload_history: {
        Args: { p_limit?: number }
        Returns: {
          category: string
          created_at: string
          id: string
          neighborhood: string
          poster_url: string
          rejection_note: string
          rejection_reason: string
          starts_at: string
          status: string
          title: string
          uploader: string
          venue_name: string
        }[]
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
