-- ========================================================
-- PETSIBLE DATABASE SCHEMA - SUPABASE POSTGRESQL
-- Incluye tablas, datos iniciales (seed), índices, RLS
-- y recarga del esquema para PostgREST
-- ========================================================

-- 1. Tabla de Refugios
CREATE TABLE IF NOT EXISTS public.shelters (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT true,
  city TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabla de Mascotas
CREATE TABLE IF NOT EXISTS public.pets (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  shelter_id TEXT REFERENCES public.shelters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  species TEXT CHECK (species IN ('dog', 'cat')),
  breed TEXT NOT NULL,
  age_years NUMERIC NOT NULL,
  size TEXT CHECK (size IN ('small', 'medium', 'large')),
  energy_level TEXT CHECK (energy_level IN ('low', 'moderate', 'high')),
  good_with_children BOOLEAN DEFAULT false,
  good_with_other_pets BOOLEAN DEFAULT false,
  requires_yard BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'in_process', 'adopted')),
  image_urls TEXT[] DEFAULT '{}',
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tabla de Interacciones / Swipes (Me Interesa u Omitir)
CREATE TABLE IF NOT EXISTS public.adoption_swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  adopter_id TEXT NOT NULL,
  pet_id TEXT REFERENCES public.pets(id) ON DELETE CASCADE,
  action TEXT CHECK (action IN ('interested', 'skipped')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(adopter_id, pet_id)
);

-- 4. Tabla de Citas de Adopción (Con soporte para evitar colisiones)
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id TEXT REFERENCES public.pets(id) ON DELETE CASCADE,
  adopter_id TEXT NOT NULL,
  shelter_id TEXT REFERENCES public.shelters(id) ON DELETE CASCADE,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

-- ========================================================
-- ÍNDICES PARA OPTIMIZACIÓN DE CONSULTAS, FKs Y COLISIONES
-- ========================================================
CREATE INDEX IF NOT EXISTS idx_pets_shelter_id ON public.pets(shelter_id);
CREATE INDEX IF NOT EXISTS idx_pets_status_species ON public.pets(status, species);
CREATE INDEX IF NOT EXISTS idx_swipes_pet_id ON public.adoption_swipes(pet_id);
CREATE INDEX IF NOT EXISTS idx_appointments_pet_time ON public.appointments(pet_id, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_appointments_shelter_id ON public.appointments(shelter_id);
CREATE INDEX IF NOT EXISTS idx_appointments_adopter_id ON public.appointments(adopter_id);

-- ========================================================
-- DATOS INICIALES (SEED) DE REFUGIOS Y MASCOTAS DEL CATÁLOGO
-- ========================================================
INSERT INTO public.shelters (id, name, is_verified, city, contact_email, phone)
VALUES
  ('shelter_1', 'Refugio Huellitas de Esperanza', true, 'Bogotá / Chicó', 'adopciones@huellitas.org', '+57 310 1234567'),
  ('shelter_2', 'Fundación Patas y Colas', true, 'Medellín / El Poblado', 'contacto@patasycolas.co', '+57 312 9876543'),
  ('shelter_3', 'Santuario Animal San Roque', true, 'Cali / Granada', 'rescates@sanroque.org', '+57 315 4567890'),
  ('shelter_4', 'Albergue Rescataditos del Norte', true, 'Barranquilla / Riomar', 'hola@rescataditos.com', '+57 320 6543210')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pets (
  id, shelter_id, name, species, breed, age_years, size, energy_level,
  good_with_children, good_with_other_pets, requires_yard, status,
  image_urls, description, tags
)
VALUES
  (
    'pet_1', 'shelter_1', 'Rocky', 'dog', 'Mestizo de Golden', 2, 'medium', 'moderate',
    true, true, false, 'available',
    ARRAY['https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80'],
    'Tranquilo, cariñoso y muy sociable con otros perros. Le encanta pasear en las mañanas.',
    ARRAY['Esterilizado', 'Vacunado', 'Sociable']
  ),
  (
    'pet_2', 'shelter_2', 'Luna', 'dog', 'Border Collie Mix', 1, 'medium', 'high',
    true, false, true, 'available',
    ARRAY['https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80'],
    'Muy inteligente y enérgica. Necesita paseos largos y espacio amplio para correr.',
    ARRAY['Enérgico', 'Inteligente', 'Vacunado']
  ),
  (
    'pet_3', 'shelter_3', 'Milo', 'dog', 'Beagle Francés Mix', 4, 'small', 'low',
    true, true, false, 'available',
    ARRAY['https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=800&q=80'],
    'Ideal para apartamento. Muy tranquilo, adora dormir cerca de sus cuidadores.',
    ARRAY['Apto Apartamento', 'Cariñoso', 'Poco Ladrador']
  ),
  (
    'pet_4', 'shelter_4', 'Simba', 'cat', 'Común Europeo', 3, 'small', 'low',
    true, true, false, 'available',
    ARRAY['https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80'],
    'Gatito curioso, ronroneador y acostumbrado a vivir en interiores con ventanas protegidas.',
    ARRAY['Negativo VIF/FeLV', 'Esterilizado', 'Juguetón']
  ),
  (
    'pet_5', 'shelter_1', 'Thor', 'dog', 'Pastor Alemán Mestizo', 3, 'large', 'high',
    false, false, true, 'available',
    ARRAY['https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&w=800&q=80'],
    'Guardián leal. Requiere adoptante con experiencia previa en razas de trabajo.',
    ARRAY['Entrenado', 'Leal', 'Gran Tamaño']
  )
ON CONFLICT (id) DO NOTHING;

-- ========================================================
-- ROW LEVEL SECURITY (RLS) Y PERMISOS
-- ========================================================
ALTER TABLE public.shelters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adoption_swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, UPDATE ON public.shelters TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pets, public.adoption_swipes, public.appointments TO anon, authenticated;

-- Políticas de lectura y gestión para mascotas y refugios
DROP POLICY IF EXISTS "Mascotas visibles para todos" ON public.pets;
CREATE POLICY "Mascotas visibles para todos" ON public.pets
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Refugios pueden registrar mascotas" ON public.pets;
CREATE POLICY "Refugios pueden registrar mascotas" ON public.pets
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (shelter_id IS NOT NULL AND length(trim(name)) > 0);

DROP POLICY IF EXISTS "Refugios pueden actualizar sus mascotas" ON public.pets;
CREATE POLICY "Refugios pueden actualizar sus mascotas" ON public.pets
  FOR UPDATE
  TO anon, authenticated
  USING (shelter_id IS NOT NULL)
  WITH CHECK (shelter_id IS NOT NULL AND length(trim(name)) > 0);

DROP POLICY IF EXISTS "Refugios pueden eliminar sus mascotas" ON public.pets;
CREATE POLICY "Refugios pueden eliminar sus mascotas" ON public.pets
  FOR DELETE
  TO anon, authenticated
  USING (shelter_id IS NOT NULL);

DROP POLICY IF EXISTS "Refugios visibles para todos" ON public.shelters;
CREATE POLICY "Refugios visibles para todos" ON public.shelters
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Administradores pueden actualizar refugios" ON public.shelters;
CREATE POLICY "Administradores pueden actualizar refugios" ON public.shelters
  FOR UPDATE
  TO anon, authenticated
  USING (id IS NOT NULL)
  WITH CHECK (length(trim(name)) > 0 AND length(trim(contact_email)) > 0);

-- Políticas para swipes
DROP POLICY IF EXISTS "Refugios pueden consultar estadisticas de interes" ON public.adoption_swipes;
CREATE POLICY "Refugios pueden consultar estadisticas de interes" ON public.adoption_swipes
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Los usuarios pueden registrar y ver sus swipes" ON public.adoption_swipes;
DROP POLICY IF EXISTS "Usuarios autenticados gestionan sus swipes" ON public.adoption_swipes;
CREATE POLICY "Usuarios autenticados gestionan sus swipes" ON public.adoption_swipes
  FOR ALL
  TO authenticated
  USING ((select auth.uid())::text = adopter_id)
  WITH CHECK ((select auth.uid())::text = adopter_id);

DROP POLICY IF EXISTS "Modo demo gestiona swipes de prueba" ON public.adoption_swipes;
CREATE POLICY "Modo demo gestiona swipes de prueba" ON public.adoption_swipes
  FOR ALL
  TO anon
  USING (adopter_id = 'usr_demo_123')
  WITH CHECK (adopter_id = 'usr_demo_123');

-- Políticas para citas:
-- 1) Lectura habilitada para validar disponibilidad y evitar solapamientos de horarios
DROP POLICY IF EXISTS "Los usuarios pueden gestionar sus citas" ON public.appointments;
DROP POLICY IF EXISTS "Disponibilidad de citas visible para evitar colisiones" ON public.appointments;
CREATE POLICY "Disponibilidad de citas visible para evitar colisiones" ON public.appointments
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 2) Creación y eliminación para usuarios autenticados y modo demo
DROP POLICY IF EXISTS "Usuarios autenticados crean sus citas" ON public.appointments;
CREATE POLICY "Usuarios autenticados crean sus citas" ON public.appointments
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid())::text = adopter_id);

DROP POLICY IF EXISTS "Usuarios autenticados eliminan sus citas" ON public.appointments;
CREATE POLICY "Usuarios autenticados eliminan sus citas" ON public.appointments
  FOR DELETE
  TO authenticated
  USING ((select auth.uid())::text = adopter_id);

DROP POLICY IF EXISTS "Modo demo crea citas de prueba" ON public.appointments;
CREATE POLICY "Modo demo crea citas de prueba" ON public.appointments
  FOR INSERT
  TO anon
  WITH CHECK (adopter_id = 'usr_demo_123');

DROP POLICY IF EXISTS "Modo demo elimina citas de prueba" ON public.appointments;
CREATE POLICY "Modo demo elimina citas de prueba" ON public.appointments
  FOR DELETE
  TO anon
  USING (adopter_id = 'usr_demo_123');

-- 3) Actualización de estado de citas por refugios y adoptantes
DROP POLICY IF EXISTS "Usuarios autenticados actualizan sus citas" ON public.appointments;
DROP POLICY IF EXISTS "Modo demo actualiza citas de prueba" ON public.appointments;
DROP POLICY IF EXISTS "Refugios y adoptantes pueden actualizar estado de citas" ON public.appointments;
CREATE POLICY "Refugios y adoptantes pueden actualizar estado de citas" ON public.appointments
  FOR UPDATE
  TO anon, authenticated
  USING (shelter_id IS NOT NULL)
  WITH CHECK (status IN ('pending', 'confirmed', 'cancelled'));

-- Recargar la caché del esquema de PostgREST inmediatamente
NOTIFY pgrst, 'reload schema';
