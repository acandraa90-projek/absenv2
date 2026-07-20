-- 02_functions_triggers.sql

-- Trigger function to automatically create a profile after user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'siswa'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Trigger function to automatically update updated_at column
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_companies_modtime
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();

CREATE TRIGGER update_profiles_modtime
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();

CREATE TRIGGER update_journals_modtime
  BEFORE UPDATE ON journals
  FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();

CREATE TRIGGER update_grades_modtime
  BEFORE UPDATE ON grades
  FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();

-- Haversine Formula Function for calculating distance (in meters)
CREATE OR REPLACE FUNCTION calculate_distance(lat1 FLOAT, lon1 FLOAT, lat2 FLOAT, lon2 FLOAT)
RETURNS FLOAT AS $$
DECLARE
  x FLOAT;
  y FLOAT;
BEGIN
  -- Earth radius in kilometers = 6371
  x = 6371 * ACOS(
    COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * COS(RADIANS(lon2) - RADIANS(lon1)) +
    SIN(RADIANS(lat1)) * SIN(RADIANS(lat2))
  );
  -- Return in meters
  RETURN x * 1000;
END;
$$ LANGUAGE plpgsql;
