(function () {
  if (redirectIfLoggedIn()) {
    return;
  }

  // Back/forward button can restore the page from the browser cache with the OLD navbar/form.
  // Reload so the guard and navbar run again against the current session.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) { window.location.reload(); }
  });

  var form = document.getElementById("signup-form");
  var usernameInput = document.getElementById("username");
  var emailInput = document.getElementById("email");
  var passwordInput = document.getElementById("password");
  var confirmInput = document.getElementById("confirm");
  var roleInput = document.getElementById("role");
  var message = document.getElementById("form-message");
  var button = form.querySelector("button[type='submit']");
  var saving = false;

  // Only what HTML5 attributes can't express: uniqueness and password match.
  function runChecks() {
    checkUniqueUsername(usernameInput);
    checkUniqueEmail(emailInput);
    checkPasswordMatch(passwordInput, confirmInput);
  }

  [usernameInput, emailInput, passwordInput, confirmInput].forEach(function (el) {
    el.addEventListener("input", runChecks);
    el.addEventListener("change", runChecks);
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    form.classList.add("was-checked");
    runChecks();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (saving) {
      return;
    }

    saving = true;
    button.disabled = true;
    try {
      var saved = insert("users", {
        username: usernameInput.value.trim(),
        email: emailInput.value.trim(),
        password: await hashPassword(passwordInput.value), // not trimmed: must match what was typed
        role: roleInput.value === "admin" ? "admin" : "user"
      });
      if (!saved) {
        throw new Error("save failed"); // insert() returns null when localStorage can't save
      }
      window.location.replace("login.html?registered=1");
    } catch (error) {
      saving = false;
      button.disabled = false;
      message.textContent = "Could not create the account. Please try again.";
      message.className = "form-message alert alert-error";
    }
  });
})();
