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

// Keep the logical party id independent of the selected texture.
let roghanLook="roghan_linen";
function selectRoghan(settings){
  roghanLook=settings.roghanLook==="classic"?"roghan":"roghan_linen";
}

// Ten houses in the baked 2x city illustration. Reuse its ridge pixels
// above actors, opening just nine world pixels of the top collision row.
function cityRoofEdges(scene){
  for(const [x,y,w] of [[4,4,5],[28,4,5],[4,9,4],[9,9,3],[24,9,4],
                        [29,9,4],[4,17,5],[10,18,4],[22,18,5],[28,17,4]]){
    for(let i=0;i<w;i++)scene.roofCells.add(y*scene.map.width+x+i);
    const layer=(left,top,width,height,name)=>scene.add.image(0,0,"cityHD")
      .setOrigin(0).setScale(.5).setCrop(left,top,width,height)
      .setDepth(y*16+11).setName(name);
    layer((x+w)*32-39,y*32-7,19,7,"chimney");
    for(let row=0;row<3;row++){
      const inset=12-row*2;
      layer(x*32+inset,y*32+row*7,w*32-2*inset,7,row?"tiles":"roofEdge");
    }
  }
}

// Preserved for a future woodland map.
// Each row is sorted by its roots, just like actors are sorted by their feet.
// The original painted bushes remain behind the moving blades.
function cityGrass(scene,xs=[207,368],ys=[168,193]){
  scene.grassRows=[];
  for(const x of xs)for(const y of ys){
    scene.add.ellipse(x,y+5,35,12,0x243b27,.3).setDepth(0);
    for(let row=0;row<4;row++){
      const root=y-3+row*4;
      const leaves=scene.add.graphics().setPosition(x,root).setDepth(root+.5);
      const width=[14,17,17,14][row];
      for(let dx=-width;dx<=width;dx+=2){
        const seed=(x*17+y*23+dx*71+row*41);
        const h=6+seed%5+(row===1?2:0)-Math.floor(4*(dx/width)**2);
        const bend=seed%7-3;
        const tip=dx+bend;
        leaves.fillStyle([0x355635,0x416536,0x48753b][seed%3])
          .fillTriangle(dx-2,0,dx+2,0,tip,-h);
        leaves.fillStyle([0x88a34a,0x739544,0xa3b857,0x5e893f][seed%4])
          .fillTriangle(dx,-2,dx+1,-1,tip,-h);
        if(seed%11===0)leaves.fillStyle(0xd55539).fillRect(tip-1,-h,2,2)
          .fillStyle(0xffbf67).fillRect(tip,-h,1,1);
      }
      scene.grassRows.push(leaves);
    }
  }
}
function rustleGrass(scene,state,time){
  for(const leaves of scene.grassRows){
    const dx=state.x+8-leaves.x,dy=state.y+16-leaves.y;
    const brush=Math.abs(dx)<20 && Math.abs(dy)<8 && scene.walk;
    leaves.rotation=state.settings.reduceMotion?0:
      Math.sin(time*.002+leaves.y)*.035+(brush?(dx>0 ? .16 : -.16):0);
  }
}
