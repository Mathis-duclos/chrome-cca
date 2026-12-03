const menuToggle = document.querySelector(".nav-toggle");
const navigation = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", open);
});

navigation.addEventListener("click", event => {
    if (event.target.closest("a")) {
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }
});
