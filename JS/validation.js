// Shared custom checks. HTML5 attributes handle the rest (required, pattern, minlength...).

// Rejects whitespace-only text. Returns true only when there is real content.
function checkNotOnlySpaces(input) {
  var onlySpaces = input.value !== "" && input.value.trim() === "";
  input.setCustomValidity(onlySpaces ? "Please enter a real value, not just spaces." : "");
  return input.value.trim() !== "";
}

function checkPasswordMatch(passwordInput, confirmInput) {
  var mismatch = confirmInput.value !== "" && passwordInput.value !== confirmInput.value;
  confirmInput.setCustomValidity(mismatch ? "Passwords do not match." : "");
}

function sameText(left, right) {
  return String(left || "").trim().toLowerCase() === String(right || "").trim().toLowerCase();
}

// field: "username" or "email". ignoreId skips the record being edited.
function checkUnique(input, field, message, ignoreId) {
  if (!checkNotOnlySpaces(input)) {
    return;
  }
  var taken = find("users", function (user) {
    return !(ignoreId && Number(user.id) === Number(ignoreId)) && sameText(user[field], input.value);
  });
  input.setCustomValidity(taken.length > 0 ? message : "");
}

function checkUniqueUsername(input, ignoreId) {
  checkUnique(input, "username", "This username is already taken.", ignoreId);
}

function checkUniqueEmail(input, ignoreId) {
  checkUnique(input, "email", "This email is already registered.", ignoreId);
}
