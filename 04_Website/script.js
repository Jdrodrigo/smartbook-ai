
// SmartBook AI - Website Interactions

document.addEventListener("DOMContentLoaded", function () {

    // Mobile navigation menu
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    menuToggle.addEventListener("click", function () {
        const isOpen = navLinks.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.textContent = isOpen ? "\u2715" : "\u2630";
    });

    // Close mobile navigation menu
    document.querySelectorAll(".nav-links a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "\u2630";
        });
    });

    // Subscription plan selection
    const planButtons = document.querySelectorAll(".plan-button");
    const planSelect = document.getElementById("plan");
    const formMessage = document.getElementById("formMessage");

    planButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const selectedPlan = button.dataset.plan;

            planSelect.value = selectedPlan;

            formMessage.textContent =
                "You selected the " + selectedPlan + " plan.";

            document.getElementById("contact").scrollIntoView({
                behavior: "smooth"
            });

            document.getElementById("name").focus({
                preventScroll: true
            });
        });
    });

    // Demonstration contact form
    const contactForm = document.getElementById("contactForm");

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const business = document.getElementById("business").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !business || !email || !message) {
            formMessage.style.color = "#b91c1c";
            formMessage.textContent =
                "Please complete all required fields.";
            return;
        }

        formMessage.style.color = "#166534";

        formMessage.textContent =
            "Thank you, " + name +
            "! Your demonstration inquiry has been completed. " +
            "No information was sent to a server.";

        contactForm.reset();
    });

    // Open the interactive application prototype
    const prototypeButton =
        document.getElementById("prototypeButton");

    prototypeButton.addEventListener("click", function () {
        window.location.href = "../05_Prototype/prototype.html";
    });

});
