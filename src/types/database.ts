export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: Partial<Profile>;
      };
      skills: {
        Row: Skill;
        Insert: Omit<Skill, "id" | "created_at">;
        Update: Partial<Skill>;
      };
      user_skills: {
        Row: UserSkill;
        Insert: Omit<UserSkill, "id" | "created_at">;
        Update: Partial<UserSkill>;
      };
      interests: {
        Row: Interest;
        Insert: Omit<Interest, "id" | "created_at">;
        Update: Partial<Interest>;
      };
      opportunities: {
        Row: Opportunity;
        Insert: Omit<Opportunity, "id" | "created_at" | "updated_at">;
        Update: Partial<Opportunity>;
      };
      jobs: {
        Row: Job;
        Insert: Omit<Job, "id" | "created_at" | "updated_at">;
        Update: Partial<Job>;
      };
      leadership_spaces: {
        Row: LeadershipSpace;
        Insert: Omit<LeadershipSpace, "id" | "created_at">;
        Update: Partial<LeadershipSpace>;
      };
      events: {
        Row: Event;
        Insert: Omit<Event, "id" | "created_at">;
        Update: Partial<Event>;
      };
      roadmaps: {
        Row: Roadmap;
        Insert: Omit<Roadmap, "id" | "created_at" | "updated_at">;
        Update: Partial<Roadmap>;
      };
      achievements: {
        Row: Achievement;
        Insert: Omit<Achievement, "id" | "created_at">;
        Update: Partial<Achievement>;
      };
      ai_conversations: {
        Row: AIConversation;
        Insert: Omit<AIConversation, "id" | "created_at" | "updated_at">;
        Update: Partial<AIConversation>;
      };
      matches: {
        Row: Match;
        Insert: Omit<Match, "id" | "created_at">;
        Update: Partial<Match>;
      };
      gamification: {
        Row: Gamification;
        Insert: Omit<Gamification, "id" | "updated_at">;
        Update: Partial<Gamification>;
      };
    };
  };
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  city: string | null;
  country: string | null;
  onboarding_completed: boolean;
  passion: string | null;
  work_preference: "entrepreneur" | "employee" | "both" | null;
  impact_goal: string | null;
  leadership_style: "lead" | "create" | "analyze" | "communicate" | null;
  xp: number;
  level: number;
  streak_days: number;
  embedding: number[] | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  icon: string | null;
  created_at: string;
}

export interface UserSkill {
  id: string;
  user_id: string;
  skill_id: string;
  level: number;
  unlocked: boolean;
  created_at: string;
}

export interface Interest {
  id: string;
  user_id: string;
  topic: string;
  weight: number;
  created_at: string;
}

export type OpportunityType =
  | "convocatoria"
  | "beca"
  | "hackathon"
  | "liderazgo"
  | "coworking"
  | "incubadora"
  | "bootcamp"
  | "evento"
  | "voluntariado"
  | "gubernamental"
  | "mesa_juvenil"
  | "innovacion_social"
  | "emprendimiento";

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: OpportunityType;
  organization: string | null;
  city: string;
  neighborhood: string | null;
  latitude: number | null;
  longitude: number | null;
  deadline: string | null;
  url: string | null;
  tags: string[];
  requirements: string[];
  is_active: boolean;
  embedding: number[] | null;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  city: string;
  remote: boolean;
  salary_range: string | null;
  required_skills: string[];
  url: string | null;
  source: string | null;
  embedding: number[] | null;
  created_at: string;
  updated_at: string;
}

export interface LeadershipSpace {
  id: string;
  name: string;
  description: string;
  organization: string;
  city: string;
  neighborhood: string | null;
  focus_areas: string[];
  website: string | null;
  logo_url: string | null;
  created_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  organizer: string;
  city: string;
  neighborhood: string | null;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  url: string | null;
  tags: string[];
  created_at: string;
}

export interface Roadmap {
  id: string;
  user_id: string;
  title: string;
  goal: string;
  nodes: Json;
  edges: Json;
  estimated_months: number | null;
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  badge_key: string;
  title: string;
  description: string;
  xp_reward: number;
  earned_at: string;
  created_at: string;
}

export interface AIConversation {
  id: string;
  user_id: string;
  type: "mentor" | "onboarding" | "cv" | "presentation";
  messages: Json;
  context: Json;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  user_id: string;
  target_type: "opportunity" | "job" | "user" | "event";
  target_id: string;
  score: number;
  reasons: string[];
  created_at: string;
}

export interface Gamification {
  id: string;
  user_id: string;
  xp: number;
  level: number;
  streak_days: number;
  badges: string[];
  last_activity: string | null;
  updated_at: string;
}

export interface OnboardingMessage {
  role: "assistant" | "user";
  content: string;
  timestamp: string;
}
