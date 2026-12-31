// Row order matches tools/people.py. Walking routes use clear horizontal lanes.
const residentRows = {npc_tharkanar:0,npc_guard:1,npc_trader:2,ally_support:3,
  ally_special:4,royal_lizard:5,tavern_guest:6};
const plazaRoutes = [
  ["baker","Panadera",7,5,14,15,21],
  ["courier","Mensajero",8,20,29,14,29],
  ["weaver","Tejedora",9,11,15,8,17],
  ["porter","Porteador",10,21,28,8,20],
  ["apprentice","Aprendiz",11,21,26,16,24],
];
function populateCity(scene,routes=plazaRoutes) {
  const people=routes.map(([name,title,row,left,right,lane,speed],i)=>{
    const person=roomPoint("notice",name,left,lane,{text:name,label:"Hablar · "+title});
    person.x+=Math.round((right-left)*16*[.62,.28,.7,.45,.48,.35][i%6]);
    return Object.assign(person,{row,left:left*16,right:right*16,speed,
      dir:i%2?-1:1,rest:0,walked:0});
  });
  scene.map.objects.push(...people);
}
function addResident(scene,obj,row) {
  const sprite=scene.add.sprite(obj.x+8,obj.y+16,"people",16*row)
    .setOrigin(.5,1).setScale(scene.map.id==="map_real" ? .68 : scene.map.id==="map_gaviota" ? .57 : .45).setDepth(obj.y+16);
  if(obj.name==="lonjera")sprite.setY(obj.y+5);
  scene.sprites.set(obj.name,sprite);
  scene.residents.push({obj,row,sprite});
}
function updateResidents(scene,dt,now,state) {
  for(const {obj,row,sprite} of scene.residents){
    if(!sprite.active) continue;
    const reduced=state.settings.reduceMotion;
    let walking=false;
    if(obj.speed && !reduced && Math.hypot(obj.x-state.x,obj.y-state.y)>24){
      if(obj.rest>0) obj.rest-=dt;
      else {
        const before=obj.x;
        obj.x=Math.min(obj.right,Math.max(obj.left,obj.x+dt*obj.speed*obj.dir));
        obj.walked+=Math.abs(obj.x-before);
        sprite.setX(Math.round(obj.x)+8).setFlipX(obj.dir<0);
        walking=true;
        if(obj.x===obj.left || obj.x===obj.right){
          obj.dir*=-1;
          obj.rest=1+row%3*.45;
        }
      }
    }
    const idle=reduced?0:[0,1,2,0,0,1,2,3][Math.floor(now/420+row)%8];
    sprite.setFrame(row*16+(walking?4+Math.floor(obj.walked/2)%12:idle));
    if(!walking) sprite.setFlipX(obj.name==="royal_lizard");
  }
}
