// ########################################################################################
// ##  2077 异能丧尸危机 V8.2 - 完整整合版                              ##
// ########################################################################################

const cv = document.getElementById('cv'), cx = cv.getContext('2d');
let CW = cv.width = innerWidth, CH = cv.height = innerHeight;
addEventListener('resize', () => { CW = cv.width = innerWidth; CH = cv.height = innerHeight; });
const $ = id => document.getElementById(id);

// =========================================================================
// 所有数据定义（必须在最前面，否则皮肤生成会崩溃）
// =========================================================================

const QUALITY = { gold: { name: '金', color: '#FFD700', order: 0 }, orange: { name: '橙', color: '#FF8C00', order: 1 }, red: { name: '红', color: '#FF4444', order: 2 }, pink: { name: '粉', color: '#FF69B4', order: 3 }, purple: { name: '紫', color: '#8844FF', order: 4 }, green: { name: '绿', color: '#44FF44', order: 5 }, blue: { name: '蓝', color: '#4488FF', order: 6 }, white: { name: '白', color: '#CCCCCC', order: 7 } };
const QARR = ['gold', 'orange', 'red', 'pink', 'purple', 'green', 'blue', 'white'];

const WEAPONS = { p1: { name: 'G17', dmg: 12, spread: 4, fireRate: 12, bullets: 1, mag: 17, reload: 60, color: '#ddd' }, p2: { name: 'Desert Eagle', dmg: 45, spread: 3, fireRate: 25, bullets: 1, mag: 7, reload: 80, color: '#daa520' }, p3: { name: 'M1911', dmg: 22, spread: 3, fireRate: 15, bullets: 1, mag: 8, reload: 65, color: '#444' }, p4: { name: 'FiveSeven', dmg: 18, spread: 2, fireRate: 10, bullets: 1, mag: 20, reload: 70, color: '#2288cc' }, p5: { name: 'Revolver', dmg: 60, spread: 2, fireRate: 35, bullets: 1, mag: 6, reload: 100, color: '#8B4513' }, p6: { name: 'Tec9', dmg: 15, spread: 6, fireRate: 8, bullets: 1, mag: 32, reload: 75, color: '#666' }, r1: { name: 'AK-47', dmg: 28, spread: 5, fireRate: 10, bullets: 1, mag: 30, reload: 100, color: '#8B4513' }, r2: { name: 'M4A1', dmg: 24, spread: 3, fireRate: 8, bullets: 1, mag: 35, reload: 90, color: '#3a7a3a' }, r3: { name: 'SCAR-H', dmg: 35, spread: 3, fireRate: 9, bullets: 1, mag: 25, reload: 95, color: '#556B2F' }, r4: { name: 'AUG', dmg: 26, spread: 2, fireRate: 8, bullets: 1, mag: 30, reload: 85, color: '#4682B4' }, r5: { name: 'FAMAS', dmg: 23, spread: 4, fireRate: 7, bullets: 1, mag: 30, reload: 90, color: '#2F4F4F' }, r6: { name: 'G36C', dmg: 25, spread: 3, fireRate: 9, bullets: 1, mag: 30, reload: 88, color: '#5F9EA0' }, r7: { name: 'AN-94', dmg: 30, spread: 2, fireRate: 6, bullets: 1, mag: 30, reload: 95, color: '#708090' }, r8: { name: 'Groza', dmg: 38, spread: 4, fireRate: 8, bullets: 1, mag: 30, reload: 100, color: '#2F2F2F' }, smg1: { name: 'MP5', dmg: 16, spread: 4, fireRate: 7, bullets: 1, mag: 30, reload: 70, color: '#666' }, smg2: { name: 'UMP45', dmg: 20, spread: 4, fireRate: 8, bullets: 1, mag: 25, reload: 75, color: '#444' }, smg3: { name: 'Vector', dmg: 18, spread: 3, fireRate: 5, bullets: 1, mag: 25, reload: 65, color: '#FF6347' }, smg4: { name: 'P90', dmg: 15, spread: 3, fireRate: 6, bullets: 1, mag: 50, reload: 85, color: '#9370DB' }, smg5: { name: 'MP70', dmg: 18, spread: 4, fireRate: 6, bullets: 1, mag: 50, reload: 80, color: '#ff00ff' }, sn1: { name: 'AWP', dmg: 120, spread: 1, fireRate: 50, bullets: 1, mag: 5, reload: 150, color: '#2F4F4F' }, sn2: { name: 'Barrett M82', dmg: 200, spread: 1, fireRate: 60, bullets: 1, mag: 10, reload: 180, color: '#1a1a1a' }, sn3: { name: 'SSG08', dmg: 60, spread: 1, fireRate: 30, bullets: 1, mag: 8, reload: 100, color: '#8B7355' }, sn4: { name: 'Dragunov', dmg: 80, spread: 1, fireRate: 35, bullets: 1, mag: 10, reload: 120, color: '#556B2F' }, sg1: { name: 'Remington 870', dmg: 12, spread: 18, fireRate: 40, bullets: 8, mag: 6, reload: 130, color: '#8B4513' }, sg2: { name: 'SPAS-12', dmg: 14, spread: 15, fireRate: 35, bullets: 8, mag: 8, reload: 120, color: '#696969' }, sg3: { name: 'AA-12', dmg: 11, spread: 12, fireRate: 20, bullets: 8, mag: 20, reload: 140, color: '#2F2F2F' }, sg4: { name: 'Striker', dmg: 13, spread: 16, fireRate: 30, bullets: 8, mag: 12, reload: 125, color: '#A0522D' }, sp1: { name: 'Minigun', dmg: 15, spread: 8, fireRate: 4, bullets: 1, mag: 200, reload: 200, color: '#FFD700' }, sp2: { name: 'RPG-7', dmg: 300, spread: 3, fireRate: 80, bullets: 1, mag: 1, reload: 200, color: '#8B0000' }, sp3: { name: 'Flamethrower', dmg: 8, spread: 10, fireRate: 3, bullets: 1, mag: 150, reload: 160, color: '#FF4500' } };

const MELEE = { m1: { name: '拳头', dmg: 10, range: 50, cd: 20, icon: '👊' }, m2: { name: '小刀', dmg: 25, range: 55, cd: 22, icon: '🔪' }, m3: { name: '棒球棍', dmg: 30, range: 65, cd: 30, icon: '🏏' }, m4: { name: '扳手', dmg: 28, range: 55, cd: 25, icon: '🔧' }, m5: { name: '开山刀', dmg: 45, range: 70, cd: 28, icon: '🪓' }, m6: { name: '武士刀', dmg: 65, range: 80, cd: 30, icon: '🗡️' }, m7: { name: '电锯', dmg: 80, range: 60, cd: 5, icon: '🪚' }, m8: { name: '光剑', dmg: 90, range: 75, cd: 20, icon: '⚔️' }, m9: { name: '三叉戟', dmg: 55, range: 85, cd: 35, icon: '🔱' }, m10: { name: '流星锤', dmg: 60, range: 90, cd: 40, icon: '🪝' }, m11: { name: '指虎', dmg: 20, range: 45, cd: 15, icon: '👊' }, m12: { name: '警棍', dmg: 35, range: 60, cd: 22, icon: '🦯' }, m13: { name: '长剑', dmg: 55, range: 85, cd: 32, icon: '🗡️' }, m14: { name: '双刃', dmg: 50, range: 65, cd: 18, icon: '⚔️' }, m15: { name: '镰刀', dmg: 70, range: 78, cd: 35, icon: '🌙' }, m16: { name: '铁锤', dmg: 60, range: 60, cd: 40, icon: '🔨' }, m17: { name: '钢管', dmg: 32, range: 70, cd: 25, icon: '🪵' }, m18: { name: '鱼叉', dmg: 48, range: 88, cd: 33, icon: '🔱' }, m19: { name: '火焰刀', dmg: 75, range: 72, cd: 28, icon: '🔥' }, m20: { name: '冰晶刃', dmg: 68, range: 75, cd: 26, icon: '❄️' }, m21: { name: '毒牙', dmg: 55, range: 65, cd: 20, icon: '🐍' }, m22: { name: '雷刃', dmg: 85, range: 78, cd: 30, icon: '⚡' }, m23: { name: '骨刃', dmg: 42, range: 68, cd: 24, icon: '🦴' }, m24: { name: '链刃', dmg: 72, range: 82, cd: 28, icon: '⛓️' }, m25: { name: '虚空之刃', dmg: 100, range: 85, cd: 25, icon: '🌌' } };

const SKILLS_DATA = { lifesteal: { name: '嗜血', desc: '击杀回复5%HP', max: 5, cost: 1 }, pierce: { name: '穿甲', desc: '子弹穿透+1', max: 3, cost: 1 }, crit: { name: '暴击', desc: '暴击率+5%', max: 5, cost: 1 }, speed: { name: '疾跑', desc: '移速+10%', max: 5, cost: 1 }, damage: { name: '力量', desc: '伤害+8%', max: 5, cost: 1 }, hp: { name: '体魄', desc: '最大HP+20', max: 5, cost: 1 }, ammo: { name: '弹道学', desc: '弹匣+20%', max: 3, cost: 1 }, reload: { name: '快手', desc: '换弹-20%', max: 3, cost: 1 }, harvest: { name: '采集', desc: '采集速度+30%', max: 3, cost: 1 } };
const POWERS = { teleport: { name: '空间瞬移', energy: 20, icon: '🌀' }, timeSlow: { name: '子弹时间', energy: 30, icon: '⏰' }, spaceCut: { name: '空间斩', energy: 50, icon: '🚪' }, flame: { name: '火焰路径', energy: 25, icon: '🔥' }, frost: { name: '冰霜新星', energy: 35, icon: '❄️' }, shadow: { name: '暗影分身', energy: 40, icon: '👤' }, gravity: { name: '重力场', energy: 50, icon: '🪨' }, heal: { name: '生命涌动', energy: 45, icon: '💚' } };

// 皮肤生成（WEAPONS和MELEE已定义，安全）
const WEAPON_SKINS = {};
Object.keys(WEAPONS).forEach(wid => { WEAPON_SKINS[wid] = {}; QARR.slice(0, 3).forEach(q => { WEAPON_SKINS[wid][q] = { name: `${WEAPONS[wid].name}-${QUALITY[q].name}`, quality: q, icon: '🔫' }; }); });
const MELEE_SKINS = {};
Object.keys(MELEE).forEach(mid => { MELEE_SKINS[mid] = {}; QARR.slice(0, 2).forEach(q => { MELEE_SKINS[mid][q] = { name: `${MELEE[mid].name}-${QUALITY[q].name}`, quality: q, icon: MELEE[mid].icon || '🗡️' }; }); });

const CRAFT_RECIPES = [{ id: 'medkit_plus', name: '超级医疗包', need: { medkit: 2 }, cost: 50, desc: '恢复100%HP', icon: '💊' }, { id: 'ammo_plus', name: '超级弹药包', need: { ammo_pack: 2 }, cost: 40, desc: '所有武器弹药×2', icon: '📦' }, { id: 'power_core', name: '异能核心', need: { power_shard: 3 }, cost: 100, desc: '解锁两个新异能', icon: '🔮' }, { id: 'god_sword', name: '神之刃', need: { atk_boost: 2 }, cost: 200, desc: '伤害永久+50%', icon: '⚔️' }];
const SKILL_POOL = [{ id: 'double_shot', name: '双重射击', desc: '每次射击发射2颗子弹', icon: '🔫', cost: 30 }, { id: 'triple_shot', name: '三重射击', desc: '每次射击发射3颗子弹', icon: '🔫', cost: 60 }, { id: 'fire_aura', name: '火焰光环', desc: '周围敌人持续受伤', icon: '🔥', cost: 40 }, { id: 'ice_trail', name: '寒冰足迹', desc: '移动留下冰冻区域', icon: '❄️', cost: 35 }, { id: 'vampire', name: '吸血', desc: '造成伤害的20%转化为HP', icon: '🧛', cost: 50 }, { id: 'ghost_step', name: '幽灵步', desc: '移速翻倍，无视碰撞', icon: '👻', cost: 45 }, { id: 'bullet_time', name: '子弹时间', desc: '开火时自动减速时间', icon: '⏰', cost: 55 }, { id: 'nova', name: '新星爆发', desc: '每30秒自动释放范围爆炸', icon: '💥', cost: 70 }];
const EXCHANGE_ITEMS = [{ id: 'medkit', name: '医疗包', desc: '恢复50%HP', cost: 30, icon: '💊' }, { id: 'ammo_pack', name: '弹药包', desc: '所有武器弹药补满', cost: 20, icon: '📦' }, { id: 'power_shard', name: '异能碎片', desc: '随机解锁新异能', cost: 50, icon: '🧩' }, { id: 'skin_random', name: '神秘皮肤', desc: '随机获得稀有皮肤', cost: 100, icon: '🎁' }, { id: 'atk_boost', name: '力量增幅', desc: '本局伤害+20%', cost: 80, icon: '💪' }];
const ENDINGS = { good1: { name: '【黎明曙光】', type: 'GOOD', desc: '你摧毁了水晶，变异雨停止，阳光重新洒向大地。', icon: '🌅' }, good2: { name: '【异能守护者】', type: 'GOOD', desc: '你融合了水晶但保持了理智，成为新世界的守护神。', icon: '🛡️' }, good3: { name: '【诺亚方舟】', type: 'GOOD', desc: '你找到地下深层避难所，人类文明得以延续。', icon: '🚢' }, bad1: { name: '【变异同化】', type: 'BAD', desc: '你被变异之雨淋透，变成了一只没有理智的高级丧尸。', icon: '🧟' }, bad2: { name: '【孤独终老】', type: 'BAD', desc: '所有幸存者死亡，你独自在废墟中流浪，最终饿死。', icon: '💀' }, bad3: { name: '【异能反噬】', type: 'BAD', desc: '过度使用异能导致身体崩解，被时空裂缝撕碎。', icon: '💥' }, bad4: { name: '【背叛】', type: 'BAD', desc: '你信任的队友在你背后捅了一刀。', icon: '🗡️' }, bad5: { name: '【傀儡】', type: 'BAD', desc: '陨石核心的精神控制了你。', icon: '🎭' }, egg1: { name: '【大运降临】', type: 'EGG', desc: '一群自称"大运工作室"的人把你请出了游戏。', icon: '🎮' }, egg2: { name: '【胃袋的馈赠】', type: 'EGG', desc: '你吃了神秘便当，变成了一只金色仓鼠。', icon: '🐹' }, hidden: { name: '【真正的2077】', type: 'HIDDEN', desc: '你摘下VR头显，发现自己就是制作人。', icon: '👓' } };
const STORY = { ch1: { title: '第一章：富人区的余晖', text: '你走出豪宅，远处传来求救声。\n\n"嘿！别开枪！我是活人！"阿明从垃圾桶后探出头。', choices: [{ t: '去军事基地', act: () => P.storyRoute = 'truth' }, { t: '直接去陨石坑', act: () => P.storyRoute = 'rush' }] }, ch2: { title: '第二章：变异雨区', text: '酸雨腐蚀建筑。实验室录像：陨石里有活物。\n\n警报响起！', choices: [{ t: '迎战！', act: () => { } }] }, ch3: { title: '第三章：地下军事基地', text: '军方进行了人体实验。肉山BOSS"原型体-0"挡路。', choices: [{ t: '按下按钮', act: () => P.destroyBase = true }, { t: '带走数据', act: () => P.takeData = true }] }, ch4: { title: '第四章：陨石坑核心', text: '巨大紫色水晶悬浮在空中。', choices: [{ t: '摧毁水晶', act: () => P.finalChoice = 'destroy' }, { t: '融合水晶', act: () => P.finalChoice = 'merge' }, { t: '时间回溯', act: () => P.finalChoice = 'rewind' }] } };

// =========================================================================
// 全局变量
// =========================================================================
let curUser = '', frame = 0;
const G = { running: false, player: null, zombies: [], bullets: [], particles: [], drops: [], trees: [], rocks: [], ores: [], keys: {}, mouseX: CW / 2, mouseY: CH / 2, shooting: false, camera: { x: 0, y: 0 }, kills: 0, day: 1, dayTimer: 0, hotbarIndex: 0, shake: 0, chapter: 0, powerUses: 0 };
let P = { hp: 100, hpMax: 100, energy: 0, energyMax: 100, coins: 0, killPoints: 0, weapon: 'r1', melee: 'm1', skin: 'default', weaponSkin: null, meleeSkin: null, weapons: ['r1', 'p1', 'smg1'], meleeWeapons: ['m1', 'm2'], skins: ['default'], weaponSkins: [], meleeSkins: [], powers: ['teleport', 'timeSlow'], skills: {}, skillPoolEquipped: [], inventory: {}, admin: false, storyRoute: '', finalChoice: '', destroyBase: false, takeData: false, unlockedEndings: [], atkBuff: 0 };

// =========================================================================
// 工具函数
// =========================================================================
function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); }
function spawnParticles(x, y, c, n, s) { for (let i = 0; i < n && G.particles.length < 150; i++) G.particles.push({ x, y, vx: (Math.random() - .5) * s * 2, vy: (Math.random() - .5) * s * 2, life: 1, color: c, size: Math.random() * 3 + 1 }); }
function inView(x, y, pad = 80) { return x > G.camera.x - pad && x < G.camera.x + CW + pad && y > G.camera.y - pad && y < G.camera.y + CH + pad; }
function showStory(chapterId) { G.running = false; const s = STORY[chapterId]; $('storyTitle').textContent = s.title; $('storyText').textContent = s.text; const cc = $('storyChoices'); cc.innerHTML = ''; s.choices.forEach(c => { const b = document.createElement('button'); b.className = 'choiceBtn'; b.textContent = c.t; b.onclick = () => { c.act(); closeStory(); }; cc.appendChild(b); }); $('storyOverlay').classList.remove('hidden'); }
function closeStory() { G.running = true; $('storyOverlay').classList.add('hidden'); }
function triggerEnding(id) { G.running = false; const e = ENDINGS[id]; P.unlockedEndings.push(id); $('endingTitle').textContent = e.icon + ' ' + e.name; $('endingTitle').style.color = e.type === 'GOOD' ? '#44ff44' : e.type === 'BAD' ? '#ff4444' : e.type === 'EGG' ? '#ffaa00' : '#ff00ff'; $('endingType').textContent = e.type === 'GOOD' ? '✅ 好结局' : e.type === 'BAD' ? '❌ 坏结局' : e.type === 'EGG' ? '🥚 彩蛋结局' : '🔒 隐藏结局'; $('endingDesc').textContent = e.desc; $('endingStats').textContent = `杀戮点:${P.killPoints} | 击杀:${G.kills} | 天数:${G.day}`; $('endingScreen').classList.remove('hidden'); }
function returnToMenu() { $('endingScreen').classList.add('hidden'); $('menuScreen').classList.remove('hidden'); }

// =========================================================================
// 玩家/丧尸/子弹
// =========================================================================
class Player {
    constructor() { this.x = 0; this.y = 0; this.size = 18; this.baseSpeed = 4.5; this.dir = 0; this.fireCD = 0; this.meleeCD = 0; this.reloadTimer = 0; this.reloading = false; this.invuln = 0; this.magAmmo = {}; Object.keys(WEAPONS).forEach(k => this.magAmmo[k] = WEAPONS[k].mag); this.animT = 0; this.attackAnim = 0; }
    get speed() { return this.baseSpeed * (1 + (P.skills.speed || 0) * .1) * (P.skillPoolEquipped.includes('ghost_step') ? 2 : 1); }
    update() {
        if (G.keys['escape']) { G.keys['escape'] = false; showPanel('settings'); return; }
        if (this.invuln > 0) this.invuln--; if (this.fireCD > 0) this.fireCD--; if (this.meleeCD > 0) this.meleeCD--;
        if (this.reloading) { this.reloadTimer--; if (this.reloadTimer <= 0) { this.reloading = false; this.magAmmo[P.weapon] = Math.floor(WEAPONS[P.weapon].mag * (1 + (P.skills.ammo || 0) * .2)); } }
        let mx = 0, my = 0; if (G.keys['w'] || G.keys['arrowup']) my -= 1; if (G.keys['s'] || G.keys['arrowdown']) my += 1; if (G.keys['a'] || G.keys['arrowleft']) mx -= 1; if (G.keys['d'] || G.keys['arrowright']) mx += 1;
        if (mx || my) { const l = Math.sqrt(mx * mx + my * my); this.x += mx / l * this.speed; this.y += my / l * this.speed; }
        this.x = Math.max(-2500, Math.min(2500, this.x)); this.y = Math.max(-2500, Math.min(2500, this.y));
        this.dir = Math.atan2(G.mouseY - CH / 2, G.mouseX - CW / 2); this.animT += Math.sqrt(mx * mx + my * my) * .3;
        if (G.kills >= 5 && G.chapter === 0) { G.chapter = 1; showStory('ch1'); }
        else if (G.kills >= 20 && G.chapter === 1) { G.chapter = 2; showStory('ch2'); }
        else if (G.kills >= 50 && G.chapter === 2) { G.chapter = 3; showStory('ch3'); }
        else if (G.kills >= 100 && G.chapter === 3) { G.chapter = 4; showStory('ch4'); }
        if (G.shooting && !this.reloading && this.fireCD <= 0) {
            const w = WEAPONS[P.weapon]; let bullets = w.bullets;
            if (P.skillPoolEquipped.includes('double_shot')) bullets *= 2;
            if (P.skillPoolEquipped.includes('triple_shot')) bullets = Math.max(bullets, 3);
            if (P.admin || this.magAmmo[P.weapon] > 0) {
                if (!P.admin) this.magAmmo[P.weapon] -= Math.min(bullets, w.bullets);
                this.fireCD = w.fireRate * (1 - (P.skills.reload || 0) * .2); G.shake = 2;
                const px = this.x + Math.cos(this.dir) * 22, py = this.y + Math.sin(this.dir) * 25;
                for (let i = 0; i < bullets; i++) { const s = (Math.random() - .5) * w.spread * (Math.PI / 180); G.bullets.push(new Bullet(px, py, this.dir + s, w.dmg * (1 + P.atkBuff), w.color)); }
                spawnParticles(px, py, w.color, 3, 3); if (!P.admin && this.magAmmo[P.weapon] <= 0) this.startReload();
            }
        }
        if (G.keys['f'] && this.meleeCD <= 0) { this.meleeCD = MELEE[P.melee].cd; this.attackAnim = 10; const r = MELEE[P.melee]; G.zombies.forEach(z => { const d = Math.sqrt((z.x - this.x) ** 2 + (z.y - this.y) ** 2); if (d < r.range && Math.abs(angleDiff(this.dir, Math.atan2(z.y - this.y, z.x - this.x))) < .8) { z.hp -= r.dmg; spawnParticles(z.x, z.y, '#ff0', 5, 4); if (z.hp <= 0) { z.alive = false; G.kills++; P.killPoints++; P.coins += 5; } } }); }
        if (G.keys['e']) { this.tryHarvest(); G.keys['e'] = false; }
        if (G.keys['1']) usePower(0); if (G.keys['2']) usePower(1); if (G.keys['3']) usePower(2); if (G.keys['4']) usePower(3);
        if (G.keys['tab'] || G.keys['fad']) { G.keys['tab'] = false; G.keys['fad'] = false; showPanel('inventory'); }
        if (G.keys['c']) showPanel('craft');
        if (G.keys['g']) doGacha(); if (G.keys['h']) showPanel('skills');
        if (P.hp <= 0) {
            if (G.powerUses > 200) triggerEnding('bad3');
            else if (P.finalChoice === 'merge') triggerEnding('bad1');
            else triggerEnding('bad2');
        }
        G.camera.x = this.x - CW / 2; G.camera.y = this.y - CH / 2;
    }
    startReload() { if (this.reloading) return; const w = WEAPONS[P.weapon]; this.reloading = true; this.reloadTimer = Math.floor(w.reload * (1 - (P.skills.reload || 0) * .2)); }
    tryHarvest() {
        for (let t of G.trees) { if (Math.sqrt((t.x - this.x) ** 2 + (t.y - this.y) ** 2) < 50) { t.hp -= P.admin ? 10 : 1; spawnParticles(t.x, t.y, '#8B4513', 3, 3); if (t.hp <= 0) { P.inventory.wood = (P.inventory.wood || 0) + 3; G.trees.splice(G.trees.indexOf(t), 1); } return; } }
        for (let r of G.rocks) { if (Math.sqrt((r.x - this.x) ** 2 + (r.y - this.y) ** 2) < 50) { r.hp -= P.admin ? 10 : 1; spawnParticles(r.x, r.y, '#888', 3, 3); if (r.hp <= 0) { P.inventory.stone = (P.inventory.stone || 0) + 2; G.rocks.splice(G.rocks.indexOf(r), 1); } return; } }
    }
    draw() {
        cx.save(); cx.translate(CW / 2 + G.shake * (Math.random() - .5), CH / 2 + G.shake * (Math.random() - .5)); cx.rotate(this.dir);
        cx.fillStyle = P.skin === 'admin' ? '#ff00ff' : P.skin === 'demon' ? '#ff4444' : P.skin === 'cyber' ? '#00ffff' : '#2255aa';
        cx.fillRect(-12, -14, 24, 28); cx.fillStyle = '#ffcc99'; cx.fillRect(-8, -22, 16, 12); cx.fillStyle = '#00aaff'; cx.fillRect(2, -20, 4, 4);
        const lo = Math.sin(this.animT) * 4; cx.fillStyle = '#0a2255'; cx.fillRect(-10, 14, 8, 10 + lo); cx.fillRect(2, 14, 8, 10 - lo);
        const w = WEAPONS[P.weapon]; cx.fillStyle = w.color; cx.fillRect(8, -3, 24, 5);
        if (this.attackAnim > 0) { cx.fillStyle = '#aaa'; cx.fillRect(12, -2, 18, 3); this.attackAnim--; }
        cx.restore();
    }
}
class Zombie { constructor(x, y, t) { this.x = x; this.y = y; this.type = t; this.hp = t === 'boss' ? 500 : t === 'elite' ? 150 : 50; this.maxHp = this.hp; this.speed = t === 'boss' ? .5 : t === 'elite' ? 2 : 1.2; this.animT = 0; this.alive = true; this.atkCD = 0; } update() { const dx = G.player.x - this.x, dy = G.player.y - this.y, d = Math.sqrt(dx * dx + dy * dy); if (d > 30) { this.x += dx / d * this.speed; this.y += dy / d * this.speed; } else { if (this.atkCD <= 0) { P.hp -= this.type === 'boss' ? 20 : 8; G.player.invuln = 20; G.shake = 5; this.atkCD = 30; } } if (this.atkCD > 0) this.atkCD--; this.animT += .1; } draw() { cx.save(); cx.translate(this.x - G.camera.x, this.y - G.camera.y); cx.fillStyle = this.type === 'boss' ? '#553333' : this.type === 'elite' ? '#445533' : '#3a5a3a'; cx.fillRect(-12, -14, 24, 28); cx.fillStyle = '#558855'; cx.fillRect(-8, -22, 16, 12); cx.fillStyle = '#f00'; cx.shadowColor = '#f00'; cx.shadowBlur = 4; cx.fillRect(-4, -20, 3, 3); cx.fillRect(2, -20, 3, 3); cx.shadowBlur = 0; cx.fillStyle = '#4a664a'; cx.fillRect(-16, -10 + Math.sin(this.animT) * 4, 6, 16); cx.fillRect(10, -10 - Math.sin(this.animT) * 4, 6, 16); if (this.hp < this.maxHp) { cx.fillStyle = '#222'; cx.fillRect(-15, -30, 30, 3); cx.fillStyle = '#f00'; cx.fillRect(-15, -30, 30 * (this.hp / this.maxHp), 3); } cx.restore(); } }
class Bullet { constructor(x, y, dir, dmg, c) { this.x = x; this.y = y; this.vx = Math.cos(dir) * 14; this.vy = Math.sin(dir) * 14; this.dmg = dmg; this.color = c; this.life = 80; this.hit = false; } update() { this.x += this.vx; this.y += this.vy; this.life--; for (let z of G.zombies) { if (!z.alive) continue; if (Math.sqrt((z.x - this.x) ** 2 + (z.y - this.y) ** 2) < 20) { z.hp -= this.dmg; spawnParticles(this.x, this.y, '#ff0', 3, 3); if (z.hp <= 0) { z.alive = false; G.kills++; P.killPoints++; P.coins += 5; } this.hit = true; break; } } if (this.x < -200 || this.x > CW + 200 || this.y < -200 || this.y > CH + 200) this.hit = true; } draw() { cx.save(); cx.translate(this.x - G.camera.x, this.y - G.camera.y); cx.fillStyle = this.color; cx.shadowColor = this.color; cx.shadowBlur = 6; cx.fillRect(-5, -1, 10, 2); cx.restore(); } }

// =========================================================================
// 世界/抽卡/技能/皮肤/合成/渲染/HUD/面板/登录/主循环
// =========================================================================
function generateWorld() { G.trees = []; G.rocks = []; G.ores = []; G.zombies = []; for (let i = 0; i < 300; i++) G.trees.push({ x: (Math.random() - .5) * 5000, y: (Math.random() - .5) * 5000, hp: 3, size: 20 + Math.random() * 15 }); for (let i = 0; i < 200; i++) G.rocks.push({ x: (Math.random() - .5) * 5000, y: (Math.random() - .5) * 5000, hp: 3, size: 15 + Math.random() * 10 }); for (let i = 0; i < 20; i++) spawnZombie(); }
function spawnZombie() { const a = Math.random() * Math.PI * 2, d = 400 + Math.random() * 600; G.zombies.push(new Zombie(G.player.x + Math.cos(a) * d, G.player.y + Math.sin(a) * d, Math.random() < .03 ? 'boss' : Math.random() < .15 ? 'elite' : 'normal')); }
function usePower(idx) { const pk = P.powers[idx]; if (!pk) return; const p = POWERS[pk]; if (P.energy < p.energy) return; P.energy -= p.energy; G.powerUses++; spawnParticles(G.player.x, G.player.y, '#8844ff', 15, 8); }

function doGacha() {
    if (P.coins < 200) { alert('需要200🪙金币！'); return; }
    P.coins -= 200;
    const r = ['获得金币×100', '获得杀戮点×10', '获得随机皮肤'][Math.floor(Math.random() * 3)];
    const el = $('gachaResult'); if (el) el.textContent = '🎰 ' + r;
    const el2 = $('gachaResultStandalone'); if (el2) el2.textContent = '🎰 ' + r;
}

function switchSkillTab(tab) {
    ['tree', 'pool', 'shop', 'gacha'].forEach(t => { const el = $('skill' + t.charAt(0).toUpperCase() + t.slice(1) + 'Content'); if (el) el.classList.add('hidden'); });
    document.querySelectorAll('.skillTabs .tabBtn').forEach((b, i) => { b.classList.toggle('active', ['tree', 'pool', 'shop', 'gacha'][i] === tab); });
    if (tab === 'tree') { renderSkillTree(); const el = $('skillTreeContent'); if (el) el.classList.remove('hidden'); }
    if (tab === 'pool') { renderSkillPool(); const el = $('skillPoolContent'); if (el) el.classList.remove('hidden'); }
    if (tab === 'shop') { renderSkillShop(); const el = $('skillShopContent'); if (el) el.classList.remove('hidden'); }
    if (tab === 'gacha') { const el = $('skillGachaContent'); if (el) el.classList.remove('hidden'); }
}
function renderSkillTree() { const el = $('skillTreeContent'); if (!el) return; el.innerHTML = ''; $('skillPoints').textContent = P.killPoints; Object.entries(SKILLS_DATA).forEach(([k, v]) => { const lv = P.skills[k] || 0; el.innerHTML += `<div class="skillNode"><div><strong>${v.name}</strong> Lv.${lv}/${v.max}<br><span style="color:#aaa;font-size:11px">${v.desc}</span></div><button onclick="buySkill('${k}')" ${lv >= v.max || P.killPoints < v.cost ? 'disabled' : ''}>${lv >= v.max ? 'MAX' : v.cost + '🔥'}</button></div>`; }); }
function renderSkillPool() { const el = $('skillPoolContent'); if (!el) return; el.innerHTML = ''; SKILL_POOL.forEach(sp => { const eq = P.skillPoolEquipped.includes(sp.id); el.innerHTML += `<div class="poolNode"><span style="font-size:20px">${sp.icon}</span> <strong>${sp.name}</strong><br><span style="color:#aaa;font-size:11px">${sp.desc}</span><br><button onclick="equipSkillPool('${sp.id}')" ${eq ? 'disabled' : ''}>${eq ? '已装备' : sp.cost + '🔥'}</button></div>`; }); }
function renderSkillShop() { const el = $('skillShopContent'); if (!el) return; el.innerHTML = ''; EXCHANGE_ITEMS.forEach((it, i) => { el.innerHTML += `<div class="shopNode"><div><span style="font-size:20px">${it.icon}</span> <strong>${it.name}</strong><br><span style="color:#aaa;font-size:11px">${it.desc}</span></div><button onclick="doExchange(${i})" ${P.killPoints < it.cost ? 'disabled' : ''}>${it.cost}🔥</button></div>`; }); }
function buySkill(k) { const v = SKILLS_DATA[k]; if ((P.skills[k] || 0) >= v.max || P.killPoints < v.cost) return; P.killPoints -= v.cost; P.skills[k] = (P.skills[k] || 0) + 1; renderSkillTree(); }
function equipSkillPool(id) { if (P.skillPoolEquipped.includes(id) || P.killPoints < (SKILL_POOL.find(s => s.id === id).cost)) return; P.killPoints -= SKILL_POOL.find(s => s.id === id).cost; P.skillPoolEquipped.push(id); renderSkillPool(); }
function doExchange(idx) { const item = EXCHANGE_ITEMS[idx]; if (P.killPoints < item.cost) return; P.killPoints -= item.cost; if (item.id === 'medkit') P.hp = Math.min(P.hpMax, P.hp + P.hpMax * .5); else if (item.id === 'ammo_pack') Object.keys(WEAPONS).forEach(k => G.player.magAmmo[k] = WEAPONS[k].mag); alert(`✅ ${item.name}`); renderSkillShop(); }

function renderSkinTab(tab) {
    document.querySelectorAll('.tabs .tabBtn').forEach((b, i) => { b.classList.toggle('active', ['player', 'weapons', 'melee'][i] === tab); });
    const el = $('skinList'); if (!el) return; el.innerHTML = '';
    if (tab === 'player') { P.skins.forEach(s => { el.innerHTML += `<div class="skinCard ${P.skin === s ? 'equipped' : ''}" onclick="P.skin='${s}'">👤<br>${s}</div>`; }); }
    else if (tab === 'weapons') { P.weaponSkins.forEach(sid => { const parts = sid.split('_'), wid = parts[0], q = parts[1], info = WEAPON_SKINS[wid][q]; el.innerHTML += `<div class="skinCard q-${q} ${P.weaponSkin === sid ? 'equipped' : ''}" onclick="P.weaponSkin='${sid}'"><span class="icon">🔫</span><br>${info.name}<span class="quality">${QUALITY[q].name}</span></div>`; }); }
    else if (tab === 'melee') { P.meleeSkins.forEach(sid => { const parts = sid.split('_'), mid = parts[0], q = parts[1], info = MELEE_SKINS[mid][q]; el.innerHTML += `<div class="skinCard q-${q} ${P.meleeSkin === sid ? 'equipped' : ''}" onclick="P.meleeSkin='${sid}'"><span class="icon">${info.icon}</span><br>${info.name}<span class="quality">${QUALITY[q].name}</span></div>`; }); }
}

function renderCraft() { const el = $('craftList'); if (!el) return; el.innerHTML = ''; CRAFT_RECIPES.forEach((cr, i) => { const can = Object.entries(cr.need).every(([k, v]) => (P.inventory[k] || 0) >= v) && P.killPoints >= cr.cost; el.innerHTML += `<div class="craftNode"><div><span style="font-size:20px">${cr.icon}</span> <strong>${cr.name}</strong><br><span style="color:#aaa;font-size:11px">需要:${Object.entries(cr.need).map(([k, v]) => k + '×' + v).join(',')} | 消耗${cr.cost}🔥</span><br><span style="color:#ccc;font-size:11px">${cr.desc}</span></div><button onclick="doCraft(${i})" ${can ? '' : 'disabled'}>合成</button></div>`; }); }
function doCraft(i) { const cr = CRAFT_RECIPES[i]; if (Object.entries(cr.need).some(([k, v]) => (P.inventory[k] || 0) < v) || P.killPoints < cr.cost) return; Object.entries(cr.need).forEach(([k, v]) => P.inventory[k] -= v); P.killPoints -= cr.cost; if (cr.id === 'medkit_plus') P.hp = P.hpMax; else if (cr.id === 'ammo_plus') Object.keys(WEAPONS).forEach(k => G.player.magAmmo[k] *= 2); alert(`✅ 合成成功: ${cr.name}`); renderCraft(); }

function render() {
    cx.fillStyle = '#0a1a0a'; cx.fillRect(0, 0, CW, CH);
    cx.save(); cx.translate((-G.camera.x % 40 + 40) % 40, (-G.camera.y % 40 + 40) % 40); cx.fillStyle = '#1a3a1a'; for (let x = 0; x < CW + 40; x += 40) for (let y = 0; y < CH + 40; y += 40) cx.fillRect(x, y, 39, 39); cx.restore();
    for (let t of G.trees) if (inView(t.x, t.y)) { cx.save(); cx.translate(t.x - G.camera.x, t.y - G.camera.y); cx.fillStyle = '#3a7a3a'; cx.fillRect(-t.size / 2, -t.size, 8, t.size); cx.fillStyle = '#2a5a2a'; cx.beginPath(); cx.arc(0, -t.size, t.size / 2, 0, Math.PI * 2); cx.fill(); cx.restore(); }
    for (let r of G.rocks) if (inView(r.x, r.y)) { cx.save(); cx.translate(r.x - G.camera.x, r.y - G.camera.y); cx.fillStyle = '#666'; cx.beginPath(); cx.arc(0, 0, r.size, 0, Math.PI * 2); cx.fill(); cx.restore(); }
    for (let z of G.zombies) if (inView(z.x, z.y)) z.draw();
    if (G.player) G.player.draw();
    for (let b of G.bullets) if (inView(b.x, b.y)) b.draw();
    for (let p of G.particles) if (inView(p.x, p.y)) { cx.globalAlpha = p.life; cx.fillStyle = p.color; cx.fillRect(p.x - G.camera.x, p.y - G.camera.y, p.size, p.size); }
    cx.globalAlpha = 1;
}
function updateHUD() { if (!G.player) return; $('hpText').textContent = `❤️${Math.ceil(P.hp)}`; $('energyText').textContent = `🌀${Math.floor(P.energy)}%`; $('killsText').textContent = `☠️${G.kills}`; $('coinsText').textContent = `🪙${P.coins}`; $('pointsText').textContent = `🔥杀戮:${P.killPoints}`; $('dayText').textContent = G.dayTimer < 6000 ? `🌅第${G.day}天` : G.dayTimer < 12000 ? `🌇黄昏` : `🌙夜晚`; $('weaponText').textContent = `🔫${WEAPONS[P.weapon].name}`; $('ammoText').textContent = P.admin ? '∞' : G.player.magAmmo[P.weapon]; }

function showPanel(id) {
    G.running = false; $('menuScreen').classList.add('hidden');
    const panel = $(id + 'Panel'); if (panel) panel.classList.remove('hidden');
    if (id === 'skills') switchSkillTab('tree');
    if (id === 'skins') renderSkinTab('player');
    if (id === 'craft') renderCraft();
    if (id === 'endings') { const el = $('endingsList'); if (!el) return; el.innerHTML = ''; Object.entries(ENDINGS).forEach(([k, v]) => { const got = P.unlockedEndings.includes(k); el.innerHTML += `<div style="padding:10px;border:1px solid #333;border-radius:8px;margin-bottom:8px;opacity:${got ? 1 : .3}"><span style="font-size:20px">${v.icon}</span> <strong style="color:${v.type === 'GOOD' ? '#44ff44' : v.type === 'BAD' ? '#ff4444' : v.type === 'EGG' ? '#ffaa00' : '#ff00ff'}">${v.name}</strong><br><span style="color:#aaa;font-size:11px">${got ? v.desc : '???'}</span></div>`; }); }
}
function closePanel(id) { const panel = $(id); if (panel) panel.classList.add('hidden'); $('menuScreen').classList.remove('hidden'); G.running = true; }
function renderInventory(tab) { const el = $('invGrid'); if (!el) return; el.innerHTML = ''; if (tab === 'all') { Object.entries(P.inventory).forEach(([k, v]) => { el.innerHTML += `<div class="invCard">📦<br>${k} ×${v}</div>`; }); } }

function doLogin() {
    const u = $('loginUser').value.trim(), p = $('loginPass').value.trim(); if (!u || !p) return; curUser = u;
    if (u === 'wcj' && p === '686923qq') { P.admin = true; P.hp = 999999; P.weapons = Object.keys(WEAPONS); P.meleeWeapons = Object.keys(MELEE); $('adminBtn').style.display = 'block'; }
    $('loginScreen').classList.add('hidden'); $('menuScreen').classList.remove('hidden'); $('menuUser').textContent = `👤 ${u}${P.admin ? ' | 🔧管理员' : ''}`;
}
function doLogout() { curUser = ''; P.admin = false; $('menuScreen').classList.add('hidden'); $('loginScreen').classList.remove('hidden'); }
function startGame() { G.running = true; $('menuScreen').classList.add('hidden'); $('hud').classList.remove('hidden'); G.player = new Player(); generateWorld(); frame = 0; G.day = 1; G.dayTimer = 0; G.kills = 0; G.chapter = 0; P.finalChoice = ''; }

function gameLoop() {
    requestAnimationFrame(gameLoop); if (!G.running) return;
    frame++; G.shake = Math.max(0, G.shake - .3); G.dayTimer++;
    if (G.dayTimer > 18000) { G.dayTimer = 0; G.day++; for (let i = 0; i < 3; i++) spawnZombie(); }
    if (G.zombies.filter(z => z.alive).length < 10 + G.day * 2 && Math.random() < .02) spawnZombie();
    if (P.energy < P.energyMax) P.energy += .5;
    G.player.update(); G.zombies.forEach(z => z.update()); G.bullets.forEach(b => b.update());
    G.particles = G.particles.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += .05; p.life -= .03; return p.life > 0; });
    G.bullets = G.bullets.filter(b => !b.hit && b.life > 0); G.zombies = G.zombies.filter(z => z.alive);
    render(); updateHUD();
}

document.addEventListener('keydown', e => { G.keys[e.key.toLowerCase()] = true; if (e.key >= '1' && e.key <= '5') G.hotbarIndex = parseInt(e.key) - 1; });
document.addEventListener('keyup', e => { G.keys[e.key.toLowerCase()] = false; });
document.addEventListener('mousemove', e => { G.mouseX = e.clientX; G.mouseY = e.clientY; const cr = $('crosshair'); if (cr) { cr.style.left = e.clientX + 'px'; cr.style.top = e.clientY + 'px'; } });
document.addEventListener('mousedown', e => { if (e.button === 0) G.shooting = true; });
document.addEventListener('mouseup', e => { if (e.button === 0) G.shooting = false; });
document.addEventListener('contextmenu', e => e.preventDefault());
requestAnimationFrame(gameLoop);