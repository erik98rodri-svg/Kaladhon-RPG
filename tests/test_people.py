from test_systems import GameCase
import unittest
import os

class CityPeople(GameCase):
    def test_routes(self):
        self.page.set_default_timeout(60000)
        self.new_game()
        self.js('async()=>{__qa.state.quest="audiencia";await __qa.travel("map_arthanys","inicio")}')
        routes='__qa.world.residents.filter(r=>r.obj.speed)'
        self.assertEqual(self.js(routes+'.length'),5)
        self.assertTrue(self.js(routes+'''.every(({obj})=>{
          for(let x=obj.left;x<=obj.right;x+=16)
            if(__qa.world.blocked(x/16,obj.ty))return false;
          return true;
        })'''))
        self.js('__qa.state.x=318;__qa.state.y=200')
        self.page.wait_for_function(routes+'.some(r=>r.obj.walked>8)')
        if os.getenv('ROOM_SHOTS'):
            self.js('__qa.world.cameras.main.setZoom(2)')
            self.page.wait_for_timeout(500)
            self.page.screenshot(path='/tmp/plaza32.png')
        self.js('__qa.state.settings.reduceMotion=true')
        positions=routes+'.map(r=>r.obj.x)'
        start=self.js(positions)
        self.page.wait_for_timeout(400)
        self.assertEqual(start,self.js(positions))
        for i in range(5):
            self.js('i=>{const p='+routes+'[i].obj;__qa.state.x=p.x;__qa.state.y=p.y}',i)
            self.page.wait_for_function('i=>__qa.world.near==='+routes+'[i].obj',arg=i)
            self.page.keyboard.press('e')
            self.page.wait_for_selector('.dialog')
            while self.js('__qa.dialog.open'):
                self.js('__qa.dialog.advance()')
            self.page.wait_for_function('!__qa.locked')

if __name__ == '__main__':
    unittest.main()
