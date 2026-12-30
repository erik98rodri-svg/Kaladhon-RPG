// Coordenadas en casillas. El umbral exterior ocupa la última fila de la fachada.
const cityRooms = [
  ["taberna","Taberna",10,11,"notice","Leer la carta"],
  ["casa","Vivienda",6,6,"notice","Mirar el fuego"],
  ["posada", "Posada", 6, 11, "bed", "Descansar"],
  ["archivo", "Archivo", 30, 6, "ledger", "Leer el registro"],
  ["lonja", "Tienda", 26, 11, "counter", "Comerciar"],
];
function roomPoint(type, name, tx, ty, props = {}) {
  return { type, name, tx, ty, x: tx * 16, y: ty * 16, props };
}
for (const [key, title, x, yDoor, action, label] of cityRooms) {
  const id = "room_" + key;
  E[id] = title + " · Arthanys";
  l.map_arthanys.objects.push(
    roomPoint("portal", key, x, yDoor, {to:id, spawn:"inicio", label:"Entrar · " + title}),
    roomPoint("spawn", key, x, yDoor + 1),
  );
  const tiles = Array.from({length:17*13}, (_, index) => {
    const x = index % 17, y = Math.floor(index / 17);
    const furniture = (x <= 5 && y <= 5) || (x >= 11 && y <= 5);
    const table = y >= 7 && y <= 9 && (
      (key === "casa" && x >= 3 && x <= 4) ||
      (key === "taberna" && ((x >= 3 && x <= 4) || (x >= 12 && x <= 13))));
    const guest = key === "taberna" && y === 8 && (x === 5 || x === 11);
    return table || guest || x < 2 || x > 14 || y < 4 || y > 10 || furniture ? 5 : 4;
  });
  l[id] = {
    id, width:17, height:13, tiles, solid:new Set([5]), room:true,
    objects:[
      roomPoint("spawn","inicio",8,9),
      roomPoint("portal","calle",8,11,{to:"map_arthanys",spawn:key,label:"Salir a la plaza"}),
      roomPoint(action,key+"_service",4,5,{label,text:key+"_service"}),
      ...(key === "taberna" ? [
        roomPoint("notice","royal_lizard",11,8,{label:"Hablar con el guardia real",text:"royal_lizard"}),
        roomPoint("notice","tavern_guest",5,8,{label:"Hablar con el viajero",text:"tavern_guest"}),
      ] : []),
      roomPoint("notice",key+"_note",12,5,{label:"Examinar",text:key+"_note"}),
    ],
  };
}
