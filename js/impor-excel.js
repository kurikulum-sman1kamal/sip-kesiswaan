/* impor-excel.js — template Excel (.xlsx) + impor massal Excel/CSV untuk Siswa, Prestasi, Disiplin, PIP, Anggota Ekskul, dan Kontak.
   Memakai XLSX (xlsx-mini.js). Hanya menambah fitur; aksi lama (siswa.impor, crm.import) tetap dipakai. */
var ImporExcel = (function () {
  'use strict';
  var MAKS = 1500, BARIS_TEMPLAT = 1000;
  var TINGKAT = ['Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional'];
  var KAT_DIS = ['Kedisiplinan', 'Akademik', 'Sosial & Karakter', 'Kepemimpinan', 'Kebersihan', 'Keagamaan', 'Lainnya'];
  var PENDEKATAN = ['Restitusi', 'Dialog / refleksi', 'Pendampingan', 'Kontrak belajar'];
  var BANTUAN = ['PIP', 'KIP Kuliah', 'Beasiswa Prestasi', 'Beasiswa Daerah', 'Bantuan Lainnya'];

  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }
  function adaPeran(r) { return !!(Sesi.me && r.indexOf(Sesi.me.role) >= 0); }

  /* ---------- definisi tiap jenis impor ---------- */
  function def(jenis, o) {
    o = o || {};
    var kirimEnt = function (ent, extra) {
      return function (rows, dry) { return T('impor.massal', Object.assign({ ent: ent, rows: rows, dryRun: dry }, extra || {}), dry ? { baca: true } : {}); };
    };
    var d = {
      siswa: {
        judul: 'Data Siswa', berkas: 'template-siswa', ikon: 'group',
        catatan: 'NIS yang sudah ada akan diperbarui; NIS baru ditambahkan. Sel yang dikosongkan tidak mengubah data lama.',
        kolom: [
          { k: 'nis', l: 'NIS', wajib: true, teks: true, lebar: 14, hint: 'Angka apa adanya (angka 0 di depan dipertahankan).', contoh: ['12345', '12346'] },
          { k: 'nisn', l: 'NISN', teks: true, lebar: 14, hint: '10 angka. Hanya Admin yang memakai kolom ini.', contoh: ['0012345678', ''] },
          { k: 'nama', l: 'Nama', wajib: true, lebar: 26, contoh: ['Contoh Nama Satu', 'Contoh Nama Dua'] },
          { k: 'jk', l: 'JK', lebar: 8, pilihan: ['L', 'P'], hint: 'L atau P.', contoh: ['L', 'P'] },
          { k: 'kelas', l: 'Kelas', wajib: true, lebar: 10, hint: 'Penulisan sama persis dengan data kelas, mis. X-1.', contoh: ['X-1', 'X-2'] },
          { k: 'tempat_lahir', l: 'Tempat Lahir', lebar: 18, contoh: ['Bangkalan', ''] },
          { k: 'tgl_lahir', l: 'Tgl Lahir', teks: true, lebar: 13, hint: 'Format tahun-bulan-tanggal, mis. 2009-05-17.', contoh: ['2009-05-17', ''] },
          { k: 'alamat', l: 'Alamat', lebar: 30 },
          { k: 'nama_wali', l: 'Nama Wali', lebar: 22 },
          { k: 'hp_wali', l: 'HP Wali', teks: true, lebar: 16, hint: 'Nomor WhatsApp wali, mis. 081234567890.', contoh: ['081234567890', ''] },
          { k: 'hp', l: 'HP', teks: true, lebar: 16 },
          { k: 'email', l: 'Email', lebar: 24 },
          { k: 'angkatan', l: 'Angkatan', teks: true, lebar: 10, contoh: ['2026', ''] },
          { k: 'status', l: 'Status', lebar: 10, pilihan: ['Aktif', 'Mutasi', 'Lulus'], hint: 'Kosong = Aktif untuk siswa baru.' }
        ],
        kirim: function (rows, dry) { return T('siswa.impor', { rows: rows, dryRun: dry }, dry ? { baca: true } : {}); }
      },
      prestasi: {
        judul: 'Prestasi Siswa', berkas: 'template-prestasi', siswa: true, ekskulList: true,
        catatan: 'Siswa dikenali dari NIS. Prestasi yang sama (NIS + nama lomba + tanggal) dilewati. Impor massal tidak mengirim notifikasi ke wali.',
        kolom: [
          { k: 'nis', l: 'NIS', wajib: true, teks: true, lebar: 14, hint: 'NIS siswa (lihat lembar "Daftar Siswa").' },
          { k: 'nama_lomba', l: 'Nama Lomba', wajib: true, lebar: 32, contoh: ['Olimpiade Sains Nasional', 'Lomba Pidato Bahasa Inggris'] },
          { k: 'tingkat', l: 'Tingkat', wajib: true, lebar: 15, pilihan: TINGKAT, contoh: ['Kabupaten', 'Sekolah'] },
          { k: 'tanggal', l: 'Tanggal', wajib: true, teks: true, lebar: 13, hint: 'Tahun-bulan-tanggal, mis. 2026-10-15 (15/10/2026 juga diterima).', contoh: ['2026-10-15', '2026-11-02'] },
          { k: 'jenis', l: 'Jenis', lebar: 14, pilihan: ['Akademik', 'Non-Akademik'], hint: 'Kosong = Non-Akademik.', contoh: ['Akademik', 'Non-Akademik'] },
          { k: 'peringkat', l: 'Peringkat', lebar: 14, contoh: ['Juara 1', 'Harapan 2'] },
          { k: 'penyelenggara', l: 'Penyelenggara', lebar: 24, contoh: ['Dinas Pendidikan', ''] },
          { k: 'ekskul', l: 'Ekskul', lebar: 20, ref: 'ekskul', hint: 'Opsional. Nama ekskul yang membina prestasi ini.' }
        ],
        kirim: kirimEnt('prestasi')
      },
      disiplin: {
        judul: 'Disiplin Positif', berkas: 'template-disiplin-positif', siswa: true,
        catatan: 'Catatan yang sama (NIS + jenis + uraian + tanggal) dilewati. Poin Pembinaan otomatis tercatat sebagai pengurang. Tidak ada notifikasi ke wali.',
        kolom: [
          { k: 'nis', l: 'NIS', wajib: true, teks: true, lebar: 14, hint: 'NIS siswa (lihat lembar "Daftar Siswa").' },
          { k: 'jenis', l: 'Jenis', wajib: true, lebar: 13, pilihan: ['Apresiasi', 'Pembinaan'], contoh: ['Apresiasi', 'Pembinaan'] },
          { k: 'uraian', l: 'Uraian', wajib: true, lebar: 40, contoh: ['Membantu teman yang kesulitan belajar', 'Terlambat masuk kelas'] },
          { k: 'kategori', l: 'Kategori', lebar: 18, pilihan: KAT_DIS, contoh: ['Sosial & Karakter', 'Kedisiplinan'] },
          { k: 'poin', l: 'Poin', lebar: 8, hint: 'Angka 0-100 (tanpa tanda minus).', contoh: ['10', '5'] },
          { k: 'pendekatan', l: 'Pendekatan', lebar: 18, pilihan: PENDEKATAN, hint: 'Untuk jenis Pembinaan. Kosong = Restitusi.', contoh: ['', 'Restitusi'] },
          { k: 'tanggal', l: 'Tanggal', teks: true, lebar: 13, hint: 'Tahun-bulan-tanggal. Kosong = hari ini.', contoh: ['2026-10-20', '2026-10-21'] }
        ],
        kirim: kirimEnt('disiplin')
      },
      pip: {
        judul: 'Bantuan PIP / Beasiswa', berkas: 'template-bantuan-pip', siswa: true,
        catatan: 'Data yang sama (NIS + jenis bantuan + tahun) diperbarui, bukan digandakan. Berguna untuk memperbarui status verifikasi secara massal.',
        kolom: [
          { k: 'nis', l: 'NIS', wajib: true, teks: true, lebar: 14, hint: 'NIS siswa (lihat lembar "Daftar Siswa").' },
          { k: 'jenis_bantuan', l: 'Jenis Bantuan', wajib: true, lebar: 20, pilihan: BANTUAN, contoh: ['PIP', 'Beasiswa Prestasi'] },
          { k: 'nominal', l: 'Nominal', lebar: 14, hint: 'Angka rupiah tanpa titik, mis. 450000.', contoh: ['450000', '1000000'] },
          { k: 'tahun', l: 'Tahun', teks: true, lebar: 8, hint: 'Kosong = tahun ini.', contoh: ['2026', '2026'] },
          { k: 'status', l: 'Status', lebar: 15, pilihan: ['Menunggu', 'Terverifikasi', 'Ditolak'], hint: 'Kosong = Menunggu (data baru).', contoh: ['Terverifikasi', 'Menunggu'] },
          { k: 'catatan', l: 'Catatan', lebar: 30 }
        ],
        kirim: kirimEnt('pip')
      },
      anggota: {
        judul: 'Anggota Ekskul' + (o.ekskul_nama ? ' — ' + o.ekskul_nama : ''), berkas: 'template-anggota-ekskul', siswa: true, ekskulList: !o.ekskul_id,
        catatan: o.ekskul_id ? 'Semua siswa pada berkas ini didaftarkan ke ekskul ' + (o.ekskul_nama || 'terpilih') + '. Siswa yang sudah terdaftar dilewati.' : 'Tulis nama ekskul pada tiap baris. Siswa yang sudah terdaftar dilewati.',
        kolom: [{ k: 'nis', l: 'NIS', wajib: true, teks: true, lebar: 14, hint: 'NIS siswa (lihat lembar "Daftar Siswa").' }].concat(o.ekskul_id ? [] : [{ k: 'ekskul', l: 'Ekskul', wajib: true, lebar: 24, ref: 'ekskul', hint: 'Nama ekskul persis seperti di menu Ekstrakurikuler.' }]),
        kirim: kirimEnt('anggota', o.ekskul_id ? { ekskul_id: o.ekskul_id } : {})
      },
      kontak: {
        judul: 'Kontak CRM', berkas: 'template-kontak',
        catatan: 'Kontak dengan nomor WA atau email yang sudah ada dilewati. Isi minimal salah satu: WA atau email.', tanpaCek: true,
        kolom: [
          { k: 'nama', l: 'Nama', wajib: true, lebar: 26, contoh: ['Contoh Nama', 'Contoh Alumni'] },
          { k: 'email', l: 'Email', lebar: 26, contoh: ['contoh@email.com', ''] },
          { k: 'wa', l: 'WA', teks: true, lebar: 16, hint: 'Nomor WhatsApp, mis. 081234567890.', contoh: ['081234567890', '085712345678'] },
          { k: 'segmen', l: 'Segmen', lebar: 16, contoh: ['Alumni', 'Mitra'] },
          { k: 'tag', l: 'Tag', lebar: 18, contoh: ['undangan', ''] }
        ],
        kirim: function (rows) {
          return T('crm.import', { rows: rows }).then(function (r) { return { tambah: r.ditambah, ubah: 0, lewati: r.dilewati, galat: [] }; });
        }
      }
    }[jenis];
    if (!d) throw new Error('Jenis impor tidak dikenal.');
    d.jenis = jenis; return d;
  }

  /* ---------- baca berkas → baris objek ---------- */
  function jadikanBaris(m, d) {
    var peta = {}; d.kolom.forEach(function (k) { peta[norm(k.k)] = k.k; peta[norm(k.l)] = k.k; });
    var hi = -1, best = 0, i;
    for (i = 0; i < Math.min(m.length, 6); i++) { var c = 0; (m[i] || []).forEach(function (x) { if (peta[norm(x)]) c++; }); if (c > best) { best = c; hi = i; } }
    if (hi < 0) throw new Error('Judul kolom tidak dikenali. Pakai template dari tombol "Unduh template Excel" dan jangan ubah baris judul.');
    var idx = []; (m[hi] || []).forEach(function (x, j) { var k = peta[norm(x)]; if (k && idx.every(function (y) { return y.k !== k; })) idx.push({ k: k, j: j }); });
    var ada = {}; idx.forEach(function (y) { ada[y.k] = 1; });
    var hilang = d.kolom.filter(function (k) { return k.wajib && !ada[k.k]; }).map(function (k) { return k.l; });
    if (hilang.length) throw new Error('Kolom wajib tidak ditemukan: ' + hilang.join(', ') + '.');
    var out = [];
    for (i = hi + 1; i < m.length; i++) {
      var row = m[i] || [], o = {}, isi = false;
      idx.forEach(function (y) { var v = String(row[y.j] == null ? '' : row[y.j]).trim(); if (v !== '') { o[y.k] = v; isi = true; } });   // sel kosong = tidak dikirim (tidak menghapus data lama)
      if (isi) out.push(o);
    }
    if (!out.length) throw new Error('Tidak ada baris data. Isi mulai baris ke-2 pada lembar "Data".');
    if (out.length > MAKS) throw new Error('Maksimal ' + angka(MAKS) + ' baris per impor (berkas ini ' + angka(out.length) + ' baris). Pecah menjadi beberapa berkas.');
    return out;
  }
  function bacaFile(file) {
    var nama = file.name || '';
    if (/\.xlsx$/i.test(nama)) {
      if (file.size > 5 * 1048576) return Promise.reject(new Error('Ukuran berkas maksimal 5 MB.'));
      return file.arrayBuffer().then(XLSX.baca).then(function (sheets) {
        var s = sheets.filter(function (x) { return norm(x.nama) === 'data'; })[0] || sheets[0];
        if (!s) throw new Error('Berkas tidak berisi lembar kerja.');
        return s.baris;
      });
    }
    if (/\.csv$|\.txt$/i.test(nama) || /csv|text/.test(file.type)) return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(csvParse(String(r.result))); }; r.onerror = function () { gagal(new Error('Gagal membaca berkas.')); }; r.readAsText(file); });
    return Promise.reject(new Error('Format berkas tidak didukung. Gunakan .xlsx (Excel) atau .csv. Berkas .xls lama: buka di Excel lalu "Simpan Sebagai" .xlsx.'));
  }

  /* ---------- bangun & unduh template ---------- */
  function ambilData(d) {
    var tolak = function () { return null; };
    return Promise.all([
      d.siswa ? Q('siswa.list', {}).then(function (r) { return (r || []).filter(function (s) { return s.status === 'Aktif'; }).map(function (s) { return { nis: String(s.nis), nama: s.nama, kelas: s.kelas }; }); }, tolak) : Promise.resolve(null),
      d.ekskulList ? Q('ekskul.list', {}).then(function (r) { return (r || []).map(function (e) { return e.nama; }); }, tolak) : Promise.resolve(null)
    ]).then(function (h) { return { siswa: h[0], ekskul: h[1] }; });
  }
  function bangun(d, data) {
    var G = XLSX.G, kol = d.kolom, n = kol.length, adaInfo = !!(data.siswa && data.siswa.length), i, r;
    var sheets = [], pil = [], pilSheet = { nama: 'Daftar Pilihan', kolom: [], baris: [[]] };
    var pilihanDari = function (k) { return k.ref === 'ekskul' ? (data.ekskul && data.ekskul.length ? data.ekskul : null) : k.pilihan || null; };

    /* validasi dropdown */
    var validasi = [];
    kol.forEach(function (k, ci) {
      var p = pilihanDari(k); if (!p) return;
      var sq = XLSX.huruf(ci) + '2:' + XLSX.huruf(ci) + (MAKS + 1);
      var panjang = p.join(',').length;
      if (panjang <= 240 && !p.some(function (x) { return /,/.test(x); })) validasi.push({ sqref: sq, daftar: p });
      else {
        var cp = pilSheet.kolom.length; pilSheet.kolom.push({ lebar: 28 }); pilSheet.baris[0][cp] = { v: k.l, s: G.hNavy };
        p.forEach(function (x, ri) { (pilSheet.baris[ri + 1] = pilSheet.baris[ri + 1] || [])[cp] = x; });
        validasi.push({ sqref: sq, rumus: "'Daftar Pilihan'!$" + XLSX.huruf(cp) + '$2:$' + XLSX.huruf(cp) + '$' + (p.length + 1) });
      }
    });

    /* lembar Data */
    var head = kol.map(function (k) { return { v: k.l, s: k.wajib ? G.hGold : G.hNavy }; });
    if (adaInfo) head.push({ v: 'Nama siswa (otomatis)', s: G.hNavy });
    var baris = [head];
    if (adaInfo) for (r = 2; r <= BARIS_TEMPLAT + 1; r++) { var br = []; for (i = 0; i < n; i++) br.push(null); br.push({ f: 'IFERROR(VLOOKUP(A' + r + ",'Daftar Siswa'!$A:$B,2,FALSE),\"\")", s: G.catatan }); baris.push(br); }
    var kolData = kol.map(function (k) { return { lebar: k.lebar || 16, gaya: k.teks ? G.teks : 0 }; });
    if (adaInfo) kolData.push({ lebar: 28 });
    sheets.push({ nama: 'Data', kolom: kolData, baris: baris, tinggi: { 0: 32 }, beku: true, validasi: validasi, aktif: true });

    /* Petunjuk */
    var pb = [[{ v: 'Petunjuk Pengisian — ' + d.judul, s: G.judul }], [{ v: d.catatan || '', s: G.def }], [],
      [{ v: 'Cara memakai', s: G.hKiri }, { v: '', s: G.hKiri }, { v: '', s: G.hKiri }, { v: '', s: G.hKiri }],
      ['1.  Isi lembar "Data" mulai baris ke-2. Satu baris = satu data. Sel kosong tidak mengubah data lama.'],
      ['2.  Kolom berjudul EMAS wajib diisi; kolom berjudul biru boleh dikosongkan.'],
      ['3.  Jangan mengubah judul kolom (baris 1) atau nama lembar "Data". Lembar "Contoh" hanya untuk dilihat.'],
      ['4.  Kolom bertanda daftar pilihan (panah ▼) cukup dipilih. NIS, HP, dan tanggal berformat teks agar angka 0 di depan tidak hilang.'],
      ['5.  Simpan sebagai .xlsx, lalu di SIP-Kesiswaan klik Impor, pilih berkas, tekan "Periksa dulu", dan terakhir "Impor".'],
      ['6.  Maksimal ' + angka(MAKS) + ' baris per berkas.' + (adaInfo ? ' Kolom "Nama siswa (otomatis)" terisi sendiri bila NIS benar; kosong berarti NIS tidak ditemukan.' : '')],
      [],
      [{ v: 'Kolom', s: G.hKiri }, { v: 'Wajib?', s: G.hNavy }, { v: 'Format / pilihan', s: G.hKiri }, { v: 'Contoh', s: G.hKiri }]];
    kol.forEach(function (k) {
      var p = pilihanDari(k), fmt = (k.hint || '') + (p && k.ref !== 'ekskul' ? (k.hint ? ' ' : '') + 'Pilihan: ' + p.join(' / ') + '.' : '') + (k.ref === 'ekskul' && p ? ' Pilih dari daftar.' : '');
      pb.push([{ v: k.l, s: G.sel }, k.wajib ? { v: 'Ya', s: G.wajib } : { v: 'Tidak', s: G.sel }, { v: fmt || '—', s: G.sel }, { v: (k.contoh && k.contoh[0]) || '', s: G.sel }]);
    });
    sheets.push({ nama: 'Petunjuk', kolom: [{ lebar: 24 }, { lebar: 10 }, { lebar: 62 }, { lebar: 28 }], baris: pb });

    /* Contoh */
    var sampel = (data.siswa || []).slice(0, 2).map(function (s) { return s.nis; });
    var cb = [kol.map(function (k) { return { v: k.l, s: k.wajib ? G.hGold : G.hNavy }; })];
    [0, 1].forEach(function (ri) {
      cb.push(kol.map(function (k) { var v = (k.contoh && k.contoh[ri]) || ''; if (k.k === 'nis' && !k.contoh) v = sampel[ri] || (ri ? '12346' : '12345'); return { v: v, s: G.contoh }; }));
    });
    sheets.push({ nama: 'Contoh', kolom: kol.map(function (k) { return { lebar: k.lebar || 16 }; }), baris: cb, tinggi: { 0: 32 } });

    /* Daftar Siswa (tanpa NISN) */
    if (adaInfo) sheets.push({
      nama: 'Daftar Siswa', kolom: [{ lebar: 14 }, { lebar: 32 }, { lebar: 10 }], beku: true, tinggi: { 0: 24 },
      baris: [[{ v: 'NIS', s: G.hNavy }, { v: 'Nama', s: G.hNavy }, { v: 'Kelas', s: G.hNavy }]].concat(data.siswa.map(function (s) { return [{ v: s.nis, s: G.selTeks }, { v: s.nama, s: G.sel }, { v: s.kelas, s: G.sel }]; }))
    });
    if (pilSheet.kolom.length) sheets.push(pilSheet);
    return sheets;
  }
  function simpanBlob(blob, nama) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function templat(jenis, opsi) {
    var d = def(jenis, opsi);
    return ambilData(d).then(function (data) { simpanBlob(XLSX.tulis(bangun(d, data)), d.berkas + '.xlsx'); toast('Template Excel diunduh'); }).catch(function (er) { toast(pesanGalat(er), 'error'); });
  }

  /* ---------- modal impor ---------- */
  function buka(jenis, opsi) {
    var d = def(jenis, opsi), rows = null, $ = function (i) { return document.getElementById(i); };
    Modal.buka('<div class="mdl-h"><div><h2 class="text-headline-sm text-primary">Impor ' + esc(d.judul) + '</h2><p class="text-body-md text-on-surface-variant">Unduh template Excel, isi, lalu unggah kembali. Berkas CSV juga diterima.</p></div><button class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div>' +
      '<div class="mdl-b space-y-3"><div class="flex flex-wrap gap-2"><button type="button" class="btn btn-out btn-sm" id="i-tpl">' + ic('download', 'w-[18px] h-[18px]') + '<span>Unduh template Excel</span></button><button type="button" class="btn btn-out btn-sm" id="i-csv">' + ic('download', 'w-[18px] h-[18px]') + '<span>Template CSV</span></button></div>' +
      '<p class="text-body-md text-on-surface-variant">' + esc(d.catatan || '') + '</p>' +
      '<div><label class="lbl" for="i-file">Berkas Excel (.xlsx) atau CSV</label><input id="i-file" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="inp"></div>' +
      '<div><label class="lbl" for="i-txt">Atau tempel isi CSV (baris pertama = judul kolom)</label><textarea id="i-txt" class="inp font-mono text-xs" rows="4"></textarea></div>' +
      '<div id="i-info" class="text-body-md text-on-surface-variant"></div><div id="i-hasil" class="hidden"></div></div>' +
      '<div class="mdl-f"><button class="btn btn-out" data-tutup>Batal</button>' + (d.tanpaCek ? '' : '<button class="btn btn-out" id="i-cek" disabled>Periksa dulu</button>') + '<button class="btn btn-pri" id="i-go" disabled>Impor</button></div>', { lebar: 'max-w-xl' });
    function info(t, gagal) { var e = $('i-info'); e.textContent = t || ''; e.className = gagal ? 'gal-box' : 'text-body-md text-on-surface-variant'; }
    function siap(adaBaris) { rows = adaBaris; if ($('i-cek')) $('i-cek').disabled = !adaBaris; $('i-go').disabled = d.tanpaCek ? !adaBaris : true; $('i-hasil').className = 'hidden'; }
    function muatMatriks(m, label) { try { var r = jadikanBaris(m, d); siap(r); info(angka(r.length) + ' baris data terbaca' + (label ? ' dari ' + label : '') + '. ' + (d.tanpaCek ? 'Tekan Impor.' : 'Tekan "Periksa dulu".')); } catch (e) { siap(null); info(e.message, true); } }
    $('i-tpl').onclick = function () { var b = this; b.disabled = true; templat(jenis, opsi).then(function () { b.disabled = false; }); };
    $('i-csv').onclick = function () {
      var h = d.kolom.map(function (k) { return k.l; }), c1 = d.kolom.map(function (k) { return (k.contoh && k.contoh[0]) || ''; });
      csvUnduh(d.berkas + '.csv', [h, c1]);
    };
    $('i-file').onchange = function () {
      var f = this.files[0]; if (!f) return; siap(null); info('Membaca ' + f.name + '…');
      bacaFile(f).then(function (m) { $('i-txt').value = ''; muatMatriks(m, f.name); }, function (e) { info(e.message, true); });
    };
    $('i-txt').oninput = function () { var t = this.value.trim(); if (!t) { siap(null); info(''); return; } $('i-file').value = ''; muatMatriks(csvParse(t), ''); };
    function jalan(dry) {
      var hasil = $('i-hasil'), b = $(dry ? 'i-cek' : 'i-go');
      if (!rows) return; b.disabled = true;
      d.kirim(rows, dry).then(function (r) {
        hasil.className = 'info-box block';
        hasil.innerHTML = '<b>' + (dry ? 'Hasil pemeriksaan' : 'Selesai') + ':</b> ' + r.tambah + ' ditambah · ' + r.ubah + ' diperbarui · ' + r.lewati + ' dilewati' + (r.galat && r.galat.length ? '<ul class="list-disc pl-5 mt-1 text-body-md">' + r.galat.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' : '');
        if (dry) { $('i-go').disabled = !(r.tambah || r.ubah); b.disabled = false; } else { toast('Impor selesai'); $('i-go').disabled = true; if ($('i-cek')) $('i-cek').disabled = true; Router.muatUlang(); }
      }, function (er) { hasil.className = 'gal-box'; hasil.textContent = pesanGalat(er); b.disabled = false; });
    }
    if ($('i-cek')) $('i-cek').onclick = function () { jalan(true); };
    $('i-go').onclick = function () { jalan(false); };
  }

  return { buka: buka, templat: templat, _def: def, _jadikanBaris: jadikanBaris, _bangun: bangun };
})();
