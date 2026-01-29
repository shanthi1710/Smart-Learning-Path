 
async function getUserLocation() {

  if (!navigator.geolocation) {
    console.log("Geolocation not supported.");
    return;
  }

  navigator.geolocation.getCurrentPosition(async (position) => {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&zoom=14&addressdetails=1`,
        { headers: { "User-Agent": "LearningPathApp/1.0" } }
      );

      const data = await res.json();
      const address = data.address || {};

      const locationName = address.suburb || address.neighbourhood || address.city || address.town || address.village || address.state || "Unknown";
 
      localStorage.setItem("userLocation", JSON.stringify(locationName));
      
    } catch (error) {
      showToast("Error getting readable location", "error");
      localStorage.setItem(
        "userLocation",
        JSON.stringify(`${latitude}, ${longitude}`)
      );
    }
  });
}

getUserLocation();
