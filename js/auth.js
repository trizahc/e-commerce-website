// Handle Signup
const signupForm = document.getElementById("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("signup-name").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;

    const user = { name, email, password };
    localStorage.setItem("user", JSON.stringify(user));
    alert("Signup successful! Please log in.");
    window.location.href = "login.html";
  });
}

// Handle Login
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (storedUser && storedUser.email === email && storedUser.password === password) {
      alert(`Welcome back, ${storedUser.name}!`);
      window.location.href = "index.html";
    } else {
      alert("Invalid email or password. Try again.");
    }
  });
}
