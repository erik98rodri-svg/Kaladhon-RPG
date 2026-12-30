from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as p:
 # CHROMIUM_PATH o el Chromium del sistema; si no, el que instala Playwright.
 path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None)
 b=p.chromium.launch(executable_path=path,args=['--no-sandbox'])
 t=b.new_page()
 t.add_init_script("window.played=0;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.played++;return start.apply(this,args)}")
 errors=[];t.on('pageerror',lambda e: errors.append(str(e)))
 t.route('https://**',lambda r:r.abort())
 t.route('http://localhost/',lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=open(sys.argv[1]).read()))
 t.goto('http://localhost/#qa')
 def show():
  t.wait_for_timeout(700)
  print(t.locator('body').inner_text()[:700])
 show()
 t.set_default_timeout(16000)
 t.set_default_navigation_timeout(60000)
 t.get_by_text('Nueva partida',exact=True).click()
 show()
 def snap(name):
  t.wait_for_timeout(150)
  t.screenshot(path='/tmp/'+name+'.png',full_page=True)
 for i in range(24):
  if not t.evaluate('__qa.locked'):break
  t.evaluate('document.querySelector(".dialog button")?.click()')
  t.wait_for_timeout(90)
 t.wait_for_function('!__qa.locked')
 def use(obj):
  t.wait_for_function('!__qa.locked')
  t.evaluate('obj=>{let g=__qa;g.interact(g.world.map.objects.find(o=>o.name===obj))}',obj)
 def click(label):
  t.get_by_text(label,exact=True).first.click()
 def talk():
  for i in range(12):
   if not t.evaluate('__qa.dialog.open'):break
   t.evaluate('__qa.dialog.advance()')
 def trader():
  use('npc_trader')
  t.get_by_text("Higos para el viaje",exact=False).first.click()
 # Seed the legacy market fixture explicitly, then recruit through normal interactions.
 t.evaluate('async()=>{const g=__qa;Object.assign(g.state,{quest:"audiencia",coins:30,inventory:{pocion:2,infusion:1}});await g.travel("map_arthanys","inicio")}')
 for ally in ("ally_special","ally_support"):
  use(ally);talk();t.wait_for_function("!__qa.locked")
 t.evaluate('__qa.state.x=218')
 snap('nuevaplaza')
 def trade(label):
  t.get_by_role("button",name=label,exact=True).click()
  t.wait_for_timeout(300)
 use('npc_trader')
 snap('mercado')
 trade('Comprar Poción')
 assert t.evaluate('__qa.state.coins===15 && __qa.state.inventory.pocion===3')
 trade('Vender');trade('Vender Poción');trade('Cancelar')
 assert t.evaluate('__qa.state.coins===15 && __qa.state.inventory.pocion===3')
 trade('Vender Poción');trade('Confirmar venta')
 assert t.evaluate('__qa.state.coins===22 && __qa.state.inventory.pocion===2')
 trade('Salir')
 t.reload();click('Continuar');t.wait_for_function('!__qa.locked')
 assert t.evaluate('__qa.state.coins===22 && __qa.state.inventory.pocion===2')
 print("Mercado verificado")
 trader();click("Ahora no")
 assert not t.evaluate('__qa.state.flags.includes("fruit_taken")')
 trader();click("Aceptar encargo")
 use("plaza_fig")
 trader();click("Cobrar 15 monedas")
 t.wait_for_function('!__qa.locked')
 trader()
 t.wait_for_function('!__qa.locked')
 assert t.evaluate('__qa.state.coins')==37
 t.evaluate('__qa.state.defeated.push("enc_1","enc_2")')
 use("npc_guard");talk();click("Aceptar encargo");click("Cobrar 30 monedas")
 t.wait_for_function('!__qa.locked')
 print(t.evaluate('[__qa.state.flags,__qa.state.coins,played]'))
 t.reload();click('Continuar');t.wait_for_function('!__qa.locked')
 assert t.evaluate('__qa.state.coins')==67
 t.locator('#menuBtn').click();click('Misión');snap('misiones')
 played_before=t.evaluate('played')
 click('Ajustes');click('Silenciar');click('Probar sonido')
 assert t.evaluate('played')==played_before
 click('Activar');click('Probar sonido')
 t.wait_for_function("played>"+str(played_before))
 click('Cerrar')
 use("chest_city")
 t.wait_for_function('!__qa.locked')
 t.evaluate('()=>{Math.random=()=>.61;__qa.encounter({props:{group:"grp_1"}})}')
 def action(name):
  t.locator('.actions button').filter(has_text=name).first.click()
 action('Atacar');action('Morador')
 action('Atacar');action('Morador')
 action('Defender')
 t.get_by_text('Turno de Guerrero humano',exact=True).wait_for()
 print(t.evaluate("""()=>[...__qa.phaser.scene.getScene('battle').units.values()].map(({sprite,homeX,homeY,bar,f})=>[f.name,sprite.x,sprite.y,homeX,homeY,bar.visible,bar.commandBuffer.slice(-6)])"""))
 snap('barras')
 assert t.evaluate("""()=>[...__qa.phaser.scene.getScene('battle').units.values()].every(({sprite,homeX,homeY,bar})=>sprite.x===homeX&&sprite.y===homeY&&bar.visible)""")
 t.reload();click("Continuar");t.wait_for_function("!__qa.locked")
 t.evaluate('()=>{const g=__qa;g.state.quest="atalaya";g.spawn("map_dongar","inicio");g.state.x=192;g.state.y=156;g.world.load_("map_dongar");g.refreshHud()}')
 t.wait_for_timeout(500);snap('cueva')
 t.evaluate('()=>{__qa.state.x=544;__qa.state.y=118;__qa.world.grace=20}')
 t.wait_for_timeout(500);snap('atalaya')
 assert not errors,errors
