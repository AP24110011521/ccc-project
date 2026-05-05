import { useState } from "react";
import { searchLocations } from "../services/api";

function SearchBox({ onAddLocation }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    if (!query.trim()) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await searchLocations(query);
      setResults(data);
    } catch (searchError) {
      setError(
        searchError.message ||
          "Search is unavailable right now. You can still add stops by clicking on the map."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleResultSelect(result) {
    onAddLocation({
      name: result.name,
      latitude: Number(result.latitude),
      longitude: Number(result.longitude),
    });
    setQuery("");
    setResults([]);
  }

  return (
    <div className="panel-section">
      <div className="section-title-row">
        <h3>Search Stops</h3>
        <span className="section-badge">Map or search</span>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for a city, landmark, or address"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error ? <p className="helper-text error-text">{error}</p> : null}

      <div className="search-results">
        {results.map((result) => (
          <button
            key={result.placeId}
            type="button"
            className="result-card"
            onClick={() => handleResultSelect(result)}
          >
            {result.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SearchBox;
