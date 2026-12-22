# Panduan Pasang SIP-Kesiswaan (SMAN 1 Kamal Bangkalan)

Aplikasi terdiri dari dua bagian: **backend** (Google Apps Script, dipasang di akun Google sekolah) dan **frontend** (halaman web di GitHub Pages). Perkiraan waktu: 30-45 menit. Kerjakan di laptop.

## A. Backend (Google Apps Script)

1. Buka https://script.google.com/home/projects/create dengan akun Google pemilik aplikasi. Ganti nama proyek menjadi **SIP-Kesiswaan Backend**.
2. Buka **Setelan proyek** (ikon roda gigi), centang **Tampilkan file manifes "appsscript.json" di editor**.
3. Tempel 14 berkas backend, urut: `appsscript.json` (ganti isinya), lalu `Config`, `Core`, `Auth`, `Modul`, `Sensitif`, `Dashboard`, `Laporan`, `Pengaturan`, `Notif`, `CRM`, `Dokumen`, `Migrasi`, `Setup`. Berkas `Kode.gs` bawaan diganti namanya menjadi `Config`; berkas lain dibuat dengan tombol **+** lalu **Skrip**. Tekan Ctrl+S setiap selesai.
4. Pilih fungsi **setupAppEnvironment** lalu **Jalankan**. Izinkan akses (klik *Lanjutan* lalu *Buka ... (tidak aman)*; ini wajar untuk aplikasi buatan sendiri). Tunggu log menulis **Setup selesai**.
5. Di Log eksekusi ada bagian **AKSES DARURAT**: nama pengguna `darurat` dan kata sandi acak. **Salin dan simpan sekarang, hanya tampil sekali.** Bila hilang, jalankan `resetAksesDarurat`.
6. Jalankan **pasangTrigger** sekali (pemicu 1 menit untuk antrean notifikasi).
7. (Opsional) Jalankan **isiDataContoh** untuk 6 siswa dan 2 ekskul contoh.
8. **Deploy > Deployment baru > Aplikasi web**. Jalankan sebagai: **Saya**. Yang memiliki akses: **Siapa saja**. Salin URL yang berakhiran `/exec`.

Rahasia (kunci sesi, ID spreadsheet dan folder, sandi darurat) dibuat otomatis dan disimpan di **Script Properties**. Tidak ada rahasia di kode atau di frontend. Spreadsheet database sensitif (BK dan TPPK) jangan dibagikan ke siapa pun, dan jangan menambah editor proyek sembarangan.

Setelah mengubah kode backend: **Deploy > Kelola deployment > ikon pensil > Versi baru > Deploy** (URL tetap sama).

## B. Frontend (GitHub Pages)

Isi ZIP frontend sudah berstruktur benar: `index.html` ada di akar. **Folder hasil ekstrak ZIP inilah yang di-`git init`** (di File Explorer harus terlihat `index.html`, `css`, `js`). Jangan memakai "Upload files" di web GitHub, karena struktur folder rusak.

1. Ekstrak ZIP. Buka `js/config.js` dengan Notepad, ganti `GANTI_DENGAN_ID_DEPLOYMENT` dengan URL `/exec` dari langkah A8 (seluruh URL), simpan.
2. Pasang Git (https://git-scm.com/download/win), lalu satu kali saja:
   `git config --global user.name "Nama Anda"` dan `git config --global user.email "email@akun-github"`.
3. Buat repository **public** di https://github.com/new (mis. `sip-kesiswaan`), tanpa README.
4. Di File Explorer buka folder hasil ekstrak, klik kolom alamat, ketik `powershell`, Enter. Cek `dir` menampilkan `index.html`. Lalu jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "SIP-Kesiswaan v1.0.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/sip-kesiswaan.git
   git push -u origin main
   ```
   Bila diminta password, gunakan **Personal Access Token** (https://github.com/settings/tokens/new?scopes=repo), bukan kata sandi akun. Layar tidak menampilkan apa pun saat token ditempel, itu normal.
5. Di repository: **Settings > Pages > Deploy from a branch > main / (root) > Save**, centang **Enforce HTTPS**. Tunggu 1-2 menit; alamat situs: `https://USERNAME.github.io/sip-kesiswaan/`.
6. Update berikutnya: `git add .`, `git commit -m "pembaruan"`, `git push`. Tekan Ctrl+Shift+R untuk melihat versi baru.

## C. Masuk pertama (admin)

1. Buka `https://USERNAME.github.io/sip-kesiswaan/#/darurat`, masuk dengan akun darurat dari langkah A5.
2. **Pengaturan > Pengguna**: buat akun Waka Kesiswaan (ADMIN), Kepala Sekolah, Guru BK, Tim TPPK, Wali Kelas, Pembina, OSIS. Sandi awal ditampilkan sekali; pengguna diminta menggantinya saat masuk pertama.
3. **Pengaturan > Keamanan**: ganti sandi darurat (minimal 12 karakter, huruf dan angka).
4. **Data Siswa > Impor CSV** (atau modul Impor Data untuk memindahkan data lama). Siswa masuk memakai **NIS + NISN**; NISN hanya terlihat oleh ADMIN.
5. (Opsional) **Pengaturan > WA & Notifikasi**: isi token Fonnte. Saklar WA dan Email **mati** sampai Anda menyalakannya.

## D. Pasang di HP atau tablet (PWA)

- Android (Chrome): menu titik tiga > **Instal aplikasi**.
- iPhone/iPad (Safari): **Bagikan > Tambahkan ke Layar Utama**.

## Jika ada masalah

- **"Konfigurasi belum lengkap"**: `js/config.js` masih berisi alamat contoh. Isi lalu `git push`.
- **"Respons bukan JSON" / gagal terhubung**: pastikan URL berakhiran `/exec` dan akses deployment **Siapa saja**.
- **"Tidak dapat terhubung ke server" padahal internet normal, dan di DevTools ada "CORS error"**: Google mengirim halaman galat (bukan data), sehingga browser menyebutnya CORS. Buka `https://script.google.com/macros/s/ID_ANDA/exec?diag=1` di tab baru. Kalau `kodeLengkap` bernilai `false`, berkas yang tercantum di `berkasHilang` belum ditempel atau salah tempel. Tempel ulang, simpan, lalu **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy** (URL `/exec` tetap sama). Kalau `?diag=1` hanya menjawab `app` dan `versi`, deployment yang aktif masih versi lama. Aplikasi juga menampilkan petunjuk ini sendiri di layar masuk.
- **Galat masih ada**: di Apps Script buka menu **Eksekusi** (ikon jam di bilah kiri), klik baris `doPost` yang gagal, lalu baca pesannya.
- **Akun darurat**: tidak dimasukkan di form Staf & Guru. Buka `https://USERNAME.github.io/sip-kesiswaan/#/darurat`.
- **"... is not defined" saat Jalankan**: ada berkas backend yang belum ditempel atau disimpan.
- **404 di GitHub Pages**: `git init` dijalankan di folder yang salah. Pastikan `index.html` terlihat di halaman utama repository; ulangi dari folder hasil ekstrak.
- **Tampilan versi lama**: Ctrl+Shift+R, atau tutup lalu buka ulang aplikasi di HP.
- **Perubahan langsung di Google Sheets belum tampil**: tunggu hingga 1 jam atau jalankan `bersihkanCache` di editor.
