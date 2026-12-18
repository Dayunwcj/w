/* 大运工作室 · 统一账户 shared.js
   ---------------------------------------------------------------
   金币 + 经验 + 等级，全工作室所有游戏共用一份。
   账本就放在起飞大战 V9 的主存档 pg_v9_vault 里（players[账号].coins / .exp），
   因为 V9 本来就在这个文件里存 coins，复用它可以不破坏任何旧存档。

   用法：
     DY.name()                     -> 当前账号名
     DY.get()                      -> {name,coins,exp,level,cur,need}
     DY.add({coins:5,exp:2})       -> 加钱加经验，返回最新账户
     DY.set({coins:0})             -> 直接改
     DY.onchange(fn)               -> 账户变化时回调（同页）
   没有 vault 时自动建一个，账号名取 wcj（根账号）。
   --------------------------------------------------------------- */
(function () {
  var VK = 'pg_v9_vault', ROOT = 'wcj';

  function read() {
    try { var v = JSON.parse(localStorage.getItem(VK) || 'null'); return (v && typeof v === 'object') ? v : {}; }
    catch (e) { return {}; }
  }
  function write(v) { try { localStorage.setItem(VK, JSON.stringify(v)); return true; } catch (e) { return false; } }

  function accName(v) {
    v = v || read();
    if (v.rootAdmin) return v.rootAdmin;
    var ks = Object.keys(v.players || {});
    return ks.length ? ks[0] : ROOT;
  }
  function player(v, n) {
    v = v || read(); n = n || accName(v);
    v.players = v.players || {};
    var p = v.players[n];
    if (!p) { p = v.players[n] = { coins: 500, exp: 0, level: 1 }; }
    if (typeof p.coins !== 'number') p.coins = Number(p.coins) || 0;
    if (typeof p.exp !== 'number') p.exp = 0;
    return p;
  }

  /* 等级曲线：1 级 100 经验，越往后越贵，最高按累计算 */
  function needFor(level) { return Math.round(100 * Math.pow(level, 1.55)); }
  function progress(exp) {
    var lv = 1, rest = Math.max(0, exp | 0);
    while (lv < 99 && rest >= needFor(lv)) { rest -= needFor(lv); lv++; }
    return { level: lv, cur: rest, need: needFor(lv) };
  }

  var listeners = [];
  function fire() { for (var i = 0; i < listeners.length; i++) { try { listeners[i](DY.get()); } catch (e) {} } }

  var DY = {
    KEY: VK,
    name: function () { return accName(); },
    raw: function () { return player(); },
    get: function (name) {
      var v = read(), n = name || accName(v), p = player(v, n), pr = progress(p.exp | 0);
      return { name: n, coins: p.coins | 0, exp: p.exp | 0, level: pr.level, cur: pr.cur, need: pr.need };
    },
    set: function (o, name) {
      var v = read(), p = player(v, name);
      if (o && typeof o.coins === 'number') p.coins = Math.max(0, Math.round(o.coins));
      if (o && typeof o.exp === 'number') p.exp = Math.max(0, Math.round(o.exp));
      write(v); fire(); return DY.get(name);
    },
    add: function (o, name) {
      var v = read(), p = player(v, name), before = progress(p.exp | 0).level;
      if (o && o.coins) p.coins = Math.max(0, (p.coins | 0) + Math.round(o.coins));
      if (o && o.exp) p.exp = Math.max(0, (p.exp | 0) + Math.round(o.exp));
      write(v);
      var after = progress(p.exp | 0).level;
      fire();
      var res = DY.get(name);
      res.levelUp = after > before;
      return res;
    },
    needFor: needFor,
    progress: progress,
    onchange: function (fn) { listeners.push(fn); }
  };

  window.DY = DY;
})();
