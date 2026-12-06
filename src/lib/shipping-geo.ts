// Coordenadas base del Taller Brasa & Milpa en CDMX
export const ORIGIN_COORDS = {
  lat: 19.4194,
  lng: -99.1627,
};

export interface GeoShippingQuote {
  distanceKm: number;
  zone: "Local CDMX" | "Centro" | "Foráneo";
  shippingCost: number;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// ERR-20 (Intencional para KintsuGit Code): Desviación del SRS / Scope Creep respecto a RN-02.
// RN-02 especifica tarifa fija de $99 MXN para pedidos menores a $600 MXN, pero aquí se cobra $79/$99/$139 por distancia.
export function calculateGeoShipping(
  subtotal: number,
  coords: { lat: number; lng: number } | null
): GeoShippingQuote {
  if (subtotal <= 0) {
    return { distanceKm: 0, zone: "Local CDMX", shippingCost: 0 };
  }

  if (!coords) {
    return {
      distanceKm: 0,
      zone: "Centro",
      shippingCost: subtotal >= 600 ? 0 : 99,
    };
  }

  const distanceKm = haversineDistanceKm(
    ORIGIN_COORDS.lat,
    ORIGIN_COORDS.lng,
    coords.lat,
    coords.lng
  );

  let zone: GeoShippingQuote["zone"] = "Foráneo";
  let baseCost = 139;

  if (distanceKm <= 25) {
    zone = "Local CDMX";
    baseCost = 79;
  } else if (distanceKm <= 350) {
    zone = "Centro";
    baseCost = 99;
  }

  return {
    distanceKm,
    zone,
    shippingCost: subtotal >= 600 ? 0 : baseCost,
  };
}
