import os
import unittest
from test_systems import GameCase
import test_audience

class Myred(GameCase):
    def test_quarter(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{__qa.state.quest="umbral_myred";
          await __qa.travel("map_myred","desde_myred")}""")
        self.approach("myred_gate")
        self.page.wait_for_function('__qa.state.mapId==="map_quarter" && !__qa.locked')
        self.js('Object.assign(__qa.state,{x:288,y:332})')
        self.page.wait_for_function("__qa.world.rain?.commandBuffer.length>0")
        self.shot("Avenida")
        self.talk("mark")
        self.assertFalse(self.js('__qa.state.flags.includes("guild_mark")'))
        self.js('Object.assign(__qa.state,{x:122,y:278})')
        self.shot("Mercado")
        self.talk("books")
        self.js('Object.assign(__qa.state,{x:362,y:226})')
        self.shot("Taberna")
        self.approach("meson")
        self.page.wait_for_function('__qa.state.mapId==="map_inn" && !__qa.locked')
        self.assertEqual(self.js("__qa.world.residents.length"),11)
        self.assertTrue(self.js("__qa.world.rain===null"))
        self.shot("Jarra")
        self.approach("sailor")
        self.page.wait_for_function("__qa.dialog.open")
        while self.js("__qa.dialog.open"):
            self.js("__qa.dialog.advance()")
        self.button("Aceptar")
        self.page.wait_for_function("__qa.dialog.open")
        while self.js("__qa.dialog.open"):
            self.js("__qa.dialog.advance()")
        self.page.wait_for_function("!__qa.locked")
        self.talk("stranger")
        self.reload()
        self.button("Continuar")
        self.page.wait_for_function('__qa.state.mapId==="map_inn" && !__qa.locked')
        self.approach("calle")
        self.page.wait_for_function('__qa.state.mapId==="map_quarter" && !__qa.locked')
        self.talk("mark")
        self.assertTrue(self.js('async()=> (await __t.load("auto")).flags.includes("guild_mark")'))

        self.talk("odds")
        before=self.js("__qa.state.coins")
        self.approach("meson")
        self.page.wait_for_function('__qa.state.mapId==="map_inn" && !__qa.locked')
        self.talk("sailor")
        self.talk("sailor")
        self.assertEqual(self.js("__qa.state.coins"),before+16)
        self.approach("calle")
        self.page.wait_for_function('__qa.state.mapId==="map_quarter" && !__qa.locked')
        self.approach("remedies")
        self.button("Comprar")
        self.page.wait_for_function("!__qa.locked")
        self.assertEqual(self.js("__qa.state.coins"),before+6)
        self.assertEqual(self.js("__qa.state.inventory.pocion"),1)

    approach = test_audience.Audience.approach
    talk = test_audience.Audience.talk

    def shot(self,name):
        if os.getenv("MYRED_SHOTS"):
            self.page.wait_for_timeout(850)
            self.page.screenshot(path=os.path.join(os.environ['MYRED_SHOTS'],name+'.png'))

    def test_road(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{__qa.state.quest="partir";
          await __qa.travel("map_arthanys","desde_dongar")}""")
        self.page.keyboard.down('s')
        try:
            self.page.wait_for_function('__qa.state.mapId==="map_myred" && !__qa.locked',timeout=15000)
        finally:
            self.page.keyboard.up('s')
        self.assertEqual(self.js('__qa.state.quest'),'rumbo_myred')
        self.js('Object.assign(__qa.state,{x:288,y:1136})')
        self.shot("Laguna")
        self.js('Object.assign(__qa.state,{x:408,y:416})')
        self.shot("Pasarela")
        self.js('Object.assign(__qa.state,{x:144,y:594})')
        self.shot('Molino')
        self.approach('miller')
        self.page.wait_for_function('__qa.dialog.open')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.button('Aceptar')
        self.page.wait_for_function('!__qa.locked')
        self.talk('flour')
        start=self.js('__qa.state.coins')
        self.talk('miller')
        self.talk('miller')
        self.assertEqual(self.js('__qa.state.coins'),start+18)
        self.js('Object.assign(__qa.state,{x:288,y:416})')
        self.shot('Puente')
        self.js('Object.assign(__qa.state,{x:384,y:80})')
        self.shot('Myred')
        self.page.keyboard.down("w")
        try:
            self.page.wait_for_function("__qa.dialog.open",timeout=12000)
        finally:
            self.page.keyboard.up("w")
        self.page.wait_for_function("""document.querySelector('.say')?.textContent.includes("pedrusco")""")
        while self.js("__qa.dialog.open"):
            self.js("__qa.dialog.advance()")
        self.page.wait_for_function('!__qa.locked')
        self.assertEqual(self.js('__qa.state.quest'),'umbral_myred')
        self.assertEqual(self.js('async()=> (await __t.load("auto")).quest'),'umbral_myred')
        self.assertEqual(self.js('__qa.state.mapId'),'map_quarter')
        self.js('Object.assign(__qa.state,{x:288,y:464})')
        self.page.wait_for_function('__qa.state.mapId==="map_myred" && !__qa.locked')
        self.js('Object.assign(__qa.state,{x:288,y:1232})')
        self.page.wait_for_function('__qa.state.mapId==="map_arthanys" && !__qa.locked')
        self.js('async()=>{await __qa.travel("map_dongar","inicio")}')
        self.assertEqual(self.js('__qa.state.mapId'),'map_myred')
        self.js('()=>{__qa.encounter(__qa.world.map.objects.find(o=>o.name==="wild_pack"))}')
        self.page.locator('.actions button').filter(has_text='Atacar').first.wait_for()
        self.shot('Zorak')
        for label in ('Atacar','Zorak'):
            self.page.locator('.actions button').filter(has_text=label).first.click()

    def test_boar(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{__qa.state.quest="rumbo_myred";
          await __qa.travel("map_myred","inicio");
          __qa.encounter(__qa.world.map.objects.find(o=>o.name==="wild_boar"))}""")
        def act(name):
            self.page.locator('.actions button').filter(has_text=name).first.click()
        for label in ('Atacar','Darnak','Atacar','Darnak'):
            act(label)
        self.page.get_by_text('¡El Darnak escarba',exact=False).first.wait_for()
        self.shot('Darnak')
        act('Defender')
        self.page.locator('.actions button').filter(has_text='Atacar').first.wait_for()

if __name__=='__main__':
    unittest.main()
