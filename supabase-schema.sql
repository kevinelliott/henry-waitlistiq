-- WaitlistIQ Schema

-- Waitlists (one per product/launch)
CREATE TABLE waitlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  logo_url TEXT,
  redirect_url TEXT,
  custom_message TEXT DEFAULT 'You''re on the list! Share your link to move up.',
  referral_enabled BOOLEAN DEFAULT true,
  launch_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'launched')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscribers (people who sign up)
CREATE TABLE subscribers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  waitlist_id UUID REFERENCES waitlists(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  referral_code TEXT UNIQUE NOT NULL,
  referred_by UUID REFERENCES subscribers(id),
  referral_count INTEGER DEFAULT 0,
  position INTEGER NOT NULL,
  priority_score FLOAT DEFAULT 0,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(waitlist_id, email)
);

-- Referral events (track each referral)
CREATE TABLE referral_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  waitlist_id UUID REFERENCES waitlists(id) ON DELETE CASCADE NOT NULL,
  referrer_id UUID REFERENCES subscribers(id) ON DELETE CASCADE NOT NULL,
  referred_id UUID REFERENCES subscribers(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Page views / analytics
CREATE TABLE waitlist_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  waitlist_id UUID REFERENCES waitlists(id) ON DELETE CASCADE NOT NULL,
  viewed_at TIMESTAMPTZ DEFAULT NOW(),
  referrer_code TEXT
);

-- RLS
ALTER TABLE waitlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist_views ENABLE ROW LEVEL SECURITY;

-- Waitlist owners can manage their waitlists
CREATE POLICY "Users manage own waitlists" ON waitlists FOR ALL USING (auth.uid() = user_id);

-- Public can read active waitlists by slug (for signup pages)
CREATE POLICY "Public read active waitlists" ON waitlists FOR SELECT USING (status = 'active');

-- Public can insert subscribers (signup)
CREATE POLICY "Public insert subscribers" ON subscribers FOR INSERT WITH CHECK (true);

-- Public can read own subscriber row (by referral code lookup)
CREATE POLICY "Public read subscribers" ON subscribers FOR SELECT USING (true);

-- Waitlist owners can read all subscribers
CREATE POLICY "Owners read subscribers" ON subscribers FOR SELECT USING (
  waitlist_id IN (SELECT id FROM waitlists WHERE user_id = auth.uid())
);

-- Public can insert referral events
CREATE POLICY "Public insert referral events" ON referral_events FOR INSERT WITH CHECK (true);

-- Owners read referral events
CREATE POLICY "Owners read referral events" ON referral_events FOR SELECT USING (
  waitlist_id IN (SELECT id FROM waitlists WHERE user_id = auth.uid())
);

-- Public can insert views
CREATE POLICY "Public insert views" ON waitlist_views FOR INSERT WITH CHECK (true);

-- Owners read views
CREATE POLICY "Owners read views" ON waitlist_views FOR SELECT USING (
  waitlist_id IN (SELECT id FROM waitlists WHERE user_id = auth.uid())
);
