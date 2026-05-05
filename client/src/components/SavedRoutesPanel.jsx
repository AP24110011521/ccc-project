function SavedRoutesPanel({ savedRoutes, onLoadRoute, onRefreshRoutes }) {
  return (
    <section className="panel">
      <div className="panel-section">
        <div className="section-title-row">
          <h2>Saved Routes</h2>
          <button type="button" className="secondary-button" onClick={onRefreshRoutes}>
            Refresh
          </button>
        </div>

        {savedRoutes.length === 0 ? (
          <p className="empty-state">
            No saved routes yet. Connect MongoDB and save an optimized run to see it here.
          </p>
        ) : (
          <div className="saved-route-list">
            {savedRoutes.map((route) => (
              <div key={route._id} className="saved-route-card">
                <div>
                  <strong>{route.name}</strong>
                  <p>
                    {route.algorithm} | {route.mode} | {route.totalDistanceKm.toFixed(2)} km
                  </p>
                </div>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => onLoadRoute(route)}
                >
                  Load
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SavedRoutesPanel;

