async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error(payload?.detail || payload?.message || "Request failed.");
  }

  return isJson ? payload : response;
}

window.api = {
  get(url) {
    return request(url);
  },
  post(url, body) {
    return request(url, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  patch(url, body) {
    return request(url, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },
  delete(url) {
    return request(url, {
      method: "DELETE",
    });
  },
};
