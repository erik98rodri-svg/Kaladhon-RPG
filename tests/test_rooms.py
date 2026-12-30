"""Interior traversal, services, validation and IndexedDB round trip."""
from test_systems import GameCase
import unittest
import os

class CityRooms(GameCase):
    def approach(self, name):
        self.js("""name=>{
            const g=__qa, obj=g.world.map.objects.find(o=>o.name===name);
            const dy=['calle','salida'].includes(name)?-1:1;
            if(g.world.blocked(obj.tx,obj.ty+dy)) throw Error('Blocked: '+name);
            g.state.x=obj.x; g.state.y=obj.y+dy*16;
        }""",name)
        self.page.wait_for_function('__qa.world.near?.name === "'+name+'"')
        self.page.keyboard.press("e")

    def test_roundtrip(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js('async()=>{__qa.state.quest="audiencia";await __qa.travel("map_arthanys","inicio")}')
        for room in ('taberna','casa','posada','archivo','lonja'):
            self.approach(room)
            self.page.wait_for_function(f'__qa.state.mapId==="room_{room}" && !__qa.locked')
            self.assertTrue(self.js("""()=>{const s=__qa.state;
                return __t.parse(JSON.stringify({game:'kaladhon',state:s})).mapId===s.mapId}"""))
            self.assertTrue(self.js("""()=>{try{__t.parse(JSON.stringify({
                game:'kaladhon',state:{...__qa.state,x:0,y:0}}));return false}
                catch(e){return e.message.includes('posición')}}"""))
            self.reload()
            self.button("Continuar")
            self.page.wait_for_function(f'__qa.state.mapId==="room_{room}" && !__qa.locked')
            if os.environ.get('ROOM_SHOTS'):
                self.js('__qa.state.y=96')
                self.page.wait_for_timeout(800)
                self.page.screenshot(path='/tmp/'+room+'.png')
            if room=='taberna':
                for guest in ('royal_lizard','tavern_guest'):
                    self.approach(guest)
                    self.page.wait_for_selector('.dialog')
                    while self.js('__qa.dialog.open'):
                        self.js('__qa.dialog.advance()')
                    self.page.wait_for_function('!__qa.locked')
            self.approach(room+'_note')
            self.page.wait_for_selector('.dialog')
            while self.js('__qa.dialog.open'):
                self.js('__qa.dialog.advance()')
            self.page.wait_for_function('!__qa.locked')
            if room=='posada':
                self.js('__qa.state.party[0].hp=1')
            self.approach(room+'_service')
            if room=='lonja':
                self.button('Salir')
            if room in ('archivo','casa','taberna'):
                self.page.wait_for_selector('.dialog')
                while self.js('__qa.dialog.open'):
                    self.js('__qa.dialog.advance()')
                if room=='archivo':
                    self.page.wait_for_function('__qa.state.codex.includes("puerto_gaviota")')
            if room=='posada':
                self.page.wait_for_function('__qa.state.party[0].hp>1')
            self.page.wait_for_function('!__qa.locked')
            self.approach('calle')
            self.page.wait_for_function('__qa.state.mapId==="map_arthanys" && !__qa.locked')
            self.page.wait_for_function('__qa.world.near?.name === "'+room+'"')

if __name__ == '__main__':
    unittest.main()
