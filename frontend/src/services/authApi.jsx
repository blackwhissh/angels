const API_URL = import.meta.env.VITE_API_URL;


export async function loginUser({ username, password }) {
  const url = `${API_URL}/auth/login`;
  console.log('Login API URL:', url);
  console.log('API_URL value:', API_URL);
  
  const response = await fetch(url, {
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
    const url = `${API_URL}/auth/register`;
    console.log('Register API URL:', url);
    console.log('API_URL value:', API_URL);
    
    const response = await fetch(url, {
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

export async function forgotPassword(email) {
  const url = `${API_URL}/auth/forgot-password`;
  console.log('Forgot password API URL:', url);
  console.log('API_URL value:', API_URL);
  
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to send reset email");
  }

  return await response.json();
}

export async function resetPassword(token, newPassword, confirmPassword) {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, newPassword, confirmPassword }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to reset password");
  }

  return await response.json();
}

export async function validateResetToken(token) {
  const response = await fetch(`${API_URL}/auth/validate-reset-token?token=${token}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Invalid or expired token");
  }

  return await response.json();
}

export async function sendVerificationEmail() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`${API_URL}/auth/send-verification-email`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to send verification email");
  }

  return await response.json();
}