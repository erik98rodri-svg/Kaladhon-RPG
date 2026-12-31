function woodAir(scene, still) {
  if (still) return;
  for (let k = 0; k < 52; k++) {
    const fleck = scene.add
      .rectangle(
        Math.random() * 704,
        Math.random() * 544,
        1.5,
        1.5,
        0xffed91,
        0.8,
      )
      .setDepth(580);
    scene.tweens.add({
      targets: fleck,
      y: fleck.y - 11,
      x: fleck.x + 7,
      alpha: 0.06,
      duration: 1600 + Math.random() * 2500,
      yoyo: true,
      repeat: -1,
    });
  }
  for (let k = 0; k < 10; k++) {
    const wave = scene.add
      .rectangle(
        455 + (k % 5) * 15,
        420 + Math.floor(k / 5) * 17,
        6,
        1,
        0xa0e6cf,
        0.7,
      )
      .setDepth(1);
    scene.tweens.add({
      targets: wave,
      x: wave.x + 6,
      alpha: 0.1,
      duration: 1050 + k * 140,
      yoyo: true,
      repeat: -1,
    });
  }
}
function battleAir(scene) {
  const layer = scene.add.image(-20, 0, "canopy").setOrigin(0).setDepth(501);
  const fog = scene.add.image(-74, 89, "mist").setOrigin(0).setDepth(2);
  if (scene.still) return;
  scene.tweens.add({
    targets: layer,
    x: -14,
    y: -2,
    duration: 3800,
    yoyo: true,
    repeat: -1,
    ease: "Sine.inOut",
  });
  scene.tweens.add({
    targets: fog,
    x: -5,
    duration: 10000,
    yoyo: true,
    repeat: -1,
  });
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 360,
      y = 65 + Math.random() * 155;
    const p = scene.add
      .rectangle(x, y, i % 3 ? 1 : 3, 1.4, i % 3 ? 0xffdc77 : 0xdf7944, 0.85)
      .setDepth(i % 3 ? 4 : 410);
    scene.tweens.add({
      targets: p,
      x: x + 12 + Math.random() * 25,
      y: y - 18,
      angle: 160,
      alpha: 0,
      duration: 1800 + Math.random() * 3600,
      repeat: -1,
      delay: i * 120,
    });
  }
}
function motion(scene, targets, params) {
  return new Promise((done) =>
    scene.tweens.add({ targets, ...params, onComplete: done }),
  );
}
function roadDust(scene,x,y){
  for(let i=0;i<13;i++){
    const dx=(i%2?1:-1)*(6+Math.random()*18);
    const dust=scene.add.circle(x+dx*.2,y-2,1+Math.random()*2,
      i%2?0xc79965:0xf4d9ac,.78).setDepth(805);
    scene.tweens.add({targets:dust,x:x+dx,y:y-3-Math.random()*8,
      scale:1.35,alpha:0,delay:125+Math.random()*60,duration:270,
      onComplete:()=>dust.destroy()});
  }
}
function puff(scene, x, y, death) {
  for (let i = 0; i < (death ? 30 : 8); i++) {
    const dot = scene.add
      .circle(
        x + (Math.random() - 0.5) * (death ? 54 : 15),
        y + Math.random() * 12,
        2 + Math.random() * 5,
        i % 3 ? 0x0b0914 : 0x251d30,
        0.95,
      )
      .setDepth(805);
    scene.tweens.add({
      targets: dot,
      x: dot.x + Math.random() * 25 - 12,
      y: dot.y - 12 - Math.random() * 41,
      alpha: 0,
      scale: 1.75,
      delay: Math.random() * 140,
      duration: 380 + Math.random() * 320,
      onComplete: () => dot.destroy(),
    });
  }
}
function hitLight(scene, s, magic) {
  const x = s.x,
    y = s.y - s.displayHeight * 0.46;
  const burst = scene.add
    .star(x, y, 6, 3, 14, magic ? 0xff913c : 0xffe6ac, 0.8)
    .setDepth(831);
  scene.tweens.add({
    targets: burst,
    angle: 46,
    scale: 1.6,
    alpha: 0,
    duration: 155,
    onComplete: () => burst.destroy(),
  });
  scene.cameras.main.shake(82, 0.002);
}
async function approach(scene, event) {
  if (
    ["ascua", "nube", "humo"].includes(event.skill) &&
    event.kind === "damage"
  )
    soundFx("magic");
  if (scene.still || !["damage", "heal"].includes(event.kind)) return;
  const target = scene.units.get(event.target)?.sprite;
  const unit = scene.units.get(event.actor);
  if (!target || !unit) return;
  const p = unit.sprite,
    sign = unit.f.side === "ally" ? 1 : -1;
  const spell =
    ["ascua", "humo", "nube"].includes(event.skill) || event.kind === "heal";
  const x = p.x,
    y = p.y,
    depth = p.depth;
  scene.marker.setVisible(false);
  if (!spell) {
    const reach =
      unit.f.sprite === "roghan"
        ? 16
        : unit.f.side === "enemy"
          ? p.displayWidth * 0.38
          : 25;
    const stop = target.x - sign * (reach + target.displayWidth * 0.21);
    p.setDepth(750);
    unit.bar.setVisible(false);
    const dx = stop - x,
      dy = target.y - y;
    const foot = unit.shadow;
    await motion(scene, p, {
      x: stop,
      y: target.y,
      duration: 225,
      ease: "Quad.inOut",
      onUpdate: () => {
        foot.x = p.x;
        foot.y = p.y - 2;
        const f = (p.x - x) / (dx || 1);
        if (unit.f.sprite === "roghan")
          p.setFrame(200 + Math.min(19, Math.max(0, Math.floor(f * 20))));
        else p.y -= Math.sin(Math.PI * f) * 5;
      },
    });
    if (unit.f.sprite === "roghan") p.setFrame(27);
    else p.play("strike");
    await rr(135);
    if (unit.f.sprite === "roghan") p.setFrame(28);
    return async () => {
      await rr(145);
      await motion(scene, p, {
        x,
        y,
        duration: 215,
        ease: "Sine.inOut",
        onUpdate: () => {
          foot.x = p.x;
          foot.y = p.y - 2;
        },
      });
      p.setDepth(depth);
      foot.setPosition(x, y - 2);
      unit.bar.setVisible(true);
      if (unit.f.sprite === "roghan") p.setFrame(18);
    };
  }
  if (event.skill === "item") return;
  if (unit.f.sprite !== "roghan") p.play("strike");
  await rr(145);
  const healing = event.kind === "heal",
    dark = ["humo", "nube"].includes(event.skill);
  const color = healing ? 0x6fffc2 : dark ? 0x281a38 : 0xff842a;
  const orb = scene.add
    .container(x + sign * 17, y - p.displayHeight * 0.65)
    .setDepth(810);
  for (const [r, a] of [
    [13, 0.17],
    [9, 0.36],
    [6, 1],
    [3, 1],
  ])
    orb.add(
      scene.add.circle(
        0,
        0,
        r,
        r === 3 ? (dark ? 0x9271ad : 0xfff6ba) : color,
        a,
      ),
    );
  const start = orb.y,
    end = target.y - target.displayHeight * 0.48;
  await motion(scene, orb, {
    x: target.x,
    duration: 330,
    ease: "Sine.in",
    onUpdate: (tw) => {
      const f = tw.progress;
      orb.y = start + (end - start) * f - 17 * Math.sin(f * Math.PI);
      const trail = scene.add
        .circle(orb.x, orb.y, 2 + Math.random() * 3, color, 0.86)
        .setDepth(805);
      scene.tweens.add({
        targets: trail,
        alpha: 0,
        scale: 0.1,
        y: trail.y - 8,
        duration: 205,
        onComplete: () => trail.destroy(),
      });
    },
  });
  orb.destroy();
  if (dark) puff(scene, target.x, end, false);
}
function skillCard(skill, choose, available) {
  const icons = {
    ascua: ["#ff9850", "M10 1 8 8 5 5 2 11 4 16 9 18 15 16 18 10 14 5 14 10Z"],
    romper: [
      "#ffc176",
      "M2 3 9 1 7 8 10 8 5 15 2 12ZM12 1 18 3 18 12 10 19 13 6 10 6Z",
    ],
    certero: [
      "#fed693",
      "M2 15 6 11 4 9 5 8 8 10 16 2 19 1 18 5 10 12 12 15 11 16 8 14 4 18Z",
    ],
    golpe_pesado: ["#c0cfe6", "M3 5 7 1 18 9 14 15 9 11 4 19 1 17 7 9Z"],
    cuidados: ["#68ebad", "M7 2H13V7H18V13H13V18H7V13H2V7H7Z"],
    cuidados_grupo: [
      "#76ead3",
      "M8 1H12V6H17V10H12V15H8V10H3V6H8ZM1 13 7 17 10 16 13 17 19 13 17 18 10 20 3 18Z",
    ],
    barrido: [
      "#e3bc76",
      "M1 17Q18 14 17 2Q24 17 1 17M3 12Q11 10 12 3Q15 12 3 12",
    ],
  };
  const [fill, path] = icons[skill.id] || icons.certero;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path fill="' +
    fill +
    '" d="' +
    path +
    '"/></svg>';
  const b = q(skill.name + " · " + skill.cost + " PM", choose, {
    class: "skillcard",
    disabled: available < skill.cost,
  });
  b.prepend(
    K("img", { src: "data:image/svg+xml," + encodeURIComponent(svg), alt: "" }),
  );
  b.append(
    K(
      "small",
      {},
      skill.desc +
        (available < skill.cost
          ? " Faltan " + (skill.cost - available) + " PM."
          : ""),
    ),
  );
  return b;
}
// Damage calculations run once. Defer the visible state of later targets until their own impact.
function sequenceEvents(battle, actor, action, bag) {
  const before = new Map(
    battle.fighters.map((f) => [
      f.uid,
      {
        hp: f.hp,
        statuses: f.statuses.map((s) => ({ ...s })),
        charging: f.charging,
      },
    ]),
  );
  const events = tr(battle, actor, action, bag, Math.random);
  const touched = new Set();
  return events.map((ev) => {
    const out = {
      ...ev,
      actor: ev.actor || actor.uid,
      skill: action.skill || action.type,
    };
    if (
      (ev.kind === "damage" || ev.kind === "heal") &&
      !touched.has(ev.target)
    ) {
      touched.add(ev.target);
      const f = battle.fighters.find((f) => f.uid === ev.target);
      if (f && touched.size > 1) {
        const final = { hp: f.hp, statuses: f.statuses, charging: f.charging };
        Object.assign(f, before.get(f.uid));
        out.contact = () => Object.assign(f, final);
      }
    }
    return out;
  });
}

function cityLife(scene) {
  const still = scene.game_.state.settings.reduceMotion;
  // The baked lamps sit at these exact foot positions. Paint the metalwork
  // on a separate layer so actors can pass in front of or behind the post.
  for(const x of [230,346])for(const base of [185,282]){
    scene.lampBases.push([x,base]);
    const lamp=scene.add.container(x,base).setName("farola").setDepth(base);
    const metal=scene.add.graphics();
    metal.fillStyle(0x302636).fillEllipse(0,0,12,4).fillRect(-2,-18,4,18);
    metal.fillStyle(0x985230).fillRect(-1,-18,2,17).fillRect(-4,-3,8,2);
    metal.fillStyle(0xe4a55b).fillRect(-1,-15,1,13).fillRect(-3,-4,6,1);
    metal.fillStyle(0x472b31).fillRect(-5,-24,10,10);
    metal.fillStyle(0xf48e30).fillRect(-4,-23,8,7);
    metal.fillStyle(0xffed96).fillRect(-3,-23,5,6);
    metal.fillStyle(0xfffbc3).fillRect(-2,-22,2,4);
    metal.fillStyle(0x813d29).fillRect(2,-23,1,7);
    metal.fillStyle(0x38293a).fillTriangle(-7,-24,0,-30,7,-24);
    metal.fillStyle(0xb56339).fillTriangle(-5,-25,0,-29,1,-25);
    metal.fillStyle(0xf3b965).fillRect(-1,-31,2,2).fillRect(-4,-15,8,1);
    lamp.add(metal);
    const halo=scene.add.container(x,base-20).setDepth(base+.1);
    for(let r=5;r<=35;r+=3)halo.add(scene.add.circle(0,0,r,0xffad43,.033));
    if(!still){
      scene.tweens.add({targets:halo,alpha:.52,duration:260+x,yoyo:true,repeat:-1});
      halo.once("destroy",()=>scene.tweens.killTweensOf(halo));
    }
  }
  for (const [x, y] of [
    [106, 72],
    [470, 69],
    [50, 192],
    [530, 206],
    [131, 356],
    [415, 357],
  ]) {
    const crown = scene.add.container(x, y - 14).setDepth(y);
    scene.add.ellipse(x, y, 38, 12, 0x1c2033, 0.25).setDepth(1);
    scene.add.rectangle(x, y - 9, 6, 18, 0x563335).setDepth(y - 1);
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4,
        r = 18 - k,
        dx = Math.round(Math.cos(a) * r),
        dy = Math.round(Math.sin(a) * r * 0.65) - k * 0.75;
      for (const [offset, color] of [
        [0, 0x233d34],
        [-3, 0x36613b],
        [-5, 0x60843c],
        [-7, 0x9ca847],
      ])
        crown.add(
          scene.add.ellipse(dx, dy + offset, 17 + offset, 15 + offset, color),
        );
    }
    if (!still)
      scene.tweens.add({
        targets: crown,
        x: x + 2,
        duration: 1750 + x,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
      });
  }
}
function kSpark(scene, x, y, color, time) {
  const hit = time === 440,
    bit = scene.add
      .rectangle(x, y, hit ? 3 : 1.5, hit ? 1 : 1.5, color, 0.9)
      .setDepth(980);
  const angle = Math.random() * 6.28;
  scene.tweens.add({
    targets: bit,
    x: x + (hit ? Math.cos(angle) * 24 : Math.random() * 16 - 8),
    y: y + (hit ? Math.sin(angle) * 24 : -time / 65),
    angle: angle * 57,
    alpha: 0,
    duration: time,
    ease: "Quad.out",
    onComplete: () => bit.destroy(),
  });
}
function kBars(e, n) {
  function gauge(label, value, max, color) {
    const pct = Math.min(100, (100 * Math.max(0, value)) / Math.max(1, max));
    return K(
      "span",
      { class: "gauge", style: "--pct:" + pct + "%;--ink:" + color },
      label + " " + value + "/" + max,
    );
  }
  return K(
    "div",
    { class: "meters" },
    gauge("PV", e.hp, n.maxHp, e.side === "enemy" ? "#ab4144" : "#248463"),
    e.side !== "enemy" && gauge("PM", e.mp, n.maxMp, "#396bc5"),
  );
}
const rosterFaces = {
  temp_ally_special: "@@assets/temp_ally_special_face.png@@",
  temp_ally_support: "@@assets/temp_ally_support_face.png@@",
  morador: "@@assets/morador_face.png@@",
  morador_grande: "@@assets/morador_grande_face.png@@",
};
function kFace(key) {
  if(key==="bandido")return K("span",{class:"portrait"},speakerFace("Bandido"));
  if (rosterFaces[key])
    return K(
      "span",
      { class: "portrait" },
      K("img", { src: rosterFaces[key], alt: "" }),
    );
  if (key === "roghan")
    return K(
      "span",
      { class: "portrait" },
      K("img", { src: roghanLook==="roghan_linen"?u.find(a=>a[0]==="linen_face")[1]:"@@assets/portrait.png@@", alt: "" }),
    );
  const [, src, w, h] = u.find((a) => a[0] === key);
  const img = K("img", { src, alt: "" });
  if (w) img.style.cssText = "height:100%;width:auto;max-width:none";
  return K("span", { class: "portrait" }, img);
}
function kIcon(i) {
  const c = K("canvas", {
      width: 16,
      height: 16,
      class: "glyph",
      "aria-hidden": "true",
    }),
    g = c.getContext("2d");
  const patterns = [
    "..www.../.wwwww../.gwwwg../..ggg.../.ttttt../gtgtgtg./gtttttg./.gg.gg..",
    "..ggg.../.g...g../ggggggg./gbbbbbg./wwwgwww./gbbgbbg./gbbbbbg./ggggggg.",
    "......w./.....ww./....wwg./.g.wwg../..gwg.../..bg..../.b..g.../g.......",
    ".gggggg./gwwwwwg./gtwwwtg./gwwwwwg./gtwwwtg./gwwwwwg./gbbbbbg./.gggggg.",
    "g.....g./gg...gg./.wwwww../wwwwwww./wbbgbbw./.wwwww../..wbw.../..w.w...",
    "..g..gg./ggwggwg./gwwttwg./gtwttwg./gtwtgwg./gwwggwg./ggg..gg.",
    ".ggggg../gwwwwwg./ggggggg./gbbgbbg./ggwwwgg./gbbgbbg./ggggggg.",
    "...gg.../.gwwwwg./.wwggww./gwg..gw./gwg..gw./.wwggww./.gwwwwg./...gg...",
    "..ggg.../..www.../..w.w.../.w...w../wrrrrrw./wwrrrrw./.wrrrw../..www...",
    "..ggg.../..www.../..w.w.../.w...w../wtttttw./wwttttw./.wtttw../..www...",
  ];
  patterns[i].split("/").forEach((row, y) =>
    [...row].forEach((p, x) => {
      if (p !== ".") {
        g.fillStyle = {
          w: "#fff0cd",
          g: "#e7ab58",
          t: "#5ecbc1",
          b: "#975441",
          r: "#fb6457",
        }[p];
        g.fillRect(x * 2, y * 2, 2, 2);
      }
    }),
  );
  return c;
}
