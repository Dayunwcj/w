/* ===========================================================
   大运游戏厅 · 通用双人对战层 pvp.js  v1
   -----------------------------------------------------------
   目标：让「所有」游戏都能双人——不改游戏内核，外挂接入。
   玩法（双设备 / 手机对电脑 都行）：
     1) 两端进同一个房间（默认同 net.js 的房间），自动分成 A / B 两个席位
     2) 点「开一局」→ 两端用同一个随机种子开局（敌机、道具、题目完全一样，
        所以比的是操作，不是运气）
     3) 局内实时互看分数，打完三局两胜，服务器记战绩
   还带：同屏轮流（一台设备两个人轮着玩，自动记每人得分）
   面板：右下角「双人」按钮，或按 F4
   API：PVP.open() / PVP.claimSeat('A') / PVP.setScoreFn(fn)
   =========================================================== */
(function () {
  /* 如果页面是被 起飞大战V10 自己的服务(8765)发出来的，联机接口要指回大厅的 8790 */
  var API = (location.port && location.port !== '8790' && location.port !== '8731') ? 'http://127.0.0.1:8790' : '';
  if (window.PVP) return;

  var pid = localStorage.getItem('dy_lan_pid');
  if (!pid) { pid = 'p' + Math.random().toString(36).slice(2, 9); localStorage.setItem('dy_lan_pid', pid); }
  var name = localStorage.getItem('dy_lan_name') || '玩家';
  var room = localStorage.getItem('dy_room') || 'DAXIN';
  var game = (document.title || '').slice(0, 18);

  var P = window.PVP = {
    pid: pid, room: room, seat: '', myScore: 0, rivalScore: 0, rival: '',
    wins: [0, 0], round: 0, seed: 0, on: false
  };

  /* ---------- 同一个种子：同房间两端随机序列一致 ---------- */
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  /* 简易 mulberry32：同一 seed 两端产出同样的随机数 */
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  P.syncRandom = function (tag) {
    P.seed = hash(room + '|' + (tag || 'r' + P.round) + '|' + game);
    var rnd = mulberry(P.seed);
    Math.random = rnd;
    return P.seed;
  };

  /* ---------- 读分：先认常见变量，再扫窗口，最后扫 DOM ---------- */
  var scoreFn = null;
  P.setScoreFn = function (fn) { scoreFn = fn; };
  function num(v) { return (typeof v === 'number' && isFinite(v)) ? v : null; }

  function probeScore() {
    if (scoreFn) { try { return num(scoreFn()) || 0; } catch (e) { return 0; } }
    try {
      if (window.S) {                       // 大运飞机大战系列
        var s = num(S.score); if (s !== null) return s;
        if (S.p && S.kills !== undefined) return num(S.kills) || 0;
      }
      var names = ['score', 'Score', 'totalScore', 'points', 'kills', 'sc', 'fen', 'exp'];
      for (var i = 0; i < names.length; i++) {
        var v = num(window[names[i]]);
        if (v !== null && v > 0) return v;
      }
      // DOM：找 id/class 里带 score 的元素
      var els = document.querySelectorAll('[id*="score" i],[id*="sc" i],[class*="score" i]');
      var best = 0;
      for (var j = 0; j < els.length; j++) {
        var m = (els[j].textContent || '').match(/-?\d{1,9}/g);
        if (m) m.forEach(function (x) { var n = parseInt(x, 10); if (n > best && n < 1e9) best = n; });
      }
      return best;
    } catch (e) { return 0; }
  }

  /* ---------- 与服务器说话 ---------- */
  function api(path, body) {
    /* file:// 直接双击时没有 8790 服务：不发请求，避免控制台刷 ERR_FILE_NOT_FOUND */
    if (location.protocol === 'file:') return Promise.resolve(null);
    var opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    return fetch(API + path, opt).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function act(type, data) {
    return api('/api/act', { room: room, pid: pid, type: type, data: data || {} });
  }

  /* ---------- 席位 ---------- */
  P.claimSeat = function (s) {
    P.seat = s;
    act('seat', { seat: s, name: name });
    render();
    return s;
  };

  /* ---------- 开局 / 上报 ---------- */
  P.start = function () {
    P.round++;
    P.myScore = 0; P.rivalScore = 0;
    P.syncRandom();
    P.on = true;
    act('pvp_start', { seat: P.seat, round: P.round, seed: P.seed, name: name });
    toast('开始第 ' + P.round + ' 局 · 两端随机一致');
    render();
    if (window.DYNET) DYNET.set({ round: P.round, seed: P.seed, on: true });
  };

  var reportT = 0;
  function loop() {
    if (P.on) {
      P.myScore = probeScore();
      if (Date.now() - reportT > 2000) {
        reportT = Date.now();
        act('score', { score: P.myScore, seat: P.seat, name: name, round: P.round });
      }
      render();
    }
    setTimeout(loop, 500);
  }
  setTimeout(loop, 800);

  /* ---------- 接收 ---------- */
  function listen() {
    var since = 0;
    function tick() {
      api('/api/poll?room=' + encodeURIComponent(room) + '&pid=' + pid + '&since=' + since)
        .then(function (j) {
          if (!j || !j.ok) { setTimeout(tick, 2500); return; }
          since = j.seq || since;
          (j.events || []).forEach(function (e) {
            if (e.from === pid) return;
            if (e.type === 'score') {
              var d = e.data || {};
              if (d.round === P.round) {
                P.rivalScore = d.score || 0;
                P.rival = d.name || '对手';
              }
            } else if (e.type === 'pvp_start') {
              var q = e.data || {};
              P.rival = q.name || '对手';
              if (q.round > P.round) {           // 对面开了新局，跟上同一局
                P.round = q.round; P.myScore = 0; P.rivalScore = 0;
                P.seed = q.seed; Math.random = mulberry(q.seed | 0);
                P.on = true;
                toast('对手开了一局 · 同种子跟上了');
                render();
              }
            } else if (e.type === 'seat') {
              var s = (e.data || {});
              if (s.name) P.rival = s.name;
            }
          });
          setTimeout(tick, 0);
        });
    }
    tick();
  }
  listen();

  /* ---------- 结算（三局两胜） ---------- */
  P.settle = function () {
    var win = P.myScore > P.rivalScore;
    if (win) P.wins[0]++; else if (P.myScore < P.rivalScore) P.wins[1]++;
    P.on = false;
    toast(win ? '本局你赢 · ' + P.myScore + ':' + P.rivalScore
      : (P.myScore === P.rivalScore ? '平局 · ' + P.myScore : '本局输 · ' + P.myScore + ':' + P.rivalScore));
    act('pvp_result', { seat: P.seat, mine: P.myScore, rival: P.rivalScore, name: name, round: P.round });
    render();
  };

  /* ---------- 界面 ---------- */
  var ui = null, btn = null, infoEl = null, toastEl = null, toastT = 0;
  function toast(t) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;top:52px;transform:translateX(-50%);z-index:2147483100;' +
        'padding:8px 16px;border-radius:10px;background:rgba(10,18,32,.94);color:#ffd36b;' +
        'font:13px/1.4 "Microsoft YaHei",sans-serif;border:1px solid rgba(255,211,107,.45);' +
        'pointer-events:none;opacity:0;transition:opacity .2s';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = t; toastEl.style.opacity = '1';
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.style.opacity = '0'; }, 2000);
  }

  function render() {
    if (btn) btn.textContent = '双人';
    if (!infoEl) return;
    infoEl.innerHTML =
      '<div style="display:flex;justify-content:space-between"><span style="color:#ff9f43">我' +
      (P.seat ? '（' + P.seat + ' 位）' : '') + '</span><b style="color:#ffd36b;font-size:16px">' + P.myScore + '</b></div>' +
      '<div style="display:flex;justify-content:space-between"><span style="color:#7ef0d8">' + (P.rival || '对手') + '</span>' +
      '<b style="color:#9ff5e0;font-size:16px">' + P.rivalScore + '</b></div>' +
      '<div style="color:#6d86a6;font-size:11px;margin-top:4px">第 ' + P.round + ' 局 · 战绩 ' +
      P.wins[0] + ':' + P.wins[1] + ' · 种子 ' + (P.seed ? String(P.seed).slice(-6) : '—') + '</div>';
  }

  function build() {
    btn = document.createElement('div');
    btn.style.cssText = 'position:fixed;right:14px;bottom:70px;z-index:2147482100;width:46px;height:46px;' +
      'border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;' +
      'background:linear-gradient(135deg,#e85d4a,#a3281b);color:#fff;font:12px/1 "Microsoft YaHei",sans-serif;' +
      'box-shadow:0 4px 16px rgba(0,0,0,.5);border:1px solid rgba(255,159,67,.5);user-select:none';
    btn.textContent = '双人';
    btn.onclick = function () { ui.style.display = ui.style.display === 'flex' ? 'none' : 'flex'; };
    document.body.appendChild(btn);

    ui = document.createElement('div');
    ui.style.cssText = 'position:fixed;right:14px;bottom:124px;z-index:2147482100;width:240px;max-width:88vw;' +
      'display:none;flex-direction:column;gap:9px;padding:12px;border-radius:14px;background:rgba(20,8,8,.96);' +
      'border:1px solid rgba(255,159,67,.4);color:#f0e0d8;font:12.5px/1.5 "Microsoft YaHei",sans-serif;' +
      'box-shadow:0 10px 34px rgba(0,0,0,.65)';
    ui.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between">' +
      '<b style="color:#ff9f43;font-size:13px">双人对战</b>' +
      '<span style="color:#6d86a6;font-size:11px">房间 ' + room + '</span></div>' +
      '<div id="__pvp_info"></div>' +
      '<div style="display:flex;gap:6px">' +
      '<button id="__pvp_a" style="flex:1;height:28px;border-radius:8px;border:1px solid rgba(255,159,67,.45);' +
      'background:rgba(255,159,67,.14);color:#ffd36b;font-size:12px;cursor:pointer">我坐 A 位</button>' +
      '<button id="__pvp_b" style="flex:1;height:28px;border-radius:8px;border:1px solid rgba(126,240,216,.4);' +
      'background:rgba(126,240,216,.12);color:#9ff5e0;font-size:12px;cursor:pointer">我坐 B 位</button></div>' +
      '<div style="display:flex;gap:6px">' +
      '<button id="__pvp_start" style="flex:1;height:30px;border-radius:8px;border:1px solid rgba(255,90,90,.5);' +
      'background:linear-gradient(135deg,#e85d4a,#a3281b);color:#fff;font-size:12.5px;font-weight:700;cursor:pointer">开一局</button>' +
      '<button id="__pvp_end" style="height:30px;padding:0 10px;border-radius:8px;border:1px solid rgba(255,255,255,.18);' +
      'background:rgba(255,255,255,.06);color:#e0d0c8;font-size:12.5px;cursor:pointer">结算</button></div>' +
      '<div style="color:#6d86a6;font-size:10.5px;line-height:1.5">两端点「开一局」会用同一个随机种子，' +
      '敌机/题目完全一致，比的是手速。三局两胜。</div>';
    document.body.appendChild(ui);
    infoEl = ui.querySelector('#__pvp_info');
    ui.querySelector('#__pvp_a').onclick = function () { P.claimSeat('A'); };
    ui.querySelector('#__pvp_b').onclick = function () { P.claimSeat('B'); };
    ui.querySelector('#__pvp_start').onclick = function () { P.start(); };
    ui.querySelector('#__pvp_end').onclick = function () { P.settle(); };
    render();
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'F4') { e.preventDefault(); if (ui) ui.style.display = ui.style.display === 'flex' ? 'none' : 'flex'; }
  });

  P.open = function () { if (ui) ui.style.display = 'flex'; };

  function boot() { build(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
