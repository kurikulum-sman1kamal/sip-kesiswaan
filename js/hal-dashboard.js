/* hal-dashboard.js — dashboard Admin, Kepala Sekolah, peran lain */
'use strict';
function kunciDash() { var r = Sesi.me.role; return r === 'ADMIN' ? 'dash.admin' : r === 'KEPSEK' ? 'dash.kepsek' : r === 'SISWA' ? 'dash.siswa' : 'dash.peran'; }
var VERBA = { TAMBAH: 'menambahkan data', UBAH: 'memperbarui data', HAPUS: 'menghapus data', LOGIN: 'masuk ke aplikasi', LOGOUT: 'keluar dari aplikasi', UBAH_SANDI: 'mengubah kata sandi', IMPOR: 'mengimpor data', VERIFIKASI: 'memverifikasi data', MIGRASI: 'menjalankan impor data lama', UNGGAH: 'mengunggah dokumen', BUAT_DOKUMEN: 'menerbitkan dokumen' };
function waktuRelatif(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(s || '')); if (!m) return tgl(s);
  var d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]), mnt = Math.round((Date.now() - d.getTime()) / 60000);
  if (mnt < 1) return 'baru saja'; if (mnt < 60) return mnt + ' menit lalu'; if (mnt < 1440) return Math.floor(mnt / 60) + ' jam lalu'; if (mnt < 2880) return 'kemarin'; return tgl(s);
}
function salam(me) { var h = new Date().getHours(); return (h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam') + ', ' + esc(me.nama); }

function kartuDonatEkskul(eks) {
  var ir = (eks || []).filter(function (e) { return e.anggota > 0; }).slice(0, 6).map(function (e, i) { return { l: e.nama, v: e.anggota, warna: WARNA[i % WARNA.length] }; });
  return kartu('<h3 class="text-title-md text-primary mb-3">Keaktifan Ekskul</h3>' + (ir.length ? Chart.donat(ir) + '<div class="mt-3">' + Chart.legenda(ir) + '</div>' : kosong('sports_soccer', 'Belum ada anggota ekskul')));
}
function kartuTren(d) {
  var seri = [{ nama: 'Apresiasi', warna: '#022448', data: d.tren.map(function (x) { return x.apresiasi; }) }, { nama: 'Pembinaan', warna: '#feae2c', data: d.tren.map(function (x) { return x.pembinaan; }) }];
  return kartu('<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><h3 class="text-title-md text-primary">Tren Disiplin Positif</h3>' + Chart.legenda(seri) + '</div>' + Chart.garis(d.tren.map(function (x) { return x.label; }), seri) + '<p class="text-caption text-on-surface-variant mt-1">' + esc(d.semester) + '</p>');
}
function kartuPrestasi(d) {
  var seri = [{ nama: 'Akademik', warna: '#022448', data: d.prestasi.map(function (x) { return x.akademik; }) }, { nama: 'Non-Akademik', warna: '#feae2c', data: d.prestasi.map(function (x) { return x.nonAkademik; }) }];
  return kartu('<div class="flex flex-wrap items-center justify-between gap-2 mb-2"><h3 class="text-title-md text-primary">Prestasi per Tingkat</h3>' + Chart.legenda(seri) + '</div>' + Chart.batang(d.prestasi.map(function (x) { return x.tingkat; }), seri));
}
function kartuProker(p) {
  return kartu('<div class="flex items-center justify-between mb-2"><h3 class="text-title-md text-primary">Program Kerja OSIS/MPK</h3><a class="text-label-lg text-surface-tint hover:underline" href="#/osis">Lihat</a></div>' +
    '<div class="text-headline-md text-primary">' + (p.rataProgres || 0) + '<span class="text-body-md text-on-surface-variant">% rata-rata progres</span></div>' + progres(p.rataProgres) +
    '<div class="grid grid-cols-3 gap-2 mt-3 text-center">' + [['Direncanakan', p.direncanakan, 'warning'], ['Berjalan', p.berjalan, 'info'], ['Selesai', p.selesai, 'success']].map(function (x) { return '<div class="rounded-lg bg-surface-container-low p-2"><div class="text-title-md">' + x[1] + '</div><div class="text-caption text-on-surface-variant">' + x[0] + '</div></div>'; }).join('') + '</div>');
}

Router.daftar('dashboard', {
  judul: 'Dashboard', skel: 'dash', roles: ['ADMIN', 'KEPSEK', 'WALI', 'PEMBINA', 'OSIS', 'BK', 'TPPK'],
  muat: function () { return [[kunciDash(), {}]]; },
  render: function (ctx) {
    var me = ctx.me;
    return Q(kunciDash(), {}).then(function (d) {
      if (ctx.basi()) return '';
      if (me.role === 'ADMIN') return Halaman._dashAdmin(ctx, d);
      if (me.role === 'KEPSEK') return Halaman._dashKepsek(ctx, d);
      return Halaman._dashPeran(ctx, d);
    });
  }
});
Halaman._dashAdmin = function (ctx, d) {
  ctx.aksi = { tambah: function () { Router.ke('siswa', '', { tambah: 1 }); }, ekspor: function () { Router.ke('laporan'); }, segar: function () { Aksi.shell('segarkan'); } };
  var s = d.sensitif || {}, kb = (s.bk || {}), kt = (s.tppk || {});
  var layanan = kartu('<h3 class="text-title-md text-primary mb-1">Kasus BK &amp; TPPK</h3><p class="text-caption text-on-surface-variant mb-3">Hanya angka ringkas. Isi kasus tidak ditampilkan di sini.</p><div class="grid grid-cols-3 gap-2 text-center">' +
    [['Baru', s.baru, 'danger'], ['Proses', s.proses, 'info'], ['Selesai', s.selesai, 'success']].map(function (x) { return '<div class="rounded-lg bg-surface-container-low p-3"><div class="text-headline-md text-primary">' + (x[1] || 0) + '</div>' + badge(x[0], x[2]) + '</div>'; }).join('') +
    '</div><div class="mt-3 text-caption text-on-surface-variant flex justify-between"><span>BK: ' + ((kb.Baru || 0) + (kb.Proses || 0) + (kb.Selesai || 0)) + ' kasus</span><span>TPPK: ' + ((kt.Baru || kt.Diterima || 0) + (kt.Proses || 0) + (kt.Selesai || 0)) + ' laporan</span></div>');
  var akt = kartu('<h3 class="text-title-md text-primary mb-3">Aktivitas Terbaru</h3>' + ((d.aktivitas || []).length ? '<ul class="divide-y divide-border-default">' + d.aktivitas.slice(0, 7).map(function (a) {
    return '<li class="py-2.5 flex gap-3"><div class="ava ava-sm shrink-0">' + esc(inisial(a.pelaku || '?')) + '</div><div class="min-w-0"><div class="text-body-md"><b>' + esc(a.pelaku || 'Sistem') + '</b> ' + esc(VERBA[a.aksi] || String(a.aksi || '').toLowerCase().replace(/_/g, ' ')) + (a.modul ? ' <span class="text-on-surface-variant">· ' + esc(a.modul) + '</span>' : '') + '</div><div class="text-caption text-on-surface-variant">' + esc(waktuRelatif(a.waktu)) + '</div></div></li>';
  }).join('') + '</ul>' : kosong('history', 'Belum ada aktivitas')));
  var k = d.kpi;
  return judulHal(salam(ctx.me), 'Ringkasan kesiswaan · ' + esc(d.semester), btn('Tambah Siswa', 'tambah', { t: 'gold', ik: 'person_add' }) + btn('Ekspor Laporan', 'ekspor', { t: 'out', ik: 'download' })) +
    '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-4">' + kpi('Total Siswa Aktif', angka(k.siswaAktif), 'groups', '', 'k1') + kpi('Ekskul Aktif', angka(k.ekskulAktif), 'sports_soccer', '', 'k2') + kpi('Prestasi Semester Ini', angka(k.prestasiSemester), 'emoji_events', '', 'k3') + kpi('Penerima PIP', angka(k.penerimaPip), 'volunteer_activism', d.pip ? d.pip.menunggu + ' menunggu verifikasi' : '', 'k4') + '</div>' +
    '<div class="grid lg:grid-cols-3 gap-4 mb-4"><div class="lg:col-span-2">' + kartuTren(d) + '</div>' + kartuDonatEkskul(d.ekskul) + '</div>' +
    '<div class="grid lg:grid-cols-3 gap-4"><div class="lg:col-span-2">' + kartuPrestasi(d) + '</div><div class="space-y-4">' + layanan + '</div></div>' +
    '<div class="grid lg:grid-cols-2 gap-4 mt-4">' + akt + kartuProker(d.proker || {}) + '</div>';
};
Halaman._dashKepsek = function (ctx, d) {
  ctx.aksi = { laporan: function () { Router.ke('laporan'); } };
  var k = d.kpi, l = d.layanan || {}, dis = d.disiplin || {};
  return judulHal(salam(ctx.me), 'Ringkasan eksekutif · ' + esc(d.semester) + ' · hanya-baca', btn('Lihat Laporan', 'laporan', { t: 'gold', ik: 'download' })) +
    '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-4">' + kpi('Total Siswa Aktif', angka(k.siswaAktif), 'groups', '', 'k1') + kpi('Ekskul Aktif', angka(k.ekskulAktif), 'sports_soccer', '', 'k2') + kpi('Prestasi Semester Ini', angka(k.prestasiSemester), 'emoji_events', '', 'k3') +
    kpi('Catatan Disiplin', angka((dis.apresiasi || 0) + (dis.pembinaan || 0)), 'verified_user', (dis.apresiasi || 0) + ' apresiasi · ' + (dis.pembinaan || 0) + ' pembinaan', 'k4') + '</div>' +
    '<div class="grid lg:grid-cols-3 gap-4 mb-4"><div class="lg:col-span-2">' + kartuTren(d) + '</div>' + kartuDonatEkskul(d.ekskul) + '</div>' +
    '<div class="grid lg:grid-cols-3 gap-4"><div class="lg:col-span-2">' + kartuPrestasi(d) + '</div><div class="space-y-4">' + kartu('<h3 class="text-title-md text-primary mb-1">Layanan BK &amp; TPPK</h3><p class="text-caption text-on-surface-variant mb-3">Data agregat tanpa identitas.</p><div class="space-y-2">' +
      [['Kasus BK', l.kasusBaru, l.kasusProses, l.kasusSelesai], ['Laporan TPPK', l.laporanBaru, l.laporanProses, l.laporanSelesai]].map(function (x) { return '<div class="rounded-lg bg-surface-container-low p-3"><div class="text-label-lg mb-1">' + x[0] + '</div><div class="flex gap-2 flex-wrap">' + badge('Baru ' + (x[1] || 0), 'danger') + badge('Proses ' + (x[2] || 0), 'info') + badge('Selesai ' + (x[3] || 0), 'success') + '</div></div>'; }).join('') + '</div>') + kartuProker(d.proker || {}) + '</div></div>';
};
Halaman._dashPeran = function (ctx, d) {
  var ik = { siswa: 'groups', apresiasi: 'star', pembinaan: 'support', prestasi: 'emoji_events', ekskul: 'sports_soccer', anggota: 'groups', jurnal: 'menu_book', total: 'groups', berjalan: 'play_circle', selesai: 'check_circle', progres: 'trending_up', baru: 'fiber_new', proses: 'pending', kasusBaru: 'fiber_new' };
  var menu = (ctx.boot.menu || []).filter(function (m) { return m.id !== 'dashboard'; });
  var info = { WALI: 'Kelas ' + esc((d.kelas || []).join(', ') || '-'), PEMBINA: 'Pembina ekstrakurikuler', OSIS: 'Pengurus OSIS/MPK', BK: 'Layanan BK · data terlindungi', TPPK: 'Tim TPPK · data terlindungi' }[d.peran] || '';
  return judulHal(salam(ctx.me), info + ' · ' + esc(d.semester)) +
    '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-4">' + d.kartu.map(function (k, i) { return kpi(k.label, esc(k.nilai), ik[k.kunci] || 'analytics', '', 'k' + (i % 4 + 1)); }).join('') + '</div>' +
    (d.ekskul && d.ekskul.length ? kartu('<h3 class="text-title-md text-primary mb-3">Ekskul yang Saya Bina</h3><div class="grid sm:grid-cols-2 gap-3">' + d.ekskul.map(function (e) { return '<a href="#/ekskul" class="rounded-lg border border-border-default p-3 hover:bg-surface-container-low block"><div class="text-title-md">' + esc(e.nama) + '</div><div class="text-body-md text-on-surface-variant">' + esc(e.hari || '-') + ' · ' + esc(e.jam || '-') + ' · ' + esc(e.tempat || '-') + '</div></a>'; }).join('') + '</div>', 'p-4 mb-4') : '') +
    kartu('<h3 class="text-title-md text-primary mb-3">Pintasan</h3><div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">' + menu.map(function (m) { return '<a href="#/' + m.id + '" class="rounded-lg border border-border-default p-3 flex items-center gap-3 hover:bg-surface-container-low">' + ic(m.ikon, 'w-6 h-6 text-primary') + '<span class="text-label-lg">' + esc(m.label) + '</span></a>'; }).join('') + '</div>');
};
