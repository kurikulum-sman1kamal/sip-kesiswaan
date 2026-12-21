/* hal-pengaturan.js — Pengaturan (khusus Admin): Pengguna, Log Audit, Sekolah, WA & Notifikasi, CRM Kontak, Dokumen & Template, Impor Data, Keamanan */
'use strict';
var TAB_PNG = [
  { id: 'pengguna', l: 'Pengguna', ik: 'group' }, { id: 'sekolah', l: 'Sekolah', ik: 'school' }, { id: 'wa', l: 'WA & Notifikasi', ik: 'notifications_active' },
  { id: 'crm', l: 'CRM Kontak', ik: 'person_search' }, { id: 'dokumen', l: 'Dokumen', ik: 'menu_book' }, { id: 'impor', l: 'Impor Data', ik: 'upload_file' },
  { id: 'log', l: 'Log Audit', ik: 'history' }, { id: 'keamanan', l: 'Keamanan', ik: 'lock' }
];
var ROLE_OPSI = [{ v: 'ADMIN', l: 'Admin Kesiswaan' }, { v: 'KEPSEK', l: 'Kepala Sekolah' }, { v: 'BK', l: 'Guru BK' }, { v: 'TPPK', l: 'Tim TPPK' }, { v: 'WALI', l: 'Wali Kelas' }, { v: 'PEMBINA', l: 'Pembina Ekskul' }, { v: 'OSIS', l: 'Pengurus OSIS/MPK' }];
function pngSt() { var s = HST.pengaturan = HST.pengaturan || {}; if (!s.tab) s.tab = 'pengguna'; return s; }
function crmParam() { var s = pngSt(); return { cari: s.cari || '', segmen: s.segmen || '', halaman: s.hal || 1, per: 25 }; }
function gagalToast(er) { toast(pesanGalat(er), 'error'); }
function bukaInfo(judul, isi, lebar) {
  Modal.buka('<div class="mdl-h"><h2 class="text-headline-sm text-primary">' + esc(judul) + '</h2><button type="button" class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div><div class="mdl-b">' + isi + '</div><div class="mdl-f"><button type="button" class="btn btn-pri" data-tutup>Tutup</button></div>', { lebar: lebar || 'max-w-lg' });
}
function saklar(id, on, label, sub) {
  return '<label class="flex items-start gap-3 cursor-pointer"><input type="checkbox" id="' + id + '" class="mt-1 w-5 h-5 accent-[#022448]"' + (on ? ' checked' : '') + '><span><span class="text-title-md text-on-surface">' + esc(label) + '</span>' + (sub ? '<span class="block text-body-md text-on-surface-variant">' + sub + '</span>' : '') + '</span></label>';
}
function barisInfo(l, v) { return '<div class="flex justify-between gap-4 py-2 border-b border-border-default text-body-md"><span class="text-on-surface-variant">' + esc(l) + '</span><span class="text-on-surface text-right">' + v + '</span></div>'; }

/* ---------------- tab: pengguna ---------------- */
function tabPengguna(ctx, h) {
  var rows = h[0];
  var f = [{ k: 'nama', l: 'Nama lengkap', wajib: true, span: 2 }, { k: 'email', l: 'Email (untuk masuk)', t: 'email', wajib: true }, { k: 'role', l: 'Peran', t: 'select', opsi: ROLE_OPSI, wajib: true },
    { k: 'kelas', l: 'Kelas yang diampu', hint: 'Untuk Wali Kelas, mis. X-1', maks: 12 }, { k: 'ekskul', l: 'Ekskul yang dibina', hint: 'Untuk Pembina; nama ekskul' }, { k: 'hp', l: 'No. HP', t: 'tel' },
    { k: 'sandi', l: 'Kata sandi', t: 'password', hint: 'Kosongkan saat mengubah bila tidak diganti. Minimal 8 karakter, huruf dan angka.' }, { k: 'status', l: 'Status', t: 'select', opsi: ['Aktif', 'Nonaktif'], tanpaKosong: true }];
  function form(r) { formEnt('pengguna', { nama: 'Pengguna', row: r, fields: f, lebar: 'max-w-2xl', awal: { status: 'Aktif', role: 'WALI' }, hapus: false }); }
  ctx.aksi = {
    tambah: function () { form(null); }, ubah: function (id) { form(rows.filter(function (x) { return x.id === id; })[0]); },
    status: function (id, el) { var st = el.getAttribute('data-st'); simpan('pengguna.status', { id: id, status: st }).then(function () { toast('Akun ' + (st === 'Aktif' ? 'diaktifkan' : 'dinonaktifkan')); }, gagalToast); },
    reset: function (id, el) {
      Konfirm.tanya('Reset kata sandi?', 'Kata sandi baru dibuat otomatis dan pengguna wajib menggantinya saat masuk.', 'Reset').then(function (y) {
        if (!y) return; simpan('pengguna.resetSandi', { id: id }).then(function (r) { bukaInfo('Kata sandi sementara', '<p class="text-body-md mb-3">Berikan kata sandi ini kepada pengguna. Sandi hanya tampil sekali.</p><div class="rounded-lg bg-surface-container-low p-4 text-center font-mono text-headline-sm select-all">' + esc(r.sandiAwal) + '</div>'); }, gagalToast);
      });
    }
  };
  return '<div class="mb-3 flex justify-end">' + btn('Tambah Pengguna', 'tambah', { t: 'gold', ik: 'person_add' }) + '</div>' +
    Tabel.buat('t-png', { rows: rows, cari: ['nama', 'email', 'roleLabel'], ph: 'Cari nama atau email…', klik: 'ubah', kosong: 'Belum ada pengguna',
      filter: [{ k: 'role', l: 'Semua peran', opsi: ROLE_OPSI }, { k: 'status', l: 'Semua status', opsi: ['Aktif', 'Nonaktif'] }],
      kolom: [{ l: 'Pengguna', f: function (r) { return selNama(r, r.email); } }, { l: 'Peran', k: 'roleLabel' }, { l: 'Kelas/Ekskul', f: function (r) { return esc(r.kelas || r.ekskul || '-'); } }, { l: 'Status', f: function (r) { return badge(r.status); } },
        { l: '', cls: 'text-right whitespace-nowrap', f: function (r) {
          return '<button class="btn btn-sm btn-ghost" data-a="reset" data-id="' + esc(r.id) + '">Reset sandi</button><button class="btn btn-sm btn-ghost" data-a="status" data-id="' + esc(r.id) + '" data-st="' + (r.status === 'Aktif' ? 'Nonaktif' : 'Aktif') + '">' + (r.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan') + '</button>'; } }] });
}

/* ---------------- tab: log audit ---------------- */
function tabLog(ctx, h) {
  return Tabel.buat('t-log', { rows: h[0].map(function (r) { r.waktuF = tglJam(r.waktu); return r; }), per: 15, cari: ['email', 'aksi', 'modul', 'detail'], ph: 'Cari pelaku, aksi, atau modul…', kosong: 'Belum ada aktivitas tercatat',
    kolom: [{ l: 'Waktu', f: function (r) { return '<span class="whitespace-nowrap">' + r.waktuF + '</span>'; } }, { l: 'Pelaku', f: function (r) { return esc(r.email || '-') + '<div class="text-caption text-on-surface-variant">' + esc(r.peran || '') + '</div>'; } }, { l: 'Aksi', k: 'aksi' }, { l: 'Modul', k: 'modul' },
      { l: 'Detail', f: function (r) { return '<span class="text-on-surface-variant">' + esc(String(r.detail || '').slice(0, 90)) + '</span>'; } }] });
}

/* ---------------- tab: sekolah ---------------- */
function tabSekolah(ctx, h) {
  var n = h[0].nilai, f = [{ k: 'NAMA_SEKOLAH', l: 'Nama sekolah', wajib: true, span: 2 }, { k: 'ALAMAT_SEKOLAH', l: 'Alamat', t: 'textarea', span: 2, baris: 2 }, { k: 'TAHUN_AJARAN', l: 'Tahun ajaran', ph: '2025/2026', wajib: true }, { k: 'SEMESTER', l: 'Semester', t: 'select', opsi: ['Ganjil', 'Genap'], tanpaKosong: true },
    { k: 'KEPALA_SEKOLAH', l: 'Kepala sekolah' }, { k: 'NIP_KEPALA', l: 'NIP kepala sekolah' }, { k: 'WAKA_KESISWAAN', l: 'Waka Kesiswaan' }, { k: 'NIP_WAKA', l: 'NIP Waka Kesiswaan' }];
  ctx.aksi = { ubah: function () { Form.buka({ judul: 'Ubah Data Sekolah', fields: f, nilai: n, lebar: 'max-w-2xl', pesan: 'Pengaturan disimpan', simpan: function (d) { return simpan('pengaturan.simpan', { nilai: d }).then(function (r) { return R('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); Shell.gambar(); return r; }, function () { return r; }); }); } }); } };
  return kartu('<div class="flex items-center justify-between mb-2"><h2 class="text-title-md text-primary">Data Sekolah</h2>' + btn('Ubah', 'ubah', { t: 'out', ik: 'edit' }) + '</div>' + f.map(function (x) { return barisInfo(x.l, esc(n[x.k] || '-')); }).join('') +
    '<p class="text-caption text-on-surface-variant mt-3">Tahun ajaran dan semester menentukan rentang data pada dashboard dan laporan.</p>');
}

/* ---------------- tab: WA & notifikasi ---------------- */
function tabWa(ctx, h) {
  var c = h[0], bl = h[1], q = h[2], tulisSimpan = function (extra) {
    var m = {}; document.querySelectorAll('[data-mx]').forEach(function (e) { var k = e.getAttribute('data-mx'), kn = e.getAttribute('data-kn'); m[k] = m[k] || {}; m[k][kn] = e.checked; });
    c.matriks.forEach(function (x) { m[x.kode] = Object.assign({ subjek: x.subjek, pesan: x.pesan }, m[x.kode]); });
    return Object.assign({ waAktif: document.getElementById('sw-wa').checked, emailAktif: document.getElementById('sw-em').checked, batchDefault: +document.getElementById('cf-batch').value, jeda: document.getElementById('cf-jeda').value.trim(), matriks: m }, extra || {});
  };
  function formBlast() {
    var f = [{ k: 'judul', l: 'Judul blast (internal)', wajib: true, span: 2 }, { k: 'sumber', l: 'Sasaran', t: 'select', opsi: [{ v: 'crm', l: 'Semua kontak di CRM' }, { v: 'manual', l: 'Daftar manual' }], tanpaKosong: true }, { k: 'segmen', l: 'Segmen CRM (opsional)', hint: 'Mis. Wali, Staf' },
      { k: 'manual', l: 'Daftar manual', t: 'textarea', span: 2, baris: 3, hint: 'Satu baris satu nomor: 08123456789|Nama' }, { k: 'pesan', l: 'Isi pesan', t: 'textarea', span: 2, baris: 5, wajib: true, maks: 1000, hint: 'Variabel: {nama} {institusi}. Tambahkan "Balas STOP untuk berhenti" bila perlu.' },
      { k: 'ukuranBatch', l: 'Ukuran batch', t: 'select', opsi: [10, 20, 50], tanpaKosong: true }, { k: 'jeda', l: 'Jeda antarpesan (detik)', hint: 'Mis. 5 atau 3-8' }, { k: 'hanyaWA', l: 'Hanya nomor terdeteksi WhatsApp', t: 'check' }];
    Form.buka({ judul: 'Buat Blast WhatsApp', fields: f, lebar: 'max-w-2xl', nilai: { sumber: 'crm', ukuranBatch: c.batchDefault, jeda: c.jeda, hanyaWA: 'YA' }, tombol: 'Mulai Blast', pesan: 'Blast dibuat — pesan dikirim per batch oleh server',
      simpan: function (d) {
        return R('wa.audience', { sumber: d.sumber, segmen: d.segmen, manual: d.manual }).then(function (a) {
          var pen = a.rows.filter(function (r) { return r.valid && !r.ganda && !r.opt && (d.hanyaWA !== 'YA' || r.status_wa !== 'Tidak Terdaftar'); }).map(function (r) { return { nama: r.nama, hp: r.hp }; });
          if (!pen.length) throw new ApiError('VALIDATION', 'Tidak ada penerima yang valid untuk sasaran ini.');
          return simpan('wa.blastCreate', { judul: d.judul, pesan: d.pesan, sasaran: d.sumber === 'crm' ? (d.segmen || 'Semua kontak') : 'Manual', ukuranBatch: +d.ukuranBatch, jeda: d.jeda, penerima: pen });
        });
      } });
  }
  ctx.aksi = {
    simpanCfg: function (id, el) { T('notif.configSave', tulisSimpan()).then(function () { toast('Konfigurasi notifikasi disimpan'); Router.muatUlang(); }, gagalToast); },
    token: function () { Form.buka({ judul: 'Token Fonnte', sub: 'Token disimpan aman di server dan tidak pernah ditampilkan utuh.', fields: [{ k: 'nilai', l: 'Token baru', t: 'password', wajib: true }], pesan: 'Token disimpan', simpan: function (d) { return simpan('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: d.nilai }); } }); },
    hapusToken: function () { Konfirm.tanya('Hapus token Fonnte?', 'Notifikasi WhatsApp akan dinonaktifkan.', 'Hapus', 'danger').then(function (y) { if (y) simpan('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: '__HAPUS__' }).then(function () { toast('Token dihapus'); }, gagalToast); }); },
    device: function (id, el) { el.disabled = true; T('wa.device', {}).then(function (d) { bukaInfo('Perangkat Fonnte', barisInfo('Nomor', esc(d.device || '-')) + barisInfo('Status', badge(d.status === 'connect' ? 'Aktif' : (d.status || 'Tidak diketahui'))) + barisInfo('Paket', esc(d.paket || '-')) + barisInfo('Kuota', esc(d.kuota === '' ? '-' : d.kuota)) + barisInfo('Berlaku sampai', esc(d.kedaluwarsa || '-'))); }, gagalToast).then(function () { el.disabled = false; }); },
    tes: function () { Form.buka({ judul: 'Kirim Tes WhatsApp', fields: [{ k: 'nomor', l: 'Nomor tujuan', t: 'tel', wajib: true, ph: '081234567890' }], tombol: 'Kirim tes', pesan: 'Pesan tes terkirim', simpan: function (d) { return T('wa.test', { nomor: d.nomor }); } }); },
    tesEmail: function () { Form.buka({ judul: 'Kirim Tes Email', fields: [{ k: 'email', l: 'Alamat email', t: 'email', wajib: true }], tombol: 'Kirim tes', pesan: 'Email tes terkirim', simpan: function (d) { return T('email.test', { email: d.email }); } }); },
    ubahPesan: function (kode) {
      var x = c.matriks.filter(function (m) { return m.kode === kode; })[0];
      Form.buka({ judul: 'Template: ' + x.label, sub: 'Variabel mengikuti kejadian, mis. {nama} {institusi} {link}.', fields: [{ k: 'subjek', l: 'Subjek email', span: 2 }, { k: 'pesan', l: 'Isi pesan', t: 'textarea', baris: 6, span: 2 }], nilai: x, lebar: 'max-w-xl', pesan: 'Template disimpan',
        simpan: function (d) { var m = tulisSimpan().matriks; m[kode].subjek = d.subjek; m[kode].pesan = d.pesan; return simpan('notif.configSave', { matriks: m }); } });
    },
    blast: formBlast,
    proses: function (id, el) { el.disabled = true; T('wa.blastProcess', { blastId: id }).then(function (r) { toast('Batch diproses: ' + r.blast.terkirim + ' terkirim, sisa ' + r.blast.sisa); Router.muatUlang(); }, function (er) { el.disabled = false; gagalToast(er); }); },
    henti: function (id) { Konfirm.tanya('Hentikan blast?', 'Pesan yang belum terkirim akan dibatalkan.', 'Hentikan', 'danger').then(function (y) { if (y) simpan('wa.blastStop', { blastId: id }).then(function (r) { toast(r.dibatalkan + ' pesan dibatalkan'); }, gagalToast); }); },
    sekarang: function (id, el) { el.disabled = true; T('notif.processNow', {}).then(function () { toast('Antrean diproses'); Router.muatUlang(); }, function (er) { el.disabled = false; gagalToast(er); }); },
    ulangi: function () { simpan('notif.retry', {}).then(function () { toast('Pesan gagal dijadwalkan ulang'); }, gagalToast); }
  };
  var mx = c.matriks.map(function (x) {
    return '<tr><td><div class="font-medium">' + esc(x.label) + '</div><div class="text-caption text-on-surface-variant">' + esc(x.kode) + '</div></td>' +
      '<td class="text-center"><input type="checkbox" class="w-5 h-5 accent-[#022448]" data-mx="' + esc(x.kode) + '" data-kn="wa" aria-label="WhatsApp ' + esc(x.label) + '"' + (x.wa ? ' checked' : '') + '></td>' +
      '<td class="text-center"><input type="checkbox" class="w-5 h-5 accent-[#022448]" data-mx="' + esc(x.kode) + '" data-kn="email" aria-label="Email ' + esc(x.label) + '"' + (x.email ? ' checked' : '') + '></td>' +
      '<td class="text-right"><button class="btn btn-sm btn-ghost" data-a="ubahPesan" data-id="' + esc(x.kode) + '">Ubah template</button></td></tr>';
  }).join('');
  var daftarBlast = bl.length ? bl.map(function (b) {
    return '<div class="py-3 border-b border-border-default"><div class="flex flex-wrap items-center justify-between gap-2"><div><div class="font-medium">' + esc(b.judul) + '</div><div class="text-caption text-on-surface-variant">' + esc(b.sasaran) + ' · batch ' + esc(b.ukuran_batch) + ' · jeda ' + esc(b.jeda) + ' dtk · ' + tglJam(b.tanggal) + '</div></div>' + badge(b.status) + '</div>' +
      '<div class="mt-2 flex items-center gap-3">' + progres(b.persen) + '<span class="text-label-md whitespace-nowrap">' + b.terkirim + ' terkirim · ' + b.gagal + ' gagal · sisa ' + b.sisa + '</span></div>' +
      (b.status === 'Berjalan' ? '<div class="mt-2 flex gap-2"><button class="btn btn-sm btn-pri" data-a="proses" data-id="' + esc(b.id) + '">Kirim batch berikutnya</button><button class="btn btn-sm btn-danger" data-a="henti" data-id="' + esc(b.id) + '">Hentikan</button></div>' : '') + '</div>';
  }).join('') : kosong('inbox', 'Belum ada blast', 'Buat blast untuk mengirim pengumuman ke banyak nomor sekaligus.');
  var ring = q.ringkas;
  return '<div class="grid lg:grid-cols-2 gap-4 mb-4">' +
    kartu('<h2 class="text-title-md text-primary mb-3">WhatsApp (Fonnte)</h2><div class="space-y-3">' + saklar('sw-wa', c.waAktif, 'Notifikasi WhatsApp aktif', 'Dikirim lewat antrean server, tidak memperlambat aplikasi.') +
      '<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-container-low p-3"><div><div class="text-label-md text-on-surface-variant uppercase">Token</div><div class="font-mono text-body-md">' + (c.token.ada ? esc(c.token.samar) : 'Belum diisi') + '</div></div><div class="flex gap-2">' + btn(c.token.ada ? 'Ganti' : 'Isi token', 'token', { t: 'out', cls: 'btn-sm' }) + (c.token.ada ? btn('Hapus', 'hapusToken', { t: 'ghost', cls: 'btn-sm' }) : '') + '</div></div>' +
      '<div class="grid grid-cols-2 gap-3"><div><label class="lbl" for="cf-batch">Batch bawaan</label><select class="inp" id="cf-batch">' + opsiHtml([10, 20, 50], c.batchDefault) + '</select></div><div><label class="lbl" for="cf-jeda">Jeda (detik)</label><input class="inp" id="cf-jeda" value="' + esc(c.jeda) + '"></div></div>' +
      '<div class="flex flex-wrap gap-2">' + btn('Cek perangkat', 'device', { t: 'out', cls: 'btn-sm', ik: 'info' }) + btn('Kirim tes WA', 'tes', { t: 'out', cls: 'btn-sm', ik: 'mail' }) + '</div></div>') +
    kartu('<h2 class="text-title-md text-primary mb-3">Email</h2><div class="space-y-3">' + saklar('sw-em', c.emailAktif, 'Notifikasi email aktif', 'Sisa kuota email hari ini: <b>' + (c.kuotaEmail == null ? '-' : c.kuotaEmail) + '</b>') +
      '<div class="flex flex-wrap gap-2">' + btn('Kirim tes email', 'tesEmail', { t: 'out', cls: 'btn-sm', ik: 'mail' }) + '</div>' +
      '<div class="rounded-lg ' + (c.pemicuAktif ? 'bg-status-success-bg text-status-success-text' : 'bg-status-warning-bg text-status-warning-text') + ' p-3 text-body-md">' + (c.pemicuAktif ? 'Pengirim antrean aktif (setiap 1 menit).' : 'Pengirim antrean belum aktif. Jalankan fungsi <b>pasangTrigger</b> di editor Apps Script.') + '</div></div>') + '</div>' +
    kartu('<div class="flex items-center justify-between mb-2"><h2 class="text-title-md text-primary">Notifikasi Otomatis</h2>' + btn('Simpan Konfigurasi', 'simpanCfg', { t: 'pri', cls: 'btn-sm', ik: 'save' }) + '</div><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Kejadian</th><th class="text-center">WhatsApp</th><th class="text-center">Email</th><th></th></tr></thead><tbody>' + mx + '</tbody></table></div>', 'p-4 mb-4') +
    kartu('<div class="flex items-center justify-between mb-2"><h2 class="text-title-md text-primary">Blast WhatsApp</h2>' + btn('Buat Blast', 'blast', { t: 'gold', cls: 'btn-sm', ik: 'add' }) + '</div>' + daftarBlast, 'p-4 mb-4') +
    kartu('<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><h2 class="text-title-md text-primary">Antrean Pesan</h2><div class="flex gap-2">' + btn('Proses sekarang', 'sekarang', { t: 'out', cls: 'btn-sm' }) + btn('Ulangi yang gagal', 'ulangi', { t: 'ghost', cls: 'btn-sm' }) + '</div></div>' +
      '<div class="flex flex-wrap gap-2 mb-3">' + badge('Menunggu ' + ring.Antri, 'warning') + badge('Terkirim ' + ring.Terkirim, 'success') + badge('Gagal ' + ring.Gagal, 'danger') + badge('Batal ' + ring.Batal, 'neutral') + '</div>' +
      (q.rows.length ? '<div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Waktu</th><th>Kanal</th><th>Tujuan</th><th>Kejadian</th><th>Status</th></tr></thead><tbody>' + q.rows.slice(0, 15).map(function (r) { return '<tr><td class="whitespace-nowrap">' + tglJam(r.dibuat) + '</td><td>' + esc(r.kanal) + '</td><td>' + esc(r.nama || r.tujuan) + '</td><td>' + esc(r.event) + '</td><td>' + badge(r.status) + (r.respon && r.status === 'Gagal' ? '<div class="text-caption text-on-surface-variant">' + esc(r.respon) + '</div>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="text-body-md text-on-surface-variant">Antrean kosong.</p>'), 'p-4');
}

/* ---------------- tab: CRM kontak ---------------- */
function tabCrm(ctx, h) {
  var s = h[0], L = h[1], st = pngSt(), per = L.per, maks = Math.max(1, Math.ceil(L.total / per));
  ctx.aksi = {
    sync: function (id, el) { el.disabled = true; simpan('crm.sync', {}).then(function (r) { toast('Sinkron selesai: +' + r.ditambah + ' baru, ' + r.diperbarui + ' diperbarui'); }, function (er) { el.disabled = false; gagalToast(er); }); },
    optout: function (id, el) { var nilai = el.getAttribute('data-o'); simpan('crm.bulk', { ids: [id], aksi: nilai }).then(function () { toast(nilai === 'optout' ? 'Kontak ditandai tidak menerima blast' : 'Kontak dapat menerima blast kembali'); }, gagalToast); },
    cekwa: function (id, el) { el.disabled = true; T('wa.validate', { nomor: [el.getAttribute('data-hp')] }).then(function () { toast('Status WhatsApp diperbarui'); Router.muatUlang(); }, function (er) { el.disabled = false; gagalToast(er); }); },
    segmen: function (id) { st.segmen = id === '_semua' ? '' : id; st.hal = 1; Router.render(false); },
    hal: function (id) { st.hal = Math.min(maks, Math.max(1, +id)); Router.render(false); },
    impor: function () { document.getElementById('crm-csv').click(); },
    templat: function () { csvUnduh('template-kontak.csv', [['nama', 'email', 'wa', 'segmen', 'tag'], ['Contoh Nama', 'contoh@email.com', '081234567890', 'Alumni', 'undangan']]); }
  };
  ctx.nanti(function () {
    var fi = document.getElementById('crm-csv'), fc = document.getElementById('crm-cari');
    if (fi) fi.onchange = function () {
      var f = fi.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () { var t = csvParse(String(r.result)), hd = (t.shift() || []).map(function (x) { return String(x).trim().toLowerCase(); });
        var rows = t.map(function (x) { var o = {}; hd.forEach(function (k, i) { o[k] = x[i]; }); return o; });
        T('crm.import', { rows: rows }).then(function (x) { toast('Impor kontak selesai'); Router.muatUlang(); fi.value = ''; }, gagalToast); };
      r.readAsText(f);
    };
    if (fc) fc.onsubmit = function (e) { e.preventDefault(); st.cari = fc.elements.cari.value.trim(); st.hal = 1; Router.render(false); };
  });
  var seg = Object.keys(s.segmen).map(function (k) { return '<button type="button" class="bdg ' + (st.segmen === k ? 'bdg-info' : 'bdg-neutral') + '" data-a="segmen" data-id="' + esc(k) + '">' + esc(k) + ' ' + s.segmen[k] + '</button>'; }).join(' ');
  return '<div class="grid grid-cols-2 xl:grid-cols-6 gap-3 mb-4">' + kpi('Total Kontak', s.total, 'person_search', '', 'k1') + kpi('WA Terdaftar', s.waTerverifikasi, 'verified', '', 'k2') + kpi('Email Valid', s.emailValid, 'mail', '', 'k1') + kpi('Belum Dicek', s.belumDicek, 'help', '', 'k3') + kpi('Tidak Menerima', s.optOut, 'shield', '', 'k4') + kpi('Duplikat', s.duplikat, 'group', '', 'k3') + '</div>' +
    kartu('<div class="flex flex-wrap items-center gap-2"><form id="crm-cari" class="flex gap-2 flex-1 min-w-[220px]"><input class="inp inp-sm" name="cari" value="' + esc(st.cari || '') + '" placeholder="Cari nama, email, atau nomor…" aria-label="Cari kontak"><button class="btn btn-out btn-sm" type="submit">Cari</button></form>' +
      btn('Sinkron sekarang', 'sync', { t: 'out', cls: 'btn-sm', ik: 'history' }) + btn('Impor CSV', 'impor', { t: 'out', cls: 'btn-sm', ik: 'upload_file' }) + btn('Templat', 'templat', { t: 'ghost', cls: 'btn-sm', ik: 'download' }) + '<input type="file" id="crm-csv" accept=".csv,text/csv" class="hidden"></div>' +
      '<div class="flex flex-wrap gap-2 mt-3"><button type="button" class="bdg ' + (!st.segmen ? 'bdg-info' : 'bdg-neutral') + '" data-a="segmen" data-id="_semua">Semua</button>' + seg + '</div>' +
      '<p class="text-caption text-on-surface-variant mt-2">Sinkron terakhir: ' + (L.sinkronTerakhir ? tglJam(new Date(L.sinkronTerakhir).toISOString()) : 'belum pernah') + '</p>', 'p-3 mb-3') +
    '<div class="card overflow-hidden"><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Kontak</th><th>Segmen</th><th>WhatsApp</th><th>Email</th><th>Pesan</th><th></th></tr></thead><tbody>' +
    (L.rows.length ? L.rows.map(function (k) {
      var wa = k.wa ? '<span class="font-mono">' + esc(k.wa) + '</span> ' + (k.status_wa === 'Terdaftar' ? badge('WA', 'success') : k.status_wa === 'Tidak Terdaftar' ? badge('Bukan WA', 'danger') : badge('Belum dicek', 'neutral')) : '<span class="text-on-surface-variant">-</span>';
      return '<tr><td>' + selNama({ nama: k.nama }, k.duplikat ? 'Kemungkinan duplikat' : '') + '</td><td>' + esc(k.segmen) + '</td><td>' + wa + '</td><td>' + (k.email ? esc(k.email) + (k.emailValid ? '' : ' ⚠') : '-') + '</td><td>' + k.jumlah_pesan + '</td><td class="text-right whitespace-nowrap">' +
        (k.wa && !k.status_wa ? '<button class="btn btn-sm btn-ghost" data-a="cekwa" data-id="' + esc(k.id) + '" data-hp="' + esc(k.wa) + '">Cek WA</button>' : '') +
        '<button class="btn btn-sm btn-ghost" data-a="optout" data-id="' + esc(k.id) + '" data-o="' + (k.opt_out ? 'optin' : 'optout') + '">' + (k.opt_out ? 'Aktifkan blast' : 'Tolak blast') + '</button></td></tr>';
    }).join('') : '<tr><td colspan="6">' + kosong('person_search', 'Kontak belum ada', 'Tekan "Sinkron sekarang" untuk mengambil kontak dari data siswa dan pengguna.') + '</td></tr>') + '</tbody></table></div>' +
    '<div class="p-3 flex items-center justify-between text-body-md text-on-surface-variant border-t border-border-default"><span>' + angka(L.total) + ' kontak · halaman ' + L.halaman + ' dari ' + maks + '</span><div class="flex gap-1"><button class="pg" data-a="hal" data-id="' + (L.halaman - 1) + '"' + (L.halaman <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ic('chevron_left', 'w-4 h-4') + '</button><button class="pg" data-a="hal" data-id="' + (L.halaman + 1) + '"' + (L.halaman >= maks ? ' disabled' : '') + ' aria-label="Berikutnya">' + ic('chevron_right', 'w-4 h-4') + '</button></div></div></div>';
}

/* ---------------- tab: dokumen & template ---------------- */
var KAT_DOK = [{ v: 'Buku_Induk', l: 'Buku Induk' }, { v: 'SK', l: 'SK' }, { v: 'Bukti_Prestasi', l: 'Bukti Prestasi' }, { v: 'Berkas_PIP', l: 'Berkas PIP' }, { v: 'Mutasi', l: 'Mutasi' }, { v: 'Surat', l: 'Surat' }, { v: 'Dokumentasi_OSIS', l: 'Dokumentasi OSIS' }];
function ukuranF(n) { n = +n || 0; return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function tabDokumen(ctx, h) {
  var tpl = h[0], riwayat = h[1], dok = h[2];
  ctx.aksi = {
    pindai: function () { Form.buka({ judul: 'Pindai Template Dokumen', sub: 'Template berupa Google Docs di folder <b>Surat_Dokumen</b> pada Drive aplikasi. Tandai isian dengan {{NAMA_ISIAN}}.', fields: [{ k: 'kode', l: 'Kode (1–8 huruf/angka)', wajib: true, maks: 8, ph: 'SK' }, { k: 'nama', l: 'Nama template', wajib: true }, { k: 'url', l: 'Tautan Google Docs', wajib: true, span: 2 }], tombol: 'Pindai', pesan: 'Template terdaftar', simpan: function (d) { return simpan('de.templatePindai', d); } }); },
    hapusTpl: function (id) { Konfirm.tanya('Hapus template?', 'Dokumen yang sudah terbit tidak terpengaruh.', 'Hapus', 'danger').then(function (y) { if (y) simpan('de.templateHapus', { id: id }).then(function () { toast('Template dihapus'); }, gagalToast); }); },
    buat: function (id) {
      var t = tpl.templates.filter(function (x) { return x.id === id; })[0], sk = t.skema || {}, f = [];
      if (sk.pakaiSiswa) f.push({ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true, span: 2 });
      (sk.bidang || []).forEach(function (b) { f.push({ k: b.kunci, l: b.label || b.kunci, t: b.tipe === 'area' ? 'textarea' : (b.tipe === 'tanggal' ? 'date' : 'text'), wajib: !!b.wajib, span: b.tipe === 'area' ? 2 : 1 }); });
      Form.buka({ judul: 'Buat Dokumen: ' + t.nama, sub: 'Nomor surat dan kode verifikasi dibuat otomatis oleh server.', fields: f.length ? f : [{ t: 'judul', l: 'Template ini tidak memiliki isian tambahan.' }], lebar: 'max-w-2xl', tombol: 'Buat PDF', pesan: 'Dokumen dibuat dan diunduh',
        simpan: function (d) { var sid = d.siswa_id; delete d.siswa_id; return T('de.buat', { template_id: id, siswa_id: sid || '', isian: d }).then(function (r) { unduh({ nama: r.nama, mime: r.mime, base64: r.base64 }); Router.muatUlang(); return r; }); } });
    },
    unduhDe: function (id, el) { el.disabled = true; R('de.unduh', { id: id }).then(function (r) { unduh(r); }, gagalToast).then(function () { el.disabled = false; }); },
    tarik: function (id) { Form.buka({ judul: 'Tarik Dokumen', sub: 'Dokumen yang ditarik akan dinyatakan tidak sah pada halaman verifikasi.', fields: [{ k: 'alasan', l: 'Alasan penarikan', t: 'textarea', wajib: true, span: 2 }], tombol: 'Tarik dokumen', pesan: 'Dokumen ditarik', simpan: function (d) { return simpan('de.tarik', { id: id, alasan: d.alasan }); } }); },
    unggah: function () {
      Form.buka({ judul: 'Unggah Dokumen', sub: 'PDF, JPG, PNG, DOCX, atau XLSX — maksimal 5 MB.', atas: '<div class="mb-3"><label class="lbl" for="dk_f">Berkas</label><input type="file" id="dk_f" class="inp" accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"></div>',
        fields: [{ k: 'kategori', l: 'Kategori', t: 'select', opsi: KAT_DOK, wajib: true, span: 2 }], tombol: 'Unggah', pesan: 'Dokumen diunggah',
        simpan: function (d) { var fl = document.getElementById('dk_f').files[0]; return bacaBerkas(fl).then(function (b) { return simpan('dok.upload', { kategori: d.kategori, nama: b.nama, mime: b.mime, base64: b.base }); }); } });
    },
    unduhDok: function (id, el) { el.disabled = true; R('dok.unduh', { id: id }).then(function (r) { unduh(r); }, gagalToast).then(function () { el.disabled = false; }); },
    hapusDok: function (id) { Konfirm.tanya('Hapus dokumen?', 'Berkas akan dipindahkan ke tempat sampah Drive.', 'Hapus', 'danger').then(function (y) { if (y) simpan('dok.hapus', { id: id }).then(function () { toast('Dokumen dihapus'); }, gagalToast); }); }
  };
  var tp = tpl.templates.length ? tpl.templates.map(function (t) { return '<div class="flex flex-wrap items-center justify-between gap-2 py-3 border-b border-border-default"><div><div class="font-medium">' + esc(t.nama) + ' <span class="text-caption text-on-surface-variant">(' + esc(t.kode) + ')</span></div><div class="text-caption text-on-surface-variant">' + ((t.skema && t.skema.bidang) || []).length + ' isian · diperbarui ' + tglJam(t.diperbarui) + '</div></div><div class="flex gap-2">' + btn('Buat dokumen', 'buat', { t: 'pri', cls: 'btn-sm', id: t.id, ik: 'add' }) + btn('', 'hapusTpl', { t: 'ghost', cls: 'btn-sm', id: t.id, ik: 'delete' }) + '</div></div>'; }).join('') : kosong('menu_book', 'Belum ada template', 'Daftarkan template Google Docs untuk surat keterangan, SK, atau sertifikat.');
  return kartu('<div class="flex items-center justify-between mb-1"><h2 class="text-title-md text-primary">Template Dokumen</h2>' + btn('Pindai Template', 'pindai', { t: 'gold', cls: 'btn-sm', ik: 'add' }) + '</div>' + (tpl.folderSurat ? '<p class="text-caption text-on-surface-variant mb-1">Folder template: <a class="underline" target="_blank" rel="noopener" href="' + esc(tpl.folderSurat) + '">buka di Drive</a></p>' : '') + tp, 'p-4 mb-4') +
    '<div class="card overflow-hidden mb-4"><div class="p-4 pb-0"><h2 class="text-title-md text-primary">Dokumen Terbit</h2></div><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Nomor</th><th>Template</th><th>Siswa</th><th>Kode verifikasi</th><th>Status</th><th></th></tr></thead><tbody>' +
    (riwayat.length ? riwayat.slice(0, 25).map(function (d) { return '<tr><td class="whitespace-nowrap">' + esc(d.nomor) + '</td><td>' + esc(d.template) + '</td><td>' + esc(d.nama_siswa || '-') + '</td><td class="font-mono">' + esc(d.kode) + '</td><td>' + badge(d.status === 'TERBIT' ? 'Aktif' : d.status === 'DITARIK' ? 'Batal' : d.status) + '</td><td class="text-right whitespace-nowrap">' + (d.status === 'TERBIT' ? '<button class="btn btn-sm btn-ghost" data-a="unduhDe" data-id="' + esc(d.id) + '">Unduh</button><button class="btn btn-sm btn-ghost" data-a="tarik" data-id="' + esc(d.id) + '">Tarik</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="6">' + kosong('inbox', 'Belum ada dokumen terbit') + '</td></tr>') + '</tbody></table></div></div>' +
    '<div class="card overflow-hidden"><div class="p-4 pb-2 flex items-center justify-between"><h2 class="text-title-md text-primary">Arsip Berkas</h2>' + btn('Unggah', 'unggah', { t: 'out', cls: 'btn-sm', ik: 'upload_file' }) + '</div><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Nama berkas</th><th>Kategori</th><th>Ukuran</th><th>Diunggah</th><th></th></tr></thead><tbody>' +
    (dok.length ? dok.slice(0, 30).map(function (d) { return '<tr><td>' + esc(d.nama) + '</td><td>' + esc(String(d.kategori).replace(/_/g, ' ')) + '</td><td>' + ukuranF(d.ukuran) + '</td><td class="whitespace-nowrap">' + tglJam(d.waktu) + '<div class="text-caption text-on-surface-variant">' + esc(d.oleh) + '</div></td><td class="text-right whitespace-nowrap"><button class="btn btn-sm btn-ghost" data-a="unduhDok" data-id="' + esc(d.id) + '">Unduh</button><button class="btn btn-sm btn-ghost" data-a="hapusDok" data-id="' + esc(d.id) + '">Hapus</button></td></tr>'; }).join('') : '<tr><td colspan="5">' + kosong('inbox', 'Belum ada berkas diarsipkan') + '</td></tr>') + '</tbody></table></div></div>';
}

/* ---------------- tab: impor data lama ---------------- */
var SHEET_MIG = [['siswa', 'Data Siswa'], ['ekskul', 'Ekstrakurikuler'], ['prestasi', 'Prestasi'], ['disiplin', 'Disiplin Positif'], ['pip', 'Bantuan PIP']];
function tabImpor(ctx) {
  function ambil() { var src = document.getElementById('mig-src').value.trim(), sh = []; SHEET_MIG.forEach(function (x) { if (document.getElementById('mig-' + x[0]).checked) sh.push(x[0]); }); return { source: src, sheets: sh }; }
  function tampil(r) {
    var rows = Object.keys(r.laporan).map(function (k) { var x = r.laporan[k]; return '<tr><td>' + esc(k) + '</td><td>' + x.sumber + '</td><td>' + x.ditambah + '</td><td>' + x.diperbarui + '</td><td>' + x.dilewati + '</td></tr>'; }).join('');
    document.getElementById('mig-hasil').innerHTML = '<div class="mt-4"><div class="mb-2">' + badge(r.dryRun ? 'Pratinjau (belum disimpan)' : 'Impor selesai', r.dryRun ? 'warning' : 'success') + ' <span class="text-body-md text-on-surface-variant">Sumber: ' + esc(r.sumber.nama) + '</span></div><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Data</th><th>Di sumber</th><th>Ditambah</th><th>Diperbarui</th><th>Dilewati</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (r.peringatan.length ? '<ul class="mt-3 space-y-1 text-body-md text-status-warning-text">' + r.peringatan.map(function (w) { return '<li>• ' + esc(w) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
  }
  function jalan(dry, el) {
    var p = ambil(); if (!p.source) { toast('Tempel tautan atau ID spreadsheet lama dulu.', 'warn'); return; } if (!p.sheets.length) { toast('Pilih minimal satu jenis data.', 'warn'); return; }
    el.disabled = true; T('migrasi.' + (dry ? 'pindai' : 'jalankan'), Object.assign(p, { dryRun: dry })).then(function (r) { tampil(r); toast(dry ? 'Pindai selesai — tinjau hasilnya' : 'Impor selesai'); }, gagalToast).then(function () { el.disabled = false; });
  }
  ctx.aksi = { pindai: function (id, el) { jalan(true, el); }, jalankan: function (id, el) { Konfirm.tanya('Jalankan impor?', 'Data baru akan ditambahkan. Impor aman diulang: data yang sama tidak diduplikasi.', 'Jalankan impor').then(function (y) { if (y) jalan(false, el); }); } };
  return kartu('<h2 class="text-title-md text-primary mb-1">Impor Data dari Spreadsheet Lama</h2><p class="text-body-md text-on-surface-variant mb-4">Spreadsheet lama hanya dibaca, tidak diubah. Gunakan akun Google yang sama dengan pemilik aplikasi. Selalu mulai dengan <b>Pindai</b> untuk melihat pratinjau.</p>' +
    '<label class="lbl" for="mig-src">Tautan atau ID spreadsheet lama</label><input class="inp mb-3" id="mig-src" placeholder="https://docs.google.com/spreadsheets/d/…" autocomplete="off">' +
    '<div class="flex flex-wrap gap-x-5 gap-y-2 mb-4">' + SHEET_MIG.map(function (x) { return '<label class="flex items-center gap-2 text-body-md"><input type="checkbox" id="mig-' + x[0] + '" checked class="w-4 h-4 accent-[#022448]"> ' + x[1] + '</label>'; }).join('') + '</div>' +
    '<div class="flex gap-2">' + btn('Pindai (pratinjau)', 'pindai', { t: 'out', ik: 'search' }) + btn('Jalankan impor', 'jalankan', { t: 'pri', ik: 'upload_file' }) + '</div><div id="mig-hasil"></div>');
}

/* ---------------- tab: keamanan ---------------- */
function tabKeamanan(ctx, h) {
  var tok = h[0].rahasia.FONNTE_TOKEN, darurat = !!ctx.me.darurat;
  ctx.aksi = { rotasi: function () { Form.buka({ judul: 'Ganti Kata Sandi Darurat', sub: 'Setelah diganti, semua sesi darurat dicabut dan Anda perlu masuk ulang.', fields: [{ k: 'baru', l: 'Kata sandi baru', t: 'password', wajib: true, hint: 'Minimal 12 karakter, memuat huruf dan angka.' }], tombol: 'Ganti sandi', pesan: 'Kata sandi darurat diganti', simpan: function (d) { return T('auth.rotasiDarurat', { baru: d.baru }); } }); } };
  return '<div class="grid lg:grid-cols-2 gap-4">' + kartu('<h2 class="text-title-md text-primary mb-2">Akses Darurat</h2><p class="text-body-md text-on-surface-variant mb-3">Akun cadangan Admin bila login biasa bermasalah. Kata sandi awal tampil sekali di log setup — ganti segera setelah masuk pertama.</p>' +
      (darurat ? btn('Ganti kata sandi darurat', 'rotasi', { t: 'pri', ik: 'lock' }) : '<div class="info-box">Untuk mengganti kata sandi darurat, masuk dulu lewat halaman akses darurat. Bila lupa, jalankan fungsi <b>resetAksesDarurat</b> di editor Apps Script.</div>')) +
    kartu('<h2 class="text-title-md text-primary mb-2">Status Rahasia</h2>' + barisInfo('Token Fonnte (WhatsApp)', tok.ada ? badge('Tersimpan', 'success') + ' <span class="font-mono">' + esc(tok.samar) + '</span>' : badge('Belum diisi', 'warning')) + barisInfo('Versi aplikasi', 'v' + esc(h[0].versi)) +
      '<p class="text-caption text-on-surface-variant mt-3">Seluruh rahasia disimpan di Script Properties dan tidak pernah dikirim ke browser. Batasi akses edit proyek Apps Script hanya untuk orang tepercaya.</p>') + '</div>';
}

/* ---------------- halaman ---------------- */
Router.daftar('pengaturan', {
  judul: 'Pengaturan', skel: 'umum', roles: ['ADMIN'],
  muat: function () {
    var t = pngSt().tab;
    return { pengguna: [['pengguna.list', {}]], log: [['log.list', {}]], sekolah: [['pengaturan.get', {}]], wa: [['notif.config', {}], ['wa.blastList', {}], ['notif.queue', {}]], crm: [['crm.stats', {}], ['crm.list', crmParam()]],
      dokumen: [['de.templateList', {}], ['de.list', {}], ['dok.list', {}]], impor: [], keamanan: [['pengaturan.get', {}]] }[t] || [];
  },
  render: function (ctx) {
    var st = pngSt(), tab = st.tab;
    return semua(this.muat()).then(function (h) {
      var isi = { pengguna: tabPengguna, log: tabLog, sekolah: tabSekolah, wa: tabWa, crm: tabCrm, dokumen: tabDokumen, impor: tabImpor, keamanan: tabKeamanan }[tab](ctx, h);
      var a = ctx.aksi; a.tab = function (id) { st.tab = id; Router.render(false); };
      return judulHal('Pengaturan', 'Pengguna, sekolah, notifikasi, kontak, dokumen, dan keamanan') + tabs(TAB_PNG, tab, 'tab') + '<div class="mt-4">' + isi + '</div>';
    });
  }
});
