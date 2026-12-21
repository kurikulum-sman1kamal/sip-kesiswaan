/* hal-laporan.js — Laporan: pratinjau tabel + ringkasan, unduh Excel/PDF */
'use strict';
var JENIS_LAP = [
  { id: 'semester', l: 'Ringkasan Semester', ik: 'analytics', d: 'Gambaran umum capaian kesiswaan' },
  { id: 'siswa', l: 'Data Siswa', ik: 'group', d: 'Jumlah dan daftar siswa per kelas' },
  { id: 'ekskul', l: 'Ekstrakurikuler', ik: 'sports_soccer', d: 'Keanggotaan dan kegiatan ekskul' },
  { id: 'prestasi', l: 'Prestasi', ik: 'emoji_events', d: 'Rekap prestasi akademik dan non-akademik' },
  { id: 'disiplin', l: 'Disiplin Positif', ik: 'verified_user', d: 'Apresiasi dan pembinaan karakter' },
  { id: 'pip', l: 'Bantuan PIP', ik: 'volunteer_activism', d: 'Penerima bantuan dan status verifikasi' }
];
function paramLaporan() {
  var st = HST.laporan = HST.laporan || {};
  return { jenis: st.jenis || 'semester', periode: st.periode || 'semester', semester: st.semester || '', kelas: st.kelas || '' };
}
Router.daftar('laporan', {
  judul: 'Laporan & Unduh', skel: 'umum', roles: ['ADMIN', 'KEPSEK'],
  muat: function () {
    var p = paramLaporan(); if (Sesi.me && Sesi.me.role === 'ADMIN') return [['laporan.data', p], ['siswa.kelas', {}]];
    return [['laporan.data', p]];
  },
  render: function (ctx) {
    var admin = ctx.me.role === 'ADMIN', st = ctx.st, p = paramLaporan();
    return semua(this.muat()).then(function (h) {
      var lap = h[0], kelasList = h[1] || [], sk = (ctx.boot && ctx.boot.sekolah) || {};
      var semNow = st.semester || sk.semester || 'Genap';
      ctx.aksi = {
        jenis: function (id) { st.jenis = id; Tabel.st['t-lap'] = null; Router.render(false); },
        periode: function (id) { st.periode = id; Router.render(false); },
        unduh: function (id, el) {
          var f = el.getAttribute('data-f'), lama = el.innerHTML; el.disabled = true; el.innerHTML = '<span>Menyiapkan…</span>';
          T('laporan.unduh', Object.assign({}, paramLaporan(), { format: f })).then(function (r) { unduh(r); toast('Laporan diunduh: ' + r.nama); },
            function (er) { toast(pesanGalat(er), 'error'); }).then(function () { el.disabled = false; el.innerHTML = lama; });
        }
      };
      ctx.nanti(function () {
        var k = document.getElementById('lap-kelas'); if (k) k.onchange = function () { st.kelas = k.value; Router.render(false); };
        var s = document.getElementById('lap-sem'); if (s) s.onchange = function () { st.semester = s.value; Router.render(false); };
      });
      var kel = '<option value="">Semua kelas</option>' + kelasList.map(function (x) { var v = x.kelas || x; return '<option' + (v === p.kelas ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('');
      var ringkas = lap.ringkas ? '<span class="bdg bdg-info">' + esc(lap.ringkas) + '</span>' : '';
      var tabel = lap.baris && lap.baris.length ? Tabel.buat('t-lap', { rows: lap.baris, per: 10, cari: lap.kolom.map(function (c) { return c.k; }), ph: 'Cari di laporan…', kosong: 'Tidak ada data pada periode ini',
        kolom: lap.kolom.map(function (c) { return { l: c.label, f: function (r) { var v = r[c.k]; return /^\d{4}-\d{2}-\d{2}/.test(String(v)) ? tgl(v) : (v == null || v === '' ? '-' : esc(v)); } }; }) })
        : kartu(kosong('inbox', 'Tidak ada data', 'Belum ada data untuk jenis laporan dan periode ini.'));
      return judulHal('Laporan & Unduh', 'Pratinjau data, lalu unduh sebagai Excel atau PDF' + (admin ? '' : ' · ringkasan tanpa identitas siswa'), btn('Unduh Excel', 'unduh', { t: 'out', ik: 'download' }).replace('data-a="unduh"', 'data-a="unduh" data-f="xlsx"') + btn('Unduh PDF', 'unduh', { t: 'pri', ik: 'download' }).replace('data-a="unduh"', 'data-a="unduh" data-f="pdf"')) +
        '<div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-4">' + JENIS_LAP.map(function (j) {
          return '<button type="button" class="card p-3 text-left klik-k' + (j.id === p.jenis ? ' ring-2 ring-primary' : '') + '" data-a="jenis" data-id="' + j.id + '"><div class="kpi-ik k1 mb-2">' + ic(j.ik, 'w-6 h-6') + '</div><div class="text-title-md text-primary">' + esc(j.l) + '</div><div class="text-caption text-on-surface-variant">' + esc(j.d) + '</div></button>';
        }).join('') + '</div>' +
        kartu('<div class="flex flex-wrap items-center gap-3"><div class="flex items-center gap-2"><span class="text-label-lg">Periode:</span>' + seg([{ id: 'semester', l: 'Semester' }, { id: 'tahun', l: 'Tahun Ajaran' }, { id: 'semua', l: 'Semua' }], p.periode, 'periode') + '</div>' +
          (p.periode === 'semester' ? '<select id="lap-sem" class="inp inp-sm w-auto" aria-label="Semester"><option value="Ganjil"' + (semNow === 'Ganjil' ? ' selected' : '') + '>Ganjil</option><option value="Genap"' + (semNow === 'Genap' ? ' selected' : '') + '>Genap</option></select>' : '') +
          (admin && kelasList.length && p.jenis !== 'semester' ? '<select id="lap-kelas" class="inp inp-sm w-auto" aria-label="Kelas">' + kel + '</select>' : '') + '<span class="ml-auto"></span>' + ringkas + '</div>', 'p-3 mb-4') +
        '<div class="mb-2 text-title-md text-primary">' + esc(lap.judul) + ' <span class="text-body-md text-on-surface-variant font-normal">· ' + esc(lap.periode || '') + '</span></div>' + tabel;
    });
  }
});
