// Port artwork 1536 × 1024, displayed at 3/4. Tile ranges are inclusive.
function buildHarbor() {
  const tiles=Array(72*48).fill(5);
  function lane(x,y,right,bottom) {
    for(let j=y;j<=bottom;j++)
      for(let i=x;i<=right;i++) tiles[j*72+i]=4;
  }
  // Quay, two stairs around the net crane, and the fish market.
  lane(1,15,70,16);
  lane(2,14,17,14); lane(23,14,49,14); lane(57,14,70,14);
  lane(29,16,33,18); lane(26,18,33,18);
  lane(26,19,28,22); lane(27,22,32,29);
  lane(28,23,39,23); lane(39,23,41,24); lane(41,25,44,30);
  lane(7,22,27,22); lane(8,23,15,25); lane(5,25,8,25);
  lane(15,24,17,30); lane(18,23,21,24);
  lane(24,29,33,30); lane(46,21,51,22);
  lane(52,23,53,30); lane(51,22,53,23);
  // Promenade and the residential lanes, including the southeast exit.
  lane(7,31,55,31); lane(24,30,55,30); lane(7,32,25,32); lane(30,30,54,30);
  lane(7,33,14,34); lane(15,28,17,32);
  lane(30,32,34,46);
  lane(46,31,55,31); lane(54,31,56,33); lane(54,32,57,34);
  lane(55,33,64,34); lane(61,34,65,39);
  lane(64,33,68,35); lane(62,37,66,41); lane(60,40,65,43);
  lane(58,43,64,45); lane(56,46,63,47);
  // Fill the clear edges around the washing line, the market and the southeast bend.
  lane(29,37,34,40); lane(30,41,33,47);
  lane(33,38,38,38); lane(35,37,35,39);
  lane(31,46,43,47); lane(39,45,43,46);
  lane(57,42,59,43); lane(56,44,58,46);
  lane(59,40,61,40); lane(61,38,67,39);
  lane(63,36,68,37); lane(67,30,68,34);
  lane(65,32,67,34); lane(66,39,66,41);
  lane(54,29,54,31); lane(53,24,55,24);
  lane(51,21,52,22); lane(49,22,52,23);
  lane(40,24,44,24); lane(40,23,40,24);
  lane(26,22,28,23); lane(28,19,28,22);
  lane(25,18,28,19); lane(29,17,32,18);
  lane(8,21,8,22); lane(7,23,8,24);
  lane(5,24,6,25); lane(4,26,5,26);
  lane(6,23,7,23); lane(5,18,7,22);
  lane(18,30,25,32); lane(13,31,16,32);
  lane(26,32,34,33); lane(29,34,34,34);
  lane(15,26,17,30); lane(9,24,15,25);
  lane(24,28,27,29); lane(33,24,33,26);
  lane(22,16,27,16); lane(1,15,2,15);
  // Widen the lanes in front of the warehouse, around the stalls and on the southern turn.
  lane(9,22,25,22); lane(9,23,20,23);
  lane(25,20,26,21); lane(27,24,28,27);
  lane(19,29,25,29); lane(21,30,23,30);
  lane(34,30,45,30); lane(42,25,44,29);
  lane(46,22,50,23); lane(54,24,55,24);
  lane(54,32,55,34); lane(58,33,61,34);
  lane(59,42,62,43); lane(59,44,60,46);
  lane(34,32,37,32); lane(31,35,34,37);
  // Harbour walls, bollards and crane bases.
  for(const x of [19,20,21,51,52,53,54]) tiles[15*72+x]=5;
  const objects=[
    roomPoint("portal","almacen",12,21,{to:"room_almacen",spawn:"inicio",label:"Entrar al almacén"}),
    roomPoint("spawn","lonja_oeste",12,22),
    {...roomPoint("cargo","lonjera",39,30,{label:"Hablar con la comerciante"}),row:2},
    {...roomPoint("notice","redes",15,23,{label:"Hablar con la redera",text:"port_nets"}),row:7},
    {...roomPoint("notice","vigia",49,14,{label:"Hablar con el vigía",text:"port_watch"}),row:1},
    roomPoint("notice","cartel_oeste",26,29,{text:"sign_west",label:"Leer el poste oeste"}),
    roomPoint("notice","cartel_este",54,29,{text:"sign_east",label:"Leer el poste este"}),
    roomPoint("spawn","inicio",31,41),
    roomPoint("spawn","desde_ciudad",60,45),
    roomPoint("dispatch","correo",31,30,{label:"Hablar con el correo"}),
    roomPoint("portRoad","camino",60,47,{label:"Camino de Arthanys"}),
    roomPoint("portal","puerta_familiar",29,39,{to:"room_familia",spawn:"umbral",label:"Entrar en casa"}),
    roomPoint("spawn","patio",31,39),
    roomPoint("notice","fish",36,29,{text:"port_fish",label:"Examinar la pesca"}),
    roomPoint("notice","canvas",53,22,{text:"port_canvas",label:"Ver el taller"}),
    roomPoint("notice","boat",6,25,{text:"port_boat",label:"Examinar la barca"}),
  ];
  for (const x of [17,37,58])
    objects.push(roomPoint("ship","sail_"+x,x,14,{label:"Contemplar los mercantes"}));
  return {id:"map_gaviota",width:72,height:48,tiles,solid:new Set([5]),objects};
}
l.map_gaviota=buildHarbor();
E.map_gaviota="Puerto Gaviota · Rodgar";
l.map_arthanys.objects.push(
  roomPoint("portal","volver_puerto",2,14,{label:"Volver a Puerto Gaviota",to:"map_gaviota",spawn:"desde_ciudad"}),
  roomPoint("spawn","desde_puerto",3,14)
);
function harborLife(scene) {
  const routes=[
    ["estiba","Estibador",10,3,16,15,17],
    ["marinero","Marinero",6,23,33,16,22],
    ["grumete","Grumete",11,40,48,15,23],
    ["patrona","Patrona",9,57,68,16,18],
    ["salazon","Pescadera",7,8,23,31,15],
    ["velero","Velero",8,41,50,31,19],
    ["recadero","Recadero",11,10,20,22,25],
    ["viajera","Viajera",9,56,63,34,18],
  ];
  const stage=boatStage(scene.game_.state);
  scene.map.objects=scene.map.objects.map(obj=>{
    const label=stage===2 && obj.name==="boat" ? "Botar el barco" : stage===1 && obj.name==="canvas" ? "Pedir un cabo" : null;
    return label ? {...obj,props:{...obj.props,label}} : obj;
  });
  populateCity(scene,routes);
}
function harborLights(scene,still) {
  portSigns(scene,still);
  scene.add.image(0,0,"puerto").setOrigin(0).setScale(.75).setDepth(-1);
  // Mark the ends of the lanes with visible timber rails.
  for(const [x,y,width] of [[30,48,14],[68,30,1],[5,18,3],[56,48,3],[62,48,2]]){
    const base=y*16-(y===48?2:0);
    scene.add.rectangle(x*16,base-5,width*16,4,0x84472e).setOrigin(0);
    for(let i=0;i<=width;i++){
      scene.add.rectangle((x+i)*16,base-5,4,11,0x633924);
      scene.add.ellipse((x+i)*16,base-10,5,3,0xe7ab61);
    }
  }
  if(still) return;
  for(let i=0;i<70;i++){
    const x=18+158*(i%7)+Math.random()*32;
    const glint=scene.add.rectangle(x,8+Math.random()*182,2+Math.random()*4,1,0xfffde4,0);
    scene.tweens.add({targets:glint,alpha:.96,yoyo:true,repeat:-1,duration:280+Math.random()*600});
  }
  for(let i=0;i<4;i++){
    const bird=scene.add.graphics().setDepth(700);
    bird.lineStyle(1.5,0xfff8de).beginPath().moveTo(-6,-2).lineTo(-3,-2)
      .lineTo(0,0).lineTo(3,-2).lineTo(6,-2).strokePath();
    bird.setPosition(-10,170+i*43);
    scene.tweens.add({targets:bird,x:1170,y:245+i*35,delay:i*2300,duration:16000+i*1100,repeat:-1});
    scene.tweens.add({targets:bird,scaleY:-.55,yoyo:true,repeat:-1,duration:310+i*30});
  }
}
async function inspectFleet(game,obj) {
  const camera=game.world.cameras.main, zoom=camera.zoom;
  camera.stopFollow().setZoom(1.5).centerOn(obj.x+8,160);
  try { await game.say("port_ship"); }
  finally { camera.setZoom(zoom).startFollow(game.world.hero,true,1,1,0,10); }
}
