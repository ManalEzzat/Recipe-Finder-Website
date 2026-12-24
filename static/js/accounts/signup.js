(function () {
    var form = document.getElementById("signup-form");
    if (!form) {
        return;
    }

    var username = document.getElementById("id_username");
    var email = document.getElementById("id_email");
    var password1 = document.getElementById("id_password1");
    var password2 = document.getElementById("id_password2");
    var role = document.getElementById("id_role");

    var checkUsernameUrl = form.dataset.checkUsernameUrl || "";
    var checkEmailUrl = form.dataset.checkEmailUrl || "";

    var duplicateMessages = {
        username: "",
        email: "",
    };
    var timers = {
        username: null,
        email: null,
    };

    function confirmError() {
        if (password1.value !== password2.value) {
            return "The two password fields didn’t match.";
        }
        return "";
    }

    function roleError() {
        if (role.value !== "user" && role.value !== "admin") {
            return "Choose User or Administrator.";
        }
        return "";
    }

    function validateField(field) {
        var message = "";
        if (field === username) {
            message = usernameError(username.value.trim()) || duplicateMessages.username;
        } else if (field === email) {
            message = emailError(email.value.trim()) || duplicateMessages.email;
        } else if (field === password1) {
            message = passwordError(password1.value);
        } else if (field === password2) {
            message = confirmError();
        } else if (field === role) {
            message = roleError();
        }
        setFieldError(field, message);
        return message === "";
    }

    function scheduleAvailabilityCheck(key, field, baseUrl, paramName, takenMessage) {
        if (!baseUrl) {
            return;
        }

        if (timers[key]) {
            clearTimeout(timers[key]);
            timers[key] = null;
        }

        duplicateMessages[key] = "";
        if (!validateField(field)) {
            return;
        }

        var value = field.value.trim();
        timers[key] = setTimeout(function () {
            var url = baseUrl + "?" + paramName + "=" + encodeURIComponent(value);
            fetch(url, { headers: { Accept: "application/json" } })
                .then(function (response) {
                    if (!response.ok) {
                        return null;
                    }
                    return response.json();
                })
                .then(function (data) {
                    if (!data || field.value.trim() !== value) {
                        return;
                    }
                    duplicateMessages[key] = data.taken ? takenMessage : "";
                    validateField(field);
                })
                .catch(function () {
                    // Fall back to server-side validation on submit if the check fails.
                });
        }, 300);
    }

    function handleFieldEvent(field) {
        if (field === username) {
            scheduleAvailabilityCheck(
                "username",
                username,
                checkUsernameUrl,
                "username",
                "This username is already taken."
            );
        } else if (field === email) {
            scheduleAvailabilityCheck(
                "email",
                email,
                checkEmailUrl,
                "email",
                "An account with this email already exists."
            );
        } else {
            validateField(field);
            if (field === password1 && password2.value) {
                validateField(password2);
            }
        }
    }

    [username, email, password1, password2, role].forEach(function (field) {
        field.addEventListener("input", function () {
            handleFieldEvent(field);
        });
        field.addEventListener("change", function () {
            handleFieldEvent(field);
        });
    });

    form.addEventListener("submit", function (event) {
        var fields = [username, email, password1, password2, role];
        var valid = true;
        fields.forEach(function (field) {
            if (!validateField(field)) {
                valid = false;
            }
        });
        if (!valid) {
            event.preventDefault();
            form.reportValidity();
        }
    });
})();
