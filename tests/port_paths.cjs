// Run from the repository root with node tests/port_paths.cjs
// Test step-by-step traversal with the same footprint and movement used in play.
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({ d:{zarpazo:{}}, l:{map_arthanys:{objects:[{type:"spawn",name:"desde_dongar"},{name:"npc_tharkanar",tx:17,ty:8}]}}, E:{map_arthanys:"Arthanys"}, p:{}, m:{} });
for (const name of ["interiors","harbor","family","wharf","road","myred","quarter_layout","quarter","player"]) {
  const script=fs.readFileSync("src/"+name+".js","utf8");
  vm.runInContext(script,context,{filename:name+".js"});
}
for (const key of ["room_familia","room_almacen","map_gaviota","map_real","map_myred","map_quarter","map_inn","room_vestibulo","room_cocina","room_trono","room_galeria","room_consejo","room_enfermeria","room_jardin"]) {
  const map=context.l[key], start=map.objects.find(p=>p.name==="inicio");
  const blocked=(x,y)=>x<0||y<0||x>=map.width||y>=map.height||
    map.solid.has(map.tiles[y*map.width+x])||
    map.objects.some(o=>(["palace","road","trail","local"].includes(o.type) && o.row!==undefined || ["family","dispatch"].includes(o.type)||o.name==="lonjera")&&o.tx===x&&o.ty===y);
  const queue=[[start.tx,start.ty]], visited=new Set();
  for(let i=0;i<queue.length;i++) {
    const [x,y]=queue[i], index=y*map.width+x;
    if(visited.has(index))continue;
    visited.add(index);
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const p=context.B(x*16,y*16,dx*16,dy*16,blocked);
      if(p.x===(x+dx)*16&&p.y===(y+dy)*16)queue.push([x+dx,y+dy]);
    }
  }
  for(const point of map.objects){
    assert(queue.some(([x,y])=>Math.hypot(x*16-point.x,y*16+3-point.y)<23),
      key+" inaccesible: "+point.name);
    if(["portal","exit"].includes(point.type)){
      const dest=context.l[point.props.to];
      assert(dest.objects.some(o=>o.type==="spawn" && o.name===point.props.spawn));
    }
  }
  const total=map.tiles.filter((_,i)=>!blocked(i%map.width,Math.floor(i/map.width))).length;
  assert.equal(visited.size,total,key);
  console.log(key,visited.size,"casillas conectadas");
}

// A cart must close every crossing, including the shoulders. The farm remains accessible.
const original=context.l.map_real;
function roadScene(quest,defeated){
  const scene={map:original};
  context.prepareRoad(scene,{quest,defeated});
  return scene.map;
}
const closed=roadScene("viaje",[]);
assert.equal(roadScene("audiencia",[]),original);
assert.equal(roadScene("viaje",["asalto_real"]),original);
const blocksRoad=(x,y)=>closed.tiles[y*closed.width+x]!==4||
  closed.objects.some(o=>o.row!==undefined && o.tx===x && o.ty===y);
const reached=new Set(), pending=[[2,29]];
while(pending.length){
  const [x,y]=pending.pop(), key=x+","+y;
  if(reached.has(key)||x<0||x>=closed.width||blocksRoad(x,y))continue;
  reached.add(key);
  assert(x<48,"Se puede rodear el bloqueo del puente");
  pending.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
}
for(const cell of ["45,29","20,11","30,11"])assert(reached.has(cell),cell);
console.log("Puente cerrado, carretero y huerta accesibles");

// Both banks of the lagoon and both river crossings must work independently.
const trail=context.l.map_myred;
for(const [x,first,last] of [[8,58,68],[28,58,68],[18,23,28],[25,20,31],[26,20,31],[24,2,6]]){
  const blocks=(a,b)=>trail.solid.has(trail.tiles[b*trail.width+a]);
  for(let row=first;row<last;row++){
    const step=context.B(x*16,row*16,0,16,blocks);
    assert.equal(step.y,(row+1)*16,"Tramo cortado en "+x+","+row);
  }
}
