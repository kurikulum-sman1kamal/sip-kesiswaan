/* api.js — klien API, lapisan data SWR, sesi, pengukur kinerja (pola gas-scale-turbo2) */
'use strict';
var CFG = window.APP_CONFIG || {};
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
function urlValid() { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{10,}\/exec$/.test(CFG.GAS_URL || '') || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/exec$/.test(CFG.GAS_URL || ''); }

/* Aksi BACA: aman di-cache SWR, digabung dalam batch, dan diulang otomatis. */
var BACA = {};
('auth.boot dash.admin dash.kepsek dash.peran dash.siswa siswa.list siswa.kelas siswa.pilih siswa.detail mutasi.list calon.list mpls.list ' +
 'ekskul.list anggota.list jurnal.list prestasi.list disiplin.list disiplin.profil pip.list proker.list pembina.list ' +
 'pengguna.list log.list laporan.data pengaturan.get notif.config notif.queue crm.list crm.stats wa.blastList ' +
 'de.templateList de.list dok.list bk.list tppk.list tppk.referensi').split(' ').forEach(function (a) { BACA[a] = 1; });

function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);

/* ---------- bilah progres tipis (hanya untuk panggilan yang terlihat) ---------- */
var Muat = {
  n: 0, t: null,
  mulai: function () { if (this.n++ === 0) { var e = document.getElementById('bilah'); if (e) { clearTimeout(this.t); this.t = setTimeout(function () { e.className = 'on'; }, 120); } } },
  selesai: function () { if (--this.n <= 0) { this.n = 0; clearTimeout(this.t); var e = document.getElementById('bilah'); if (e) e.className = ''; } }
};

/* ---------- pengukur ---------- */
var Perf = {
  rows: [],
  add: function (a, total, server, cached) { this.rows.push({ aksi: a, total: total, server: server == null ? null : server, jaringan: server == null ? null : total - server, cache: !!cached }); if (this.rows.length > 200) this.rows.shift(); },
  table: function () { console.table(this.rows.slice(-30)); }
};
window.Perf = Perf;

var API = {
  token: '', putus: false, lastMs: 0, versiServer: '', nPost: 0,
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    var t0 = performance.now();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      Perf.add(action, Math.round(performance.now() - t0), res.ms, res.cached);
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0 && action !== 'notif.kuras') kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login' && action !== 'auth.loginSiswa' && action !== 'auth.darurat') Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && !o.baca) Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this;
    if (!urlValid()) return Promise.reject(new ApiError('SETUP', 'Konfigurasi belum lengkap: isi alamat /exec di js/config.js.'));
    var ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch' || o.baca;
    this.nPost++;
    return fetch(CFG.GAS_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },   /* simple request: tanpa preflight CORS */
      body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
      .then(function (res) {
        self.putus = false;
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true;
        if (err && err.name === 'AbortError') throw new ApiError('JARINGAN', 'Server tidak merespons (batas waktu). Coba lagi.');
        /* POST gagal tanpa respons terbaca = di Google biasanya halaman galat HTML (tanpa header CORS), bukan internet mati.
           Tanya ?diag (GET boleh dibaca lintas-origin) agar pesannya menunjuk penyebab sebenarnya. */
        return self.diagnosa().then(function (pesan) { throw new ApiError('JARINGAN', pesan); });
      });
  },
  diagnosa: function () {
    var umum = 'Tidak dapat terhubung ke server.';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve('Perangkat sedang offline. Periksa koneksi internet.');
    return fetch(CFG.GAS_URL + '?diag=1&_=' + Date.now(), { redirect: 'follow', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var d = (j && j.data) || null;
        if (!d) return (j && j.error && j.error.message) || umum;
        if (d.kodeLengkap === undefined) return 'Server menjawab, tetapi versi backend yang aktif masih lama. Di Apps Script: Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.';
        if (!d.kodeLengkap) {
          var h = (d.berkasHilang || []).concat(d.modulGagal || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
          return 'Backend belum lengkap' + (h.length ? ' (periksa: ' + h.join(', ') + ')' : '') + '. Tempel berkas itu, simpan, lalu Deploy → Kelola deployment → Versi baru.';
        }
        if (!d.setupSelesai) return 'Setup belum dijalankan. Di Apps Script jalankan fungsi setupAppEnvironment sekali.';
        return 'Server aktif tetapi permintaan ditolak sebelum diproses. Di Apps Script buka menu Eksekusi untuk melihat galat doPost, lalu Deploy → Versi baru.';
      }, function () { return umum + ' Periksa alamat /exec di js/config.js dan akses deployment "Siapa saja".'; });
  },
  hangatkan: function (lingkup) {
    try { var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000 || !urlValid()) return;
      sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { if (Sesi.me && (Sesi.me.role === 'ADMIN' || Sesi.me.role === 'WALI' || Sesi.me.role === 'PEMBINA')) API.panggil('notif.kuras', {}, { diam: true, baca: true }).catch(function () { }); }, 600);

/* ---------- lapisan data: SWR + dedupe + epoch + batcher + prefetch ---------- */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) {
      if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
      return Promise.resolve(e.d);
    }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message, (r.error || {}).fields)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.dipakai = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () {
    try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; });
      sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { }
  }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p || {}, o); }               /* baca (SWR) */
function T(a, p, o) { return API.panggil(a, p || {}, o); }              /* tulis / aksi langsung */
function R(a, p, o) { return API.panggil(a, p || {}, Object.assign({ baca: true }, o || {})); }   /* baca segar tanpa cache (detail, cari) */

/* ---------- sesi ---------- */
var Sesi = {
  me: null, uid: 'anon', boot: null,
  ls: function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; },
  muatLokal: function () {
    var t = this.ls('sip_token'), m = this.ls('sip_me');
    if (!t || !m) return false;
    try { this.me = JSON.parse(m); this.uid = this.me.id || 'anon'; API.token = t; return true; } catch (e) { return false; }
  },
  simpan: function (token, me) { API.token = token; this.me = me; this.uid = me.id || 'anon'; this.ls('sip_token', token); this.ls('sip_me', JSON.stringify(me)); },
  simpanToken: function (t) { this.ls('sip_token', t); },
  terapkanBoot: function (b) { this.boot = b; this.me = b.me; this.uid = b.me.id; this.ls('sip_me', JSON.stringify(b.me)); this.ls('sip_boot', JSON.stringify(b)); },
  bootTersimpan: function () { try { var b = JSON.parse(this.ls('sip_boot') || 'null'); return b && b.me && this.me && b.me.id === this.me.id ? b : null; } catch (e) { return null; } },
  hapus: function () { Data.hapusSemua(); this.ls('sip_token', null); this.ls('sip_me', null); this.ls('sip_boot', null); try { sessionStorage.clear(); } catch (e) { } API.token = ''; this.me = null; this.boot = null; this.uid = 'anon'; },
  berakhir: function (pesan) { if (!this.me) return; this.hapus(); if (window.App) App.tampilLogin(pesan || 'Sesi berakhir. Silakan masuk lagi.'); },
  keluar: function (semua) { var p = API.token ? API.panggil('auth.keluar', { semua: !!semua }, { diam: true, baca: true }).catch(function () { }) : Promise.resolve(); this.hapus(); if (window.App) App.tampilLogin(''); return p; }
};
