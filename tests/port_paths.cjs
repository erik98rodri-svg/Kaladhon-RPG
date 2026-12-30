// Run from the repository root with node tests/port_paths.cjs
// Test step-by-step traversal with the same footprint and movement used in play.
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({ l:{map_arthanys:{objects:[]}}, E:{} });
for (const name of ["interiors","harbor","family","wharf","player"]) {
  const script=fs.readFileSync("src/"+name+".js","utf8");
  vm.runInContext(script,context,{filename:name+".js"});
}
for (const key of ["room_familia","room_almacen","map_gaviota"]) {
  const map=context.l[key], start=map.objects.find(p=>p.name==="inicio");
  const blocked=(x,y)=>x<0||y<0||x>=map.width||y>=map.height||
    map.solid.has(map.tiles[y*map.width+x])||
    map.objects.some(o=>["family","dispatch"].includes(o.type)&&o.tx===x&&o.ty===y);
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
    if(point.type==="portal"){
      const dest=context.l[point.props.to];
      assert(dest.objects.some(o=>o.type==="spawn" && o.name===point.props.spawn));
    }
  }
  const total=map.tiles.filter((_,i)=>!blocked(i%map.width,Math.floor(i/map.width))).length;
  assert.equal(visited.size,total,key);
  console.log(key,visited.size,"casillas conectadas");
}
