const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", () => {
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const detailName = document.getElementById("detailName");
  const detailEmail = document.getElementById("detailEmail");
  const detailLocation = document.getElementById("detailLocation");

  const editBtn = document.getElementById("editBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const editFormContainer = document.getElementById("editFormContainer");

  const editNameInput = document.getElementById("editName");
  const editEmailInput = document.getElementById("editEmail");
  const editLocationInput = document.getElementById("editLocation");
  const saveBtn = document.getElementById("saveBtn");

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const userId = user.id;

  if (!userId) {
    showToast("User not logged in!", "error");
    window.location.href = "../pages/signin.html";
    return;
  }
  fetch(`${API_BASE}/users/${userId}`)
    .then(res => res.json())
    .then(data => {
      const fullname = data.fullname || "Unknown User";
      const email = data.email || "No email provided";
      const location = formatLocation(data.location);

      profileName.textContent = fullname;
      profileEmail.textContent = email;
      detailName.textContent = fullname;
      detailEmail.textContent = email;
      detailLocation.textContent = location;

       
      editNameInput.value = fullname;
      editEmailInput.value = email;
      editLocationInput.value = location;
    })
    .catch(err => console.error("Error fetching profile:", err));

 
  editBtn.addEventListener("click", () => {
    editFormContainer.classList.remove("hidden");
  });

 
  saveBtn.addEventListener("click", async () => {
    const updatedData = {
      fullname: editNameInput.value,
      email: editEmailInput.value,
      location: { location: editLocationInput.value }  
    };

    try {
      const res = await fetch(`${API_BASE}/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });

      if (!res.ok) {
        throw new Error("Failed to update user");
      }
      showToast("Profile Updated Successfully");
      editFormContainer.classList.add("hidden");

     
      profileName.textContent = updatedData.fullname;
      profileEmail.textContent = updatedData.email;
      detailName.textContent = updatedData.fullname;
      detailEmail.textContent = updatedData.email;
      detailLocation.textContent = updatedData.location.location;

   
      localStorage.setItem(
        "user",
        JSON.stringify({ ...user, fullname: updatedData.fullname, email: updatedData.email })
      );

    } catch (error) {
      console.error(error);
      showToast("Failed updating the profile","error");
    }
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "../pages/signin.html";
  });
});

function formatLocation(locationData) {
  if (!locationData){ 
    return "Unknown";
  }

  if (typeof locationData === "object" && locationData.location) {
    return locationData.location;  
  }

  if (typeof locationData === "string") {
    return locationData;
  }

  if (
    typeof locationData === "object" &&
    "latitude" in locationData &&
    "longitude" in locationData
  ) {
    return `${locationData.latitude.toFixed(4)}, ${locationData.longitude.toFixed(4)}`;
  }

  return "Unknown";
}
