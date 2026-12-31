"""Campaign access, castle wings, persistence and earlier city saves."""
import unittest,os
from test_systems import GameCase
import test_rooms

class Audience(GameCase):
    def test_passages(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{__qa.state.quest="audiencia";
          await __qa.travel("room_vestibulo","inicio");
          __qa.world.cameras.main.setZoom(2.15)}""")
        if os.getenv("ROOM_SHOTS"):
            self.page.wait_for_timeout(650)
            self.page.screenshot(path='/tmp/vestibulo66.png')
        for row in (8,9):
            for key,room,x in [('a','room_enfermeria',64),('d','room_jardin',192)]:
                self.js('row=>Object.assign(__qa.state,{x:128,y:row*16})',row)
                self.page.keyboard.down(key)
                try:
                    self.page.wait_for_function('m=>__qa.state.mapId===m',arg=room,timeout=14000)
                finally:
                    self.page.keyboard.up(key)
                self.page.wait_for_function('!__qa.locked')
                self.door("salida","room_vestibulo")
                self.assertEqual(self.js('__qa.state.x'),x)

    def test_wings(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{__qa.state.quest="audiencia";
          await __qa.travel("room_vestibulo","inicio")}""")
        self.door("enfermeria","room_enfermeria")
        for choice in ["Más tarde","Aceptar"]:
            self.approach("healer")
            self.page.wait_for_function("__qa.dialog.open")
            while self.js("__qa.dialog.open"):
                self.js("__qa.dialog.advance()")
            self.button(choice)
            self.page.wait_for_function("!__qa.locked")
            self.assertEqual(self.js('__qa.state.flags.includes("petal_taken")'),choice=="Aceptar")
        self.door("salida","room_vestibulo")
        self.door("jardin","room_jardin")
        for flower in ["bloom0","bloom2","bloom1"]:
            self.talk(flower)
            self.assertEqual(self.js('__qa.state.flags.includes("petal_found")'),flower=="bloom1")
        self.reload()
        self.button("Continuar")
        self.page.wait_for_function('__qa.state.mapId==="room_jardin" && !__qa.locked')
        self.door("salida","room_vestibulo")
        self.door("enfermeria","room_enfermeria")
        for _ in range(2):
            self.talk("healer")
            self.assertEqual(self.js("[__qa.state.coins,__qa.state.quest]"),[18,"audiencia"])
        self.door("salida","room_vestibulo")
        self.door("trono","room_trono")
        self.assertTrue(self.js("""()=>{const s=__qa.world.sprites;
           return s.get("npc_tharkanar").scaleX===s.get("guard_left").scaleX}"""))
        self.talk("npc_tharkanar")
        self.assertEqual(self.js("__qa.state.quest"),"partir")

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
