function toRadians(value) {
  return (value * Math.PI) / 180;
}

function haversineDistanceKm(start, end) {
  const earthRadiusKm = 6371;
  const latDiff = toRadians(end.latitude - start.latitude);
  const lngDiff = toRadians(end.longitude - start.longitude);

  const a =
    Math.sin(latDiff / 2) ** 2 +
    Math.cos(toRadians(start.latitude)) *
      Math.cos(toRadians(end.latitude)) *
      Math.sin(lngDiff / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function estimateTravelMinutes(start, end, distanceKm) {
  const latitudeSpread = Math.abs(start.latitude - end.latitude);
  const longitudeSpread = Math.abs(start.longitude - end.longitude);
  const congestionFactor = Math.min(1.45, 1 + (latitudeSpread + longitudeSpread) / 30);
  const effectiveSpeedKph = 45 / congestionFactor;

  return (distanceKm / effectiveSpeedKph) * 60;
}

function buildCostMatrix(locations, mode = "distance") {
  return locations.map((origin, originIndex) =>
    locations.map((destination, destinationIndex) => {
      if (originIndex === destinationIndex) {
        return 0;
      }

      const distanceKm = haversineDistanceKm(origin, destination);

      if (mode === "time") {
        return estimateTravelMinutes(origin, destination, distanceKm);
      }

      return distanceKm;
    })
  );
}

function computePathCost(order, matrix) {
  let total = 0;

  for (let index = 0; index < order.length - 1; index += 1) {
    total += matrix[order[index]][order[index + 1]];
  }

  return total;
}

module.exports = {
  buildCostMatrix,
  computePathCost,
  haversineDistanceKm,
};

