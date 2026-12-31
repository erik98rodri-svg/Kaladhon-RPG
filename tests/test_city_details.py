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
        self.js("""()=>{const g=__qa,w=g.world,s=g.state;
          window.walkTest=(x,y)=>Object.assign(s,__t.move(s.x,s.y,x,y,w.blocked,w.contact));
          walkTest(0,32)}""")
        self.assertTrue(self.js('160<__qa.state.y && __qa.state.y<=168.01'))
        self.js('()=>{walkTest(16,0);walkTest(0,28);walkTest(-16,0)}')
        self.page.wait_for_function('__qa.world.hero.y>190')
        self.assertTrue(self.js('__qa.world.children.list.find(o=>o.name==="farola" && o.x===346 && o.y===185).depth<__qa.world.hero.depth'))
        self.snap('delante')
        self.assertEqual(self.js('__qa.world.grassRows.length'),0)
        self.assertEqual(self.js('__qa.world.children.list.filter(o=>o.name==="roofEdge").length'),10)
        self.js('()=>{Object.assign(__qa.state,{x:80,y:112});walkTest(0,64)}')
        self.assertEqual(self.js('__qa.state.y'),138)
        self.js('__qa.world.facing="right"')
        self.snap('tejado')
        self.js('()=>{walkTest(0,-24);walkTest(40,0)}')
        self.assertEqual(self.js('__qa.state.x'),120)
        self.assertTrue(self.js('''()=>{const w=__qa.world,p=w.residents.find(r=>r.obj.speed).obj;
          return w.contact(p.x-10,p.y,p.x-11,p.y) && !w.contact(p.x-11,p.y,p.x-10,p.y)}'''))
        self.js('async()=>{await __qa.travel("room_vestibulo","inicio")}')
        self.assertTrue(self.js('''()=>[1,15].every(x=>[8,9].every(y=>!__qa.world.blocked(x,y))
          && [7,10].every(y=>__qa.world.blocked(x,y)))'''))

if __name__=='__main__':
    unittest.main()
