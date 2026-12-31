"""Appearance, depth sorting and save compatibility."""
from test_systems import GameCase
import unittest,os

class Linen(GameCase):
    def snap(self,name):
        if os.getenv('LINEN_SHOTS'):
            self.page.wait_for_timeout(650)
            self.page.screenshot(path=os.path.join(os.environ['LINEN_SHOTS'],name+'.png'))

    def choose(self,value):
        self.page.locator('#menuBtn').click()
        self.page.get_by_text('Ajustes',exact=True).first.click()
        self.page.locator('select[id="opt-Aspecto de Roghan"]').select_option(value)
        self.button('Cerrar')

    def test_variant(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js("""async()=>{const g=__qa;g.state.quest='audiencia';
          await g.travel('map_arthanys','inicio');
          Object.assign(g.state,{x:365,y:204});g.world.facing='down'}""")
        self.assertEqual(self.js('__qa.world.hero.texture.key'),'roghan_linen')
        self.choose('classic')
        self.assertEqual(self.js('__qa.world.hero.texture.key'),'roghan')
        self.snap('original')
        self.choose('linen')
        self.assertEqual(self.js('__qa.world.hero.texture.key'),'roghan_linen')
        self.snap('lino')
        self.js('Object.assign(__qa.state,{x:365,y:179})')
        self.snap('hierba')
        self.assertTrue(self.js("""()=>{const w=__qa.world,rows=w.grassRows.filter(g=>g.x===368&&g.y>=190);
          return rows.some(g=>g.depth>w.hero.depth)&&rows.some(g=>g.depth<w.hero.depth)}"""))
        self.page.keyboard.down('s')
        try:
            self.page.wait_for_function('__qa.state.y>197')
        finally:
            self.page.keyboard.up('s')
        self.reload()
        self.button('Continuar')
        self.page.wait_for_function('!__qa.locked && __qa.started')
        self.assertEqual(self.js('__qa.world.hero.texture.key'),'roghan_linen')
        self.choose('classic')
        self.assertEqual(self.js('__qa.world.hero.texture.key'),'roghan')
        self.choose('linen')
        self.js("""()=>{__qa.encounter({name:'asalto_real',props:{group:'grp_bandidos'}})}""")
        self.page.wait_for_selector('.actions button')
        self.assertEqual(self.js('__qa.phaser.scene.getScene("battle").units.get("roghan").sprite.texture.key'),'roghan_linen')
        self.snap('combate')
        self.page.locator('.actions button').filter(has_text='Atacar').first.click()
        self.page.locator('.actions button').filter(has_text='Bandido').first.click()
        self.page.wait_for_function('__qa.phaser.scene.getScene("battle").units.get("bandido#0").f.hp<22')
if __name__=='__main__':
    unittest.main()
