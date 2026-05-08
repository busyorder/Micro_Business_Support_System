document.addEventListener("DOMContentLoaded", () => {
    const userName = localStorage.getItem("userName");

    if (!userName) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("userName").textContent = userName;
});
