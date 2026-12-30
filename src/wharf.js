// Port activity is optional and independent of the summons and Taren's boat.
const saltSteps=[
  "Pregunta en el almacén al oeste de la lonja. Recompensa de 15 monedas.",
  "Comprueba el peso de los sacos en la balanza del almacén.",
  "Lleva la cuenta corregida a la comerciante del toldo azul, al este del correo.",
  "La lonja recibió los seis sacos. Has cobrado 15 monedas."
];
function saltStage(s) {
  return s.flags.includes("salt_paid")?3:s.flags.includes("salt_weighed")?2:
    s.flags.includes("salt_taken")?1:0;
}
l.room_almacen={
  id:"room_almacen",width:15,height:10,room:true,solid:new Set([5]),
  tiles:Array.from({length:150},(_,i)=>{
    const x=i%15,y=Math.floor(i/15);
    return x<3 || x>11 || y<4 || y>8 || (x===3 && y===5) ? 5 : 4;
  }),
  objects:[
    roomPoint("spawn","inicio",7,8),
    roomPoint("portal","salir_almacen",7,9,{to:"map_gaviota",spawn:"lonja_oeste",label:"Salir al mercado"}),
    {...roomPoint("cargo","almacenera",3,5,{label:"Hablar con la encargada"}),row:9},
    roomPoint("cargo","balanza",12,5,{label:"Pesar la sal"}),
    roomPoint("notice","ventanal",7,3,{label:"Mirar el muelle",text:"port_window"}),
  ],
};
E.room_almacen="Almacén · Puerto Gaviota";
function saltMarker(scene,state){
  scene.saltMark?.destroy();
  const target=scene.map.id==="map_gaviota" ? ["almacen","almacen","lonjera"][saltStage(state)] : ["almacenera","balanza"][saltStage(state)];
  const point=scene.map.objects.find(o=>o.name===target);
  if(point)scene.saltMark=scene.add.text(point.x+8,point.y-(point.row?26:14),"◆",
    {font:"10px sans-serif",color:"#ffbf65",backgroundColor:"#633426"}).setOrigin(.5).setDepth(620);
}
async function handleCargo(game,obj){
  const state=game.state,stage=saltStage(state);
  if(obj.name==="almacenera"){
    if(stage)return game.say(["","salt_hint","salt_delivery","salt_thanks"][stage]);
    await game.say("salt_offer");
    if(!await ee("¿Revisas la entrega de sal por 15 monedas?","Aceptar","Más tarde"))return;
    state.flags.push("salt_taken");
  } else if(obj.name==="balanza"){
    if(stage!==1)return game.say(stage?"salt_count":"salt_scale");
    await game.say("salt_weigh");
    state.flags.push("salt_weighed");
  } else {
    if(stage!==2)return openMarket(game,true);
    await game.say("salt_pay");
    state.coins+=15;
    state.flags.push("salt_paid");
    soundFx("coins");
  }
  saltMarker(game.world,state);
  await game.autosave();
  Z(saltSteps[saltStage(state)]);
}
function warehouseLight(scene,still){
  scene.add.image(0,0,"almacen").setOrigin(0).setScale(240/1536).setDepth(-1);
  if(still)return;
  for(let n=0;n<12;n++){
    const dust=scene.add.circle(80+Math.random()*65,70+Math.random()*64,.6,0xffedb5,.8);
    scene.tweens.add({targets:dust,x:dust.x+12,y:dust.y-19,alpha:.06,
      yoyo:true,repeat:-1,duration:1900+n*140});
  }
}

// A timber waypost on each side of the main market street.
function directionSign(scene,x,y,dir){
    const sign=scene.add.container(x*16+8,y*16+15).setDepth(y*16+15);
    const board=scene.add.graphics();
    board.fillStyle(0x714431).fillRect(-1,-18,3,18);
    board.fillStyle(0x482c2a).fillRect(-9,-17,18,9);
    board.fillStyle(0xa0562a).fillRect(-9,-17,18,7);
    board.fillStyle(0xffdf96).fillRect(-6,-14,11,2).fillTriangle(3,-17,8,-13,3,-10);
    board.scaleX=dir;
    sign.add(board);
}
function portSigns(scene,still){
  for(const [x,y,dir] of [[26,29,-1],[54,29,1]])directionSign(scene,x,y,dir);
  if(still)return;
  // Short, broken foam lines on the water just beyond the western boat ramp.
  for(let i=0;i<10;i++){
    const crest=scene.add.graphics().setPosition(5+i*2,331+i*3);
    crest.lineStyle(1,0xd7fffb,.88).beginPath().moveTo(-2,3).lineTo(0,0)
      .lineTo(4,-2).lineTo(6,-6).strokePath();
    scene.tweens.add({targets:crest,x:crest.x+10,y:crest.y+4,alpha:0,repeat:-1,
      delay:i*188,duration:1900+(i%3)*400});
  }
}
