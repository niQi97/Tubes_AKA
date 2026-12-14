// algorithms.js
// Perkalian matriks n x n: cara standar (iteratif) dan Strassen (rekursif).

// Cara standar: 3 loop bersarang, O(n^3)
function multiplyStandard(A, B) {
  const n = A.length;
  const C = [];
  for (let i = 0; i < n; i++) {
    const baris = new Array(n);
    for (let j = 0; j < n; j++) {
      let total = 0;
      for (let k = 0; k < n; k++) {
        total += A[i][k] * B[k][j];
      }
      baris[j] = total;
    }
    C.push(baris);
  }
  return C;
}

// --- fungsi bantu untuk Strassen ---

function tambah(A, B) {
  const n = A.length;
  const C = [];
  for (let i = 0; i < n; i++) {
    const baris = new Array(n);
    for (let j = 0; j < n; j++) baris[j] = A[i][j] + B[i][j];
    C.push(baris);
  }
  return C;
}

function kurang(A, B) {
  const n = A.length;
  const C = [];
  for (let i = 0; i < n; i++) {
    const baris = new Array(n);
    for (let j = 0; j < n; j++) baris[j] = A[i][j] - B[i][j];
    C.push(baris);
  }
  return C;
}

// ambil blok h x h mulai dari (baris0, kolom0)
function ambilBlok(A, baris0, kolom0, h) {
  const hasil = [];
  for (let i = 0; i < h; i++) hasil.push(A[baris0 + i].slice(kolom0, kolom0 + h));
  return hasil;
}

// gabungkan 4 blok h x h jadi satu matriks 2h x 2h
function gabung(C11, C12, C21, C22) {
  const h = C11.length;
  const C = [];
  for (let i = 0; i < h; i++) C.push(C11[i].concat(C12[i]));
  for (let i = 0; i < h; i++) C.push(C21[i].concat(C22[i]));
  return C;
}

// Strassen rekursif, ukuran matriks harus pangkat 2.
// Kalau n <= cutoff, rekursi berhenti dan dipakai cara standar.
// cutoff = 1 artinya Strassen murni (rekursi sampai ukuran 1 x 1).
function strassen(A, B, cutoff) {
  const n = A.length;
  if (n <= cutoff || n === 1) return multiplyStandard(A, B);

  const h = n / 2;
  const A11 = ambilBlok(A, 0, 0, h), A12 = ambilBlok(A, 0, h, h);
  const A21 = ambilBlok(A, h, 0, h), A22 = ambilBlok(A, h, h, h);
  const B11 = ambilBlok(B, 0, 0, h), B12 = ambilBlok(B, 0, h, h);
  const B21 = ambilBlok(B, h, 0, h), B22 = ambilBlok(B, h, h, h);

  // 7 perkalian rekursif (cara biasa butuh 8)
  const M1 = strassen(tambah(A11, A22), tambah(B11, B22), cutoff);
  const M2 = strassen(tambah(A21, A22), B11, cutoff);
  const M3 = strassen(A11, kurang(B12, B22), cutoff);
  const M4 = strassen(A22, kurang(B21, B11), cutoff);
  const M5 = strassen(tambah(A11, A12), B22, cutoff);
  const M6 = strassen(kurang(A21, A11), tambah(B11, B12), cutoff);
  const M7 = strassen(kurang(A12, A22), tambah(B21, B22), cutoff);

  const C11 = tambah(kurang(tambah(M1, M4), M5), M7);
  const C12 = tambah(M3, M5);
  const C21 = tambah(M2, M4);
  const C22 = tambah(tambah(kurang(M1, M2), M3), M6);

  return gabung(C11, C12, C21, C22);
}

function pangkatDuaBerikut(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

// tambah baris/kolom nol sampai ukurannya m x m
function isiNol(A, m) {
  const n = A.length;
  const R = [];
  for (let i = 0; i < m; i++) {
    const baris = new Array(m).fill(0);
    if (i < n) for (let j = 0; j < n; j++) baris[j] = A[i][j];
    R.push(baris);
  }
  return R;
}

// yang dipanggil dari aplikasi. Kalau n bukan pangkat 2, matriks diberi padding nol dulu.
function multiplyStrassen(A, B, cutoff = 64) {
  const n = A.length;
  const m = pangkatDuaBerikut(n);
  if (m === n) return strassen(A, B, cutoff);
  const C = strassen(isiNol(A, m), isiNol(B, m), cutoff);
  return C.slice(0, n).map(baris => baris.slice(0, n));
}

const MatrixAlgo = { multiplyStandard, multiplyStrassen };
if (typeof module !== "undefined" && module.exports) {
  module.exports = MatrixAlgo;
} else {
  window.MatrixAlgo = MatrixAlgo;
}
