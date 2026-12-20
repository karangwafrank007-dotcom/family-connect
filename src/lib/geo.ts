import { LocationData } from '../types';
import { FAMILY_HUBS } from './avatars';

const GEOCODE_CACHE_KEY = 'umuryango_geocode_cache_v1';

interface CachedGeocode {
  label: string;
  ts: number;
}

function getCache(): Record<string, CachedGeocode> {
  try {
    return JSON.parse(localStorage.getItem(GEOCODE_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveCache(cache: Record<string, CachedGeocode>): void {
  try {
    const keys = Object.keys(cache);
    if (keys.length > 60) {
      keys
        .sort((a, b) => cache[a].ts - cache[b].ts)
        .slice(0, keys.length - 60)
        .forEach((k) => delete cache[k]);
    }
    localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota
  }
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function inferNearestHubLabel(lat: number, lng: number): string {
  // Check proximity to known Rwanda/Texas hubs
  for (const hub of FAMILY_HUBS) {
    const dist = haversineMeters(lat, lng, hub.lat, hub.lng);
    if (hub.id === 'texas' && dist < 800000) {
      return 'Texas, USA';
    }
    if (hub.id !== 'texas' && dist < 12000) {
      return hub.labelEn;
    }
  }
  // Rough Rwanda bounding check
  if (lat > -2.9 && lat < -1.0 && lng > 28.8 && lng < 30.9) {
    return `Rwanda (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cache = getCache();
  const cached = cache[cacheKey];
  if (cached && Date.now() - cached.ts < 1000 * 60 * 60 * 24) {
    return cached.label;
  }

  if (!navigator.onLine) {
    return inferNearestHubLabel(lat, lng);
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&zoom=14&accept-language=en`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      }
    );
    clearTimeout(timer);
    if (!res.ok) throw new Error('nominatim error');
    const data = (await res.json()) as {
      address?: {
        suburb?: string;
        neighbourhood?: string;
        city_district?: string;
        town?: string;
        city?: string;
        county?: string;
        state?: string;
        country?: string;
      };
      display_name?: string;
    };
    const a = data.address || {};
    const area = a.neighbourhood || a.suburb || a.city_district || a.town || a.county || '';
    const region = a.city || a.state || a.country || '';
    const parts = [area, region].filter((p, i, arr) => p && arr.indexOf(p) === i);
    const label = parts.length > 0 ? parts.join(', ') : inferNearestHubLabel(lat, lng);

    cache[cacheKey] = { label, ts: Date.now() };
    saveCache(cache);
    return label;
  } catch {
    return inferNearestHubLabel(lat, lng);
  }
}

export function buildGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function requestCurrentLocation(): Promise<LocationData> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy || 0);
        const placeLabel = await reverseGeocode(lat, lng);
        resolve({
          lat,
          lng,
          accuracy,
          placeLabel,
          updatedAt: pos.timestamp || Date.now(),
        });
      },
      (err) => reject(err),
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      }
    );
  });
}

export function watchUserLocation(
  onUpdate: (loc: LocationData) => void,
  onError?: (err: GeolocationPositionError) => void
): () => void {
  if (!('geolocation' in navigator)) return () => {};
  let lastLat = 0;
  let lastLng = 0;
  let lastTime = 0;

  const watchId = navigator.geolocation.watchPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const now = Date.now();
      const moved = lastTime === 0 ? Infinity : haversineMeters(lastLat, lastLng, lat, lng);
      // Throttle updates: first fix immediately, otherwise >50m moved or >5 minutes elapsed
      if (moved < 50 && now - lastTime < 5 * 60 * 1000) return;

      lastLat = lat;
      lastLng = lng;
      lastTime = now;

      const accuracy = Math.round(pos.coords.accuracy || 0);
      const placeLabel = await reverseGeocode(lat, lng);
      onUpdate({
        lat,
        lng,
        accuracy,
        placeLabel,
        updatedAt: now,
      });
    },
    (err) => onError?.(err),
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000,
    }
  );

  return () => navigator.geolocation.clearWatch(watchId);
}
