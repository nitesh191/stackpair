// StackPair Type Definitions

export interface Profile {
  id: string;
  clerk_id: string;
  username: string | null;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  bio: string | null;
  age: number | null;
  profession: string | null;
  experience_years: number;
  location: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  looking_for: string;
  is_onboarded: boolean;
  created_at: string;
  updated_at: string;
  skills?: ProfileSkill[];
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  icon: string;
}

export interface ProfileSkill {
  id: string;
  profile_id: string;
  skill_id: string;
  proficiency: string;
  skill?: Skill;
}

export interface Swipe {
  id: string;
  swiper_id: string;
  swiped_id: string;
  direction: 'left' | 'right';
  created_at: string;
}

export interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  sender?: Profile;
  receiver?: Profile;
}

export interface Connection {
  id: string;
  user1_id: string;
  user2_id: string;
  connected_at: string;
  user1?: Profile;
  user2?: Profile;
}

export const PROFESSIONS = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Mobile Developer',
  'DevOps Engineer',
  'Data Scientist',
  'ML Engineer',
  'Cloud Architect',
  'UI/UX Designer',
  'Security Engineer',
  'Blockchain Developer',
  'Game Developer',
  'QA Engineer',
  'SEO Specialist',
] as const;

export const SKILL_CATEGORIES = [
  { key: 'frontend', label: 'Frontend', color: '#6C63FF' },
  { key: 'backend', label: 'Backend', color: '#FF6584' },
  { key: 'database', label: 'Database', color: '#43E97B' },
  { key: 'devops', label: 'DevOps', color: '#F7971E' },
  { key: 'mobile', label: 'Mobile', color: '#00C9FF' },
  { key: 'ai_ml', label: 'AI / ML', color: '#F953C6' },
  { key: 'other', label: 'Other', color: '#9795EF' },
] as const;

export const LOOKING_FOR_OPTIONS = [
  { value: 'collaboration', label: '🤝 Collaboration', description: 'Build projects together' },
  { value: 'mentorship', label: '🎓 Mentorship', description: 'Learn or teach skills' },
  { value: 'pair-programming', label: '👥 Pair Programming', description: 'Code together in real-time' },
  { value: 'networking', label: '🌐 Networking', description: 'Expand your dev network' },
] as const;
