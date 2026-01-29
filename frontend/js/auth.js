 
const backendUrl = "http://localhost:5000";

document.addEventListener('DOMContentLoaded', () => {
  
  const signupForm = document.getElementById('signupForm');
  const signinForm = document.getElementById('signinForm');

 
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const fullname = document.getElementById('fullname').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      
      const nameRegex = /^[A-Za-z\s]+$/;
      if (!nameRegex.test(fullname)) {
        showToast("Full Name should contain only alphabets.","error");
        return;
      }
 
      const emailRegex = /^[a-zA-Z]+[a-zA-Z0-9._%+-]*@[a-zA-Z.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(email)) {
        showToast("Invalid Email Format! Example: john@gmail.com","error");
        return;
      } 
      const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,12}$/;
      if (!passwordRegex.test(password)) {
        showToast("Password must include letters, numbers & special characters (6–12 characters).","error");
        return;
      } 
      const location = JSON.parse(localStorage.getItem('userLocation')) || "Unknown";

      const data = { fullname, email, password, location };

      try {
        const res = await fetch(`${backendUrl}/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const result = await res.json();

        if (res.status === 201) {
          window.location.href = "signin.html";
          showToast(`${ result.message || "Signup Successful!"}`);
        } else {
          showToast(`${ result.message || "Signup failed. Try again!"}`,"error");
        }
      } catch (err) {
        console.error("Signup Error:", err);
        showToast("An error occurred during signup.","error");
      }
    });
  }
 
  if (signinForm) {
    signinForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const data = {
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
      };

      try {
        const res = await fetch(`${backendUrl}/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        const user = await res.json();

        if (res.ok) {
          const { password, ...safeUser } = user; 
          localStorage.setItem('user', JSON.stringify(safeUser)); 
          window.location.href = "home.html";

        } else {
          showToast(`${ user.message || "Invalid credentials!"}`,"error");
        }
      } catch (err) {
        console.error("Signin error:", err);
        showToast("An error occurred during signin.","error");
      }
    });
  }
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = { backendUrl };
}
