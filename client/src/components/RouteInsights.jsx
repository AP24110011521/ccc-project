import {
  formatDistance,
  formatDuration,
  formatPercent,
} from "../utils/routeMetrics";

function RouteInsights({ result }) {
  if (!result) {
    return (
      <section className="panel">
        <div className="panel-section">
          <h2>Optimization Output</h2>
          <p className="empty-state">
            Run the optimizer to see the exact TSP route, comparison metrics, and route sequence.
          </p>
        </div>
      </section>
    );
  }

  const isRoadAccurate = result.dataSource === "osrm-road-network";
  const distanceLabel = isRoadAccurate ? "Total distance" : "Estimated distance";
  const timeLabel = isRoadAccurate ? "Total time" : "Estimated time";
  const accuracyLabel = isRoadAccurate ? "Road network verified" : "Fallback estimate";

  return (
    <section className="panel">
      <div className="panel-section">
        <div className="section-title-row">
          <h2>Optimization Output</h2>
          <span className="section-badge">{accuracyLabel}</span>
        </div>

        <p className="helper-text">
          {isRoadAccurate
            ? "These numbers come from a road-routing service and the map line follows the road network."
            : "These numbers are currently straight-line estimates because live road routing was unavailable during this run."}
        </p>

        <div className="stats-grid">
          <article className="stat-card">
            <span>{distanceLabel}</span>
            <strong>{formatDistance(result.totalDistanceKm)}</strong>
          </article>
          <article className="stat-card">
            <span>{timeLabel}</span>
            <strong>{formatDuration(result.totalDurationMinutes)}</strong>
          </article>
          <article className="stat-card">
            <span>Execution time</span>
            <strong>{result.computationTimeMs} ms</strong>
          </article>
          <article className="stat-card">
            <span>Improvement</span>
            <strong>{formatPercent(result.improvementPercent)}</strong>
          </article>
        </div>

        <div className="metrics-row">
          <span>
            Distance source: <strong>{result.dataSource}</strong>
          </span>
          <span>
            Map geometry: <strong>{result.geometrySource}</strong>
          </span>
        </div>

        {result.warnings?.length ? (
          <div className="warning-stack">
            {result.warnings.map((warning) => (
              <p key={warning} className="warning-card">
                {warning}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <div className="panel-section">
        <div className="section-title-row">
          <h3>Comparison</h3>
          <span className="section-badge">Input vs optimized</span>
        </div>

        <div className="comparison-grid">
          <div className="comparison-card">
            <span>User-entered route</span>
            <strong>
              {result.mode === "time"
                ? formatDuration(result.baselineCost)
                : formatDistance(result.baselineCost)}
            </strong>
            <p>
              Baseline distance {formatDistance(result.baselineDistanceKm)} and baseline time{" "}
              {formatDuration(result.baselineDurationMinutes)}.
            </p>
          </div>
          <div className="comparison-card accent-card">
            <span>Optimized route</span>
            <strong>
              {result.mode === "time"
                ? formatDuration(result.totalCost)
                : formatDistance(result.totalCost)}
            </strong>
            <p>
              Optimized distance {formatDistance(result.totalDistanceKm)} and optimized time{" "}
              {formatDuration(result.totalDurationMinutes)}.
            </p>
          </div>
        </div>
      </div>

      <div className="panel-section">
        <div className="section-title-row">
          <h3>Ordered Stops</h3>
          <span className="section-badge">{result.orderedStops.length} visits</span>
        </div>

        <div className="stop-list">
          {result.orderedStops.map((stop) => (
            <div key={`${stop.index}-${stop.order}`} className="stop-card">
              <div>
                <strong>
                  {stop.order}. {stop.name}
                </strong>
                <p>
                  Original index {stop.index + 1} | {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="section-title-row">
          <h3>Leg Breakdown</h3>
          <span className="section-badge">
            {result.legSummaries?.length || 0} segments
          </span>
        </div>

        <div className="step-list">
          {(result.legSummaries || []).map((leg) => (
            <div key={`${leg.legNumber}-${leg.summary}`} className="step-card">
              <div>
                <strong>
                  Leg {leg.legNumber}: {leg.summary}
                </strong>
                <p>
                  {formatDistance(leg.distanceKm)} | {formatDuration(leg.durationMinutes)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default RouteInsights;
