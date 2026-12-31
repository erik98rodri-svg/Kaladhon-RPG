// Only the campaign that went through the bridge needs the two clearances.
function audienceStep(state){
  if(state.quest!=="audiencia" || !state.defeated.includes("asalto_real"))return 0;
  if(!state.flags.includes("bridge_report"))return 1;
  return state.flags.includes("royal_roll")?0:2;
}
const audienceGoals=[
  "",
  "Informa del asalto al guardia de la taberna, al oeste.",
  "Busca tu nombre en el registro del archivo, al noreste."
];
async function audienceAction(game,obj){
  const state=game.state, step=audienceStep(state);
  const say=(who,text)=>game.dialog.show([{who,text}]);
  if(obj.name==="palace_watch" || obj.name==="npc_tharkanar"){
    await say("Guardia de palacio",step===1
      ?"El capitán todavía espera el parte del puente. Está en la taberna, al oeste de la plaza."
      :"Tu nombre no figura en la lista de hoy. Lleva la convocatoria al archivo, al noreste de la plaza.");
    return;
  }
  if(obj.name==="royal_lizard"){
    if(step===2)return say("Capitán","Busca el libro de permisos en el archivo. Está al otro lado de la plaza, al noreste.");
    await game.dialog.show([
      {who:"Capitán",text:"Me dicen que un carro ha cortado el paso. ¿Cuántos hombres necesito para despejar el puente?"},
      {who:"Roghan",text:"Ninguno. El carro ya está a un lado. Dos tipos intentaron llevarse la carga mientras sacaba al carretero."},
      {who:"Capitán",text:"Mandaré una patrulla por si vuelven. ¿Y tú? Creía que seguías de permiso."},
      {who:"Roghan",text:"Eso creía yo hasta esta mañana."},
      {who:"Capitán",text:"Pues en mi lista sigues en Puerto Gaviota. Lleva mi sello al archivo del noreste. Allí pueden corregir el registro."}
    ]);
    state.flags.push("bridge_report");
  }else{
    if(step===1)return say("Archivera","Roghan… Aquí estás. Sigues de permiso en Puerto Gaviota. Necesito el sello del capitán para cambiarlo. Lo encontrarás en la taberna.");
    await game.dialog.show([
      {who:"Archivera",text:"El sello del capitán y la convocatoria… Sí, aquí estás. ¿Qué fecha pongo como fin del permiso?"},
      {who:"Roghan",text:"Ayer cené con mi familia. Pon hoy."},
      {who:"Archivera",text:"Hoy, entonces. Ya figuras en la lista de audiencias. Te esperan junto al castillo, al norte de la plaza."}
    ]);
    state.flags.push("royal_roll");
    game.unlock("puerto_gaviota");
  }
  game.refreshHud();
  await game.autosave();
}
