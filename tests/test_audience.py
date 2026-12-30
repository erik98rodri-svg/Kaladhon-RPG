"""Campaign access, persistence and compatibility with earlier city saves."""
import unittest,os
from test_systems import GameCase
import test_rooms

class Audience(GameCase):
    approach = test_rooms.CityRooms.approach

    def talk(self,name):
        self.approach(name)
        self.page.wait_for_function('__qa.dialog.open')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.page.wait_for_function('!__qa.locked')

    def door(self,name,destination):
        self.approach(name)
        self.page.wait_for_function('id=>__qa.state.mapId===id && !__qa.locked',arg=destination)

        if os.getenv("ROOM_SHOTS") and destination.startswith("room_"):
            self.page.wait_for_timeout(500)
            self.page.screenshot(path='/tmp/'+destination+'60.png')

    def test_clearance(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{
            const s=__qa.state;
            s.quest='audiencia';
            s.defeated.push('asalto_real');
            await __qa.travel('map_arthanys','desde_puerto');
        }""")
        self.talk('palace_watch')
        self.assertEqual(self.js('__qa.state.quest'),'audiencia')
        self.door('archivo','room_archivo')
        self.talk('archivo_service')
        self.assertFalse(self.js('__qa.state.flags.includes("royal_roll")'))
        self.door('calle','map_arthanys')
        self.door('taberna','room_taberna')
        self.talk('royal_lizard')
        self.reload()
        self.button('Continuar')
        self.page.wait_for_function('__qa.state.flags.includes("bridge_report") && !__qa.locked')
        self.door('calle','map_arthanys')
        self.talk('palace_watch')
        self.assertEqual(self.js('__qa.state.quest'),'audiencia')
        self.door('archivo','room_archivo')
        self.talk('archivo_service')
        self.assertTrue(self.js('__qa.state.flags.includes("royal_roll")'))
        self.door('calle','map_arthanys')
        self.door('palace_watch','room_vestibulo')
        self.door('cocina','room_cocina')
        self.js('__qa.state.party[0].hp=1')
        self.talk('stew')
        self.assertGreater(self.js('__qa.state.party[0].hp'),1)
        self.door('salida','room_vestibulo')
        self.door('galeria','room_galeria')
        self.door('consejo','room_consejo')
        self.talk('war_map')
        self.door('salida','room_galeria')
        self.door('salida','room_vestibulo')
        self.door('trono','room_trono')
        self.reload()
        self.button('Continuar')
        self.page.wait_for_function('__qa.state.mapId==="room_trono" && !__qa.locked')
        self.talk('npc_tharkanar')
        self.assertEqual(self.js('__qa.state.quest'),'partir')
        self.door('salida','room_vestibulo')
        self.door('salida','map_arthanys')
        self.assertFalse(self.js('__qa.world.sprites.has("gate")'))

if __name__=='__main__':
    unittest.main()
