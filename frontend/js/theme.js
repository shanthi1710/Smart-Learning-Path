document.addEventListener("DOMContentLoaded", () => {

  const themeBtn = document.getElementById("themeBtn");

  
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
  
  themeBtn.addEventListener("click", () => {
    const currentTheme = document.body.classList.contains("dark-theme") ? "dark" : "light";
    const newTheme = currentTheme === "light" ? "dark" : "light";
    applyTheme(newTheme);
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
});
