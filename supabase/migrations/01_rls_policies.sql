-- 01_rls_policies.sql

-- Enable RLS on all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE presences ENABLE ROW LEVEL SECURITY;
ALTER TABLE journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
-- Admin can do everything
CREATE POLICY "Admins can do everything on profiles" 
ON profiles FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Users can read their own profile
CREATE POLICY "Users can read own profile" 
ON profiles FOR SELECT 
USING ( auth.uid() = id );

-- Guru can read profiles of their students (Wait, logic in students table)
-- Industri can read profiles of their students
CREATE POLICY "Guru and Industri can read profiles" 
ON profiles FOR SELECT 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) IN ('guru', 'industri') );

-- Students Policies
CREATE POLICY "Students can read own data" 
ON students FOR SELECT 
USING ( id = auth.uid() );

CREATE POLICY "Guru can read their students" 
ON students FOR SELECT 
USING ( guru_id = auth.uid() );

CREATE POLICY "Industri can read their students" 
ON students FOR SELECT 
USING ( industri_id = auth.uid() );

CREATE POLICY "Admins can manage students" 
ON students FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Presences Policies
CREATE POLICY "Students can insert own presence" 
ON presences FOR INSERT 
WITH CHECK ( student_id = auth.uid() );

CREATE POLICY "Students can read own presence" 
ON presences FOR SELECT 
USING ( student_id = auth.uid() );

CREATE POLICY "Guru can read and update presences of their students" 
ON presences FOR ALL 
USING ( student_id IN (SELECT id FROM students WHERE guru_id = auth.uid()) );

CREATE POLICY "Industri can read and update presences of their students" 
ON presences FOR ALL 
USING ( student_id IN (SELECT id FROM students WHERE industri_id = auth.uid()) );

CREATE POLICY "Admins can manage presences" 
ON presences FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Journals Policies
CREATE POLICY "Students can manage own journals" 
ON journals FOR ALL 
USING ( student_id = auth.uid() );

CREATE POLICY "Guru can read and update journals of their students" 
ON journals FOR ALL 
USING ( student_id IN (SELECT id FROM students WHERE guru_id = auth.uid()) );

CREATE POLICY "Industri can read and update journals of their students" 
ON journals FOR ALL 
USING ( student_id IN (SELECT id FROM students WHERE industri_id = auth.uid()) );

CREATE POLICY "Admins can manage journals" 
ON journals FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Companies Policies
CREATE POLICY "Anyone authenticated can read companies" 
ON companies FOR SELECT 
USING ( auth.role() = 'authenticated' );

CREATE POLICY "Admins can manage companies" 
ON companies FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Grades Policies
CREATE POLICY "Students can read own grades" 
ON grades FOR SELECT 
USING ( student_id = auth.uid() );

CREATE POLICY "Guru can manage grades of their students" 
ON grades FOR ALL 
USING ( guru_id = auth.uid() );

CREATE POLICY "Industri can manage grades of their students" 
ON grades FOR ALL 
USING ( industri_id = auth.uid() );

CREATE POLICY "Admins can manage grades" 
ON grades FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );

-- Notifications Policies
CREATE POLICY "Users can read and update own notifications" 
ON notifications FOR ALL 
USING ( user_id = auth.uid() );

CREATE POLICY "Admins can manage notifications" 
ON notifications FOR ALL 
USING ( (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin' );
