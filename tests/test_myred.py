import os
import unittest
from test_systems import GameCase
import test_audience

class Myred(GameCase):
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
        self.talk('myred_gate')
        self.assertEqual(self.js('__qa.state.quest'),'umbral_myred')
        self.assertEqual(self.js('async()=> (await __t.load("auto")).quest'),'umbral_myred')
        self.js('Object.assign(__qa.state,{x:192,y:816})')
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
