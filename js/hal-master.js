/* hal-master.js — Data Siswa & Mutasi, SPMB/MPLS, Ekstrakurikuler, Prestasi, Disiplin Positif, PIP, OSIS/MPK */
'use strict';
function sesudahIni() { var d = Halaman[Router.rute.id]; return d && d.muat ? d.muat(Router.rute.q, Router.rute.sub) : []; }
/* tulis + ambil data halaman yang sama dalam 1 panggilan (_sesudah), lalu gambar ulang dari cache */
function simpan(aksi, payload) { return T(aksi, payload, { sesudah: sesudahIni() }).then(function (r) { Router.muatUlang(); return r; }); }
function ulang() { Router.render(true); }
function semua(daftar) { return Promise.all(daftar.map(function (x) { return Q(x[0], x[1]); })); }
function peran(r) { return r.indexOf(Sesi.me.role) >= 0; }
function selKlik(a, id, isi, ik) { return '<button type="button" class="ib" data-a="' + a + '" data-id="' + esc(id) + '" aria-label="' + isi + '">' + ic(ik, 'w-[18px] h-[18px]') + '</button>'; }
function selNama(r, sub) { return '<div class="flex items-center gap-3"><div class="ava ava-sm">' + esc(inisial(r.nama)) + '</div><div class="min-w-0"><div class="font-medium text-on-surface truncate">' + esc(r.nama) + '</div>' + (sub ? '<div class="text-caption text-on-surface-variant">' + esc(sub) + '</div>' : '') + '</div></div>'; }
function formEnt(ent, o) {
  var row = o.row || null, nilai = Object.assign({}, o.awal || {}, row || {});
  if (row && row.siswa_id) nilai._siswa_id = row.nama + (row.kelas ? ' — ' + row.kelas : '');
  Form.buka({
    judul: (row ? 'Ubah ' : 'Tambah ') + o.nama, sub: o.sub, fields: o.fields, nilai: nilai, lebar: o.lebar, atas: o.atas, siap: o.siap,
    hapus: row && o.hapus !== false ? function () { return simpan(ent + '.hapus', { id: row.id }); } : null,
    simpan: function (d) { if (row) d.id = row.id; return simpan(ent + '.save', d); }, pesan: row ? 'Perubahan disimpan' : o.nama + ' ditambahkan'
  });
}
var KLS = function (h) { return (h || []).map(function (k) { return k; }); };

/* =============== DATA SISWA & MUTASI =============== */
function fieldSiswa(admin) {
  return [{ t: 'judul', l: 'Identitas' }, { k: 'nis', l: 'NIS', wajib: true, maks: 20 }, admin ? { k: 'nisn', l: 'NISN (10 angka)', maks: 10, hint: 'NISN dipakai siswa sebagai kata sandi awal.' } : null, { k: 'nama', l: 'Nama lengkap', wajib: true, span: 2 },
    { k: 'jk', l: 'Jenis kelamin', t: 'select', opsi: [{ v: 'L', l: 'Laki-laki' }, { v: 'P', l: 'Perempuan' }] }, { k: 'kelas', l: 'Kelas', wajib: true, ph: 'mis. X-1', maks: 12 },
    { k: 'status', l: 'Status', t: 'select', opsi: ['Aktif', 'Mutasi', 'Lulus'], tanpaKosong: true }, { k: 'angkatan', l: 'Angkatan', maks: 4, ph: '2025' },
    { k: 'tempat_lahir', l: 'Tempat lahir' }, { k: 'tgl_lahir', l: 'Tanggal lahir', t: 'date' }, { k: 'alamat', l: 'Alamat', t: 'textarea', span: 2, baris: 2 },
    { t: 'judul', l: 'Kontak' }, { k: 'nama_wali', l: 'Nama orang tua/wali' }, { k: 'hp_wali', l: 'HP orang tua/wali', t: 'tel', hint: 'Dipakai untuk notifikasi WhatsApp.' }, { k: 'hp', l: 'HP siswa', t: 'tel' }, { k: 'email', l: 'Email', t: 'email' }, { k: 'catatan', l: 'Catatan', t: 'textarea', span: 2, baris: 2 }].filter(Boolean);
}
function formSiswa(row) { formEnt('siswa', { nama: 'Siswa', row: row, fields: fieldSiswa(Sesi.me.role === 'ADMIN'), lebar: 'max-w-2xl', hapus: Sesi.me.role === 'ADMIN' }); }
function formMutasi(row) {
  formEnt('mutasi', { nama: 'Mutasi', row: row, sub: 'Mutasi keluar otomatis mengubah status siswa menjadi <b>Mutasi</b>.', awal: { tanggal: hariIni(), jenis: 'Keluar' },
    fields: [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true, span: 2 }, { k: 'jenis', l: 'Jenis', t: 'select', opsi: ['Masuk', 'Keluar'], wajib: true, tanpaKosong: true }, { k: 'tanggal', l: 'Tanggal', t: 'date', wajib: true }, { k: 'asal_tujuan', l: 'Asal / sekolah tujuan', span: 2 }, { k: 'alasan', l: 'Alasan', t: 'textarea', span: 2, baris: 2 }, { k: 'no_surat', l: 'No. surat mutasi', span: 2 }] });
}
function detailSiswa(id) {
  Q('siswa.detail', { id: id }).then(function (d) {
    var s = d.siswa, adm = Sesi.me.role === 'ADMIN';
    var li = function (arr, f, ik) { return arr.length ? '<ul class="space-y-1.5">' + arr.map(f).join('') + '</ul>' : '<p class="text-body-md text-on-surface-variant">Belum ada data.</p>'; };
    Modal.buka('<div class="mdl-h"><div class="flex items-center gap-3"><div class="ava">' + esc(inisial(s.nama)) + '</div><div><h2 class="text-headline-sm text-primary">' + esc(s.nama) + '</h2><p class="text-body-md text-on-surface-variant">Kelas ' + esc(s.kelas) + ' · NIS ' + esc(s.nis) + ' ' + badge(s.status) + '</p></div></div><button class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div>' +
      '<div class="mdl-b space-y-4"><div class="grid grid-cols-3 gap-2 text-center">' + [['Total Poin', d.poin.total], ['Apresiasi', d.poin.apresiasi], ['Pembinaan', d.poin.pembinaan]].map(function (x) { return '<div class="rounded-lg bg-surface-container-low p-2"><div class="text-headline-sm text-primary">' + x[1] + '</div><div class="text-caption text-on-surface-variant">' + x[0] + '</div></div>'; }).join('') + '</div>' +
      '<div class="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-body-md">' + [['Jenis kelamin', s.jk === 'L' ? 'Laki-laki' : s.jk === 'P' ? 'Perempuan' : '-'], ['TTL', (s.tempat_lahir || '-') + ', ' + tgl(s.tgl_lahir)], ['Orang tua/wali', s.nama_wali || '-'], ['HP wali', s.hp_wali || '-'], adm ? ['NISN', s.nisn || '-'] : null, ['Angkatan', s.angkatan || '-']].filter(Boolean).map(function (x) { return '<div><span class="text-on-surface-variant">' + x[0] + ':</span> ' + esc(x[1]) + '</div>'; }).join('') + '</div>' +
      '<div><h3 class="text-label-lg text-primary mb-1">Ekstrakurikuler</h3>' + li(d.ekskul, function (e) { return '<li class="text-body-md">' + esc(e.nama) + '</li>'; }) + '</div>' +
      '<div><h3 class="text-label-lg text-primary mb-1">Prestasi</h3>' + li(d.prestasi, function (p) { return '<li class="text-body-md flex justify-between gap-2"><span>' + esc(p.nama_lomba) + ' <span class="text-on-surface-variant">· ' + esc(p.peringkat || '') + '</span></span>' + badge(p.tingkat) + '</li>'; }) + '</div>' +
      (adm ? '<div><h3 class="text-label-lg text-primary mb-1">Riwayat Mutasi</h3>' + li(d.mutasi, function (m) { return '<li class="text-body-md">' + badge(m.jenis, m.jenis === 'Masuk' ? 'info' : 'warning') + ' ' + tgl(m.tanggal) + ' · ' + esc(m.asal_tujuan || '-') + '</li>'; }) + '</div><div><h3 class="text-label-lg text-primary mb-1">Bantuan PIP</h3>' + li(d.pip, function (p) { return '<li class="text-body-md">' + esc(p.jenis_bantuan) + ' · ' + rupiah(p.nominal) + ' ' + badge(p.status) + '</li>'; }) + '</div>' : '') + '</div>' +
      '<div class="mdl-f"><button class="btn btn-out" data-tutup>Tutup</button>' + (adm ? '<button class="btn btn-pri" id="d-edit">' + ic('edit', 'w-[18px] h-[18px]') + '<span>Ubah Data</span></button>' : '') + '</div>', { lebar: 'max-w-2xl' });
    var e = document.getElementById('d-edit'); if (e) e.onclick = function () { Modal.tutup(); Q('siswa.list', {}).then(function (rows) { var r = rows.filter(function (x) { return x.id === id; })[0]; if (r) formSiswa(r); }); };
  }).catch(function (er) { toast(pesanGalat(er), 'error'); });
}
function imporSiswa() {
  var rowsP = null;
  Modal.buka('<div class="mdl-h"><div><h2 class="text-headline-sm text-primary">Impor Data Siswa (CSV)</h2><p class="text-body-md text-on-surface-variant">Kolom: nis, nisn, nama, jk, kelas, tempat_lahir, tgl_lahir, alamat, nama_wali, hp_wali, hp, email, angkatan. NIS yang sudah ada akan diperbarui.</p></div><button class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div>' +
    '<div class="mdl-b space-y-3"><button type="button" class="btn btn-out btn-sm" id="i-tpl">' + ic('download', 'w-[18px] h-[18px]') + '<span>Unduh template CSV</span></button><div><label class="lbl" for="i-file">Berkas CSV</label><input id="i-file" type="file" accept=".csv,text/csv" class="inp"></div><div><label class="lbl" for="i-txt">Atau tempel isi CSV (baris pertama = judul kolom)</label><textarea id="i-txt" class="inp font-mono text-xs" rows="5"></textarea></div><div id="i-hasil" class="hidden"></div></div>' +
    '<div class="mdl-f"><button class="btn btn-out" data-tutup>Batal</button><button class="btn btn-out" id="i-cek">Periksa dulu</button><button class="btn btn-pri" id="i-go" disabled>Impor</button></div>', { lebar: 'max-w-xl' });
  var $ = function (i) { return document.getElementById(i); };
  $('i-tpl').onclick = function () { csvUnduh('template-siswa.csv', [['nis', 'nisn', 'nama', 'jk', 'kelas', 'tgl_lahir', 'hp_wali'], ['12345', '0012345678', 'Contoh Nama', 'L', 'X-1', '2009-05-17', '081234567890']]); };
  $('i-file').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { $('i-txt').value = r.result; }; r.readAsText(f); };
  function olah() {
    var m = csvParse($('i-txt').value); if (m.length < 2) throw new Error('Isi CSV minimal 1 baris data.');
    var h = m[0].map(function (x) { return x.trim().toLowerCase().replace(/\s+/g, '_'); });
    return m.slice(1).map(function (r) { var o = {}; h.forEach(function (k, i) { if (k) o[k] = (r[i] || '').trim(); }); return o; });
  }
  function jalan(dry) {
    var hasil = $('i-hasil'); try { rowsP = olah(); } catch (e) { hasil.className = 'gal-box'; hasil.textContent = e.message; return; }
    var b = $(dry ? 'i-cek' : 'i-go'); b.disabled = true;
    T('siswa.impor', { rows: rowsP, dryRun: dry }, dry ? { baca: true } : {}).then(function (r) {
      hasil.className = 'info-box block'; hasil.innerHTML = '<b>' + (dry ? 'Hasil pemeriksaan' : 'Selesai') + ':</b> ' + r.tambah + ' ditambah · ' + r.ubah + ' diperbarui · ' + r.lewati + ' dilewati' + (r.galat && r.galat.length ? '<ul class="list-disc pl-5 mt-1 text-body-md">' + r.galat.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' : '');
      if (dry) { $('i-go').disabled = !(r.tambah || r.ubah); b.disabled = false; } else { toast('Impor selesai'); Router.muatUlang(); }
    }, function (er) { hasil.className = 'gal-box'; hasil.textContent = pesanGalat(er); b.disabled = false; });
  }
  $('i-cek').onclick = function () { jalan(true); }; $('i-go').onclick = function () { jalan(false); };
}
Router.daftar('siswa', {
  judul: 'Data Siswa & Mutasi', skel: 'tabel',
  muat: function () { var a = [['siswa.list', {}], ['siswa.kelas', {}]]; if (Sesi.me && Sesi.me.role === 'ADMIN') a.push(['mutasi.list', {}]); return a; },
  render: function (ctx) {
    var adm = ctx.me.role === 'ADMIN', tab = adm ? (ctx.st.tab || 'siswa') : 'siswa';
    return semua(this.muat()).then(function (h) {
      var rows = h[0], kelas = h[1], mut = h[2] || [];
      ctx.aksi = {
        tab: function (id) { ctx.st.tab = id; ulang(); }, tambah: function () { tab === 'siswa' ? formSiswa() : formMutasi(); }, impor: imporSiswa,
        buka: function (id) { detailSiswa(id); }, ubah: function (id) { var r = rows.filter(function (x) { return x.id === id; })[0]; if (r) formSiswa(r); },
        ubahMut: function (id) { var r = mut.filter(function (x) { return x.id === id; })[0]; if (r) formMutasi(r); }
      };
      if (ctx.q.tambah) ctx.nanti(function () { Router.rute.q = {}; history.replaceState(null, '', '#/siswa'); formSiswa(); });
      var aktif = rows.filter(function (r) { return r.status === 'Aktif'; }).length;
      var tb = tab === 'siswa' ? Tabel.buat('t-siswa', {
        rows: rows, cari: ['nama', 'nis', 'kelas'], ph: 'Cari nama, NIS, atau kelas…', per: 10, klik: 'buka', kosong: 'Belum ada data siswa',
        filter: [{ k: 'kelas', l: 'Semua kelas', opsi: KLS(kelas) }, { k: 'status', l: 'Semua status', opsi: ['Aktif', 'Mutasi', 'Lulus'] }],
        kolom: [{ l: 'NIS', f: function (r) { return '<span class="font-mono text-body-md">' + esc(r.nis) + '</span>' + (adm && r.nisn ? '<div class="text-caption text-on-surface-variant">NISN ' + esc(r.nisn) + '</div>' : ''); } }, { l: 'Nama', f: function (r) { return selNama(r, r.jk === 'L' ? 'Laki-laki' : r.jk === 'P' ? 'Perempuan' : ''); } }, { l: 'Kelas', k: 'kelas' }, { l: 'Status', f: function (r) { return badge(r.status); } },
          { l: '', cls: 'text-right', f: function (r) { return adm ? selKlik('ubah', r.id, 'Ubah', 'edit') : ''; } }]
      }) : Tabel.buat('t-mutasi', {
        rows: mut, cari: ['nama', 'asal_tujuan', 'no_surat'], ph: 'Cari nama atau no. surat…', per: 10, klik: 'ubahMut', kosong: 'Belum ada catatan mutasi', filter: [{ k: 'jenis', l: 'Semua jenis', opsi: ['Masuk', 'Keluar'] }],
        kolom: [{ l: 'Tanggal', f: function (r) { return tgl(r.tanggal); } }, { l: 'Nama', f: function (r) { return selNama(r); } }, { l: 'Jenis', f: function (r) { return badge(r.jenis, r.jenis === 'Masuk' ? 'info' : 'warning'); } }, { l: 'Asal / Tujuan', k: 'asal_tujuan' }, { l: 'No. Surat', k: 'no_surat' }]
      });
      return judulHal('Data Siswa & Mutasi', angka(rows.length) + ' siswa terdaftar · ' + angka(aktif) + ' aktif', adm ? btn('Impor CSV', 'impor', { t: 'out', ik: 'upload_file' }) + btn(tab === 'siswa' ? 'Tambah Siswa' : 'Catat Mutasi', 'tambah', { t: 'gold', ik: 'add' }) : '') +
        (adm ? tabs([{ id: 'siswa', l: 'Data Siswa', ik: 'group' }, { id: 'mutasi', l: 'Mutasi', ik: 'swap_horiz' }], tab, 'tab') : '') + tb;
    });
  }
});

/* =============== SPMB / MPLS =============== */
Router.daftar('spmb', {
  judul: 'SPMB/MPLS', skel: 'tabel', roles: ['ADMIN'],
  muat: function () { return [['calon.list', {}], ['mpls.list', {}]]; },
  render: function (ctx) {
    var tab = ctx.st.tab || 'calon';
    return semua(this.muat()).then(function (h) {
      var calon = h[0], mpls = h[1];
      var fCalon = [{ t: 'judul', l: 'Data pendaftar' }, { k: 'nama', l: 'Nama calon siswa', wajib: true, span: 2 }, { k: 'asal_sekolah', l: 'Asal sekolah' }, { k: 'jalur', l: 'Jalur', t: 'select', opsi: ['Domisili', 'Afirmasi', 'Mutasi', 'Prestasi'], wajib: true }, { k: 'hp', l: 'No. HP', t: 'tel' }, { k: 'nilai', l: 'Nilai', t: 'number', min: 0, max: 100 },
        { t: 'judul', l: 'Seleksi' }, { k: 'tahap', l: 'Tahap', t: 'select', opsi: ['Pendaftaran', 'Verifikasi', 'Seleksi', 'Pengumuman', 'Daftar Ulang'] }, { k: 'status_seleksi', l: 'Status seleksi', t: 'select', opsi: ['Proses', 'Diterima', 'Cadangan', 'Tidak Diterima'], tanpaKosong: true }, { k: 'catatan', l: 'Catatan', t: 'textarea', span: 2, baris: 2 }];
      var fMpls = [{ k: 'tanggal', l: 'Tanggal', t: 'date', wajib: true }, { k: 'jam', l: 'Jam', ph: '07:00 - 09:00' }, { k: 'kegiatan', l: 'Kegiatan', wajib: true, span: 2 }, { k: 'tempat', l: 'Tempat' }, { k: 'penanggung_jawab', l: 'Penanggung jawab' }];
      ctx.aksi = {
        tab: function (id) { ctx.st.tab = id; ulang(); },
        tambah: function () { tab === 'calon' ? formEnt('calon', { nama: 'Calon Siswa', fields: fCalon, lebar: 'max-w-2xl', awal: { status_seleksi: 'Proses', tahap: 'Pendaftaran' } }) : formEnt('mpls', { nama: 'Jadwal MPLS', fields: fMpls, awal: { tanggal: hariIni() } }); },
        ubahC: function (id) { formEnt('calon', { nama: 'Calon Siswa', fields: fCalon, lebar: 'max-w-2xl', row: calon.filter(function (x) { return x.id === id; })[0] }); },
        ubahM: function (id) { formEnt('mpls', { nama: 'Jadwal MPLS', fields: fMpls, row: mpls.filter(function (x) { return x.id === id; })[0] }); }
      };
      var n = function (s) { return calon.filter(function (c) { return c.status_seleksi === s; }).length; };
      var tb = tab === 'calon' ? Tabel.buat('t-calon', { rows: calon, cari: ['nama', 'no_daftar', 'asal_sekolah'], ph: 'Cari nama atau no. pendaftaran…', klik: 'ubahC', kosong: 'Belum ada calon siswa', filter: [{ k: 'jalur', l: 'Semua jalur', opsi: ['Domisili', 'Afirmasi', 'Mutasi', 'Prestasi'] }, { k: 'status_seleksi', l: 'Semua status', opsi: ['Proses', 'Diterima', 'Cadangan', 'Tidak Diterima'] }],
        kolom: [{ l: 'No. Daftar', f: function (r) { return '<span class="font-mono text-body-md">' + esc(r.no_daftar) + '</span>'; } }, { l: 'Nama', f: function (r) { return selNama(r, r.asal_sekolah); } }, { l: 'Jalur', k: 'jalur' }, { l: 'Tahap', k: 'tahap' }, { l: 'Nilai', k: 'nilai' }, { l: 'Status', f: function (r) { return badge(r.status_seleksi); } }] })
        : Tabel.buat('t-mpls', { rows: mpls, cari: ['kegiatan', 'tempat', 'penanggung_jawab'], klik: 'ubahM', kosong: 'Belum ada jadwal MPLS', kolom: [{ l: 'Tanggal', f: function (r) { return tgl(r.tanggal); } }, { l: 'Jam', k: 'jam' }, { l: 'Kegiatan', k: 'kegiatan' }, { l: 'Tempat', k: 'tempat' }, { l: 'Penanggung jawab', k: 'penanggung_jawab' }] });
      return judulHal('SPMB/MPLS', 'Seleksi penerimaan murid baru dan jadwal masa pengenalan lingkungan sekolah', btn(tab === 'calon' ? 'Tambah Calon' : 'Tambah Jadwal', 'tambah', { t: 'gold', ik: 'add' })) +
        '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-4">' + kpi('Total Calon', calon.length, 'groups', '', 'k1') + kpi('Diterima', n('Diterima'), 'check_circle', '', 'k2') + kpi('Proses', n('Proses'), 'pending', '', 'k3') + kpi('Cadangan', n('Cadangan'), 'hourglass_empty', '', 'k4') + '</div>' +
        tabs([{ id: 'calon', l: 'Calon Siswa', ik: 'person_search' }, { id: 'mpls', l: 'Jadwal MPLS', ik: 'event' }], tab, 'tab') + tb;
    });
  }
});

/* =============== EKSTRAKURIKULER =============== */
var HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], KAT_EKS = ['Olahraga', 'Seni & Budaya', 'Akademik & Sains', 'Keagamaan', 'Kepemimpinan', 'Teknologi', 'Lainnya'];
function aksesEks() { var r = Sesi.me.role; return { anggota: ['ADMIN', 'PEMBINA', 'WALI'].indexOf(r) >= 0, jurnal: ['ADMIN', 'KEPSEK', 'PEMBINA'].indexOf(r) >= 0, tulis: ['ADMIN', 'PEMBINA'].indexOf(r) >= 0, absen: ['ADMIN', 'PEMBINA'].indexOf(r) >= 0 }; }
Router.daftar('ekskul', {
  judul: 'Ekstrakurikuler', skel: 'tabel',
  muat: function (q, sub) {
    var a = [['ekskul.list', {}]]; if (sub && Sesi.me) { var k = aksesEks(); if (k.anggota) a.push(['anggota.list', { ekskul_id: sub }]); if (k.jurnal) a.push(['jurnal.list', { ekskul_id: sub }]); }
    if (Sesi.me && Sesi.me.role === 'ADMIN') a.push(['pembina.list', {}]); return a;
  },
  render: function (ctx) { return ctx.sub ? Halaman._ekskulDetail(ctx) : Halaman._ekskulDaftar(ctx); }
});
Halaman._ekskulDaftar = function (ctx) {
  return semua(this.muat ? [] : Halaman.ekskul.muat({}, '')).then(function (h) {
    var rows = h[0], pb = h[1] || [], adm = ctx.me.role === 'ADMIN';
    var fEks = [{ k: 'nama', l: 'Nama ekskul', wajib: true, span: 2 }, { k: 'kategori', l: 'Kategori', t: 'select', opsi: KAT_EKS, wajib: true }, { k: 'pembina_id', l: 'Pembina', t: 'select', opsi: pb.map(function (x) { return { v: x.id, l: x.nama }; }), hint: 'Pembina dibuat di Pengaturan → Pengguna (peran Pembina).' }, { k: 'hari', l: 'Hari', t: 'select', opsi: HARI }, { k: 'jam', l: 'Jam', ph: '15:30 - 17:00' }, { k: 'tempat', l: 'Tempat' }, { k: 'status', l: 'Status', t: 'select', opsi: ['Aktif', 'Nonaktif'], tanpaKosong: true }];
    ctx.aksi = { tambah: function () { formEnt('ekskul', { nama: 'Ekskul', fields: fEks, awal: { status: 'Aktif' } }); }, buka: function (id) { Router.ke('ekskul', id); }, ubah: function (id) { formEnt('ekskul', { nama: 'Ekskul', fields: fEks, row: rows.filter(function (x) { return x.id === id; })[0] }); } };
    var total = rows.reduce(function (t, r) { return t + (+r.jumlah_anggota || 0); }, 0);
    return judulHal('Ekstrakurikuler', rows.length + ' ekskul · ' + angka(total) + ' keanggotaan', adm ? btn('Tambah Ekskul', 'tambah', { t: 'gold', ik: 'add' }) : '') +
      Tabel.buat('t-ekskul', {
        rows: rows, cari: ['nama', 'pembina', 'kategori'], ph: 'Cari ekskul atau pembina…', klik: 'buka', kosong: 'Belum ada ekstrakurikuler', filter: [{ k: 'kategori', l: 'Semua kategori', opsi: KAT_EKS }, { k: 'status', l: 'Semua status', opsi: ['Aktif', 'Nonaktif'] }],
        kolom: [{ l: 'Ekskul', f: function (r) { return '<div class="font-medium">' + esc(r.nama) + '</div><div class="text-caption text-on-surface-variant">' + esc(r.kategori) + '</div>'; } }, { l: 'Pembina', f: function (r) { return esc(r.pembina || '-'); } }, { l: 'Jadwal', f: function (r) { return esc((r.hari || '-') + (r.jam ? ', ' + r.jam : '')) + '<div class="text-caption text-on-surface-variant">' + esc(r.tempat || '') + '</div>'; } }, { l: 'Anggota', f: function (r) { return '<b>' + (r.jumlah_anggota || 0) + '</b>'; } }, { l: 'Status', f: function (r) { return badge(r.status); } },
          { l: '', cls: 'text-right', f: function (r) { return adm ? selKlik('ubah', r.id, 'Ubah', 'edit') : ''; } }]
      });
  });
};
Halaman._ekskulDetail = function (ctx) {
  var k = aksesEks(), tab = ctx.st.tab || (k.absen ? 'absen' : k.anggota ? 'anggota' : 'jurnal');
  return semua(Halaman.ekskul.muat({}, ctx.sub)).then(function (h) {
    var e = h[0].filter(function (x) { return x.id === ctx.sub; })[0];
    if (!e) return kartu(kosong('search_off', 'Ekskul tidak ditemukan', 'Mungkin bukan ekskul yang Anda ampu.') + '<div class="text-center"><a class="btn btn-pri" href="#/ekskul">Kembali</a></div>');
    var i = 1, ang = k.anggota ? h[i++] : [], jur = k.jurnal ? h[i++] : [];
    var fJ = [{ k: 'tanggal', l: 'Tanggal', t: 'date', wajib: true }, { k: 'kegiatan', l: 'Kegiatan', wajib: true, span: 2 }, { k: 'catatan', l: 'Catatan / evaluasi', t: 'textarea', span: 2, baris: 3 }];
    ctx.aksi = {
      tab: function (id) { ctx.st.tab = id; ulang(); }, kembali: function () { Router.ke('ekskul'); },
      tambahA: function () { formEnt('anggota', { nama: 'Anggota', fields: [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true }], awal: { ekskul_id: e.id }, hapus: false, siap: function (f) { var i = document.createElement('input'); i.type = 'hidden'; i.name = 'ekskul_id'; i.value = e.id; f.appendChild(i); }, atas: '' }); },
      hapusA: function (id) { Konfirm.tanya('Keluarkan dari ekskul?', 'Anggota akan dihapus dari daftar ekskul ini.', 'Keluarkan').then(function (y) { if (y) simpan('anggota.hapus', { id: id }).then(function () { toast('Anggota dikeluarkan'); }, function (er) { toast(pesanGalat(er), 'error'); }); }); },
      tambahJ: function () { formEnt('jurnal', { nama: 'Jurnal', fields: fJ, awal: { tanggal: hariIni() }, siap: function (f) { var i = document.createElement('input'); i.type = 'hidden'; i.name = 'ekskul_id'; i.value = e.id; f.appendChild(i); } }); },
      ubahJ: function (id) { if (k.tulis) formEnt('jurnal', { nama: 'Jurnal', fields: fJ, row: jur.filter(function (x) { return x.id === id; })[0] }); }
    };
    /* form anggota/jurnal butuh ekskul_id: disisipkan lewat field tersembunyi → diambil Form.ambil? tidak; jadi dibungkus di bawah */
    ctx.aksi.tambahA = function () { Form.buka({ judul: 'Tambah Anggota', fields: [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true }], lebar: 'max-w-md', simpan: function (d) { return simpan('anggota.save', { ekskul_id: e.id, siswa_id: d.siswa_id }); }, pesan: 'Anggota ditambahkan' }); };
    ctx.aksi.tambahJ = function () { Form.buka({ judul: 'Tambah Jurnal Kegiatan', fields: fJ, nilai: { tanggal: hariIni() }, simpan: function (d) { d.ekskul_id = e.id; return simpan('jurnal.save', d); }, pesan: 'Jurnal disimpan' }); };
    ctx.aksi.ubahJ = function (id) { if (!k.tulis) return; var r = jur.filter(function (x) { return x.id === id; })[0]; Form.buka({ judul: 'Ubah Jurnal', fields: fJ, nilai: r, hapus: function () { return simpan('jurnal.hapus', { id: id }); }, simpan: function (d) { d.id = id; d.ekskul_id = e.id; return simpan('jurnal.save', d); }, pesan: 'Jurnal diperbarui' }); };
    var daftarTab = [k.absen ? { id: 'absen', l: 'Absensi', ik: 'fact_check' } : null, k.anggota ? { id: 'anggota', l: 'Anggota (' + ang.length + ')', ik: 'groups' } : null, k.jurnal ? { id: 'jurnal', l: 'Jurnal (' + jur.length + ')', ik: 'menu_book' } : null].filter(Boolean);
    var isi = '';
    if (tab === 'anggota' && k.anggota) {
      isi = Tabel.buat('t-ang', { rows: ang, cari: ['nama', 'kelas'], ph: 'Cari anggota…', per: 10, kosong: 'Belum ada anggota', bar: k.tulis ? btn('Tambah Anggota', 'tambahA', { t: 'pri', ik: 'person_add', cls: 'ml-auto' }) : '', kolom: [{ l: 'Nama', f: function (r) { return selNama(r); } }, { l: 'Kelas', k: 'kelas' }, { l: 'Tahun ajaran', k: 'tahun_ajaran' }, { l: '', cls: 'text-right', f: function (r) { return k.tulis ? selKlik('hapusA', r.id, 'Keluarkan', 'person_remove') : ''; } }] });
    } else if (tab === 'jurnal' && k.jurnal) {
      isi = Tabel.buat('t-jur', { rows: jur, cari: ['kegiatan', 'catatan'], ph: 'Cari kegiatan…', per: 10, klik: 'ubahJ', kosong: 'Belum ada jurnal kegiatan', bar: k.tulis ? btn('Tambah Jurnal', 'tambahJ', { t: 'pri', ik: 'add', cls: 'ml-auto' }) : '', kolom: [{ l: 'Tanggal', f: function (r) { return tgl(r.tanggal); } }, { l: 'Kegiatan', f: function (r) { return '<div class="font-medium">' + esc(r.kegiatan) + '</div><div class="text-caption text-on-surface-variant">' + esc(r.catatan || '') + '</div>'; } }, { l: 'Dicatat oleh', k: 'oleh' }] });
    } else if (tab === 'absen') {
      isi = '<div id="absen-box">' + kartu('<div class="py-6">' + skel('tabel') + '</div>') + '</div>'; ctx.nanti(function () { Halaman._absen(ctx, e); });
    }
    return '<button class="btn btn-ghost btn-sm mb-2" data-a="kembali">' + ic('arrow_back', 'w-[18px] h-[18px]') + '<span>Semua ekskul</span></button>' +
      judulHal(e.nama, esc(e.kategori) + ' · ' + esc(e.hari || '-') + (e.jam ? ', ' + esc(e.jam) : '') + ' · ' + esc(e.tempat || '-') + ' · Pembina: ' + esc(e.pembina || '-')) + (daftarTab.length ? tabs(daftarTab, tab, 'tab') : '') + isi;
  });
};
Halaman._absen = function (ctx, e) {
  var st = ctx.st; st.tglAbsen = st.tglAbsen || hariIni();
  var box = document.getElementById('absen-box'); if (!box) return;
  R('ekskul.absenBuka', { ekskul_id: e.id, tanggal: st.tglAbsen }).then(function (d) {
    if (ctx.basi() || !document.getElementById('absen-box')) return;
    var st2 = {}; d.anggota.forEach(function (a) { st2[a.siswa_id] = a.status || ''; });
    var STS = [['Hadir', 'H', 'hd'], ['Izin', 'I', 'iz'], ['Sakit', 'S', 'sk'], ['Alfa', 'A', 'al']];
    function gambar() {
      var rk = { Hadir: 0, Izin: 0, Sakit: 0, Alfa: 0, Belum: 0 }; d.anggota.forEach(function (a) { var s = st2[a.siswa_id]; rk[s || 'Belum']++; });
      box.innerHTML = kartu('<div class="flex flex-wrap items-end gap-3 mb-3"><div><label class="lbl" for="ab-tgl">Tanggal pertemuan</label><input id="ab-tgl" type="date" class="inp inp-sm" value="' + esc(d.tanggal) + '" max="' + hariIni() + '"></div><div class="flex gap-2 flex-wrap ml-auto"><button class="btn btn-out btn-sm" id="ab-semua">' + ic('done_all', 'w-[18px] h-[18px]') + '<span>Hadirkan semua</span></button><button class="btn btn-pri btn-sm" id="ab-simpan"' + (d.anggota.length ? '' : ' disabled') + '>' + ic('save', 'w-[18px] h-[18px]') + '<span>Simpan absensi</span></button></div></div>' +
        '<div class="flex flex-wrap gap-2 mb-3">' + badge('Hadir ' + rk.Hadir, 'success') + badge('Izin ' + rk.Izin, 'info') + badge('Sakit ' + rk.Sakit, 'warning') + badge('Alfa ' + rk.Alfa, 'danger') + badge('Belum ' + rk.Belum, 'neutral') + '</div>' +
        (d.anggota.length ? '<ul class="divide-y divide-border-default">' + d.anggota.map(function (a) { return '<li class="py-2 flex items-center gap-3 flex-wrap">' + selNama(a, a.kelas).replace('class="flex', 'class="flex-1 min-w-[10rem] flex') + '<div class="seg seg-abs" role="group">' + STS.map(function (s) { return '<button type="button" class="' + s[2] + (st2[a.siswa_id] === s[0] ? ' on' : '') + '" data-s="' + a.siswa_id + '" data-v="' + s[0] + '" aria-label="' + s[0] + '" title="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div></li>'; }).join('') + '</ul>' : kosong('group_off', 'Belum ada anggota', 'Tambahkan anggota di tab Anggota.')));
      document.getElementById('ab-tgl').onchange = function () { st.tglAbsen = this.value || hariIni(); Halaman._absen(ctx, e); };
      document.getElementById('ab-semua').onclick = function () { d.anggota.forEach(function (a) { st2[a.siswa_id] = 'Hadir'; }); gambar(); };
      box.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { st2[b.getAttribute('data-s')] = b.getAttribute('data-v'); gambar(); }; });
      document.getElementById('ab-simpan').onclick = function () {
        var items = d.anggota.filter(function (a) { return st2[a.siswa_id]; }).map(function (a) { return { siswa_id: a.siswa_id, status: st2[a.siswa_id] }; });
        if (!items.length) return toast('Tandai kehadiran dulu', 'warn');
        var b = this; b.disabled = true; T('ekskul.absenSimpan', { ekskul_id: e.id, tanggal: d.tanggal, items: items }).then(function (r) { toast('Absensi tersimpan (' + r.baru + ' baru, ' + r.ubah + ' diubah)'); b.disabled = false; }, function (er) { toast(pesanGalat(er), 'error'); b.disabled = false; });
      };
    }
    gambar();
  }, function (er) { box.innerHTML = kartu(kosong('error', 'Gagal memuat absensi', pesanGalat(er))); });
};

/* =============== PRESTASI =============== */
var TINGKAT = ['Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional'];
Router.daftar('prestasi', {
  judul: 'Prestasi', skel: 'tabel',
  muat: function () { var a = [['prestasi.list', {}]]; if (Sesi.me && ['ADMIN', 'PEMBINA', 'WALI'].indexOf(Sesi.me.role) >= 0) a.push(['ekskul.list', {}]); return a; },
  render: function (ctx) {
    var tulis = peran(['ADMIN', 'WALI', 'PEMBINA']);
    return semua(this.muat()).then(function (h) {
      var rows = h[0], eks = h[1] || [], tahun = Object.keys(rows.reduce(function (o, r) { o[r.tahun] = 1; return o; }, {})).sort().reverse();
      var f = [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true, span: 2 }, { k: 'nama_lomba', l: 'Nama lomba / kejuaraan', wajib: true, span: 2 }, { k: 'jenis', l: 'Jenis', t: 'select', opsi: ['Akademik', 'Non-Akademik'], tanpaKosong: true }, { k: 'tingkat', l: 'Tingkat', t: 'select', opsi: TINGKAT, wajib: true }, { k: 'peringkat', l: 'Peringkat / capaian', ph: 'Juara 1' }, { k: 'tanggal', l: 'Tanggal', t: 'date', wajib: true }, { k: 'penyelenggara', l: 'Penyelenggara' },
        eks.length ? { k: 'ekskul_id', l: ctx.me.role === 'PEMBINA' ? 'Ekskul (wajib untuk pembina)' : 'Ekskul terkait', t: 'select', opsi: eks.map(function (x) { return { v: x.id, l: x.nama }; }), wajib: ctx.me.role === 'PEMBINA' } : null].filter(Boolean);
      ctx.aksi = { tambah: function () { formEnt('prestasi', { nama: 'Prestasi', fields: f, lebar: 'max-w-2xl', awal: { tanggal: hariIni(), jenis: 'Non-Akademik' } }); }, ubah: function (id) { if (tulis) formEnt('prestasi', { nama: 'Prestasi', fields: f, lebar: 'max-w-2xl', row: rows.filter(function (x) { return x.id === id; })[0] }); } };
      var tp = {}; rows.forEach(function (r) { tp[r.tingkat] = (tp[r.tingkat] || 0) + 1; });
      return judulHal('Prestasi Siswa', angka(rows.length) + ' prestasi tercatat', tulis ? btn('Tambah Prestasi', 'tambah', { t: 'gold', ik: 'add' }) : '') +
        '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-4">' + kpi('Total', rows.length, 'emoji_events', '', 'k1') + kpi('Akademik', rows.filter(function (r) { return r.jenis === 'Akademik'; }).length, 'school', '', 'k2') + kpi('Non-Akademik', rows.filter(function (r) { return r.jenis !== 'Akademik'; }).length, 'sports_score', '', 'k3') + kpi('Nasional+', (tp.Nasional || 0) + (tp.Internasional || 0), 'public', '', 'k4') + '</div>' +
        Tabel.buat('t-prestasi', {
          rows: rows, cari: ['nama', 'nama_lomba', 'kelas', 'peringkat'], ph: 'Cari siswa atau lomba…', klik: tulis ? 'ubah' : '', kosong: 'Belum ada prestasi tercatat',
          filter: [{ k: 'tingkat', l: 'Semua tingkat', opsi: TINGKAT }, { k: 'jenis', l: 'Semua jenis', opsi: ['Akademik', 'Non-Akademik'] }, { k: 'tahun', l: 'Semua tahun', opsi: tahun }],
          kolom: [{ l: 'Tanggal', f: function (r) { return tgl(r.tanggal); } }, { l: 'Siswa', f: function (r) { return selNama(r, r.kelas); } }, { l: 'Lomba', f: function (r) { return '<div class="font-medium">' + esc(r.nama_lomba) + '</div><div class="text-caption text-on-surface-variant">' + esc(r.penyelenggara || '') + '</div>'; } }, { l: 'Tingkat', f: function (r) { return badge(r.tingkat); } }, { l: 'Capaian', k: 'peringkat' }]
        });
    });
  }
});

/* =============== DISIPLIN POSITIF =============== */
Router.daftar('disiplin', {
  judul: 'Disiplin Positif', skel: 'tabel', roles: ['ADMIN', 'WALI'],
  muat: function () { return [['disiplin.list', {}]]; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var rows = h[0], tampil = ctx.st.mode || 'catatan';
      var f = [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true, span: 2 }, { k: 'jenis', l: 'Jenis', t: 'select', opsi: ['Apresiasi', 'Pembinaan'], tanpaKosong: true, wajib: true }, { k: 'tanggal', l: 'Tanggal', t: 'date' },
        { k: 'kategori', l: 'Kategori', t: 'select', opsi: ['Kedisiplinan', 'Akademik', 'Sosial & Karakter', 'Kepemimpinan', 'Kebersihan', 'Keagamaan', 'Lainnya'] }, { k: 'poin', l: 'Poin', t: 'number', min: 0, max: 100, hint: 'Poin apresiasi menambah capaian karakter siswa.' },
        { k: 'pendekatan', l: 'Pendekatan pembinaan', t: 'select', opsi: ['Restitusi', 'Dialog / refleksi', 'Pendampingan', 'Kontrak belajar'], hint: 'Untuk catatan pembinaan: pilih pendekatan disiplin positif.' }, { k: 'uraian', l: 'Uraian', t: 'textarea', wajib: true, span: 2 }];
      ctx.aksi = {
        tambah: function () { formEnt('disiplin', { nama: 'Catatan', fields: f, awal: { tanggal: hariIni(), jenis: 'Apresiasi', poin: 5 }, lebar: 'max-w-2xl' }); },
        ubah: function (id) { formEnt('disiplin', { nama: 'Catatan', fields: f, row: rows.filter(function (x) { return x.id === id; })[0], lebar: 'max-w-2xl' }); },
        profil: function (id) { Halaman._profilDisiplin(id); }
      };
      var ap = rows.filter(function (r) { return r.jenis === 'Apresiasi'; }).length;
      return judulHal('Disiplin Positif', 'Apresiasi dan pembinaan karakter siswa dengan pendekatan restitusi', btn('Tambah Catatan', 'tambah', { t: 'gold', ik: 'add' })) +
        '<div class="grid grid-cols-3 gap-3 mb-4">' + kpi('Catatan', rows.length, 'history_edu', '', 'k1') + kpi('Apresiasi', ap, 'star', '', 'k2') + kpi('Pembinaan', rows.length - ap, 'support', '', 'k3') + '</div>' +
        Tabel.buat('t-dis', {
          rows: rows, cari: ['nama', 'kelas', 'uraian', 'kategori'], ph: 'Cari siswa atau uraian…', klik: 'ubah', kosong: 'Belum ada catatan disiplin positif', filter: [{ k: 'jenis', l: 'Semua jenis', opsi: ['Apresiasi', 'Pembinaan'] }],
          kolom: [{ l: 'Tanggal', f: function (r) { return tgl(r.tanggal); } }, { l: 'Siswa', f: function (r) { return '<button type="button" class="text-left" data-a="profil" data-id="' + esc(r.siswa_id) + '">' + selNama(r, r.kelas) + '</button>'; } }, { l: 'Jenis', f: function (r) { return badge(r.jenis, r.jenis === 'Apresiasi' ? 'success' : 'warning'); } }, { l: 'Uraian', f: function (r) { return '<div class="max-w-md">' + esc(r.uraian) + '</div><div class="text-caption text-on-surface-variant">' + esc(r.kategori || '') + (r.pendekatan ? ' · ' + esc(r.pendekatan) : '') + '</div>'; } }, { l: 'Poin', k: 'poin' }]
        });
    });
  }
});
Halaman._profilDisiplin = function (siswaId) {
  Q('disiplin.profil', { siswa_id: siswaId }).then(function (d) {
    var pr = Math.min(100, Math.round(d.total / d.target * 100));
    Modal.buka('<div class="mdl-h"><div class="flex items-center gap-3"><div class="ava">' + esc(inisial(d.siswa.nama)) + '</div><div><h2 class="text-headline-sm text-primary">' + esc(d.siswa.nama) + '</h2><p class="text-body-md text-on-surface-variant">Kelas ' + esc(d.siswa.kelas) + ' · Wali kelas: ' + esc(d.wali) + '</p></div></div><button class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div><div class="mdl-b space-y-4">' +
      '<div><div class="flex justify-between text-label-lg mb-1"><span>Capaian poin karakter</span><span>' + d.total + ' / ' + d.target + '</span></div>' + progres(pr) + '</div><div class="flex gap-2">' + badge(d.apresiasi + ' apresiasi', 'success') + badge(d.pembinaan + ' pembinaan', 'warning') + '</div>' +
      '<div><h3 class="text-label-lg text-primary mb-2">Linimasa</h3>' + (d.catatan.length ? '<ol class="tl">' + d.catatan.map(function (c) { return '<li class="' + (c.jenis === 'Apresiasi' ? 'ok' : 'wr') + '"><div class="text-label-md text-on-surface-variant">' + tgl(c.tanggal) + ' · ' + esc(c.kategori || '') + (c.poin ? ' · ' + esc(c.poin) + ' poin' : '') + '</div><div class="text-body-md">' + esc(c.uraian) + '</div>' + (c.pendekatan ? '<div class="text-caption text-on-surface-variant">Pendekatan: ' + esc(c.pendekatan) + '</div>' : '') + '</li>'; }).join('') + '</ol>' : '<p class="text-body-md text-on-surface-variant">Belum ada catatan.</p>') + '</div></div><div class="mdl-f"><button class="btn btn-pri" data-tutup>Tutup</button></div>', { lebar: 'max-w-lg' });
  }).catch(function (er) { toast(pesanGalat(er), 'error'); });
};

/* =============== BANTUAN PIP =============== */
Router.daftar('pip', {
  judul: 'Bantuan PIP', skel: 'tabel', roles: ['ADMIN'],
  muat: function () { return [['pip.list', {}]]; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var rows = h[0], thn = new Date().getFullYear();
      var f = [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true, span: 2 }, { k: 'jenis_bantuan', l: 'Jenis bantuan', t: 'select', opsi: ['PIP', 'KIP Kuliah', 'Beasiswa Prestasi', 'Beasiswa Daerah', 'Bantuan Lainnya'], wajib: true }, { k: 'nominal', l: 'Nominal (Rp)', t: 'number', min: 0 }, { k: 'tahun', l: 'Tahun', t: 'number', min: 2000 }, { k: 'status', l: 'Status verifikasi', t: 'select', opsi: ['Menunggu', 'Terverifikasi', 'Ditolak'], tanpaKosong: true }, { k: 'catatan', l: 'Catatan', t: 'textarea', span: 2, baris: 2 }];
      ctx.aksi = {
        tambah: function () { formEnt('pip', { nama: 'Penerima Bantuan', fields: f, awal: { tahun: thn, status: 'Menunggu' } }); }, ubah: function (id) { formEnt('pip', { nama: 'Penerima Bantuan', fields: f, row: rows.filter(function (x) { return x.id === id; })[0] }); },
        verif: function (id, el) { var st = el.getAttribute('data-st'); simpan('pip.verifikasi', { id: id, status: st }).then(function () { toast('Status diubah: ' + st); }, function (er) { toast(pesanGalat(er), 'error'); }); }
      };
      var n = function (s) { return rows.filter(function (r) { return r.status === s; }).length; }, nom = rows.filter(function (r) { return r.status === 'Terverifikasi'; }).reduce(function (t, r) { return t + (+r.nominal || 0); }, 0);
      return judulHal('Bantuan PIP & Beasiswa', 'Verifikasi data penerima bantuan agar tepat sasaran', btn('Tambah Penerima', 'tambah', { t: 'gold', ik: 'add' })) +
        '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-4">' + kpi('Total Pengajuan', rows.length, 'volunteer_activism', '', 'k1') + kpi('Terverifikasi', n('Terverifikasi'), 'verified', '', 'k2') + kpi('Menunggu', n('Menunggu'), 'pending_actions', '', 'k3') + kpi('Nominal Cair', rupiah(nom), 'payments', 'terverifikasi', 'k4') + '</div>' +
        Tabel.buat('t-pip', {
          rows: rows, cari: ['nama', 'kelas', 'jenis_bantuan'], ph: 'Cari nama siswa…', klik: 'ubah', kosong: 'Belum ada data penerima bantuan', filter: [{ k: 'status', l: 'Semua status', opsi: ['Menunggu', 'Terverifikasi', 'Ditolak'] }, { k: 'tahun', l: 'Semua tahun', opsi: Object.keys(rows.reduce(function (o, r) { o[r.tahun] = 1; return o; }, {})).sort().reverse() }],
          kolom: [{ l: 'Siswa', f: function (r) { return selNama(r, r.kelas); } }, { l: 'Bantuan', k: 'jenis_bantuan' }, { l: 'Nominal', f: function (r) { return rupiah(r.nominal); } }, { l: 'Tahun', k: 'tahun' }, { l: 'Status', f: function (r) { return badge(r.status); } },
            { l: '', cls: 'text-right whitespace-nowrap', f: function (r) { return r.status === 'Menunggu' ? '<button class="btn btn-sm btn-out" data-a="verif" data-id="' + esc(r.id) + '" data-st="Terverifikasi">Verifikasi</button>' : ''; } }]
        });
    });
  }
});

/* =============== OSIS / MPK =============== */
Router.daftar('osis', {
  judul: 'Program OSIS/MPK', skel: 'umum',
  muat: function () { return [['proker.list', {}]]; },
  render: function (ctx) {
    var tulis = peran(['ADMIN', 'OSIS']);
    return semua(this.muat()).then(function (h) {
      var rows = h[0], KOL = [['Direncanakan', 'warning'], ['Berjalan', 'info'], ['Selesai', 'success']];
      var f = [{ k: 'nama', l: 'Nama program', wajib: true, span: 2 }, { k: 'bidang', l: 'Bidang', t: 'select', opsi: ['Ketakwaan', 'Kepemimpinan', 'Seni & Budaya', 'Olahraga', 'Akademik', 'Kewirausahaan', 'Sosial & Lingkungan', 'Lainnya'], wajib: true }, { k: 'penanggung_jawab', l: 'Penanggung jawab' }, { k: 'mulai', l: 'Mulai', t: 'date' }, { k: 'selesai', l: 'Selesai', t: 'date' }, { k: 'progres', l: 'Progres (%)', t: 'number', min: 0, max: 100 }, { k: 'status', l: 'Status', t: 'select', opsi: ['Direncanakan', 'Berjalan', 'Selesai'], tanpaKosong: true }, { k: 'deskripsi', l: 'Deskripsi / catatan', t: 'textarea', span: 2, baris: 3 }];
      ctx.aksi = {
        tambah: function () { formEnt('proker', { nama: 'Program Kerja', fields: f, lebar: 'max-w-2xl', awal: { status: 'Direncanakan', progres: 0 } }); },
        ubah: function (id) { if (tulis) formEnt('proker', { nama: 'Program Kerja', fields: f, lebar: 'max-w-2xl', row: rows.filter(function (x) { return x.id === id; })[0] }); },
        maju: function (id, el) { var r = rows.filter(function (x) { return x.id === id; })[0], st = el.getAttribute('data-st'); simpan('proker.save', { id: id, nama: r.nama, bidang: r.bidang, status: st, progres: st === 'Selesai' ? 100 : r.progres }).then(function () { toast('Program dipindah ke ' + st); }, function (er) { toast(pesanGalat(er), 'error'); }); }
      };
      var rata = rows.length ? Math.round(rows.reduce(function (t, r) { return t + (+r.progres || 0); }, 0) / rows.length) : 0;
      return judulHal('Program Kerja OSIS/MPK', rows.length + ' program · rata-rata progres ' + rata + '%', tulis ? btn('Tambah Program', 'tambah', { t: 'gold', ik: 'add' }) : '') +
        '<div class="grid md:grid-cols-3 gap-4">' + KOL.map(function (k, ki) {
          var it = rows.filter(function (r) { return r.status === k[0]; });
          return '<section class="kan"><header class="flex items-center justify-between mb-3"><h2 class="text-title-md text-primary">' + k[0] + '</h2>' + badge(it.length, k[1]) + '</header><div class="space-y-3">' + (it.length ? it.map(function (r) {
            return '<article class="card p-3 ' + (tulis ? 'klik-k' : '') + '" ' + (tulis ? 'data-a="ubah" data-id="' + esc(r.id) + '"' : '') + '><div class="text-label-md text-on-surface-variant uppercase">' + esc(r.bidang) + '</div><div class="text-title-md leading-snug mb-1">' + esc(r.nama) + '</div><div class="text-caption text-on-surface-variant mb-2">' + esc(r.penanggung_jawab || '-') + (r.mulai ? ' · ' + tgl(r.mulai) : '') + '</div>' + progres(r.progres) + '<div class="flex justify-between items-center mt-1 text-caption"><span>' + (+r.progres || 0) + '%</span>' +
              (tulis && ki < 2 ? '<button class="btn btn-sm btn-ghost" data-a="maju" data-id="' + esc(r.id) + '" data-st="' + KOL[ki + 1][0] + '">' + KOL[ki + 1][0] + ' ' + ic('arrow_forward', 'w-4 h-4') + '</button>' : '') + '</div></article>';
          }).join('') : '<div class="text-body-md text-on-surface-variant text-center py-6">Belum ada program</div>') + '</div></section>';
        }).join('') + '</div>';
    });
  }
});
