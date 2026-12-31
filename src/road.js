// The bridge is already clear in saves from the earlier city demo.
function roadOpen(st){
  return st.defeated.includes("asalto_real") || !["correo","viaje"].includes(st.quest);
}
function roadGoal(st){
  if(st.quest==="umbral_myred")return quarterGoal(st);
  if(st.quest==="rumbo_myred" && st.mapId!=="map_myred")return T.stages.partir;
  if(audienceStep(st))return audienceGoals[audienceStep(st)];
  if(st.quest==="audiencia" && l[st.mapId]?.castle && st.mapId!=="room_trono")
    return st.mapId==="room_vestibulo"?"Entra por el arco central del salón real.":"Vuelve al vestíbulo para entrar en el salón real.";
  if(st.quest!=="viaje" || st.mapId!=="map_real")return T.stages[st.quest];
  return roadOpen(st)?"Cruza el puente y entra en Arthanys.":"Ayuda al carretero en el puente del este.";
}
function buildRoad(){
  const tiles=Array(72*48).fill(5);
  function strip(y,a,b){tiles.fill(4,y*72+a,y*72+b+1)}
  for(let y=26;y<=31;y++)strip(y,0,y===26?63:y===27?65:y===28?66:68);
  strip(32,0,47);strip(32,57,68);
  [20,20,21,21,21,20,20,20,20,22,23,23,23,23,22].forEach((x,i)=>strip(25-i,x-1,x+1));
  strip(11,15,28);strip(12,21,23);strip(12,26,27);strip(10,20,21);
  strip(10,26,27);strip(9,26,27);strip(8,26,33);
  strip(9,29,33);strip(10,29,32);strip(11,30,32);
  const objects=[
    roomPoint("spawn","inicio",2,29),
    roomPoint("spawn","desde_capital",65,29),
    roomPoint("portal","puerto",0,29,{label:"Volver a Puerto Gaviota",to:"map_gaviota",spawn:"desde_ciudad"}),
    {...roomPoint("road","capital",67,28,{label:"Hablar con la guardia"}),row:5},
    roomPoint("road","flecha",23,25,{label:"Arthanys →"}),
    {...roomPoint("road","huerta",20,10,{label:"Hablar con la hortelana"}),row:9},
    roomPoint("road","pozo",29,11,{label:"Examinar el pozo"}),
  ];
  return {id:"map_real",width:72,height:48,tiles,solid:new Set([5]),objects};
}
l.map_real=buildRoad();
E.map_real="Camino Real · Rodgar";
p.bandido={id:"bandido",name:"Bandido",sprite:"bandido",stats:{maxHp:22,maxMp:0,atk:14,def:4,pow:0,res:4,spd:5},xp:12,coins:5};
m.grp_bandidos=["bandido","bandido"];
function prepareRoad(scene,st){
  if(roadOpen(st))return;
  const {tiles,objects}=scene.map;
  scene.map={...scene.map,tiles:tiles.slice(),objects:objects.slice()};
  for(let y=26;y<=31;y++){
    scene.map.tiles[y*72+48]=5;
    scene.map.objects.push(roomPoint("road","carga"+y,48,y,{label:"Despejar el puente"}));
  }
  scene.map.objects.push({...roomPoint("road","carretero",46,29,{label:"Ayudar al carretero"}),row:10});
}
function drawRoad(scene,st){
  const add=scene.add;
  add.image(0,0,"calzada").setOrigin(0).setScale(.75).setDepth(-1);
  directionSign(scene,23,25,1);
  if(!roadOpen(st)){
    add.ellipse(800,475,93,42,0x37202a,.32);
    add.image(805,462,"carro").setDisplaySize(114,114).setDepth(502);
  }
  if(st.settings.reduceMotion)return;
  for(let i=0;i<32;i++){
    const y=30+(i*137)%720;
    if(y>383&&y<536)continue;
    const glint=add.rectangle(795+i*19%78,y,3+i%7,1,0xfffcd3,.12);
    scene.tweens.add({targets:glint,alpha:.86,x:glint.x+6,duration:640+i*37,yoyo:true,repeat:-1});
    glint.once("destroy",()=>scene.tweens.killTweensOf(glint));
  }
}
function farmStage(st){
  return st.flags.includes("well_paid")?3:st.flags.includes("well_fixed")?2:st.flags.includes("well_taken")?1:0;
}
const farmSteps=["Habla con la hortelana al norte de la calzada.","Endereza el torno del pozo junto a la huerta, al este.","Vuelve a hablar con la hortelana.","El pozo vuelve a dar agua. Has recibido 12 monedas."];
async function faceCart(game){
  const scene=game.world, st=game.state, still=st.settings.reduceMotion;
  // Step west along the open lane before bringing the attackers up from the south.
  const step=async(x,y)=>{
    if(still || (x===st.x && y===st.y))Object.assign(st,{x,y});
    else await motion(scene,st,{x,y,duration:Math.hypot(x-st.x,y-st.y)*5});
  };
  scene.facing="left";
  if(st.x>736 && st.y>444 && st.y<476)await step(st.x,st.y<464?444:476);
  await step(672,st.y);
  await step(672,445);
  scene.facing="right";
  scene.draw();
}
async function bridgeAmbush(game){
  const scene=game.world, still=game.state.settings.reduceMotion;
  const raiders=[0,1].map(i=>{
    const sprite=scene.add.image(710+i*6,532+i*19,"hd_bandido",0)
      .setScale(.62).setDepth(550);
    if(i)sprite.setTint(0xb5cff2);
    return sprite;
  });
  await Promise.all(raiders.map(async(sprite,i)=>{
    const y=i?490:435;
    if(still){sprite.y=y;return}
    await motion(scene,sprite,{y,duration:i?460:780,delay:i*180,ease:"Sine.easeOut",
      onUpdate:tw=>sprite.setY(sprite.y-1.6*Math.abs(Math.sin(tw.progress*4*Math.PI)))});
  }));
  return raiders;
}
async function roadAction(game,obj){
  const st=game.state,stage=farmStage(st);
  const say=(who,text)=>game.dialog.show([{who,text}]);
  game.showPrompt(null);
  switch(obj.name){
    case "capital":
      if(!roadOpen(st))return;
      if(st.quest==="viaje"){
        await game.dialog.show([
          {who:"Guardia real",text:"Alto. Nombre y motivo de la visita."},
          {who:"Roghan",text:"Roghan. Traigo una convocatoria del rey. En el puente han tratado de robar a un carretero."},
          {who:"Guardia real",text:"Pasa. Antes de ir a palacio, da parte al capitán. Busca al hombre lagarto de la taberna, al oeste de la plaza."}
        ]);
        game.setQuest("audiencia");
      }
      return game.travel("map_arthanys","desde_puerto");
    case "flecha":return say("Camino Real","Arthanys →");
    case "huerta":
      if(!stage){
        await say("Hortelana","El eje del torno se ha salido del soporte. Con este sol, si hoy no riego, mañana tendré que arrancarlo todo.");
        if(!await ee("¿Reparar el pozo por 12 monedas?","Aceptar","Más tarde"))return;
        st.flags.push("well_taken");
      }else if(stage===2){
        await say("Hortelana","¡Ya sube el cubo! Toma, doce monedas. Y si vuelves en verano, te guardo los primeros tomates.");
        st.flags.push("well_paid");st.coins+=12;soundFx("coins");
      }else return say("Hortelana",stage===1?"Sigue el muro hacia la derecha. Verás el pozo junto a las hileras de coles.":"Hoy hasta las coles tienen buena cara.");
      break;
    case "pozo":
      if(stage!==1)return say("Pozo",stage?"El cubo sube sin esfuerzo.":"La cuerda cuelga torcida. Hay una mujer en el patio de la granja.");
      await say("Roghan","Si apoyo el tambor en el hombro… ahí. Ahora el eje encaja en la horquilla.");
      st.flags.push("well_fixed");break;
    default:
      if(roadOpen(st))return;
      await faceCart(game);
      if(!st.flags.includes("cart_lift")){
        await say("Carretero","¡La rueda se ha partido! Tengo el pie bajo el eje. Levanta ese lado, por favor.");
        await say("Roghan","Ya lo sostengo. Saca el pie y apártate del carro.");
        st.flags.push("cart_lift");
      }
      await game.autosave();
      const thieves=await bridgeAmbush(game);
      await say("Bandido","El carro se queda aquí, grandullón. Tú sigue andando y déjanos la carga.");
      thieves.forEach(s=>s.destroy());
      game.locked=false;
      await game.encounter({...obj,name:"asalto_real",props:{group:"grp_bandidos"}});
      if(!roadOpen(game.state))return;
      game.locked=true;
      game.world.load_(st.mapId);
      game.refreshHud();
      await say("Carretero","Con los dos empujando hemos podido arrimarlo fuera del paso. ¡Gracias, soldado! Ya puedes cruzar.");
  }
  game.refreshHud();
  await game.autosave();
}
