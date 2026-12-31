function tr(e, t, n, r, i) {
  let a = er(e, t, n, r);
  if (a) throw Error(a);
  let o = [],
    s = t.side === `ally` ? `enemy` : `ally`,
    c = (e, n, r) => {
      let a = (function (e, t, n, r) {
        let i = on(e, `debilitacion`) ? 0.75 : 1,
          a = on(t, `expuesto`) ? 0.5 : 1,
          o = (n.kind === `phys` ? e.atk : e.pow) * i,
          s = (n.kind === `phys` ? t.def * a : t.res) * 0.5,
          c = (o * n.power - s) * r;
        return (
          n.bonusVs && on(t, n.bonusVs.status) && (c *= n.bonusVs.mult),
          t.defending && (c *= 0.5),
          Math.max(1, Math.round(c))
        );
      })(t, e, n, 0.9 + i() * 0.2);
      (e.hp = Math.max(0, e.hp - a)),
        o.push({
          text: `${t.name} usa ${r}: ${e.name} pierde ${a} PV.`,
          target: e.uid,
          amount: a,
          kind: `damage`,
          actor: t.uid,
        }),
        e.hp <= 0
          ? ((e.statuses = []),
            (e.charging = void 0),
            o.push({ text: `${e.name} cae.`, kind: `info` }))
          : n.status &&
            ((function (e, t, n) {
              let r = e.statuses.find((e) => e.id === t);
              r
                ? (r.turns = Math.max(r.turns, n))
                : e.statuses.push({ id: t, turns: n });
            })(e, n.status.id, n.status.turns),
            o.push({
              text: `${e.name}: ${tn[n.status.id]}.`,
              target: e.uid,
              kind: `status`,
            }));
    },
    l = (e, t) => {
      let n = Math.min(t, e.maxHp - e.hp);
      (e.hp += n),
        o.push({
          text: `${e.name} recupera ${n} PV.`,
          target: e.uid,
          amount: n,
          kind: `heal`,
        });
    };
  switch (n.type) {
    case `flee`:
      (e.outcome = `fled`),
        o.push({ text: `El grupo se retira.`, kind: `info` });
      break;
    case `defend`:
      (t.defending = !0),
        o.push({ text: `${t.name} se defiende.`, kind: `info`, actor: t.uid });
      break;
    case `charge`:
      (t.charging = n.skill),
        o.push({
          text: t.defId==="darnak"?"¡El Darnak escarba el suelo! Defiéndete de la embestida.":`¡${t.name} se envuelve en humo! Prepara ${d[n.skill].name}. Conviene defenderse.`,
          kind: `status`,
          target: t.uid,
        });
      break;
    case `attack`:
      c(an(e, n.target), d.zarpazo, `su ataque`);
      break;
    case `item`: {
      let i = h[n.item],
        a = an(e, n.target);
      if (
        (re(r, n.item),
        o.push({
          text: `${t.name} usa ${i.name}.`,
          kind: `info`,
          actor: t.uid,
        }),
        i.heal && l(a, i.heal),
        i.mp)
      ) {
        let e = Math.min(i.mp, a.maxMp - a.mp);
        (a.mp += e),
          o.push({
            text: `${a.name} recupera ${e} PM.`,
            target: a.uid,
            amount: e,
            kind: `heal`,
          });
      }
      i.cure &&
        ((a.statuses = []),
        o.push({
          text: `${a.name} queda sin estados.`,
          target: a.uid,
          kind: `status`,
        }));
      break;
    }
    case `skill`: {
      let r = d[n.skill];
      (t.mp = Math.max(0, t.mp - r.cost)), (t.charging = void 0);
      let i = r.kind === `heal` ? rn(e, t.side) : rn(e, s),
        a = n.target ? i.find((e) => e.uid === n.target) : void 0,
        u =
          r.target === `allEnemies` || r.target === `allAllies`
            ? i
            : [a ?? i[0]];
      if (r.kind === `heal`) {
        o.push({
          text: `${t.name} usa ${r.name}.`,
          kind: `info`,
          actor: t.uid,
        });
        for (let e of u) l(e, Math.round(t.pow * r.power));
      } else for (let e of u) c(e, r, r.name);
    }
  }
  return t.acted++, cn(t), ln(e), e.outcome === `ongoing` && un(e), o;
}
function nr(e, t, n) {
  let r = rn(e, `ally`),
    i = r[Math.floor(n() * r.length)].uid;
  if(t.defId==="darnak" && !t.charging && t.acted%3===1)return {type:"charge",skill:"embestida"};
  if(t.defId==="bandido" || trailBeast(t.defId) && !t.charging)return {type:"attack",target:i};
  if (t.charging) return { type: `skill`, skill: t.charging };
  if (p[t.defId].boss) {
    let e = t.hp < t.maxHp / 2 ? 2 : 3;
    if (t.acted % e === e - 1) return { type: `charge`, skill: `nube` };
  }
  return n() < 0.25
    ? { type: `skill`, skill: `humo`, target: i }
    : { type: `skill`, skill: `zarpazo`, target: i };
}
var rr = (e) => new Promise((t) => setTimeout(t, e));
// Cover the canvas and the changing combat panel together.
async function battleFade(out,still){
  const app=J("app");
  if(still || !app.animate)return;
  const from=out?1:0,to=1-from;
  const fade=app.animate([{opacity:from},{opacity:to}],{
    duration:out?220:300,easing:"ease-in-out",fill:"forwards"
  });
  await fade.finished;
  app.style.opacity=out?"0":"";
  fade.cancel();
}
async function ir(e, t, n, r) {
  let i = J(`panel`),
    a = [],
    o = null;
  t.setup(e.fighters, r.still, (e) => o?.(e));
  let s = K(`div`, { class: `units` }),
    c = K(`p`, { class: `order` }),
    l = K(`div`, { class: `actions` }),
    u = K(`div`, {
      class: `log scroll`,
      role: `log`,
      "aria-live": `polite`,
      tabindex: `0`,
    });
  i.replaceChildren(c, s, l, u), (i.hidden = !1);
  let f = (e) =>
      K(
        `div`,
        { class: `unit ${e.side}${e.hp <= 0 ? ` down` : ``}` },
        kFace(e.sprite),
        K(`strong`, {}, e.name),
        kBars(e, e),
        K(
          `span`,
          { class: `states` },
          [
            ...e.statuses.map((e) => `${tn[e.id]} ${e.turns}`),
            e.defending ? `Defendiendo` : ``,
            e.charging ? `Preparando ataque` : ``,
          ]
            .filter(Boolean)
            .join(` · `),
        ),
      ),
    p = () => {
      s.replaceChildren(
        K(`div`, {}, ...e.fighters.filter((e) => e.side === `ally`).map(f)),
        K(`div`, {}, ...e.fighters.filter((e) => e.side === `enemy`).map(f)),
      );
      let t = [...e.order.slice(e.index), ...e.order.slice(0, e.index)]
        .map((t) => e.fighters.find((e) => e.uid === t))
        .filter((e) => e.hp > 0);
      c.textContent = `Ronda ${e.round} · Orden: ${t.map((e) => e.name).join(` → `)}`;
    },
    m = async (e) => {
      for (let n of e) {
        const retreat = await approach(t, n);
        n.contact?.();
        a.unshift(n.text),
          u.replaceChildren(...a.slice(0, 30).map((e) => K(`p`, {}, e))),
          t.animate(n),
          p();
        if (retreat) await retreat();
        else await rr(r.still ? 160 : n.kind === "damage" ? 370 : 270);
      }
    },
    g = (t) =>
      new Promise((r) => {
        let i = (e) => {
            (o = null), l.replaceChildren(), r(e);
          },
          a = (e, ...t) => {
            l.replaceChildren(
              K(`p`, { class: `prompt` }, e),
              K(`div`, { class: `row` }, ...t),
            ),
              t.find((e) => !e.disabled)?.focus({ preventScroll: !0 });
          },
          s = (e, t) => {
            (o = (n) => {
              e.some((e) => e.uid === n) && i(t(n));
            }),
              a(
                `Elige objetivo`,
                ...e.map((e) => q(e.name, () => i(t(e.uid)))),
                q(`Volver`, u, { class: `ghost` }),
              );
          },
          c = (t) => {
            if (t.target === `allEnemies` || t.target === `allAllies`)
              return i({ type: `skill`, skill: t.id });
            s(rn(e, t.kind === `heal` ? `ally` : `enemy`), (e) => ({
              type: `skill`,
              skill: t.id,
              target: e,
            }));
          },
          u = () => {
            o = null;
            let r = Object.entries(n).filter(
              ([e]) => h[e].kind === `consumable`,
            );
            a(
              `Turno de ${t.name}`,
              q(
                `Atacar`,
                () => s(rn(e, `enemy`), (e) => ({ type: `attack`, target: e })),
                { class: `primary` },
              ),
              q(`Habilidad`, () =>
                a(
                  `Habilidades`,
                  ...t.skills.map((e) => {
                    let n = d[e];
                    return skillCard(n, () => c(n), t.mp);
                  }),
                  q(`Volver`, u, { class: `ghost` }),
                ),
              ),
              q(`Objeto`, () =>
                a(
                  r.length ? `Objetos` : `No llevas objetos de combate`,
                  ...r.map(([t, n]) =>
                    q(
                      `${h[t].name} ×${n}`,
                      () =>
                        s(rn(e, `ally`), (e) => ({
                          type: `item`,
                          item: t,
                          target: e,
                        })),
                      { title: h[t].desc },
                    ),
                  ),
                  q(`Volver`, u, { class: `ghost` }),
                ),
              ),
              q(`Defender`, () => i({ type: `defend` })),
              q(`Retirada`, () => i({ type: `flee` }), {
                disabled: er(e, t, { type: `flee` }, n) !== null,
              }),
            );
          };
        u();
      });
  t.animate({text:"",kind:"info"});
  p();
  await battleFade(false,r.still);
  while(e.outcome===`ongoing`){
    let { actor: i, events: a } = dn(e),
      o;
    if ((await m(a), !i)) break;
    p(),
      t.turn(i.uid),
      i.side === `ally`
        ? (o = await g(i))
        : (await rr(r.still ? 150 : 350), (o = nr(e, i, Math.random))),
      await m(sequenceEvents(e, i, o, n));
  }
  await rr(500);
  await battleFade(true,r.still);
  i.hidden=true;
  i.replaceChildren();
}
