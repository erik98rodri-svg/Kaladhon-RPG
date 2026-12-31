from test_systems import GameCase
import unittest,os

class Harbor(GameCase):
    def test_salt(self):
        self.page.set_default_timeout(60000)
        self.button("Nueva partida")
        self.page.wait_for_selector('.dialog')
        self.js('__qa.dialog.advance()')
        self.snap('prologo42')
        self.button('Omitir')
        self.page.wait_for_function('!__qa.locked')
        self.approach(7,8,'salir_casa')
        self.page.wait_for_function('__qa.state.mapId==="map_gaviota" && !__qa.locked')
        self.approach(12,22,'almacen')
        self.page.wait_for_function('__qa.state.mapId==="room_almacen" && !__qa.locked')
        self.js('Object.assign(__qa.state,{x:112,y:96})')
        self.snap('almacen42')
        self.approach(4,5,'almacenera')
        self.page.wait_for_function('__qa.dialog.open')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.button("Aceptar")
        self.page.wait_for_function('!__qa.locked')
        self.approach(11,5,'balanza')
        self.talk()
        self.reload()
        self.button("Continuar")
        self.page.wait_for_function('__qa.state.flags.includes("salt_weighed") && !__qa.locked')
        self.approach(7,8,'salir_almacen')
        self.page.wait_for_function('__qa.state.mapId==="map_gaviota" && !__qa.locked')
        self.js('Object.assign(__qa.state,{x:624,y:512})')
        self.snap('mercado42')
        self.approach(39,31,'lonjera')
        self.talk()
        self.assertEqual(self.js('__qa.state.coins'),15)
        self.approach(39,31,'lonjera')
        self.button('Comprar Poción')
        self.page.wait_for_function('__qa.state.inventory.pocion===1')
        self.button('Salir')
        self.page.wait_for_function('!__qa.locked')
        self.assertEqual(self.js('[__qa.state.coins,__qa.state.party.length,__qa.state.quest]'),[0,1,'correo'])

    def test_family(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.snap('familia41')
        self.approach(4,5,'mara')
        self.talk()
        for answer in ['Más tarde','Ayudar']:
            self.approach(9,5,'taren')
            self.page.wait_for_function('__qa.dialog.open')
            while self.js('__qa.dialog.open'):
                self.js('__qa.dialog.advance()')
            self.button(answer)
            self.page.wait_for_function('!__qa.locked')
            self.assertEqual(self.js('__qa.state.flags.includes("boat_help")'),answer=='Ayudar')
        self.approach(7,8,'salir_casa')
        self.page.wait_for_function('__qa.state.mapId==="map_gaviota" && !__qa.locked')
        self.snap('calle41')
        self.approach(53,23,'canvas')
        self.talk()
        self.reload()
        self.button("Continuar")
        self.page.wait_for_function('__qa.state.flags.includes("boat_line") && !__qa.locked')
        self.approach(6,24,'boat')
        self.page.wait_for_function('__qa.dialog.open')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.page.wait_for_timeout(650)
        self.snap('rampa41')
        self.talk()
        self.assertTrue(self.js('__qa.state.flags.includes("boat_done")'))
        self.approach(30,39,'puerta_familiar')
        self.page.wait_for_function('__qa.state.mapId==="room_familia" && !__qa.locked')
        self.approach(9,5,'taren')
        self.talk()
        self.assertEqual(self.js('[__qa.state.party.length,__qa.state.inventory,__qa.state.coins,__qa.state.quest]'),[1,{},0,"correo"])

    def snap(self,name):
        if os.getenv("ROOM_SHOTS"):
            self.page.wait_for_timeout(650)
            self.page.screenshot(path='/tmp/'+name+'.png')

    def approach(self,x,y,name):
        self.js("""([x,y])=>{if(__qa.world.blocked(x,y))throw Error('blocked');
            Object.assign(__qa.state,{x:x*16,y:y*16})}""",[x,y])
        self.page.wait_for_function('n=>__qa.world.near?.name===n',arg=name)
        self.page.keyboard.press("e")

    def talk(self):
        self.page.wait_for_function('__qa.dialog.open')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.page.wait_for_function('!__qa.locked')

    def test_port(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.snap('hogar41')
        self.assertEqual(self.js('__qa.state.mapId'),'room_familia')
        self.approach(7,8,'salir_casa')
        self.page.wait_for_function('__qa.state.mapId==="map_gaviota" && !__qa.locked')
        self.snap('inicio40')
        party='[__qa.state.party.map(m=>[m.id,m.level,m.equipment]),__qa.state.inventory,__qa.state.coins]'
        self.assertEqual(self.js(party),[[['roghan',1,{}]],{},0])
        self.assertEqual(self.js('__qa.state.mapId'),'map_gaviota')
        # All walkable cells must belong to a single connected component.
        self.assertEqual(self.js("""()=>{
          const w=__qa.world, queue=[[31,41]],seen=new Set();
          while(queue.length){
            const [x,y]=queue.pop(), k=y*72+x;
            if(w.blocked(x,y)||seen.has(k))continue;
            seen.add(k);queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
          }
          return w.map.tiles.flatMap((t,i)=>t===4&&!seen.has(i)&&!w.blocked(i%72,Math.floor(i/72))?[i]:[]);
        }"""),[])
        self.approach(60,46,'camino')
        self.talk()
        self.assertEqual(self.js('__qa.state.quest'),'correo')
        self.approach(37,15,'sail_37')
        self.snap('muelle40')
        self.talk()
        self.js('Object.assign(__qa.state,{x:496,y:528})')
        self.snap('lonja40')
        self.approach(31,31,'correo')
        self.talk()
        self.reload()
        self.button("Continuar")
        self.page.wait_for_function('__qa.state.quest==="viaje" && !__qa.locked')
        self.assertEqual(self.js(party),[[['roghan',1,{}]],{},0])
        self.approach(60,46,'camino')
        def arrive(key):
            self.page.wait_for_function('m=>__qa.state.mapId===m && !__qa.locked',arg=key)
        arrive('map_real')
        self.assertTrue(self.js('[26,27,28,29,30,31].every(y=>__qa.world.blocked(48,y))'))
        self.js('Object.assign(__qa.state,{x:336,y:448})')
        self.snap('cruce50')
        self.js('Object.assign(__qa.state,{x:720,y:464})')
        self.snap('carro50')
        self.js("""()=>{
            const root=document.getElementById('app'),play=root.animate.bind(root);
            __qa.state.settings.reduceMotion=false;
            window.fades=[];
            root.animate=(frames,options)=>{
                fades.push(frames.map(f=>f.opacity));
                return play(frames,options);
            };
        }""")
        self.approach(45,29,'carretero')
        self.page.wait_for_function("""()=>{
            if(__qa.dialog.open)__qa.dialog.advance();
            return Array.from(document.querySelectorAll('.actions button')).some(b=>b.textContent.includes('Atacar'))
        }""",polling=250)
        self.snap('asalto50')
        self.page.wait_for_function("""()=>{
            if(__qa.dialog.open)__qa.dialog.advance();
            else Array.from(document.querySelectorAll('.actions button')).find(b=>/Atacar|Bandido/.test(b.textContent))?.click();
            return !__qa.locked && __qa.state.defeated.includes('asalto_real')
        }""",polling=250)
        self.assertEqual(self.js('fades'),[[1,0],[0,1],[1,0],[0,1]])
        self.assertEqual(self.js('getComputedStyle(document.getElementById("app")).opacity'),'1')
        self.assertFalse(self.js('__qa.world.blocked(48,29)'))
        self.assertEqual(self.js('__qa.state.bestiary.bandido.defeated'),2)
        self.js('Object.assign(__qa.state,{x:1056,y:448})')
        self.snap('puerta51')
        self.approach(66,28,'capital')
        self.talk()
        arrive('map_arthanys')
        self.assertEqual(self.js('__qa.state.quest'),'audiencia')
        self.approach(3,14,'volver_puerto')
        arrive('map_real')
        self.js('Object.assign(__qa.state,{x:368,y:192})')
        self.snap('granja50')
        self.approach(20,11,'huerta')
        self.page.wait_for_function('__qa.dialog.open')
        while self.js("__qa.dialog.open"):
            self.js('__qa.dialog.advance()')
        self.button('Aceptar')
        arrive('map_real')
        self.approach(30,11,'pozo')
        self.talk()
        self.reload()
        self.button('Continuar')
        arrive('map_real')
        for _ in range(2):
            self.approach(20,11,'huerta')
            self.talk()
            self.assertEqual(self.js('__qa.state.coins'),22)
        self.approach(1,29,'puerto')
        arrive('map_gaviota')

if __name__=='__main__':
    unittest.main()
