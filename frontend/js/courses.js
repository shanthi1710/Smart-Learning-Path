  const API = "http://localhost:5000";

  let courseData = [];

  document.addEventListener("DOMContentLoaded", () => {
    fetchCourses();
    document.getElementById("courseLevel").addEventListener("change", (e) => {
      localStorage.setItem("courseLevel", e.target.value);  
      renderCoursesByLevel(e.target.value);
    });
  });
  function renderCoursesByLevel(level) {
    const filtered = courseData.filter((course) => course.level === level);
    renderCardList("course-list", filtered);
  }
  
  async function fetchCourses() {
    try {
       
      const res = await fetch(`${API}/courses`);
       
      courseData = await res.json();
            
      const selectedLevel = localStorage.getItem("courseLevel") || "beginner";
  
      document.getElementById("courseLevel").value = selectedLevel;
       
      renderCoursesByLevel(selectedLevel);  
       
    } catch (err) {
      showToast("Failed to load courses", "error");
    }
  }

  

  document.getElementById("searchInput").addEventListener("input", function () {
    applySearch(this.value);
  });

  
let currentRenderedList = [];

function renderCardList(containerId, list) {
  currentRenderedList = list; 

  const container = document.getElementById(containerId);

  if (!container){
     return;
  }

  container.innerHTML = "";

  list.forEach((course) => {
    const el = document.createElement("div");
    el.className = "course-card";
    el.innerHTML = `
      <div class="card-img">
        <img src="${course.image || '../assets/html.png'}" alt="${escapeHtml(course.title)}"/>
      </div>
      <div class="card-body">
        <h3 class="course-title">${escapeHtml(course.title)}</h3>
        <p class="desc">${escapeHtml(course.description || '')}</p>
        <div class="card-actions">
          <button type="button" class="btn btn-primary" data-id="${course.id}" data-level="${course.level}">
            Get Course
          </button>
        </div>
      </div>`;

      const titleEl = el.querySelector(".card-img");
      titleEl.addEventListener("mouseenter", () => showPreviewPopup(course));
      titleEl.addEventListener("mouseleave", hidePreviewPopup);
      
    container.appendChild(el);
  });

  container.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", onCourseClick);
  });
}


  function escapeHtml(s) {
    if (!s) return "";
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function getCurrentUserId() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return user ? Number(user.id) : null;
}


  async function onCourseClick(e) {
  e.preventDefault();

  const btn = e.currentTarget;
  const courseId = btn.getAttribute("data-id");
  const level = btn.getAttribute("data-level");
  const userId = getCurrentUserId();

   
  if (level === "beginner") {
    await assignBeginner(courseId);
    return;
  }
 
  const confirm = await showConfirmToast(`
  You chose an ${level} level course.<br><br>
  First, check your knowledge by taking a quick quiz.<br>
  <strong>If you pass, the course will be assigned to you.</strong><br>
  Otherwise, we’ll recommend the best course based on your score.<br><br>
  Do you want to continue?
  `);

  if (!confirm){
    return;
  } 

  window.location.href = `quiz.html?courseId=${courseId}&level=${level}&userId=${userId}`;
}

function applySearch(keyword) {

  keyword = keyword.toLowerCase();

   
  if (keyword.trim() === "") {
    const level = document.getElementById("courseLevel").value;
    renderCoursesByLevel(level);
    return;
  }

   
  const filtered = currentRenderedList.filter(course =>
    course.title.toLowerCase().includes(keyword) ||
    course.description.toLowerCase().includes(keyword)
  );

  renderCardList("course-list", filtered);
}



  async function assignBeginner(courseId) {
  try {
    const userId = Number(getCurrentUserId());
    courseId = Number(courseId);

    if (!userId || !courseId) {
      showToast("Invalid user or course ID!", "error");
      return;
    }

    const payload = { userId, courseId };
    console.log("Sending assign-beginner payload:", payload);

    const res = await fetch(`${API}/assign-beginner`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    console.log("Backend assign-beginner response:", data);

    if (data.assigned === true) {
      showToast("Beginner course assigned successfully!");
      
      setTimeout(() => {
        window.location.href = "../pages/mycourses.html";
      }, 1200);

      return;
    }

    if (data.assigned === false) {
      showToast(data.message || "Course already assigned.", "error");
      return;
    }

    showToast("Unexpected server response.", "error");

  } catch (err) {
    console.error(err);
    showToast("Error assigning course!", "error");
  }
}



