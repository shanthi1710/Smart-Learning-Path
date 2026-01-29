const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    window.location.href = "../pages/signin.html";
    return;
  }

  document.getElementById("welcomeUser").textContent = `Welcome, ${user.fullname}!`;
  document.getElementById("welcomeSub").textContent = user.location?.location ? user.location.location : "Start learning from today.";

  loadRecommendedCourses();

  document.querySelectorAll(".level-card").forEach(card => {
    card.addEventListener("click", () => {
      const level = card.dataset.level;
      localStorage.setItem("courseLevel", level);   
      window.location.href = "../pages/courses.html";
    });
  });

  document.getElementById("continueBtn").addEventListener("click", () => {
    window.location.href = "../pages/courses.html";
  });
});

function loadRecommendedCourses() {
  const courses = [
    { title: "JavaScript Basics", duration: "1 hr", level: "Beginner" },
    { title: "React Fundamentals", duration: "2 hr", level: "Medium" },
    { title: "Advanced Node.js", duration: "3 hr", level: "Advanced" },
  ];

  const container = document.getElementById("recommendedCourses");
  container.innerHTML = courses
    .map(
      (c) => `
        <div class="rec-card">
          <h4>${c.title}</h4>
          <p>${c.level} • ${c.duration}</p>
        </div>`
    )
    .join("");
}
