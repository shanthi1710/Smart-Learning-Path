document.addEventListener("DOMContentLoaded", async () => {

  const navbarContainer = document.getElementById("navbar");
  if (!navbarContainer){
    return;
  }

  try {
    const response = await fetch("../pages/navbar.html"); 

    if (!response.ok){
      throw new Error("Navbar not found");
    }

    const html = await response.text();
    navbarContainer.insertAdjacentHTML("beforeend", html);  

    initializeThemeToggle();

    const links = document.querySelectorAll(".nav-links a");

    links.forEach(link => {
      if (window.location.href.includes(link.getAttribute("href"))) {
        link.style.textDecoration = "underline";
      }
    });

  } catch (error) {
    showToast("Error loading navbar", "error");
    navbarContainer.innerHTML =`<p style="color:red;text-align:center;">Navbar failed to load</p>`;
  }
});

function initializeThemeToggle() {
  const themeBtn = document.getElementById("themeBtn");
  if (!themeBtn){
    return;
  }

  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);

  themeBtn.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-theme");
    applyTheme(isDark ? "light" : "dark");
  });

  function applyTheme(mode) {
    if (mode === "dark") {
      document.body.classList.add("dark-theme");
      themeBtn.textContent = "☀️";
    } else {
      document.body.classList.remove("dark-theme");
      themeBtn.textContent = "🌙";
    }
    localStorage.setItem("theme", mode);
  }
}
