function mapZoom(id){return id==="map_inn"?1.5:id==="map_real"?1.38:id==="map_gaviota"?1.65:2}
var H = 82,
  U = {
    local:"Hablar", trail:"Examinar", palace:"Hablar", road:"Examinar", cargo:"Hablar", family:"Hablar", ship:"Mirar", dispatch:"Hablar", portRoad:"Viajar", portal:"Entrar", bed:"Descansar", ledger:"Leer", counter:"Comerciar", notice:"Examinar",
    fig: "Examinar higuera",
    npc: `Hablar`,
    ally: `Hablar`,
    chest: `Abrir`,
    sign: `Leer`,
    campfire: `Descansar`,
    cave: `Mirar`,
    tower: `Examinar`,
    gate: `Mirar`,
  },
  W = class extends D.default.Scene {
    game_;
    images;
    map;
    hero;
    sprites = new Map();
    facing = `down`;
    walk = 0;
    grace = 0;
    smoke = 0;
    near = null;
    constructor(e, t) {
      super(`world`), (this.game_ = e), (this.images = t);
    }
    create() {
      for (let { key: e, img: t, w: n, h: r } of this.images)
        this.textures.exists(e) ||
          (n
            ? this.textures.addSpriteSheet(e, t, {
                frameWidth: n,
                frameHeight: r,
              })
            : this.textures.addImage(e, t));
      this.game_.sceneReady(this);
      let zoom = K(
        "button",
        {
          id: "zoom",
          title: "Cambiar distancia de cámara",
          click: () => {
            this.kZoom = { 1: 1.65, 1.65: 2, 2: 1 }[this.kZoom ?? 1.65];
            this.cameras.main.setZoom(this.kZoom * mapZoom(this.map?.id));
            zoom.textContent = this.kZoom + "×";
          },
        },
        "1.65×",
      );
      J("menuBtn").before(zoom);
    }
    load_(e) {
      let t = this.game_.state;
      selectRoghan(t.settings);
      this.rain=null;
      this.grassRows=[];
      this.roofCells=new Set();
      this.lampBases=[];
      coastAudio(e);
      this.residents=[];
      this.boatMark=this.waitingChild=null;
      this.children.removeAll(!0), this.sprites.clear(), (this.map = l[e]);
      if(this.map.quarter)quarterLife(this);
      if(e==="map_real")prepareRoad(this,t);
      if(e==="map_gaviota"){
        this.map={...this.map,objects:this.map.objects.map(point=>({...point}))};
        harborLife(this);
      }
      if (e === "map_arthanys") {
        this.map = {
          ...this.map,
          objects: [
            ...this.map.objects,
            { type: "fig", name: "plaza_fig", tx: 11, ty: 13, x: 176, y: 208 },
          ],
        };
        populateCity(this);
        this.sprites.set(
          "plaza_fig",
          this.add
            .sprite(184, 224, "orchard", +t.flags.includes("fig_pick"))
            .setOrigin(0.5, 1)
            .setScale(0.56)
            .setDepth(224),
        );
      }
      let n = this.make.tilemap({
          tileWidth: 16,
          tileHeight: 16,
          width: this.map.width,
          height: this.map.height,
        }),
        r = n.addTilesetImage(`tiles`, e==="map_myred"?"myred":`tiles`, 16, 16, 0, 0, 0),
        i = n.createBlankLayer(`ground`, r);
      this.map.tiles.forEach((e, t) =>
        i.putTileAt(this.map.id==="map_myred"?t:e - 1, t % this.map.width, Math.floor(t / this.map.width)),
      );
      for (let e of this.map.objects) {
        let n = e.y + 16;
        if(e.type==="counter" || e.type==="ledger"){
          addResident(this,e,e.type==="ledger"?9:residentRows.npc_trader);
          // Keep both attendants behind their counters.
          this.sprites.get(e.name).setPosition(e.x+(e.type==="ledger"?9:4),77).setCrop(0,0,48,46);
        }else if(e.type==="family")showFamily(this,e,e.name==="taren");
        else if(e.type==="dispatch"){
          addResident(this,e,8);
          if(t.quest==="correo")this.mailMark=this.add.text(e.x+8,e.y-30,"!",{font:"bold 12px Georgia",color:"#ffdc73",backgroundColor:"#462434",padding:{x:3,y:0}}).setOrigin(.5).setDepth(602);
        } else if (e.type === `decor`)
          this.add
            .image(e.x, e.y, e.name)
            .setScale(.5)
            .setOrigin(0)
            .setDepth(e.y + (e.name === `tower` ? 60 : 30));
        else if (
          e.type === `npc` ||
          (e.type === `ally` && !t.flags.includes(`joined_${e.name}`))
        )
          addResident(this,e,residentRows[e.name]);
        else if (e.row !== undefined || e.name in residentRows && (e.type==="notice" || e.type==="palace"))
          addResident(this,e,e.row ?? residentRows[e.name]);
        else if (e.type === `chest`)
          this.sprites.set(
            e.name,
            this.add
              .sprite(e.x + 8, n, "wares", +!!t.opened.includes(e.name))
              .setScale(0.56)
              .setOrigin(0.5, 1)
              .setDepth(n),
          );
        else if (e.type === `sign`)
          this.add
            .sprite(e.x + 8, n, "wares", 4)
            .setScale(0.56)
            .setOrigin(0.5, 1)
            .setDepth(n);
        else if (e.type === `campfire`)
          this.sprites.set(
            e.name,
            this.add
              .sprite(e.x + 8, n, "wares", 2)
              .setScale(0.56)
              .setOrigin(0.5, 1)
              .setDepth(n),
          );
        else if (e.type === `encounter` && !t.defeated.includes(e.name)) {
          let t = e.props.group === `grp_boss`,
            r = this.add
              .image(e.x + 8, n, this.map.id==="map_myred"?m[e.props.group][0]:t ? `morador_grande` : `morador`)
              .setOrigin(0.5, 1)
              .setDepth(n);
          r.setDisplaySize(t ? 52 : 30, t ? 46.8 : 27),
            this.sprites.set(e.name, r);
        }
      }
      if (e === `map_arthanys` && t.quest === `audiencia`) {
        let e = this.map.objects.find((e) => e.name === `gate_south`);
        this.sprites.set(
          `gate`,
          this.add
            .image(e.x, e.y, `gate`)
            .setScale(.5)
            .setOrigin(0)
            .setDepth(e.y + 32),
        );
      }
      if(this.map.quarter){i.setVisible(false);quarterWeather(this,t.settings.reduceMotion)}
      if(e==="map_myred"){i.setDepth(-1);drawMyred(this,t)}
      if (e === "map_dongar") {
        i.setVisible(false);
        this.add
          .image(0, 0, "dongarHD")
          .setOrigin(0)
          .setScale(0.5)
          .setDepth(-1);
        woodAir(this, t.settings.reduceMotion);
      }
      if (e === "map_arthanys") {
        i.setDepth(-2);
        cityLife(this);
        cityRoofEdges(this);
        this.add.image(0, 0, "cityHD").setOrigin(0).setScale(0.5).setDepth(-1);
        this.add.image(0,384,"outskirts").setOrigin(0).setScale(.5).setDepth(-1);
      }
      if(e==="map_gaviota"){
        i.setDepth(-2);
        harborLights(this,t.settings.reduceMotion);
      }
      if(e==="map_real"){
        i.setDepth(-2);drawRoad(this,t);
      }
      if(e==="room_almacen"){
        i.setDepth(-2);
        warehouseLight(this,t.settings.reduceMotion);
      } else if(e==="room_familia"){
        i.setDepth(-2);
        dressHome(this,t);
      } else if (this.map.room) {
        i.setDepth(-2);
        this.add.image(0,0,e).setOrigin(0).setScale(.5).setDepth(-1);
        if(this.map.castle)palaceLights(this,t.settings.reduceMotion);
        else for (const x of [104,168]) {
          const glow = this.add.circle(x,45,13,0xffbd59,.14);
          if (!t.settings.reduceMotion)
            this.tweens.add({targets:glow,alpha:.04,duration:410+x,yoyo:true,repeat:-1});
        }
      }
      for (const door of this.map.objects.filter(o=>["portal","portRoad","ship"].includes(o.type))) {
        if(e==="room_vestibulo" && ["jardin","enfermeria"].includes(door.name))continue;
        const x = door.x+8, y = door.y+12;
        this.add.circle(x,y,7,0x382334,.86).setDepth(600);
        this.add.polygon(x,y,[0,4,4,0,8,4,4,8],0xffda80).setDepth(601);
      }
      this.saltMark=null;
      saltMarker(this,t);
      markBoatGoal(this,t);
      this.kShadow = this.add.ellipse(0, 0, 15, 5, 0x15132b, 0.42);
      for (const obj of this.map.objects)
        if (obj.type === "campfire") {
          for (let rad of [24, 17, 11])
            this.add
              .circle(obj.x + 8, obj.y + 9, rad, 0xffac43, 0.115)
              .setDepth(obj.y + 17);
        }
      (this.hero = this.add
        .sprite(0, 0, roghanLook, 0)
        .setOrigin(0.5, 1)
        .setScale(e==="map_real" ? .68 : e==="map_gaviota" ? .57 : e==="room_familia" ? .51 : .43)),
        this.cameras.main
          .setZoom(mapZoom(e) * (this.kZoom ?? 1.65))
          .setBounds(0, 0, this.map.width * 16, this.map.height * 16)
          .startFollow(this.hero, !0, 1, 1, 0, 10)
          .setRoundPixels(!0),
        (this.strength = 0),
        (this.stride = 0),
        (this.grace = 0.8),
        (this.near = null),
        this.draw();
    }
    openGate() {
      this.sprites.get(`gate`)?.destroy(), this.sprites.delete(`gate`);
    }
    remove(e) {
      this.sprites.get(e)?.destroy(), this.sprites.delete(e);
    }
    setFrame(e, t) {
      this.sprites.get(e)?.setFrame(t);
    }
    retreat(e) {
      let t = this.game_.state,
        n = t.x - e.x || 1,
        r = t.y - e.y,
        i = Math.hypot(n, r);
      Object.assign(t, B(t.x, t.y, (n / i) * 28, (r / i) * 28, this.blocked,this.contact)),
        (this.grace = 2.5),
        this.draw();
    }
    contact = (x,y,oldX,oldY) => {
      // Small elliptical footprints. Allow walking out of an overlap in an old save.
      const enters=(cx,cy,w,h)=>{
        const dx=(x+8-cx)/w, dy=(y+12-cy)/h;
        if(Math.abs(dx)>=1 || Math.abs(dy)>=1)return false;
        const d=dx*dx+dy*dy;
        return d<1 && d<((oldX+8-cx)/w)**2+((oldY+12-cy)/h)**2;
      };
      for(const [cx,cy] of this.lampBases)if(enters(cx,cy,8,5))return true;
      for(const {obj} of this.residents){
        if((obj.speed || obj.name==="redes" || obj.name==="vigia") &&
           enters(obj.x+8,obj.y+12,11,8))return true;
      }
      return false;
    };
    blocked = (e, t, bottom) => {
      if(bottom<=t*16+9 && this.roofCells.has(t*this.map.width+e))return false;
      if (c(this.map, e, t)) return !0;
      let n = this.game_.state;
      return this.map.objects.some(
        (r) =>
          r.tx === e &&
          r.ty === t &&
          ((r.type==="local" && r.row!==undefined && !r.speed) || (r.name==="lonjera") || (["road","palace","trail"].includes(r.type) && r.row!==undefined) || r.type === "family" || r.type === "fig" || r.type==="dispatch" ||
            r.type === `npc` ||
            r.type === `chest` ||
            r.type === `sign` ||
            r.type === `campfire` ||
            (r.type === `ally` && !n.flags.includes(`joined_${r.name}`)) ||
            (r.type === `gate` && n.quest === `audiencia`)),
      );
    };
    draw() {
      let e = this.game_.state,
        t = this.facing === `down` ? 0 : this.facing === `up` ? 2 : 4,
        n = +(this.walk > 0 && Math.floor(this.walk * 6) % 2 == 1);
      this.kShadow
        .setPosition(Math.round(e.x) + 8, Math.round(e.y) + 15)
        .setDepth(e.y + 15);
      const blend = this.strength || 0;
      const phase = Math.floor((this.stride || 0) * 20) % 20;
      const idle = e.settings.reduceMotion
        ? 0
        : (Math.floor(this.time.now / 850) % 2) * 8;
      const level = Math.min(
        e.settings.reduceMotion ? 1 : 2,
        Math.max(0, Math.ceil(blend * 3) - 1),
      );
      this.hero
        .setFrame(
          blend > 0 ? 40 + level * 60 + t * 10 + phase : (t / 2) * 9 + idle,
        )
        .setFlipX(this.facing === `left`)
        .setPosition(Math.round(e.x) + 8, Math.round(e.y) + 16)
        .setDepth(e.y + 16);
    }
    update(e, t) {
      if (!this.hero) return;
      let n = Math.min(t, 50) / 1e3,
        r = this.game_,
        i = r.state,
        a = i.settings.reduceMotion;
      for (let t of this.map.objects)
        t.type === `campfire` &&
          this.setFrame(t.name, a ? 2 : [2, 3, 5, 6][Math.floor(e / 135) % 4]);
      if (!a && !this.map.quarter && (this.kTime ?? 0) < e) {
        this.kTime = e + 180;
        let v = this.cameras.main.worldView;
        kSpark(
          this,
          v.x + Math.random() * v.width,
          v.y + Math.random() * v.height,
          0xffd581,
          1800,
        );
        for (const obj of this.map.objects)
          if (obj.type === "campfire")
            kSpark(this, obj.x + 8, obj.y + 4, 0xffb047, 940);
        if (this.walk) kSpark(this, i.x + 8, i.y + 15, 0xd7b88c, 340);
      }
      if (((this.smoke += n), !a && this.smoke > 0.18)) {
        this.smoke = 0;
        for (let e of this.map.objects) {
          if (this.map.id==="map_myred" || e.type !== `encounter` || !this.sprites.has(e.name)) continue;
          let t = this.add
            .circle(
              e.x + 3 + Math.random() * 10,
              e.y - 2,
              2 + Math.random() * 2,
              1380380,
              0.7,
            )
            .setDepth(e.y + 40);
          this.tweens.add({
            targets: t,
            y: t.y - 16,
            alpha: 0,
            scale: 1.8,
            duration: 900,
            onComplete: () => t.destroy(),
          });
        }
      }
      if(this.rain)drawQuarterRain(this,e,a);
      if(this.grassRows.length)rustleGrass(this,i,e);
      if (r.busy) {
        this.strength = 0;
        (this.walk = 0), this.draw();
        return;
      }
      updateResidents(this,n,e,i);
      i.playSeconds += n;
      let o = +r.input.held.has(`right`) - r.input.held.has(`left`),
        s = +r.input.held.has(`down`) - r.input.held.has(`up`);
      if (o || s) {
        this.facing = o < 0 ? `left` : o > 0 ? `right` : s < 0 ? `up` : `down`;
        let e = Math.hypot(o, s),
          t = B(i.x, i.y, (o / e) * H * n, (s / e) * H * n, this.blocked,this.contact);
        (this.walk = Math.hypot(t.x - i.x, t.y - i.y)),
          (i.x = t.x),
          (i.y = t.y);
      } else this.walk = 0;
      this.strength = Math.min(
        1,
        Math.max(0, (this.strength || 0) + (this.walk ? n * 12 : -n * 9)),
      );
      this.stride = ((this.stride || 0) + this.walk / (roghanLook==="roghan_linen" ? 27+12*(this.hero.scaleX-.43) : 34)) % 1;
      this.draw();
      let c = i.x + 8,
        l = i.y + 11,
        u = (e) => Math.hypot(e.x + 8 - c, e.y + 8 - l),
        d = (i.discovered[i.mapId] ??= []);
      for (let e = -2; e <= 2; e++)
        for (let t = -3; t <= 3; t++) {
          let n = `${(Math.floor(c / 16) >> 2) + t},${(Math.floor(l / 16) >> 2) + e}`;
          d.includes(n) || d.push(n);
        }
      (this.near =
        this.map.objects
          .filter(
            (e) =>
              e.type in U &&
              !(e.type === `ally` && i.flags.includes(`joined_${e.name}`)) &&
              !(e.type === `chest` && i.opened.includes(e.name)) &&
              (e.type !== `gate` || i.quest === `audiencia`),
          )
          .filter(
            (e) => u(e) < (e.name==="capital" ? 39 : e.type==="portRoad" ? 45 : e.type === `tower` || e.type === `cave` ? 30 : 23),
          )
          .sort((e,t) => Number(!!e.speed)-Number(!!t.speed) || u(e)-u(t))[0] ?? null),
        r.showPrompt(this.near ? this.near.props?.label ?? U[this.near.type] : null),
        (this.grace = Math.max(0, this.grace - n));
      let f = this.map.objects.find(
        (e) =>
          e.type === `exit` &&
          e.tx === Math.floor(c / 16) &&
          e.ty === Math.floor(l / 16),
      );
      if (f && this.grace === 0) {
        if(f.props.to==="map_quarter" && i.quest==="rumbo_myred")
          r.interact(this.map.objects.find(o=>o.name==="myred_gate"));
        else r.travel(f.props.to, f.props.spawn);
        return;
      }
      let p = this.map.objects.find(
        (e) =>
          e.type === `encounter` &&
          this.sprites.has(e.name) &&
          u(e) < (e.props.group === `grp_boss` ? 30 : 15),
      );
      p && this.grace === 0 && r.encounter(p);
    }
  },
  G = class extends D.default.Scene {
    units = new Map();
    marker;
    onPick = () => {};
    still = !1;
    constructor() {
      super(`battle`);
    }
    setup(e, t, n) {
      this.children.removeAll(!0),
        this.units.clear(),
        (this.still = t),
        (this.onPick = n),
        this.cameras.main
          .setZoom(2)
          .centerOn(180, 120)
          .setBackgroundColor(`#1a1724`);
      if(e.some(f=>trailBeast(f.defId))){
        this.add.image(-118,-463,"myred").setOrigin(0);
        for(const x of [15,64,273,318,355])this.add.image(x,50,"myred_oak");
      }else if(e.some(f=>f.defId==="bandido")){
        this.add.image(-565,-319,"calzada").setOrigin(0).setScale(.72);
      }else{
        this.add.image(0, 0, "twilight").setOrigin(0);
        battleAir(this);
      }
      let i = e.filter((e) => e.side === `ally`),
        a = e.filter((e) => e.side === `enemy`);
      i.forEach((e, t) => this.addUnit(e, 84 - (t % 2) * 48, i.length===1?150:104 + t * 48, 2)),
        a.forEach((e, t) => {
          let n = e.sprite === `morador_grande`;
          this.addUnit(
            e,
            n ? 270 : 235 + (t % 2) * 77,
            n ? 205 : trailBeast(e.defId) ? (a.length===1 ? 142 : 103+t*43) : a.length === 1 ? 180 : 114 + t * 55,
            n ? 3 : a.length === 1 ? 2 : 1.5,
          );
        }),
        (this.marker = this.add
          .triangle(0, 0, 0, 0, 10, 0, 5, 7, 0xffd35c)
          .setVisible(!1)
          .setDepth(999));
    }
    addUnit(e, t, n, r) {
      const shadow = this.add
        .ellipse(t, n - 2, r * 15, 6, 0x101220, 0.55)
        .setDepth(n - 1);
      const hd = e.sprite !== "roghan";
      r = !hd
        ? 0.84
        : e.side === "ally"
          ? 0.73
          : e.sprite === "morador_grande"
            ? 1.87
            : r === 2
              ? 1.14
              : 0.93;
      if(e.sprite==="bandido")r=.69;
      let i = this.add
        .sprite(t, n, hd ? "hd_" + e.sprite : roghanLook, hd ? 0 : 18)
        .setOrigin(0.5, 1)
        .setScale(r)
        .setDepth(n);
      if(e.uid==="bandido#1")i.setTint(0xb5cff2);
      if (hd && !this.still) {
        const anim = (label, start, count, frameRate, repeat) =>
          i.anims.create({
            key: label,
            frames: Array.from({ length: count }, (_, n) => ({
              key: i.texture.key,
              frame: start + n,
            })),
            frameRate,
            repeat,
          });
        anim("idle", 0, 8, 6, -1);
        anim("strike", 8, 8, 23, 0);
        anim("hit", 16, 4, 21, 0);
        anim("fall", 20, 4, 13, 0);
        i.on("animationcomplete", (a) => {
          if (a.key !== "fall" && e.hp > 0) i.play("idle");
          if (a.key === "fall") i.setAlpha(e.side === "ally" ? 0.36 : 0);
        });
        i.play("idle");
      } else if (!this.still)
        this.tweens.add({
          targets: i,
          scaleY: r * 1.04,
          duration: 720 + t,
          yoyo: true,
          repeat: -1,
          ease: "Sine.inOut",
        });
      i.setInteractive({ useHandCursor: !0 }).on(`pointerdown`, () =>
        this.onPick(e.uid),
      );
      let a = this.add.graphics().setDepth(n + 1);
      this.units.set(e.uid, {
        homeX: t,
        homeY: n,
        sprite: i,
        shadow,
        bar: a,
        f: e,
      }),
        this.drawBar(e.uid);
    }
    drawBar(e) {
      let t = this.units.get(e),
        n = t.f.sprite === `morador_grande` ? 70 : 28,
        r = t.homeX - n / 2,
        i = t.homeY + 2;
      t.bar.clear(),
        t.f.hp <= 0 ||
          (t.bar.fillStyle(854802).fillRect(r - 1, i - 1, n + 2, 5),
          t.bar
            .fillStyle(t.f.side === `ally` ? 8115050 : 0xe0574a)
            .fillRect(r, i, Math.ceil((n * t.f.hp) / t.f.maxHp), 3));
    }
    turn(e) {
      let t = this.units.get(e).sprite;
      this.marker.setPosition(t.x, t.y - t.displayHeight - 8).setVisible(!0);
    }
    animate(e) {
      if (e.kind === "damage") soundFx("impact");
      if (e.kind === "heal") soundFx("heal");
      if (!this.still) {
        const victim = this.units.get(e.target);
        if (victim && e.kind === "damage") {
          hitLight(this, victim.sprite, e.skill === "ascua");
          if (victim.f.sprite !== "roghan")
            victim.sprite.play(victim.f.hp > 0 ? "hit" : "fall", true);
          if (victim.f.hp <= 0 && victim.f.side === "enemy") {
            const p = victim.sprite;
            if(victim.f.defId==="bandido" || trailBeast(victim.f.defId))roadDust(this,p.x,p.y);
            else puff(this, p.x, p.y - p.displayHeight * 0.4, true);
            this.tweens.add({
              targets: [p, victim.shadow],
              alpha: 0,
              duration: 320,
            });
          }
        }
      }
      let t = e.target ? this.units.get(e.target) : void 0;
      if (t && e.amount !== void 0) {
        if (!this.still && (e.actor === "ally_support" || e.kind === "heal")) {
          let ring = this.add
            .circle(t.sprite.x, t.sprite.y - 18, 9)
            .setStrokeStyle(2, e.kind === "heal" ? 0x83ffcc : 0xff974c)
            .setDepth(990);
          this.tweens.add({
            targets: ring,
            scale: 3,
            alpha: 0,
            duration: 380,
            onComplete: () => ring.destroy(),
          });
        }
        if (!this.still && t.f.sprite === "roghan" && e.kind === "damage") {
          const p = t.sprite;
          p.setFrame(29);
          this.time.delayedCall(180, () => p.active && p.setFrame(18));
        }
        if (!this.still)
          for (let k = 0; k < 12; k++)
            kSpark(
              this,
              t.sprite.x,
              t.sprite.y - t.sprite.displayHeight / 2,
              e.kind === "heal" ? 0x76ffc7 : 0xffae55,
              440,
            );
        let n = this.add
          .text(
            t.sprite.x,
            t.sprite.y - t.sprite.displayHeight / 2,
            `${e.kind === `heal` ? `+` : `−`}${e.amount}`,
            {
              fontFamily: `monospace`,
              fontSize: `14px`,
              fontStyle: `bold`,
              color: e.kind === `heal` ? `#9df58a` : `#fff1c2`,
              stroke: `#1a121e`,
              strokeThickness: 3,
            },
          )
          .setOrigin(0.5)
          .setDepth(1e3);
        this.tweens.add({
          targets: n,
          y: n.y - (this.still ? 0 : 20),
          alpha: 0,
          duration: 1e3,
          ease: `Quad.easeIn`,
          onComplete: () => n.destroy(),
        }),
          e.kind === `damage` &&
            t.f.hp > 0 &&
            !this.still &&
            this.tweens.add({
              targets: t.sprite,
              alpha: 0.35,
              duration: 70,
              yoyo: !0,
            });
      }
      for (let [e, t] of this.units)
        this.drawBar(e),
          t.shadow.setVisible(t.f.hp > 0),
          t.sprite.setVisible(!0),
          t.f.hp <= 0 &&
            (this.still ||
              t.f.sprite === "roghan" ||
              t.sprite.anims.currentAnim?.key !== "fall") &&
            t.sprite.setAlpha(t.f.side === `ally` ? 0.3 : 0),
          t.f.charging ? t.sprite.setTint(0xc59bff) : t.sprite.clearTint();
    }
  };
