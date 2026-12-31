/* app.js — login, boot, aksi kerangka, PWA */
'use strict';
var SEMUA_DASH = [['auth.boot', {}], ['dash.admin', {}], ['dash.kepsek', {}], ['dash.peran', {}], ['dash.siswa', {}]];
var _tawaranPasang = null;
var Aksi = {
  shell: function (a) {
    document.querySelectorAll('.pop').forEach(function (x) { x.classList.add('hidden'); });
    if (a === 'keluar') Sesi.keluar(false);
    else if (a === 'keluar-semua') Konfirm.tanya('Keluar dari semua perangkat?', 'Semua sesi akun Anda di perangkat lain akan berakhir.', 'Keluar semua', 'pri').then(function (y) { if (y) Sesi.keluar(true); });
    else if (a === 'sandi') Aksi.ubahSandi(false);
    else if (a === 'pasang') Aksi.pasang();
    else if (a === 'segarkan') { Data.c = {}; Router.render(false); toast('Data disegarkan'); }
  },
  pasang: function () {
    if (_tawaranPasang) { _tawaranPasang.prompt(); _tawaranPasang.userChoice.then(function () { _tawaranPasang = null; document.querySelectorAll('[data-sh="pasang"],#btn-pasang-login').forEach(function (e) { e.classList.add('hidden'); }); }); }
    else Modal.buka('<div class="mdl-h"><h2 class="text-headline-sm text-primary">Pasang di HP / Tablet</h2><button class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div><div class="mdl-b text-body-md space-y-3"><p><b>Android (Chrome):</b> menu <b>⋮</b> → <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</p><p><b>iPhone/iPad (Safari):</b> tombol <b>Bagikan</b> → <b>Tambahkan ke Layar Utama</b>.</p><p class="text-on-surface-variant">Setelah terpasang, aplikasi terbuka layar penuh seperti aplikasi biasa.</p></div><div class="mdl-f"><button class="btn btn-pri" data-tutup>Mengerti</button></div>');
  },
  ubahSandi: function (wajib) {
    if (Sesi.me && Sesi.me.darurat) { toast('Sandi akses darurat diubah di Pengaturan → Keamanan.', 'warn'); return; }
    Form.buka({
      judul: 'Ubah Kata Sandi', sub: wajib ? 'Anda masih memakai kata sandi awal. Demi keamanan, silakan ganti sekarang.' : 'Minimal 8 karakter, memuat huruf dan angka.',
      fields: [{ k: 'lama', l: 'Kata sandi lama', t: 'password', wajib: true, span: 2 }, { k: 'baru', l: 'Kata sandi baru', t: 'password', wajib: true }, { k: 'ulang', l: 'Ulangi kata sandi baru', t: 'password', wajib: true }],
      cek: function (d) { if (d.baru !== d.ulang) return 'Kata sandi baru dan pengulangannya tidak sama.'; }, tombol: 'Simpan', lebar: 'max-w-md',
      simpan: function (d) { return T('auth.ubahSandi', { lama: d.lama, baru: d.baru }).then(function (r) { if (r && r.token) { API.token = r.token; Sesi.simpanToken(r.token); } if (Sesi.boot) { Sesi.boot.wajibGanti = false; Sesi.ls('sip_boot', JSON.stringify(Sesi.boot)); } }); }, pesan: 'Kata sandi diperbarui'
    });
  }
};
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); _tawaranPasang = e; document.querySelectorAll('.btn-pasang').forEach(function (b) { b.classList.remove('hidden'); }); });
window.addEventListener('appinstalled', function () { _tawaranPasang = null; document.querySelectorAll('.btn-pasang').forEach(function (b) { b.classList.add('hidden'); }); toast('Aplikasi terpasang'); });
window.addEventListener('offline', function () { toast('Anda sedang offline', 'warn'); });
window.addEventListener('online', function () { toast('Kembali online'); if (Sesi.me) Router.segarkanDiam(); });

var App = {
  tampilLogin: function (pesan) {
    HST = {}; Tabel.st = {}; Shell.siap = false;
    document.getElementById('layar-awal').classList.add('hidden'); document.getElementById('app').classList.add('hidden');
    var l = document.getElementById('login'); l.classList.remove('hidden');
    if (location.hash === '#/darurat') return this.loginDarurat(l);
    if (location.hash && location.hash !== '#/' && location.hash !== '#') history.replaceState(null, '', location.pathname);
    var emailLama = Sesi.ls('sip_email') || '', tab = Sesi.ls('sip_tab') || 'staf';
    l.innerHTML = '<div class="login-w"><div class="text-center text-white mb-6"><div class="mx-auto w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center mb-4 text-primary">' + ic('school', 'w-11 h-11') + '</div>' +
      '<div class="text-label-lg tracking-widest uppercase opacity-90">SMAN 1 Kamal Bangkalan</div><h1 class="text-headline-lg mt-1"><span class="text-secondary-container">SIP</span>-Kesiswaan</h1><p class="text-body-md opacity-80 mt-1">Sistem Informasi Pengelolaan Kesiswaan</p></div>' +
      '<div class="card p-0 overflow-hidden shadow-xl"><div class="grid grid-cols-2 border-b border-border-default" role="tablist">' +
      '<button type="button" role="tab" class="lt' + (tab === 'staf' ? ' on' : '') + '" data-lt="staf">Staf &amp; Guru</button><button type="button" role="tab" class="lt' + (tab === 'siswa' ? ' on' : '') + '" data-lt="siswa">Masuk sebagai Siswa</button></div>' +
      '<div class="p-5 sm:p-6"><div id="lg-pesan" class="gal-box ' + (pesan ? '' : 'hidden') + '" role="alert">' + esc(pesan || '') + '</div>' +
      '<form id="f-staf" class="space-y-4' + (tab === 'staf' ? '' : ' hidden') + '" novalidate><div><label class="lbl" for="lg-email">Email</label><div class="inp-ik">' + ic('mail', 'w-5 h-5') + '<input id="lg-email" class="inp" type="email" autocomplete="username" placeholder="nama@sekolah.sch.id" value="' + esc(emailLama) + '"></div></div>' +
      '<div><label class="lbl" for="lg-pass">Kata sandi</label><div class="inp-ik">' + ic('lock', 'w-5 h-5') + '<input id="lg-pass" class="inp" type="password" autocomplete="current-password" placeholder="Kata sandi"></div></div><button class="btn btn-pri w-full h-11" type="submit"><span>Masuk</span>' + ic('arrow_forward', 'w-5 h-5') + '</button></form>' +
      '<form id="f-siswa" class="space-y-4' + (tab === 'siswa' ? '' : ' hidden') + '" novalidate><div><label class="lbl" for="lg-nis">NIS</label><div class="inp-ik">' + ic('badge', 'w-5 h-5') + '<input id="lg-nis" class="inp" inputmode="numeric" autocomplete="username" placeholder="Nomor Induk Siswa"></div></div>' +
      '<div><label class="lbl" for="lg-nisn">NISN</label><div class="inp-ik">' + ic('lock', 'w-5 h-5') + '<input id="lg-nisn" class="inp" type="password" inputmode="numeric" autocomplete="current-password" placeholder="10 digit NISN"></div></div><button class="btn btn-pri w-full h-11" type="submit"><span>Masuk</span>' + ic('arrow_forward', 'w-5 h-5') + '</button>' +
      '<div class="info-box">' + ic('info', 'w-5 h-5 shrink-0') + '<span>Gunakan <b>NIS</b> sebagai nama pengguna dan <b>NISN</b> sebagai kata sandi awal.</span></div></form>' +
      '<button type="button" class="btn btn-ghost w-full mt-3 btn-pasang hidden" id="btn-pasang-login" data-sh="pasang">' + ic('install_mobile', 'w-5 h-5') + '<span>Pasang di HP / Tablet</span></button></div></div>' +
      '<p class="text-center text-caption text-white/70 mt-5">© SMAN 1 Kamal Bangkalan · Data siswa dilindungi</p></div>';
    if (_tawaranPasang) document.getElementById('btn-pasang-login').classList.remove('hidden');
    l.querySelectorAll('[data-lt]').forEach(function (b) { b.onclick = function () { var t = b.getAttribute('data-lt'); Sesi.ls('sip_tab', t); l.querySelectorAll('[data-lt]').forEach(function (x) { x.classList.toggle('on', x === b); }); document.getElementById('f-staf').classList.toggle('hidden', t !== 'staf'); document.getElementById('f-siswa').classList.toggle('hidden', t !== 'siswa'); }; });
    document.getElementById('f-staf').onsubmit = function (e) { e.preventDefault(); var em = document.getElementById('lg-email').value.trim(), pw = document.getElementById('lg-pass').value; if (!em || !pw) return App.galatLogin('Email dan kata sandi wajib diisi.'); if (em.indexOf('@') < 0) return App.galatLogin('Isi alamat email lengkap. Akun darurat tidak masuk lewat form ini: buka alamat situs ditambah #/darurat.'); Sesi.ls('sip_email', em); App.kirimLogin(e.target, 'auth.login', { email: em, password: pw }); };
    document.getElementById('f-siswa').onsubmit = function (e) { e.preventDefault(); var n = document.getElementById('lg-nis').value.trim(), s = document.getElementById('lg-nisn').value.trim(); if (!n || !s) return App.galatLogin('NIS dan NISN wajib diisi.'); App.kirimLogin(e.target, 'auth.loginSiswa', { nis: n, nisn: s }); };
    if (!urlValid()) this.galatLogin('Konfigurasi belum lengkap: alamat server (/exec) di js/config.js belum diisi. Hubungi admin aplikasi.');
  },
  loginDarurat: function (l) {
    l.innerHTML = '<div class="login-w"><div class="card p-6 shadow-xl"><h1 class="text-headline-sm text-primary mb-1">Akses Darurat</h1><p class="text-body-md text-on-surface-variant mb-4">Hanya untuk admin bila login biasa tidak dapat dipakai. Setiap pemakaian dicatat.</p><div id="lg-pesan" class="gal-box hidden" role="alert"></div>' +
      '<form id="f-dar" class="space-y-4" novalidate><div><label class="lbl" for="d-u">Nama pengguna</label><input id="d-u" class="inp" autocomplete="off"></div><div><label class="lbl" for="d-p">Kata sandi</label><input id="d-p" class="inp" type="password" autocomplete="off"></div><button class="btn btn-pri w-full h-11" type="submit">Masuk</button><a class="btn btn-ghost w-full" href="#/" onclick="history.replaceState(null,\'\',location.pathname);App.tampilLogin();return false">Kembali</a></form></div></div>';
    document.getElementById('f-dar').onsubmit = function (e) { e.preventDefault(); App.kirimLogin(e.target, 'auth.darurat', { username: document.getElementById('d-u').value.trim(), password: document.getElementById('d-p').value }); };
  },
  galatLogin: function (m) { var g = document.getElementById('lg-pesan'); if (!g) return; g.textContent = m; g.classList.remove('hidden'); },
  kirimLogin: function (form, aksi, payload) {
    var b = form.querySelector('button[type=submit]'), tek = b.innerHTML; b.disabled = true; b.classList.add('busy'); b.innerHTML = '<span>Memeriksa…</span>';
    var g = document.getElementById('lg-pesan'); if (g) g.classList.add('hidden');
    Data.hapusSemua();
    T(aksi, payload, { lengkap: true, sesudah: SEMUA_DASH }).then(function (res) {
      var d = res.data; Sesi.simpan(d.token, d.me);
      var boot = res.sesudah && res.sesudah[0], p = boot && boot.ok ? Promise.resolve(boot.data) : API.panggil('auth.boot', {}, { diam: true });
      return p.then(function (bt) { bt.wajibGanti = bt.wajibGanti || d.wajibGanti; Sesi.terapkanBoot(bt); App.masuk(true); });
    }).catch(function (er) { b.disabled = false; b.classList.remove('busy'); b.innerHTML = tek; App.galatLogin(pesanGalat(er)); });
  },
  masuk: function (baru) {
    document.getElementById('layar-awal').classList.add('hidden'); document.getElementById('login').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    Shell.gambar();
    var r = Router.baca(); if (!r.id || !Router.boleh(r.id)) { history.replaceState(null, '', '#/' + Router.awal()); }
    Router.tampilkan();
    API.hangatkan('app');
    /* ambil lebih dulu: data 4 menu teratas saat idle */
    var pre = []; ((Sesi.boot.menu || []).slice(0, 5)).forEach(function (m) { var d = Halaman[m.id]; if (m.id !== Router.rute.id && d && d.muat) pre = pre.concat(d.muat({})); });
    if (['ADMIN', 'WALI', 'BK', 'TPPK', 'PEMBINA'].indexOf(Sesi.me.role) >= 0) pre.push(['siswa.pilih', {}]);   /* pemilih kelas → nama langsung siap */
    if (pre.length) Data.prefetch(pre);
    if (Sesi.boot.wajibGanti && baru) setTimeout(function () { Aksi.ubahSandi(true); }, 400);
  },
  mulai: function () {
    Sesi.ls('sip_tab');
    if (Sesi.muatLokal()) {
      var boot = Sesi.bootTersimpan();
      if (boot) {
        Sesi.terapkanBoot(boot); Data.pulihkanSesi(); this.masuk(false);
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b) !== hashData(boot)) { Sesi.terapkanBoot(b); Shell.gambar(); } }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
      } else {
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); App.masuk(false); }).catch(function (er) { if (er.code === 'AUTH_REQUIRED' || er.code === 'SETUP') { Sesi.hapus(); App.tampilLogin(er.code === 'SETUP' ? er.message : ''); } else { document.getElementById('layar-awal').innerHTML = '<div class="p-8 text-center text-white"><p class="mb-4">' + esc(pesanGalat(er)) + '</p><button class="btn btn-gold" onclick="location.reload()">Coba lagi</button></div>'; } });
      }
    } else this.tampilLogin('');
    API.hangatkan('login');
  }
};
document.addEventListener('DOMContentLoaded', function () {
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-ulang]')) location.reload(); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
  App.mulai();
});
