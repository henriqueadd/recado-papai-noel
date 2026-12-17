/* Prévia própria: Papai Noel do Muse (nome + cartinha + duendes) com legenda. */
(function () {
  var M = '../media/recado/nossa/';
  var NOMES = ['davi', 'lucas', 'maria'];
  var slug = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };

  function criar(palco, op) {
    var nome = String((op.crianca && op.crianca.nome) || '').trim().split(/\s+/)[0] || '';
    var s = slug(nome);
    var cenas = ['previa-' + (NOMES.indexOf(s) >= 0 ? s : 'ola')];
    var chave = NOMES.indexOf(s) >= 0 ? s : 'ola';

    palco.querySelectorAll('canvas,video.pv').forEach(function (e) { e.remove(); });
    var v = document.createElement('video');
    v.className = 'pv'; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#0b1830';
    var leg = document.createElement('div');
    leg.style.cssText = 'position:absolute;left:6%;right:6%;bottom:16%;text-align:center;font:800 calc(var(--u,2.36px)*11)/1.15 "Baloo 2",sans-serif;color:#fff;text-transform:uppercase;text-shadow:0 0 6px #000,0 2px 0 #000,0 -2px 0 #000,2px 0 0 #000,-2px 0 0 #000;pointer-events:none';
    var nm = document.createElement('div');
    nm.style.cssText = 'position:absolute;left:0;right:0;top:6%;text-align:center;font:700 calc(var(--u,2.36px)*12)/1 "Baloo 2",sans-serif;color:#ffe9a8;text-shadow:0 2px 8px rgba(0,0,0,.7);pointer-events:none';
    nm.textContent = nome ? 'Para ' + nome : '';
    var marca = document.createElement('div');
    marca.style.cssText = 'position:absolute;inset:0;pointer-events:none;background-image:url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='160'><text x='20' y='95' transform='rotate(-28 110 80)' font-family='sans-serif' font-weight='700' font-size='34' fill='white' fill-opacity='.16'>PRÉVIA</text></svg>") + '")';
    var primeiro = palco.firstChild;
    [v, marca, nm, leg].forEach(function (e) { palco.insertBefore(e, primeiro); });

    var LEG = {}, i = 0, raf = 0;
    var cache = cenas.map(function (c) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'video'; l.href = M + c + '.mp4'; document.head.appendChild(l); return c; });

    function bloco(ws, t) {
      for (var k = 0; k < ws.length; k += 3) {
        var g = ws.slice(k, k + 3), fim = (ws[k + 3] ? ws[k + 3].t : g[g.length - 1].f + 0.4);
        if (t >= g[0].t - 0.05 && t < fim) return g.map(function (w) { var on = t >= w.t && t < w.f + 0.05; return '<span style="color:' + (on ? '#ffd54a' : '#fff') + '">' + w.w + '</span>'; }).join(' ');
      }
      return '';
    }
    function tick() { var ws = LEG[chave] || []; leg.innerHTML = bloco(ws, v.currentTime); raf = requestAnimationFrame(tick); }
    function toca(n) {
      i = n; v.src = M + cenas[n] + '.mp4';
      v.play().catch(function () {});
    }
    v.onended = function () {
      if (i + 1 < cenas.length) toca(i + 1);
      else { cancelAnimationFrame(raf); leg.innerHTML = ''; if (op.aoFimPrevia) op.aoFimPrevia(); }
    };
    v.src = M + cenas[0] + '.mp4';
    return fetch(M + 'previa-legendas.json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) {
      LEG = j || {};
      return { tocar: function () { cancelAnimationFrame(raf); tick(); toca(0); }, parar: function () { v.pause(); } };
    });
  }
  window.RecadoPreviaNossa = { criar: criar };
})();
