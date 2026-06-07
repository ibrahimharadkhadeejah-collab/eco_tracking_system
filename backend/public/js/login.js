const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const loginMessage = document.querySelector("#loginMessage");
const registerMessage = document.querySelector("#registerMessage");

// Clear any stale auth token on the login page so users always start fresh.
window.api.setGwToken(null);

function getRedirectTarget(user) {
  return user.role === "admin" ? "/admin.html" : "/request.html";
}

async function handleGoogleCredentialResponse(response) {
  try {
    const result = await window.api.post("/api/auth/google", {
      idToken: response.credential,
    });
    window.api.setGwToken(result.token);
    loginMessage.textContent = "Google login successful. Redirecting...";
    window.location.href = getRedirectTarget(result.user);
  } catch (error) {
    loginMessage.textContent = error.message;
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const result = await window.api.post("/api/auth/login", payload);
    window.api.setGwToken(result.token);
    loginMessage.textContent = "Login successful. Redirecting...";
    window.location.href = getRedirectTarget(result.user);
  } catch (error) {
    loginMessage.textContent = error.message;
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const result = await window.api.post("/api/auth/register", payload);
    window.api.setGwToken(result.token);
    registerMessage.textContent =
      "Resident account created. Redirecting to your request page...";
    window.location.href = getRedirectTarget(result.user);
  } catch (error) {
    registerMessage.textContent = error.message;
  }
});
