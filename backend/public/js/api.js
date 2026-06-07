const TOKEN_KEY = "gw_token";

function getGwToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setGwToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const token = getGwToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    credentials: "same-origin",
    headers,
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
  getGwToken,
  setGwToken,
  async logout() {
    setGwToken(null);
    try {
      await request("/api/auth/logout", {
        method: "POST",
        body: JSON.stringify({}),
      });
    } catch (error) {
      // Ignore errors during logout and continue clearing the local session.
    }
  },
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
