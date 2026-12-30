// The model boat is tracked in the journal. No tradeable items or coins.
const boatSteps=["Habla con Taren en casa.",
  "Busca un cabo en el taller de velas, al este de los puestos.",
  "Reúnete con Taren en la rampa del oeste, junto a las barcas.",
  "El Regreso ya ha navegado. Taren lo guarda en casa."];
function boatStage(st){
  return st.flags.includes("boat_done")?3:st.flags.includes("boat_line")?2:
    st.flags.includes("boat_help")?1:0;
}
function familyMap(){
  const tiles=Array.from({length:150},(_,i)=>{
    const x=i%15,y=Math.floor(i/15);
    return y<3 || y>8 || x<2 || x>11 || (y===3 && x<4) ? 5 : 4;
  });
  return {id:"room_familia",width:15,height:10,room:true,tiles,solid:new Set([5]),
    objects:[
      roomPoint("spawn","inicio",7,6),
      roomPoint("spawn","umbral",7,8),
      roomPoint("portal","salir_casa",7,9,{to:"map_gaviota",spawn:"patio",label:"Salir a Puerto Gaviota"}),
      roomPoint("family","mara",3,5,{label:"Hablar con Mara"}),
      roomPoint("family","taren",10,5,{label:"Hablar con Taren"}),
      roomPoint("notice","ventana",7,2,{label:"Mirar al mar",text:"family_window"}),
      roomPoint("bed","cama",12,7,{label:"Descansar"}),
    ]};
}
l.room_familia=familyMap();
E.room_familia="Casa de Roghan · Puerto Gaviota";
function showFamily(scene,obj,child){
  const who=scene.add.image(obj.x+8,obj.y+16,child?"taren":"mara")
    .setOrigin(.5,1).setDepth(obj.y+16).setScale(child ? .39 : .51);
  if(!scene.game_.state.settings.reduceMotion)
    scene.tweens.add({targets:who,scaleY:who.scaleY*.97,yoyo:true,repeat:-1,duration:child?760:1140});
  return who;
}
function dressHome(scene,state){
  scene.add.image(0,0,"family_home").setOrigin(0).setScale(240/1536).setDepth(-1);
  const glow=scene.add.circle(25,48,13,0xff9634,.15);
  if(!state.settings.reduceMotion)
    scene.tweens.add({targets:glow,alpha:.04,duration:440,repeat:-1,yoyo:true});
  if(boatStage(state)===3)
    scene.add.text(222,98,"El Regreso",{font:"bold 6px Georgia",color:"#ffdf95",backgroundColor:"#603523"}).setOrigin(.5);
}
function markBoatGoal(scene,state){
  scene.boatMark?.destroy();
  scene.waitingChild?.destroy();
  const stage=boatStage(state),loc=scene.map.id;
  const target=loc==="room_familia" && stage===0 ? "taren" :
    loc==="map_gaviota"?[null,"canvas","boat"][stage]:null;
  if(!target)return;
  const obj=scene.map.objects.find(o=>o.name===target);
  if(stage===2)scene.waitingChild=showFamily(scene,{x:obj.x+16,y:obj.y-7},true);
  scene.boatMark=scene.add.text(obj.x+(stage===2?24:8),obj.y-(stage===2?25:19),"◆",{font:"12px sans-serif",color:"#8cfff6",backgroundColor:"#154752"}).setOrigin(.5).setDepth(620);
}
async function launchModel(scene,still){
  const model=scene.add.container(87,377).setDepth(601);
  model.add([scene.add.triangle(0,0,0,12,8,0,8,12,0xffe6ae),
    scene.add.rectangle(4,0,1,16,0x7d4232),scene.add.rectangle(0,8,16,4,0x98442b)]);
  if(!still)await new Promise(resolve=>scene.tweens.add({
    targets:model,x:28,y:354,angle:-11,duration:1650,ease:"Sine.inOut",yoyo:true,onComplete:resolve}));
  model.destroy();
}
async function familyAction(game,obj){
  const st=game.state,stage=boatStage(st);
  if(obj.name==="mara")return game.say(st.quest==="correo"?"mara_home":"mara_news");
  if(obj.name==="taren"){
    if(stage)return game.say(["","taren_line","taren_ramp","taren_done"][stage]);
    await game.say("taren_offer");
    if(!await ee("¿Ayudas a Taren a botar su barco?","Ayudar","Más tarde"))return;
    st.flags.push("boat_help");
  } else if(obj.name==="canvas" && stage===1){
    await game.say("sail_line");
    st.flags.push("boat_line");
  } else if(obj.name==="boat" && stage===2){
    await game.say("launch_ready");
    game.world.boatMark?.setVisible(false);
    await launchModel(game.world,st.settings.reduceMotion);
    await game.say("launch_done");
    st.flags.push("boat_done");
  } else return game.say(obj.props.text);
  for(const point of game.world.map.objects){
    if(point.name==="boat")point.props={...point.props,label:boatStage(st)===2?"Botar el barco":"Examinar la barca"};
    if(point.name==="canvas")point.props={...point.props,label:"Ver el taller"};
  }
  markBoatGoal(game.world,st);
  await game.autosave();
  Z(boatSteps[boatStage(st)]);
}

// Keep the family visible above the dialogue box, even on a second playthrough.
async function familyOpening(game){
  const scene=game.world;
  const marker=scene.add.triangle(0,0,0,0,8,0,4,5,0xffde8a).setDepth(650);
  const speakers={Taren:[168,65],Mara:[56,58],Roghan:[120,71]};
  const oldFacing=scene.facing;
  scene.boatMark?.setVisible(false);
  try{
    await game.dialog.show(y.intro,line=>{
      const position=speakers[line.who];
      marker.setPosition(...position);
      scene.facing=line.who==="Mara"?"left":"right";
      if(!game.state.settings.reduceMotion){
        scene.tweens.killTweensOf(marker);
        scene.tweens.add({targets:marker,y:position[1]-3,duration:420,yoyo:true,repeat:-1});
      }
    });
  } finally {
    scene.facing=oldFacing;
    scene.tweens.killTweensOf(marker);
    marker.destroy();
    scene.boatMark?.setVisible(true);
    game.input.held.clear();
  }
}
