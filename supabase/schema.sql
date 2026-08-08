-- Cavin Otieno - n8n Workflow Automation Database Schema
-- Supabase PostgreSQL Database Setup

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    display_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Progress Table
CREATE TABLE IF NOT EXISTS user_progress (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    completed_workflows JSONB DEFAULT '{}',
    favorites TEXT[] DEFAULT '{}',
    theme TEXT DEFAULT 'light',
    time_spent INTEGER DEFAULT 0,
    streak JSONB DEFAULT '{"lastDate": null, "current": 0}',
    quiz_scores JSONB DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Certificates Table
CREATE TABLE IF NOT EXISTS certificates (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    certificate_type TEXT NOT NULL,
    certificate_data JSONB NOT NULL,
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, certificate_type)
);

-- Leaderboard Table
CREATE TABLE IF NOT EXISTS leaderboard (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    total_completed INTEGER DEFAULT 0,
    total_time INTEGER DEFAULT 0,
    streak_days INTEGER DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Enable Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Users can view their own profile"
    ON user_profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON user_profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
    ON user_profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Policies for user_progress
CREATE POLICY "Users can view their own progress"
    ON user_progress FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress"
    ON user_progress FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress"
    ON user_progress FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policies for certificates
CREATE POLICY "Users can view their own certificates"
    ON certificates FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own certificates"
    ON certificates FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policies for leaderboard
CREATE POLICY "Anyone can view leaderboard"
    ON leaderboard FOR SELECT
    USING (true);

CREATE POLICY "Users can update their own leaderboard entry"
    ON leaderboard FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own leaderboard entry"
    ON leaderboard FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Functions

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, display_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update leaderboard
CREATE OR REPLACE FUNCTION public.update_leaderboard()
RETURNS TRIGGER AS $$
DECLARE
    v_display_name TEXT;
    v_total_completed INTEGER;
    v_total_time INTEGER;
    v_streak INTEGER;
BEGIN
    SELECT up.display_name,
           jsonb_array_length(COALESCE(NEW.completed_workflows, '{}')),
           NEW.time_spent,
           COALESCE((NEW.streak->>'current')::INTEGER, 0)
    INTO v_display_name, v_total_completed, v_total_time, v_streak
    FROM user_profiles up
    WHERE up.id = NEW.user_id;

    INSERT INTO leaderboard (user_id, display_name, total_completed, total_time, streak_days, updated_at)
    VALUES (NEW.user_id, v_display_name, v_total_completed, v_total_time, v_streak, NOW())
    ON CONFLICT (user_id) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        total_completed = EXCLUDED.total_completed,
        total_time = EXCLUDED.total_time,
        streak_days = EXCLUDED.streak_days,
        updated_at = NOW();

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
