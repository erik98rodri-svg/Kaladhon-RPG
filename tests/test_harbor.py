from test_systems import GameCase
import unittest,os

class Harbor(GameCase):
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
        self.page.wait_for_function('__qa.state.mapId==="map_arthanys" && !__qa.locked')
        self.assertEqual(self.js('__qa.state.quest'),'audiencia')
        self.assertEqual(self.js(party),[[['roghan',1,{}]],{},0])
        self.approach(3,14,'volver_puerto')
        self.page.wait_for_function('__qa.state.mapId==="map_gaviota" && !__qa.locked')

if __name__=='__main__':
    unittest.main()
