const API_URL = process.env.REACT_APP_API_URL;


export async function loginUser({ username, password }) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || "Login failed");
  }

  return await response.json();
}

export async function registerUser({ username, password, email, phone, firstName, lastName}) {
    console.log(API_URL);
    const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, email, phone, firstName, lastName }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || "Registration failed");
  }

  return await response.json();
}

export async function refreshAccessToken(refreshToken) {
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) throw new Error("Refresh failed");

  return await response.json();
}
