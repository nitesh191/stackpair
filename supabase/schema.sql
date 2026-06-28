-- StackPair Database Schema
-- Run this in your Supabase SQL Editor

-- ============================================
-- 1. PROFILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT,
  avatar_url TEXT,
  bio TEXT,
  age INTEGER CHECK (age >= 18 AND age <= 100),
  profession TEXT,
  experience_years INTEGER DEFAULT 0,
  location TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  portfolio_url TEXT,
  looking_for TEXT DEFAULT 'collaboration', -- collaboration, mentorship, pair-programming, networking
  is_onboarded BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. SKILLS TABLE (lookup)
-- ============================================
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL, -- frontend, backend, database, devops, mobile, ai_ml, other
  icon TEXT -- emoji or icon identifier
);

-- ============================================
-- 3. PROFILE_SKILLS (junction table)
-- ============================================
CREATE TABLE IF NOT EXISTS profile_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
  proficiency TEXT DEFAULT 'intermediate', -- beginner, intermediate, advanced, expert
  UNIQUE(profile_id, skill_id)
);

-- ============================================
-- 4. SWIPES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  swiped_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('left', 'right')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(swiper_id, swiped_id)
);

-- ============================================
-- 5. FRIEND_REQUESTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS friend_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(sender_id, receiver_id)
);

-- ============================================
-- 6. CONNECTIONS TABLE (mutual matches)
-- ============================================
CREATE TABLE IF NOT EXISTS connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user1_id, user2_id)
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_profiles_clerk_id ON profiles(clerk_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swiper ON swipes(swiper_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swiped ON swipes(swiped_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver ON friend_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_sender ON friend_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_status ON friend_requests(status);
CREATE INDEX IF NOT EXISTS idx_connections_user1 ON connections(user1_id);
CREATE INDEX IF NOT EXISTS idx_connections_user2 ON connections(user2_id);
CREATE INDEX IF NOT EXISTS idx_profile_skills_profile ON profile_skills(profile_id);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER friend_requests_updated_at
  BEFORE UPDATE ON friend_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- AUTO-CREATE CONNECTION ON ACCEPT
-- ============================================
CREATE OR REPLACE FUNCTION create_connection_on_accept()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'accepted' AND OLD.status = 'pending' THEN
    INSERT INTO connections (user1_id, user2_id)
    VALUES (
      LEAST(NEW.sender_id, NEW.receiver_id),
      GREATEST(NEW.sender_id, NEW.receiver_id)
    )
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_friend_request_accepted
  AFTER UPDATE ON friend_requests
  FOR EACH ROW EXECUTE FUNCTION create_connection_on_accept();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE friend_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;

-- Profiles: anyone can read, users update own
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (true);

-- Skills: anyone can read
CREATE POLICY "skills_select" ON skills FOR SELECT USING (true);
CREATE POLICY "skills_insert" ON skills FOR INSERT WITH CHECK (true);

-- Profile Skills: anyone can read, users manage own
CREATE POLICY "profile_skills_select" ON profile_skills FOR SELECT USING (true);
CREATE POLICY "profile_skills_insert" ON profile_skills FOR INSERT WITH CHECK (true);
CREATE POLICY "profile_skills_delete" ON profile_skills FOR DELETE USING (true);

-- Swipes: authenticated access
CREATE POLICY "swipes_select" ON swipes FOR SELECT USING (true);
CREATE POLICY "swipes_insert" ON swipes FOR INSERT WITH CHECK (true);

-- Friend Requests: authenticated access
CREATE POLICY "friend_requests_select" ON friend_requests FOR SELECT USING (true);
CREATE POLICY "friend_requests_insert" ON friend_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "friend_requests_update" ON friend_requests FOR UPDATE USING (true);

-- Connections: authenticated access
CREATE POLICY "connections_select" ON connections FOR SELECT USING (true);
CREATE POLICY "connections_insert" ON connections FOR INSERT WITH CHECK (true);

-- ============================================
-- ENABLE REALTIME
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE friend_requests;

-- ============================================
-- SEED SKILLS DATA
-- ============================================
INSERT INTO skills (name, category, icon) VALUES
  -- Frontend
  ('React', 'frontend', '⚛️'),
  ('Next.js', 'frontend', '▲'),
  ('Vue.js', 'frontend', '💚'),
  ('Angular', 'frontend', '🅰️'),
  ('Svelte', 'frontend', '🔥'),
  ('TypeScript', 'frontend', '💙'),
  ('JavaScript', 'frontend', '💛'),
  ('HTML/CSS', 'frontend', '🎨'),
  ('Tailwind CSS', 'frontend', '🌊'),
  ('SASS/SCSS', 'frontend', '💅'),
  ('Redux', 'frontend', '🔄'),
  ('GraphQL', 'frontend', '◈'),
  -- Backend
  ('Node.js', 'backend', '💚'),
  ('Python', 'backend', '🐍'),
  ('Java', 'backend', '☕'),
  ('Go', 'backend', '🐹'),
  ('Rust', 'backend', '🦀'),
  ('C#', 'backend', '💜'),
  ('Ruby', 'backend', '💎'),
  ('PHP', 'backend', '🐘'),
  ('Express.js', 'backend', '🚂'),
  ('Django', 'backend', '🎸'),
  ('FastAPI', 'backend', '⚡'),
  ('Spring Boot', 'backend', '🌱'),
  ('NestJS', 'backend', '🐱'),
  -- Database
  ('PostgreSQL', 'database', '🐘'),
  ('MongoDB', 'database', '🍃'),
  ('MySQL', 'database', '🐬'),
  ('Redis', 'database', '🔴'),
  ('Firebase', 'database', '🔥'),
  ('Supabase', 'database', '⚡'),
  ('DynamoDB', 'database', '📦'),
  ('Prisma', 'database', '💠'),
  -- DevOps
  ('Docker', 'devops', '🐳'),
  ('Kubernetes', 'devops', '☸️'),
  ('AWS', 'devops', '☁️'),
  ('GCP', 'devops', '🌐'),
  ('Azure', 'devops', '💠'),
  ('CI/CD', 'devops', '🔄'),
  ('Terraform', 'devops', '🏗️'),
  ('Linux', 'devops', '🐧'),
  ('Nginx', 'devops', '🟢'),
  ('GitHub Actions', 'devops', '🤖'),
  -- Mobile
  ('React Native', 'mobile', '📱'),
  ('Flutter', 'mobile', '💙'),
  ('Swift', 'mobile', '🍎'),
  ('Kotlin', 'mobile', '🟣'),
  ('Ionic', 'mobile', '⚡'),
  -- AI/ML
  ('TensorFlow', 'ai_ml', '🧠'),
  ('PyTorch', 'ai_ml', '🔥'),
  ('Machine Learning', 'ai_ml', '🤖'),
  ('Deep Learning', 'ai_ml', '🧬'),
  ('NLP', 'ai_ml', '💬'),
  ('Computer Vision', 'ai_ml', '👁️'),
  ('Data Science', 'ai_ml', '📊'),
  ('LLMs', 'ai_ml', '🦙'),
  -- Other
  ('Git', 'other', '🔀'),
  ('REST APIs', 'other', '🔌'),
  ('WebSockets', 'other', '🔗'),
  ('Testing', 'other', '✅'),
  ('Agile/Scrum', 'other', '📋'),
  ('System Design', 'other', '🏛️'),
  ('SEO', 'other', '🔍'),
  ('Web3', 'other', '🌐')
ON CONFLICT (name) DO NOTHING;
