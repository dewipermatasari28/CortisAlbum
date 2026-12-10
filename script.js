
// =====================================
// KONEKSI SUPABASE
// =====================================

const SUPABASE_URL = "https://hhndypjnyaffcsqsugcs.supabase.co";

const SUPABASE_KEY = "sb_publishable_Z4quE35MFqTIn6_oVavr_Q_8KXR-k2I";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// =====================================
// LOGIN DAN DAFTAR
// =====================================

let modeDaftar = false;

const loginModal = document.getElementById("loginModal");
const authForm = document.getElementById("authForm");
const authMessage = document.getElementById("authMessage");


// BUKA LOGIN
function bukaLogin() {
    loginModal.style.display = "flex";
    authMessage.innerText = "";
}


// TUTUP LOGIN
function tutupLogin() {
    loginModal.style.display = "none";
}


// TUTUP JIKA KLIK DI LUAR KOTAK
loginModal.addEventListener("click", function(event) {
    if (event.target === loginModal) {
        tutupLogin();
    }
});


// GANTI LOGIN DAN DAFTAR
function gantiMode() {
    modeDaftar = !modeDaftar;

    document.getElementById("judulLogin").innerText =
        modeDaftar ? "Create Account" : "Welcome Back!";

    document.getElementById("subjudulLogin").innerText =
        modeDaftar
        ? "Create your CORTIS STORE account"
        : "Login to your CORTIS STORE account";

    document.getElementById("authSubmit").innerText =
        modeDaftar ? "Daftar" : "Login";

    document.getElementById("teksMode").innerText =
        modeDaftar ? "Sudah punya akun?" : "Belum punya akun?";

    document.getElementById("gantiMode").innerText =
        modeDaftar ? "Login di sini" : "Daftar di sini";

    document.getElementById("password").autocomplete =
        modeDaftar ? "new-password" : "current-password";

    authMessage.innerText = "";
}


// TAMPILKAN PASSWORD
function lihatPassword() {
    const password = document.getElementById("password");
    const tombol = document.getElementById("togglePassword");

    if (password.type === "password") {
        password.type = "text";
        tombol.innerText = "Sembunyi";
    } else {
        password.type = "password";
        tombol.innerText = "Lihat";
    }
}


// PROSES LOGIN DAN DAFTAR
authForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const tombol = document.getElementById("authSubmit");

    tombol.disabled = true;
    tombol.innerText = "Memproses...";
    authMessage.innerText = "";

    try {
        let result;

        if (modeDaftar) {
            // DAFTAR AKUN
            result = await supabaseClient.auth.signUp({
                email: email,
                password: password
            });

            if (result.error) {
                throw result.error;
            }

            if (result.data.session) {
                authMessage.innerText = "Pendaftaran berhasil! Kamu sudah login.";
                authForm.reset();
                modeDaftar = false;
                aturModeLogin();
            } else {
                authMessage.innerText =
                    "Pendaftaran berhasil! Silakan cek email untuk verifikasi akun.";
                authForm.reset();
            }

        } else {
            // LOGIN AKUN
            result = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (result.error) {
                throw result.error;
            }

            authMessage.innerText = "Login berhasil! Selamat datang 💙";
            authForm.reset();

            setTimeout(function() {
                tutupLogin();
            }, 1000);
        }

    } catch (error) {
        authMessage.innerText = "Gagal: " + error.message;

    } finally {
        tombol.disabled = false;
        tombol.innerText = modeDaftar ? "Daftar" : "Login";
    }
});


// KEMBALIKAN TAMPILAN LOGIN
function aturModeLogin() {
    document.getElementById("judulLogin").innerText = "Welcome Back!";
    document.getElementById("subjudulLogin").innerText =
        "Login to your CORTIS STORE account";
    document.getElementById("authSubmit").innerText = "Login";
    document.getElementById("teksMode").innerText = "Belum punya akun?";
    document.getElementById("gantiMode").innerText = "Daftar di sini";
}


// =====================================
// STATUS AKUN
// =====================================

function tampilkanStatus(user) {
    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const userEmail = document.getElementById("userEmail");

    if (user) {
        loginBtn.hidden = true;
        logoutBtn.hidden = false;
        userEmail.innerText = user.email;
    } else {
        loginBtn.hidden = false;
        logoutBtn.hidden = true;
        userEmail.innerText = "";
    }
}


// CEK LOGIN SAAT WEBSITE DIBUKA
async function cekLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Gagal memeriksa sesi:", error.message);
        return;
    }

    tampilkanStatus(data.session ? data.session.user : null);
}


// PANTAU PERUBAHAN LOGIN
supabaseClient.auth.onAuthStateChange(function(event, session) {
    tampilkanStatus(session ? session.user : null);
});

cekLogin();


// LOGOUT
async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Gagal logout: " + error.message);
        return;
    }

    alert("Berhasil logout. Sampai jumpa! 💙");
}


// =====================================
// KERANJANG BELANJA
// =====================================

let keranjang = [];


// TAMBAH PRODUK
function tambah(nama, harga) {
    keranjang.push({
        nama: nama,
        harga: harga
    });

    tampilkan();
}


// TAMPILKAN KERANJANG
function tampilkan() {
    const daftar = document.getElementById("daftar");
    let total = 0;

    daftar.innerHTML = "";

    keranjang.forEach(function(produk, index) {
        daftar.innerHTML += `
            <p>
                ${produk.nama} -
                Rp${produk.harga.toLocaleString("id-ID")}
                <button onclick="hapus(${index})">Hapus</button>
            </p>
        `;

        total += produk.harga;
    });

    if (keranjang.length === 0) {
        daftar.innerHTML = "<p>Keranjang masih kosong.</p>";
    }

    document.getElementById("jumlah").innerText = keranjang.length;

    document.getElementById("total").innerText =
        "Rp" + total.toLocaleString("id-ID");
}


// HAPUS PRODUK
function hapus(index) {
    keranjang.splice(index, 1);
    tampilkan();
}


// CHECKOUT
function checkout() {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
    } else {
        alert("Terima kasih sudah berbelanja di CORTIS STORE! 💙");

        keranjang = [];
        tampilkan();
    }
}
