/* ===========================================================
   大运游戏厅 · 双机对战层 duel.js  v1
   -----------------------------------------------------------
   给「飞机大战」这类 canvas 游戏加三样东西，不动游戏内核：
     1. 触屏摇杆 + 开火键（手机上也能飞）
     2. 对手飞机：同房间另一台设备的飞机，实时位置画在屏幕上
        （10 次/秒同步，够看，不卡）
     3. 双模式：竞争（比分数）/ 合作（合计分数、双人血量）
   分数与血量直接读游戏自己的 S.p / S.score，所以永远对得上。
   面板：左上角小条，点「模式」切换。
   =========================================================== */
(function () {
  /* 如果页面是被 起飞大战V10 自己的服务(8765)发出来的，联机接口要指回大厅的 8790 */
  var API = (location.port && location.port !== '8790' && location.port !== '8731') ? 'http://127.0.0.1:8790' : '';
  if (window.DUEL) return;

  var pid = localStorage.getItem('dy_lan_pid') || ('p' + Math.random().toString(36).slice(2, 9));
  var room = localStorage.getItem('dy_room') || 'DAXIN';
  var name = localStorage.getItem('dy_lan_name') || '玩家';
  var mode = localStorage.getItem('dy_duel_mode') || 'vs';   // vs | coop

  var D = window.DUEL = { mode: mode, rival: null, on: true, myScore: 0, rivalScore: 0 };

  /* ---------- 找游戏状态（各种版本都试一遍） ---------- */
  function S() { return window.S || (window.game && window.game.S) || null; }
  function myPlane() {
    var s = S();
    if (s && s.p) return s.p;
    if (window.player) return window.player;
    return null;
  }
  function myScore() {
    var s = S();
    if (!s) return 0;
    if (typeof s.score === 'number') return s.score;
    if (typeof s.kills === 'number') return s.kills;
    return 0;
  }

  /* ---------- 找主画布 ---------- */
  function findCanvas() {
    var cs = document.querySelectorAll('canvas');
    var best = null, area = 0;
    for (var i = 0; i < cs.length; i++) {
      var r = cs[i].getBoundingClientRect();
      var a = r.width * r.height;
      if (a > area && r.width > 120) { area = a; best = cs[i]; }
    }
    return best;
  }

  var cv = null, ov = null, ox = null, W = 0, H = 0;

  function layout() {
    cv = findCanvas();
    if (!cv) return false;
    if (!ov) {
      ov = document.createElement('canvas');
      ov.id = '__duel_overlay';
      ov.style.cssText = 'position:fixed;z-index:2147481500;pointer-events:none';
      document.body.appendChild(ov);
    }
    var r = cv.getBoundingClientRect();
    ox = ov.getContext('2d');
    W = ov.width = Math.max(1, Math.round(r.width));
    H = ov.height = Math.max(1, Math.round(r.height));
    ov.style.left = r.left + 'px';
    ov.style.top = r.top + 'px';
    ov.style.width = r.width + 'px';
    ov.style.height = r.height + 'px';
    return true;
  }

  /* ---------- 同步：自己 → 服务器 ---------- */
  function pushState() {
    var p = myPlane();
    if (!p || !D.on) return;
    var m = { x: p.x, y: p.y, hp: (p.l !== undefined ? p.l : p.hp), mx: (p.mx !== undefined ? p.mx : p.maxHp), score: myScore(), mode: mode, name: name };
    fetch(API + '/api/act', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: room, pid: pid, type: 'duel', data: m })
    }).catch(function () {});
  }

  /* ---------- 同步：服务器 → 对手 ---------- */
  var since = 0;
  function poll() {
    /* file:// 直接双击时没有 8790 服务：不轮询，免得控制台刷 ERR_FILE_NOT_FOUND */
    if (location.protocol === 'file:') return;
    fetch(API + '/api/poll?room=' + encodeURIComponent(room) + '&pid=' + pid + '&since=' + since)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { setTimeout(poll, 2000); return; }
        since = j.seq || since;
        (j.events || []).forEach(function (e) {
          if (e.type === 'duel' && e.from !== pid) {
            D.rival = e.data || null;
            if (D.rival) { D.rivalScore = D.rival.score || 0; if (D.rival.name) D.rivalName = D.rival.name; }
          }
        });
        setTimeout(poll, 0);
      })
      .catch(function () { setTimeout(poll, 2200); });
  }

  /* ---------- 绘制 ---------- */
  function draw() {
    if (ov && ox) {
      var r = cv ? cv.getBoundingClientRect() : null;
      if (r && (Math.abs(r.left - parseFloat(ov.style.left)) > 1 || Math.abs(r.width - W) > 1)) layout();
      ox.clearRect(0, 0, W, H);
      var g = cv.getBoundingClientRect();
      // 游戏内部坐标 → 屏幕坐标
      var s = S();
      var gw = (s && s.W) || (cv && cv.width) || W;
      var gh = (s && s.H) || (cv && cv.height) || H;
      var kx = W / gw, ky = H / gh;

      var p = myPlane();
      D.myScore = myScore();

      // 对手飞机
      if (D.rival && D.rival.x !== undefined && mode === 'vs') {
        var rx = D.rival.x * kx, ry = D.rival.y * ky;
        ox.save();
        ox.globalAlpha = .55;
        ox.translate(rx, ry);
        ox.fillStyle = '#ff6b9d';
        ox.beginPath();
        ox.moveTo(0, -15); ox.lineTo(11, 12); ox.lineTo(0, 6); ox.lineTo(-11, 12);
        ox.closePath(); ox.fill();
        ox.restore();
        // 名字 + 血条
        ox.font = '11px "Microsoft YaHei"';
        ox.fillStyle = 'rgba(255,107,157,.9)';
        ox.fillText((D.rivalName || '对手') + '  ' + (D.rival.score || 0), rx - 26, ry - 22);
        var hpw = 46, ratio = Math.max(0, Math.min(1, (D.rival.hp || 0) / (D.rival.mx || 10)));
        ox.fillStyle = 'rgba(0,0,0,.5)';
        ox.fillRect(rx - hpw / 2, ry + 20, hpw, 4);
        ox.fillStyle = '#ff6b9d';
        ox.fillRect(rx - hpw / 2, ry + 20, hpw * ratio, 4);
      }
    }
    requestAnimationFrame(draw);
  }

  /* ---------- HUD ---------- */
  var hud = null;
  function buildHud() {
    hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;left:10px;top:10px;z-index:2147481600;display:flex;align-items:center;gap:8px;' +
      'padding:5px 10px;border-radius:999px;background:rgba(6,12,22,.72);border:1px solid rgba(255,107,157,.35);' +
      'color:#e8e2f0;font:12px/1.4 "Microsoft YaHei",sans-serif;user-select:none';
    hud.innerHTML = '<span id="__duel_mode" style="cursor:pointer;color:#ffd36b">竞争</span>' +
      '<span style="color:#6d86a6">|</span>' +
      '<span id="__duel_txt" style="color:#9ff5e0">我 0 · 对手 0</span>';
    document.body.appendChild(hud);
    hud.querySelector('#__duel_mode').onclick = function () {
      mode = (mode === 'vs') ? 'coop' : 'vs';
      D.mode = mode;
      localStorage.setItem('dy_duel_mode', mode);
      toast(mode === 'vs' ? '竞争模式：比谁分高' : '合作模式：合计分，两人一起清场');
      renderHud();
    };
    renderHud();
  }

  function renderHud() {
    if (!hud) return;
    var m = hud.querySelector('#__duel_mode');
    var t = hud.querySelector('#__duel_txt');
    m.textContent = mode === 'vs' ? '竞争' : '合作';
    m.style.color = mode === 'vs' ? '#ffd36b' : '#7ef0d8';
    if (mode === 'vs') t.textContent = '我 ' + D.myScore + ' · ' + (D.rivalName || '对手') + ' ' + D.rivalScore;
    else t.textContent = '合计 ' + (D.myScore + D.rivalScore) + ' · 我 ' + D.myScore + ' / 队友 ' + D.rivalScore;
  }

  /* ---------- 触屏：摇杆 + 开火 ---------- */
  var KEYMAP = { L: ['ArrowLeft', 'a'], R: ['ArrowRight', 'd'], U: ['ArrowUp', 'w'], D: ['ArrowDown', 's'] };
  var pressed = {};
  function keyEvt(type, k) {
    var ev = new KeyboardEvent(type, { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, bubbles: true });
    document.dispatchEvent(ev);
    window.dispatchEvent(ev);
  }
  function setDir(dirs) {
    ['L', 'R', 'U', 'D'].forEach(function (d) {
      var want = dirs.indexOf(d) >= 0;
      if (want && !pressed[d]) { pressed[d] = 1; KEYMAP[d].forEach(function (k) { keyEvt('keydown', k); }); }
      if (!want && pressed[d]) { pressed[d] = 0; KEYMAP[d].forEach(function (k) { keyEvt('keyup', k); }); }
    });
  }
  var fireHeld = false;
  function setFire(on) {
    if (on === fireHeld) return;
    fireHeld = on;
    [' ', 'Space'].forEach(function (k) { keyEvt(on ? 'keydown' : 'keyup', k); });
  }

  function buildTouch() {
    var pad = document.createElement('div');
    pad.style.cssText = 'position:fixed;left:18px;bottom:18px;z-index:2147481700;width:112px;height:112px;' +
      'border-radius:50%;background:rgba(255,255,255,.06);border:1px solid rgba(126,240,216,.25);touch-action:none';
    var knob = document.createElement('div');
    knob.style.cssText = 'position:absolute;left:36px;top:36px;width:40px;height:40px;border-radius:50%;' +
      'background:rgba(126,240,216,.35);border:1px solid rgba(126,240,216,.7)';
    pad.appendChild(knob);
    document.body.appendChild(pad);

    var btn = document.createElement('div');
    btn.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147481700;width:84px;height:84px;' +
      'border-radius:50%;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(232,93,74,.28);border:1px solid rgba(255,159,67,.6);color:#fff;' +
      'font:14px/1 "Microsoft YaHei";touch-action:none;user-select:none';
    btn.textContent = '开火';
    document.body.appendChild(btn);

    var cx = 56, cy = 56, R = 34, cur = [];
    function move(t) {
      var rect = pad.getBoundingClientRect();
      var dx = t.clientX - (rect.left + cx), dy = t.clientY - (rect.top + cy);
      var d = Math.hypot(dx, dy) || 1;
      var k = Math.min(1, R / d);
      var kx = dx * k, ky = dy * k;
      knob.style.left = (36 + kx) + 'px';
      knob.style.top = (36 + ky) + 'px';
      cur = [];
      if (dx < -8) cur.push('L');
      if (dx > 8) cur.push('R');
      if (dy < -8) cur.push('U');
      if (dy > 8) cur.push('D');
      setDir(cur);
    }
    function release() {
      knob.style.left = '36px'; knob.style.top = '36px';
      setDir([]);
    }
    pad.addEventListener('pointerdown', function (e) { pad.setPointerCapture(e.pointerId); move(e); });
    pad.addEventListener('pointermove', function (e) { if (e.buttons) move(e); });
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);

    btn.addEventListener('pointerdown', function (e) { e.preventDefault(); setFire(true); });
    btn.addEventListener('pointerup', function () { setFire(false); });
    btn.addEventListener('pointercancel', function () { setFire(false); });
    btn.addEventListener('pointerleave', function () { setFire(false); });
  }

  /* ---------- 小提示 ---------- */
  var toastEl = null, toastT = 0;
  function toast(t) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:2147483000;' +
        'padding:8px 16px;border-radius:10px;background:rgba(10,18,32,.94);color:#ffd36b;' +
        'font:13px/1.4 "Microsoft YaHei";border:1px solid rgba(255,211,107,.45);pointer-events:none;' +
        'opacity:0;transition:opacity .2s';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = t; toastEl.style.opacity = '1';
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.style.opacity = '0'; }, 1800);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    layout();
    buildHud();
    if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) buildTouch();
    requestAnimationFrame(draw);
    setInterval(pushState, 100);
    poll();
    setInterval(renderHud, 500);
    window.addEventListener('resize', layout);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 300);
})();
