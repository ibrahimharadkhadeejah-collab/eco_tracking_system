const adminLoginForm = document.querySelector("#adminLoginForm");
const adminLoginMessage = document.querySelector("#adminLoginMessage");

// Clear any stale auth token on the admin login page.
window.api.setGwToken(null);

adminLoginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(adminLoginForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const result = await window.api.post("/api/auth/login", payload);
    if (result.user.role !== "admin") {
      adminLoginMessage.textContent =
        "This login page is for admins only. Please use the resident login page if you are not an admin.";
      return;
    }

    window.api.setGwToken(result.token);
    adminLoginMessage.textContent = "Admin login successful. Redirecting...";
    window.location.href = "/admin.html";
  } catch (error) {
    adminLoginMessage.textContent = error.message;
  }
});
