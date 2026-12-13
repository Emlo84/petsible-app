import { supabase } from './client'
import type { Pet, Shelter, Species, PetSize, EnergyLevel, PetStatus } from '../../types/pet'
import type { Appointment, AppointmentStatus } from '../../types/appointment'
import { MOCK_SHELTERS, MOCK_PETS } from '../../data/mockData'

export interface ServiceResponse<T> {
  data: T | null
  error: string | null
}

export interface ShelterAppointmentItem extends Appointment {
  petName: string
  petBreed?: string
  petImageUrl?: string
}

export interface SavePetDTO {
  shelterId: string
  name: string
  species: Species
  breed: string
  ageYears: number
  size: PetSize
  energyLevel: EnergyLevel
  goodWithChildren: boolean
  goodWithOtherPets: boolean
  requiresYard: boolean
  status: PetStatus
  imageUrls: string[]
  description: string
  tags: string[]
}

export interface UpdateShelterDTO {
  name: string
  city: string
  contactEmail: string
  phone?: string
}

const DEFAULT_DOG_IMAGE =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80'
const DEFAULT_CAT_IMAGE =
  'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80'

interface RawShelterRow {
  id: string
  name: string
  is_verified: boolean
  city: string
  contact_email: string
  phone: string | null
}

interface RawPetRow {
  id: string
  shelter_id: string
  name: string
  species: Species
  breed: string
  age_years: number | string
  size: PetSize
  energy_level: EnergyLevel
  good_with_children: boolean
  good_with_other_pets: boolean
  requires_yard: boolean
  status: PetStatus
  image_urls: string[] | null
  description: string | null
  tags: string[] | null
  shelter?: RawShelterRow | RawShelterRow[] | null
}

interface RawAppointmentRow {
  id: string
  pet_id: string
  adopter_id: string
  shelter_id: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  notes: string | null
  created_at: string
  pet?: { name: string; breed: string; image_urls: string[] | null } | { name: string; breed: string; image_urls: string[] | null }[] | null
}

function mapShelter(row: RawShelterRow): Shelter {
  return {
    id: row.id,
    name: row.name,
    isVerified: Boolean(row.is_verified),
    city: row.city,
    contactEmail: row.contact_email,
    phone: row.phone || undefined,
  }
}

function mapPet(row: RawPetRow, fallbackShelter?: Shelter): Pet {
  const joinedShelter = Array.isArray(row.shelter) ? row.shelter[0] : row.shelter
  const shelter = joinedShelter ? mapShelter(joinedShelter) : fallbackShelter
  const defaultImg = row.species === 'cat' ? DEFAULT_CAT_IMAGE : DEFAULT_DOG_IMAGE

  return {
    id: row.id,
    name: row.name,
    species: row.species,
    breed: row.breed,
    ageYears: Number(row.age_years),
    size: row.size,
    energyLevel: row.energy_level,
    goodWithChildren: Boolean(row.good_with_children),
    goodWithOtherPets: Boolean(row.good_with_other_pets),
    requiresYard: Boolean(row.requires_yard),
    status: row.status,
    shelterId: row.shelter_id,
    shelter,
    imageUrls: row.image_urls && row.image_urls.length > 0 ? row.image_urls : [defaultImg],
    description: row.description || '',
    tags: row.tags || [],
  }
}

/**
 * Servicio dedicado al Portal de Administración de Refugios.
 * Permite gestionar información del refugio, catálogo de mascotas,
 * citas agendadas y métricas de interés en Supabase.
 */
export class ShelterService {
  public static async fetchShelters(): Promise<ServiceResponse<Shelter[]>> {
    try {
      const { data, error } = await supabase
        .from('shelters')
        .select('id, name, is_verified, city, contact_email, phone')
        .order('id', { ascending: true })

      if (error || !data || data.length === 0) {
        return {
          data: Object.values(MOCK_SHELTERS),
          error: error ? error.message : null,
        }
      }

      return {
        data: (data as RawShelterRow[]).map(mapShelter),
        error: null,
      }
    } catch (err) {
      return {
        data: Object.values(MOCK_SHELTERS),
        error: err instanceof Error ? err.message : 'Error al cargar refugios.',
      }
    }
  }

  public static async updateShelter(
    shelterId: string,
    dto: UpdateShelterDTO
  ): Promise<ServiceResponse<Shelter>> {
    try {
      const { data, error } = await supabase
        .from('shelters')
        .update({
          name: dto.name.trim(),
          city: dto.city.trim(),
          contact_email: dto.contactEmail.trim(),
          phone: dto.phone?.trim() || null,
        })
        .eq('id', shelterId)
        .select('id, name, is_verified, city, contact_email, phone')
        .single()

      if (error || !data) {
        return { data: null, error: error?.message || 'No se pudo actualizar el refugio.' }
      }

      return { data: mapShelter(data as RawShelterRow), error: null }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Error al actualizar el refugio.',
      }
    }
  }

  public static async fetchAllCatalogPets(): Promise<ServiceResponse<Pet[]>> {
    try {
      const { data, error } = await supabase
        .from('pets')
        .select(`
          id,
          shelter_id,
          name,
          species,
          breed,
          age_years,
          size,
          energy_level,
          good_with_children,
          good_with_other_pets,
          requires_yard,
          status,
          image_urls,
          description,
          tags,
          shelter:shelters (
            id,
            name,
            is_verified,
            city,
            contact_email,
            phone
          )
        `)
        .order('created_at', { ascending: true })

      if (error || !data || data.length === 0) {
        return {
          data: MOCK_PETS,
          error: error ? error.message : null,
        }
      }

      return {
        data: (data as unknown as RawPetRow[]).map((row) => mapPet(row)),
        error: null,
      }
    } catch (err) {
      return {
        data: MOCK_PETS,
        error: err instanceof Error ? err.message : 'Error al cargar mascotas.',
      }
    }
  }

  public static async fetchShelterPets(
    shelterId: string,
    shelterInfo?: Shelter
  ): Promise<ServiceResponse<Pet[]>> {
    try {
      const { data, error } = await supabase
        .from('pets')
        .select(`
          id,
          shelter_id,
          name,
          species,
          breed,
          age_years,
          size,
          energy_level,
          good_with_children,
          good_with_other_pets,
          requires_yard,
          status,
          image_urls,
          description,
          tags
        `)
        .eq('shelter_id', shelterId)
        .order('created_at', { ascending: false })

      if (error) {
        return { data: null, error: error.message }
      }

      return {
        data: ((data || []) as RawPetRow[]).map((row) => mapPet(row, shelterInfo)),
        error: null,
      }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Error al cargar mascotas del refugio.',
      }
    }
  }

  public static async createPet(
    dto: SavePetDTO,
    shelterInfo?: Shelter
  ): Promise<ServiceResponse<Pet>> {
    try {
      const defaultImg = dto.species === 'cat' ? DEFAULT_CAT_IMAGE : DEFAULT_DOG_IMAGE
      const cleanImages = dto.imageUrls.map((u) => u.trim()).filter(Boolean)

      const { data, error } = await supabase
        .from('pets')
        .insert({
          shelter_id: dto.shelterId,
          name: dto.name.trim(),
          species: dto.species,
          breed: dto.breed.trim(),
          age_years: dto.ageYears,
          size: dto.size,
          energy_level: dto.energyLevel,
          good_with_children: dto.goodWithChildren,
          good_with_other_pets: dto.goodWithOtherPets,
          requires_yard: dto.requiresYard,
          status: dto.status,
          image_urls: cleanImages.length > 0 ? cleanImages : [defaultImg],
          description: dto.description.trim(),
          tags: dto.tags.map((t) => t.trim()).filter(Boolean),
        })
        .select()
        .single()

      if (error || !data) {
        return { data: null, error: error?.message || 'No se pudo registrar la mascota.' }
      }

      return { data: mapPet(data as RawPetRow, shelterInfo), error: null }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Error inesperado al registrar mascota.',
      }
    }
  }

  public static async updatePet(
    petId: string,
    dto: Partial<SavePetDTO>,
    shelterInfo?: Shelter
  ): Promise<ServiceResponse<Pet>> {
    try {
      const payload: Record<string, unknown> = {}
      if (dto.name !== undefined) payload.name = dto.name.trim()
      if (dto.species !== undefined) payload.species = dto.species
      if (dto.breed !== undefined) payload.breed = dto.breed.trim()
      if (dto.ageYears !== undefined) payload.age_years = dto.ageYears
      if (dto.size !== undefined) payload.size = dto.size
      if (dto.energyLevel !== undefined) payload.energy_level = dto.energyLevel
      if (dto.goodWithChildren !== undefined) payload.good_with_children = dto.goodWithChildren
      if (dto.goodWithOtherPets !== undefined) payload.good_with_other_pets = dto.goodWithOtherPets
      if (dto.requiresYard !== undefined) payload.requires_yard = dto.requiresYard
      if (dto.status !== undefined) payload.status = dto.status
      if (dto.imageUrls !== undefined) {
        const cleanImages = dto.imageUrls.map((u) => u.trim()).filter(Boolean)
        if (cleanImages.length > 0) {
          payload.image_urls = cleanImages
        }
      }
      if (dto.description !== undefined) payload.description = dto.description.trim()
      if (dto.tags !== undefined) {
        payload.tags = dto.tags.map((t) => t.trim()).filter(Boolean)
      }

      const { data, error } = await supabase
        .from('pets')
        .update(payload)
        .eq('id', petId)
        .select()
        .single()

      if (error || !data) {
        return { data: null, error: error?.message || 'No se pudo actualizar la mascota.' }
      }

      return { data: mapPet(data as RawPetRow, shelterInfo), error: null }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Error inesperado al actualizar mascota.',
      }
    }
  }

  public static async deletePet(petId: string): Promise<ServiceResponse<boolean>> {
    try {
      const { error } = await supabase.from('pets').delete().eq('id', petId)
      if (error) {
        return { data: false, error: error.message }
      }
      return { data: true, error: null }
    } catch (err) {
      return {
        data: false,
        error: err instanceof Error ? err.message : 'Error al eliminar la mascota.',
      }
    }
  }

  public static async fetchShelterAppointments(
    shelterId: string
  ): Promise<ServiceResponse<ShelterAppointmentItem[]>> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          pet_id,
          adopter_id,
          shelter_id,
          start_time,
          end_time,
          status,
          notes,
          created_at,
          pet:pets (
            name,
            breed,
            image_urls
          )
        `)
        .eq('shelter_id', shelterId)
        .order('start_time', { ascending: true })

      if (error) {
        return { data: null, error: error.message }
      }

      const mapped: ShelterAppointmentItem[] = ((data || []) as unknown as RawAppointmentRow[]).map(
        (row) => {
          const joinedPet = Array.isArray(row.pet) ? row.pet[0] : row.pet
          return {
            id: row.id,
            petId: row.pet_id,
            adopterId: row.adopter_id,
            shelterId: row.shelter_id,
            startDateTime: row.start_time,
            endDateTime: row.end_time,
            status: row.status,
            notes: row.notes || undefined,
            createdAt: row.created_at,
            petName: joinedPet?.name || row.pet_id,
            petBreed: joinedPet?.breed,
            petImageUrl: joinedPet?.image_urls?.[0],
          }
        }
      )

      return { data: mapped, error: null }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Error al cargar citas del refugio.',
      }
    }
  }

  public static async updateAppointmentStatus(
    appointmentId: string,
    status: AppointmentStatus
  ): Promise<ServiceResponse<AppointmentStatus>> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId)
        .select('status')
        .single()

      if (error || !data) {
        return { data: null, error: error?.message || 'No se pudo actualizar la cita.' }
      }

      return { data: data.status as AppointmentStatus, error: null }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Error al actualizar estado de cita.',
      }
    }
  }

  public static async fetchShelterInterestCounts(
    petIds: string[]
  ): Promise<ServiceResponse<Record<string, number>>> {
    if (petIds.length === 0) {
      return { data: {}, error: null }
    }

    try {
      const { data, error } = await supabase
        .from('adoption_swipes')
        .select('pet_id')
        .in('pet_id', petIds)
        .eq('action', 'interested')

      if (error) {
        return { data: {}, error: error.message }
      }

      const counts: Record<string, number> = {}
      for (const row of data || []) {
        counts[row.pet_id] = (counts[row.pet_id] || 0) + 1
      }
      return { data: counts, error: null }
    } catch (err) {
      return {
        data: {},
        error: err instanceof Error ? err.message : 'Error al consultar estadísticas.',
      }
    }
  }
}

