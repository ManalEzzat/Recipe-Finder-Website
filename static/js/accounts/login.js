(function () {
    var form = document.getElementById("login-form");
    if (!form) {
        return;
    }

    var username = document.getElementById("id_username");
    var password = document.getElementById("id_password");

    function validateField(field) {
        var message = "";
        if (!field.value.trim()) {
            message = "This field is required.";
        }
        setFieldError(field, message);
        return message === "";
    }

    [username, password].forEach(function (field) {
        field.addEventListener("input", function () {
            validateField(field);
        });
    });

    form.addEventListener("submit", function (event) {
        var valid = validateField(username) && validateField(password);
        if (!valid) {
            event.preventDefault();
            form.reportValidity();
        }
    });
})();
