import React, { useState, useEffect, useCallback } from 'react'
import type { Pet, Shelter, Species, PetSize, EnergyLevel, PetStatus } from '../../types/pet'
import type { AppointmentStatus } from '../../types/appointment'
import {
  ShelterService,
  type ShelterAppointmentItem,
  type SavePetDTO,
} from '../../services/supabase/shelterService'

interface ShelterAdminPortalProps {
  shelters: Shelter[]
  initialShelterId?: string
  onBackToCatalog: () => void
  onDataChanged: () => void
}

type AdminTab = 'appointments' | 'pets' | 'profile'
type AppointmentFilter = 'all' | AppointmentStatus

const STATUS_BADGES: Record<AppointmentStatus, { label: string; classes: string; icon: string }> = {
  pending: {
    label: 'Pendiente',
    classes: 'bg-tertiary-fixed text-on-tertiary-fixed border border-tertiary/20',
    icon: 'schedule',
  },
  confirmed: {
    label: 'Confirmada',
    classes: 'bg-secondary-container text-on-secondary-container border border-secondary/30',
    icon: 'check_circle',
  },
  cancelled: {
    label: 'Cancelada',
    classes: 'bg-error-container text-on-error-container border border-error/20',
    icon: 'cancel',
  },
}

const PET_STATUS_LABELS: Record<PetStatus, string> = {
  available: 'Disponible',
  in_process: 'En proceso',
  adopted: 'Adoptado',
}

const SIZE_LABELS: Record<PetSize, string> = {
  small: 'Pequeño',
  medium: 'Mediano',
  large: 'Grande',
}

const ENERGY_LABELS: Record<EnergyLevel, string> = {
  low: 'Tranquila',
  moderate: 'Media',
  high: 'Alta',
}

function formatAppointmentRange(startIso: string, endIso: string): { dateLabel: string; timeLabel: string } {
  const start = new Date(startIso)
  const end = new Date(endIso)
  const dateLabel = start.toLocaleDateString('es-CO', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
  const startTime = start.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
  const endTime = end.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
  return { dateLabel, timeLabel: `${startTime} – ${endTime}` }
}

interface PetFormState {
  name: string
  species: Species
  breed: string
  ageYears: string
  size: PetSize
  energyLevel: EnergyLevel
  status: PetStatus
  goodWithChildren: boolean
  goodWithOtherPets: boolean
  requiresYard: boolean
  imageUrl: string
  description: string
  tagsText: string
}

const EMPTY_PET_FORM: PetFormState = {
  name: '',
  species: 'dog',
  breed: '',
  ageYears: '2',
  size: 'medium',
  energyLevel: 'moderate',
  status: 'available',
  goodWithChildren: true,
  goodWithOtherPets: true,
  requiresYard: false,
  imageUrl: '',
  description: '',
  tagsText: 'Vacunado, Esterilizado',
}

export const ShelterAdminPortal: React.FC<ShelterAdminPortalProps> = ({
  shelters,
  initialShelterId,
  onBackToCatalog,
  onDataChanged,
}) => {
  const defaultId = initialShelterId || shelters[0]?.id || 'shelter_1'
  const [selectedShelterId, setSelectedShelterId] = useState<string>(defaultId)
  const [activeTab, setActiveTab] = useState<AdminTab>('appointments')
  const [appointmentFilter, setAppointmentFilter] = useState<AppointmentFilter>('all')

  // Datos cargados desde Supabase
  const [pets, setPets] = useState<Pet[]>([])
  const [appointments, setAppointments] = useState<ShelterAppointmentItem[]>([])
  const [interestCounts, setInterestCounts] = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Estado formulario de mascota (crear / editar)
  const [showPetForm, setShowPetForm] = useState<boolean>(false)
  const [editingPetId, setEditingPetId] = useState<string | null>(null)
  const [petForm, setPetForm] = useState<PetFormState>(EMPTY_PET_FORM)
  const [isSavingPet, setIsSavingPet] = useState<boolean>(false)

  // Estado formulario de perfil del refugio
  const selectedShelter = shelters.find((s) => s.id === selectedShelterId) || shelters[0]
  const [shelterName, setShelterName] = useState<string>(selectedShelter?.name || '')
  const [shelterCity, setShelterCity] = useState<string>(selectedShelter?.city || '')
  const [shelterEmail, setShelterEmail] = useState<string>(selectedShelter?.contactEmail || '')
  const [shelterPhone, setShelterPhone] = useState<string>(selectedShelter?.phone || '')
  const [isSavingShelter, setIsSavingShelter] = useState<boolean>(false)
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState<string | null>(null)

  // Sincronizar si cambia initialShelterId externamente
  useEffect(() => {
    if (initialShelterId && initialShelterId !== selectedShelterId) {
      setSelectedShelterId(initialShelterId)
    }
  }, [initialShelterId, selectedShelterId])

  // Sincronizar campos editables del refugio cuando cambia el refugio seleccionado
  useEffect(() => {
    if (selectedShelter) {
      setShelterName(selectedShelter.name)
      setShelterCity(selectedShelter.city)
      setShelterEmail(selectedShelter.contactEmail)
      setShelterPhone(selectedShelter.phone || '')
    }
  }, [selectedShelter])

  const loadShelterDashboard = useCallback(async () => {
    if (!selectedShelterId) return
    setIsLoading(true)
    try {
      const [petsRes, apptsRes] = await Promise.all([
        ShelterService.fetchShelterPets(selectedShelterId, selectedShelter),
        ShelterService.fetchShelterAppointments(selectedShelterId),
      ])

      const loadedPets = petsRes.data || []
      setPets(loadedPets)
      setAppointments(apptsRes.data || [])

      if (petsRes.error || apptsRes.error) {
        setBanner({
          type: 'error',
          message: petsRes.error || apptsRes.error || 'Error al cargar datos del refugio.',
        })
      }

      const petIds = loadedPets.map((p) => p.id)
      const interestsRes = await ShelterService.fetchShelterInterestCounts(petIds)
      setInterestCounts(interestsRes.data || {})
    } finally {
      setIsLoading(false)
    }
  }, [selectedShelterId, selectedShelter])

  useEffect(() => {
    void loadShelterDashboard()
  }, [loadShelterDashboard])

  const showTempBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message })
    window.setTimeout(() => {
      setBanner((prev) => (prev?.message === message ? null : prev))
    }, 4500)
  }

  // --- Acciones de Citas ---
  const handleUpdateAppointmentStatus = async (
    appointmentId: string,
    newStatus: AppointmentStatus
  ) => {
    setUpdatingAppointmentId(appointmentId)
    try {
      const res = await ShelterService.updateAppointmentStatus(appointmentId, newStatus)
      if (res.error) {
        showTempBanner('error', `No se pudo actualizar la cita: ${res.error}`)
      } else {
        setAppointments((prev) =>
          prev.map((a) => (a.id === appointmentId ? { ...a, status: newStatus } : a))
        )
        const actionLabel =
          newStatus === 'confirmed'
            ? 'Cita confirmada correctamente.'
            : newStatus === 'cancelled'
              ? 'Cita cancelada. El bloque horario quedó disponible nuevamente.'
              : 'Cita marcada como pendiente.'
        showTempBanner('success', actionLabel)
      }
    } finally {
      setUpdatingAppointmentId(null)
    }
  }

  // --- Acciones de Mascotas ---
  const openCreatePetForm = () => {
    setEditingPetId(null)
    setPetForm(EMPTY_PET_FORM)
    setShowPetForm(true)
  }

  const openEditPetForm = (pet: Pet) => {
    setEditingPetId(pet.id)
    setPetForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      ageYears: String(pet.ageYears),
      size: pet.size,
      energyLevel: pet.energyLevel,
      status: pet.status,
      goodWithChildren: pet.goodWithChildren,
      goodWithOtherPets: pet.goodWithOtherPets,
      requiresYard: pet.requiresYard,
      imageUrl: pet.imageUrls[0] || '',
      description: pet.description,
      tagsText: (pet.tags || []).join(', '),
    })
    setShowPetForm(true)
  }

  const handleSavePet = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!petForm.name.trim() || !petForm.breed.trim()) {
      showTempBanner('error', 'El nombre y la raza de la mascota son obligatorios.')
      return
    }

    setIsSavingPet(true)
    try {
      const dto: SavePetDTO = {
        shelterId: selectedShelterId,
        name: petForm.name,
        species: petForm.species,
        breed: petForm.breed,
        ageYears: Math.max(0, Number(petForm.ageYears) || 1),
        size: petForm.size,
        energyLevel: petForm.energyLevel,
        status: petForm.status,
        goodWithChildren: petForm.goodWithChildren,
        goodWithOtherPets: petForm.goodWithOtherPets,
        requiresYard: petForm.requiresYard,
        imageUrls: petForm.imageUrl.trim() ? [petForm.imageUrl.trim()] : [],
        description: petForm.description,
        tags: petForm.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }

      if (editingPetId) {
        const res = await ShelterService.updatePet(editingPetId, dto, selectedShelter)
        if (res.error || !res.data) {
          showTempBanner('error', res.error || 'Error al actualizar la mascota.')
        } else {
          setPets((prev) => prev.map((p) => (p.id === editingPetId ? res.data! : p)))
          setShowPetForm(false)
          setEditingPetId(null)
          showTempBanner('success', `Se actualizó la ficha de ${res.data.name}.`)
          onDataChanged()
        }
      } else {
        const res = await ShelterService.createPet(dto, selectedShelter)
        if (res.error || !res.data) {
          showTempBanner('error', res.error || 'Error al registrar la mascota.')
        } else {
          setPets((prev) => [res.data!, ...prev])
          setShowPetForm(false)
          showTempBanner('success', `${res.data.name} fue publicada y ya está disponible en el catálogo.`)
          onDataChanged()
        }
      }
    } finally {
      setIsSavingPet(false)
    }
  }

  const handleQuickPetStatus = async (pet: Pet, newStatus: PetStatus) => {
    const res = await ShelterService.updatePet(pet.id, { status: newStatus }, selectedShelter)
    if (res.error || !res.data) {
      showTempBanner('error', res.error || 'No se pudo cambiar el estado.')
    } else {
      setPets((prev) => prev.map((p) => (p.id === pet.id ? res.data! : p)))
      showTempBanner('success', `Estado de ${pet.name} actualizado a "${PET_STATUS_LABELS[newStatus]}".`)
      onDataChanged()
    }
  }

  const handleDeletePet = async (pet: Pet) => {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar a ${pet.name} del catálogo de ${selectedShelter?.name || 'este refugio'}? Esta acción también eliminará sus citas asociadas.`
    )
    if (!confirmed) return

    const res = await ShelterService.deletePet(pet.id)
    if (res.error) {
      showTempBanner('error', `No se pudo eliminar: ${res.error}`)
    } else {
      setPets((prev) => prev.filter((p) => p.id !== pet.id))
      setAppointments((prev) => prev.filter((a) => a.petId !== pet.id))
      showTempBanner('success', `${pet.name} fue eliminada del refugio.`)
      onDataChanged()
    }
  }

  // --- Acciones de Información del Refugio ---
  const handleSaveShelterProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shelterName.trim() || !shelterEmail.trim()) {
      showTempBanner('error', 'El nombre y el correo de contacto son obligatorios.')
      return
    }
    setIsSavingShelter(true)
    try {
      const res = await ShelterService.updateShelter(selectedShelterId, {
        name: shelterName,
        city: shelterCity,
        contactEmail: shelterEmail,
        phone: shelterPhone,
      })
      if (res.error) {
        showTempBanner('error', `No se pudo guardar: ${res.error}`)
      } else {
        showTempBanner('success', 'Información del refugio actualizada correctamente en Supabase.')
        onDataChanged()
      }
    } finally {
      setIsSavingShelter(false)
    }
  }

  // Métricas calculadas
  const availableCount = pets.filter((p) => p.status === 'available').length
  const inProcessOrAdoptedCount = pets.filter((p) => p.status !== 'available').length
  const pendingAppointmentsCount = appointments.filter((a) => a.status === 'pending').length
  const activeAppointmentsCount = appointments.filter((a) => a.status !== 'cancelled').length
  const totalInterests = Object.values(interestCounts).reduce((sum, n) => sum + n, 0)

  const filteredAppointments =
    appointmentFilter === 'all'
      ? appointments
      : appointments.filter((a) => a.status === appointmentFilter)

  return (
    <section className="pt-28 pb-16 px-margin md:px-margin-tablet lg:px-margin-desktop bg-surface min-h-[82vh]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Cabecera del Portal de Refugios */}
        <div className="p-6 rounded-3xl bg-surface-container-low border border-surface-container shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToCatalog}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                Volver al catálogo público
              </button>
              <span className="text-outline-variant">&bull;</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-xs">verified</span>
                Portal de Refugios
              </span>
            </div>

            <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              Panel de Administración de Refugios
            </h1>
            <p className="text-sm text-on-surface-variant max-w-2xl">
              Gestiona las citas de adopción agendadas, administra el catálogo de tus mascotas en tiempo real y mantén actualizada la información de contacto de tu fundación.
            </p>
          </div>

          {/* Selector de Refugio Activo + Botón Refrescar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="admin-shelter-select"
                className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Refugio administrado
              </label>
              <div className="relative">
                <select
                  id="admin-shelter-select"
                  value={selectedShelterId}
                  onChange={(e) => {
                    setSelectedShelterId(e.target.value)
                    setShowPetForm(false)
                  }}
                  className="w-full sm:w-72 h-11 pl-3 pr-8 rounded-xl bg-surface border border-surface-container text-sm font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shadow-xs"
                >
                  {shelters.map((shelter) => (
                    <option key={shelter.id} value={shelter.id}>
                      {shelter.name} ({shelter.city})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void loadShelterDashboard()}
              disabled={isLoading}
              className="sm:mt-5 inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-surface border border-surface-container hover:bg-surface-container text-on-surface text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              title="Recargar datos desde Supabase"
            >
              <span className={`material-symbols-outlined text-base ${isLoading ? 'animate-spin' : ''}`}>
                refresh
              </span>
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {/* Notificación de estado */}
        {banner && (
          <div
            role="status"
            aria-live="polite"
            className={`p-4 rounded-2xl text-sm font-medium flex items-center justify-between gap-3 shadow-xs ${
              banner.type === 'success'
                ? 'bg-secondary-container text-on-secondary-container border border-secondary/30'
                : 'bg-error-container text-on-error-container border border-error/20'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">
                {banner.type === 'success' ? 'check_circle' : 'error'}
              </span>
              <span>{banner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
              aria-label="Cerrar aviso"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        )}

        {/* Tarjetas KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-on-surface-variant">Mascotas Disponibles</span>
              <span className="h-8 w-8 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">pets</span>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-on-surface">{availableCount}</p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              Visibles en el catálogo activo
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-on-surface-variant">Citas Activas</span>
              <span className="h-8 w-8 rounded-xl bg-secondary-container text-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">calendar_month</span>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-on-surface">{activeAppointmentsCount}</p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              {pendingAppointmentsCount} {pendingAppointmentsCount === 1 ? 'pendiente' : 'pendientes'} por confirmar
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-on-surface-variant">Intereses Recibidos</span>
              <span className="h-8 w-8 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">favorite</span>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-on-surface">{totalInterests}</p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              Adoptantes que marcaron "Me interesa"
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-on-surface-variant">En Proceso / Adoptadas</span>
              <span className="h-8 w-8 rounded-xl bg-surface-container text-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">volunteer_activism</span>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-on-surface">{inProcessOrAdoptedCount}</p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              De {pets.length} {pets.length === 1 ? 'mascota registrada' : 'mascotas registradas'}
            </p>
          </div>
        </div>

        {/* Barra de Pestañas */}
        <div className="flex flex-wrap items-center gap-2 border-b border-surface-container pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-lg">calendar_month</span>
            <span>Citas Agendadas</span>
            {pendingAppointmentsCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  activeTab === 'appointments'
                    ? 'bg-on-primary/20 text-on-primary'
                    : 'bg-tertiary-fixed text-on-tertiary-fixed'
                }`}
              >
                {pendingAppointmentsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pets')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'pets'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-lg">pets</span>
            <span>Mascotas del Refugio ({pets.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-lg">domain</span>
            <span>Información del Refugio</span>
          </button>
        </div>

        {/* ==================== PESTAÑA 1: CITAS AGENDADAS ==================== */}
        {activeTab === 'appointments' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-on-surface">
                  Agenda de Visitas &mdash; {selectedShelter?.name}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Confirma o cancela visitas agendadas por los adoptantes. Cancelar una cita libera automáticamente el bloque horario.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {(
                  [
                    { key: 'all', label: 'Todas' },
                    { key: 'pending', label: 'Pendientes' },
                    { key: 'confirmed', label: 'Confirmadas' },
                    { key: 'cancelled', label: 'Canceladas' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setAppointmentFilter(item.key)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                      appointmentFilter === item.key
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div className="p-12 rounded-2xl bg-surface-container-low border border-surface-container text-center text-sm text-on-surface-variant">
                Cargando citas desde Supabase...
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="p-12 rounded-2xl bg-surface-container-low border border-surface-container text-center space-y-2">
                <span className="material-symbols-outlined text-4xl text-outline">event_busy</span>
                <h3 className="text-base font-bold text-on-surface">No hay citas en esta vista</h3>
                <p className="text-xs text-on-surface-variant max-w-md mx-auto">
                  Cuando un adoptante agende una visita para alguna mascota de {selectedShelter?.name}, aparecerá aquí en tiempo real.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAppointments.map((appt) => {
                  const badge = STATUS_BADGES[appt.status]
                  const { dateLabel, timeLabel } = formatAppointmentRange(
                    appt.startDateTime,
                    appt.endDateTime
                  )
                  const isBusy = updatingAppointmentId === appt.id

                  return (
                    <div
                      key={appt.id}
                      className="p-4 sm:p-5 rounded-2xl bg-surface-container-low border border-surface-container shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        {appt.petImageUrl ? (
                          <img
                            src={appt.petImageUrl}
                            alt={appt.petName}
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-surface-container"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-2xl">pets</span>
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-on-surface">
                              Visita para {appt.petName}
                            </h3>
                            {appt.petBreed && (
                              <span className="text-xs text-on-surface-variant">
                                ({appt.petBreed})
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.classes}`}
                            >
                              <span className="material-symbols-outlined text-xs">{badge.icon}</span>
                              {badge.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-surface-variant">
                            <span className="inline-flex items-center gap-1 font-semibold text-on-surface">
                              <span className="material-symbols-outlined text-sm text-primary">
                                calendar_today
                              </span>
                              {dateLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-on-surface">
                              <span className="material-symbols-outlined text-sm text-secondary">
                                schedule
                              </span>
                              {timeLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm text-outline">
                                person
                              </span>
                              Adoptante:{' '}
                              <code className="text-[11px] bg-surface px-1.5 py-0.5 rounded border border-surface-container">
                                {appt.adopterId === 'usr_demo_123'
                                  ? 'Visitante Demo'
                                  : `${appt.adopterId.slice(0, 8)}...`}
                              </code>
                            </span>
                          </div>

                          {appt.notes && (
                            <p className="text-xs text-on-surface-variant bg-surface px-3 py-2 rounded-xl border border-surface-container mt-1.5">
                              <strong className="text-on-surface">Nota del adoptante:</strong>{' '}
                              {appt.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Acciones sobre la cita */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {appt.status !== 'confirmed' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleUpdateAppointmentStatus(appt.id, 'confirmed')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-secondary hover:bg-secondary/90 text-on-secondary text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                            Confirmar
                          </button>
                        )}
                        {appt.status !== 'cancelled' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleUpdateAppointmentStatus(appt.id, 'cancelled')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-error-container hover:bg-error text-on-error-container hover:text-on-error text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-sm">cancel</span>
                            Cancelar
                          </button>
                        )}
                        {appt.status === 'cancelled' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleUpdateAppointmentStatus(appt.id, 'pending')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface border border-surface-container hover:bg-surface-container text-on-surface text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-sm">undo</span>
                            Reabrir
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== PESTAÑA 2: GESTIÓN DE MASCOTAS ==================== */}
        {activeTab === 'pets' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-on-surface">
                  Mascotas de {selectedShelter?.name}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Las mascotas con estado <strong>Disponible</strong> aparecen automáticamente en el catálogo de adopción y son evaluadas por el algoritmo de afinidad.
                </p>
              </div>

              <button
                type="button"
                onClick={openCreatePetForm}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Registrar Nueva Mascota
              </button>
            </div>

            {/* Formulario Crear / Editar Mascota */}
            {showPetForm && (
              <form
                onSubmit={handleSavePet}
                className="p-6 rounded-2xl bg-surface-container-low border border-primary/30 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">
                      {editingPetId ? 'edit' : 'add_circle'}
                    </span>
                    {editingPetId ? 'Editar ficha de mascota' : 'Registrar nueva mascota en adopción'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPetForm(false)
                      setEditingPetId(null)
                    }}
                    className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-name">
                      Nombre *
                    </label>
                    <input
                      id="pet-name"
                      type="text"
                      required
                      value={petForm.name}
                      onChange={(e) => setPetForm({ ...petForm, name: e.target.value })}
                      placeholder="Ej. Bruno"
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-species">
                      Especie
                    </label>
                    <select
                      id="pet-species"
                      value={petForm.species}
                      onChange={(e) =>
                        setPetForm({ ...petForm, species: e.target.value as Species })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="dog">Perro</option>
                      <option value="cat">Gato</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-breed">
                      Raza / Mestizaje *
                    </label>
                    <input
                      id="pet-breed"
                      type="text"
                      required
                      value={petForm.breed}
                      onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })}
                      placeholder="Ej. Criollo mediano"
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-age">
                      Edad (años)
                    </label>
                    <input
                      id="pet-age"
                      type="number"
                      min="0"
                      max="25"
                      step="0.5"
                      value={petForm.ageYears}
                      onChange={(e) => setPetForm({ ...petForm, ageYears: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-size">
                      Tamaño
                    </label>
                    <select
                      id="pet-size"
                      value={petForm.size}
                      onChange={(e) => setPetForm({ ...petForm, size: e.target.value as PetSize })}
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="small">Pequeño</option>
                      <option value="medium">Mediano</option>
                      <option value="large">Grande</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-energy">
                      Nivel de Energía
                    </label>
                    <select
                      id="pet-energy"
                      value={petForm.energyLevel}
                      onChange={(e) =>
                        setPetForm({ ...petForm, energyLevel: e.target.value as EnergyLevel })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="low">Tranquila</option>
                      <option value="moderate">Media</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-on-surface" htmlFor="pet-status">
                      Estado de Adopción
                    </label>
                    <select
                      id="pet-status"
                      value={petForm.status}
                      onChange={(e) =>
                        setPetForm({ ...petForm, status: e.target.value as PetStatus })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="available">Disponible</option>
                      <option value="in_process">En proceso</option>
                      <option value="adopted">Adoptado</option>
                    </select>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-semibold text-on-surface" htmlFor="pet-image">
                      URL de Fotografía (opcional)
                    </label>
                    <input
                      id="pet-image"
                      type="url"
                      value={petForm.imageUrl}
                      onChange={(e) => setPetForm({ ...petForm, imageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/... (si la dejas vacía se asigna una foto por defecto)"
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                    <label className="font-semibold text-on-surface" htmlFor="pet-tags">
                      Etiquetas de salud y comportamiento (separadas por coma)
                    </label>
                    <input
                      id="pet-tags"
                      type="text"
                      value={petForm.tagsText}
                      onChange={(e) => setPetForm({ ...petForm, tagsText: e.target.value })}
                      placeholder="Vacunado, Esterilizado, Sociable"
                      className="w-full h-10 px-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                    <label className="font-semibold text-on-surface" htmlFor="pet-desc">
                      Descripción
                    </label>
                    <textarea
                      id="pet-desc"
                      rows={2}
                      value={petForm.description}
                      onChange={(e) => setPetForm({ ...petForm, description: e.target.value })}
                      placeholder="Cuenta sobre su temperamento, historia y cuidados..."
                      className="w-full p-3 rounded-xl bg-surface border border-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>
                </div>

                {/* Condiciones de Afinidad */}
                <div className="flex flex-wrap gap-5 pt-1 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={petForm.goodWithChildren}
                      onChange={(e) =>
                        setPetForm({ ...petForm, goodWithChildren: e.target.checked })
                      }
                      className="h-4 w-4 accent-primary rounded"
                    />
                    Apto para hogares con niños
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={petForm.goodWithOtherPets}
                      onChange={(e) =>
                        setPetForm({ ...petForm, goodWithOtherPets: e.target.checked })
                      }
                      className="h-4 w-4 accent-primary rounded"
                    />
                    Convive con otras mascotas
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={petForm.requiresYard}
                      onChange={(e) =>
                        setPetForm({ ...petForm, requiresYard: e.target.checked })
                      }
                      className="h-4 w-4 accent-primary rounded"
                    />
                    Requiere casa con patio
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-surface-container">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPetForm(false)
                      setEditingPetId(null)
                    }}
                    className="px-4 py-2.5 rounded-xl bg-surface border border-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPet}
                    className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingPet
                      ? 'Guardando...'
                      : editingPetId
                        ? 'Guardar Cambios'
                        : 'Publicar Mascota'}
                  </button>
                </div>
              </form>
            )}

            {/* Listado de Mascotas */}
            {isLoading ? (
              <div className="p-12 rounded-2xl bg-surface-container-low border border-surface-container text-center text-sm text-on-surface-variant">
                Cargando mascotas del refugio...
              </div>
            ) : pets.length === 0 ? (
              <div className="p-12 rounded-2xl bg-surface-container-low border border-surface-container text-center space-y-2">
                <span className="material-symbols-outlined text-4xl text-outline">pets</span>
                <h3 className="text-base font-bold text-on-surface">
                  Aún no hay mascotas registradas en este refugio
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Usa el botón "Registrar Nueva Mascota" para publicar tu primer rescatado.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pets.map((pet) => (
                  <article
                    key={pet.id}
                    className="rounded-2xl bg-surface-container-low border border-surface-container overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-surface-container">
                        <img
                          src={pet.imageUrls[0]}
                          alt={pet.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-surface/90 text-on-surface backdrop-blur">
                            {pet.species === 'dog' ? 'Perro' : 'Gato'} &bull; {pet.ageYears}{' '}
                            {pet.ageYears === 1 ? 'año' : 'años'}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary text-on-primary shadow-sm">
                            <span className="material-symbols-outlined text-xs">favorite</span>
                            {interestCounts[pet.id] || 0}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-on-surface">{pet.name}</h3>
                            <p className="text-xs text-on-surface-variant">{pet.breed}</p>
                          </div>
                          <select
                            aria-label={`Cambiar estado de ${pet.name}`}
                            value={pet.status}
                            onChange={(e) =>
                              void handleQuickPetStatus(pet, e.target.value as PetStatus)
                            }
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none ${
                              pet.status === 'available'
                                ? 'bg-secondary-container text-on-secondary-container border-secondary/30'
                                : pet.status === 'in_process'
                                  ? 'bg-tertiary-fixed text-on-tertiary-fixed border-tertiary/30'
                                  : 'bg-surface-container text-on-surface-variant border-surface-container'
                            }`}
                          >
                            <option value="available">Disponible</option>
                            <option value="in_process">En proceso</option>
                            <option value="adopted">Adoptado</option>
                          </select>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px] text-on-surface-variant">
                          <span className="px-2 py-0.5 rounded-md bg-surface border border-surface-container">
                            Tamaño {SIZE_LABELS[pet.size]}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-surface border border-surface-container">
                            Energía {ENERGY_LABELS[pet.energyLevel]}
                          </span>
                          {pet.requiresYard ? (
                            <span className="px-2 py-0.5 rounded-md bg-tertiary-fixed/50 text-on-tertiary-fixed">
                              Requiere patio
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-secondary-container/50 text-on-secondary-container">
                              Apto apartamento
                            </span>
                          )}
                        </div>

                        {pet.description && (
                          <p className="text-xs text-on-surface-variant line-clamp-2">
                            {pet.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-surface-container bg-surface/60 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPetForm(pet)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">edit</span>
                        Editar ficha
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeletePet(pet)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                        Eliminar
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== PESTAÑA 3: INFORMACIÓN DEL REFUGIO ==================== */}
        {activeTab === 'profile' && selectedShelter && (
          <div className="max-w-2xl">
            <form
              onSubmit={handleSaveShelterProfile}
              className="p-6 rounded-2xl bg-surface-container-low border border-surface-container shadow-xs space-y-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-on-surface">Datos de la Fundación / Refugio</h2>
                  <p className="text-xs text-on-surface-variant">
                    Esta información se muestra a los adoptantes en la Red de Refugios y al agendar citas.
                  </p>
                </div>
                {selectedShelter.isVerified && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary text-on-secondary text-xs font-bold shrink-0">
                    <span className="material-symbols-outlined text-sm">verified</span>
                    Verificado
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="font-semibold text-on-surface" htmlFor="shelter-name">
                    Nombre del Refugio *
                  </label>
                  <input
                    id="shelter-name"
                    type="text"
                    required
                    value={shelterName}
                    onChange={(e) => setShelterName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-container text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-on-surface" htmlFor="shelter-city">
                    Ciudad / Localidad *
                  </label>
                  <input
                    id="shelter-city"
                    type="text"
                    required
                    value={shelterCity}
                    onChange={(e) => setShelterCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-container text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-on-surface" htmlFor="shelter-phone">
                    Teléfono de Contacto
                  </label>
                  <input
                    id="shelter-phone"
                    type="tel"
                    value={shelterPhone}
                    onChange={(e) => setShelterPhone(e.target.value)}
                    placeholder="+57 310 0000000"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-container text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="font-semibold text-on-surface" htmlFor="shelter-email">
                    Correo Electrónico Institucional *
                  </label>
                  <input
                    id="shelter-email"
                    type="email"
                    required
                    value={shelterEmail}
                    onChange={(e) => setShelterEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface border border-surface-container text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-surface-container">
                <button
                  type="submit"
                  disabled={isSavingShelter}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">save</span>
                  {isSavingShelter ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}

