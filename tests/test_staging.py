"""Merchant visibility and bridge staging on the standalone build."""
import os,unittest
from test_systems import GameCase

class Staging(GameCase):
    def snap(self,name):
        if os.getenv('STAGING_SHOTS'):
            self.page.wait_for_timeout(650)
            self.page.screenshot(path=os.path.join(os.environ['STAGING_SHOTS'],name+'.png'))

    def test_reduced_motion(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{const g=__qa;g.state.quest='viaje';
          g.state.settings.reduceMotion=true;
          g.state.flags.push('cart_lift');
          await g.travel('map_real','inicio');
          Object.assign(g.state,{x:752,y:416})}""")
        self.page.wait_for_function('__qa.world.near?.name==="carga26"')
        self.page.keyboard.press("e")
        self.page.wait_for_selector(".speaker canvas")
        self.check_ambush()

    def test_staging(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{const g=__qa;g.state.quest='viaje';
            await g.travel('room_lonja','inicio');
            Object.assign(g.state,{x:64,y:96})}""")
        self.page.wait_for_function('__qa.world.near?.name==="lonja_service"')
        self.assertTrue(self.js('__qa.world.sprites.get("lonja_service").visible'))
        self.snap('tienda')
        self.page.keyboard.press("e")
        self.page.wait_for_selector('.market canvas')
        self.snap('mercado')
        self.button('Salir')
        self.page.wait_for_function('!__qa.locked')
        self.js("""async()=>{await __qa.travel('map_gaviota','inicio');
          Object.assign(__qa.state,{x:624,y:496})}""")
        self.page.wait_for_function('__qa.world.near?.name==="lonjera"')
        self.assertTrue(self.js('__qa.world.blocked(39,30)'))
        self.snap('puerto')
        self.js("""async()=>{await __qa.travel('map_real','inicio');
          Object.assign(__qa.state,{x:720,y:464})}""")
        self.page.wait_for_function('__qa.world.near?.name==="carretero"')
        self.page.keyboard.press("e")
        for who in ['Carretero','Roghan','Bandido']:
            self.page.wait_for_function('w=>document.querySelector(".who")?.textContent===w',arg=who)
            self.page.wait_for_selector('.speaker :is(canvas,img)')
            self.snap(who)
            if who!='Bandido':
                self.js('()=>{__qa.dialog.advance();if(__qa.dialog.open)__qa.dialog.advance()}')
        self.check_ambush()

    def check_ambush(self):
        self.assertTrue(self.js("""()=>{const w=__qa.world, hero=w.hero;
          const pair=w.children.list.filter(o=>o.texture?.key==='hd_bandido');
          return pair.length===2 && pair.every(s=>s.x>hero.x+25 && !s.flipX)
              && pair[0].y<hero.y && pair[1].y>hero.y}"""))
if __name__=='__main__':
    unittest.main()
