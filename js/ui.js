/* ui.js — komponen bersama: ikon, badge, tabel, modal/form, grafik SVG, toast, format */
'use strict';
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ic(n, c) {
  var b = (window.ICONS || {})[n];
  if (!b) { if (window.console) console.warn('Ikon hilang:', n); return ''; }
  return '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + b + '</svg>';
}
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tgl(s) { if (!s) return '-'; var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s)); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : esc(s); }
function tglJam(s) { var m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/.exec(String(s || '')); return m ? tgl(m[1]) + ', ' + m[2] : tgl(s); }
function rupiah(n) { return 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function angka(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function hariIni() { var d = new Date(), z = function (x) { return (x < 10 ? '0' : '') + x; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
function inisial(n) { var p = String(n || '?').trim().split(/\s+/); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); }

var BADGE_MAP = {
  success: 'Aktif Hadir Terverifikasi Selesai Terkirim Terdaftar Disetujui Lulus-seleksi Diterima-seleksi YA',
  info: 'Izin Berjalan Proses Diproses Ditelaah Kabupaten Provinsi Nasional Internasional Apresiasi Antri',
  warning: 'Menunggu Sakit Direncanakan Cadangan Pembinaan Ditindaklanjuti Baru-bk',
  danger: 'Alfa Ditolak Gagal Baru Diterima Tidak-Terdaftar',
  neutral: 'Lulus Mutasi Nonaktif Batal Dihentikan TIDAK Sekolah Kecamatan'
};
function badge(txt, tipe) {
  if (!tipe) { tipe = 'neutral'; Object.keys(BADGE_MAP).forEach(function (k) { if ((' ' + BADGE_MAP[k] + ' ').indexOf(' ' + txt + ' ') >= 0) tipe = k; }); }
  return '<span class="bdg bdg-' + tipe + '">' + esc(txt || '-') + '</span>';
}

/* ---------- toast ---------- */
var _tt;
function toast(msg, tipe) {
  var e = document.getElementById('toast'); if (!e) return;
  e.innerHTML = ic(tipe === 'error' ? 'error' : tipe === 'warn' ? 'warning' : 'check_circle', 'w-5 h-5 shrink-0') + '<span>' + esc(msg) + '</span>';
  e.className = 'toast show ' + (tipe || 'ok'); clearTimeout(_tt); _tt = setTimeout(function () { e.className = 'toast ' + (tipe || 'ok'); }, tipe === 'error' ? 5000 : 2600);
}
function pesanGalat(er) { return er && er.message ? er.message : 'Terjadi kesalahan.'; }

/* ---------- kerangka tampilan ---------- */
function kartu(isi, cls) { return '<div class="card ' + (cls || 'p-4 sm:p-5') + '">' + isi + '</div>'; }
function judulHal(judul, sub, aksi) {
  return '<div class="flex flex-wrap items-end justify-between gap-3 mb-4"><div><h1 class="text-headline-lg text-primary">' + esc(judul) + '</h1>' +
    (sub ? '<p class="text-body-md text-on-surface-variant mt-1">' + sub + '</p>' : '') + '</div><div class="flex flex-wrap gap-2">' + (aksi || '') + '</div></div>';
}
function btn(label, a, o) {
  o = o || {}; var cls = { gold: 'btn-gold', pri: 'btn-pri', out: 'btn-out', ghost: 'btn-ghost', danger: 'btn-danger' }[o.t || 'out'];
  return '<button type="button" class="btn ' + cls + (o.cls ? ' ' + o.cls : '') + '" data-a="' + a + '"' + (o.id ? ' data-id="' + esc(o.id) + '"' : '') + (o.dis ? ' disabled' : '') + '>' + (o.ik ? ic(o.ik, 'w-[18px] h-[18px]') : '') + (label ? '<span>' + label + '</span>' : '') + '</button>';
}
function kpi(label, nilai, ik, sub, warna) {
  return '<div class="card p-4 flex items-center gap-4"><div class="kpi-ik ' + (warna || '') + '">' + ic(ik, 'w-6 h-6') + '</div><div class="min-w-0"><div class="text-label-md text-on-surface-variant uppercase tracking-wide">' + esc(label) +
    '</div><div class="text-headline-md text-primary leading-tight">' + nilai + '</div>' + (sub ? '<div class="text-caption text-on-surface-variant">' + sub + '</div>' : '') + '</div></div>';
}
function kosong(ik, judul, sub) { return '<div class="py-10 text-center text-on-surface-variant"><div class="mx-auto mb-2 w-12 h-12 rounded-full bg-surface-container flex items-center justify-center">' + ic(ik || 'inbox', 'w-6 h-6') + '</div><div class="text-title-md text-on-surface">' + esc(judul) + '</div>' + (sub ? '<div class="text-body-md mt-1">' + esc(sub) + '</div>' : '') + '</div>'; }
function skel(jenis) {
  var b = function (c) { return '<div class="sk ' + c + '"></div>'; };
  if (jenis === 'tabel') return '<div class="card p-4 space-y-3">' + b('h-9 w-1/2') + [1, 2, 3, 4, 5, 6].map(function () { return b('h-8'); }).join('') + '</div>';
  if (jenis === 'dash') return '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">' + [1, 2, 3, 4].map(function () { return b('h-20 rounded-xl'); }).join('') + '</div><div class="grid lg:grid-cols-3 gap-4">' + b('h-64 rounded-xl lg:col-span-2') + b('h-64 rounded-xl') + '</div>';
  return '<div class="space-y-3">' + b('h-10 w-1/3') + b('h-40 rounded-xl') + b('h-40 rounded-xl') + '</div>';
}
function tabs(daftar, aktif, a) {
  return '<div class="tabs" role="tablist">' + daftar.map(function (t) { return '<button type="button" role="tab" class="tab' + (t.id === aktif ? ' on' : '') + '" data-a="' + a + '" data-id="' + t.id + '">' + (t.ik ? ic(t.ik, 'w-[18px] h-[18px]') : '') + esc(t.l) + '</button>'; }).join('') + '</div>';
}
function seg(daftar, aktif, a) {
  return '<div class="seg" role="group">' + daftar.map(function (t) { return '<button type="button" class="' + (t.id === aktif ? 'on ' : '') + (t.cls || '') + '" data-a="' + a + '" data-id="' + esc(t.id) + '">' + esc(t.l) + '</button>'; }).join('') + '</div>';
}
function progres(p, warna) { p = Math.max(0, Math.min(100, Number(p) || 0)); return '<div class="prog"><i style="width:' + p + '%' + (warna ? ';background:' + warna : '') + '"></i></div>'; }

/* ---------- tabel dengan cari, filter, paginasi (pembaruan sebagian, fokus input tetap) ---------- */
var Tabel = {
  reg: {}, st: {},
  buat: function (id, o) {
    this.reg[id] = o; var s = this.st[id] = this.st[id] || { q: '', f: {}, hal: 1 };
    var filt = (o.filter || []).map(function (f) {
      return '<select class="inp inp-sm w-auto min-w-[8rem]" data-tfilter="' + f.k + '" data-t="' + id + '" aria-label="' + esc(f.l) + '"><option value="">' + esc(f.l) + '</option>' +
        f.opsi.map(function (x) { var v = x.v != null ? x.v : x; return '<option value="' + esc(v) + '"' + (String(s.f[f.k]) === String(v) ? ' selected' : '') + '>' + esc(x.l != null ? x.l : x) + '</option>'; }).join('') + '</select>';
    }).join('');
    return '<div class="card overflow-hidden" data-tabel="' + id + '"><div class="p-3 sm:p-4 flex flex-wrap gap-2 items-center border-b border-border-default">' +
      (o.cari ? '<div class="relative flex-1 min-w-[180px]"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">' + ic('search', 'w-5 h-5') + '</span><input type="search" class="inp inp-sm pl-10" placeholder="' + esc(o.ph || 'Cari…') + '" value="' + esc(s.q) + '" data-tcari data-t="' + id + '" autocomplete="off"></div>' : '') +
      filt + (o.bar || '') + '</div><div class="overflow-x-auto"><table class="tbl"><thead><tr>' +
      o.kolom.map(function (c) { return '<th class="' + (c.cls || '') + '">' + esc(c.l) + '</th>'; }).join('') + '</tr></thead><tbody data-tbody>' + this.isi(id) + '</tbody></table></div><div data-tpager class="flex flex-wrap items-center justify-between gap-2 p-3 text-body-md text-on-surface-variant border-t border-border-default">' + this.pager(id) + '</div></div>';
  },
  saring: function (id) {
    var o = this.reg[id], s = this.st[id], q = s.q.toLowerCase().trim();
    return o.rows.filter(function (r) {
      for (var k in s.f) if (s.f[k] !== '' && String(r[k]) !== String(s.f[k])) return false;
      if (!q) return true;
      return (o.cari || []).some(function (c) { return String(r[c] == null ? '' : r[c]).toLowerCase().indexOf(q) >= 0; });
    });
  },
  isi: function (id) {
    var o = this.reg[id], s = this.st[id], per = o.per || 10, all = this.saring(id), maks = Math.max(1, Math.ceil(all.length / per));
    if (s.hal > maks) s.hal = maks;
    var rows = all.slice((s.hal - 1) * per, s.hal * per);
    if (!rows.length) return '<tr><td colspan="' + o.kolom.length + '">' + kosong('search_off', o.kosong || 'Tidak ada data', 'Ubah kata kunci atau filter pencarian.') + '</td></tr>';
    return rows.map(function (r) {
      return '<tr' + (o.klik ? ' class="klik" data-a="' + o.klik + '" data-id="' + esc(r.id) + '"' : '') + '>' + o.kolom.map(function (c) { return '<td class="' + (c.cls || '') + '">' + (c.f ? c.f(r) : esc(r[c.k])) + '</td>'; }).join('') + '</tr>';
    }).join('');
  },
  pager: function (id) {
    var o = this.reg[id], s = this.st[id], per = o.per || 10, n = this.saring(id).length, maks = Math.max(1, Math.ceil(n / per));
    var dari = n ? (s.hal - 1) * per + 1 : 0, ke = Math.min(n, s.hal * per), h = [], a = Math.max(1, s.hal - 2), z = Math.min(maks, a + 4); a = Math.max(1, z - 4);
    for (var i = a; i <= z; i++) h.push('<button type="button" class="pg' + (i === s.hal ? ' on' : '') + '" data-tpage="' + i + '" data-t="' + id + '">' + i + '</button>');
    return '<span>' + (n ? 'Menampilkan ' + dari + '–' + ke + ' dari ' + angka(n) : 'Tidak ada data') + '</span><div class="flex gap-1 items-center"><button type="button" class="pg" data-tpage="' + (s.hal - 1) + '" data-t="' + id + '"' + (s.hal <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ic('chevron_left', 'w-4 h-4') + '</button>' + h.join('') +
      '<button type="button" class="pg" data-tpage="' + (s.hal + 1) + '" data-t="' + id + '"' + (s.hal >= maks ? ' disabled' : '') + ' aria-label="Berikutnya">' + ic('chevron_right', 'w-4 h-4') + '</button></div>';
  },
  segar: function (id) {
    var w = document.querySelector('[data-tabel="' + id + '"]'); if (!w) return;
    w.querySelector('[data-tbody]').innerHTML = this.isi(id); w.querySelector('[data-tpager]').innerHTML = this.pager(id);
  }
};
document.addEventListener('input', debounce(function (e) { var t = e.target; if (t.matches && t.matches('[data-tcari]')) { var id = t.getAttribute('data-t'); Tabel.st[id].q = t.value; Tabel.st[id].hal = 1; Tabel.segar(id); } }, 200));
document.addEventListener('change', function (e) { var t = e.target; if (t.matches && t.matches('[data-tfilter]')) { var id = t.getAttribute('data-t'); Tabel.st[id].f[t.getAttribute('data-tfilter')] = t.value; Tabel.st[id].hal = 1; Tabel.segar(id); } });
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tpage]'); if (b && !b.disabled) { var id = b.getAttribute('data-t'); Tabel.st[id].hal = +b.getAttribute('data-tpage'); Tabel.segar(id); } });

/* ---------- modal & form ---------- */
var Modal = {
  buka: function (html, o) {
    o = o || {}; var w = document.getElementById('modal'); this._balik = document.activeElement;
    w.innerHTML = '<div class="mdl-bg" data-tutup></div><div class="mdl ' + (o.lebar || 'max-w-xl') + '" role="dialog" aria-modal="true">' + html + '</div>';
    w.className = 'on'; document.body.classList.add('no-scroll');
    var f = w.querySelector('input:not([type=hidden]),select,textarea,button.btn'); if (f && !o.tanpaFokus) setTimeout(function () { try { f.focus(); } catch (e) { } }, 30);
    this.onTutup = o.onTutup || null;
  },
  tutup: function () { var w = document.getElementById('modal'); w.className = ''; w.innerHTML = ''; document.body.classList.remove('no-scroll'); if (this.onTutup) { var f = this.onTutup; this.onTutup = null; f(); } try { this._balik && this._balik.focus(); } catch (e) { } },
  aktif: function () { return document.getElementById('modal').className === 'on'; }
};
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-tutup]')) Modal.tutup(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && Modal.aktif()) Modal.tutup(); });

/** Urut kelas alami: X-2 sebelum X-10, X sebelum XI sebelum XII. */
function urutKelas(a, b) {
  var pa = String(a || '').toLowerCase().split(/(\d+)/), pb = String(b || '').toLowerCase().split(/(\d+)/);
  for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
    var x = pa[i] === undefined ? '' : pa[i], y = pb[i] === undefined ? '' : pb[i];
    if (x === y) continue;
    if (i % 2 === 1) return Number(x) - Number(y);
    return x < y ? -1 : 1;
  }
  return 0;
}
function opsiHtml(opsi, nilai, kosongTeks) {
  return (kosongTeks != null ? '<option value="">' + esc(kosongTeks) + '</option>' : '') + opsi.map(function (x) { var v = x.v != null ? x.v : x; return '<option value="' + esc(v) + '"' + (String(nilai) === String(v) ? ' selected' : '') + '>' + esc(x.l != null ? x.l : x) + '</option>'; }).join('');
}
function medan(f, nilai) {
  var v = nilai[f.k] == null ? '' : nilai[f.k], id = 'f_' + f.k, req = f.wajib ? '<span class="text-error"> *</span>' : '', inp;
  if (f.t === 'textarea') inp = '<textarea class="inp" name="' + f.k + '" id="' + id + '" rows="' + (f.baris || 3) + '" placeholder="' + esc(f.ph || '') + '"' + (f.maks ? ' maxlength="' + f.maks + '"' : '') + '>' + esc(v) + '</textarea>';
  else if (f.t === 'select') inp = '<select class="inp" name="' + f.k + '" id="' + id + '">' + opsiHtml(f.opsi || [], v, f.wajib && !f.tanpaKosong ? 'Pilih…' : (f.tanpaKosong ? null : '—')) + '</select>';
  else if (f.t === 'siswaBanyak') inp = '<div class="spb" data-spb data-sudah="' + esc((f.sudah || []).join(',')) + '"><div class="sp-baris"><select class="inp sp-kls" data-spkelas aria-label="Kelas"><option value="">Semua kelas</option></select><input type="text" class="inp" placeholder="Cari nama / NIS (boleh dikosongkan)" autocomplete="off" data-spinput></div><div class="spb-aksi"><button type="button" class="btn btn-out" data-spsemua>Pilih semua yang tampil</button><button type="button" class="btn btn-out" data-spkosong>Kosongkan</button><span class="spb-hit" data-sphit aria-live="polite">0 dipilih</span></div><div class="spb-list" data-splist></div><div class="spb-chip" data-spchip></div><input type="hidden" name="' + f.k + '" value=""></div>';
  else if (f.t === 'siswa') inp = '<div class="sp" data-sp><div class="sp-baris"><select class="inp sp-kls" data-spkelas aria-label="Kelas"><option value="">Semua kelas</option></select><input type="text" class="inp" placeholder="Pilih kelas, lalu pilih nama — atau ketik nama / NIS" autocomplete="off" data-spinput value="' + esc(f.label || nilai['_' + f.k] || '') + '"></div><input type="hidden" name="' + f.k + '" value="' + esc(v) + '"><div class="sp-list hidden" data-splist></div></div>';
  else if (f.t === 'check') inp = '<label class="flex items-center gap-2 text-body-md"><input type="checkbox" name="' + f.k + '"' + (v === true || v === 'YA' ? ' checked' : '') + '> ' + esc(f.l) + '</label>';
  else inp = '<input class="inp" type="' + (f.t || 'text') + '" name="' + f.k + '" id="' + id + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '"' + (f.maks ? ' maxlength="' + f.maks + '"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') + (f.ro ? ' readonly' : '') + (f.t === 'password' ? ' autocomplete="new-password"' : '') + (f.t === 'tel' ? ' inputmode="tel"' : '') + '>';
  return '<div class="' + (f.span === 2 ? 'sm:col-span-2' : '') + '" data-f="' + f.k + '">' + (f.t === 'check' ? '' : '<label class="lbl" for="' + id + '">' + esc(f.l) + req + '</label>') + inp +
    (f.hint ? '<p class="text-caption text-on-surface-variant mt-1">' + f.hint + '</p>' : '') + '<p class="gal hidden" data-gal></p></div>';
}
var Form = {
  buka: function (o) {
    var nilai = o.nilai || {}, bagian = '';
    bagian = '<div class="grid sm:grid-cols-2 gap-x-4 gap-y-3">' + o.fields.map(function (f) { return f.t === 'judul' ? '<div class="sm:col-span-2 pt-1 text-label-lg text-primary border-b border-border-default pb-1">' + esc(f.l) + '</div>' : medan(f, nilai); }).join('') + '</div>';
    Modal.buka('<form novalidate autocomplete="off"><div class="mdl-h"><div><h2 class="text-headline-sm text-primary">' + esc(o.judul) + '</h2>' + (o.sub ? '<p class="text-body-md text-on-surface-variant">' + o.sub + '</p>' : '') + '</div><button type="button" class="ib" data-tutup aria-label="Tutup">' + ic('close', 'w-5 h-5') + '</button></div>' +
      '<div class="mdl-b">' + (o.atas || '') + bagian + '<p class="gal hidden mt-3" data-galum></p></div><div class="mdl-f">' + (o.hapus ? '<button type="button" class="btn btn-danger mr-auto" data-hapus>' + ic('delete', 'w-[18px] h-[18px]') + '<span>Hapus</span></button>' : '') +
      '<button type="button" class="btn btn-out" data-tutup>Batal</button><button type="submit" class="btn btn-pri">' + esc(o.tombol || 'Simpan') + '</button></div></form>', { lebar: o.lebar });
    var form = document.querySelector('#modal form');
    Form._pasangSiswa(form);
    Form._pasangSiswaBanyak(form);
    if (o.siap) o.siap(form);
    form.addEventListener('submit', function (e) { e.preventDefault(); Form._kirim(form, o); });
    if (o.hapus) form.querySelector('[data-hapus]').onclick = function () { Konfirm.tanya('Hapus data ini?', 'Data yang dihapus tidak dapat dikembalikan.', 'Hapus').then(function (y) { if (y) Form._jalan(form, o.hapus, 'Terhapus', o); }); };
  },
  ambil: function (form, fields) {
    var d = {};
    fields.forEach(function (f) { if (f.t === 'judul') return; var el = form.elements[f.k]; if (!el) return; d[f.k] = f.t === 'check' ? (el.checked ? 'YA' : 'TIDAK') : (typeof el.value === 'string' ? el.value.trim() : el.value); });
    return d;
  },
  _kirim: function (form, o) {
    var d = Form.ambil(form, o.fields), salah = false;
    form.querySelectorAll('[data-gal]').forEach(function (g) { g.classList.add('hidden'); });
    o.fields.forEach(function (f) { if (f.wajib && (d[f.k] === '' || d[f.k] == null)) { Form.galat(form, f.k, 'Wajib diisi'); salah = true; } });
    if (salah) { var p = form.querySelector('[data-gal]:not(.hidden)'); if (p) p.scrollIntoView({ block: 'center' }); return; }
    if (o.cek) { var m = o.cek(d); if (m) { Form.galatUmum(form, m); return; } }
    Form._jalan(form, function () { return o.simpan(d); }, o.pesan || 'Tersimpan', o);
  },
  _jalan: function (form, fn, pesan, o) {
    var b = form.querySelector('button[type=submit]'), tek = b.textContent; b.disabled = true; b.classList.add('busy'); b.textContent = 'Menyimpan…';
    Promise.resolve().then(fn).then(function (r) { Modal.tutup(); toast(r && r._pesan ? r._pesan : pesan === 'Terhapus' ? 'Data dihapus' : pesan); if (o.selesai) o.selesai(r); }, function (er) {
      b.disabled = false; b.classList.remove('busy'); b.textContent = tek;
      if (er && er.fields) Object.keys(er.fields).forEach(function (k) { Form.galat(form, k, er.fields[k]); });
      Form.galatUmum(form, pesanGalat(er));
    });
  },
  galat: function (form, k, m) { var w = form.querySelector('[data-f="' + k + '"] [data-gal]'); if (w) { w.textContent = m; w.classList.remove('hidden'); } },
  galatUmum: function (form, m) { var g = form.querySelector('[data-galum]'); g.textContent = m; g.classList.remove('hidden'); },
  /* Pemilih siswa bertingkat: pilih kelas → daftar nama muncul; atau ketik nama/NIS. Daftar dari data Admin (siswa.pilih), disaring lokal tanpa menunggu server. */
  _pasangSiswa: function (form) {
    form.querySelectorAll('[data-sp]').forEach(function (w) {
      var inp = w.querySelector('[data-spinput]'), hid = w.querySelector('input[type=hidden]'), list = w.querySelector('[data-splist]'), kel = w.querySelector('[data-spkelas]');
      var roster = null, gagalMuat = false;
      function teksKosong(t) { return '<div class="p-3 text-on-surface-variant text-body-md">' + t + '</div>'; }
      function isiKelas() {
        var n = {}; roster.forEach(function (r) { n[r.kelas || '-'] = (n[r.kelas || '-'] || 0) + 1; });
        kel.innerHTML = '<option value="">Semua kelas</option>' + Object.keys(n).sort(urutKelas).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + ' (' + n[k] + ')</option>'; }).join('');
      }
      function tampil() {
        if (roster === null) { list.innerHTML = teksKosong(gagalMuat ? 'Daftar kelas gagal dimuat. Ketik nama atau NIS untuk mencari.' : 'Memuat daftar siswa…'); list.classList.remove('hidden'); return; }
        var k = kel.value, q = inp.value.trim().toLowerCase();
        if (!k && q.length < 2) { list.innerHTML = teksKosong('Pilih kelas, atau ketik minimal 2 huruf nama / NIS.'); list.classList.remove('hidden'); return; }
        var rows = roster.filter(function (r) { return (!k || (r.kelas || '-') === k) && (!q || r.nama.toLowerCase().indexOf(q) >= 0 || r.nis.indexOf(q) >= 0); }), total = rows.length;
        rows = rows.slice(0, 80);
        list.innerHTML = rows.length ? rows.map(function (r) { return '<button type="button" class="sp-i" data-id="' + esc(r.id) + '" data-n="' + esc(r.nama + ' — ' + r.kelas) + '"><b>' + esc(r.nama) + '</b><span>' + esc(r.kelas) + ' · NIS ' + esc(r.nis) + '</span></button>'; }).join('') + (total > rows.length ? teksKosong('Menampilkan ' + rows.length + ' dari ' + total + ' siswa. Pilih kelas atau ketik nama untuk mempersempit.') : '') : teksKosong('Siswa tidak ditemukan' + (k ? ' di kelas ' + esc(k) : '') + '.');
        list.classList.remove('hidden');
      }
      function cariServer() {   /* cadangan bila daftar kelas gagal dimuat */
        var q = inp.value.trim(); if (q.length < 2) { list.classList.add('hidden'); return; }
        R('siswa.cari', { q: q }).then(function (rows) {
          list.innerHTML = rows.length ? rows.map(function (r) { return '<button type="button" class="sp-i" data-id="' + esc(r.id) + '" data-n="' + esc(r.nama + ' — ' + r.kelas) + '"><b>' + esc(r.nama) + '</b><span>' + esc(r.kelas) + ' · NIS ' + esc(r.nis) + '</span></button>'; }).join('') : teksKosong('Siswa tidak ditemukan');
          list.classList.remove('hidden');
        }, function () { list.classList.add('hidden'); });
      }
      var cariServerTunda = debounce(cariServer, 250);
      /* daftar dari cache (instan) lalu segarkan di latar */
      var tersimpan = Data.c[Data.kunci('siswa.pilih', {})];
      if (tersimpan && tersimpan.d) { roster = tersimpan.d; isiKelas(); }
      Q('siswa.pilih', {}, { ttl: 300000 }).then(function (d) { if (!d) return; var pertama = roster === null; roster = d; var kv = kel.value; isiKelas(); kel.value = kv; if (pertama && document.activeElement === inp) tampil(); }, function () { if (roster === null) { gagalMuat = true; kel.disabled = true; } });
      kel.addEventListener('change', function () { hid.value = ''; inp.value = ''; tampil(); inp.focus(); });
      inp.addEventListener('input', function () { hid.value = ''; gagalMuat && roster === null ? cariServerTunda() : tampil(); });
      inp.addEventListener('focus', function () { if (!hid.value) (gagalMuat && roster === null) ? cariServer() : tampil(); });
      list.addEventListener('click', function (e) { var b = e.target.closest('.sp-i'); if (!b) return; hid.value = b.getAttribute('data-id'); inp.value = b.getAttribute('data-n'); list.classList.add('hidden'); });
      var luar = function (e) { if (!document.body.contains(w)) { document.removeEventListener('mousedown', luar); return; } if (!w.contains(e.target)) list.classList.add('hidden'); };
      document.addEventListener('mousedown', luar);
    });
  },
  /* Pilih banyak siswa: pilih kelas → centang beberapa nama (boleh pindah kelas) → nilai tersimpan sebagai "id1,id2,…" di input tersembunyi. */
  _pasangSiswaBanyak: function (form) {
    form.querySelectorAll('[data-spb]').forEach(function (w) {
      var kel = w.querySelector('[data-spkelas]'), inp = w.querySelector('[data-spinput]'), list = w.querySelector('[data-splist]'), chip = w.querySelector('[data-spchip]'), hit = w.querySelector('[data-sphit]'), hid = w.querySelector('input[type=hidden]');
      var sudah = {}; (w.getAttribute('data-sudah') || '').split(',').forEach(function (x) { if (x) sudah[x] = 1; });
      var roster = null, gagal = false, info = {}, urut = [], MAKS = 200, TAMPIL = 150;
      function ket(t) { return '<div class="p-3 text-on-surface-variant text-body-md">' + t + '</div>'; }
      function isiKelas() {
        var n = {}; roster.forEach(function (r) { n[r.kelas || '-'] = (n[r.kelas || '-'] || 0) + 1; });
        kel.innerHTML = '<option value="">Semua kelas</option>' + Object.keys(n).sort(urutKelas).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + ' (' + n[k] + ')</option>'; }).join('');
      }
      function tersaring() {
        var k = kel.value, q = inp.value.trim().toLowerCase();
        if (!k && q.length < 2) return null;
        return roster.filter(function (r) { return (!k || (r.kelas || '-') === k) && (!q || r.nama.toLowerCase().indexOf(q) >= 0 || r.nis.indexOf(q) >= 0); });
      }
      function terpilih(id) { return urut.indexOf(id) >= 0; }
      function simpanNilai() { hid.value = urut.join(','); hit.textContent = urut.length + ' dipilih'; chip.innerHTML = urut.map(function (id) { var r = info[id] || {}; return '<span class="spb-c">' + esc((r.nama || id) + (r.kelas ? ' · ' + r.kelas : '')) + '<button type="button" data-x="' + esc(id) + '" aria-label="Hapus ' + esc(r.nama || '') + ' dari pilihan">×</button></span>'; }).join(''); }
      function gambar() {
        if (roster === null) { list.innerHTML = ket(gagal ? 'Daftar siswa gagal dimuat. Tutup formulir lalu coba lagi.' : 'Memuat daftar siswa…'); return; }
        var rows = tersaring();
        if (rows === null) { list.innerHTML = ket('Pilih kelas, atau ketik minimal 2 huruf nama / NIS.'); return; }
        var total = rows.length; rows = rows.slice(0, TAMPIL);
        list.innerHTML = rows.length ? rows.map(function (r) {
          var off = !!sudah[r.id];
          return '<label class="spb-i' + (off ? ' off' : '') + '"><input type="checkbox" data-id="' + esc(r.id) + '"' + (terpilih(r.id) ? ' checked' : '') + (off ? ' disabled' : '') + '><span><b>' + esc(r.nama) + '</b><span>' + esc(r.kelas) + ' · NIS ' + esc(r.nis) + (off ? ' · sudah terdaftar' : '') + '</span></span></label>';
        }).join('') + (total > rows.length ? ket('Menampilkan ' + rows.length + ' dari ' + total + '. Persempit dengan memilih kelas atau mengetik nama.') : '') : ket('Siswa tidak ditemukan');
      }
      function tambah(r) { if (!terpilih(r.id) && !sudah[r.id] && urut.length < MAKS) { urut.push(r.id); info[r.id] = r; } }
      function hapus(id) { var i = urut.indexOf(id); if (i >= 0) urut.splice(i, 1); }
      var tersimpan = Data.c[Data.kunci('siswa.pilih', {})];
      if (tersimpan && tersimpan.d) { roster = tersimpan.d; isiKelas(); }
      Q('siswa.pilih', {}, { ttl: 300000 }).then(function (d) { if (!d) return; roster = d; var kv = kel.value; isiKelas(); kel.value = kv; gambar(); }, function () { if (roster === null) { gagal = true; kel.disabled = true; gambar(); } });
      kel.addEventListener('change', gambar);
      inp.addEventListener('input', gambar);
      list.addEventListener('change', function (e) {
        var c = e.target.closest('input[type=checkbox]'); if (!c) return; var id = c.getAttribute('data-id'), r = roster.filter(function (x) { return x.id === id; })[0];
        if (c.checked) { if (urut.length >= MAKS) { c.checked = false; toast('Maksimal ' + MAKS + ' siswa sekali simpan', 'error'); return; } tambah(r); } else hapus(id);
        simpanNilai();
      });
      w.querySelector('[data-spsemua]').addEventListener('click', function () {
        var rows = tersaring(); if (rows === null) { toast('Pilih kelas dulu, atau ketik nama untuk menyaring'); return; }
        rows.forEach(tambah); if (urut.length >= MAKS) toast('Maksimal ' + MAKS + ' siswa sekali simpan'); simpanNilai(); gambar();
      });
      w.querySelector('[data-spkosong]').addEventListener('click', function () { urut = []; simpanNilai(); gambar(); });
      chip.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; hapus(b.getAttribute('data-x')); simpanNilai(); gambar(); });
      simpanNilai(); gambar();
    });
  }
};
var Konfirm = {
  tanya: function (judul, isi, ya, tipe) {
    return new Promise(function (ok) {
      Modal.buka('<div class="mdl-b pt-6 text-center"><div class="mx-auto mb-3 w-12 h-12 rounded-full ' + (tipe === 'pri' ? 'bg-primary-fixed text-primary' : 'bg-status-danger-bg text-status-danger-text') + ' flex items-center justify-center">' + ic(tipe === 'pri' ? 'help' : 'warning', 'w-6 h-6') + '</div><h2 class="text-headline-sm text-primary">' + esc(judul) + '</h2><p class="text-body-md text-on-surface-variant mt-1">' + esc(isi || '') + '</p></div><div class="mdl-f justify-center"><button type="button" class="btn btn-out" data-k="0">Batal</button><button type="button" class="btn ' + (tipe === 'pri' ? 'btn-pri' : 'btn-danger') + '" data-k="1">' + esc(ya || 'Ya') + '</button></div>', { lebar: 'max-w-sm' });
      var w = document.getElementById('modal'), sel = false;
      w.onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) { sel = true; w.onclick = null; Modal.onTutup = null; Modal.tutup(); ok(b.getAttribute('data-k') === '1'); } };
      Modal.onTutup = function () { if (!sel) ok(false); };
    });
  }
};

/* ---------- unduh berkas base64 ---------- */
function unduh(f) {
  var bin = atob(f.base64), n = bin.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([u], { type: f.mime || 'application/octet-stream' })), a = document.createElement('a');
  a.href = url; a.download = f.nama || 'berkas'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}
function bacaBerkas(file, maks) {
  return new Promise(function (ok, gagal) {
    if (!file) return gagal(new Error('Pilih berkas dulu.'));
    if (file.size > (maks || 5 * 1048576)) return gagal(new Error('Ukuran berkas maksimal ' + Math.round((maks || 5 * 1048576) / 1048576) + ' MB.'));
    var r = new FileReader(); r.onload = function () { ok({ nama: file.name, mime: file.type, base: String(r.result).split(',')[1] }); }; r.onerror = function () { gagal(new Error('Gagal membaca berkas.')); }; r.readAsDataURL(file);
  });
}
function csvUnduh(nama, baris) {
  var t = baris.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n;]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
}
function csvParse(txt) {
  var rows = [], r = [], c = '', q = false, sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  txt = txt.replace(/^\ufeff/, '');
  for (var i = 0; i < txt.length; i++) {
    var ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true; else if (ch === sep) { r.push(c); c = ''; } else if (ch === '\n') { r.push(c); rows.push(r); r = []; c = ''; } else if (ch !== '\r') c += ch;
  }
  if (c !== '' || r.length) { r.push(c); rows.push(r); }
  return rows.filter(function (x) { return x.join('').trim() !== ''; });
}

/* ---------- grafik SVG ---------- */
var Chart = {
  maks: function (v) { var m = Math.max.apply(null, v.concat([1])), p = Math.pow(10, Math.floor(Math.log10(m))), n = m / p; return Math.max(4, Math.ceil((n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p / 4) * 4); },
  garis: function (labels, seri) {
    var W = 560, H = 220, L = 34, B = 26, T0 = 10, R0 = 10, all = [].concat.apply([], seri.map(function (s) { return s.data; })), mx = this.maks(all), pw = W - L - R0, ph = H - B - T0, n = labels.length, g = '';
    for (var i = 0; i <= 4; i++) { var y = T0 + ph - ph * i / 4; g += '<line x1="' + L + '" x2="' + (W - R0) + '" y1="' + y + '" y2="' + y + '" class="gr"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="gt">' + Math.round(mx * i / 4) + '</text>'; }
    var x = function (i) { return L + (n > 1 ? pw * i / (n - 1) : pw / 2); }, yy = function (v) { return T0 + ph - ph * v / mx; };
    labels.forEach(function (l, i) { g += '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle" class="gt">' + esc(l) + '</text>'; });
    seri.forEach(function (s) {
      var pts = s.data.map(function (v, i) { return x(i) + ',' + yy(v); }).join(' ');
      g += '<polyline points="' + pts + '" fill="none" stroke="' + s.warna + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + s.data.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + yy(v) + '" r="3.5" fill="#fff" stroke="' + s.warna + '" stroke-width="2"><title>' + esc(s.nama) + ' ' + esc(labels[i]) + ': ' + v + '</title></circle>'; }).join('');
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="w-full h-auto" role="img">' + g + '</svg>';
  },
  batang: function (labels, seri) {
    var W = 560, H = 220, L = 34, B = 26, T0 = 10, R0 = 10, all = [].concat.apply([], seri.map(function (s) { return s.data; })), mx = this.maks(all), pw = W - L - R0, ph = H - B - T0, n = labels.length, g = '', gw = pw / n, bw = Math.min(26, gw / (seri.length + 1));
    for (var i = 0; i <= 4; i++) { var y = T0 + ph - ph * i / 4; g += '<line x1="' + L + '" x2="' + (W - R0) + '" y1="' + y + '" y2="' + y + '" class="gr"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="gt">' + Math.round(mx * i / 4) + '</text>'; }
    labels.forEach(function (l, i) {
      var cx = L + gw * i + gw / 2; g += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" class="gt">' + esc(l) + '</text>';
      seri.forEach(function (s, j) { var h = ph * s.data[i] / mx, x0 = cx - bw * seri.length / 2 + bw * j; g += '<rect x="' + x0 + '" y="' + (T0 + ph - h) + '" width="' + (bw - 2) + '" height="' + h + '" rx="3" fill="' + s.warna + '"><title>' + esc(s.nama) + ' ' + esc(l) + ': ' + s.data[i] + '</title></rect>'; });
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="w-full h-auto" role="img">' + g + '</svg>';
  },
  donat: function (irisan, tengah) {
    var tot = irisan.reduce(function (a, s) { return a + s.v; }, 0), r = 15.9155, off = 25, g = '';
    if (!tot) g = '<circle cx="21" cy="21" r="' + r + '" fill="none" stroke="#e0e3e6" stroke-width="5"/>';
    irisan.forEach(function (s) { var p = s.v / tot * 100; if (!p) return; g += '<circle cx="21" cy="21" r="' + r + '" fill="none" stroke="' + s.warna + '" stroke-width="5" stroke-dasharray="' + p + ' ' + (100 - p) + '" stroke-dashoffset="' + off + '"><title>' + esc(s.l) + ': ' + s.v + '</title></circle>'; off -= p; });
    return '<svg viewBox="0 0 42 42" class="w-full h-auto max-w-[200px] mx-auto" role="img">' + g + '<text x="21" y="22" text-anchor="middle" class="font-bold" style="font-size:7px;fill:#022448">' + esc(tengah == null ? tot : tengah) + '</text><text x="21" y="27.5" text-anchor="middle" style="font-size:3px;fill:#43474e">total</text></svg>';
  },
  legenda: function (it) { return '<div class="flex flex-wrap gap-x-4 gap-y-1 text-label-md text-on-surface-variant">' + it.map(function (s) { return '<span class="inline-flex items-center gap-1.5"><i class="w-2.5 h-2.5 rounded-sm inline-block" style="background:' + s.warna + '"></i>' + esc(s.l || s.nama) + (s.v != null ? ' <b class="text-on-surface">' + s.v + '</b>' : '') + '</span>'; }).join('') + '</div>'; }
};
var WARNA = ['#022448', '#feae2c', '#455f87', '#a7c1ee', '#7a5a14', '#8aa4cf'];
