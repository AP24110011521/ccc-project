const { buildCostMatrix, computePathCost } = require("../utils/distance");
const {
  MAX_DP_CITIES,
  solveNearestNeighbor,
  solveTspDP,
} = require("./tspService");
const {
  fetchRoadMatrices,
  fetchRouteGeometry,
} = require("./routingService");

function normalizeLocations(locations = []) {
  return locations.map((location, index) => {
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);

    if (
      Number.isNaN(latitude) ||
      Number.isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new Error(`Invalid coordinates at location index ${index}.`);
    }

    return {
      id: location.id || `location-${index + 1}`,
      name: location.name?.trim() || `Stop ${index + 1}`,
      latitude,
      longitude,
    };
  });
}

function toOrderedStops(routeOrder, locations) {
  return routeOrder.map((locationIndex, orderIndex) => ({
    order: orderIndex + 1,
    index: locationIndex,
    name: locations[locationIndex].name,
    latitude: locations[locationIndex].latitude,
    longitude: locations[locationIndex].longitude,
  }));
}

function buildStraightLineGeometry(routeCycle, locations, distanceMatrix, timeMatrix) {
  return {
    geometrySource: "straight-line-fallback",
    routeCoordinates: routeCycle.map((index) => [
      locations[index].latitude,
      locations[index].longitude,
    ]),
    legSummaries: routeCycle.slice(0, -1).map((fromIndex, legIndex) => {
      const toIndex = routeCycle[legIndex + 1];

      return {
        legNumber: legIndex + 1,
        summary: `${locations[fromIndex].name} -> ${locations[toIndex].name}`,
        distanceKm: Number(distanceMatrix[fromIndex][toIndex].toFixed(3)),
        durationMinutes: Number(timeMatrix[fromIndex][toIndex].toFixed(3)),
      };
    }),
  };
}

async function optimizeRoute(payload) {
  const {
    locations: rawLocations,
    mode = "distance",
    returnToStart = true,
  } = payload;
  const locations = normalizeLocations(rawLocations);

  if (locations.length < 2) {
    throw new Error("At least two locations are required for route optimization.");
  }

  let distanceMatrix = buildCostMatrix(locations, "distance");
  let timeMatrix = buildCostMatrix(locations, "time");
  let dataSource = "haversine-fallback";
  const warnings = [];

  try {
    const roadMatrices = await fetchRoadMatrices(locations);
    distanceMatrix = roadMatrices.distanceMatrix;
    timeMatrix = roadMatrices.timeMatrix;
    dataSource = roadMatrices.dataSource;
  } catch (error) {
    warnings.push(
      "Road-network distance/time data is unavailable right now, so the app used straight-line estimates as a fallback."
    );
  }

  const optimizationMatrix = mode === "time" ? timeMatrix : distanceMatrix;
  const baselineOrder = locations.map((_, index) => index);
  const baselineCycle = returnToStart ? [...baselineOrder, 0] : [...baselineOrder];

  const solver =
    locations.length > MAX_DP_CITIES ? solveNearestNeighbor : solveTspDP;
  const solution = solver(optimizationMatrix, { returnToStart });

  const optimizedDistanceKm = computePathCost(solution.routeCycle, distanceMatrix);
  const optimizedDurationMinutes = computePathCost(solution.routeCycle, timeMatrix);
  const optimizedCost = solution.totalCost;

  const baselineDistanceKm = computePathCost(baselineCycle, distanceMatrix);
  const baselineDurationMinutes = computePathCost(baselineCycle, timeMatrix);
  const baselineCost =
    mode === "time" ? baselineDurationMinutes : baselineDistanceKm;
  const improvementPercent =
    baselineCost === 0 ? 0 : ((baselineCost - optimizedCost) / baselineCost) * 100;

  let geometry = buildStraightLineGeometry(
    solution.routeCycle,
    locations,
    distanceMatrix,
    timeMatrix
  );

  if (dataSource === "osrm-road-network") {
    try {
      geometry = await fetchRouteGeometry(solution.routeCycle, locations);
    } catch (error) {
      warnings.push(
        "The road-route polyline could not be fetched, so the map is showing a straight-line fallback."
      );
    }
  }

  return {
    mode,
    returnToStart,
    algorithm: solution.algorithm,
    dataSource,
    warnings,
    cityCount: locations.length,
    maxDpCities: MAX_DP_CITIES,
    routeOrder: solution.routeOrder,
    routeCycle: solution.routeCycle,
    orderedStops: toOrderedStops(solution.routeOrder, locations),
    routeCoordinates: geometry.routeCoordinates,
    geometrySource: geometry.geometrySource,
    legSummaries: geometry.legSummaries,
    totalCost: Number(optimizedCost.toFixed(3)),
    totalDistanceKm: Number(optimizedDistanceKm.toFixed(3)),
    totalDurationMinutes: Number(optimizedDurationMinutes.toFixed(3)),
    baselineCost: Number(baselineCost.toFixed(3)),
    baselineDistanceKm: Number(baselineDistanceKm.toFixed(3)),
    baselineDurationMinutes: Number(baselineDurationMinutes.toFixed(3)),
    improvementPercent: Number(improvementPercent.toFixed(2)),
    computationTimeMs: solution.computationTimeMs,
    complexity: solution.stats.complexitySummary,
    dpStateDefinition: solution.stats.dpStateDefinition,
    theoreticalStateSpace: solution.stats.theoreticalStateSpace,
    statesComputed: solution.stats.statesComputed,
    pathSteps: solution.pathSteps,
    stateTablePreview: solution.stats.stateTablePreview,
    matrixPreview: optimizationMatrix
      .slice(0, Math.min(5, optimizationMatrix.length))
      .map((row) =>
        row
          .slice(0, Math.min(5, row.length))
          .map((value) => Number(value.toFixed(2)))
      ),
    locations,
  };
}

module.exports = {
  optimizeRoute,
};
