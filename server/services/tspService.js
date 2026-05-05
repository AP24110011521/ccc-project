const MAX_DP_CITIES = 15;

function formatMask(mask, cityCount) {
  return mask.toString(2).padStart(cityCount, "0");
}

function countVisitedCities(mask) {
  let count = 0;
  let remainingMask = mask;

  while (remainingMask > 0) {
    count += remainingMask & 1;
    remainingMask >>= 1;
  }

  return count;
}

function solveTspDP(costMatrix, options = {}) {
  const { returnToStart = true } = options;
  const cityCount = costMatrix.length;
  const fullMask = (1 << cityCount) - 1;
  // dp[mask][i] stores the best remaining cost from city i after visiting the set in mask.
  const dp = Array.from({ length: 1 << cityCount }, () =>
    Array(cityCount).fill(undefined)
  );
  const nextChoice = Array.from({ length: 1 << cityCount }, () =>
    Array(cityCount).fill(-1)
  );
  const stateTablePreview = [];

  let statesComputed = 0;
  const startedAt = performance.now();

  function dfs(mask, currentCity) {
    if (mask === fullMask) {
      return returnToStart ? costMatrix[currentCity][0] : 0;
    }

    if (dp[mask][currentCity] !== undefined) {
      return dp[mask][currentCity];
    }

    statesComputed += 1;
    let bestCost = Number.POSITIVE_INFINITY;
    let bestNextCity = -1;

    for (let nextCity = 0; nextCity < cityCount; nextCity += 1) {
      if (mask & (1 << nextCity)) {
        continue;
      }

      const nextMask = mask | (1 << nextCity);
      const candidateCost =
        costMatrix[currentCity][nextCity] + dfs(nextMask, nextCity);

      if (candidateCost < bestCost) {
        bestCost = candidateCost;
        bestNextCity = nextCity;
      }
    }

    nextChoice[mask][currentCity] = bestNextCity;
    dp[mask][currentCity] = bestCost;

    if (stateTablePreview.length < 18) {
      stateTablePreview.push({
        mask: formatMask(mask, cityCount),
        currentCity,
        bestNextCity,
        visitedCities: countVisitedCities(mask),
        candidateCount: cityCount - countVisitedCities(mask),
        bestCost: Number(bestCost.toFixed(3)),
      });
    }

    return bestCost;
  }

  const totalCost = dfs(1, 0);
  const routeOrder = [0];
  const pathSteps = [];
  let currentMask = 1;
  let currentCity = 0;

  while (currentMask !== fullMask) {
    const nextCity = nextChoice[currentMask][currentCity];

    if (nextCity === -1) {
      break;
    }

    pathSteps.push({
      from: currentCity,
      to: nextCity,
      mask: formatMask(currentMask, cityCount),
      visitedCities: countVisitedCities(currentMask),
      remainingCities: cityCount - countVisitedCities(currentMask),
      memoizedCostFromState: Number(dp[currentMask][currentCity].toFixed(3)),
      chosenTransitionCost: Number(costMatrix[currentCity][nextCity].toFixed(3)),
    });

    routeOrder.push(nextCity);
    currentMask |= 1 << nextCity;
    currentCity = nextCity;
  }

  const routeCycle = returnToStart ? [...routeOrder, 0] : [...routeOrder];
  const computationTimeMs = Number((performance.now() - startedAt).toFixed(3));

  return {
    algorithm: "Dynamic Programming (Bitmask TSP)",
    totalCost,
    routeOrder,
    routeCycle,
    computationTimeMs,
    pathSteps,
    stats: {
      maxDpCities: MAX_DP_CITIES,
      cityCount,
      statesComputed,
      stateTablePreview,
      theoreticalStateSpace: cityCount * 2 ** cityCount,
      dpStateDefinition:
        "dp[mask][i] stores the minimum remaining tour cost when the visited set is mask and the current city is i.",
      complexitySummary:
        "State space is O(n * 2^n); each state explores up to n next moves, so the full runtime is O(n^2 * 2^n).",
    },
  };
}

function solveNearestNeighbor(costMatrix, options = {}) {
  const { returnToStart = true } = options;
  const cityCount = costMatrix.length;
  const visited = new Set([0]);
  const routeOrder = [0];
  const pathSteps = [];
  const stateTablePreview = [];
  let totalCost = 0;
  let currentCity = 0;
  const startedAt = performance.now();

  while (routeOrder.length < cityCount) {
    let bestCity = -1;
    let bestCost = Number.POSITIVE_INFINITY;

    for (let nextCity = 0; nextCity < cityCount; nextCity += 1) {
      if (visited.has(nextCity)) {
        continue;
      }

      const legCost = costMatrix[currentCity][nextCity];
      if (legCost < bestCost) {
        bestCost = legCost;
        bestCity = nextCity;
      }
    }

    visited.add(bestCity);
    routeOrder.push(bestCity);
    pathSteps.push({
      from: currentCity,
      to: bestCity,
      heuristicChoiceCost: Number(bestCost.toFixed(3)),
    });
    if (stateTablePreview.length < 18) {
      stateTablePreview.push({
        mask: "heuristic",
        currentCity,
        bestNextCity: bestCity,
        visitedCities: routeOrder.length,
        candidateCount: cityCount - routeOrder.length,
        bestCost: Number(bestCost.toFixed(3)),
      });
    }
    totalCost += bestCost;
    currentCity = bestCity;
  }

  const routeCycle = returnToStart ? [...routeOrder, 0] : [...routeOrder];

  if (returnToStart) {
    totalCost += costMatrix[currentCity][0];
  }

  const computationTimeMs = Number((performance.now() - startedAt).toFixed(3));

  return {
    algorithm: "Nearest Neighbor Heuristic",
    totalCost,
    routeOrder,
    routeCycle,
    computationTimeMs,
    pathSteps,
    stats: {
      maxDpCities: MAX_DP_CITIES,
      cityCount,
      statesComputed: 0,
      stateTablePreview,
      theoreticalStateSpace: cityCount * 2 ** cityCount,
      dpStateDefinition:
        "Fallback mode skips dp[mask][i] because the city count is above the exact DP threshold.",
      complexitySummary:
        "Nearest Neighbor runs in O(n^2) and is used as a practical fallback when exact DP becomes too expensive.",
    },
  };
}

module.exports = {
  MAX_DP_CITIES,
  solveNearestNeighbor,
  solveTspDP,
};
