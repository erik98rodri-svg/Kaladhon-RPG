function K(e, t = {}, ...n) {
  let r = document.createElement(e);
  for (let [e, n] of Object.entries(t))
    typeof n == `function`
      ? r.addEventListener(e, n)
      : n === !0
        ? r.setAttribute(e, ``)
        : n !== !1 && r.setAttribute(e, n);
  return r.append(...n.filter((e) => e !== null && e !== !1)), r;
}
var q = (e, t, n = {}) => K(`button`, { type: `button`, ...n, click: t }, e),
  J = (e) => document.getElementById(e),
  Y = { lenta: 45, normal: 18, instantanea: 0 },
  X = class {
    speed;
    step = null;
    constructor(e) {
      this.speed = e;
    }
    get open() {
      return this.step !== null;
    }
    advance() {
      this.step?.();
    }
    show(e,onLine) {
      return new Promise((t) => {
        let n = 0,
          r = 0,
          i = 0,
          a = K(`div`, { class: `who` }),
          o = K(`p`, { class: `say`, "aria-live": `polite` }),
          s = q(`Seguir`, () => this.advance(), { class: `next` }),
          c = K(`div`, { class: `dialog` }, a, o, s);
        if(onLine)c.append(q("Omitir",()=>{
          clearInterval(r);this.step=null;c.remove();t();
        },{class:"skipScene"}));
        J(`overlay`).append(c);
        let l = () => e[n].text,
          u = () => {
            clearInterval(r),
              onLine?.(e[n]),
              dialogueArt(c, e[n].who),
              (a.textContent = e[n].who),
              (a.hidden = !e[n].who);
            let t = Y[this.speed()];
            (i = t ? 0 : l().length),
              (o.textContent = l().slice(0, i)),
              t &&
                (r = window.setInterval(() => {
                  (o.textContent = l().slice(0, ++i)),
                    i >= l().length && clearInterval(r);
                }, t));
          };
        (this.step = () => {
          if (i < l().length)
            clearInterval(r), (i = l().length), (o.textContent = l());
          else {
            if (++n < e.length) return u();
            clearInterval(r), (this.step = null), c.remove(), t();
          }
        }),
          u(),
          s.focus({ preventScroll: !0 });
      });
    }
  };
function ee(e, t = `Confirmar`, n = `Cancelar`) {
  return new Promise((r) => {
    let i = (e) => {
        o.remove(), r(e);
      },
      a = q(n, () => i(!1)),
      o = K(
        `div`,
        { class: `modal`, role: `alertdialog`, "aria-label": e },
        K(
          `div`,
          { class: `card` },
          K(`p`, {}, e),
          K(
            `div`,
            { class: `row` },
            q(t, () => i(!0), { class: `primary` }),
            a,
          ),
        ),
      );
    J(`overlay`).append(o), a.focus({ preventScroll: !0 });
  });
}
var te = 0;
function Z(e) {
  let t = J(`toast`);
  (t.textContent = e),
    (t.hidden = !1),
    clearTimeout(te),
    (te = window.setTimeout(() => {
      t.hidden = !0;
    }, 3200));
}
async function ne(e, t) {
  let n = window.claude?.use ? await window.claude.use(`downloads`) : null;
  try {
    if (n) await n.save({ filename: e, data: t });
    else if (window.claude) {
      Z(`Esta vista no permite descargar archivos.`);
      return;
    } else {
      let n = URL.createObjectURL(new Blob([t], { type: `application/json` }));
      K(`a`, { href: n, download: e }).click(),
        setTimeout(() => URL.revokeObjectURL(n), 1e3);
    }
    Z(`Partida exportada.`);
  } catch {
    Z(`No se ha guardado el archivo.`);
  }
}
function Q(e, t) {
  let n = K(`input`, {
    type: `file`,
    accept: `.json,application/json`,
    hidden: !0,
  });
  return (
    n.addEventListener(`change`, async () => {
      let e = n.files?.[0];
      if (((n.value = ``), e)) {
        if (e.size > 2e5)
          return Z(`El archivo es demasiado grande para ser una partida.`);
        t(await e.text());
      }
    }),
    K(
      `span`,
      {},
      q(e, () => n.click()),
      n,
    )
  );
}
function $(e, t, n = 1) {
  if (!(t in h)) throw Error(`Objeto desconocido: ${t}`);
  let r = e[t] ?? 0,
    i = Math.min(n, 9 - r);
  return i > 0 && (e[t] = r + i), n - Math.max(0, i);
}
function re(e, t, n = 1) {
  let r = e[t] ?? 0;
  return r < n ? !1 : (r === n ? delete e[t] : (e[t] = r - n), !0);
}
function ie(e, t, n) {
  let r = _[n],
    i = Object.entries(r.items ?? {});
  if (i.some(([t, n]) => (e.inventory[t] ?? 0) + n > 9)) return null;
  let a = [];
  for (let [t, n] of i) $(e.inventory, t, n), a.push(`${h[t].name} ×${n}`);
  return (
    r.coins && ((e.coins += r.coins), a.push(`${r.coins} monedas`)),
    e.opened.push(t),
    a
  );
}
function ae(e, t) {
  let n = h[t]?.price;
  return n === void 0 || e.coins < n || (e.inventory[t] ?? 0) >= 9
    ? !1
    : ((e.coins -= n), $(e.inventory, t), !0);
}
function oe(e) {
  let t = h[e]?.kind;
  return t === `weapon`
    ? [`weapon`]
    : t === `armor`
      ? [`armor`]
      : t === `accessory`
        ? [`acc1`, `acc2`]
        : [];
}
function se(e, t, n) {
  let r = oe(n),
    i = r.find((e) => !t.equipment[e]) ?? r[0];
  return !i || !re(e.inventory, n)
    ? !1
    : t.equipment[i] && !ce(e, t, i)
      ? ($(e.inventory, n), !1)
      : ((t.equipment[i] = n), !0);
}
function ce(e, t, n) {
  let r = t.equipment[n];
  return !r || (e.inventory[r] ?? 0) >= 9
    ? !1
    : (delete t.equipment[n],
      $(e.inventory, r),
      (function (e) {
        let t = j(e);
        (e.hp = Math.min(e.hp, t.maxHp)), (e.mp = Math.min(e.mp, t.maxMp));
      })(t),
      !0);
}
