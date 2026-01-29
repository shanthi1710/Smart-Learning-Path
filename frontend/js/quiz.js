const API_BASE = "http://localhost:5000";

const Quiz = (function () {

  let state = { courseId: null, level: null, userId: null, questions: [], answers: [] };

  function open({ courseId, level, userId }) {
    state.courseId = Number(courseId);
    state.level = level;
    state.userId = userId;
    state.questions = [];
    state.answers = [];
    loadQuestions(level);
  }

  async function loadQuestions(level) {
    const body = document.getElementById("quizBody");

    try {
      body.innerHTML = `<p>Loading questions...</p>`;
      const res = await fetch(`${API_BASE}/quiz?level=${encodeURIComponent(level)}`);
      const data = await res.json();

      state.questions = data.questions || [];
      renderQuestions();
    } catch (err) {
      console.error("Error loading quiz:", err);
      body.innerHTML = `<p>Failed to load quiz questions.</p>`;
    }
  }

  function renderQuestions() {
    const body = document.getElementById("quizBody");

    if (!state.questions.length) {
      body.innerHTML = `<p>No questions available for this level.</p>`;
      return;
    }

    body.innerHTML = state.questions
      .map(
        (q, i) => `
          <div class="q-block">
            <div class="q-title">${i + 1}. ${q.question}</div>
            <div class="q-opts">
              ${q.options
                .map(
                  (opt, idx) => `
                    <label>
                      <input type="radio" name="q${q.id}" data-qid="${q.id}" value="${idx}">
                      ${opt}
                    </label>`
                )
                .join("")}
            </div>
          </div>
        `
      )
      .join("");

    body.querySelectorAll("input[type=radio]").forEach((radio) => {
      radio.addEventListener("change", (ev) => {
        const qid = Number(ev.target.getAttribute("data-qid"));
        const answerIndex = Number(ev.target.value);

        const found = state.answers.find((a) => a.qid === qid);
        if (found) {
          return;
        }else{
          state.answers.push({ qid, answerIndex });
        }
      });
    });
  }

  async function submitAnswers() {
  const body = document.getElementById("quizBody");

  try {
    const payload = {
      userId: state.userId,
      courseId: state.courseId,
      level: state.level,
      answers: state.answers,
    };

    const res = await fetch(`${API_BASE}/submit-quiz`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    console.log("QUIZ RESPONSE:", data);

    document.querySelector(".quiz-footer").style.display = "none";
 
    let message = "";
    if (data.assigned) {
      message = `Great job! You passed the ${state.level} quiz. Course assigned successfully!`;
    } else if (data.recommendedCourses?.length) {
      const recommendedLevel = data.recommendedCourses[0]?.level || "beginner";
      message = `Your score was too low for ${state.level} level. 
      We recommend you start with the <b>${recommendedLevel}</b> course to strengthen your basics.`;
    } else {
      message = "No suitable recommendation available.";
    }

    const recommendedList = data.recommendedCourses?.length
      ? data.recommendedCourses
          .map(
            (course) => `
              <div class="rec-card">
                <img src="${course.image}" class="rec-img" />
                <h4>${course.title}</h4>
                <p>Level: <strong>${course.level}</strong></p>
                <button class="btn quiz-submit rec-btn assignCourseBtn"
                        data-course-id="${course.id}"
                        data-level="${course.level}">
                  Get Course
                </button>
              </div>
            `
          )
          .join("")
      : "<p>No recommendations available.</p>";

    body.innerHTML = `
      <div class="quiz-result fadeIn">
        <h3>Score: ${data.score}/10</h3>
        <p class="reason-text">${message}</p>
        ${data.recommendedCourses?.length ? `<h3>Recommended Courses</h3>` : ""}
        <div class="rec-list">${recommendedList}</div>

        <button class="btn quiz-submit" id="backToCourses" style="margin-top: 15px;">
          Back to Courses
        </button>
      </div>
    `;
    if (data.assigned) {
      showToast("Course assigned successfully!");
    } else {
      showToast("You got a recommendation based on your score.");
    }

    document.querySelectorAll(".assignCourseBtn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const courseId = Number(e.target.getAttribute("data-course-id"));
        const level = e.target.getAttribute("data-level");

        const response = await fetch(`${API_BASE}/assign-course`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: state.userId,
            courseId,
            level,
          }),
        });

        const result = await response.json();
        if (result.assigned) {
          showToast("✅ Course assigned successfully!");
          setTimeout(() => {
            window.location.href = "courses.html";
          }, 1500);
        }
      });
    });

    document.getElementById("backToCourses").addEventListener("click", () => {
      window.location.href = "courses.html";
    });
  } catch (err) {
    console.error(err);
    showToast("Failed to submit quiz.", "error");
  }
}


  return { open, submitAnswers };
})();

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("submitQuiz");
  if (btn){
     btn.addEventListener("click", Quiz.submitAnswers);
  }
});
