/* xlsx-mini.js — menulis & membaca berkas .xlsx langsung di peramban, tanpa pustaka luar/CDN.
   Penulis : ZIP "store" + XML (gaya header, kolom teks, dropdown, rumus, panel beku).
   Pembaca : ZIP (store/deflate lewat DecompressionStream) → sel teks, angka, tanggal. */
var XLSX = (function () {
  'use strict';
  var enc = new TextEncoder(), dec = new TextDecoder('utf-8');
  var MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  /* gaya sel (indeks cellXfs di styles.xml) */
  var G = { def: 0, hNavy: 1, hGold: 2, teks: 3, catatan: 4, judul: 5, sel: 6, contoh: 7, hKiri: 8, wajib: 9, selTeks: 10 };

  /* ---------- ZIP ---------- */
  var TAB = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = TAB[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function u16(a, v) { a.push(v & 255, (v >>> 8) & 255); }
  function u32(a, v) { a.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255); }
  function zip(files) {
    var parts = [], pusat = [], offset = 0;
    files.forEach(function (f) {
      var nama = enc.encode(f.nama), crc = crc32(f.data), h = [];
      u32(h, 0x04034b50); u16(h, 20); u16(h, 0x0800); u16(h, 0); u16(h, 0); u16(h, 0x21); u32(h, crc); u32(h, f.data.length); u32(h, f.data.length); u16(h, nama.length); u16(h, 0);
      parts.push(new Uint8Array(h), nama, f.data);
      var c = [];
      u32(c, 0x02014b50); u16(c, 20); u16(c, 20); u16(c, 0x0800); u16(c, 0); u16(c, 0); u16(c, 0x21); u32(c, crc); u32(c, f.data.length); u32(c, f.data.length); u16(c, nama.length); u16(c, 0); u16(c, 0); u16(c, 0); u16(c, 0); u32(c, 0); u32(c, offset);
      pusat.push(new Uint8Array(c), nama);
      offset += h.length + nama.length + f.data.length;
    });
    var ukuranPusat = 0; pusat.forEach(function (x) { ukuranPusat += x.length; });
    var e = []; u32(e, 0x06054b50); u16(e, 0); u16(e, 0); u16(e, files.length); u16(e, files.length); u32(e, ukuranPusat); u32(e, offset); u16(e, 0);
    return new Blob(parts.concat(pusat, [new Uint8Array(e)]), { type: MIME });
  }

  /* ---------- penulis ---------- */
  function huruf(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function esc(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

  function stylesXml() {
    var border = '<border><left style="thin"><color rgb="FFD0D5DD"/></left><right style="thin"><color rgb="FFD0D5DD"/></right><top style="thin"><color rgb="FFD0D5DD"/></top><bottom style="thin"><color rgb="FFD0D5DD"/></bottom><diagonal/></border>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="11"/><color rgb="FF3B2A00"/><name val="Calibri"/></font>' +
      '<font><i/><sz val="10"/><color rgb="FF5B6573"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="14"/><color rgb="FF022448"/><name val="Calibri"/></font></fonts>' +
      '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FF022448"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFFEAE2C"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFF1F4F8"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF8E1"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + border + '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="11">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
      '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="49" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>' +
      '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  }

  function selXml(ref, c) {
    if (c === null || c === undefined || c === '') return '';
    var s = G.def, v = c;
    if (typeof c === 'object' && !(c instanceof Date)) { s = c.s || 0; v = c.v; if (c.f) return '<c r="' + ref + '"' + (s ? ' s="' + s + '"' : '') + '><f>' + esc(c.f) + '</f></c>'; }
    if (v === null || v === undefined || v === '') return s ? '<c r="' + ref + '" s="' + s + '"/>' : '';
    var sa = s ? ' s="' + s + '"' : '';
    if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + sa + '><v>' + v + '</v></c>';
    return '<c r="' + ref + '"' + sa + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
  }

  /* sheet = { nama, kolom:[{lebar, gaya}], baris:[[sel...]], tinggi:{0:30}, beku:true, validasi:[{sqref, daftar:[..]|rumus:'Sheet!$A$2:$A$9'}], aktif:true } */
  function sheetXml(sh) {
    var cols = '', x = '', i, r;
    if (sh.kolom && sh.kolom.length) {
      cols = '<cols>' + sh.kolom.map(function (k, n) { return '<col min="' + (n + 1) + '" max="' + (n + 1) + '" width="' + (k.lebar || 14) + '" customWidth="1"' + (k.gaya ? ' style="' + k.gaya + '"' : '') + '/>'; }).join('') + '</cols>';
    }
    for (r = 0; r < sh.baris.length; r++) {
      var baris = sh.baris[r], cs = '';
      for (i = 0; i < baris.length; i++) cs += selXml(huruf(i) + (r + 1), baris[i]);
      var ht = sh.tinggi && sh.tinggi[r];
      if (cs || ht) x += '<row r="' + (r + 1) + '"' + (ht ? ' ht="' + ht + '" customHeight="1"' : '') + '>' + cs + '</row>';
    }
    var dv = '';
    if (sh.validasi && sh.validasi.length) {
      dv = '<dataValidations count="' + sh.validasi.length + '">' + sh.validasi.map(function (v) {
        var f = v.daftar ? '"' + esc(v.daftar.join(',')) + '"' : esc(v.rumus);
        return '<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="Pilihan tidak valid" error="Pilih salah satu dari daftar." sqref="' + v.sqref + '"><formula1>' + f + '</formula1></dataValidation>';
      }).join('') + '</dataValidations>';
    }
    var view = '<sheetViews><sheetView workbookViewId="0"' + (sh.aktif ? ' tabSelected="1"' : '') + '>' + (sh.beku ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>' : '') + '</sheetView></sheetViews>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ' + NS + '>' + view + '<sheetFormatPr defaultRowHeight="15"/>' + cols + '<sheetData>' + x + '</sheetData>' + dv + '</worksheet>';
  }

  /** tulis(sheets) → Blob .xlsx */
  function tulis(sheets) {
    var files = [], rel = '', wb = '', ct = '';
    sheets.forEach(function (sh, n) {
      var id = n + 1, nama = String(sh.nama).replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31);
      files.push({ nama: 'xl/worksheets/sheet' + id + '.xml', data: enc.encode(sheetXml(sh)) });
      rel += '<Relationship Id="rId' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + id + '.xml"/>';
      wb += '<sheet name="' + esc(nama) + '" sheetId="' + id + '" r:id="rId' + id + '"/>';
      ct += '<Override PartName="/xl/worksheets/sheet' + id + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    });
    var sid = sheets.length + 1;
    files.unshift(
      { nama: '[Content_Types].xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + ct + '</Types>') },
      { nama: '_rels/.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
      { nama: 'xl/workbook.xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ' + NS + '><bookViews><workbookView activeTab="0"/></bookViews><sheets>' + wb + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>') },
      { nama: 'xl/_rels/workbook.xml.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rel + '<Relationship Id="rId' + sid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') },
      { nama: 'xl/styles.xml', data: enc.encode(stylesXml()) }
    );
    return zip(files);
  }

  /* ---------- pembaca ---------- */
  function petaZip(buf) {
    var u = new Uint8Array(buf), dv = new DataView(buf), i = u.length - 22, min = Math.max(0, u.length - 65557), out = {};
    while (i >= min && dv.getUint32(i, true) !== 0x06054b50) i--;
    if (i < min) throw new Error('Berkas ini bukan .xlsx yang valid.');
    var n = dv.getUint16(i + 10, true), off = dv.getUint32(i + 16, true);
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      var metode = dv.getUint16(off + 10, true), csz = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lh = dv.getUint32(off + 42, true);
      var nama = dec.decode(u.subarray(off + 46, off + 46 + nl));
      var ds = lh + 30 + dv.getUint16(lh + 26, true) + dv.getUint16(lh + 28, true);
      out[nama] = { metode: metode, data: u.subarray(ds, ds + csz) };
      off += 46 + nl + el + cl;
    }
    return out;
  }
  function ekstrak(e) {
    if (e.metode === 0) return Promise.resolve(e.data);
    if (e.metode !== 8) return Promise.reject(new Error('Kompresi berkas tidak didukung.'));
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Peramban ini belum bisa membaca .xlsx. Perbarui peramban, atau simpan berkas sebagai CSV lalu impor.'));
    var s = new Blob([e.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(s).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function teksBagian(z, nama) { var e = z[nama]; return e ? ekstrak(e).then(function (b) { return dec.decode(b); }) : Promise.resolve(null); }
  function xml(t) { var d = new DOMParser().parseFromString(t, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('Isi berkas .xlsx rusak.'); return d; }
  function tag(el, n) { return Array.prototype.slice.call(el.getElementsByTagNameNS('*', n)); }
  function anak(el, n) { return Array.prototype.slice.call(el.childNodes).filter(function (x) { return x.nodeType === 1 && x.localName === n; }); }
  function teksT(el) { return tag(el, 't').map(function (t) { return t.textContent; }).join(''); }
  function kolomIdx(ref) { var m = /^([A-Z]+)/.exec(ref) || [0, 'A'], n = 0; for (var i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64); return n - 1; }
  var TGL_BAWAAN = [14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 57, 58];
  function serialTgl(n) {
    var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5);
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
  }
  function rapi(v) { var n = Number(v); return isFinite(n) && String(v).trim() !== '' && /^-?\d+(\.\d+)?$/.test(String(v).trim()) ? String(n) : String(v); }

  /** baca(ArrayBuffer) → Promise<[{nama, baris:[[teks...]]}]> */
  function baca(buf) {
    var z;
    try { z = petaZip(buf); } catch (e) { return Promise.reject(e); }
    return Promise.all([teksBagian(z, 'xl/workbook.xml'), teksBagian(z, 'xl/_rels/workbook.xml.rels'), teksBagian(z, 'xl/sharedStrings.xml'), teksBagian(z, 'xl/styles.xml')]).then(function (h) {
      if (!h[0] || !h[1]) throw new Error('Berkas ini bukan .xlsx yang valid.');
      var wb = xml(h[0]), rel = xml(h[1]), rmap = {};
      tag(rel, 'Relationship').forEach(function (r) { var t = r.getAttribute('Target'); rmap[r.getAttribute('Id')] = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t; });
      var shared = [];
      if (h[2]) tag(xml(h[2]), 'si').forEach(function (si) { shared.push(teksT(si)); });
      var tglXf = [];
      if (h[3]) {
        var st = xml(h[3]), kode = {};
        tag(st, 'numFmt').forEach(function (n) { kode[n.getAttribute('numFmtId')] = n.getAttribute('formatCode') || ''; });
        var xfs = tag(st, 'cellXfs')[0];
        if (xfs) anak(xfs, 'xf').forEach(function (xf, i) {
          var id = Number(xf.getAttribute('numFmtId') || 0), c = kode[id];
          tglXf[i] = c !== undefined ? (c.indexOf('@') < 0 && /[ymdhs]/i.test(c.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''))) : TGL_BAWAAN.indexOf(id) >= 0;
        });
      }
      var daftar = tag(wb, 'sheet').map(function (s) { return { nama: s.getAttribute('name'), path: rmap[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id')] }; });
      return Promise.all(daftar.map(function (s) { return s.path ? teksBagian(z, s.path) : Promise.resolve(null); })).then(function (isi) {
        return daftar.map(function (s, n) {
          var baris = [];
          if (isi[n]) tag(xml(isi[n]), 'row').forEach(function (row) {
            var ri = Number(row.getAttribute('r')) - 1, arr = baris[ri] = baris[ri] || [];
            anak(row, 'c').forEach(function (c) {
              var ref = c.getAttribute('r') || '', t = c.getAttribute('t') || 'n', sx = Number(c.getAttribute('s') || 0), v = anak(c, 'v')[0], val = '';
              if (t === 'inlineStr') val = teksT(c);
              else if (!v) val = '';
              else if (t === 's') val = shared[Number(v.textContent)] || '';
              else if (t === 'b') val = v.textContent === '1' ? 'TRUE' : 'FALSE';
              else if (t === 'e') val = '';
              else if (t === 'str') val = v.textContent;
              else val = tglXf[sx] && isFinite(Number(v.textContent)) ? serialTgl(Number(v.textContent)) : rapi(v.textContent);
              arr[kolomIdx(ref)] = val;
            });
          });
          for (var i = 0; i < baris.length; i++) { baris[i] = baris[i] || []; for (var j = 0; j < baris[i].length; j++) if (baris[i][j] === undefined) baris[i][j] = ''; }
          return { nama: s.nama, baris: baris };
        });
      });
    });
  }

  return { G: G, tulis: tulis, baca: baca, huruf: huruf, MIME: MIME };
})();
