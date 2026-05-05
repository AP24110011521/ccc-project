# Smart Route Planner

A full-stack MERN web application for route optimization with a strong focus on Dynamic Programming. The backend solves the Travelling Salesman Problem using memoized bitmask DP with the state `dp[mask][i]`, and the frontend visualizes the route on an interactive Leaflet map.

## Features

- Add stops from map clicks or place search
- Optimize routes with exact TSP Dynamic Programming
- Compare user-entered order vs optimized order
- Switch between distance and estimated-time optimization
- Prefer road-network distance, duration, and polyline data
- Automatic Nearest Neighbor fallback for more than 15 cities
- Save optimized routes to MongoDB and reload them later
- View execution time, DP state definition, state counts, and complexity

## Tech Stack

- MongoDB + Mongoose
- Express + Node.js
- React + Vite
- Leaflet + React Leaflet

## Project Structure

```text
server/
  config/
  controllers/
  models/
  routes/
  services/
  utils/
client/
  src/
    components/
    pages/
    services/
    utils/
```

## How the DP Works

- `dp[mask][i]` stores the best remaining cost when the visited set is `mask` and the current city is `i`
- Bitmasking encodes visited cities compactly
- Memoization avoids recomputing overlapping subproblems
- A `nextChoice` table stores the best next city so the optimal path can be reconstructed

Complexity notes:

- DP state space: `O(n * 2^n)`
- Overall runtime: `O(n^2 * 2^n)` because each state checks up to `n` transitions
- Exact DP is capped at 15 cities in this project

## Run Locally

### 1. Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

If PowerShell blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

If PowerShell blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.

### 3. MongoDB

Start a local MongoDB instance and keep the default connection string:

```text
mongodb://127.0.0.1:27017/smart-route-planner
```

If MongoDB is unavailable, route optimization still works, but saving and retrieving routes is disabled.

## API

### `POST /optimize-route`

Request body:

```json
{
  "mode": "distance",
  "returnToStart": true,
  "locations": [
    { "name": "MG Road", "latitude": 12.9756, "longitude": 77.6066 },
    { "name": "Electronic City", "latitude": 12.8399, "longitude": 77.6770 },
    { "name": "Whitefield", "latitude": 12.9698, "longitude": 77.7500 }
  ]
}
```

Response highlights:

- `routeOrder`
- `routeCycle`
- `totalDistanceKm`
- `totalDurationMinutes`
- `computationTimeMs`
- `statesComputed`
- `pathSteps`

## Sample Test Data

Use [sample-data.json](/C:/Users/avina/OneDrive/Documents/New%20project%202/sample-data.json) as a ready-made payload for the optimizer or load the built-in sample routes from the UI.

## Notes

- The backend first tries OSRM road-network distances, durations, and route geometry
- If routing services are unavailable, it falls back to Haversine-based straight-line estimates
- When the location count exceeds 15, the backend switches to a Nearest Neighbor heuristic
