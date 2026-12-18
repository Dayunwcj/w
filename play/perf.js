/* ===========================================================
   大运游戏厅 · 性能守护 perf.js  v2
   纯外挂，不改游戏逻辑。做的事：
   1. canvas shadowBlur 上限闸 —— canvas 2D 最贵的一项（每帧几十个
      粒子都带高斯模糊）。掉帧时直接压到 0，粒子还在，只是不发光。
   2. 自适应画质三档：2=全开 / 1=关阴影 / 0=关阴影+关毛玻璃+关滤镜。
   3. 切到别的标签就停掉采样，省电省 CPU。
   4. F3 开关 FPS 浮层（显示 FPS / 档位 / 阴影 / 毛玻璃）。
   用法：<script src="perf.js"></script>
   =========================================================== */
(function () {
  if (window.__perfGuard) return;

  var G = window.__perfGuard = {
    shadowCap: 4096, level: 2, fps: 60, badSec: 0, goodSec: 0
  };
  var CSS_ID = '__perf_lowcss';

  /* ---------- 1. shadowBlur 闸门 ---------- */
  try {
    var P = CanvasRenderingContext2D.prototype;
    var d = Object.getOwnPropertyDescriptor(P, 'shadowBlur');
    if (d && d.set) {
      Object.defineProperty(P, 'shadowBlur', {
        configurable: true,
        enumerable: d.enumerable,
        get: function () { return d.get.call(this); },
        set: function (v) { d.set.call(this, Math.min(Number(v) || 0, G.shadowCap)); }
      });
    }
  } catch (e) {}

  /* ---------- 2. 低画质 CSS（只在 0 档挂上） ---------- */
  function lowCss(on) {
    var el = document.getElementById(CSS_ID);
    if (on && !el) {
      el = document.createElement('style');
      el.id = CSS_ID;
      el.textContent = '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
        'canvas{image-rendering:auto}' +
        'body{filter:none!important}';
      (document.head || document.documentElement).appendChild(el);
    } else if (!on && el) {
      el.remove();
    }
  }

  function apply() {
    G.shadowCap = G.level >= 2 ? 4096 : 0;
    lowCss(G.level <= 0);
    document.documentElement.setAttribute('data-quality', String(G.level));
  }

  /* ---------- 3. 帧率采样 + 自适应 ---------- */
  var last = 0, acc = 0, cnt = 0;

  function tick(now) {
    if (document.hidden) { last = 0; requestAnimationFrame(tick); return; }
    if (!last) last = now;
    var dt = now - last;
    last = now;
    if (dt > 0 && dt < 400) { acc += dt; cnt++; }
    if (cnt >= 30) {
      var fps = 1000 / (acc / cnt);
      G.fps = fps; acc = 0; cnt = 0;
      if (fps < 45) { G.badSec++; G.goodSec = 0; }
      else if (fps > 55) { G.goodSec++; G.badSec = 0; }
      else { G.badSec = 0; G.goodSec = 0; }

      if (G.badSec >= 2 && G.level > 0) {
        G.level--; G.badSec = 0; apply();
      } else if (G.goodSec >= 8 && G.level < 2) {
        G.level++; G.goodSec = 0; apply();
      }
    }
    requestAnimationFrame(tick);
  }

  apply();
  requestAnimationFrame(tick);

  /* ---------- 4. F3 浮层 ---------- */
  var box = null;
  function toggleHud() {
    if (box) { box.remove(); box = null; return; }
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:2147483647;' +
      'padding:6px 10px;border-radius:8px;background:rgba(0,0,0,.66);color:#7ef0d8;' +
      'font:12px/1.5 Consolas,monospace;pointer-events:none;border:1px solid rgba(126,240,216,.35)';
    document.body.appendChild(box);
    setInterval(function () {
      if (!box) return;
      box.textContent = 'FPS ' + G.fps.toFixed(0) + ' · 画质 ' + ['低', '中', '高'][G.level] +
        ' · 阴影' + (G.shadowCap > 0 ? '开' : '关') +
        ' · 毛玻璃' + (G.level > 0 ? '开' : '关');
    }, 400);
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'F3' || e.keyCode === 114) { e.preventDefault(); toggleHud(); }
  });
})();
