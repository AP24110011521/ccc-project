export function formatDistance(value) {
  return `${Number(value || 0).toFixed(2)} km`;
}

export function formatDuration(value) {
  return `${Number(value || 0).toFixed(2)} min`;
}

export function formatPercent(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

export function buildRouteCoordinatesFromSavedRoute(savedRoute) {
  if (savedRoute.routeCoordinates?.length > 0) {
    return savedRoute.routeCoordinates;
  }

  const sourceLocations =
    savedRoute.locations?.length > 0 ? savedRoute.locations : savedRoute.orderedStops;
  const locationByIndex = Object.fromEntries(
    sourceLocations.map((stop, index) => {
      const resolvedIndex =
        stop.index ?? (typeof stop.order === "number" ? stop.order - 1 : index);

      return [resolvedIndex, stop];
    })
  );

  return savedRoute.routeCycle.map((index) => [
    locationByIndex[index].latitude,
    locationByIndex[index].longitude,
  ]);
}
