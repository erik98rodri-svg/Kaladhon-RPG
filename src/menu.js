var lt = [
    `Grupo`,
    `Inventario`,
    `Equipo`,
    `Misión`,
    `Códice`,
    `Bestiario`,
    `Mapa`,
    `Partida`,
    `Ajustes`,
  ],
  ut = {
    weapon: `Arma`,
    armor: `Armadura`,
    acc1: `Accesorio 1`,
    acc2: `Accesorio 2`,
  },
  dt = {
    up: `Arriba`,
    down: `Abajo`,
    left: `Izquierda`,
    right: `Derecha`,
    interact: `Interactuar`,
    menu: `Menú`,
  },
  en = class {
    game;
    el = null;
    tab = `Grupo`;
    constructor(e) {
      this.game = e;
    }
    get open() {
      return this.el !== null;
    }
    toggle() {
      this.el ? this.close() : this.show();
    }
    show() {
      (this.el = K(`div`, { class: `modal menu` })),
        J(`overlay`).append(this.el),
        this.render(),
        this.el
          .querySelector(`[aria-selected="true"]`)
          ?.focus({ preventScroll: !0 });
    }
    close() {
      this.el?.remove(),
        (this.el = null),
        (this.game.input.capture = null),
        this.game.refreshHud();
    }
    render() {
      if (!this.el) return;
      let e = K(
          `div`,
          { class: `tabs`, role: `tablist` },
          ...lt.map((e) =>
            q(
              e,
              () => {
                (this.tab = e),
                  (this.el.querySelector(".body").scrollTop = 0),
                  this.render(),
                  this.el
                    ?.querySelector(`[aria-selected="true"]`)
                    ?.focus({ preventScroll: !0 });
              },
              { role: `tab`, "aria-selected": String(e === this.tab) },
            ),
          ),
        ),
        t = K(`div`, { class: `body scroll`, tabindex: `0` });
      t.append(...this[this.tab]());
      e.querySelectorAll("button").forEach((b, i) =>
        b.prepend(kIcon([0, 1, 2, 3, 3, 4, 5, 6, 7][i])),
      );
      let n = this.el.querySelector(`.body`)?.scrollTop ?? 0;
      this.el.replaceChildren(
        K(
          `div`,
          { class: `card` },
          K(
            `div`,
            { class: `menuhead` },
            e,
            q(`Cerrar`, () => this.close(), { class: `close` }),
          ),
          t,
        ),
      ),
        (t.scrollTop = n);
    }
    Grupo() {
      return this.game.state.party.map((e) => {
        let t = f[e.id],
          n = j(e);
        return K(
          `section`,
          { class: `member` },
          kFace(t.sprite),
          K(`h3`, {}, `${t.name} · ${t.role} · Nv ${e.level}`),
          kBars(e, n),
          K(`p`, { class: `num` }, `XP ${e.xp}/${A(e.level)}`),
          K(
            `p`,
            { class: `num` },
            `Ataque ${n.atk} · Defensa ${n.def} · Poder ${n.pow} · Resistencia ${n.res} · Velocidad ${n.spd}`,
          ),
          K(
            `ul`,
            {},
            ...M(e).map((e) =>
              K(`li`, {}, `${d[e].name} (${d[e].cost} PM): ${d[e].desc}`),
            ),
          ),
          K(
            `div`,
            { class: `slots` },
            ...Object.keys(ut).map((t) => {
              let n = e.equipment[t];
              return K(
                `div`,
                {},
                `${ut[t]}: ${n ? h[n].name : `—`} `,
                n
                  ? q(`Quitar`, () => {
                      ce(this.game.state, e, t), this.render();
                    })
                  : null,
              );
            }),
          ),
        );
      });
    }
    Inventario() {
      return backpack(this);
    }
    Equipo() {
      return outfit(this);
    }
    Misión() {
      return [...journal(this.game.state), jobList(this.game.state)];
    }
    Códice() {
      return this.game.state.codex.map((e) => {
        let t = S[e];
        return K(
          `section`,
          {},
          K(`h3`, {}, t.title),
          K(`p`, {}, t.text),
          K(`p`, { class: `source` }, `Fuente: ${t.source}`),
        );
      });
    }
    Bestiario() {
      return fieldbook(this.game.state);
    }
    Mapa() {
      let e = this.game.state,
        t = l[e.mapId],
        n = K(`canvas`, {
          width: String(t.width * 4),
          height: String(t.height * 4),
          class: `minimap`,
          "aria-label": `Mapa local`,
        }),
        r = n.getContext(`2d`);
      (r.fillStyle = `#0d0b12`), r.fillRect(0, 0, n.width, n.height);
      let i = new Set(e.discovered[e.mapId] ?? []);
      for (let e = 0; e < t.height; e++)
        for (let n = 0; n < t.width; n++)
          i.has(`${n >> 2},${e >> 2}`) &&
            ((r.fillStyle = c(t, n, e)
              ? `#3f5a48`
              : t.tiles[e * t.width + n] >= 4
                ? `#b8935f`
                : `#6fa05a`),
            r.fillRect(n * 4, e * 4, 4, 4));
      return (
        t.objects.filter(o => o.type === "portal").forEach(o => {
          r.fillStyle = "#71f4ec";
          r.fillRect(o.tx*4,o.ty*4,4,4);
        }),
        (r.fillStyle = `#ffd35c`),
        r.fillRect(Math.floor(e.x / 16) * 4, Math.floor(e.y / 16) * 4, 5, 5),
        atlas(e, n)
      );
    }
    Partida() {
      let e = this.game,
        t = async (t) => {
          try {
            let n = await ct(t);
            if (!n) return Z(`No hay ninguna partida en ese hueco.`);
            (await ee(
              `Se perderá el progreso que no hayas guardado. ¿Cargar la partida?`,
              `Cargar`,
            )) && (this.close(), e.start(n));
          } catch (e) {
            Z(e.message);
          }
        };
      return [
        K(
          `p`,
          {},
          `El juego guarda solo al cambiar de zona, al avanzar la misión y al descansar en una hoguera.`,
        ),
        K(
          `div`,
          { class: `row` },
          q(
            `Guardar partida`,
            async () => {
              try {
                if (
                  (await ct(`manual`).catch(() => !0)) &&
                  !(await ee(
                    `Ya hay un guardado manual. ¿Sobrescribirlo?`,
                    `Sobrescribir`,
                  ))
                )
                  return;
                await st(`manual`, e.state), Z(`Partida guardada.`);
              } catch {
                Z(`No se pudo guardar en este navegador. Usa Exportar.`);
              }
            },
            { class: `primary` },
          ),
          q(`Cargar guardado manual`, () => t(`manual`)),
          q(`Cargar autoguardado`, () => t(`auto`)),
        ),
        K(
          `div`,
          { class: `row` },
          q(`Exportar partida`, () =>
            ne(
              `kaladhon-partida.json`,
              ((e) => JSON.stringify({ game: `kaladhon`, state: e }, null, 2))(
                e.state,
              ),
            ),
          ),
          Q(`Importar partida`, async (t) => {
            try {
              let n = at(t);
              (await ee(
                `La partida importada sustituirá a la actual. ¿Continuar?`,
                `Importar`,
              )) && (this.close(), e.start(n));
            } catch (e) {
              Z(e.message);
            }
          }),
        ),
      ];
    }
    Ajustes() {
      let e = this.game.state.settings,
        t = (e, t, n, r) => {
          let i = K(
            `select`,
            { id: `opt-${e}` },
            ...n.map(([e, n]) =>
              K(`option`, { value: e, selected: e === t }, n),
            ),
          );
          return (
            i.addEventListener(`change`, () => {
              r(i.value), this.game.applySettings();
            }),
            K(`label`, { class: `opt` }, e, i)
          );
        };
      return [
        t("Aspecto de Roghan",e.roghanLook==="classic"?"classic":"linen",
          [["classic","Original"],["linen","Túnica de lino"]],
          value=>{
            e.roghanLook=value;
            selectRoghan(e);
            const hero=this.game.world.hero;
            hero.setTexture(roghanLook,hero.frame.name);
            this.game.autosave();
          }),
        soundOptions(),
        t(
          `Velocidad del texto`,
          e.textSpeed,
          [
            [`lenta`, `Lenta`],
            [`normal`, `Normal`],
            [`instantanea`, `Instantánea`],
          ],
          (t) => {
            e.textSpeed = t;
          },
        ),
        t(
          `Tamaño del texto`,
          e.textSize,
          [
            [`normal`, `Normal`],
            [`grande`, `Grande`],
          ],
          (t) => {
            e.textSize = t;
          },
        ),
        t(
          `Animaciones`,
          e.reduceMotion ? `si` : `no`,
          [
            [`no`, `Completas`],
            [`si`, `Reducidas`],
          ],
          (t) => {
            e.reduceMotion = t === `si`;
          },
        ),
        K(`h3`, {}, `Controles`),
        K(`p`, {}, `Las flechas, Espacio, Enter y Esc funcionan siempre.`),
        K(
          `div`,
          { class: `keys` },
          ...Object.keys(dt).map((t) => {
            let n = q(`${dt[t]}: ${e.keys[t].replace(`Key`, ``)}`, () => {
              (n.textContent = `${dt[t]}: pulsa una tecla…`),
                (this.game.input.capture = (n) => {
                  let r = Object.keys(e.keys).find((t) => e.keys[t] === n);
                  r && (e.keys[r] = e.keys[t]),
                    n !== `Escape` && (e.keys[t] = n),
                    this.render();
                });
            });
            return n;
          }),
        ),
      ];
    }
  },
  tn = {
    veneno: `Veneno`,
    quemadura: `Quemadura`,
    aturdimiento: `Aturdido`,
    debilitacion: `Debilitado`,
    expuesto: `Expuesto`,
  },
  nn = (e) => ({
    ...j(e),
    uid: e.id,
    defId: e.id,
    name: f[e.id].name,
    sprite: f[e.id].sprite,
    side: `ally`,
    hp: e.hp,
    mp: e.mp,
    skills: M(e),
    statuses: [],
    defending: !1,
    acted: 0,
  }),
  rn = (e, t) => e.fighters.filter((e) => e.side === t && e.hp > 0),
  an = (e, t) => e.fighters.find((e) => e.uid === t),
  on = (e, t) => e.statuses.some((e) => e.id === t);
function sn(e) {
  return e
    .filter((e) => e.hp > 0)
    .sort(
      (e, t) =>
        t.spd - e.spd || (e.side === t.side ? 0 : e.side === `ally` ? -1 : 1),
    )
    .map((e) => e.uid);
}
function cn(e) {
  for (let t of e.statuses) t.turns--;
  e.statuses = e.statuses.filter((e) => e.turns > 0);
}
function ln(e) {
  e.outcome === `ongoing` &&
    (rn(e, `ally`).length
      ? rn(e, `enemy`).length || (e.outcome = `victory`)
      : (e.outcome = `defeat`));
}
function un(e) {
  e.index++,
    e.index >= e.order.length &&
      ((e.index = 0), e.round++, (e.order = sn(e.fighters)));
}
function dn(e) {
  let t = [];
  for (; e.outcome === `ongoing`; ) {
    let n = an(e, e.order[e.index]);
    if (n.hp <= 0) {
      un(e);
      continue;
    }
    n.defending = !1;
    let r =
      (on(n, `veneno`) ? Math.ceil(n.maxHp * 0.08) : 0) +
      (on(n, `quemadura`) ? 6 : 0);
    if (
      r &&
      ((n.hp = Math.max(0, n.hp - r)),
      t.push({
        text: `${n.name} sufre ${r} de daño por su estado.`,
        target: n.uid,
        amount: r,
        kind: `damage`,
      }),
      ln(e),
      n.hp <= 0)
    )
      t.push({ text: `${n.name} cae.`, kind: `info` }), un(e);
    else if (on(n, `aturdimiento`))
      t.push({
        text: `${n.name} está aturdido y pierde el turno.`,
        target: n.uid,
        kind: `status`,
      }),
        cn(n),
        (n.charging = void 0),
        un(e);
    else return { actor: n, events: t };
  }
  return { actor: null, events: t };
}
function er(e, t, n, r) {
  if (n.type === `flee` && !e.canFlee)
    return `No puedes retirarte de este combate.`;
  if (n.type === `skill` && t.side === `ally`) {
    if (!t.skills.includes(n.skill)) return `Habilidad no aprendida.`;
    if (t.mp < d[n.skill].cost) return `No quedan PM suficientes.`;
  }
  return n.type === `item` && (h[n.item]?.kind !== `consumable` || !r[n.item])
    ? `No tienes ese objeto.`
    : (n.type === `attack` || n.type === `item`) && !(an(e, n.target)?.hp > 0)
      ? `Objetivo no válido.`
      : null;
}
