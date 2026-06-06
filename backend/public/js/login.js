const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const loginMessage = document.querySelector("#loginMessage");
const registerMessage = document.querySelector("#registerMessage");

function getRedirectTarget(user) {
  return user.role === "admin" ? "/admin.html" : "/request.html";
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const result = await window.api.post("/api/auth/login", payload);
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
    await window.api.post("/api/auth/register", payload);
    registerMessage.textContent =
      "Resident account created. Redirecting to your request page...";
    window.location.href = "/request.html";
  } catch (error) {
    registerMessage.textContent = error.message;
  }
});
