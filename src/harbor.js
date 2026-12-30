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
  // Harbour walls, bollards and crane bases.
  for(const x of [19,20,21,51,52,53,54]) tiles[15*72+x]=5;
  const objects=[
    roomPoint("spawn","inicio",31,41),
    roomPoint("spawn","desde_ciudad",60,45),
    roomPoint("dispatch","correo",31,30,{label:"Hablar con el correo"}),
    roomPoint("portRoad","camino",60,47,{label:"Camino de Arthanys"}),
    roomPoint("notice","home_view",32,40,{text:"port_home",label:"Mirar hacia casa"}),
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
    ["velero","Velero",8,39,50,31,19],
  ];
  populateCity(scene,routes);
}
function harborLights(scene,still) {
  scene.add.image(0,0,"puerto").setOrigin(0).setScale(.75).setDepth(-1);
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
