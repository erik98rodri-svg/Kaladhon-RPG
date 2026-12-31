// Coordenadas en casillas. El umbral exterior ocupa la última fila de la fachada.
const cityRooms = [
  ["taberna","Taberna",10,11,"notice","Leer la carta"],
  ["casa","Vivienda",6,6,"notice","Mirar el fuego"],
  ["posada", "Posada", 6, 11, "bed", "Descansar"],
  ["archivo", "Archivo", 30, 6, "ledger", "Hablar con la archivera"],
  ["lonja", "Tienda", 26, 11, "counter", "Comerciar"],
];
function roomPoint(type, name, tx, ty, props = {}) {
  return { type, name, tx, ty, x: tx * 16, y: ty * 16, props };
}
for (const [key, title, x, yDoor, action, label] of cityRooms) {
  const id = "room_" + key;
  E[id] = title + " · Arthanys";
  l.map_arthanys.objects.push(
    roomPoint("portal", key, x, yDoor, {to:id, spawn:"inicio", label:"Entrar · " + title}),
    roomPoint("spawn", key, x, yDoor + 1),
  );
  const tiles = Array.from({length:17*13}, (_, index) => {
    const x = index % 17, y = Math.floor(index / 17);
    const furniture = (x <= 5 && y <= 5) || (x >= 11 && y <= 5);
    const table = y >= 7 && y <= 9 && (
      (key === "casa" && x >= 3 && x <= 4) ||
      (key === "taberna" && ((x >= 3 && x <= 4) || (x >= 12 && x <= 13))));
    const guest = key === "taberna" && y === 8 && (x === 5 || x === 11);
    return table || guest || x < 2 || x > 14 || y < 4 || y > 10 || furniture ? 5 : 4;
  });
  l[id] = {
    id, width:17, height:13, tiles, solid:new Set([5]), room:true,
    objects:[
      roomPoint("spawn","inicio",8,9),
      roomPoint("portal","calle",8,11,{to:"map_arthanys",spawn:key,label:"Salir a la plaza"}),
      roomPoint(action,key+"_service",4,5,{label,text:key+"_service"}),
      ...(key === "taberna" ? [
        roomPoint("notice","royal_lizard",11,8,{label:"Hablar con el guardia real",text:"royal_lizard"}),
        roomPoint("notice","tavern_guest",5,8,{label:"Hablar con el viajero",text:"tavern_guest"}),
      ] : []),
      roomPoint("notice",key+"_note",12,5,{label:"Examinar",text:key+"_note"}),
    ],
  };
}

// The palace watch replaces the king in the square, keeping the old footprint.
const palaceGate=l.map_arthanys.objects.find(o=>o.name==="npc_tharkanar");
Object.assign(palaceGate,{name:"palace_watch",type:"palace",row:5,props:{label:"Acceso al castillo"}});
l.map_arthanys.objects.push(roomPoint("spawn","desde_castillo",palaceGate.tx,palaceGate.ty+1));
function castleDoor(name,x,y,to,spawn,label){
  return roomPoint("portal",name,x,y,{to,spawn,label});
}
function castlePerson(name,x,y,row,label){
  return {...roomPoint("palace",name,x,y,{label}),row};
}
function castleRoom(id,title,back,spawn,objects,blocks){
  const tiles=Array(17*13).fill(5);
  for(let y=4;y<=10;y++)for(let x=2;x<=14;x++)tiles[y*17+x]=4;
  if(id==="room_vestibulo"){
    for(const y of [8,9])for(const x of [1,15])tiles[y*17+x]=4;
  }
  for(const [x,y,w,h] of blocks)for(let j=y;j<y+h;j++)tiles.fill(5,j*17+x,j*17+x+w);
  E[id]=title+" · Arthanys";
  l[id]={id,width:17,height:13,tiles,solid:new Set([5]),room:true,castle:true,objects:[
    roomPoint("spawn","inicio",8,9),
    castleDoor("salida",8,11,back,spawn,"Volver · "+E[back].split(" · ")[0]),...objects
  ]};
}
// The two open rows at each edge use the same walk-through exits as the world maps.
// Keep the nearby interaction for players using the action button.
function wingPassage(name,edge,label){
  const to="room_"+name, direction=edge===1?1:-1;
  return [
    castleDoor(name,edge+direction,9,to,"inicio",label),
    roomPoint("spawn",name,edge+3*direction,9),
    ...[8,9].map(y=>roomPoint("exit",name+"_paso_"+y,edge,y,{to,spawn:"inicio"}))
  ];
}
castleRoom("room_vestibulo","Vestíbulo","map_arthanys","desde_castillo",[
  ...[["cocina",3,"Cocina"],["trono",8,"Salón real"],["galeria",13,"Galería"]].flatMap(([name,x,title])=>[
    castleDoor(name,x,4,"room_"+name,"inicio",title),roomPoint("spawn",name,x,6)
  ]),
  ...wingPassage("enfermeria",1,"Enfermería"),
  ...wingPassage("jardin",15,"Jardín medicinal"),
  castlePerson("usher",5,7,8,"Hablar con el ujier"),
  castlePerson("sentinel",11,7,5,"Hablar con el centinela")
],[]);
castleRoom("room_trono","Salón real","room_vestibulo","trono",[
  roomPoint("palace","npc_tharkanar",8,5,{label:"Hablar con Tharkanar I"}),
  castlePerson("guard_left",5,6,5,"Hablar con la guardia"),
  castlePerson("guard_right",11,6,5,"Hablar con la guardia")
],[[6,4,5,2],[3,8,1,1],[13,8,1,1]]);
castleRoom("room_cocina","Cocina","room_vestibulo","cocina",[
  castlePerson("cook",6,6,7,"Hablar con la cocinera"),
  roomPoint("palace","stew",8,4,{label:"Probar el caldo"})
],[[3,7,3,2],[11,7,3,2]]);
castleRoom("room_galeria","Galería de armas","room_vestibulo","galeria",[
  castleDoor("consejo",8,4,"room_consejo","inicio","Cámara del consejo"),
  roomPoint("spawn","consejo",8,6),
  roomPoint("palace","old_shield",3,7,{label:"Examinar el escudo"}),
  roomPoint("palace","new_shield",13,7,{label:"Examinar el escudo"})
],[[3,7,1,2],[13,7,1,2]]);
castleRoom("room_consejo","Cámara del consejo","room_galeria","consejo",[
  roomPoint("palace","war_map",8,7,{label:"Estudiar el mapa"}),
  castlePerson("scribe",12,6,11,"Hablar con el escriba")
],[[5,6,7,2]]);
castleRoom("room_enfermeria","Enfermería","room_vestibulo","enfermeria",[
  castlePerson("healer",6,6,9,"Hablar con la sanadora"),
  roomPoint("palace","bandages",8,5,{label:"Examinar los vendajes"})
],[[3,5,2,3],[12,5,2,3],[7,4,3,2]]);
castleRoom("room_jardin","Jardín medicinal","room_vestibulo","jardin",[
  ...["ámbar","azul","rosa"].map((color,i)=>roomPoint("palace","bloom"+i,4+i*4,7,{label:"Flor "+color}))
],[[3,6,3,2],[7,6,3,2],[11,6,3,2]]);
const gardenSteps=[
  "Habla con la sanadora en el ala oeste del vestíbulo.",
  "Busca la flor azul de corazón blanco en el jardín, al este del vestíbulo.",
  "Lleva la flor a la sanadora del ala oeste.",
  "La sanadora ha recibido la flor. Has ganado 18 monedas."
];
function gardenStage(st){
  return st.flags.includes("petal_paid")?3:st.flags.includes("petal_found")?2:st.flags.includes("petal_taken")?1:0;
}
async function gardenJob(game,name){
  const st=game.state,stage=gardenStage(st);
  const say=(who,text)=>game.dialog.show([{who,text}]);
  if(name==="healer"){
    if(stage===0){
      await say("Sanadora","Un muchacho de la ronda lleva dos noches sin pegar ojo. Me falta una flor para su ungüento. La reconocerás por los pétalos azules y el corazón blanco.");
      if(!await ee("¿Buscar la flor en el jardín del ala este por 18 monedas?","Aceptar","Más tarde"))return;
      st.flags.push("petal_taken");
    }else if(stage===2){
      await say("Sanadora","Justo la que necesitaba. Cuando despierte, dile que le he guardado su cena. Aquí tienes las 18 monedas.");
      st.flags.push("petal_paid");
      st.coins+=18;
      soundFx("coins");
    }else return say("Sanadora",stage===1?gardenSteps[1]:"Por fin duerme. Gracias por echarme una mano.");
  }else{
    if(stage!==1)return say("Jardín medicinal",stage?"Las abejas vuelven a posarse en las flores.":"Una tablilla pide consultar a la sanadora antes de cortar flores.");
    if(name!=="bloom1")return say("Roghan",name==="bloom0"?"Estos pétalos son dorados. Mejor dejarlos aquí.":"Son rosas. La sanadora dijo que buscara una flor azul.");
    await say("Roghan","Pétalos azules, corazón blanco. Con una bastará.");
    st.flags.push("petal_found");
  }
  game.refreshHud();
  await game.autosave();
}
const palaceLines={
  bandages:["Mesa de curas","Hay tiras de lino recién hervidas. En una esquina se distingue aún el bordado de un mantel de palacio."],
  usher:["Ujier","El arco central da al salón real. A la izquierda está la cocina. La galería lleva al consejo. En las paredes laterales están la enfermería al oeste y el jardín al este."],
  sentinel:["Centinela","Si vas a ver al rey, deja que hable primero. Y si pregunta por el coste del viaje, que sea él quien diga una cifra."],
  guard_left:["Guardia real","Acércate por el centro. Su Majestad oye perfectamente cuando le conviene."],
  guard_right:["Guardia real","Ayer mandó retirar dos candelabros para ahorrar cera. Esta mañana ha encargado una corona nueva."],
  cook:["Cocinera","Hay caldo al fuego. Antes alcanzaba para toda la guardia. Ahora me hacen contar hasta los huesos."],
  old_shield:["Roghan","La abolladura en el borde… Cuando cierras filas, el golpe que recibe tu escudo suele ir dirigido al de al lado."],
  new_shield:["Escudo de gala","El dorado aún mancha los dedos. En el reverso lleva grabado el precio."],
  war_map:["Mapa de Rodgar","El Camino Real une Puerto Gaviota y Arthanys. Más al este aparece Myred. Varias rutas llevan marcas de cera roja."],
  scribe:["Escriba","Cada vez que copio el inventario real me devuelven el pliego. El rey quiere que incluya también las reliquias que aún no tiene."]
};
async function visitPalace(game,name){
  if(name==="healer" || name.startsWith("bloom"))return gardenJob(game,name);
  if(name==="palace_watch")return game.travel("room_vestibulo","inicio");
  if(name==="stew"){
    game.state.party.forEach(P);
    await game.dialog.show([{who:"Cocina",text:"El caldo huele a romero. El grupo recupera toda la salud y la energía."}]);
    return game.autosave();
  }
  const [who,text]=palaceLines[name];
  return game.dialog.show([{who,text}]);
}
function palaceLights(scene,still){
  for(const x of [91,181]){
    const light=scene.add.circle(x,58,12,0xffac41,.12);
    if(!still){
      scene.tweens.add({targets:light,alpha:.04,duration:260+x,yoyo:true,repeat:-1});
      light.once("destroy",()=>scene.tweens.killTweensOf(light));
    }
  }
  if(scene.map.id==="room_cocina"&&!still)for(let i=0;i<5;i++){
    const steam=scene.add.circle(130+i*3,53,2,0xffeed6,.52);
    scene.tweens.add({targets:steam,y:31,x:steam.x+5,alpha:0,delay:i*280,duration:1450,repeat:-1});
    steam.once("destroy",()=>scene.tweens.killTweensOf(steam));
  }
}
