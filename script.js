document.addEventListener("DOMContentLoaded", function () {
    console.log("SIGAP MEN Loaded: With LocalStorage History");

    /* =========================================
       1. LOGIKA RENDER JADWAL (DI INDEX.HTML)
       ========================================= */
    const activeList = document.getElementById("active-schedule-list");
    const finishedList = document.getElementById("finished-schedule-list");

    // Hanya jalankan jika elemen ada (artinya kita sedang di index.html)
    if (activeList && finishedList) {
        renderSchedules();
    }

    // Fungsi untuk menampilkan data dari LocalStorage
    function renderSchedules() {
        // Ambil data, jika kosong buat array kosong
        const appointments = JSON.parse(localStorage.getItem("sigap_appointments")) || [];

        // Reset tampilan
        activeList.innerHTML = "";
        finishedList.innerHTML = "";

        let activeCount = 0;
        let finishedCount = 0;

        appointments.forEach(app => {
            const card = document.createElement("div");

            if (app.status === "active") {
                // Tampilan Jadwal Aktif
                activeCount++;
                card.className = "schedule-card active";
                card.innerHTML = `
                    <h4>Konseling dengan ${app.doctor}</h4>
                    <p>🕒 ${app.day}, Jam ${app.time}</p>
                    <p>👤 Pasien: ${app.patient}</p>
                    <button class="btn-finish" onclick="markAsDone(${app.id})">✔ Tandai Selesai</button>
                `;
                activeList.appendChild(card);
            } else {
                // Tampilan Riwayat Selesai
                finishedCount++;
                card.className = "schedule-card finished";
                card.innerHTML = `
                    <h4>${app.doctor}</h4>
                    <p>✅ Selesai pada: ${app.day}</p>
                    <p style="font-size:12px">Keluhan: "${app.complaint}"</p>
                `;
                finishedList.appendChild(card);
            }
        });

        // Tampilkan pesan kosong jika tidak ada data
        if (activeCount === 0) activeList.innerHTML = '<p class="empty-state">Tidak ada jadwal aktif saat ini.</p>';
        if (finishedCount === 0) finishedList.innerHTML = '<p class="empty-state">Belum ada sesi yang diselesaikan.</p>';
    }

    // Fungsi Global untuk tombol "Tandai Selesai"
    window.markAsDone = function (id) {
        if (confirm("Apakah sesi konseling ini sudah selesai?")) {
            const appointments = JSON.parse(localStorage.getItem("sigap_appointments")) || [];
            // Cari item berdasarkan ID dan ubah statusnya
            const updatedAppointments = appointments.map(app => {
                if (app.id === id) {
                    return { ...app, status: "finished" };
                }
                return app;
            });
            // Simpan kembali ke LocalStorage
            localStorage.setItem("sigap_appointments", JSON.stringify(updatedAppointments));
            // Render ulang tanpa reload
            renderSchedules();
        }
    };


    /* =========================================
       2. LOGIKA BOOKING (DI PROFIL-PSIKOLOG.HTML)
       ========================================= */
    const bookingForm = document.getElementById("form-booking");

    // Variabel global sementara untuk menangkap pilihan jadwal (dari fungsi selectSchedule di HTML)
    let selectedScheduleText = "";

    // Kita perlu override fungsi selectSchedule yang ada di HTML inline sebelumnya
    // (Pastikan di profil-psikolog.html onclick-nya memanggil fungsi ini)
    window.selectSchedule = function (el) {
        document.querySelectorAll('.schedule-item').forEach(item => item.classList.remove('selected'));
        el.classList.add('selected');
        document.getElementById('booking-form').style.display = 'block';

        // Simpan teks jadwal yang dipilih (Contoh: "Senin, 09:00")
        selectedScheduleText = el.innerText;
    };

    if (bookingForm) {
        bookingForm.addEventListener("submit", function (e) {
            e.preventDefault();

            // Ambil data input
            // Asumsi: Input ke-1 adalah Nama, Input ke-2 adalah Keluhan
            const inputs = bookingForm.querySelectorAll("input, textarea");
            const name = inputs[0].value;
            const complaint = inputs[1].value;

            // Nama Dokter (Hardcoded untuk simulasi, atau bisa diambil dari elemen h2)
            const doctorName = document.querySelector(".profile-header h2") ? document.querySelector(".profile-header h2").innerText : "Psikolog";

            // Pisahkan Hari dan Jam dari selectedScheduleText (Misal "Senin, 09:00")
            const scheduleParts = selectedScheduleText.split(",");
            const day = scheduleParts[0] || "Hari ini";
            const time = scheduleParts[1] || "Jam Kerja";

            // Buat objek data baru
            const newAppointment = {
                id: Date.now(), // Gunakan timestamp sebagai ID unik
                doctor: doctorName,
                patient: name,
                complaint: complaint,
                day: day.trim(),
                time: time.trim(),
                status: "active" // Default status
            };

            // Simpan ke LocalStorage
            const appointments = JSON.parse(localStorage.getItem("sigap_appointments")) || [];
            appointments.push(newAppointment);
            localStorage.setItem("sigap_appointments", JSON.stringify(appointments));

            if (confirm("Jadwal Berhasil Dibuat!\n\nLihat jadwal di halaman utama?")) {
                window.location.href = "index.html";
            }
        });
    }

    /* =========================================
       3. FITUR LAINNYA (CHAT, KOMENTAR, DLL)
       ========================================= */

    // (Fitur Chat AI - Tetap sama)
    const chatForm = document.getElementById("chat-form");
    const chatInput = document.getElementById("chat-input");
    const chatWindow = document.getElementById("chat-window");
    if (chatForm) {
        if (chatWindow && chatWindow.children.length === 0) {
            setTimeout(() => addChatMessage("Halo! Saya SigapBot. Klik 'Kirim' untuk mulai.", "bot", chatWindow), 500);
        }
        chatForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const userMessage = chatInput.value.trim();
            if (userMessage) {
                addChatMessage(userMessage, "user", chatWindow);
                chatInput.value = "";
                setTimeout(() => {
                    addChatMessage("Terima kasih sudah bercerita. (Respon AI Fiktif)", "bot", chatWindow);
                }, 1000);
            }
        });
    }

    // Fungsi Helper Chat
    function addChatMessage(msg, type, win) {
        const div = document.createElement("div");
        div.className = "chat-message " + type;
        div.innerText = msg;
        win.appendChild(div);
        win.scrollTop = win.scrollHeight;
    }

    // Link Navigasi Dummy
    const prototypeButtons = document.querySelectorAll(".btn-prototype");
    prototypeButtons.forEach(btn => {
        btn.addEventListener("click", function (e) {
            // Cek jika tombol bukan di dalam kartu khusus yang sudah punya fungsi sendiri
            if (!this.closest('.counselor-card') && !this.closest('.guide-card')) {
                e.preventDefault();
                alert("Fitur dalam pengembangan.");
            }
        });
    });
});