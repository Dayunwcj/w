/* ===========================================================
   大运游戏厅 · 通用联机底座 net.js  v1
   -----------------------------------------------------------
   给「所有」游戏共用的一套联机外框，不改游戏逻辑：
     · 自动进入同一个房间（默认 DAXIN，可在面板里改）
     · 在线名单 + 谁在玩哪款游戏
     · 房间聊天
     · 操控权接力：一个人拿着"手柄"，其他人看着；一键申请 / 一键让
     · 共享对局状态（键值），给需要同步进度的游戏用：DYNET.set({hp:3})
   API：
     DYNET.join(room,name)   DYNET.set(patch)   DYNET.on(type,fn)
     DYNET.get(key)          DYNET.playerList() DYNET.control
   面板：右下角圆圈按钮，或按 F2 开合。
   =========================================================== */
(function () {
  /* 如果页面是被 起飞大战V10 自己的服务(8765)发出来的，联机接口要指回大厅的 8790 */
  var API = (location.port && location.port !== '8790' && location.port !== '8731') ? 'http://127.0.0.1:8790' : '';
  if (window.DYNET) return;

  var pid = localStorage.getItem('dy_lan_pid');
  if (!pid) { pid = 'p' + Math.random().toString(36).slice(2, 9); localStorage.setItem('dy_lan_pid', pid); }
  var sess = {};
  try { sess = JSON.parse(localStorage.getItem('dy_sess') || '{}') || {}; } catch (e) {}
  var name = localStorage.getItem('dy_lan_name') || sess.user || ('玩家' + pid.slice(-3));
  var room = localStorage.getItem('dy_room') || 'DAXIN';
  var game = (document.title || location.pathname.split('/').pop() || '游戏').slice(0, 20);

  var NET = {
    pid: pid, name: name, room: room, seq: 0, players: [], control: '', state: {},
    online: false, handlers: {}
  };
  window.DYNET = NET;

  NET.on = function (t, fn) { (NET.handlers[t] = NET.handlers[t] || []).push(fn); };
  NET.get = function (k) { return NET.state[k]; };
  NET.playerList = function () { return (NET.players || []).slice(); };   /* 名单副本；NET.players 本身始终是数组 */
  NET.mine = function () { return !NET.control || NET.control === pid; };

  function fire(t, d) { (NET.handlers[t] || []).forEach(function (f) { try { f(d); } catch (e) {} }); }

  function api(path, body) {
    /* file:// 直接双击打开、没起 8790 服务时：不发任何请求，直接当离线处理，
       否则会连出一串 ERR_FILE_NOT_FOUND 和未捕获的 Failed to fetch */
    if (location.protocol === 'file:') return Promise.resolve({ ok: false, offline: true });
    var opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    return fetch(API + path, opt).then(function (r) { return r.json(); })
      .catch(function (e) { return { ok: false, offline: true, error: String((e && e.message) || e) }; });
  }

  /* ---------- 进房 ---------- */
  NET.join = function (code, nm) {
    if (code) room = code;
    if (nm) name = nm;
    localStorage.setItem('dy_room', room);
    localStorage.setItem('dy_lan_name', name);
    NET.room = room; NET.name = name;
    return api('/api/join', { room: room, pid: pid, name: name, game: game }).then(function (j) {
      if (!j || j.ok === false) { NET.online = false; render(); return j; }
      NET.online = true; NET.seq = j.seq || 0;
      NET.players = j.players || []; NET.control = j.control || '';
      NET.state = j.state || {}; NET.rev = j.rev || 0;
      render(); poll(); return j;
    }).catch(function () { NET.online = false; render(); });
  };

  /* ---------- 长轮询 ---------- */
  var polling = false;
  function poll() {
    if (polling) return;
    polling = true;
    api('/api/poll?room=' + encodeURIComponent(room) + '&pid=' + pid + '&since=' + NET.seq)
      .then(function (j) {
        polling = false;
        if (!j || !j.ok) { setTimeout(poll, 2000); return; }
        NET.online = true;
        NET.seq = j.seq || NET.seq;
        NET.players = j.players || [];
        if (typeof j.control === 'string') NET.control = j.control;
        (j.events || []).forEach(handleEvent);
        render();
        setTimeout(poll, 0);
      })
      .catch(function () { polling = false; NET.online = false; render(); setTimeout(poll, 2500); });
  }

  function handleEvent(e) {
    if (e.type === 'state' && e.data && e.data.patch) {
      for (var k in e.data.patch) NET.state[k] = e.data.patch[k];
      NET.rev = e.data.rev;
      fire('state', e.data.patch);
    } else if (e.type === 'control') {
      NET.control = (e.data && e.data.pid) || '';
      fire('control', NET.control);
      if (NET.control && NET.control !== pid && e.data && e.data.name)
        toast('现在是 ' + e.data.name + ' 在玩');
      else if (NET.control === pid) toast('操控权在你手上');
    } else if (e.type === 'chat') {
      fire('chat', e.data || {});
      addLog(((e.data && e.data.name) || '某人') + '：' + ((e.data && e.data.text) || ''));
    } else if (e.type === 'join' || e.type === 'leave') {
      fire(e.type, e.data || {});
    }
  }

  /* ---------- 改状态 / 聊天 / 接力 ---------- */
  NET.set = function (patch) {
    return api('/api/setstate', { room: room, pid: pid, patch: patch || {} });
  };
  NET.say = function (text) {
    return api('/api/act', { room: room, pid: pid, type: 'chat', data: { text: text, name: name } });
  };
  NET.claim = function () { return api('/api/claim', { room: room, pid: pid, name: name }); };
  NET.grant = function (to) { return api('/api/grant', { room: room, pid: pid, to: to }); };
  NET.setGame = function (g) {
    game = g;
    return api('/api/act', { room: room, pid: pid, type: 'playing', data: { game: g } });
  };

  /* ---------- 界面 ---------- */
  var ui = null, listEl = null, logEl = null, inputEl = null, dotEl = null, btn = null;
  var logs = [];

  function addLog(t) {
    logs.push(t);
    if (logs.length > 60) logs.shift();
    if (logEl) {
      logEl.innerHTML = '';
      logs.forEach(function (s) {
        var d = document.createElement('div');
        d.textContent = s;
        d.style.cssText = 'margin:2px 0;word-break:break-word';
        logEl.appendChild(d);
      });
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  var toastEl = null, toastT = 0;
  function toast(t) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483000;' +
        'padding:8px 16px;border-radius:10px;background:rgba(10,18,32,.92);color:#9ff5e0;' +
        'font:13px/1.4 "Microsoft YaHei",sans-serif;border:1px solid rgba(126,240,216,.4);' +
        'pointer-events:none;opacity:0;transition:opacity .2s';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = t;
    toastEl.style.opacity = '1';
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.style.opacity = '0'; }, 1800);
  }

  function build() {
    btn = document.createElement('div');
    btn.id = '__dynet_btn';
    btn.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147482000;width:46px;height:46px;' +
      'border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;' +
      'background:linear-gradient(135deg,#2b6fd6,#1747a0);color:#fff;font:13px/1 "Microsoft YaHei",sans-serif;' +
      'box-shadow:0 4px 16px rgba(0,0,0,.5);border:1px solid rgba(126,240,216,.45);user-select:none';
    btn.textContent = '联机';
    btn.onclick = toggle;
    document.body.appendChild(btn);

    ui = document.createElement('div');
    ui.id = '__dynet_ui';
    ui.style.cssText = 'position:fixed;right:14px;bottom:70px;z-index:2147482000;width:264px;max-width:88vw;' +
      'max-height:74vh;display:none;flex-direction:column;gap:8px;padding:12px;border-radius:14px;' +
      'background:rgba(8,14,26,.96);border:1px solid rgba(120,180,255,.3);color:#dbe6f5;' +
      'font:12.5px/1.5 "Microsoft YaHei",system-ui,sans-serif;box-shadow:0 10px 34px rgba(0,0,0,.6)';
    ui.innerHTML =
      '<div style="display:flex;align-items:center;gap:6px">' +
      '<b style="color:#7ef0d8;font-size:13px">大运联机</b>' +
      '<span id="__dynet_dot" style="width:7px;height:7px;border-radius:50%;background:#5d6d82;display:inline-block"></span>' +
      '<span id="__dynet_stat" style="color:#6d86a6;font-size:11px">连接中…</span></div>' +
      '<div id="__dynet_list" style="font-size:12px;color:#c3d4ea"></div>' +
      '<div id="__dynet_log" style="height:104px;overflow-y:auto;background:rgba(0,0,0,.35);' +
      'border-radius:8px;padding:6px;font-size:12px;color:#9fb4cd"></div>' +
      '<div style="display:flex;gap:6px">' +
      '<input id="__dynet_in" placeholder="说句话…" style="flex:1;min-width:0;height:30px;border-radius:8px;' +
      'border:1px solid rgba(120,180,255,.28);background:rgba(0,0,0,.45);color:#eaf4ff;padding:0 8px;font-size:12.5px">' +
      '<button id="__dynet_send" style="height:30px;padding:0 10px;border-radius:8px;border:1px solid rgba(74,168,255,.45);' +
      'background:#1d4fa8;color:#fff;font-size:12.5px;cursor:pointer">发送</button></div>' +
      '<div style="display:flex;gap:6px">' +
      '<button id="__dynet_claim" style="flex:1;height:30px;border-radius:8px;border:1px solid rgba(126,240,216,.4);' +
      'background:rgba(126,240,216,.12);color:#9ff5e0;font-size:12.5px;cursor:pointer">我要接力</button>' +
      '<button id="__dynet_room" style="height:30px;padding:0 10px;border-radius:8px;border:1px solid rgba(255,255,255,.18);' +
      'background:rgba(255,255,255,.06);color:#c8d8ec;font-size:12.5px;cursor:pointer">换房间</button></div>';
    document.body.appendChild(ui);

    listEl = ui.querySelector('#__dynet_list');
    logEl = ui.querySelector('#__dynet_log');
    inputEl = ui.querySelector('#__dynet_in');
    dotEl = ui.querySelector('#__dynet_dot');
    var statEl = ui.querySelector('#__dynet_stat');

    ui.querySelector('#__dynet_send').onclick = function () {
      var t = (inputEl.value || '').trim();
      if (!t) return;
      inputEl.value = '';
      NET.say(t);
    };
    inputEl.onkeydown = function (ev) { if (ev.key === 'Enter') ui.querySelector('#__dynet_send').click(); };
    ui.querySelector('#__dynet_claim').onclick = function () {
      NET.claim().then(function (j) {
        if (!j.ok) toast((j.who || '有人') + ' 正在玩，等他让');
        render();
      });
    };
    ui.querySelector('#__dynet_room').onclick = function () {
      var r = prompt('房间号（同一个房间＝同一局）', room);
      if (r && r.trim()) { api('/api/leave', { room: room, pid: pid }); NET.join(r.trim().toUpperCase()); toast('进入房间 ' + r.trim().toUpperCase()); }
    };
    NET._statEl = statEl;
    render();
  }

  function render() {
    if (btn) btn.textContent = (NET.players.length || 0) + '人';
    if (dotEl) dotEl.style.background = NET.online ? '#39d98a' : '#5d6d82';
    if (NET._statEl) NET._statEl.textContent = NET.online ? ('房间 ' + room) : '未连接';
    if (!listEl) return;
    listEl.innerHTML = '';
    var head = document.createElement('div');
    head.style.cssText = 'color:#6d86a6;font-size:11px;margin-bottom:4px';
    head.textContent = '在线 ' + NET.players.length + ' · ' + (NET.control ? ('操控：' + (whoName(NET.control))) : '操控：自由');
    listEl.appendChild(head);
    NET.players.forEach(function (p) {
      var d = document.createElement('div');
      var mine = p.pid === pid;
      var hold = NET.control === p.pid;
      d.style.cssText = 'display:flex;justify-content:space-between;gap:8px;padding:2px 0;' +
        'color:' + (mine ? '#9ff5e0' : '#c3d4ea') + ';opacity:' + (p.online ? 1 : .45);
      var left = document.createElement('span');
      left.textContent = (hold ? '🎮 ' : '') + p.name + (mine ? '（我）' : '');
      var right = document.createElement('span');
      right.style.cssText = 'color:#6d86a6;font-size:11px;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      right.textContent = p.game || '';
      d.appendChild(left); d.appendChild(right);
      if (NET.control === pid && !mine && p.online) {
        d.style.cursor = 'pointer';
        d.title = '把操控权让给他';
        d.onclick = function () { NET.grant(p.pid).then(function () { toast('已让给 ' + p.name); }); };
      }
      listEl.appendChild(d);
    });
  }

  function whoName(id) {
    for (var i = 0; i < NET.players.length; i++) if (NET.players[i].pid === id) return NET.players[i].name;
    return '某人';
  }

  function toggle() {
    if (!ui) return;
    ui.style.display = (ui.style.display === 'flex') ? 'none' : 'flex';
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'F2') { e.preventDefault(); toggle(); }
  });

  /* ---------- 启动 ---------- */
  function boot() {
    build();
    NET.join(room, name).then(function () {
  /* 如果页面是被 起飞大战V10 自己的服务(8765)发出来的，联机接口要指回大厅的 8790 */
  var API = (location.port && location.port !== '8790' && location.port !== '8731') ? 'http://127.0.0.1:8790' : '';
      NET.setGame(game);
      // 换游戏/换页面时把"我在玩什么"同步过去
      setInterval(function () { if (NET.online) NET.setGame(game); }, 20000);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
