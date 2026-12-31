"""Journal discovery, archive attendant and lamppost depth in the running game."""
from test_systems import GameCase
import os,unittest

class CityDetails(GameCase):
    def snap(self,name):
        if os.getenv('CITY_SHOTS'):
            self.page.wait_for_timeout(650)
            self.page.screenshot(path=os.path.join(os.environ['CITY_SHOTS'],name+'.png'))

    def test_details(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.assertEqual(self.js('__qa.world.hero.texture.key'),'roghan_linen')
        self.assertEqual(self.js('__qa.menu.Misión().at(-1).querySelectorAll(".detail").length'),0)
        self.js('__qa.state.defeated.push("enc_1","enc_2")')
        for i,flag in enumerate(['fruit_taken','patrol_taken','boat_help','salt_taken','well_taken','petal_taken']):
            self.js('flag=>__qa.state.flags.push(flag)',flag)
            self.assertEqual(self.js('__qa.menu.Misión().at(-1).querySelectorAll(".detail").length'),i+1)
        self.js('__qa.state.flags.push("fruit_paid")')
        self.assertIn('Completado', self.js('__qa.menu.Misión().at(-1).textContent'))
        self.js("""async()=>{const g=__qa;g.state.quest='audiencia';g.state.flags=[];
          await g.travel('room_archivo','inicio');Object.assign(g.state,{x:64,y:96})}""")
        self.page.wait_for_function('__qa.world.near?.name==="archivo_service"')
        self.assertTrue(self.js('__qa.world.sprites.get("archivo_service").visible'))
        self.snap('archivo')
        self.page.keyboard.press("e")
        self.page.wait_for_selector('.speaker canvas')
        self.assertEqual(self.js('document.querySelector(".who").textContent'),'Archivera')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.page.wait_for_function('!__qa.locked')
        for room in ('vestibulo','trono'):
            self.js("""async room=>{const g=__qa;await g.travel('room_'+room,'inicio');
              g.state.y=128;g.world.cameras.main.setZoom(2.15)}""",room)
            self.snap(room)
        self.js("""async()=>{const g=__qa;await g.travel('map_arthanys','inicio');
          Object.assign(g.state,{x:338,y:160});g.world.facing='down'}""")
        self.page.wait_for_function('__qa.world.hero.y===176')
        self.assertTrue(self.js("""()=>{const w=__qa.world,lamps=w.children.list.filter(o=>o.name==='farola');
          return lamps.length===4 && lamps.every(o=>o.y===o.depth && o.depth>w.hero.depth)}"""))
        self.snap('detras')
        self.page.keyboard.down('s')
        try:
            self.page.wait_for_function('__qa.world.hero.y>190')
        finally:
            self.page.keyboard.up('s')
        self.assertTrue(self.js('__qa.world.children.list.find(o=>o.name==="farola" && o.x===346 && o.y===185).depth<__qa.world.hero.depth'))
        self.snap('delante')

if __name__=='__main__':
    unittest.main()
