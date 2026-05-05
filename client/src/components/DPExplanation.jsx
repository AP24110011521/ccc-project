function DPExplanation({ result }) {
  function renderMask(mask) {
    return (
      <div className="mask-grid">
        {mask.split("").map((bit, index) => (
          <span
            key={`${mask}-${index}`}
            className={`mask-cell ${bit === "1" ? "mask-cell-active" : ""}`}
          >
            {bit}
          </span>
        ))}
      </div>
    );
  }

  return (
    <section className="panel">
      <div className="panel-section">
        <div className="section-title-row">
          <h2>How the DP Works</h2>
          <span className="section-badge">Bitmask TSP</span>
        </div>

        <div className="dp-copy">
          <p>
            The exact solver uses the state <code>dp[mask][i]</code>, where <code>mask</code> records the set of visited cities and <code>i</code> is the current city.
          </p>
          <p>
            From each state, the algorithm tries every unvisited next city, memoizes the best cost, and stores the next move so the optimal route can be reconstructed afterward.
          </p>
          <pre className="code-block">
{`dp[mask][i] = min over nextCity not in mask {
  cost[i][nextCity] + dp[mask | (1 << nextCity)][nextCity]
}`}
          </pre>
        </div>
      </div>

      <div className="panel-section">
        <div className="section-title-row">
          <h3>Complexity</h3>
          <span className="section-badge">Performance</span>
        </div>

        <div className="comparison-grid">
          <div className="comparison-card">
            <span>DP state space</span>
            <strong>O(n * 2^n)</strong>
            <p>This is why the exact planner is capped at 15 cities.</p>
          </div>
          <div className="comparison-card">
            <span>Overall runtime</span>
            <strong>O(n^2 * 2^n)</strong>
            <p>Each DP state still checks up to n candidate transitions.</p>
          </div>
        </div>
      </div>

      {result ? (
        <>
          <div className="panel-section">
            <div className="section-title-row">
              <h3>Current Run</h3>
              <span className="section-badge">{result.statesComputed} states</span>
            </div>

            <div className="metrics-row">
              <span>
                Theoretical states: <strong>{result.theoreticalStateSpace}</strong>
              </span>
              <span>
                DP limit: <strong>{result.maxDpCities} cities</strong>
              </span>
            </div>

            <p className="helper-text">{result.dpStateDefinition}</p>
            <p className="helper-text">{result.complexity}</p>
          </div>

          <div className="panel-section">
            <div className="section-title-row">
              <h3>Route Construction</h3>
              <span className="section-badge">Step trace</span>
            </div>

            <div className="step-list">
              {result.pathSteps.slice(0, 8).map((step, index) => (
                <div key={`${step.from}-${step.to}-${index}`} className="step-card">
                  <div>
                    <strong>
                      Step {index + 1}: {step.from + 1} to {step.to + 1}
                    </strong>
                    <p>
                      State mask {step.mask || "heuristic"} | Remaining cities{" "}
                      {step.remainingCities ?? "n/a"}
                    </p>
                    {typeof step.chosenTransitionCost === "number" ? (
                      <p>Chosen transition cost: {step.chosenTransitionCost}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-section">
            <div className="section-title-row">
              <h3>State Explorer</h3>
              <span className="section-badge">Memoized preview</span>
            </div>

            <div className="state-preview-grid">
              {(result.stateTablePreview || []).map((state, index) => (
                <div
                  key={`${state.mask}-${state.currentCity}-${index}`}
                  className="state-preview-card"
                >
                  <div className="state-preview-head">
                    <strong>State {index + 1}</strong>
                    <span>City {state.currentCity + 1}</span>
                  </div>
                  {state.mask === "heuristic" ? (
                    <p className="helper-text">
                      Heuristic fallback selected city {state.bestNextCity + 1}.
                    </p>
                  ) : (
                    <>
                      {renderMask(state.mask)}
                      <p className="helper-text">
                        Best next city: <strong>{state.bestNextCity + 1}</strong>
                      </p>
                    </>
                  )}
                  <p className="helper-text">
                    Candidate moves: {state.candidateCount} | Best cost: {state.bestCost}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

export default DPExplanation;
