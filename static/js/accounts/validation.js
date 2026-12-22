function setFieldError(field, message) {
    field.setCustomValidity(message || "");
}

function usernameError(value) {
    if (!/^[A-Za-z0-9_]{3,20}$/.test(value)) {
        return "Username must be 3–20 characters and use only letters, numbers, and underscores.";
    }
    return "";
}

function emailError(value) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Enter a valid email address.";
    }
    return "";
}

function passwordError(value) {
    if (value.length < 8 || !/[A-Z]/.test(value) || !/[a-z]/.test(value) || !/\d/.test(value)) {
        return "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a number.";
    }
    return "";
}
