const JSON_HEADERS = {
  "Content-Type": "application/json",
};

async function handleResponse(response) {
  const text = await response.text();
  let payload = {};

  try {
    payload = text ? JSON.parse(text) : {};
  } catch (error) {
    payload = { message: text };
  }

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
}

export async function optimizeRoute(requestBody) {
  const response = await fetch("/optimize-route", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(requestBody),
  });

  return handleResponse(response);
}

export async function fetchSavedRoutes() {
  const response = await fetch("/routes");
  return handleResponse(response);
}

export async function searchLocations(query) {
  const response = await fetch(
    `/search-locations?q=${encodeURIComponent(query)}`
  );

  return handleResponse(response);
}

export async function saveRoute(requestBody) {
  const response = await fetch("/routes/save", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(requestBody),
  });

  return handleResponse(response);
}
