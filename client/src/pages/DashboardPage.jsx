import { useEffect, useState } from "react";
import DPExplanation from "../components/DPExplanation";
import MapView from "../components/MapView";
import RouteInsights from "../components/RouteInsights";
import SavedRoutesPanel from "../components/SavedRoutesPanel";
import StopManager from "../components/StopManager";
import {
  fetchSavedRoutes,
  optimizeRoute,
  saveRoute,
} from "../services/api";
import { buildRouteCoordinatesFromSavedRoute } from "../utils/routeMetrics";
import { sampleRoutes } from "../utils/sampleRoutes";

function DashboardPage() {
  const [locations, setLocations] = useState([]);
  const [mode, setMode] = useState("distance");
  const [returnToStart, setReturnToStart] = useState(true);
  const [result, setResult] = useState(null);
  const [savedRoutes, setSavedRoutes] = useState([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSavedRoutes();
  }, []);

  async function loadSavedRoutes() {
    try {
      const routes = await fetchSavedRoutes();
      setSavedRoutes(routes);
    } catch (loadError) {
      setSavedRoutes([]);
    }
  }

  function addLocation(location) {
    setLocations((currentLocations) => [
      ...currentLocations,
      {
        ...location,
        id: crypto.randomUUID(),
      },
    ]);
    setResult(null);
    setError("");
  }

  function removeLocation(locationId) {
    setLocations((currentLocations) =>
      currentLocations.filter((location) => location.id !== locationId)
    );
    setResult(null);
  }

  function loadSample(locationsFromSample) {
    setLocations(
      locationsFromSample.map((location) => ({
        ...location,
        id: crypto.randomUUID(),
      }))
    );
    setResult(null);
    setError("");
  }

  async function handleOptimize() {
    try {
      setIsOptimizing(true);
      setError("");

      const optimized = await optimizeRoute({
        locations,
        mode,
        returnToStart,
      });

      setResult(optimized);
    } catch (optimizeError) {
      setError(optimizeError.message);
    } finally {
      setIsOptimizing(false);
    }
  }

  async function handleSaveRoute() {
    if (!result) {
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await saveRoute({
        name: `Saved ${new Date().toLocaleTimeString()}`,
        locations,
        mode,
        returnToStart,
        optimizedResult: result,
      });

      await loadSavedRoutes();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleLoadSavedRoute(route) {
    const restoredLocations = [...(route.locations?.length ? route.locations : route.orderedStops)]
      .sort(
        (first, second) =>
          (first.order ?? first.index ?? 0) - (second.order ?? second.index ?? 0)
      )
      .map((stop) => ({
        id: crypto.randomUUID(),
        name: stop.name,
        latitude: stop.latitude,
        longitude: stop.longitude,
      }));

    setLocations(restoredLocations);
    setMode(route.mode);
    setResult({
      ...route,
      routeCoordinates:
        route.routeCoordinates || buildRouteCoordinatesFromSavedRoute(route),
      computationTimeMs: route.computationTimeMs || 0,
      statesComputed: route.statesComputed || 0,
      theoreticalStateSpace: route.theoreticalStateSpace || 0,
      pathSteps: route.pathSteps || [],
      stateTablePreview: route.stateTablePreview || [],
      warnings: route.warnings || [],
      dpStateDefinition:
        route.dpStateDefinition ||
        "Saved route loaded from MongoDB. Re-run optimization to refresh DP internals.",
      complexity:
        route.complexity ||
        "Saved route metadata does not include the live DP trace. Run optimize again for the full breakdown.",
      maxDpCities: route.maxDpCities || 15,
      geometrySource: route.geometrySource || "saved-route",
      dataSource: route.dataSource || "saved-route",
      legSummaries: route.legSummaries || [],
    });
  }

  const routeCoordinates = result?.routeCoordinates || [];

  return (
    <main className="dashboard-shell">
      <section className="hero-banner">
        <div>
          <p className="eyebrow">MERN + Dynamic Programming</p>
          <h1>Smart Route Planner</h1>
          <p className="hero-copy">
            Build exact routes with a memoized Travelling Salesman solver, compare them against the user-entered path, and fall back to heuristics when the city count grows too large.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="primary-button"
            disabled={locations.length < 2 || isOptimizing}
            onClick={handleOptimize}
          >
            {isOptimizing ? "Computing..." : "Run DP Optimization"}
          </button>
          <button
            type="button"
            className="secondary-button"
            disabled={!result || isSaving}
            onClick={handleSaveRoute}
          >
            {isSaving ? "Saving..." : "Save to MongoDB"}
          </button>
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="workspace-grid">
        <div className="left-column">
          <StopManager
            locations={locations}
            onAddLocation={addLocation}
            onRemoveLocation={removeLocation}
            onLoadSample={loadSample}
            sampleRoutes={sampleRoutes}
            mode={mode}
            setMode={setMode}
            returnToStart={returnToStart}
            setReturnToStart={setReturnToStart}
            onOptimize={handleOptimize}
            isOptimizing={isOptimizing}
          />

          <SavedRoutesPanel
            savedRoutes={savedRoutes}
            onLoadRoute={handleLoadSavedRoute}
            onRefreshRoutes={loadSavedRoutes}
          />
        </div>

        <div className="right-column">
          <section className="panel">
            <div className="panel-section">
              <div className="section-title-row">
                <h2>Interactive Map</h2>
                <span className="section-badge">
                  {routeCoordinates.length > 1 ? "Optimized route visible" : "Click to add stops"}
                </span>
              </div>
              <p className="helper-text">
                Click anywhere on the map to add coordinates instantly. When an optimized route exists, the orange polyline shows the planned loop.
              </p>
            </div>

            <MapView
              locations={locations}
              routeCoordinates={routeCoordinates}
              onMapAdd={addLocation}
            />
          </section>

          <RouteInsights result={result} />
          <DPExplanation result={result} />
        </div>
      </section>
    </main>
  );
}

export default DashboardPage;
