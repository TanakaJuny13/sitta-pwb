import { dataBahanAjar, dataPengguna, dataTracking } from "./data.js";

function session() {
    if (!window.localStorage) return false;

    return {
        set: function (key, value) {
            window.localStorage.setItem(key, value);
        },
        get: function (key) {
            return window.localStorage.getItem(key);
        },
        login: function (email) {
            this.set("credential", window.btoa(email));
        },
        logout: function () {
            window.localStorage.clear();
        },
        authenticated: function () {
            const credential = this.get("credential");
            if (!credential) return false;

            return dataPengguna.map((user) => user.email).includes(window.atob(credential));
        },
        user: function () {
            const credential = this.get("credential");
            if (!credential) return false;

            const user = dataPengguna.filter((user) => user.email === window.atob(credential));
            return user[0] || {};
        },
    };
}

const ALERT = {
    SUCCESS: "success",
    DANGER: "danger",
    WARNING: "warning",
    INFO: "info",
};

let alertTimeout;
function alert(status, message) {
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

function logout() {
    session().logout();
    window.location.href = "index.html";
}
window.logout = logout;

function index() {
    if (session().authenticated()) {
        window.location.href = "dashboard.html";
        return;
    }

    const $form = document.getElementById("formLogin");
    const $alert = document.querySelector(".alert-box");

    $form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        const data = new FormData($form);

        const email = String(data.get("email")).trim();
        const password = String(data.get("password")).trim();

        const emails = dataPengguna.map((user) => {
            return user.email;
        });

        const passwords = dataPengguna.map((user) => {
            return user.password;
        });

        if (emails.includes(email) && passwords.includes(password)) {
            session().login(email);
            window.location.href = "dashboard.html";
        } else {
            alert(ALERT.DANGER, "Username atau Password Salah");
        }
    });
}
window.index = index;

function dashboard() {
    if (!session().authenticated()) {
        window.location.href = "index.html";
        return;
    }

    const now = new Date();
    const $greeting = document.querySelector(".greeting");

    if (now.getHours() >= 0 && now.getHours() <= 10) {
        $greeting.textContent = `Selamat Pagi, ${session().user().nama}`;
    } else if (now.getHours() >= 11 && now.getHours() <= 15) {
        $greeting.textContent = `Selamat Siang, ${session().user().nama}`;
    } else if (now.getHours() >= 16 && now.getHours() <= 18) {
        $greeting.textContent = `Selamat Sore, ${session().user().nama}`;
    } else if (now.getHours() >= 19 && now.getHours() <= 23) {
        $greeting.textContent = `Selamat Malam, ${session().user().nama}`;
    }
}
window.dashboard = dashboard;

function stock() {
    if (!session().authenticated()) {
        window.location.href = "index.html";
        return;
    }
}
window.stock = stock;

function tracking() {
    if (!session().authenticated()) {
        window.location.href = "index.html";
        return;
    }

    const searchResultHTML = (result) => {
        return `<div class="search-result">
            <div>
                <h2 class="search-result-title">2023001234</h2>
                <span class="search-result-subtitle" style="font-size: 0.8rem">TRACKING</span>
            </div>
            <br />
            <div class="search-result-metadata">
                <div class="form-group">
                    <label for="nama">Nama</label>
                    <input type="text" id="nama" disabled value="${result.nama}" />
                </div>
                <div class="form-group">
                    <label for="ekspedisi">Ekspedisi</label>
                    <input type="text" id="ekspedisi" disabled value="${result.ekspedisi}" />
                </div>
                <div class="form-group">
                    <label for="tanggalKirim">Tanggal Kirim</label>
                    <input type="text" id="tanggalKirim" disabled value="${result.tanggalKirim}" />
                </div>
                <div class="form-group">
                    <label for="paket">Paket</label>
                    <input type="text" id="paket" disabled value="${result.paket}" />
                </div>
                <div class="form-group">
                    <label for="total">Total</label>
                    <input type="text" id="total" disabled value="${result.total}" />
                </div>
                <div class="form-group">
                    <label for="status">Status</label>
                    <input type="text" id="status" disabled value="${result.status}" />
                </div>
            </div>
        </div>
        <div class="search-result">
            <div>
                <h3 class="search-result-title">PERJALANAN PAKET</h3>
            </div>
            <br />
            <div class="history-container">
                ${result.perjalanan.map((history) => {
                    return `
                    <div class="history">
                        <div class="history-dot"></div>
                        <div class="history-description">
                            <h5>${history.keterangan}</h5>
                            <span>${history.waktu}</span>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
        </div>
        `;
    };

    const searchResultNotFoundHTML = (code) => {
        return `
        <div class="search-result">
            <h3>DATA TIDAK DITEMUKAN</h3>
            <span style="font-size: 0.8rem">
                Tracking dengan nomor delivery order "${code}" tidak ditemukan. Mohon pastikan nomor delivery order sudah benar
            </span>
        </div>
        `;
    }

    const $search = document.getElementById("search");
    const $container = document.querySelector(".search-result-container");

    let timeout;
    $search.addEventListener("keyup", function (ev) {
        clearTimeout(timeout);
        setTimeout(() => {
            const value = ev.target.value;
            const tracking = dataTracking[parseInt(value)] || false;

            $container.innerHTML = tracking ? searchResultHTML(tracking) : searchResultNotFoundHTML(value);
        }, 500);
    });
}
window.tracking = tracking;
