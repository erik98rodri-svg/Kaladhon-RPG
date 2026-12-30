// Precios en monedas por unidad. Solo se ofrece el contenido de la mochila.
const resale = { pocion:7, tonico:10, infusion:6, peto:30, maza:24, amuleto:20, brazal:18 };
function sellOne(state, id) {
  if (!Object.hasOwn(resale,id) || !re(state.inventory,id)) return false;
  state.coins += resale[id];
  return true;
}
function openMarket(game,port=false) {
 const shopName=port?"Provisiones de la lonja":"Mercado de Arthanys";
 return new Promise(resolve=>{
  const st=game.state, overlay=K("div",{class:"modal",role:"dialog","aria-label":shopName});
  let selling=false, busy=false;
  const list=K("div",{class:"scroll offers"});
  const wallet=K("strong",{}),notice=K("div",{role:"status",class:"marketNote"});
  const buy=q("Comprar",()=>switchMode(false)),sell=q("Vender",()=>switchMode(true));
  const leave=q("Salir",()=>{if(!busy){overlay.remove();resolve()}});
  const job=q(jobLabel(st,"fruit"),async()=>{
    if(busy)return;
    overlay.remove();await offerJob(game,"fruit");resolve();
  });
  const portrait=K("img",{src:u.find(a=>a[0]==="temp_npc_trader")[1],alt:""});
  const heading=panelBox("row",portrait,panelBox("",partTitle(shopName),wallet),leave);
  overlay.append(panelBox("card market",heading,panelBox("row",buy,sell),list,notice,port?null:job));
  J("overlay").append(overlay);
  function switchMode(mode){
    if(busy)return;
    selling=mode;list.scrollTop=0;render();
  }
  async function trade(id) {
    if(busy)return;
    busy=true;
    const cost=selling?resale[id]:h[id].price;
    try{
      if(selling && !(await ee("¿Vender "+h[id].name+" por "+cost+" monedas?","Confirmar venta","Cancelar")))return;
      const ok=selling?sellOne(st,id):ae(st,id);
      if(!ok){render("La operación no está disponible.");return}
      soundFx("coins");
      render(h[id].name+" · "+(selling?"+":"−")+cost+" monedas");
      await game.autosave();
    } finally {busy=false}
  }
  function render(msg){
    wallet.textContent=st.coins+" monedas";
    buy.setAttribute("aria-pressed",!selling);sell.setAttribute("aria-pressed",selling);
    const ids=selling?Object.keys(resale).filter(id=>st.inventory[id]>0):port?["pocion","infusion","tonico"]:g;
    const offset=list.scrollTop;
    list.replaceChildren(...ids.map(id=>{
      const item=h[id],qty=st.inventory[id]||0,price=selling?resale[id]:item.price;
      const reason=selling?"":qty>=9?"Máximo de 9":price>st.coins?"Faltan "+(price-st.coins):"";
      const button=q(reason||price+" monedas",()=>trade(id),{disabled:!!reason,"aria-label":(selling?"Vender ":"Comprar ")+item.name});
      return panelBox("offer",itemArt(id),panelBox("",K("strong",{},item.name+" ×"+qty),K("small",{},item.desc)),button);
    }));
    list.scrollTop=offset;
    notice.textContent=msg||(selling?(ids.length?"Solo se venden piezas de la mochila.":"No tienes objetos para vender."):"Precios por unidad. Las compras se guardan automáticamente.");
  }
  render();leave.focus({preventScroll:true})
 })
}
