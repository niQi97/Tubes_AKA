
// ============================================
// AKA DASHBOARD
// Analisis Kompleksitas Algoritma
// ============================================

// Pengaturan eksperimen
const JUMLAH_PENGULANGAN = 3;
const CUTOFF_STRASSEN = 64;

// Menyimpan riwayat hasil eksperimen
let riwayatEksperimen = [];


// ============================================
// 1. MENGAMBIL ELEMEN HTML
// ============================================

const inputUkuran = document.getElementById("matrixSize");
const pilihanAlgoritma = document.getElementById("algorithm");
const lineChartResult = document.getElementById("lineChartResult");
const logChartResult = document.getElementById("logChartResult");
const tombolJalankan = document.getElementById("runButton");

const hasilEksperimen = document.getElementById("result");
const tabelHasil = document.getElementById("tableResult");
const grafikHasil = document.getElementById("chartResult");


// ============================================
// 2. VALIDASI DAN PERSIAPAN MATRIKS
// ============================================

function salinMatriks(matriks) {
    return matriks.map(baris => [...baris]);
}

function validasiMatriks(matriks, n) {
    if (!Array.isArray(matriks) || matriks.length !== n) {
        throw new Error("Ukuran matriks tidak sesuai.");
    }

    for (let i = 0; i < n; i++) {
        if (!Array.isArray(matriks[i]) || matriks[i].length !== n) {
            throw new Error("Matriks harus berbentuk persegi.");
        }
    }

    return true;
}

function siapkanMatriks(n) {

    // Mengambil matriks berdasarkan ukuran dari risk_matrix.js
    const matriksRisiko = RISK_MATRICES[String(n)];

    if (!matriksRisiko) {
        throw new Error(
            "Data matriks ukuran " + n + " tidak tersedia."
        );
    }

    validasiMatriks(matriksRisiko, n);

    // Sementara menggunakan R sebagai A dan R sebagai B.
    // Konfirmasi operasi ini dengan spesifikasi studi kasus.
    const A = salinMatriks(matriksRisiko);
    const B = salinMatriks(matriksRisiko);

    return { A, B };
}


// ============================================
// 3. MENGUKUR RUNNING TIME
// ============================================

function ukurRunningTime(fungsi, A, B) {

    const waktuMulai = performance.now();

    const hasil = fungsi(A, B);

    const waktuSelesai = performance.now();

    const waktu = waktuSelesai - waktuMulai;

    return {
        hasil: hasil,
        waktu: waktu
    };
}



// ============================================
// 4. MENGHITUNG RATA-RATA RUNNING TIME
// ============================================

// Menentukan jumlah operasi berdasarkan ukuran matriks
function tentukanJumlahOperasi(n) {

    if (n <= 8) {
        return 1000;
    } else if (n <= 16) {
        return 200;
    } else if (n <= 32) {
        return 30;
    } else if (n <= 64) {
        return 5;
    } else {
        return 1;
    }
}

function benchmark(fungsi, A, B) {

    const n = A.length;

    // Menentukan jumlah perkalian dalam satu pengukuran
    const jumlahOperasi = tentukanJumlahOperasi(n);

    let totalWaktu = 0;
    let hasilTerakhir = null;

    // Warm-up: pemanasan sebelum pengukuran
    fungsi(A, B);

    // Pengukuran dilakukan sebanyak 3 kali
    for (let i = 0; i < JUMLAH_PENGULANGAN; i++) {

        const waktuMulai = performance.now();

        // Melakukan perkalian berulang
        for (let j = 0; j < jumlahOperasi; j++) {

            hasilTerakhir = fungsi(A, B);

        }

        const waktuSelesai = performance.now();

        totalWaktu += waktuSelesai - waktuMulai;
    }

    // Menghitung rata-rata waktu satu perkalian
    const rataRata =
        totalWaktu / (JUMLAH_PENGULANGAN * jumlahOperasi);

    return {
        rataRata: rataRata,
        hasil: hasilTerakhir,
        jumlahOperasi: jumlahOperasi
    };
}


// ============================================
// 5. MEMERIKSA KESESUAIAN HASIL
// ============================================

function bandingkanMatriks(A, B) {

    if (!A || !B || A.length !== B.length) {
        return false;
    }

    const n = A.length;

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {

            if (
                !Number.isFinite(A[i][j]) ||
                !Number.isFinite(B[i][j]) ||
                Math.abs(A[i][j] - B[i][j]) > 0.000001
            ) {
                return false;
            }
        }
    }

    return true;
}


// ============================================
// 6. MENJALANKAN EKSPERIMEN
// ============================================

function jalankanEksperimen() {

    try {

        const n = Number(inputUkuran.value);
        const algoritma = pilihanAlgoritma.value;

        // Memastikan ukuran tersedia
        if (!Number.isInteger(n) || !RISK_MATRICES[String(n)]) {

            throw new Error(
                "Pilih ukuran matriks yang tersedia: 2, 4, 8, 16, 32, 64, 128, 256, atau 512."
            );
        }

        if (!window.MatrixAlgo) {
            throw new Error(
                "File algorithms.js belum berhasil dimuat."
            );
        }

        if (typeof RISK_MATRICES === "undefined") {
            throw new Error(
                "File risk_matrix.js belum berhasil dimuat."
            );
        }

        // Mengambil data matriks
        const { A, B } = siapkanMatriks(n);

        // Menyimpan hasil pengujian
        let hasilStandard = null;
        let hasilStrassen = null;

        // Menjalankan algoritma Standard
        if (
            algoritma === "standard" ||
            algoritma === "both"
        ) {

            hasilStandard = benchmark(
                window.MatrixAlgo.multiplyStandard,
                A,
                B
            );
        }

        // Menjalankan algoritma Strassen
        if (
            algoritma === "strassen" ||
            algoritma === "both"
        ) {

            hasilStrassen = benchmark(
                (matriksA, matriksB) =>
                    window.MatrixAlgo.multiplyStrassen(
                        matriksA,
                        matriksB,
                        CUTOFF_STRASSEN
                    ),
                A,
                B
            );
        }

        // Memeriksa kebenaran hasil jika keduanya diuji
        let hasilSesuai = null;

        if (hasilStandard && hasilStrassen) {

            hasilSesuai = bandingkanMatriks(
                hasilStandard.hasil,
                hasilStrassen.hasil
            );
        }

        // Menyimpan hasil eksperimen
        
    const data = {
        ukuran: n,

        standard: hasilStandard
            ? hasilStandard.rataRata
            : null,

        strassen: hasilStrassen
            ? hasilStrassen.rataRata
            : null,

        sesuai: hasilSesuai,

        pengulangan: JUMLAH_PENGULANGAN,

        jumlahOperasi: tentukanJumlahOperasi(n)
};


        riwayatEksperimen.push(data);

        // Memperbarui tampilan dashboard
        tampilkanHasil(data);
        tampilkanTabel();
        tampilkanGrafik();
        tampilkanLineChart();
        tampilkanLogChart();

    } catch (error) {

        hasilEksperimen.innerHTML = `
            <div class="error-message">
                <strong>Terjadi kesalahan!</strong>
                <p>${error.message}</p>
            </div>
        `;

    }
}


// ============================================
// 7. MENAMPILKAN HASIL EKSPERIMEN
// ============================================

function formatWaktu(waktu) {

    if (waktu === null || waktu === undefined) {
        return "-";
    }

    return waktu.toFixed(6) + " ms";
}

function tampilkanHasil(data) {

    let isi = `
        <h3>Eksperimen Berhasil</h3>

        <p>Ukuran Matriks: <strong>${data.ukuran} × ${data.ukuran}</strong></p>

       <p>Jumlah Pengulangan:
        <strong>${data.pengulangan} kali</strong></p>

        <p>Operasi per Pengulangan:
        <strong>${data.jumlahOperasi} kali</strong></p>
    `;

    if (data.standard !== null) {
        isi += `
            <p>Running Time Standard:
            <strong>${formatWaktu(data.standard)}</strong></p>
        `;
    }

    if (data.strassen !== null) {
        isi += `
            <p>Running Time Strassen:
            <strong>${formatWaktu(data.strassen)}</strong></p>
        `;
    }

    if (data.sesuai !== null) {

        isi += data.sesuai
            ? `<p class="success-message">
                Hasil kedua algoritma sesuai.
               </p>`
            : `<p class="error-message">
                Hasil kedua algoritma berbeda.
               </p>`;
    }

    hasilEksperimen.innerHTML = isi;
}


// ============================================
// 8. MENAMPILKAN TABEL PERBANDINGAN
// ============================================

function tampilkanTabel() {

    if (riwayatEksperimen.length === 0) {
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>No.</th>
                    <th>Ukuran Matriks</th>
                    <th>Standard (ms)</th>
                    <th>Strassen (ms)</th>
                    <th>Hasil</th>
                </tr>
            </thead>

            <tbody>
    `;

    riwayatEksperimen.forEach((data, index) => {

        let status = "-";

        if (data.sesuai === true) {
            status = "Sesuai";
        } else if (data.sesuai === false) {
            status = "Berbeda";
        } else if (
            data.standard !== null ||
            data.strassen !== null
        ) {
            status = "Diuji";
        }

        html += `
            <tr>
                <td>${index + 1}</td>

                <td>${data.ukuran} × ${data.ukuran}</td>

                <td>${formatWaktu(data.standard)}</td>

                <td>${formatWaktu(data.strassen)}</td>

                <td>${status}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    tabelHasil.innerHTML = html;
}


// ============================================
// 9. MENAMPILKAN GRAFIK RUNNING TIME
// ============================================

function tampilkanGrafik() {

    if (riwayatEksperimen.length === 0) {
        return;
    }

    let dataGrafik = riwayatEksperimen.filter(
        data =>
            data.standard !== null ||
            data.strassen !== null
    );

    let waktuMaksimum = 0;

   
    dataGrafik.forEach(data => {

        waktuMaksimum = Math.max(
            waktuMaksimum,
            data.standard || 0,
            data.strassen || 0
        );
    });

    // Mencegah pembagian dengan nol
    if (waktuMaksimum === 0) {
        waktuMaksimum = 1;
    }

    let html = `
        <div class="chart-legend">
            <span>
                <i class="legend-standard"></i>
                Standard
            </span>

            <span>
                <i class="legend-strassen"></i>
                Strassen
            </span>
        </div>
    `;

    dataGrafik.forEach(data => {

        html += `
            <div class="chart-group">

                <h4>Matriks ${data.ukuran} × ${data.ukuran}</h4>

                <div class="bar-row">
                    <span>Standard</span>
                    <div class="bar-background">
                        <div
                            class="bar standard-bar"
                            style="width: ${
                                data.standard !== null
                                    ? Math.max(
                                        data.standard / waktuMaksimum * 100,
                                        0.5
                                    )
                                    : 0
                            }%"
                        ></div>
                    </div>
                    <small>${formatWaktu(data.standard)}</small>
                </div>

                <div class="bar-row">
                    <span>Strassen</span>
                    <div class="bar-background">
                        <div
                            class="bar strassen-bar"
                            style="width: ${
                                data.strassen !== null
                                    ? Math.max(
                                        data.strassen / waktuMaksimum * 100,
                                        0.5
                                    )
                                    : 0
                            }%"
                        ></div>
                    </div>
                    <small>${formatWaktu(data.strassen)}</small>
                </div>

            </div>
        `;
    });

    grafikHasil.innerHTML = html;
}

// ============================================
// 10. MENAMPILKAN GRAFIK GARIS
// ============================================

function tampilkanLineChart() {

    // Mengambil data hasil eksperimen
    const dataGrafik = riwayatEksperimen;

    if (dataGrafik.length === 0) {
        return;
    }

    // Mengurutkan data berdasarkan ukuran matriks
    dataGrafik.sort((a, b) => a.ukuran - b.ukuran);

    const lebar = 700;
    const tinggi = 320;

    const kiri = 65;
    const kanan = 25;
    const atas = 25;
    const bawah = 55;

    const lebarGrafik = lebar - kiri - kanan;
    const tinggiGrafik = tinggi - atas - bawah;

    // Mencari running time terbesar
    let waktuMaksimum = 0;

    dataGrafik.forEach(data => {
        waktuMaksimum = Math.max(
            waktuMaksimum,
            data.standard || 0,
            data.strassen || 0
        );
    });

    // Memberikan ruang kosong di atas grafik
    waktuMaksimum = waktuMaksimum * 1.2;

    if (waktuMaksimum === 0) {
        waktuMaksimum = 1;
    }

    // Menghitung posisi titik pada grafik
    function posisiX(index) {
        if (dataGrafik.length === 1) {
            return kiri + lebarGrafik / 2;
        }

        return kiri + (index / (dataGrafik.length - 1)) * lebarGrafik;
    }

    function posisiY(waktu) {
        return atas + tinggiGrafik -
            (waktu / waktuMaksimum) * tinggiGrafik;
    }

    // Membuat titik untuk grafik Standard
    const titikStandard = dataGrafik
        .map((data, index) => {
            if (data.standard === null) {
                return null;
            }

            return `${posisiX(index)},${posisiY(data.standard)}`;
        })
        .filter(titik => titik !== null)
        .join(" ");

    // Membuat titik untuk grafik Strassen
    const titikStrassen = dataGrafik
        .map((data, index) => {
            if (data.strassen === null) {
                return null;
            }

            return `${posisiX(index)},${posisiY(data.strassen)}`;
        })
        .filter(titik => titik !== null)
        .join(" ");

    let html = `
        <svg viewBox="0 0 ${lebar} ${tinggi}"
             width="700"
             height="320"
             role="img"
             aria-label="Grafik perbandingan running time">

            <line x1="${kiri}" y1="${atas}"
                  x2="${kiri}" y2="${tinggi - bawah}"
                  stroke="#888" />

            <line x1="${kiri}" y1="${tinggi - bawah}"
                  x2="${lebar - kanan}" y2="${tinggi - bawah}"
                  stroke="#888" />

            <text x="${kiri}" y="15" font-size="12">
                Running Time (ms)
            </text>

            <text x="${lebar / 2}" y="${tinggi - 8}"
                  text-anchor="middle" font-size="12">
                Ukuran Matriks
            </text>

            <polyline points="${titikStandard}"
                      fill="none"
                      stroke="#209f9e"
                      stroke-width="3" />

            <polyline points="${titikStrassen}"
                      fill="none"
                      stroke="f5d66b"
                      stroke-width="3" />
    `;

    // Menampilkan angka pada sumbu Y
    for (let i = 0; i <= 4; i++) {

        const nilai = waktuMaksimum * i / 4;

        const y = atas + tinggiGrafik -
            (i / 4) * tinggiGrafik;

        html += `
            <text x="${kiri - 10}"
                y="${y + 4}"
                text-anchor="end"
                font-size="11">
                ${nilai.toFixed(6)}
            </text>
        `;
    }

    // Menampilkan titik dan label ukuran matriks
    dataGrafik.forEach((data, index) => {

        const x = posisiX(index);

        if (data.standard !== null) {
            html += `
                <circle cx="${x}"
                        cy="${posisiY(data.standard)}"
                        r="5"
                        fill="#209f9e" />
            `;
        }

        if (data.strassen !== null) {
            html += `
                <circle cx="${x}"
                        cy="${posisiY(data.strassen)}"
                        r="5"
                        fill="#f5d66b" />
            `;
        }

        html += `
            <text x="${x}"
                  y="${tinggi - bawah + 20}"
                  text-anchor="middle"
                  font-size="11">
                ${data.ukuran}
            </text>
        `;
    });

    html += `</svg>`;

    // Menambahkan keterangan warna grafik
    html += `
        <div class="chart-legend">
            <span>
                <i class="legend-standard"></i>
                Standard
            </span>

            <span>
                <i class="legend-strassen"></i>
                Strassen
            </span>
        </div>
    `;

    lineChartResult.innerHTML = html;
}

// ============================================
// 11. MENAMPILKAN GRAFIK LOG-LOG
// ============================================

function tampilkanLogChart() {

    const dataGrafik = riwayatEksperimen.filter(
        data =>
            data.ukuran > 0 &&
            (data.standard !== null || data.strassen !== null)
    );

    if (dataGrafik.length === 0) {
        return;
    }

    const lebar = 700;
    const tinggi = 320;

    const kiri = 70;
    const kanan = 25;
    const atas = 25;
    const bawah = 55;

    const lebarGrafik = lebar - kiri - kanan;
    const tinggiGrafik = tinggi - atas - bawah;

    // Mengubah nilai menjadi skala logaritmik
    function log(nilai) {
        return Math.log10(nilai);
    }

    // Mencari batas minimum dan maksimum
    let nilaiX = dataGrafik.map(data => log(data.ukuran));

    let nilaiY = [];

    dataGrafik.forEach(data => {
        if (data.standard > 0) {
            nilaiY.push(log(data.standard));
        }

        if (data.strassen > 0) {
            nilaiY.push(log(data.strassen));
        }
    });

    const minX = Math.min(...nilaiX);
    const maxX = Math.max(...nilaiX);

    const minY = Math.min(...nilaiY);
    const maxY = Math.max(...nilaiY);

    function posisiX(ukuran) {
        if (maxX === minX) {
            return kiri + lebarGrafik / 2;
        }

        return kiri +
            ((log(ukuran) - minX) / (maxX - minX)) *
            lebarGrafik;
    }

    function posisiY(waktu) {
        if (maxY === minY) {
            return atas + tinggiGrafik / 2;
        }

        return atas + tinggiGrafik -
            ((log(waktu) - minY) / (maxY - minY)) *
            tinggiGrafik;
    }

    // Membuat titik Standard
    const titikStandard = dataGrafik
        .filter(data => data.standard > 0)
        .map(data =>
            `${posisiX(data.ukuran)},${posisiY(data.standard)}`
        )
        .join(" ");

    // Membuat titik Strassen
    const titikStrassen = dataGrafik
        .filter(data => data.strassen > 0)
        .map(data =>
            `${posisiX(data.ukuran)},${posisiY(data.strassen)}`
        )
        .join(" ");

    let html = `
        <svg viewBox="0 0 ${lebar} ${tinggi}"
             width="700"
             height="320"
             role="img"
             aria-label="Grafik analisis log-log">

            <line x1="${kiri}" y1="${atas}"
                  x2="${kiri}" y2="${tinggi - bawah}"
                  stroke="#888" />

            <line x1="${kiri}" y1="${tinggi - bawah}"
                  x2="${lebar - kanan}" y2="${tinggi - bawah}"
                  stroke="#888" />

            <text x="${kiri}" y="15" font-size="12">
                Log Running Time
            </text>

            <text x="${lebar / 2}" y="${tinggi - 8}"
                  text-anchor="middle" font-size="12">
                Log Ukuran Matriks
            </text>

            <polyline points="${titikStandard}"
                      fill="none"
                      stroke="#209f9e"
                      stroke-width="3" />

            <polyline points="${titikStrassen}"
                      fill="none"
                      stroke="#f5d66b"
                      stroke-width="3" />
    `;

    // Menampilkan titik data
    dataGrafik.forEach(data => {

        if (data.standard > 0) {
            html += `
                <circle cx="${posisiX(data.ukuran)}"
                        cy="${posisiY(data.standard)}"
                        r="5"
                        fill="#209f9e" />
            `;
        }

        if (data.strassen > 0) {
            html += `
                <circle cx="${posisiX(data.ukuran)}"
                        cy="${posisiY(data.strassen)}"
                        r="5"
                        fill="#f5d66b" />
            `;
        }
    });

    html += `</svg>`;

    html += `
        <div class="chart-legend">
            <span>
                <i class="legend-standard"></i>
                Standard
            </span>

            <span>
                <i class="legend-strassen"></i>
                Strassen
            </span>
        </div>
    `;

    logChartResult.innerHTML = html;
}

// ============================================
// 12. EVENT TOMBOL
// ============================================

tombolJalankan.addEventListener("click", function() {

    tombolJalankan.disabled = true;
    tombolJalankan.textContent = "Sedang menjalankan...";

    // Memberi kesempatan browser memperbarui tampilan
    setTimeout(function() {

        try {
            jalankanEksperimen();
        } finally {
            tombolJalankan.disabled = false;
            tombolJalankan.textContent =
                "Jalankan Eksperimen →";
        }

    }, 50);

});


// ============================================
// 13. PESAN AWAL DASHBOARD
// ============================================

console.log("AKA Dashboard berhasil dimuat.");
console.log("Ukuran matriks tersedia:", Object.keys(RISK_MATRICES));
console.log("Algoritma tersedia:", window.MatrixAlgo);
