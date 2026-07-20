-- seed.sql

-- Setup initial dummy companies
INSERT INTO public.companies (name, address, latitude, longitude, radius_meters)
VALUES 
('PT Teknologi Nusantara', 'Jl. Sudirman No. 1, Jakarta', -6.2088, 106.8456, 100),
('CV Maju Bersama', 'Jl. Merdeka No. 45, Bandung', -6.9175, 107.6191, 50)
ON CONFLICT DO NOTHING;

-- You will need to create Admin, Guru, Industri, and Siswa accounts via Supabase Auth UI or API
-- because inserting directly into auth.users requires hashing passwords which is best done via API.

-- Example to create dummy entries in students table after users are created (replace UUIDs with actual auth.users ids):
/*
INSERT INTO public.students (id, nisn, kelas, jurusan, company_id, target_hari)
VALUES ('uuid-of-siswa', '1234567890', 'XII RPL 1', 'Rekayasa Perangkat Lunak', 'uuid-of-company', 90);
*/
