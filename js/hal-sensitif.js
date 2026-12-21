/* hal-sensitif.js — Layanan BK & Laporan TPPK (akses terbatas: hanya Guru BK dan Tim TPPK) */
'use strict';
var PERAN_SENS = ['BK', 'TPPK'];
function bannerTerbatas() {
  return '<div class="info-box mb-4 flex items-start gap-3">' + ic('lock', 'w-5 h-5 shrink-0 mt-0.5') + '<div><b>Akses Terbatas.</b> Data pada halaman ini bersifat rahasia dan hanya dapat dibuka oleh Guru BK dan Tim TPPK. Setiap pembukaan detail tercatat di log audit.</div></div>';
}
function _mdlBtn(el, sel, fn) { var b = el.querySelector(sel); if (b) b.addEventListener('click', fn); }
function _baris(l, v) { return '<div><div class="text-label-md text-on-surface-variant uppercase tracking-wide">' + esc(l) + '</div><div class="text-body-md text-on-surface whitespace-pre-line">' + (v ? esc(v) : '<span class="text-on-surface-variant">—</span>') + '</div></div>'; }

/* =============== LAYANAN BK =============== */
var KAT_BK = ['Akademik', 'Karir', 'Sosial', 'Pribadi'];
Router.daftar('bk', {
  judul: 'Layanan BK', skel: 'tabel', roles: PERAN_SENS,
  muat: function () { return [['bk.list', {}]]; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var rows = h[0], n = function (s) { return rows.filter(function (r) { return r.status === s; }).length; };
      var fKasus = [{ k: 'siswa_id', l: 'Siswa', t: 'siswa', wajib: true, span: 2 }, { k: 'kategori', l: 'Kategori', t: 'select', opsi: KAT_BK, wajib: true }, { k: 'tanggal', l: 'Tanggal', t: 'date', wajib: true },
        { k: 'uraian', l: 'Uraian kasus', t: 'textarea', span: 2, baris: 3, wajib: true }, { k: 'catatan_rahasia', l: 'Catatan rahasia konselor', t: 'textarea', span: 2, baris: 3, hint: 'Hanya terlihat oleh Guru BK dan Tim TPPK.' }];
      function formKasus(d) {
        var nilai = d ? Object.assign({}, d.kasus, { _siswa_id: d.kasus.nama + (d.kasus.kelas ? ' — ' + d.kasus.kelas : '') }) : { tanggal: hariIni(), kategori: 'Akademik' };
        Form.buka({ judul: d ? 'Ubah Kasus' : 'Catat Kasus Baru', fields: fKasus, nilai: nilai, lebar: 'max-w-2xl', pesan: 'Kasus disimpan',
          simpan: function (x) { if (d) x.id = d.kasus.id; return simpan('bk.save', x); } });
      }
      function detail(id) {
        R('bk.detail', { id: id }).then(function (d) {
          var k = d.kasus, tl = d.tindak || [];
          Modal.buka('<div class="mdl-h"><div><div class="text-label-md text-on-surface-variant">' + esc(k.kode) + '</div><h2 class="text-headline-sm text-primary">' + esc(k.nama) + '</h2><p class="text-body-md text-on-surface-variant">Kelas ' + esc(k.kelas || '-') + ' · ' + esc(k.kategori) + ' · ' + tgl(k.tanggal) + '</p></div><button type="button" class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div>' +
            '<div class="mdl-b space-y-4"><div class="flex flex-wrap items-center gap-2"><span class="text-label-lg">Status:</span>' + seg([{ id: 'Baru', l: 'Baru' }, { id: 'Proses', l: 'Proses' }, { id: 'Selesai', l: 'Selesai' }], k.status, 'st') + '</div>' +
            _baris('Uraian kasus', k.uraian) + _baris('Catatan rahasia konselor', k.catatan_rahasia) +
            '<div><div class="text-title-md text-primary mb-2">Tindak lanjut</div>' + (tl.length ? '<ul class="tl">' + tl.map(function (t) { return '<li class="ok"><div class="text-label-md text-on-surface-variant">' + tgl(t.tanggal) + '</div><div class="text-body-md whitespace-pre-line">' + esc(t.uraian) + '</div></li>'; }).join('') + '</ul>' : '<p class="text-body-md text-on-surface-variant">Belum ada tindak lanjut.</p>') + '</div>' +
            '<form data-tindak class="space-y-2" novalidate><label class="lbl" for="tl_u">Tambah tindak lanjut</label><textarea class="inp" id="tl_u" rows="2" placeholder="Mis. konseling individu, home visit, panggilan orang tua…"></textarea><p class="gal hidden" data-gal></p><div class="flex justify-end"><button class="btn btn-pri btn-sm" type="submit">' + ic('add', 'w-4 h-4') + '<span>Tambah</span></button></div></form></div>' +
            '<div class="mdl-f"><button type="button" class="btn btn-out mr-auto" data-ubah>' + ic('edit', 'w-[18px] h-[18px]') + '<span>Ubah kasus</span></button><button type="button" class="btn btn-out" data-tutup>Tutup</button></div>', { lebar: 'max-w-2xl', tanpaFokus: true });
          var m = document.getElementById('modal');
          _mdlBtn(m, '[data-ubah]', function () { Modal.tutup(); formKasus(d); });
          m.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () {
            var st = b.getAttribute('data-id'); if (st === k.status) return;
            simpan('bk.status', { id: id, status: st }).then(function () { toast('Status diubah: ' + st); Modal.tutup(); detail(id); }, function (er) { toast(pesanGalat(er), 'error'); });
          }); });
          m.querySelector('[data-tindak]').addEventListener('submit', function (e) {
            e.preventDefault(); var u = m.querySelector('#tl_u').value.trim(), g = m.querySelector('[data-gal]');
            if (!u) { g.textContent = 'Uraian wajib diisi.'; g.classList.remove('hidden'); return; }
            simpan('bk.tindak', { kasus_id: id, tanggal: hariIni(), uraian: u }).then(function () { toast('Tindak lanjut ditambahkan'); Modal.tutup(); detail(id); }, function (er) { g.textContent = pesanGalat(er); g.classList.remove('hidden'); });
          });
        }, function (er) { toast(pesanGalat(er), 'error'); });
      }
      ctx.aksi = { tambah: function () { formKasus(null); }, buka: detail };
      return judulHal('Layanan Bimbingan Konseling', 'Pencatatan kasus dan tindak lanjut konseling', btn('Catat Kasus', 'tambah', { t: 'gold', ik: 'add' })) + bannerTerbatas() +
        '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-4">' + kpi('Total Kasus', rows.length, 'psychology', '', 'k1') + kpi('Baru', n('Baru'), 'fiber_new', '', 'k3') + kpi('Dalam Proses', n('Proses'), 'pending_actions', '', 'k4') + kpi('Selesai', n('Selesai'), 'verified', '', 'k2') + '</div>' +
        Tabel.buat('t-bk', {
          rows: rows, cari: ['nama', 'kelas', 'kode'], ph: 'Cari nama siswa atau kode…', klik: 'buka', kosong: 'Belum ada kasus tercatat',
          filter: [{ k: 'status', l: 'Semua status', opsi: ['Baru', 'Proses', 'Selesai'] }, { k: 'kategori', l: 'Semua kategori', opsi: KAT_BK }],
          kolom: [{ l: 'Kode', f: function (r) { return '<span class="font-medium">' + esc(r.kode) + '</span>'; } }, { l: 'Siswa', f: function (r) { return selNama(r, r.kelas); } }, { l: 'Kategori', k: 'kategori' }, { l: 'Tanggal', f: function (r) { return tgl(r.tanggal); } }, { l: 'Status', f: function (r) { return badge(r.status); } }]
        });
    });
  }
});

/* =============== LAPORAN TPPK =============== */
Router.daftar('tppk', {
  judul: 'Laporan TPPK', skel: 'tabel', roles: PERAN_SENS,
  muat: function () { return [['tppk.list', {}], ['tppk.referensi', {}]]; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var rows = h[0], ref = h[1], n = function (s) { return rows.filter(function (r) { return r.status === s; }).length; };
      function detail(id) {
        R('tppk.detail', { id: id }).then(function (d) {
          var ST = ref.status;
          Modal.buka('<div class="mdl-h"><div><div class="text-label-md text-on-surface-variant">' + esc(d.kode) + (d.anonim ? ' · Pelapor anonim' : '') + '</div><h2 class="text-headline-sm text-primary">' + esc(d.kategori) + '</h2><p class="text-body-md text-on-surface-variant">Kejadian ' + tgl(d.tanggal_kejadian) + ' · ' + esc(d.lokasi || 'lokasi tidak dicantumkan') + '</p></div><button type="button" class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div>' +
            '<form novalidate><div class="mdl-b space-y-4"><div class="flex flex-wrap items-center gap-2"><span class="text-label-lg">Status:</span>' + seg(ST.map(function (s) { return { id: s, l: s }; }), d.status, 'st') + '</div>' +
            '<div class="rounded-lg border border-border-default p-3 flex flex-wrap items-center justify-between gap-2"><div><div class="text-label-md text-on-surface-variant uppercase tracking-wide">Pelapor</div><div class="text-body-md">' + (d.sembunyi ? 'Identitas disembunyikan' : (d.anonim ? 'Anonim' : esc(d.pelapor_nama || '—'))) + '</div></div>' +
            '<button type="button" class="btn btn-sm btn-out" data-sembunyi>' + ic(d.sembunyi ? 'person_search' : 'lock', 'w-4 h-4') + '<span>' + (d.sembunyi ? 'Tampilkan identitas' : 'Sembunyikan identitas') + '</span></button></div>' +
            _baris('Kronologi kejadian', d.kronologi) +
            '<div class="grid sm:grid-cols-2 gap-3"><div><label class="lbl" for="tp_t">Terlapor</label><input class="inp" id="tp_t" name="terlapor" value="' + esc(d.terlapor || '') + '"></div><div><label class="lbl" for="tp_l">Lokasi</label><input class="inp" id="tp_l" name="lokasi" value="' + esc(d.lokasi || '') + '"></div></div>' +
            '<div><label class="lbl" for="tp_f">Tindak lanjut</label><textarea class="inp" id="tp_f" name="tindak_lanjut" rows="3">' + esc(d.tindak_lanjut || '') + '</textarea></div>' +
            '<div><label class="lbl" for="tp_b">Berita acara</label><textarea class="inp" id="tp_b" name="berita_acara" rows="3">' + esc(d.berita_acara || '') + '</textarea></div><p class="gal hidden" data-galum></p></div>' +
            '<div class="mdl-f"><button type="button" class="btn btn-out" data-tutup>Tutup</button><button type="submit" class="btn btn-pri">Simpan catatan</button></div></form>', { lebar: 'max-w-2xl', tanpaFokus: true });
          var m = document.getElementById('modal'), form = m.querySelector('form');
          m.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () {
            var st = b.getAttribute('data-id'); if (st === d.status) return;
            simpan('tppk.status', { id: id, status: st }).then(function () { toast('Status diubah: ' + st); Modal.tutup(); detail(id); }, function (er) { toast(pesanGalat(er), 'error'); });
          }); });
          _mdlBtn(m, '[data-sembunyi]', function () {
            simpan('tppk.sembunyi', { id: id, nilai: !d.sembunyi }).then(function () { toast(d.sembunyi ? 'Identitas ditampilkan' : 'Identitas disembunyikan'); Modal.tutup(); detail(id); }, function (er) { toast(pesanGalat(er), 'error'); });
          });
          form.addEventListener('submit', function (e) {
            e.preventDefault(); var x = { id: id }; ['terlapor', 'lokasi', 'tindak_lanjut', 'berita_acara'].forEach(function (k) { x[k] = form.elements[k].value.trim(); });
            simpan('tppk.save', x).then(function () { toast('Catatan disimpan'); Modal.tutup(); }, function (er) { Form.galatUmum(form, pesanGalat(er)); });
          });
        }, function (er) { toast(pesanGalat(er), 'error'); });
      }
      ctx.aksi = { buka: detail };
      return judulHal('Laporan TPPK', 'Tim Pencegahan dan Penanganan Kekerasan — penanganan laporan secara rahasia') + bannerTerbatas() +
        '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-4">' + kpi('Total Laporan', rows.length, 'report_problem', '', 'k1') + kpi('Diterima', n('Diterima'), 'fiber_new', '', 'k3') + kpi('Diproses', n('Ditelaah') + n('Ditindaklanjuti'), 'pending_actions', '', 'k4') + kpi('Selesai', n('Selesai'), 'verified', '', 'k2') + '</div>' +
        Tabel.buat('t-tppk', {
          rows: rows, cari: ['kode', 'kategori', 'lokasi'], ph: 'Cari kode, kategori, lokasi…', klik: 'buka', kosong: 'Belum ada laporan masuk',
          filter: [{ k: 'status', l: 'Semua status', opsi: ref.status }, { k: 'kategori', l: 'Semua kategori', opsi: ref.kategori }],
          kolom: [{ l: 'Kode', f: function (r) { return '<span class="font-medium">' + esc(r.kode) + '</span>'; } }, { l: 'Kategori', k: 'kategori' }, { l: 'Pelapor', f: function (r) { return r.sembunyi ? badge('Disembunyikan', 'neutral') : (r.anonim ? badge('Anonim', 'neutral') : esc(r.pelapor_nama || '—')); } },
            { l: 'Kejadian', f: function (r) { return tgl(r.tanggal_kejadian); } }, { l: 'Status', f: function (r) { return badge(r.status); } }]
        });
    });
  }
});
