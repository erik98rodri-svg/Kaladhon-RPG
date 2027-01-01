// The south gate joins the road that skirts the capital towards the northeast.
function buildMyred(){
  const width=36,height=78,tiles=Array(width*height).fill(4),trees=[];
  function wall(x,y,w,h){
    for(let j=y;j<y+h;j++)tiles.fill(5,j*width+x,j*width+x+w);
  }
  wall(0,0,23,4);wall(26,0,10,4);
  wall(0,24,17,4);wall(20,24,5,4);wall(27,24,9,4);
  wall(5,37,3,3);wall(27,29,4,2);
  for(const row of [38,47])wall(19,row,14,1);
  for(let y=5;y<78;y+=2)for(const x of [0,2,33,35])trees.push([x,y]);
  for(let x=0;x<36;x+=2)if(x<11||x>13)trees.push([x,51]);
  for(let y=6;y<24;y+=2)for(let x=4;x<=31;x+=2){
    if(x<10 || x>28 || (x<16 && y%6===0))
      trees.push([x+(y%4?1:0),y]);
  }
  trees.push([7,31],[9,32],[11,31],[13,33],[23,30],[30,35],[6,46],[9,47],[16,46],[21,12],[18,10]);
  for(let y=53;y<77;y+=2)for(const x of [4,31])trees.push([x,y]);
  trees.push([7,55],[12,57],[25,55],[26,56],[8,70],[10,72],[13,74],[23,74],[26,71],[28,69]);
  for(let x=3;x<33;x+=2)if(x<17||x>19)trees.push([x,77]);
  for(let y=57;y<=68;y++)for(let x=12;x<=25;x++)
    if(((x-18.5)/7)**2+((y-62.5)/6)**2<=1)wall(x,y,1,1);
  for(const [x,y] of trees)wall(x,y,1,1);
  for(let y=4;y<78;y++){
    wall(0,y,3,1);wall(33,y,3,1);
    if(y<24)wall(0,y,10,1);
  }
  wall(0,51,11,1);wall(14,51,22,1);
  wall(0,77,17,1);wall(20,77,16,1);
  const objects=[
    roomPoint("spawn","inicio",18,75),
    roomPoint("spawn","desde_myred",24,6),
    ...[17,18,19].map(x=>roomPoint("exit","capital_"+x,x,77,{to:"map_arthanys",spawn:"desde_dongar"})),
    {...roomPoint("trail","miller",8,40,{label:"Hablar con el molinero"}),row:10},
    roomPoint("trail","flour",28,31,{label:"Examinar los sacos"}),
    roomPoint("trail","waypost",15,40,{label:"Leer el cartel"}),
    {...roomPoint("trail","myred_gate",23,4,{label:"Hablar con el guardia"}),row:1},
    ...[23,24,25].map(x=>roomPoint("exit","entry_"+x,x,2,{to:"map_quarter",spawn:"inicio"})),
    roomPoint("chest","reed_cache",27,59,{loot:"loot_city"}),
    roomPoint("encounter","wild_pack",23,31,{group:"grp_pack"}),
    roomPoint("encounter","wild_boar",18,21,{group:"grp_boar"}),
    roomPoint("encounter","wild_scout",23,14,{group:"grp_scout"}),
    roomPoint("chest","brook_cache",11,20,{loot:"loot_road"})
  ];
  return {id:"map_myred",width,height,tiles,trees,objects,solid:new Set([5])};
}
l.map_myred=buildMyred();
E.map_myred="Camino a Myred · Rodgar";
p.zorak={id:"zorak",name:"Zorak",sprite:"zorak",stats:{maxHp:27,maxMp:0,atk:15,def:5,pow:0,res:4,spd:11},xp:15,coins:0};
p.darnak={id:"darnak",name:"Darnak",sprite:"darnak",stats:{maxHp:53,maxMp:0,atk:18,def:8,pow:0,res:6,spd:4},xp:28,coins:0};
m.grp_pack=["zorak","zorak"];
m.grp_boar=["darnak"];
m.grp_scout=["zorak"];
d.embestida={...d.zarpazo,id:"embestida",name:"Embestida",power:1.75};
function trailBeast(id){return id==="zorak"||id==="darnak"}
function drawMyred(scene,st){
  const still=st.settings.reduceMotion;
  const image=(x,y,key,depth)=>scene.add.image(x,y,key).setOrigin(.5,1).setDepth(depth);
  if(millStage(st)<2)scene.sprites.set("flour",image(448,512,"myred_sacks",511));
  for(const [x,y] of scene.map.trees){
    const tree=image(x*16+8,y*16+16,"myred_oak",y*16+14);
    tree.setScale(.76+((x*13+y*23)%8)*.04).setFlipX(!!(y%3));
    if(y<24)tree.setTint(0xade1de);
  }
  image(104,640,"myred_mill",639);
  const sails=scene.add.image(104,579,"myred_sails").setDepth(640);
  image(248,656,"wares",656).setFrame(4).setScale(.56);
  cityGrass(scene,[178,425],[960,1056]);
  cityGrass(scene,[216,376],[350,554]);
  if(!still){
    for(let i=0;i<16;i++){
      const ripple=scene.add.rectangle(248+i*47%108,954+i*37%105,10,1,0xc0eadd,.8);
      scene.tweens.add({targets:ripple,x:ripple.x+14,alpha:0,duration:1100+i*94,repeat:-1});
    }
    scene.tweens.add({targets:sails,angle:360,duration:9500,repeat:-1});
    for(let i=0;i<32;i++){
      const x=i*47%530;
      if((x>230&&x<350)||(x>360&&x<443))continue;
      const ripple=scene.add.rectangle(x,403+i*11%30,9,1,0xc0eadd,.8);
      scene.tweens.add({targets:ripple,x:x+35,alpha:0,duration:1500+i*51,repeat:-1});
    }
  }
  for(let i=0;i<12;i++){
    const fog=scene.add.ellipse(i*127%570,70+i*21,350,55,0xd1ebe4,.065).setDepth(900);
    if(!still)scene.tweens.add({targets:fog,x:fog.x+80,yoyo:true,repeat:-1,duration:7000+i*370});
  }
}
function millStage(st){
  return st.flags.includes("mill_paid")?3:st.flags.includes("mill_found")?2:st.flags.includes("mill_taken")?1:0;
}
const millSteps=["","Busca los sacos junto a la tienda al este del camino, antes del puente.","Devuelve los sacos al molino, al suroeste.","El molinero recuperó la harina. Recibiste 18 monedas."];
async function trailAction(game,obj){
  const st=game.state,stage=millStage(st);
  const say=(who,text)=>game.dialog.show([{who,text}]);
  if(obj.name==="waypost")return say("Letrero","Norte · Myred por el puente.   Sur · Arthanys.   Oeste · Molino.");
  if(obj.name==="myred_gate"){
    if(st.quest==="rumbo_myred"){
      await game.dialog.show([{who:"Guardia",text:"¡Eh, pedrusco! ¿Qué coño traes de Arthanys?"},
      {who:"Roghan",text:"Órdenes del rey. ¿Te basta con el sello?"},
      {who:"Guardia",text:"Me limpio el culo con ese sello. El rey me viste, pero el gremio me paga. Pasa y no me armes un follón."}]);
      game.setQuest("umbral_myred");
    }
    return game.travel("map_quarter","inicio");
  }else if(obj.name==="flour"){
    if(stage!==1)return say("Roghan",stage?"Quedan unas migas junto a las brasas frías.":"Harina. Alguien ha marcado los sacos con dos aspas rojas.");
    await say("Roghan","Dos aspas rojas. Aún están secos. Me los llevo antes de que llueva.");
    st.flags.push("mill_found");game.world.remove("flour");
  }else if(!stage){
    await say("Molinero","Dos sacos menos y mi aprendiz en casa con un buen susto. Dice que los Zorak le hicieron soltar la carga junto a la tienda, al este. Busca mi marca, dos aspas rojas.");
    if(!await ee("¿Recuperar la harina por 18 monedas?","Aceptar","Más tarde"))return;
    st.flags.push("mill_taken");
  }else if(stage===2){
    await say("Molinero","¡Hasta el cordel está intacto! Mañana habrá pan. Aquí tienes tus dieciocho monedas.");
    st.flags.push("mill_paid");st.coins+=18;soundFx("coins");
  }else return say("Molinero",stage===3?"Huele a pan, ¿verdad?":"Sigue el desvío hacia el este antes de cruzar el puente.");
  game.refreshHud();
  await game.autosave();
}
