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

    const covers = new Map();

    const stockItemHTML = (stock) => {
        return `
        <div class="stock-item">
            <img alt="Sampul Buku" id="${stock.kodeBarang}" />
            <div class="stock-item-title">
                <h3>${stock.namaBarang}</h3>
                <span>${stock.kodeBarang}</span>
            </div>
            <div>
                <div class="form-group">
                    <label>Kode Lokasi</label>
                    <input type="text" disabled value="${stock.kodeLokasi}">
                </div>
                <div class="form-group">
                    <label>Jenis Barang</label>
                    <input type="text" disabled value="${stock.jenisBarang}">
                </div>
                <div class="form-group">
                    <label>Edisi</label>
                    <input type="text" disabled value="${stock.edisi}">
                </div>
                <div class="form-group">
                    <label>Stock</label>
                    <input type="text" disabled value="${stock.stok}">
                </div>
            </div>
        </div>
        `;
    };

    const addItemHTML = () => {
        return `
        <div class="stock-item">
            <div class="alert-container"></div>
            <form id="formStock">
                <label for="cover">
                    <img id="preview" alt="Preview" class="hide" />
                    <div class="cover-thumbnail">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                            <!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.-->
                            <path
                                d="M160 144C151.2 144 144 151.2 144 160L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 160C496 151.2 488.8 144 480 144L160 144zM96 160C96 124.7 124.7 96 160 96L480 96C515.3 96 544 124.7 544 160L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 160zM224 192C241.7 192 256 206.3 256 224C256 241.7 241.7 256 224 256C206.3 256 192 241.7 192 224C192 206.3 206.3 192 224 192zM360 264C368.5 264 376.4 268.5 380.7 275.8L460.7 411.8C465.1 419.2 465.1 428.4 460.8 435.9C456.5 443.4 448.6 448 440 448L200 448C191.1 448 182.8 443 178.7 435.1C174.6 427.2 175.2 417.6 180.3 410.3L236.3 330.3C240.8 323.9 248.1 320.1 256 320.1C263.9 320.1 271.2 323.9 275.7 330.3L292.9 354.9L339.4 275.9C343.7 268.6 351.6 264.1 360.1 264.1z"
                            />
                        </svg>
                        <span>Klik untuk mengupload gambar</span>
                    </div>
                </label>
                <input type="file" name="cover" id="cover" accept="image/*" hidden />
                <div class="form-group">
                    <label for="namaBarang">Nama Barang</label>
                    <input required type="text" name="namaBarang" id="namaBarang" placeholder="Nama Barang" />
                </div>
                <div class="form-group">
                    <label for="kodeBarang">Kode Barang</label>
                    <input required type="text" name="kodeBarang" id="kodeBarang" placeholder="Kode Barang" />
                </div>
                <div class="form-group">
                    <label for="kodeLokasi">Kode Lokasi</label>
                    <input required type="text" name="kodeLokasi" id="kodeLokasi" placeholder="Kode Lokasi" />
                </div>
                <div class="form-group">
                    <label for="jenisBarang">Jenis Barang</label>
                    <input required type="text" name="jenisBarang" id="jenisBarang" placeholder="Jenis Barang" />
                </div>
                <div class="form-group">
                    <label for="edisi">Edisi</label>
                    <input required type="text" name="edisi" id="edisi" placeholder="Edisi" />
                </div>
                <div class="form-group">
                    <label for="stock">Stock</label>
                    <input required type="number" name="stock" id="stock" placeholder="Stock" />
                </div>
                <button type="submit">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                        <!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.-->
                        <path
                            fill="#FFF"
                            d="M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM296 408L296 344L232 344C218.7 344 208 333.3 208 320C208 306.7 218.7 296 232 296L296 296L296 232C296 218.7 306.7 208 320 208C333.3 208 344 218.7 344 232L344 296L408 296C421.3 296 432 306.7 432 320C432 333.3 421.3 344 408 344L344 344L344 408C344 421.3 333.3 432 320 432C306.7 432 296 421.3 296 408z"
                        />
                    </svg>
                </button>
            </form>
        </div>
        `;
    };

    const $list = document.querySelector(".stock-list");

    const loadStockList = () => {
        $list.innerHTML = dataBahanAjar.map((stock) => stockItemHTML(stock)).join("") + addItemHTML();
        dataBahanAjar.map((stock) => {
            const cover = covers.get(stock.kodeBarang);
            const $image = document.getElementById(stock.kodeBarang);

            $image.src = cover ? URL.createObjectURL(cover) : "./assets/" + stock.cover;
        });

        const $coverInput = document.getElementById("cover");
        $coverInput.addEventListener("change", function (ev) {
            const cover = ev.target.files[0];

            const $preview = document.getElementById("preview");

            $preview.src = URL.createObjectURL(cover);

            document.querySelector('#formStock label[for="cover"] .cover-thumbnail').classList.add("hide");
            $preview.classList.remove("hide");
        });

        const $form = document.getElementById("formStock");
        $form.addEventListener("submit", async function (ev) {
            ev.preventDefault();

            const data = new FormData($form);
            const cover = data.get("cover");

            if (dataBahanAjar.map((stock) => stock.kodeBarang).includes(data.get("kodeBarang"))) {
                alert(ALERT.DANGER, `Kode Barang "${data.get("kodeBarang")}" telah digunakan`);
                return;
            }

            covers.set(data.get('kodeBarang'), cover);

            dataBahanAjar.push({
                kodeLokasi: data.get("kodeLokasi"),
                kodeBarang: data.get("kodeBarang"),
                namaBarang: data.get("namaBarang"),
                jenisBarang: data.get("jenisBarang"),
                edisi: data.get("edisi"),
                stok: data.get("stock"),
                cover: cover.name,
            });

            loadStockList();
        });
    };

    loadStockList();
}
window.stock = stock;

function tracking() {
    if (!session().authenticated()) {
        window.location.href = "index.html";
        return;
    }

    const searchResultHTML = (result) => {
        return `
        <div class="search-result">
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
                ${result.perjalanan
                    .map((history) => {
                        return `
                    <div class="history">
                        <div class="history-dot"></div>
                        <div class="history-description">
                            <h5>${history.keterangan}</h5>
                            <span>${history.waktu}</span>
                        </div>
                    </div>
                    `;
                    })
                    .join("")}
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
    };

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
