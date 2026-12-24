document.querySelectorAll(".remove-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
        if (!confirm("Remove this recipe from your favorites?")) {
            event.preventDefault();
        }
    });
});