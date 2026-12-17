export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          name: string
          rfc: string
          address: string | null
          contact_name: string | null
          contact_email: string | null
          contact_phone: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          rfc: string
          address?: string | null
          contact_name?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          rfc?: string
          address?: string | null
          contact_name?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          company_id: string | null
          role: string
          first_name: string | null
          last_name: string | null
          email: string
          phone: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_id?: string | null
          role: string
          first_name?: string | null
          last_name?: string | null
          email: string
          phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string | null
          role?: string
          first_name?: string | null
          last_name?: string | null
          email?: string
          phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      instructors: {
        Row: {
          id: string
          company_id: string | null
          ec0217_cert_url: string | null
          ec0301_cert_url: string | null
          ec0217_expires_at: string | null
          ec0301_expires_at: string | null
          specialties: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_id?: string | null
          ec0217_cert_url?: string | null
          ec0301_cert_url?: string | null
          ec0217_expires_at?: string | null
          ec0301_expires_at?: string | null
          specialties?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string | null
          ec0217_cert_url?: string | null
          ec0301_cert_url?: string | null
          ec0217_expires_at?: string | null
          ec0301_expires_at?: string | null
          specialties?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      certificates_dc3: {
        Row: {
          id: string;
          enrollment_id: string;
          folio: string;
          issue_date: string;
          status: "pending" | "validated" | "issued" | "cancelled";
          pdf_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          enrollment_id: string;
          folio: string;
          issue_date: string;
          status?: "pending" | "validated" | "issued" | "cancelled";
          pdf_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["certificates_dc3"]["Row"]>;
      };
      enrollments: {
        Row: {
          id: string;
          session_id: string;
          student_id: string;
          status: "enrolled" | "completed" | "cancelled" | "failed";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          student_id: string;
          status?: "enrolled" | "completed" | "cancelled" | "failed";
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["enrollments"]["Row"]>;
      };
    }
    Functions: {
      next_folio: {
        Args: { prefix: string };
        Returns: string;
      };
      log_audit: {
        Args: {
          action: string;
          entity: string;
          entity_id: string;
          diff?: Json;
        };
        Returns: void;
      };
    }
    Enums: {
      user_role: "admin" | "instructor" | "student" | "company_admin"
      session_status: "scheduled" | "in_progress" | "completed" | "cancelled"
      enrollment_status: "enrolled" | "completed" | "cancelled" | "failed"
      attendance_status: "present" | "absent" | "late"
      certificate_status: "pending" | "validated" | "issued" | "cancelled"
    }
  }
}