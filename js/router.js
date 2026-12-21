/* router.js — router hash instan + kerangka (sidebar, header, bel, menu pengguna) */
'use strict';
var Halaman = {}, HST = {};
var Router = {
  seq: 0, aksi: {}, rute: { id: '', sub: '', q: {} }, _skelT: null, tgs: 0,
  daftar: function (id, def) { Halaman[id] = def; },
  baca: function () {
    var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?'), q = {}, p = qi >= 0 ? h.slice(0, qi) : h;
    if (qi >= 0) h.slice(qi + 1).split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
    var seg = p.split('/'); return { id: seg[0] || '', sub: seg[1] ? decodeURIComponent(seg[1]) : '', q: q };
  },
  awal: function () { return Sesi.me && Sesi.me.role === 'SISWA' ? 's-beranda' : 'dashboard'; },
  boleh: function (id) {
    var d = Halaman[id]; if (!d || !Sesi.me) return false;
    if (d.roles && d.roles.indexOf(Sesi.me.role) < 0) return false;
    if (Sesi.me.role !== 'SISWA' && !d.bebas) { var m = (Sesi.boot && Sesi.boot.menu) || []; if (!m.some(function (x) { return x.id === id; })) return false; }
    return true;
  },
  ke: function (id, sub, q) { var h = '#/' + id + (sub ? '/' + encodeURIComponent(sub) : '') + (q ? '?' + Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&') : ''); if (location.hash === h) this.tampilkan(); else location.hash = h; },
  tampilkan: function () {
    var r = this.baca();
    if (!this.boleh(r.id)) { var a = this.awal(); if (r.id !== a) { location.replace('#/' + a); return; } r.id = a; }
    this.rute = r; this.render(false); Shell.tandai(r.id);
  },
  render: function (diam) {
    var self = this, r = this.rute, def = Halaman[r.id], isi = document.getElementById('isi');
    if (!def) return;
    if (diam) { var ae = document.activeElement; if (ae && isi.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return; if (Modal.aktif()) return; }
    var seq = ++this.seq, st = HST[r.id] = HST[r.id] || {};
    var ctx = { id: r.id, sub: r.sub, q: r.q, st: st, me: Sesi.me, boot: Sesi.boot, aksi: {}, _nanti: [], basi: function () { return seq !== self.seq; }, nanti: function (f) { this._nanti.push(f); } };
    document.title = (def.judul || 'SIP-Kesiswaan') + ' · SIP-Kesiswaan';
    clearTimeout(this._skelT);
    if (!diam) {
      isi.classList.remove('meredup'); var ada = isi.firstElementChild && isi.firstElementChild.getAttribute('data-hal') === r.id;
      if (!ada) this._skelT = setTimeout(function () { if (!ctx.basi()) isi.innerHTML = skel(def.skel || 'umum'); }, 90);
      else isi.classList.add('meredup');
    }
    window.scrollTo && !diam && window.scrollTo(0, 0);
    var y = window.scrollY;
    Promise.resolve().then(function () { return def.render(ctx); }).then(function (html) {
      if (ctx.basi()) return;
      clearTimeout(self._skelT);
      isi.classList.remove('meredup');
      isi.innerHTML = '<div data-hal="' + r.id + '" class="' + (diam ? '' : 'hal-masuk') + '">' + html + '</div>';
      self.aksi = ctx.aksi; ctx._nanti.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
      if (diam) window.scrollTo(0, y);
      Shell.badge();
    }, function (er) {
      if (ctx.basi()) return;
      clearTimeout(self._skelT); isi.classList.remove('meredup');
      isi.innerHTML = '<div data-hal="' + r.id + '">' + kartu(kosong('cloud_off', 'Data tidak dapat dimuat', pesanGalat(er)) + '<div class="text-center pb-4"><button class="btn btn-pri" data-a="_ulang">Coba lagi</button></div>') + '</div>';
      self.aksi = { _ulang: function () { Data.c = {}; Router.render(false); } };
    });
  },
  segarkanDiam: debounce(function () { Router.render(true); }, 120),
  muatUlang: function () { this.render(false); }
};
window.addEventListener('hashchange', function () { if (Sesi.me && Shell.siap) Router.tampilkan(); });
document.addEventListener('click', function (e) {
  var el = e.target.closest && e.target.closest('#isi [data-a]'); if (!el) return;
  var f = Router.aksi[el.getAttribute('data-a')]; if (f) { e.preventDefault(); f(el.getAttribute('data-id'), el, e); }
});
/* ambil lebih dulu: niat user (kursor/jari/fokus) pada tautan menu */
(function () {
  var t = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
      var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Halaman[id];
      if (!d || !d.muat || Date.now() - (t[id] || 0) < 30000 || !Router.boleh(id)) return;
      t[id] = Date.now(); Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });
})();

/* ---------- kerangka ---------- */
var Shell = {
  siap: false,
  gambar: function () {
    var b = Sesi.boot, me = Sesi.me, siswa = me.role === 'SISWA', app = document.getElementById('app');
    app.className = siswa ? 'siswa' : '';
    var sk = b.sekolah || {};
    document.getElementById('menu').innerHTML = (b.menu || []).map(function (m) {
      return '<a href="#/' + m.id + '" class="nav-i" data-m="' + m.id + '">' + ic(m.ikon, 'w-5 h-5 shrink-0') + '<span class="truncate">' + esc(m.label) + '</span><em class="nb hidden" data-nb="' + m.id + '"></em></a>';
    }).join('');
    document.getElementById('sisi-kaki').innerHTML = '<div class="text-caption text-on-primary-container">' + esc(b.footer || '') + '</div><div class="text-caption text-on-primary-container/60 mt-0.5">' + (API.versiServer ? 'v' + esc(API.versiServer) : '') + '</div>';
    document.getElementById('nm-sekolah').textContent = sk.nama || 'SMAN 1 Kamal Bangkalan';
    document.getElementById('judul-atas').textContent = siswa ? 'Portal Siswa' : 'Portal Kesiswaan SMANSAKA';
    document.getElementById('chip-nama').textContent = me.nama;
    document.getElementById('chip-peran').textContent = me.roleLabel;
    document.getElementById('chip-ava').textContent = inisial(me.nama);
    document.getElementById('bawah').innerHTML = siswa ? [['s-beranda', 'home', 'Beranda'], ['s-ekskul', 'sports_soccer', 'Ekskul'], ['s-apresiasi', 'star', 'Apresiasi'], ['s-lapor', 'shield', 'Lapor'], ['s-profil', 'person', 'Profil']].map(function (x) {
      return '<a href="#/' + x[0] + '" data-m="' + x[0] + '">' + ic(x[1], 'w-6 h-6') + '<span>' + x[2] + '</span></a>';
    }).join('') : '';
    this.siap = true; this.tandai(Router.rute.id); this.badge();
  },
  tandai: function (id) {
    document.querySelectorAll('#menu a,#bawah a').forEach(function (a) { var on = a.getAttribute('data-m') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    this.tutupDrawer();
  },
  badge: function () {
    var bd = (Sesi.boot && Sesi.boot.badge) || {}, tot = 0;
    document.querySelectorAll('[data-nb]').forEach(function (e) { var n = +bd[e.getAttribute('data-nb')] || 0; e.textContent = n; e.classList.toggle('hidden', !n); });
    Object.keys(bd).forEach(function (k) { tot += +bd[k] || 0; });
    var t = document.getElementById('bel-n'); t.textContent = tot > 99 ? '99+' : tot; t.classList.toggle('hidden', !tot);
  },
  drawer: function () { document.getElementById('app').classList.toggle('drawer-on'); },
  tutupDrawer: function () { document.getElementById('app').classList.remove('drawer-on'); },
  pop: function (id) {
    var p = document.getElementById(id), buka = p.classList.contains('hidden');
    document.querySelectorAll('.pop').forEach(function (x) { x.classList.add('hidden'); });
    if (!buka) return;
    if (id === 'pop-bel') {
      var bd = (Sesi.boot && Sesi.boot.badge) || {}, it = [['pip', 'Pengajuan PIP menunggu verifikasi', 'pip'], ['spmb', 'Calon siswa dalam proses seleksi', 'spmb'], ['bk', 'Kasus BK baru', 'bk'], ['tppk', 'Laporan TPPK baru diterima', 'tppk']].filter(function (x) { return +bd[x[0]] > 0 && Router.boleh(x[2]); });
      p.innerHTML = '<div class="p-3 border-b border-border-default text-title-md text-primary">Pemberitahuan</div>' + (it.length ? it.map(function (x) { return '<a class="pop-i" href="#/' + x[2] + '">' + ic('notifications_active', 'w-5 h-5 text-secondary') + '<span>' + bd[x[0]] + ' ' + x[1] + '</span></a>'; }).join('') : '<div class="p-4 text-body-md text-on-surface-variant">Tidak ada yang perlu ditindaklanjuti.</div>');
    }
    p.classList.remove('hidden');
  }
};
document.addEventListener('click', function (e) {
  var t = e.target; if (!t.closest) return;
  if (!t.closest('.pop') && !t.closest('[data-pop]')) document.querySelectorAll('.pop').forEach(function (x) { x.classList.add('hidden'); });
  var p = t.closest('[data-pop]'); if (p) { Shell.pop(p.getAttribute('data-pop')); return; }
  if (t.closest('[data-drawer]')) { Shell.drawer(); return; }
  var s = t.closest('[data-sh]'); if (s) { Aksi.shell(s.getAttribute('data-sh')); }
});
