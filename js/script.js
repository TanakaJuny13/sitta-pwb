import { trackings, dataBahanAjar } from "./data.js";

const ALERT = {
    SUCCESS: "success",
    DANGER: "danger",
    WARNING: "warning",
    INFO: "info",
};

let alertTimeout;
function alert(status, message) {
    console.log(Object.values(ALERT), status);
    if (!Object.values(ALERT).includes(status)) return;

    const $container = document.querySelector(".alert-container");
    const alertHTML = `<div class="alert alert-${status} alert-show">
                        <span class="alert-text">${message}</span>
                    </div>`;

    $container.innerHTML = alertHTML;
    const $alert = document.querySelector(".alert");

    clearTimeout(alertTimeout);
    alertTimeout = setTimeout(() => {
        $alert.classList.remove(["alert-show"]);
        $alert.classList.add(["alert-hide"]);
    }, 10000);
}

function index() {
    const $form = document.getElementById("formLogin");
    const $alert = document.querySelector(".alert-box");

    $form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        const data = new FormData($form);

        const username = String(data.get("username")).trim();
        const password = String(data.get("password")).trim();

        if (username === "admin" && password === "admin") {
            window.location.href = "dashboard.html";
        } else {
            alert(ALERT.DANGER, "Username atau Password Salah");
        }
    });
}
window.index = index;

function dashboard() {
    const now = new Date();
    const $greeting = document.querySelector(".greeting");

    if (now.getHours() >= 0 && now.getHours() <= 10) {
        $greeting.textContent = "Selamat Pagi, Admin";
    } else if (now.getHours() >= 11 && now.getHours() <= 15) {
        $greeting.textContent = "Selamat Siang, Admin";
    } else if (now.getHours() >= 16 && now.getHours() <= 18) {
        $greeting.textContent = "Selamat Sore, Admin";
    } else if (now.getHours() >= 19 && now.getHours() <= 23) {
        $greeting.textContent = "Selamat Malam, Admin";
    }
}
window.dashboard = dashboard;

function stock() {}
window.stock = stock;

function tracking() {}
window.tracking = tracking;
