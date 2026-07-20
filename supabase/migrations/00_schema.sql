-- 00_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum Types
CREATE TYPE user_role AS ENUM ('admin', 'guru', 'industri', 'siswa');
CREATE TYPE presence_type AS ENUM ('masuk', 'pulang', 'izin', 'sakit', 'alpha');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');

-- Companies / Tempat PKL
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    radius_meters INTEGER DEFAULT 100,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles (Extending auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'siswa',
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    face_descriptor TEXT, -- JSON array of face embeddings
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students details
CREATE TABLE students (
    id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    nisn VARCHAR(20) UNIQUE,
    kelas VARCHAR(50),
    jurusan VARCHAR(100),
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    guru_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Harus role 'guru'
    industri_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Harus role 'industri'
    target_hari INTEGER DEFAULT 90,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Presences (Absensi)
CREATE TABLE presences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    type presence_type NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time TIMETZ NOT NULL DEFAULT CURRENT_TIME,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    location_valid BOOLEAN DEFAULT false,
    distance_meters INTEGER,
    photo_url TEXT,
    face_confidence DOUBLE PRECISION,
    status approval_status DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Journals (Jurnal Harian)
CREATE TABLE journals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    activity TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time_start TIMETZ,
    time_end TIMETZ,
    location TEXT,
    photo_url TEXT,
    guru_approved approval_status DEFAULT 'pending',
    industri_approved approval_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grades (Penilaian)
CREATE TABLE grades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    guru_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    industri_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    
    -- Aspek Penilaian (0-100)
    discipline INTEGER CHECK (discipline BETWEEN 0 AND 100),
    teamwork INTEGER CHECK (teamwork BETWEEN 0 AND 100),
    communication INTEGER CHECK (communication BETWEEN 0 AND 100),
    initiative INTEGER CHECK (initiative BETWEEN 0 AND 100),
    skills INTEGER CHECK (skills BETWEEN 0 AND 100),
    ethics INTEGER CHECK (ethics BETWEEN 0 AND 100),
    
    final_score DOUBLE PRECISION,
    predicate VARCHAR(2), -- A, B, C, D
    comments_guru TEXT,
    comments_industri TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    link_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_presences_student_date ON presences(student_id, date);
CREATE INDEX idx_journals_student_date ON journals(student_id, date);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);
