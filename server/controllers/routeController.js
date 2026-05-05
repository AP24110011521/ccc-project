const SavedRoute = require("../models/SavedRoute");
const { isMongoAvailable } = require("../config/db");
const { optimizeRoute: optimizeRouteService } = require("../services/routeOptimizationService");
const { searchLocationSuggestions } = require("../services/routingService");

async function optimizeRoute(req, res, next) {
  try {
    const result = await optimizeRouteService(req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

async function saveRoute(req, res, next) {
  try {
    if (!isMongoAvailable()) {
      return res.status(503).json({
        message:
          "MongoDB is not connected. Start MongoDB and set MONGO_URI to enable saved routes.",
      });
    }

    const optimizationResult =
      req.body.optimizedResult || (await optimizeRouteService(req.body));
    const routeName =
      req.body.name?.trim() || `Route ${new Date().toLocaleString()}`;

    const savedRoute = await SavedRoute.create({
      name: routeName,
      mode: optimizationResult.mode,
      algorithm: optimizationResult.algorithm,
      totalCost: optimizationResult.totalCost,
      totalDistanceKm: optimizationResult.totalDistanceKm,
      totalDurationMinutes: optimizationResult.totalDurationMinutes,
      baselineCost: optimizationResult.baselineCost,
      improvementPercent: optimizationResult.improvementPercent,
      dataSource: optimizationResult.dataSource,
      routeOrder: optimizationResult.routeOrder,
      routeCycle: optimizationResult.routeCycle,
      routeCoordinates: optimizationResult.routeCoordinates,
      geometrySource: optimizationResult.geometrySource,
      legSummaries: optimizationResult.legSummaries,
      locations: optimizationResult.locations.map((location, index) => ({
        ...location,
        order: index + 1,
      })),
      orderedStops: optimizationResult.orderedStops,
      computationTimeMs: optimizationResult.computationTimeMs,
      statesComputed: optimizationResult.statesComputed,
      theoreticalStateSpace: optimizationResult.theoreticalStateSpace,
      complexity: optimizationResult.complexity,
      dpStateDefinition: optimizationResult.dpStateDefinition,
      maxDpCities: optimizationResult.maxDpCities,
      pathSteps: optimizationResult.pathSteps,
      stateTablePreview: optimizationResult.stateTablePreview,
      warnings: optimizationResult.warnings,
    });

    return res.status(201).json(savedRoute);
  } catch (error) {
    next(error);
  }
}

async function getSavedRoutes(req, res, next) {
  try {
    if (!isMongoAvailable()) {
      return res.status(200).json([]);
    }

    const savedRoutes = await SavedRoute.find().sort({ createdAt: -1 }).limit(20);
    res.status(200).json(savedRoutes);
  } catch (error) {
    next(error);
  }
}

async function searchLocations(req, res, next) {
  try {
    const query = req.query.q?.trim();

    if (!query) {
      return res.status(200).json([]);
    }

    const results = await searchLocationSuggestions(query);
    return res.status(200).json(results);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSavedRoutes,
  optimizeRoute,
  saveRoute,
  searchLocations,
};
