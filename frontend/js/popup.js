
const popup = document.createElement("div");
popup.id = "coursePreviewPopup";
document.body.appendChild(popup);

 
document.addEventListener("mousemove", (e) => {
  
  if (!popup.classList.contains("visible")) {
    return;
  }

  const popupWidth = popup.offsetWidth;
  const popupHeight = popup.offsetHeight;
  const padding = 20;

  let x = e.clientX + 20;
  let y = e.clientY + 20;

  // If popup goes off right edge → move to left
  if (x + popupWidth > window.innerWidth) {
    x = e.clientX - popupWidth - 20;
  }

  // If popup goes off left edge → keep inside
  if (x < 0){
    x = padding;
  }

  // If popup goes off bottom → move above cursor
  if (y + popupHeight > window.innerHeight) {
    y = e.clientY - popupHeight - 20;
  }

  // If popup goes off top → keep inside
  if (y < 0){
    y = padding;
  }

  popup.style.left = x + "px";
  popup.style.top = y + "px";
});


function showPreviewPopup(course) {
  const points = course.points;

  popup.innerHTML = `
      <h3>${course.title}</h3>
      <p>${course.description || ""}</p>

      <ul>
        ${points.map(p => `<li>${p}</li>`).join("")}
      </ul>
  `;

  popup.classList.add("visible");
}
 
function hidePreviewPopup() {
  popup.classList.remove("visible");
}

