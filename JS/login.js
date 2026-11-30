(function () {
  if (redirectIfLoggedIn()) {
    return;
  }

  // Back/forward button can restore the page from the browser cache with the OLD navbar/form.
  // Reload so the guard and navbar run again against the current session.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) { window.location.reload(); }
  });

  var form = document.getElementById("login-form");
  var usernameInput = document.getElementById("username");
  var passwordInput = document.getElementById("password");
  var message = document.getElementById("form-message");
  var button = form.querySelector("button[type='submit']");
  var checking = false;

  if (new URLSearchParams(window.location.search).get("registered") === "1") {
    message.textContent = "Account created. Please sign in.";
    message.className = "form-message alert alert-success";
  }

  function clearLoginError() {
    usernameInput.setCustomValidity("");
    passwordInput.setCustomValidity("");
    if (message.classList.contains("alert-error")) {
      message.textContent = "";
      message.className = "form-message";
    }
    checkNotOnlySpaces(usernameInput);
    checkNotOnlySpaces(passwordInput);
  }

  [usernameInput, passwordInput].forEach(function (el) {
    el.addEventListener("input", clearLoginError);
    el.addEventListener("change", clearLoginError);
  });

  function showInvalidLogin() {
    passwordInput.setCustomValidity("Invalid username or password"); // one generic message
    message.textContent = "Invalid username or password";
    message.className = "form-message alert alert-error";
    passwordInput.reportValidity();
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    form.classList.add("was-checked");
    if (checking) {
      return;
    }

    clearLoginError();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    checking = true;
    button.disabled = true;
    try {
      var typedName = usernameInput.value.trim();
      var typedHash = await hashPassword(passwordInput.value);
      var user = find("users", function (u) {
        return sameText(u.username, typedName) || sameText(u.email, typedName);
      })[0];

      if (!user || user.password !== typedHash) {
        showInvalidLogin();
        checking = false;
        button.disabled = false;
        return;
      }

      setSession(user);
      window.location.replace(homePageFor(user.role));
    } catch (error) {
      checking = false;
      button.disabled = false;
      message.textContent = "Could not sign in. Please try again.";
      message.className = "form-message alert alert-error";
    }
  });
})();
