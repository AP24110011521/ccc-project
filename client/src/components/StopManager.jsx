import SearchBox from "./SearchBox";

function StopManager({
  locations,
  onAddLocation,
  onRemoveLocation,
  onLoadSample,
  sampleRoutes,
  mode,
  setMode,
  returnToStart,
  setReturnToStart,
  onOptimize,
  isOptimizing,
}) {
  return (
    <section className="panel">
      <div className="panel-section">
        <div className="section-title-row">
          <h2>Route Builder</h2>
          <span className="section-badge">DP-first planner</span>
        </div>

        <p className="helper-text">
          Add stops by clicking the map or by searching. The first stop is used as the starting city for the TSP tour.
        </p>

        <div className="sample-actions">
          {sampleRoutes.map((sampleRoute) => (
            <button
              key={sampleRoute.label}
              type="button"
              className="secondary-button"
              onClick={() => onLoadSample(sampleRoute.locations)}
            >
              {sampleRoute.label}
            </button>
          ))}
        </div>
      </div>

      <SearchBox onAddLocation={onAddLocation} />

      <div className="panel-section">
        <div className="section-title-row">
          <h3>Optimization Controls</h3>
          <span className="section-badge">Advanced</span>
        </div>

        <div className="control-grid">
          <label>
            Optimization mode
            <select value={mode} onChange={(event) => setMode(event.target.value)}>
              <option value="distance">Distance</option>
              <option value="time">Estimated Time</option>
            </select>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={returnToStart}
              onChange={(event) => setReturnToStart(event.target.checked)}
            />
            Return to starting stop
          </label>
        </div>

        <button
          type="button"
          className="primary-button"
          disabled={locations.length < 2 || isOptimizing}
          onClick={onOptimize}
        >
          {isOptimizing ? "Optimizing..." : "Optimize Route"}
        </button>
      </div>

      <div className="panel-section">
        <div className="section-title-row">
          <h3>Selected Stops</h3>
          <span className="section-badge">{locations.length} total</span>
        </div>

        {locations.length === 0 ? (
          <p className="empty-state">No stops yet. Click the map or search for a place to begin.</p>
        ) : (
          <div className="stop-list">
            {locations.map((location, index) => (
              <div key={location.id} className="stop-card">
                <div>
                  <strong>
                    {index + 1}. {location.name}
                  </strong>
                  <p>
                    {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                  </p>
                </div>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => onRemoveLocation(location.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default StopManager;

