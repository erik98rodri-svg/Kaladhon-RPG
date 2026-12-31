var O = {
    ArrowUp: `up`,
    ArrowDown: `down`,
    ArrowLeft: `left`,
    ArrowRight: `right`,
    Space: `interact`,
    Enter: `interact`,
    Escape: `menu`,
  },
  k = class {
    keys;
    held = new Set();
    onPress = () => !1;
    capture = null;
    constructor(e) {
      (this.keys = e),
        addEventListener(`keydown`, (e) => {
          if (this.capture) {
            e.preventDefault();
            let t = this.capture;
            (this.capture = null), t(e.code);
            return;
          }
          let t = this.actionFor(e.code);
          t &&
            ((t === `interact` &&
              e.target.closest?.(`button, input, select`)) ||
              (this.held.add(t),
              ((!e.repeat && this.onPress(t)) ||
                (e.code.startsWith(`Arrow`) &&
                  !e.target.closest?.(`.scroll, input, select`))) &&
                e.preventDefault()));
        }),
        addEventListener(`keyup`, (e) => {
          let t = this.actionFor(e.code);
          t && this.held.delete(t);
        }),
        addEventListener(`blur`, () => this.held.clear());
    }
    actionFor(e) {
      return Object.entries(this.keys()).find(([, t]) => t === e)?.[0] ?? O[e];
    }
  },
  A = (e) => 40 + (e - 1) * 35;
function j(e) {
  let t = f[e.id],
    n = { ...t.base };
  for (let r of Object.keys(t.growth)) n[r] += t.growth[r] * (e.level - 1);
  for (let t of Object.values(e.equipment)) {
    let e = h[t]?.bonus ?? {};
    for (let t of Object.keys(e)) n[t] += e[t];
  }
  return n;
}
var M = (e) =>
  f[e.id].skills.filter((t) => t.level <= e.level).map((e) => e.id);
function N(e, t = 1) {
  let n = { id: e, level: t, xp: 0, hp: 0, mp: 0, equipment: {} };
  return P(n), n;
}
function P(e) {
  let t = j(e);
  (e.hp = t.maxHp), (e.mp = t.maxMp);
}
function F(e, t) {
  let n = [];
  for (e.xp += t; e.level < 10 && e.xp >= A(e.level); )
    (e.xp -= A(e.level)), e.level++, n.push(e.level);
  return e.level === 10 && (e.xp = 0), n.length && P(e), n;
}
var I = () => ({
  roghanLook:"linen",
  textSpeed: `normal`,
  textSize: `normal`,
  reduceMotion:
    typeof matchMedia == `function` &&
    matchMedia(`(prefers-reduced-motion: reduce)`).matches,
  keys: {
    up: `KeyW`,
    down: `KeyS`,
    left: `KeyA`,
    right: `KeyD`,
    interact: `KeyE`,
    menu: `KeyM`,
  },
});
function L(e, t, n = I()) {
  return {
    schema: 1,
    mapId: `map_arthanys`,
    x: e,
    y: t,
    quest: `audiencia`,
    party: [N(`roghan`)],
    inventory: {},
    coins: 0,
    flags: [],
    defeated: [],
    opened: [],
    codex: [`kaladhon`, `roghan`, `rodgar`, `arthanys`],
    bestiary: {},
    discovered: {},
    settings: n,
    playSeconds: 0,
    savedAt: ``,
  };
}
var R = { x: 3, y: 8, w: 10, h: 7 };
function z(e, t, n) {
  let r = Math.floor((e + R.x) / 16),
    i = Math.floor((e + R.x + R.w - 0.001) / 16),
    a = Math.floor((t + R.y) / 16),
    o = Math.floor((t + R.y + R.h - 0.001) / 16);
  const bottom=t+R.y+R.h;
  for (let e = a; e <= o; e++)
    for (let t = r; t <= i; t++) if (n(t, e, bottom)) return !0;
  return !1;
}
function B(e, t, n, r, i, contact) {
  let a = Math.max(1, Math.ceil(Math.max(Math.abs(n), Math.abs(r))));
  for (let o = 0; o < a; o++){
    const x=e+n/a,y=t+r/a;
    if(n && !z(x,t,i) && !contact?.(x,t,e,t))e=x;
    if(r && !z(e,y,i) && !contact?.(e,y,e,t))t=y;
  }
  return { x: e, y: t };
}
