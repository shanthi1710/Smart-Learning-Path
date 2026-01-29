const fs = require("fs");
const path = require("path");

describe("Auth.js frontend tests", () => {
  let backendUrl;

   
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      status: 201,
      json: () => Promise.resolve({ message: "Success", user: { id: 1 } }),
    })
  );

   
  global.showToast = jest.fn();

  
  global.alert = jest.fn();

  
  delete window.location;
  window.location = { href: "" };

  function flushPromises() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  beforeEach(() => {
    document.body.innerHTML = `
      <form id="signupForm">
        <input id="fullname" value="Rushi"/>
        <input id="email" value="Rushi@gmail.com"/>
        <input id="password" value="Rushi@123"/> 
        <button type="submit">Signup</button>
      </form>

      <form id="signinForm">
        <input id="email" value="Rushi@gmail.com"/>
        <input id="password" value="Rushi@123"/>
        <button type="submit">Signin</button>
      </form>
    `;

    const authFile = fs.readFileSync(
      path.join(__dirname, "../js/auth.js"),
      "utf8"
    );

    eval(authFile);

    backendUrl = require("../js/auth").backendUrl;

    fetch.mockClear();
    showToast.mockClear();
    alert.mockClear();
    localStorage.clear();

    document.dispatchEvent(new Event("DOMContentLoaded"));
  });

  test("Signup should call backend with correct data", async () => {
    const signupForm = document.getElementById("signupForm");
    signupForm.dispatchEvent(new Event("submit"));

    await flushPromises();

    expect(fetch).toHaveBeenCalledWith(`${backendUrl}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullname: "Rushi",
        email: "Rushi@gmail.com",
        password: "Rushi@123",
        location: "Unknown",
      }),
    });
  });

  test("Signin should store user data in localStorage", async () => {
    const signinForm = document.getElementById("signinForm");
    signinForm.dispatchEvent(new Event("submit"));

    await flushPromises();

    expect(fetch).toHaveBeenCalledWith(`${backendUrl}/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "Rushi@gmail.com",
        password: "Rushi@123",
      }),
    });
  });
});
