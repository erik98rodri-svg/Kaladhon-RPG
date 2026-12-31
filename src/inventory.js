function panelBox(cls, ...nodes) {
  return K("div", { class: cls }, ...nodes);
}
function partTitle(name) {
  return K("h3", {}, name);
}
function itemArt(id) {
  const patterns = {
    pocion:
      "...ggg.../...www.../...w.w.../..w...w../.wrrrrrw./.wwrrrrw./.wrrrrrw./..wrrrw../...www...",
    tonico:
      "..ggg../..www../..wbw../..wbw../..wbw../.wwbbw./.wbbbw./.wbbbw./..www..",
    infusion:
      "....ttt/...ttt./..tt.../..g..../.www.../wtttw../wwttw../wtttw../.www...",
    maza: "....www../...wgwgw./...wwwww./...wgwgw./...gwww../..gg...../.gg....../gg.......",
    peto: "ww...ww/wrwwwrw/.wrrrw./.wgwgw./.wwwww./.wgggw./..www..",
    amuleto:
      "g.....g/g.....g/.g...g./..g.g../..ggg../.gbtbg./.gtttg./..gbg../...g...",
    brazal: "..gggg./.gwwwgg/gw...wg/gg...gg/gw...wg/.grrrg./..ggg..",
  };
  let c = K("canvas", {
      width: 12,
      height: 12,
      class: "itemArt",
      "aria-hidden": "true",
    }),
    ctx = c.getContext("2d");
  const rows = patterns[id].split("/");
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== ".") {
        ctx.fillStyle = {
          w: "#e0e0d1",
          g: "#f6b454",
          b: "#568bf5",
          r: "#dd554c",
          t: "#54e8bb",
        }[ch];
        ctx.fillRect(
          x + Math.floor((12 - row.length) / 2),
          y + Math.floor((12 - rows.length) / 2),
          1,
          1,
        );
      }
    }),
  );
  return c;
}
function fullSprite(id) {
  const key = id === "roghan" ? roghanLook : "hd_" + f[id].sprite;
  const [, src, w, h] = u.find((a) => a[0] === key);
  const c = K("canvas", {
    width: w,
    height: h,
    class: "figure",
    "aria-label": f[id].name,
  });
  const img = new Image();
  img.onload = () => c.getContext("2d").drawImage(img, 0, 0, w, h, 0, 0, w, h);
  img.src = src;
  return c;
}
// The first frame in each people row is the front-facing idle pose.
const speakerRows={
  "Tharkanar I":0, Guardia:1, Vigía:1, Mercader:2, Comerciante:2,
  "Guerrero humano":3, Hechicero:4, "Guardia real":5, "Guardia de palacio":5,
  Capitán:5, Centinela:5, Viajero:6, Marinero:6, Panadera:7, Cocinera:7,
  Pescadera:7, Redera:7, "Correo real":8, Mensajero:8, Ujier:8, Velero:8,
  Hortelana:9, Sanadora:9, Archivera:9, Encargada:9, Tejedora:9, Patrona:9,
  Viajera:9, Librera:9, Buhonera:7, Forastero:3, Tabernero:6, Virakvor:5, Molinero:10, Carretero:10, Porteador:10, Estibador:10, Aprendiz:11,
  Grumete:11, Recadero:11, Escriba:11
};
function speakerFace(who){
  if(who==="Roghan")return kFace("roghan").querySelector("img");
  const row=speakerRows[who];
  const crop=Number.isInteger(row)?["people",8,64*row,32]:
    who==="Bandido"?["bandido",21,0,33]:
    who==="Mara"||who==="Taren"?[who.toLowerCase(),8,0,32]:null;
  if(!crop)return null;
  const [key,x,y,size]=crop;
  const canvas=K("canvas",{width:size,height:size,"aria-hidden":"true"});
  const source=new Image();
  source.onload=()=>canvas.getContext("2d").drawImage(source,x,y,size,size,0,0,size,size);
  source.src=u.find(entry=>entry[0]===key)[1];
  return canvas;
}
function dialogueArt(el,who){
  el.querySelector(".speaker")?.remove();
  const face=speakerFace(who);
  if(face)el.prepend(panelBox("speaker",face));
}
function backpack(menu) {
  const st = menu.game.state,
    items = Object.keys(st.inventory).filter((id) => st.inventory[id] > 0);
  if (!items.includes(menu.picked)) menu.picked = items[0];
  const id = menu.picked,
    grid = panelBox("bagGrid"),
    detail = panelBox("detail");
  for (const key of items) {
    const button = q(
      "",
      () => {
        menu.picked = key;
        menu.render();
      },
      { "aria-pressed": key === id },
    );
    button.append(
      itemArt(key),
      K("span", {}, h[key].name),
      K("b", {}, "×" + st.inventory[key]),
    );
    grid.append(button);
  }
  for (let i = items.length; i < 12; i++) grid.append(panelBox("empty"));
  if (id) {
    const gear = oe(id).length;
    detail.append(itemArt(id), partTitle(h[id].name), K("p", {}, h[id].desc));
    if (id === "infusion")
      detail.append(K("p", {}, "Usa esta infusión durante el combate."));
    else
      for (const member of st.party) {
        const b = q(
          (gear ? "Equipar a " : "Usar en ") + f[member.id].name,
          () => {
            if (gear) {
              if (!se(st, member, id))
                Z("No hay espacio para devolver la pieza anterior.");
            } else menu.game.useItem(id, member);
            menu.render();
          },
        );
        b.prepend(kFace(f[member.id].sprite));
        detail.append(b);
      }
  } else detail.append("La mochila está vacía.");
  return [
    partTitle("Mochila  ·  " + st.coins + " monedas"),
    panelBox("bag", grid, detail),
  ];
}
function outfit(menu) {
  const st = menu.game.state,
    m = st.party.find((a) => a.id === menu.wearer) || st.party[0],
    stats = j(m);
  const choose = panelBox(
    "row",
    ...st.party.map((a) =>
      q(
        f[a.id].name,
        () => {
          menu.wearer = a.id;
          menu.render();
        },
        { "aria-pressed": a === m },
      ),
    ),
  );
  const figure = panelBox(
    "mannequin",
    fullSprite(m.id),
    partTitle(f[m.id].name),
    kBars(m, stats),
  );
  const dressing = panelBox("dressing", figure);
  for (const slot of Object.keys(ut)) {
    const id = m.equipment[slot],
      block = panelBox("slotbox", K("small", {}, ut[slot]));
    if (id)
      block.append(
        itemArt(id),
        h[id].name,
        K("span", {}, h[id].desc),
        q("Quitar", () => {
          if (!ce(st, m, slot)) Z("La mochila ya contiene nueve unidades.");
          menu.render();
        }),
      );
    else block.append(K("span", {}, "Sin equipar"));
    dressing.append(block);
  }
  const available = Object.keys(st.inventory).filter((id) => oe(id).length);
  return [
    choose,
    dressing,
    partTitle(
      "Ataque " +
        stats.atk +
        "  ·  Defensa " +
        stats.def +
        "  ·  Poder " +
        stats.pow +
        "  ·  Resistencia " +
        stats.res +
        "  ·  Velocidad " +
        stats.spd,
    ),
    panelBox(
      "row",
      ...available.map((id) => {
        const b = q("Equipar " + h[id].name + " · " + h[id].desc, () => {
          if (!se(st, m, id)) Z("No queda espacio.");
          menu.render();
        });
        b.prepend(itemArt(id));
        return b;
      }),
      !available.length && "Encontrarás equipo en cofres y en el mercado.",
    ),
  ];
}
