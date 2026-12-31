var ar = class {
  state;
  input;
  menu;
  dialog;
  world;
  phaser;
  locked = !0;
  started = !1;
  constructor(e) {
    (this.state = L(0, 0)),
      (this.input = new k(() => this.state.settings.keys)),
      (this.dialog = new X(() => this.state.settings.textSpeed)),
      (this.menu = new en(this)),
      (this.input.onPress = (e) => this.press(e)),
      (this.phaser = new D.default.Game({
        type: D.default.AUTO,
        parent: `screen`,
        width: 720,
        height: 480,
        pixelArt: !0,
        backgroundColor: `#14111b`,
        scale: {
          mode: D.default.Scale.FIT,
          autoCenter: D.default.Scale.CENTER_BOTH,
        },
        audio: { noAudio: !0 },
        input: { keyboard: !1 },
        banner: !1,
        scene: [new W(this, e), new G()],
      })),
      J(`menuBtn`).addEventListener(`click`, () => {
        this.started && (this.menu.open || !this.busy) && this.menu.toggle();
      });
  }
  get busy() {
    return this.locked || this.menu.open || this.dialog.open;
  }
  sceneReady(e) {
    (this.world = e), this.title();
  }
  press(e) {
    return document.querySelector(`[role="alertdialog"]`)
      ? !1
      : this.dialog.open
        ? e === `interact` && (this.dialog.advance(), !0)
        : e === `menu`
          ? this.started && (this.menu.open || !this.locked)
            ? (this.menu.toggle(), !0)
            : !1
          : e === `interact` && !this.busy && this.world.near
            ? (this.interact(this.world.near), !0)
            : !1;
  }
  interactNear() {
    this.dialog.open ? this.dialog.advance() : this.press(`interact`);
  }
  showPrompt(e) {
    let t = J(`prompt`);
    (t.hidden = !e),
      e &&
        (t.textContent = `${this.state.settings.keys.interact.replace(`Key`, ``)} · ${e}`);
  }
  refreshHud() {
    (J(`place`).textContent = this.started
      ? E[this.state.mapId]
      : `Demo jugable`),
      (J(`objective`).textContent = this.started
        ? this.state.mapId==="room_familia" && this.state.quest==="correo" ? "Sal por la puerta sur. Busca al correo en la lonja." : roadGoal(this.state)
        : ``),
      (J(`menuBtn`).hidden = !this.started);
  }
  applySettings() {
    document.documentElement.classList.toggle(
      `bigtext`,
      this.state.settings.textSize === `grande`,
    );
  }
  unlock(...e) {
    for (let t of e)
      this.state.codex.includes(t) ||
        (this.state.codex.push(t), Z(`Códice: ${S[t].title}`));
  }
  async autosave() {
    try {
      await st(`auto`, this.state);
    } catch {
      Z(`El navegador no permite guardar. Exporta la partida desde el menú.`);
    }
  }
  setQuest(e) {
    (this.state.quest = e), this.refreshHud();
  }
  async say(e) {
    this.showPrompt(null), await this.dialog.show(y[e]);
  }
  async title() {
    coastAudio(null);
    (this.locked = !0),
      (this.started = !1),
      this.refreshHud(),
      this.showPrompt(null);
    let autoUnreadable = !1;
    let e = async (e) => {
        try {
          return await ct(e);
        } catch (error) {
          if (e === `auto`) autoUnreadable = !0;
          return Z(error.message), null;
        }
      },
      [t, n] = await Promise.all([e(`auto`), e(`manual`)]),
      r = [t, n]
        .filter((e) => !!e)
        .sort((e, t) => t.savedAt.localeCompare(e.savedAt))[0],
      i = (e) => {
        a.remove(), this.start(e);
      },
      loadFromTitle = async (state) => {
        if (state === n && (t || autoUnreadable) && !(await ee(
          "Al continuar desde el guardado manual, el próximo autoguardado reemplazará el anterior. ¿Continuar?",
          "Cargar",
        ))) return;
        i(state);
      },
      a = K(
        `div`,
        { class: this.state.settings.reduceMotion ? "title still" : "title" },
        K(`p`, { class: `kicker` }, `PUERTO GAVIOTA  ·  DEMO`),
        K(`h1`, {}, `Kaladhon`),
        K(`p`, { class: `sub` }, `La reliquia desaparecida`),
        K(
          `div`,
          { class: `col` },
          r ? q(`Continuar`, () => loadFromTitle(r), { class: `primary` }) : null,
          q(
            `Nueva partida`,
            async () => {
              (!(t || autoUnreadable) ||
                (await ee(
                  `La nueva partida reemplazará el autoguardado. El guardado manual se conserva. ¿Empezar?`,
                  `Empezar`,
                ))) &&
                (a.remove(), this.newRun());
            },
            r ? {} : { class: `primary` },
          ),
          n ? q(`Cargar guardado manual`, () => loadFromTitle(n)) : null,
          Q(`Importar partida`, async (fileText) => {
            try {
              const imported = at(fileText);
              // Un autoguardado ilegible también es progreso que se perdería.
              (!(t || autoUnreadable) ||
                (await ee(
                  `El próximo autoguardado reemplazará el anterior. El guardado manual se conserva. ¿Importar?`,
                  `Importar`,
                ))) &&
                i(imported);
            } catch (error) {
              Z(error.message);
            }
          }),
        ),
        K(
          `p`,
          { class: `hint` },
          `Flechas o WASD para moverte · E o Espacio para interactuar · M o Esc para el menú`,
        ),
      );
    J(`overlay`).replaceChildren(a),
      a.querySelector(`button`)?.focus({ preventScroll: !0 });
  }
  spawn(e, t) {
    let n = l[e].objects.find((e) => e.type === `spawn` && e.name === t);
    (this.state.mapId = e), (this.state.x = n.x), (this.state.y = n.y);
  }
  start(e) {
    (this.state = e),
      (this.started = !0),
      J(`overlay`).replaceChildren(),
      (J(`panel`).hidden = !0),
      document.activeElement?.blur(),
      this.phaser.scene.stop(`battle`),
      this.phaser.scene.wake(`world`),
      this.world.load_(e.mapId),
      this.applySettings(),
      this.refreshHud(),
      (this.locked = !1);
  }
  async newRun() {
    let e = L(0, 0, this.state.settings);
    (this.state = e),
      (e.quest="correo"),
      e.codex.push("puerto_gaviota"),
      this.spawn("room_familia","inicio"),
      this.start(e),
      (this.locked = !0),
      await familyOpening(this),
      await this.autosave(),
      (this.locked = !1);
  }
  async travel(e, t) {
    if(e==="map_dongar" && ["partir","rumbo_myred","umbral_myred"].includes(this.state.quest))
      e="map_myred";
    if(e==="map_myred" && this.state.quest==="partir")this.setQuest("rumbo_myred");
    (this.locked = !0),
      this.showPrompt(null),
      e === `map_dongar` &&
        !this.state.flags.includes(`visited_dongar`) &&
        (this.state.flags.push(`visited_dongar`), await this.say(`travel`)),
      this.spawn(e, t),
      this.world.load_(e),
      e === `map_dongar` && this.unlock(`dongar`),
      this.refreshHud(),
      await this.autosave(),
      (this.locked = !1);
  }
  async interact(e) {
    this.locked = !0;
    let t = this.state;
    try {
      if(audienceStep(t) && ["palace_watch","npc_tharkanar","royal_lizard","archivo_service"].includes(e.name))
        await audienceAction(this,e);
      else if(e.type==="palace" && e.name!=="npc_tharkanar")await visitPalace(this,e.name);
      else if(e.type==="local")await quarterAction(this,e);
      else if(e.type==="trail")await trailAction(this,e);
      else if(e.type==="road")await roadAction(this,e);
      else if(e.type==="cargo")await handleCargo(this,e);
      else if(e.type==="family" || (t.mapId==="map_gaviota" && ["boat","canvas"].includes(e.name)))
        await familyAction(this,e);
      else if (e.type === "dispatch") {
        await this.say(t.quest==="correo"?"port_order":"port_again");
        if(t.quest==="correo") {
          this.setQuest("viaje");
          this.world.mailMark?.destroy();
          await this.autosave();
        }
      } else if (e.type === "ship") await inspectFleet(this,e);
      else if (e.type === "portRoad") {
        if (t.quest==="correo") await this.say("port_wait");
        else {
          await this.travel("map_real","inicio");
        }
      } else if (e.type === "portal") await this.travel(e.props.to,e.props.spawn);
      else if (e.type === "notice") await this.say(e.props.text);
      else if (e.type === "ledger") {
        await this.say("city_register");
        this.unlock("puerto_gaviota");
        await this.autosave();
      } else if (e.type === "counter") await this.shop();
      else if (e.name === `npc_tharkanar`)
        t.quest === `audiencia`
          ? (await this.say(`king_quest`),
            this.unlock(`tharkanar`, `guerras`, `druidas`),
            this.setQuest(`partir`),
            this.world.openGate(),
            await this.autosave())
          : await this.say(t.quest === `completa` ? `king_done` : `king_after`);
      else if (e.type === "fig") await pickFruit(this);
      else if (e.name === "npc_guard") {
        await this.say(t.quest === "audiencia" ? "guard_closed" : "guard_open");
        await offerJob(this, "patrol");
      } else if (e.name === `npc_trader`) await this.shop();
      else if (e.type === `gate`) await this.say(`gate_closed`);
      else if (e.type === `ally`)
        await this.say(`join_${e.name}`),
          t.flags.push(`joined_${e.name}`),
          t.party.push(N(e.name, t.party[0].level)),
          this.world.remove(e.name),
          Z(`${f[e.name].name} se une al grupo.`), await this.autosave();
      else if (e.type === `chest`) {
        let n = ie(t, e.name, e.props.loot);
        n
          ? (soundFx("chest"),
            this.world.setFrame(e.name, 1),
            Z(`Obtienes: ${n.join(`, `)}`))
          : Z(`No te cabe todo. Usa algún objeto antes de abrirlo.`);
      } else if (e.type === `sign`)
        await this.say(e.props.text),
          e.props.text === `sign_road` && this.unlock(`puerto_gaviota`);
      else if (e.type === `cave`) await this.say(`sign_cave`);
      else if (e.type === `campfire` || e.type === "bed")
        soundFx("heal"),
          t.party.forEach(P),
          await this.autosave(),
          Z(`El grupo descansa. PV y PM restaurados.`);
      else if (e.type === `tower`) {
        if (!t.defeated.includes(`enc_boss`)) {
          this.locked = !1;
          let e = l[t.mapId].objects.find((e) => e.name === `enc_boss`);
          await this.encounter(e);
          return;
        }
        await this.say(`tower`),
          this.setQuest(`completa`),
          await this.autosave(),
          this.endCard();
        return;
      }
    } finally {
      !document.querySelector(`.ending`) &&
        J(`panel`).hidden &&
        (this.locked = !1);
    }
  }
  endCard() {
    this.locked = !0;
    let e = Math.max(1, Math.round(this.state.playSeconds / 60)),
      t = K(
        `div`,
        { class: `title ending` },
        K(`h2`, {}, `Fin de la demo`),
        K(
          `p`,
          {},
          `Roghan ha llegado a la antigua atalaya de Dongar. Lo que sigue lo decides tú, como creador de Kaladhon.`,
        ),
        K(
          `p`,
          { class: `num` },
          `Nivel ${this.state.party[0].level} · ${this.state.codex.length} entradas de códice · ${this.state.opened.length} de 5 cofres · ${e} min`,
        ),
        K(
          `div`,
          { class: `col` },
          q(
            `Seguir explorando`,
            () => {
              t.remove(), (this.locked = !1);
            },
            { class: `primary` },
          ),
          q(`Volver al inicio`, () => {
            t.remove(), this.title();
          }),
        ),
      );
    J(`overlay`).append(t),
      t.querySelector(`button`).focus({ preventScroll: !0 });
  }
  shop() { return openMarket(this); }
  useItem(e, t) {
    let n = h[e],
      r = j(t);
    if (!((n.heal && t.hp < r.maxHp) || (n.mp && t.mp < r.maxMp)))
      return Z(`Ahora no tendría efecto.`);
    re(this.state.inventory, e) &&
      ((t.hp = Math.min(r.maxHp, t.hp + (n.heal ?? 0))),
      (t.mp = Math.min(r.maxMp, t.mp + (n.mp ?? 0))),
      Z(`${f[t.id].name} usa ${n.name}.`));
  }
  async encounter(e) {
    if (this.locked) return;
    this.locked = !0;
    let t = this.state,
      n = e.props.group === `grp_boss`;
    n && (await this.say(`boss_intro`)),
      this.showPrompt(null),
      await battleFade(true,t.settings.reduceMotion),
      this.phaser.scene.sleep(`world`),
      this.phaser.scene.run(`battle`);
    let r = this.phaser.scene.getScene(`battle`);
    await new Promise((e) =>
      r.sys.isActive() ? e() : r.events.once(`create`, () => e()),
    );
    let i = (function (e, t, n) {
      let r = [...e.slice(0, 4), ...t],
        i = {
          fighters: r,
          order: sn(r),
          index: 0,
          round: 1,
          canFlee: n,
          outcome: `ongoing`,
        };
      return ln(i), i;
    })(
      t.party.map(nn),
      (function (e) {
        return e.map((t, n) => {
          let r = p[t],
            i = e.filter((e) => e === t).length > 1;
          return {
            ...r.stats,
            uid: `${t}#${n}`,
            defId: t,
            name: i ? `${r.name} ${`ABCD`[n]}` : r.name,
            sprite: r.sprite,
            side: `enemy`,
            hp: r.stats.maxHp,
            mp: r.stats.maxMp,
            skills: [],
            statuses: [],
            defending: !1,
            acted: 0,
          };
        });
      })(m[e.props.group]),
      !n,
    );
    (J(`menuBtn`).hidden = !0),
      await ir(i, r, t.inventory, { still: t.settings.reduceMotion });
    let a = (function (e, t, n) {
      let r = [];
      for (let n of e.party) {
        let e = t.fighters.find((e) => e.uid === n.id);
        e && ((n.hp = Math.max(1, e.hp)), (n.mp = e.mp));
      }
      let i = t.fighters.filter((e) => e.side === `enemy`);
      for (let t of i) {
        let n = (e.bestiary[t.defId] ??= { seen: 0, defeated: 0 });
        n.seen++, t.hp <= 0 && n.defeated++;
      }
      if (t.outcome !== `victory`) return r;
      let a = i.reduce((e, t) => e + p[t.defId].xp, 0),
        o = i.reduce((e, t) => e + p[t.defId].coins, 0);
      (e.coins += o),
        r.push(
          `Cada miembro gana ${a} de experiencia.`,
          `Obtienes ${o} monedas.`,
        );
      for (let t of e.party)
        for (let e of F(t, a))
          r.push(
            `¡${t.id === `roghan` ? `Roghan` : `Un aliado`} alcanza el nivel ${e}!`,
          );
      return (
        n() < 0.35 &&
          $(e.inventory, `pocion`) === 0 &&
          r.push(`Encuentras una Poción.`),
        r
      );
    })(t, i, Math.random);
    if (
      (this.phaser.scene.sleep(`battle`),
      this.phaser.scene.wake(`world`),
      await battleFade(false,t.settings.reduceMotion),
      this.input.held.clear(),
      this.refreshHud(),
      i.outcome === `defeat`)
    ) {
      await this.dialog.show([
        {
          who: ``,
          text: `El grupo ha caído. Volveréis al último punto seguro.`,
        },
      ]);
      let e = await ct(`auto`).catch(() => null);
      if (e) {
        this.start(e);
        return;
      }
      t.party.forEach(P),
        this.spawn(`map_arthanys`, `inicio`),
        this.world.load_(t.mapId);
    } else
      i.outcome === `victory`
        ? (t.defeated.push(e.name),
          this.world.remove(e.name),
          await this.dialog.show(a.map((e) => ({ who: `Victoria`, text: e }))),
          n && (this.setQuest(`puerta`), await this.autosave()))
        : this.world.retreat(e);
    this.locked = !1;
  }
};
function or(e) {
  J(`overlay`).textContent = `No se pudo arrancar el juego: ${e}`;
}
(async function () {
  let e = (function (e) {
    let t = [],
      n = (e, n) => {
        e || t.push(n);
      };
    for (let e of Object.values(f))
      for (let t of e.skills)
        n(t.id in d, `${e.id}: habilidad desconocida ${t.id}`);
    for (let [e, t] of Object.entries(m))
      for (let r of t) n(r in p, `${e}: enemigo desconocido ${r}`);
    for (let [e, t] of Object.entries(_))
      for (let r of Object.keys(t.items ?? {}))
        n(r in h, `${e}: objeto desconocido ${r}`);
    for (let e of g) n(h[e]?.price !== void 0, `tienda: ${e} sin precio`);
    let r = new Set(e.map((e) => e.id));
    for (let t of e) {
      for (let i of t.objects) {
        let a = `${t.id}/${i.name}`;
        if (
          (i.type === `chest` &&
            n(i.props.loot in _, `${a}: botín desconocido`),
          i.type === `encounter` &&
            n(i.props.group in m, `${a}: grupo desconocido`),
          i.type === `sign` && n(i.props.text in y, `${a}: texto desconocido`),
          i.type === `ally` && n(i.name in f, `${a}: aliado desconocido`),
          i.type === `exit`)
        ) {
          let t = e.find((e) => e.id === i.props.to);
          n(r.has(i.props.to), `${a}: mapa destino desconocido`),
            n(
              !!t?.objects.some(
                (e) => e.type === `spawn` && e.name === i.props.spawn,
              ),
              `${a}: punto de llegada desconocido`,
            );
        }
      }
      n(
        t.objects.some((e) => e.type === `spawn` && e.name === `inicio`),
        `${t.id}: falta el punto "inicio"`,
      );
    }
    return t;
  })(Object.values(l));
  if (e.length) return or(e.join(` · `));
  let t = new ar(
    await Promise.all(
      u.map(
        ([e, t, n, r]) =>
          new Promise((i, a) => {
            let o = new Image();
            (o.onload = () => i({ key: e, img: o, w: n, h: r })),
              (o.onerror = () => a(Error(`No se pudo cargar el sprite ${e}`))),
              (o.src = t);
          }),
      ),
    ),
  );
  location.hash === `#qa` && Object.assign(window, { __qa: t });
  for (let e of document.querySelectorAll(`[data-key]`)) {
    let n = e.dataset.key,
      r = (e) => {
        e.preventDefault(), t.input.held.add(n);
      },
      i = () => t.input.held.delete(n);
    e.addEventListener(`pointerdown`, r);
    for (let t of [`pointerup`, `pointerleave`, `pointercancel`])
      e.addEventListener(t, i);
  }
  J(`act`).addEventListener(`click`, () => t.interactNear());
})().catch((e) => or(e.message));
