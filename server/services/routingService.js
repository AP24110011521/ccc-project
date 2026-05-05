const OSRM_BASE_URL =
  process.env.OSRM_BASE_URL || "https://router.project-osrm.org";
const NOMINATIM_BASE_URL =
  process.env.NOMINATIM_BASE_URL || "https://nominatim.openstreetmap.org";

function buildCoordinateString(locations) {
  return locations
    .map((location) => `${location.longitude},${location.latitude}`)
    .join(";");
}

function formatLegSummary(leg, index) {
  return {
    legNumber: index + 1,
    summary: leg.summary || `Leg ${index + 1}`,
    distanceKm: Number((leg.distance / 1000).toFixed(3)),
    durationMinutes: Number((leg.duration / 60).toFixed(3)),
  };
}

async function fetchRoadMatrices(locations) {
  const coordinates = buildCoordinateString(locations);
  const requestUrl = `${OSRM_BASE_URL}/table/v1/driving/${coordinates}?annotations=distance,duration`;
  let response;

  try {
    response = await fetch(requestUrl, {
      headers: {
        "User-Agent": "Smart Route Planner/1.0",
      },
    });
  } catch (error) {
    throw new Error("Road distance service is unavailable right now.");
  }

  if (!response.ok) {
    throw new Error(`OSRM table request failed with status ${response.status}.`);
  }

  const payload = await response.json();

  if (!payload.distances || !payload.durations) {
    throw new Error("OSRM table response did not include distances and durations.");
  }

  return {
    dataSource: "osrm-road-network",
    distanceMatrix: payload.distances.map((row) =>
      row.map((value) => Number((value / 1000).toFixed(6)))
    ),
    timeMatrix: payload.durations.map((row) =>
      row.map((value) => Number((value / 60).toFixed(6)))
    ),
  };
}

async function fetchRouteGeometry(routeCycle, locations) {
  const orderedLocations = routeCycle.map((index) => locations[index]);
  const coordinates = buildCoordinateString(orderedLocations);
  const requestUrl =
    `${OSRM_BASE_URL}/route/v1/driving/${coordinates}` +
    "?overview=full&geometries=geojson&steps=true";
  let response;

  try {
    response = await fetch(requestUrl, {
      headers: {
        "User-Agent": "Smart Route Planner/1.0",
      },
    });
  } catch (error) {
    throw new Error("Road geometry service is unavailable right now.");
  }

  if (!response.ok) {
    throw new Error(`OSRM route request failed with status ${response.status}.`);
  }

  const payload = await response.json();
  const bestRoute = payload.routes?.[0];

  if (!bestRoute?.geometry?.coordinates) {
    throw new Error("OSRM route response did not include route geometry.");
  }

  return {
    geometrySource: "osrm-road-network",
    routeCoordinates: bestRoute.geometry.coordinates.map(([longitude, latitude]) => [
      latitude,
      longitude,
    ]),
    legSummaries: (bestRoute.legs || []).map(formatLegSummary),
  };
}

async function searchLocationSuggestions(query) {
  const requestUrl =
    `${NOMINATIM_BASE_URL}/search?format=jsonv2&limit=5&q=` +
    encodeURIComponent(query);
  let response;

  try {
    response = await fetch(requestUrl, {
      headers: {
        "Accept-Language": "en",
        "User-Agent": "Smart Route Planner/1.0",
      },
    });
  } catch (error) {
    throw new Error("Location search provider is unavailable right now.");
  }

  if (!response.ok) {
    throw new Error(`Location search failed with status ${response.status}.`);
  }

  const payload = await response.json();

  return payload.map((result) => ({
    placeId: result.place_id,
    name: result.display_name,
    latitude: Number(result.lat),
    longitude: Number(result.lon),
  }));
}

module.exports = {
  fetchRoadMatrices,
  fetchRouteGeometry,
  searchLocationSuggestions,
};
