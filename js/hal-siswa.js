/* hal-siswa.js — Portal Siswa (ramah ponsel): Beranda, Ekskul, Apresiasi, Lapor TPPK, Profil */
'use strict';
var DASH_SISWA = [['dash.siswa', {}]];
function cincinPoin(poin, target) {
  var p = Math.max(0, Math.min(1, (+poin || 0) / (+target || 100))), r = 54, k = 2 * Math.PI * r;
  return '<div class="relative w-36 h-36 shrink-0"><svg viewBox="0 0 128 128" class="w-36 h-36 -rotate-90" role="img" aria-label="Poin apresiasi ' + poin + ' dari ' + target + '"><circle cx="64" cy="64" r="' + r + '" fill="none" stroke="#e6e8eb" stroke-width="12"/><circle cx="64" cy="64" r="' + r + '" fill="none" stroke="#feae2c" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (k * p).toFixed(1) + ' ' + k.toFixed(1) + '"/></svg>' +
    '<div class="absolute inset-0 flex flex-col items-center justify-center"><div class="text-headline-lg text-primary leading-none">' + esc(poin) + '</div><div class="text-caption text-on-surface-variant">dari ' + esc(target) + ' poin</div></div></div>';
}
function jadwalItem(j) {
  return '<li class="flex gap-3 py-3 border-b border-border-default last:border-0"><div class="w-12 shrink-0 rounded-lg bg-surface-container-low text-center py-1"><div class="text-label-md text-on-surface-variant">' + esc(BLN[+String(j.tanggal).slice(5, 7) - 1] || '') + '</div><div class="text-title-md text-primary leading-tight">' + esc(+String(j.tanggal).slice(8, 10) || '') + '</div></div><div class="min-w-0"><div class="text-title-md text-on-surface">' + esc(j.kegiatan) + '</div><div class="text-body-md text-on-surface-variant">' + esc([j.jam, j.tempat].filter(Boolean).join(' · ')) + '</div></div></li>';
}
function ekskulItem(e) {
  return '<li class="flex items-center gap-3 py-3 border-b border-border-default last:border-0"><div class="kpi-ik k1">' + ic('sports_soccer', 'w-6 h-6') + '</div><div class="min-w-0"><div class="text-title-md text-on-surface">' + esc(e.nama) + '</div><div class="text-body-md text-on-surface-variant">' + esc([e.hari, e.jam, e.tempat].filter(Boolean).join(' · ') || 'Jadwal belum diisi') + '</div></div></li>';
}
function apresItem(a) {
  return '<li class="py-3 border-b border-border-default last:border-0 flex gap-3"><div class="kpi-ik k2">' + ic('star', 'w-5 h-5') + '</div><div class="min-w-0 flex-1"><div class="flex justify-between gap-2"><div class="text-title-md text-on-surface">' + esc(a.kategori || 'Apresiasi') + '</div><div class="text-title-md text-primary whitespace-nowrap">+' + esc(a.poin || 0) + '</div></div><div class="text-body-md text-on-surface-variant">' + esc(a.uraian) + '</div><div class="text-caption text-on-surface-variant">' + tgl(a.tanggal) + '</div></div></li>';
}
function kosongKecil(t) { return '<p class="py-6 text-center text-body-md text-on-surface-variant">' + esc(t) + '</p>'; }

Router.daftar('s-beranda', {
  judul: 'Beranda', skel: 'umum', roles: ['SISWA'], bebas: true, muat: function () { return DASH_SISWA; },
  render: function (ctx) {
    ctx.aksi = { lapor: function () { Router.ke('s-lapor'); }, semuaEkskul: function () { Router.ke('s-ekskul'); }, semuaApres: function () { Router.ke('s-apresiasi'); } };
    return semua(this.muat()).then(function (h) {
      var d = h[0], s = d.siswa;
      return '<div class="mb-4"><p class="text-body-md text-on-surface-variant">Halo,</p><h1 class="text-headline-lg text-primary">' + esc(s.nama) + '</h1><p class="text-body-md text-on-surface-variant">Kelas ' + esc(s.kelas) + '</p></div>' +
        kartu('<div class="flex items-center gap-5">' + cincinPoin(d.poinApresiasi, d.target) + '<div><div class="text-title-md text-primary">Poin Apresiasi</div><p class="text-body-md text-on-surface-variant mt-1">Kumpulan poin dari sikap dan prestasi positifmu. Terus pertahankan!</p></div></div>', 'p-4 mb-4') +
        kartu('<div class="flex items-center justify-between mb-1"><h2 class="text-title-md text-primary">Ekskul Saya</h2><button class="btn btn-ghost btn-sm" data-a="semuaEkskul">Lihat semua</button></div>' + (d.ekskul.length ? '<ul>' + d.ekskul.slice(0, 3).map(ekskulItem).join('') + '</ul>' : kosongKecil('Kamu belum terdaftar di ekstrakurikuler.')), 'p-4 mb-4') +
        kartu('<h2 class="text-title-md text-primary mb-1">Jadwal & Kegiatan Mendatang</h2>' + (d.jadwal.length ? '<ul>' + d.jadwal.slice(0, 5).map(jadwalItem).join('') + '</ul>' : kosongKecil('Belum ada kegiatan mendatang.')), 'p-4 mb-4') +
        '<div class="rounded-xl bg-primary text-white p-5 flex items-center gap-4"><div class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">' + ic('shield', 'w-6 h-6') + '</div><div class="flex-1 min-w-0"><div class="text-title-md">Lapor ke TPPK</div><div class="text-body-md text-white/80">Melihat atau mengalami kekerasan? Laporkan dengan aman. Identitasmu dapat dirahasiakan.</div></div><button class="btn btn-gold shrink-0" data-a="lapor">Lapor</button></div>';
    });
  }
});

Router.daftar('s-ekskul', {
  judul: 'Ekskul', skel: 'umum', roles: ['SISWA'], bebas: true, muat: function () { return DASH_SISWA; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var d = h[0];
      return judulHal('Ekstrakurikuler', 'Kegiatan yang kamu ikuti') + kartu(d.ekskul.length ? '<ul>' + d.ekskul.map(ekskulItem).join('') + '</ul>' : kosong('sports_soccer', 'Belum ada ekskul', 'Tanyakan pendaftaran ekskul kepada wali kelas atau pembina.'), 'p-4 mb-4') +
        kartu('<h2 class="text-title-md text-primary mb-1">Kegiatan Mendatang</h2>' + (d.jadwal.length ? '<ul>' + d.jadwal.map(jadwalItem).join('') + '</ul>' : kosongKecil('Belum ada kegiatan mendatang.')), 'p-4');
    });
  }
});

Router.daftar('s-apresiasi', {
  judul: 'Apresiasi', skel: 'umum', roles: ['SISWA'], bebas: true, muat: function () { return DASH_SISWA; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var d = h[0];
      return judulHal('Apresiasi & Prestasi', 'Catatan positif dan capaianmu') + kartu('<div class="flex items-center gap-5">' + cincinPoin(d.poinApresiasi, d.target) + '<div class="text-body-md text-on-surface-variant">Poin bertambah setiap kali kamu menunjukkan sikap positif atau meraih prestasi.</div></div>', 'p-4 mb-4') +
        kartu('<h2 class="text-title-md text-primary mb-1">Riwayat Apresiasi</h2>' + (d.apresiasi.length ? '<ul>' + d.apresiasi.map(apresItem).join('') + '</ul>' : kosongKecil('Belum ada catatan apresiasi.')), 'p-4 mb-4') +
        kartu('<h2 class="text-title-md text-primary mb-1">Prestasi</h2>' + (d.prestasi.length ? '<ul>' + d.prestasi.map(function (p) { return '<li class="py-3 border-b border-border-default last:border-0 flex gap-3"><div class="kpi-ik k3">' + ic('emoji_events', 'w-5 h-5') + '</div><div><div class="text-title-md text-on-surface">' + esc(p.nama_lomba) + '</div><div class="text-body-md text-on-surface-variant">' + esc([p.peringkat, p.tingkat].filter(Boolean).join(' · ')) + ' · ' + tgl(p.tanggal) + '</div></div></li>'; }).join('') + '</ul>' : kosongKecil('Belum ada prestasi tercatat.')), 'p-4');
    });
  }
});

Router.daftar('s-lapor', {
  judul: 'Lapor TPPK', skel: 'umum', roles: ['SISWA'], bebas: true, muat: function () { return [['tppk.referensi', {}]]; },
  render: function (ctx) {
    return semua(this.muat()).then(function (h) {
      var ref = h[0];
      ctx.aksi = {
        buat: function () {
          Form.buka({ judul: 'Laporan ke TPPK', sub: 'Laporanmu dibaca oleh Tim Pencegahan dan Penanganan Kekerasan secara rahasia.', lebar: 'max-w-xl', tombol: 'Kirim laporan',
            fields: [{ k: 'kategori', l: 'Jenis kejadian', t: 'select', opsi: ref.kategori, wajib: true, span: 2 }, { k: 'kronologi', l: 'Ceritakan kejadiannya', t: 'textarea', baris: 5, wajib: true, span: 2, maks: 2000, hint: 'Minimal 15 karakter. Jelaskan apa yang terjadi, kapan, dan siapa yang terlibat bila kamu tahu.' },
              { k: 'lokasi', l: 'Lokasi kejadian', span: 2 }, { k: 'tanggal_kejadian', l: 'Tanggal kejadian', t: 'date' }, { k: 'terlapor', l: 'Pihak yang terlibat (opsional)' }, { k: 'anonim', l: 'Rahasiakan identitas saya dari pembaca laporan', t: 'check' }],
            nilai: { tanggal_kejadian: hariIni(), anonim: 'YA' },
            simpan: function (d) {
              d.anonim = d.anonim === 'YA';
              return T('tppk.lapor', d).then(function (r) {
                setTimeout(function () { bukaInfo('Laporan terkirim', '<p class="text-body-md mb-3">Simpan kode dan tiket ini untuk memantau status laporanmu. <b>Tiket tidak dapat ditampilkan lagi.</b></p><div class="rounded-lg bg-surface-container-low p-4 space-y-2 text-center"><div><div class="text-label-md text-on-surface-variant uppercase">Kode</div><div class="font-mono text-headline-sm select-all">' + esc(r.kode) + '</div></div><div><div class="text-label-md text-on-surface-variant uppercase">Tiket</div><div class="font-mono text-headline-sm select-all">' + esc(r.tiket) + '</div></div></div>'); }, 250);
                return r;
              });
            }, pesan: 'Laporan diterima' });
        },
        lacak: function () {
          Form.buka({ judul: 'Lacak Laporan', fields: [{ k: 'kode', l: 'Kode laporan', wajib: true }, { k: 'tiket', l: 'Tiket', wajib: true }], tombol: 'Cek status', lebar: 'max-w-md',
            simpan: function (d) { return R('tppk.lacak', { kode: d.kode, tiket: d.tiket }).then(function (r) { setTimeout(function () { bukaInfo('Status laporan', barisInfo('Kode', esc(r.kode)) + barisInfo('Jenis', esc(r.kategori)) + barisInfo('Status', badge(r.status)) + barisInfo('Diperbarui', tglJam(r.diperbarui)) + (r.tahap ? '<p class="text-body-md text-on-surface-variant mt-3">' + esc(r.tahap) + '</p>' : '')); }, 250); return r; }); } });
        }
      };
      return judulHal('Lapor ke TPPK', 'Tempat aman untuk melaporkan perundungan dan kekerasan') +
        '<div class="rounded-xl bg-primary text-white p-5 mb-4"><div class="flex items-center gap-3 mb-2">' + ic('shield', 'w-7 h-7') + '<div class="text-title-md">Kamu tidak sendirian</div></div><p class="text-body-md text-white/85 mb-4">Setiap laporan ditangani rahasia oleh Tim TPPK. Kamu boleh memilih agar identitasmu tidak dibaca oleh pihak lain.</p><button class="btn btn-gold" data-a="buat">' + ic('add', 'w-[18px] h-[18px]') + '<span>Buat laporan</span></button></div>' +
        kartu('<div class="flex items-center gap-3">' + ic('search', 'w-6 h-6 text-primary shrink-0') + '<div class="flex-1"><div class="text-title-md text-primary">Sudah pernah melapor?</div><div class="text-body-md text-on-surface-variant">Cek perkembangan dengan kode dan tiketmu.</div></div><button class="btn btn-out btn-sm" data-a="lacak">Lacak</button></div>', 'p-4 mb-4') +
        kartu('<h2 class="text-title-md text-primary mb-2">Jenis kejadian yang dapat dilaporkan</h2><ul class="space-y-1.5 text-body-md text-on-surface-variant">' + ref.kategori.map(function (k) { return '<li class="flex gap-2">' + ic('check_circle', 'w-5 h-5 text-primary shrink-0') + '<span>' + esc(k) + '</span></li>'; }).join('') + '</ul>', 'p-4');
    });
  }
});

Router.daftar('s-profil', {
  judul: 'Profil', skel: 'umum', roles: ['SISWA'], bebas: true, muat: function () { return DASH_SISWA; },
  render: function (ctx) {
    ctx.aksi = { keluar: function () { Aksi.shell('keluar'); }, pasang: function () { Aksi.shell('pasang'); } };
    return semua(this.muat()).then(function (h) {
      var s = h[0].siswa;
      return judulHal('Profil') + kartu('<div class="flex items-center gap-4 mb-3"><div class="ava">' + esc(inisial(s.nama)) + '</div><div><div class="text-title-md text-primary">' + esc(s.nama) + '</div><div class="text-body-md text-on-surface-variant">Siswa</div></div></div>' + barisInfo('NIS', esc(s.nis)) + barisInfo('Kelas', esc(s.kelas)) + barisInfo('Sekolah', esc((ctx.boot.sekolah || {}).nama || '')), 'p-4 mb-4') +
        kartu('<p class="text-body-md text-on-surface-variant mb-3">Perubahan data diri dilakukan melalui wali kelas atau operator sekolah.</p><div class="flex flex-wrap gap-2"><button class="btn btn-out btn-pasang hidden" data-a="pasang">' + ic('install_mobile', 'w-[18px] h-[18px]') + '<span>Pasang aplikasi</span></button><button class="btn btn-danger" data-a="keluar">Keluar</button></div>', 'p-4');
    });
  }
});
