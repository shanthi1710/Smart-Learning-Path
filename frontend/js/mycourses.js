 
const API_BASE = 'http://localhost:5000';  

document.addEventListener('DOMContentLoaded', () => {
  loadMyCourses();
});

function getCurrentUserId() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  return user ? Number(user.id) : null;
}


async function loadMyCourses() {
  const userId = getCurrentUserId();
  try {
    const res = await fetch(`${API_BASE}/mycourses/${userId}`);
    const myCourses = await res.json();
    console.log(myCourses)
    if (!myCourses.length) {
      document.getElementById('myCoursesContainer').innerHTML = `
        <div class="no-courses">
          <p>You don’t have any courses yet. <a href="courses.html">Browse Courses</a></p>
        </div>
      `;
      return;
    }
 
    const allCoursesRes = await fetch(`${API_BASE}/courses`);
    const allCourses = await allCoursesRes.json();

    const fullList = myCourses.map(m => {
      const course = allCourses.find(c => c.id === m.courseId) || {};
      return { ...course, assignedLevel: m.assignedLevel, progress: m.progress || 0 };
    });

    renderMyCourses(fullList);
  } catch (err) {
    showToast("Error loading courses", "error");
  }
}

function renderMyCourses(courses) {
  const container = document.getElementById('myCoursesContainer');
  container.innerHTML = '';

  courses.forEach(course => {
    const card = document.createElement('div');
    card.className = 'course-card';
    card.innerHTML = `
      <div class="card-img">
        <img src="${course.image || 'https://via.placeholder.com/300x160'}" alt="${escapeHtml(course.title)}">
      </div>
      <div class="card-body">
        <h3>${escapeHtml(course.title)}</h3>
        <p class="desc">${escapeHtml(course.description || '')}</p>
        <div class="meta">
          <span class="level-tag level-${course.assignedLevel}">${capitalize(course.assignedLevel)} Level</span>
        </div>
        <div class="progress-bar">
          <div class="progress" style="width:${course.progress}%"></div>
        </div>
        <div class="card-actions">
          <button class="btn delete-btn" onclick="deleteMyCourse(${course.id})">Remove</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

async function deleteMyCourse(courseId) {
  const userId = getCurrentUserId();

  const isConfirmed = await showConfirmToast("Are you sure you want to remove this course?");

  if (!isConfirmed){
    return;
  }  

  try {
    const res = await fetch(`${API_BASE}/mycourses/${userId}/${courseId}`, {
      method: "DELETE"
    });

    if (res.ok) {
      showToast("Course removed!", "success");
      loadMyCourses();
    } else {
      showToast("Failed to remove course", "error");
    }
  } catch (err) {
    showToast("Error removing course", "error");
  }
}


function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
