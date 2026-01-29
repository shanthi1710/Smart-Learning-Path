function showToast(message, type = "success", duration = 3000) {
  let container = document.getElementById("toastContainer");

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function showConfirmToast(message) {
  return new Promise(resolve => {
    let container = document.getElementById("toastContainer");
 
    const toast = document.createElement("div");
    toast.className = "toast confirm";

    toast.innerHTML = `
      <p>${message}</p>
      <div class="confirm-buttons">
        <button class="yes-btn">Yes</button>
        <button class="no-btn">Cancel</button>
      </div>
    `;

    container.appendChild(toast);

    toast.querySelector(".yes-btn").onclick = () => {
      toast.remove();
      resolve(true);
    };

    toast.querySelector(".no-btn").onclick = () => {
      toast.remove();
      resolve(false);
    };
  });
}
