import { getCollection } from 'astro:content'

/**
 * Location registry entry (src/data/locations.yaml).
 * NOTE: the YAML registry file contains a LIST of entries, so the Astro
 * collection entry data is an array of these records. We flatten it and
 * work directly with LocationData (no CollectionEntry wrapper).
 */
export interface LocationData {
  id: string
  name: string
  type: string
  location?: string
  coordinates?: string
  planted_date?: string
  guardian_ids?: string[]
  url?: string
  sameAs?: string[]
  image?: string
  access?: string
  license_note?: string
  note?: string
  schema_type?: string
}

/**
 * Guardian registry entry (src/data/guardians.yaml).
 * Same flattening rule as locations.
 */
export interface GuardianData {
  id: string
  name: string
  type: 'персона' | 'организация' | 'сообщество'
  schema_type?: string
  base_location_id?: string
  contact_person?: string
  phone?: string
  email?: string
  location?: string
  url?: string
  sameAs?: string[]
  image?: string
  access?: string
  license_note?: string
  note?: string
  alternate_name?: string[]
}

/** Flatten a registry collection (single YAML list) into a typed array. */
// TASK-007-FIX: getCollection с union-ключом ('locations' | 'guardians') возвращает
// union списков записей; TS не может вывести единый тип flatMap — снимаем через
// unknown[] и один каст на выходе. Поведение не меняется, только типы.
async function loadRegistry<T extends { id: string }>(collection: 'locations' | 'guardians'): Promise<T[]> {
  const all = await getCollection(collection)
  const flat: unknown[] = all.flatMap(
    entry => (Array.isArray(entry.data) ? entry.data : [entry.data]) as unknown[],
  )
  return flat as T[]
}

/**
 * Soft resolve of locations by ids.
 * Missing ids do NOT fail the build — they are skipped with a warning.
 * Empty / undefined array means "no location mention".
 */
export async function resolveLocations(locationIds?: string[]): Promise<LocationData[]> {
  if (!locationIds || locationIds.length === 0) {
    return []
  }

  const entries = await loadRegistry<LocationData>('locations')
  const map = new Map<string, LocationData>()
  for (const item of entries) {
    if (item?.id && !map.has(item.id)) {
      map.set(item.id, item)
    }
  }

  const resolved: LocationData[] = []
  for (const id of locationIds) {
    const location = map.get(id)
    if (location) {
      resolved.push(location)
    }
    else {
      // ⚠️ Warning only, never an error
      console.warn(`[locations] ⚠️ id "${id}" не найден в реестре. Пропущен.`)
    }
  }

  return resolved
}

/**
 * Soft resolve of guardians by ids.
 * Missing ids do NOT fail the build — they are skipped with a warning.
 * Empty / undefined array means "no guardian mention".
 */
export async function resolveGuardians(guardianIds?: string[]): Promise<GuardianData[]> {
  if (!guardianIds || guardianIds.length === 0) {
    return []
  }

  const entries = await loadRegistry<GuardianData>('guardians')
  const map = new Map<string, GuardianData>()
  for (const item of entries) {
    if (item?.id && !map.has(item.id)) {
      map.set(item.id, item)
    }
  }

  const resolved: GuardianData[] = []
  for (const id of guardianIds) {
    const guardian = map.get(id)
    if (guardian) {
      resolved.push(guardian)
    }
    else {
      // ⚠️ Warning only, never an error
      console.warn(`[guardians] ⚠️ id "${id}" не найден в реестре. Пропущен.`)
    }
  }

  return resolved
}

/**
 * Soft resolve of a single location by id (used for guardian.base_location_id).
 * Missing id does NOT fail the build — returns undefined with a warning.
 */
export async function resolveLocationById(id?: string): Promise<LocationData | undefined> {
  if (!id) {
    return undefined
  }

  const entries = await loadRegistry<LocationData>('locations')
  const found = entries.find(entry => entry.id === id)
  if (!found) {
    console.warn(`[locations] ⚠️ id "${id}" не найден в реестре. Пропущен.`)
  }
  return found
}

/**
 * Reverse lookup: locations guarded by the given guardian id.
 * The link is stored only in locations.yaml (guardian_ids), so this is a filter.
 */
export async function getGuardedLocations(guardianId: string): Promise<LocationData[]> {
  if (!guardianId) {
    return []
  }

  const entries = await loadRegistry<LocationData>('locations')
  return entries.filter(location => location.guardian_ids?.includes(guardianId))
}

/** Parse "lat, lon" into a Schema.org GeoCoordinates object (or undefined). */
function parseGeoCoordinates(coordinates?: string): Record<string, unknown> | undefined {
  if (!coordinates) {
    return undefined
  }

  const parts = coordinates.split(',').map(part => part.trim())
  if (parts.length !== 2) {
    return undefined
  }

  const latitude = Number(parts[0])
  const longitude = Number(parts[1])
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return undefined
  }

  return { '@type': 'GeoCoordinates', latitude, longitude }
}

/**
 * Build the Place JSON-LD object for a location anchor page.
 * Only the location's own fields are included.
 */
export function buildLocationJsonLd(location: LocationData, url: string): Record<string, unknown> {
  const obj: Record<string, unknown> = {
    '@type': 'Place',
    name: location.name,
  }

  if (location.note) obj.description = location.note
  if (location.location) obj.address = location.location

  const geo = parseGeoCoordinates(location.coordinates)
  if (geo) obj.geo = geo

  if (location.image) obj.image = location.image
  if (location.sameAs?.length) obj.sameAs = location.sameAs.filter(Boolean)
  obj.url = url

  return obj
}

/**
 * Build the JSON-LD object for a guardian anchor page.
 * Type follows the entry's schema_type (Person / Organization / CollegeOrUniversity).
 * If the guardian's base location resolves, it is embedded as a nested Place.
 */
export function buildGuardianJsonLd(
  guardian: GuardianData,
  url: string,
  baseLocation?: LocationData,
  baseLocationUrl?: string,
): Record<string, unknown> {
  const schemaType = guardian.schema_type || (guardian.type === 'персона' ? 'Person' : 'Organization')

  const obj: Record<string, unknown> = {
    '@type': schemaType,
    name: guardian.name,
  }

  if (guardian.note) obj.description = guardian.note
  if (guardian.location) obj.address = guardian.location
  if (guardian.email) obj.email = guardian.email
  if (guardian.phone) obj.telephone = guardian.phone
  if (guardian.image) obj.image = guardian.image
  if (guardian.sameAs?.length) obj.sameAs = guardian.sameAs.filter(Boolean)
  obj.url = url

  if (baseLocation && baseLocationUrl) {
    obj.location = { '@type': 'Place', name: baseLocation.name, url: baseLocationUrl }
  }

  return obj
}
