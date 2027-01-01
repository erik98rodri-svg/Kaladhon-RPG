function quarterMap(id,title,objects){
  const {width,height,blocks}=quarterLayout[id];
  const tiles=Array(width*height).fill(4);
  for(const [x,y,w,h] of blocks)for(let j=y;j<y+h;j++)tiles.fill(5,j*width+x,j*width+x+w);
  E[id]=title;
  l[id]={id,width,height,tiles,solid:new Set([5]),objects,quarter:true};
}
function localPerson(key,x,y,row,who){
  return {...roomPoint("local",key,x,y,{label:"Hablar · "+who,who}),row};
}
quarterMap("map_quarter","Myred · Barrio del mercado",[
  roomPoint("spawn","inicio",18,26),
  roomPoint("spawn","desde_meson",25,14),
  roomPoint("portal","meson",25,13,{to:"map_inn",spawn:"inicio",label:"Entrar · La Jarra Tuerta"}),
  ...[16,17,18,19,20,15].map(x=>roomPoint("exit","sur_"+x,x,29,{to:"map_myred",spawn:"desde_myred"})),
  localPerson("books",4,17,9,"Librera"),
  localPerson("remedies",12,17,7,"Buhonera"),
  localPerson("odds",10,20,6,"Viajero"),
  localPerson("guide",16,24,11,"Aprendiz"),
  roomPoint("local","mark",29,9,{label:"Examinar la marca de la pared"}),
  roomPoint("chest","alley_chest",32,6,{loot:"loot_city"})
]);
quarterMap("map_inn","La Jarra Tuerta · Myred",[
  roomPoint("spawn","inicio",11,13),
  roomPoint("portal","calle",11,15,{to:"map_quarter",spawn:"desde_meson",label:"Salir a Myred"}),
  localPerson("host",10,7,6,"Tabernero"),
  localPerson("stranger",14,9,3,"Forastero"),
  localPerson("sailor",7,12,10,"Marinero"),
  localPerson("scales",7,9,5,"Virakvor"),
  localPerson("clerk",5,8,2,"Mercader"),
  localPerson("seamstress",16,8,9,"Tejedora"),
  localPerson("runner",4,11,11,"Recadero"),
  localPerson("carter",17,11,10,"Carretero"),
  localPerson("baker_inn",6,7,7,"Panadera"),
  localPerson("guest_inn",14,7,4,"Hechicero"),
  localPerson("dice",14,12,8,"Mensajero")
]);
function quarterLife(scene){
  if(scene.map.id!=="map_quarter")return;
  scene.map={...scene.map,objects:scene.map.objects.slice()};
  populateCity(scene,[
    ["watch1","Guardia",1,15,20,10,15],["watch2","Guardia real",5,15,20,21,17],
    ["porter_my","Porteador",10,3,13,14,20],["weaver_my","Tejedora",9,21,33,15,16]
  ]);
  for(const o of scene.map.objects)if(o.speed){o.type="local";o.props.who=o.props.label.split(" · ")[1];}
}
function quarterWeather(scene,still){
  scene.add.image(0,0,scene.map.id).setOrigin(0).setDepth(-1);
  if(scene.map.id==="map_inn"){
    if(!still)for(const x of [70,280]){
      const glow=scene.add.circle(x,150,62,0xffac55,.08).setDepth(600);
      scene.tweens.add({targets:glow,alpha:.035,duration:1170+x,yoyo:true,repeat:-1});
    }
    return;
  }
  scene.rain=scene.add.graphics().setDepth(700);
}
// Two layers of angled rain and brief rings at ground level, drawn in one batch.
function drawQuarterRain(scene,time,still){
  const g=scene.rain.clear(),v=scene.cameras.main.worldView;
  if(still)return;
  for(let j=0;j<2;j++){
    const span=v.height+30;
    g.lineStyle(1,0xc6e8ff,j?.47:.27);
    g.beginPath();
    for(let i=0;i<65;i++){
      const y=(i*89.37+i*i*4.31+time*(j?.24:.16))%span;
      const x=v.x+(i*137.33+i*i*7.13+j*43)%(v.width+48)+12-y*.19;
      const h=j?10:6;
      g.moveTo(x,v.y+y-16);g.lineTo(x-h*.19,v.y+y+h-16);
    }
    g.strokePath();
  }
  for(let i=0;i<52;i++){
    const phase=(time+i*179)%1050/1050;
    if(phase>.45)continue;
    const x=18+i*151%540,y=90+i*79%356;
    if(!scene.blocked(x>>4,y>>4))g.lineStyle(1,0xe3f6ff,.6-phase).strokeEllipse(x,y,3+phase*18,1+phase*6);
  }
}
function quarterGoal(st){
  if(st.flags.includes("guild_mark"))return "Has encontrado la entrada del gremio · Fin del capítulo.";
  if(st.mapId==="map_myred")return "Entra en Myred por la avenida.";
  if(!l[st.mapId]?.quarter)return T.stages.partir;
  if(st.flags.includes("guild_word"))return "Busca una jarra rota en el callejón al este de la taberna.";
  if(st.flags.includes("book_sale"))return "Habla con el forastero de la mesa derecha en La Jarra Tuerta, al este.";
  return "Pregunta por el inventario a la librera del toldo rojo, al oeste.";
}
function compassStage(st){
  return st.flags.includes("compass_paid")?3:st.flags.includes("compass_found")?2:st.flags.includes("compass_taken")?1:0;
}
const compassSteps=["","Pregunta al viajero del toldo ocre, al sur del mercado, por la brújula con una gaviota.","Lleva la brújula al marinero de La Jarra Tuerta.","El marinero recuperó la brújula. Recibiste 16 monedas."];
async function quarterAction(game,o){
  const st=game.state,has=k=>st.flags.includes(k);
  const say=text=>game.dialog.show([{who:o.props.who||"Roghan",text}]);
  switch(o.name){
    case "sailor":
      if(has("compass_paid"))return say("¡Mira cómo vuelve al norte! Cuando amaine, salgo rumbo a casa.");
      if(has("compass_found")){
        await say("Esta es. Mi hija grabó esa gaviota con la punta de un clavo. Toma, dieciséis monedas.");
        st.flags.push("compass_paid");st.coins+=16;soundFx("coins");
      }else if(!has("compass_taken")){
        await say("Me quitaron la brújula aquí mismo. La he visto bajo el toldo ocre del mercado, pero el vendedor exige que describa el grabado de la tapa. Yo apenas veo de cerca.");
        if(!await ee("¿Recuperar la brújula por 16 monedas?","Aceptar","Más tarde"))return;
        await say("Mi hija grabó una gaviota. La punta de un ala cruza la bisagra.");
        st.flags.push("compass_taken");
      }else return say("El puesto del toldo ocre queda al sur del mercado. Busca la gaviota.");
      break;
    case "odds":
      if(!has("compass_taken")||has("compass_found"))return say("Anillos usados, cubiertos de plata… Si reconoces algo, te hago descuento.");
      await game.dialog.show([{who:"Roghan",text:"La brújula es del marinero. Tiene una gaviota en la tapa. Un ala cruza la bisagra."},
        {who:"Viajero",text:"¿Te ha mandado ese viejo? Toma. Y dile que esta noche guarde mejor los bolsillos."}]);
      st.flags.push("compass_found");
      break;
    case "books":
      await say("¿El inventario de los talismanes? Lo compró un hombre con un guante blanco. Pagó con una ficha de La Jarra Tuerta. A esta hora estará en la mesa de la derecha.");
      if(!has("book_sale"))st.flags.push("book_sale");
      break;
    case "stranger":
      if(!has("book_sale"))return say("¿Te importa? Estoy esperando a alguien.");
      await say("El guante es para no manchar el papel. El libro ya lo entregué al gremio. Rodea la taberna por la derecha y busca una jarra rota pintada en la pared. Dos golpes y uno más.");
      if(!has("guild_word"))st.flags.push("guild_word");
      break;
    case "mark":
      if(!has("guild_word"))return say("Una jarra sin asa pintada con cal. La lluvia casi ha borrado el dibujo.");
      if(has("guild_mark"))return say("La mirilla sigue cerrada. Alguien me observa desde dentro.");
      await game.dialog.show([{who:"Roghan",text:"Dos golpes. Una pausa. Otro golpe."},{who:"",text:"Una mirilla se abre entre los ladrillos. Desde dentro, una voz susurra «¿Quién te ha hablado del inventario?»"}]);
      st.flags.push("guild_mark");
      break;
    case "remedies":
      if(!await ee("Poción con la etiqueta desteñida · 10 monedas. ¿Comprar?","Comprar","Ahora no"))return;
      if(st.coins<10)return say("Te faltan monedas.");
      if($(st.inventory,"pocion"))return say("Ya llevas nueve. No te cabe otra.");
      st.coins-=10;soundFx("coins");Z("Poción × 1");
      break;
    default:return say({
      clerk:"El vino es de ayer y la jarra es mía. La reconozco por la muesca.",
      seamstress:"Por cada capa que remiendo, me dejan dos empapadas. ¡Que escampe de una vez!",
      runner:"Dos sopas para la mesa del fondo. Y a ver si esta vez me devuelven las cucharas.",
      carter:"Con tanta lluvia, mejor la pasarela a pie. El carro lo llevo por el puente de piedra.",
      baker_inn:"Hoy se han acabado las hogazas. Queda una empanada si la quieres compartir.",
      guest_inn:"El de los dados lleva tres rondas ganadas. Me pidió que le diera suerte. Le dije que aprendiera a contar.",
      watch1:"La ronda termina en el adoquín claro. Los callejones son asunto del gremio.",
      watch2:"Privilegios concedidos por el rey. Si tienes quejas, llévalas a Arthanys.",
      porter_my:"¡Paso! Las cajas de abajo llevan libros y el agua ya me llega a los tobillos.",
      weaver_my:"Cada vez que cuelgo la ropa vuelve a llover.",
      guide:"Al oeste tienes el mercado. Al este, la taberna del letrero rojo. Si llevas bolsa, átala por dentro.",
      host:"En La Jarra Tuerta sirvo la cerveza en tazas. Las jarras desaparecían antes de que terminase de llenarlas.",
      scales:"No todos los Virakvor llevamos la librea del rey. Hoy estoy aquí por la sopa.",
      dice:"Este dado solo saca cuatros. Me lo vendieron como amuleto de buena suerte."
    }[o.name]);
  }
  game.refreshHud();await game.autosave();
}
