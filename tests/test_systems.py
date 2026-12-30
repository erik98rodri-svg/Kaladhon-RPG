"""Pruebas de sistemas sobre Kaladhon-visual.html.

Uso: python tests/test_systems.py   (requiere Playwright para Python y Chromium)

La demo no exporta sus funciones. Aquí se añade, solo a la copia que carga el
navegador, una línea que las expone en window.__t. El juego no cambia.
"""
import json
import os
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = 'http://localhost/#qa'
HOOK = ('\nwindow.__t={parse:at,migrate:et,collides:z,move:B,solidAt:c,maps:l,'
        'newState:L,member:N,gainXp:F,xpFor:A,skillsOf:M,statsOf:j,'
        'add:$,take:re,openChest:ie,buy:ae,sell:sellOne,equip:se,unequip:ce,'
        'items:h,enemies:p,save:st,load:ct};\n')


def build_page():
    html = (ROOT / 'Kaladhon-visual.html').read_text(encoding='utf-8')
    cut = html.rindex('</script>')
    return html[:cut] + HOOK + html[cut:]


class GameCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = build_page()
        cls.playwright = sync_playwright().start()
        path = os.environ.get('CHROMIUM_PATH') or (
            '/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None)
        cls.browser = cls.playwright.chromium.launch(executable_path=path, args=['--no-sandbox'])

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        # Contexto nuevo en cada prueba: IndexedDB vacío.
        self.context = self.browser.new_context(accept_downloads=True)
        self.page = self.context.new_page()
        self.page.set_default_timeout(16000)
        self.page.set_default_navigation_timeout(60000)
        self.errors = []
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        self.page.route('https://**', lambda r: r.abort())
        self.page.route('http://localhost/', lambda r: r.fulfill(
            content_type='text/html; charset=utf-8', body=self.html))
        self.page.goto(URL)
        self.title()

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.errors, [])

    # --- utilidades ---
    def js(self, code, arg=None):
        return self.page.evaluate(code, arg)

    def title(self):
        self.page.wait_for_selector('.title')
        self.page.wait_for_function('window.__t')

    def button(self, name):
        self.page.get_by_role('button', name=name, exact=True).click()

    def new_game(self):
        self.button('Nueva partida')
        self.page.wait_for_selector('.dialog')
        while self.js('__qa.dialog.open'):
            self.js('__qa.dialog.advance()')
        self.page.wait_for_function('!__qa.locked')

    def save_auto(self, coins):
        self.js('async c=>{const s=__t.newState(288,208);s.coins=c;await __t.save("auto",s)}', coins)

    def auto_coins(self):
        return self.js('async()=>{const s=await __t.load("auto");return s&&s.coins}')

    def reload(self):
        self.page.reload()
        self.title()

    def save_file(self, **changes):
        state = self.js('__t.newState(288,208)')
        state.update(changes)
        return json.dumps({'game': 'kaladhon', 'state': state})

    def import_file(self, text):
        self.page.locator('input[type=file]').set_input_files(
            files=[{'name': 'partida.json', 'mimeType': 'application/json', 'buffer': text.encode()}])

    def toast(self, fragment):
        self.page.wait_for_function(
            't=>{const e=document.getElementById("toast");return !e.hidden&&e.textContent.includes(t)}', arg=fragment)


class ExportImport(GameCase):
    FIELDS = 'JSON.stringify((s=>[s.schema,s.mapId,s.quest,s.party,s.inventory,s.coins,s.flags,s.defeated,s.opened,s.codex,s.settings])(__qa.state))'

    def test_exported_file_imports_the_same_progress(self):
        self.new_game()
        self.js('()=>{__qa.state.coins=123;__qa.state.inventory.tonico=4}')
        before = self.js(self.FIELDS)
        self.page.locator('#menuBtn').click()
        self.page.get_by_role('tab', name='Partida').click()
        with self.page.expect_download() as download:
            self.button('Exportar partida')
        text = Path(download.value.path()).read_text(encoding='utf-8')
        self.assertEqual(json.loads(text)['game'], 'kaladhon')
        self.js('()=>new Promise(r=>{const q=indexedDB.deleteDatabase("kaladhon");q.onsuccess=r})')
        self.reload()
        self.import_file(text)
        self.page.wait_for_function('__qa.started&&!__qa.locked')
        self.assertEqual(self.js(self.FIELDS), before)

    def test_title_import_without_autosave_needs_no_confirmation(self):
        self.import_file(self.save_file(coins=77))
        self.page.wait_for_function('__qa.started')
        self.assertEqual(self.js('__qa.state.coins'), 77)
        self.assertEqual(self.page.get_by_role('alertdialog').count(), 0)

    def test_title_import_can_be_cancelled(self):
        self.save_auto(11)
        self.reload()
        self.import_file(self.save_file(coins=99))
        self.page.get_by_role('alertdialog').wait_for()
        self.button('Cancelar')
        self.assertFalse(self.js('__qa.started'))
        self.assertEqual(self.auto_coins(), 11)
        # El mismo archivo vuelve a preguntar.
        self.import_file(self.save_file(coins=99))
        self.page.get_by_role('alertdialog').wait_for()

    def test_title_import_after_confirmation(self):
        self.save_auto(11)
        self.reload()
        self.import_file(self.save_file(coins=99))
        self.page.get_by_role('alertdialog').get_by_role('button', name='Importar').click()
        self.page.wait_for_function('__qa.started')
        self.assertEqual(self.js('__qa.state.coins'), 99)

    def test_title_import_asks_when_autosave_is_unreadable(self):
        self.js('async()=>{const s=__t.newState(0,0);s.schema=99;await __t.save("auto",s)}')
        self.reload()
        self.import_file(self.save_file(coins=99))
        self.page.get_by_role('alertdialog').wait_for()
        self.button('Cancelar')
        self.assertFalse(self.js('__qa.started'))

    def test_menu_import_asks_before_replacing(self):
        self.new_game()
        self.page.locator('#menuBtn').click()
        self.page.get_by_role('tab', name='Partida').click()
        self.import_file(self.save_file(coins=99))
        self.button('Cancelar')
        self.assertEqual(self.js('__qa.state.coins'), 0)
        self.import_file(self.save_file(coins=99))
        self.page.get_by_role('alertdialog').get_by_role('button', name='Importar').click()
        self.page.wait_for_function('__qa.state.coins===99')


    def test_mobile_title_confirmation(self):
        self.page.set_viewport_size(dict(width=390, height=844))
        self.save_auto(11)
        self.reload()
        self.import_file(self.save_file(coins=99))
        self.button("Cancelar")
        self.assertEqual(self.auto_coins(), 11)
        self.import_file(self.save_file(coins=99))
        self.page.get_by_role("alertdialog").get_by_role("button", name="Importar").click()
        self.page.wait_for_function("__qa.state.coins===99")

    def test_unreadable_auto_protected(self):
        self.js("""async()=>{const s=__t.newState(288,208);s.schema=99;
          await __t.save("auto",s);s.schema=1;s.coins=88;await __t.save("manual",s)}""")
        self.reload()
        for name in ["Nueva partida", "Continuar", "Cargar guardado manual"]:
            self.button(name)
            self.button("Cancelar")
            self.assertFalse(self.js("__qa.started"))
            self.assertTrue(self.js("async()=>{try{await __t.load('auto');return false}catch{return true}}"))
        self.button("Cargar guardado manual")
        self.button("Cargar")
        self.page.wait_for_function("__qa.state.coins===88")


class InvalidFiles(GameCase):
    def test_rejected_contents(self):
        good = json.loads(self.save_file())['state']

        def wrap(**changes):
            return json.dumps({'game': 'kaladhon', 'state': {**good, **changes}})
        hero = good['party'][0]
        cases = {
            'no es JSON': '{',
            'otro juego': json.dumps({'game': 'otro', 'state': good}),
            'sin estado': json.dumps({'game': 'kaladhon'}),
            'sin versión': wrap(schema=None),
            'versión futura': wrap(schema=2),
            'versión sin migración': wrap(schema=0),
            'mapa': wrap(mapId='map_x'),
            'posición': wrap(x=-1),
            'misión': wrap(quest='x'),
            'grupo vacío': wrap(party=[]),
            'grupo de cinco': wrap(party=[hero] * 5),
            'sin Roghan': wrap(party=[{**hero, 'id': 'ally_support'}]),
            'personaje': wrap(party=[{**hero, 'id': 'x'}]),
            'nivel': wrap(party=[{**hero, 'level': 11}]),
            'objeto equipado': wrap(party=[{**hero, 'equipment': {'weapon': 'x'}}]),
            'objeto': wrap(inventory={'x': 1}),
            'poción como arma': wrap(party=[{**hero, 'equipment': {'weapon': 'pocion'}}]),
            'maza como peto': wrap(party=[{**hero, 'equipment': {'armor': 'maza'}}]),
            'pociones fraccionarias': wrap(inventory={'pocion': 1.5}),
            'monedas fraccionarias': wrap(coins=12.5),
            'cantidad 10': wrap(inventory={'pocion': 10}),
            'monedas': wrap(coins=-5),
            'progreso': wrap(flags=[1]),
            'códice': wrap(codex=['x']),
            'bestiario': wrap(bestiary={'x': {'seen': 1, 'defeated': 0}}),
            'ajustes': wrap(settings={}),
            'tiempo': wrap(playSeconds=-1),
        }
        self.assertTrue(self.js('t=>!!__t.parse(t)', wrap()))
        for name, text in cases.items():
            with self.subTest(name):
                self.assertTrue(self.js('t=>{try{__t.parse(t);return false}catch{return true}}', text))

    def test_invalid_file_changes_nothing(self):
        self.save_auto(11)
        self.reload()
        for text, message in (('{', 'JSON'), (self.save_file(mapId='x'), 'mapa'),
                              (' ' * 200001, 'demasiado grande')):
            self.import_file(text)
            self.toast(message)
            self.assertFalse(self.js('__qa.started'))
            self.assertEqual(self.page.get_by_role('alertdialog').count(), 0)
            self.assertEqual(self.auto_coins(), 11)


class Collisions(GameCase):
    def test_borders_and_solid_tiles(self):
        result = self.js('''()=>Object.values(__t.maps).map(m=>{
          const solid=(x,y)=>__t.solidAt(m,x,y);
          const index=m.tiles.findIndex((t,i)=>m.solid.has(t)&&i%m.width>0&&!solid(i%m.width-1,Math.floor(i/m.width)));
          const tx=index%m.width, ty=Math.floor(index/m.width);
          const start={x:(tx-1)*16,y:ty*16-6};
          const end=__t.move(start.x,start.y,200,0,solid);
          return {outside:solid(-1,0)&&solid(0,-1)&&solid(m.width,0)&&solid(0,m.height),
                  moved:end.x-start.x, inside:__t.collides(end.x,end.y,solid)}})''')
        for entry in result:
            self.assertTrue(entry['outside'])
            self.assertFalse(entry['inside'])
            self.assertLess(entry['moved'], 16)

    def test_walking_stops_at_npc(self):
        self.new_game()
        self.js('async()=>{__qa.state.quest="audiencia";await __qa.travel("map_arthanys","inicio")}')
        king = self.js('__t.maps.map_arthanys.objects.find(o=>o.name==="npc_tharkanar")')
        self.js('k=>{__qa.state.x=k.x;__qa.state.y=k.y+40}', king)
        self.page.keyboard.down('w')
        self.page.wait_for_timeout(1500)
        self.page.keyboard.up('w')
        y = self.js('__qa.state.y')
        self.assertLess(y, king['y'] + 40)
        self.assertGreaterEqual(y + 8, king['ty'] * 16 + 16)


class CombatEnd(GameCase):
    def fight(self, encounter='enc_1'):
        self.js('n=>{__qa.encounter(__t.maps.map_dongar.objects.find(o=>o.name===n))}', encounter)

    def prepare(self):
        self.new_game()
        self.js('()=>{__qa.state.settings.reduceMotion=true}')

    def action(self, name):
        self.page.locator('.actions button').filter(has_text=name).first.click()

    def finish_dialog(self):
        self.page.wait_for_function('__qa.dialog.open')
        lines = []
        while self.js('__qa.dialog.open'):
            lines.append(self.page.locator('.dialog .say').inner_text())
            self.js('__qa.dialog.advance()')
        return ' '.join(lines)

    def assert_back_in_world(self):
        self.page.wait_for_function('!__qa.locked')
        self.assertTrue(self.js('document.getElementById("panel").hidden'))
        self.assertTrue(self.js('__qa.phaser.scene.isActive("world")'))

    def test_victory_gives_rewards_once(self):
        self.prepare()
        self.js('()=>{__t.enemies.morador.stats.maxHp=1;__t.enemies.morador.xp=40}')
        self.fight()
        self.action('Atacar')
        self.action('Morador')
        text = self.finish_dialog()
        self.assert_back_in_world()
        self.assertIn('Obtienes 9 monedas', text)
        self.assertEqual(self.js('__qa.state.coins'), 9)
        self.assertEqual(self.js('__qa.state.defeated'), ['enc_1'])
        self.assertEqual(self.js('__qa.state.party.map(m=>m.level)'), [2])
        self.assertEqual(self.js('__qa.state.bestiary.morador'), {'seen': 1, 'defeated': 1})

    def test_retreat_gives_nothing(self):
        self.prepare()
        self.fight()
        self.action('Retirada')
        self.assert_back_in_world()
        self.assertEqual(self.js('[__qa.state.coins,__qa.state.defeated,__qa.state.party[0].xp]'), [0, [], 0])

    def test_defeat_returns_to_autosave(self):
        self.prepare()
        self.js('()=>{Object.assign(__t.enemies.morador.stats,{atk:9999,pow:9999,spd:99,maxHp:9999});'
                '__qa.state.coins=500;for(const m of __qa.state.party)m.hp=1}')
        self.fight('enc_4')
        self.page.wait_for_function('__qa.dialog.open||document.querySelector(".actions button")')
        for _ in range(12):
            if self.js('__qa.dialog.open'):
                break
            if self.page.locator('.actions button').filter(has_text='Defender').count():
                self.action('Defender')
            self.page.wait_for_timeout(400)
        self.assertIn('El grupo ha caído', self.finish_dialog())
        self.assert_back_in_world()
        self.assertEqual(self.js('__qa.state.coins'), 0)
        self.assertEqual(self.js('__qa.state.defeated'), [])

    def test_boss_cannot_be_fled(self):
        self.prepare()
        self.fight('enc_boss')
        self.finish_dialog()
        self.page.locator('.actions button').filter(has_text='Retirada').wait_for()
        self.assertTrue(self.page.locator('.actions button').filter(has_text='Retirada').is_disabled())


class LevelUp(GameCase):
    def test_threshold_restores_and_unlocks(self):
        r = self.js('''()=>{const m=__t.member("roghan");m.hp=1;
          const need=__t.xpFor(1);
          const none=__t.gainXp(m,need-1),low=[m.level,m.hp];
          const up=__t.gainXp(m,1);
          return {need,none,low,up,xp:m.xp,full:m.hp===__t.statsOf(m).maxHp,skills:__t.skillsOf(m)}}''')
        self.assertEqual(r['need'], 40)
        self.assertEqual((r['none'], r['low']), ([], [1, 1]))
        self.assertEqual((r['up'], r['xp'], r['full']), ([2], 0, True))
        self.assertEqual(r['skills'], ['romper', 'golpe_pesado'])

    def test_several_levels_and_cap(self):
        r = self.js('''()=>{const a=__t.member("roghan");const some=__t.gainXp(a,__t.xpFor(1)+__t.xpFor(2)+5);
          const b=__t.member("roghan");__t.gainXp(b,1e6);
          return [some,a.xp,b.level,b.xp,__t.gainXp(b,100)]}''')
        self.assertEqual(r, [[2, 3], 5, 10, 0, []])


class InventoryLimits(GameCase):
    def test_stack_of_nine(self):
        r = self.js('''()=>{const bag={};const left=__t.add(bag,"pocion",12);
          return [left,bag.pocion,__t.add(bag,"pocion"),__t.take(bag,"pocion",10),__t.take(bag,"pocion",9),Object.keys(bag)]}''')
        self.assertEqual(r, [3, 9, 1, False, True, []])

    def test_shop_and_chest_respect_limit(self):
        r = self.js('''()=>{const s=__t.newState(0,0);s.coins=100;s.inventory={pocion:9};
          const full=[__t.buy(s,"pocion"),__t.openChest(s,"chest_city","loot_city"),s.coins,s.opened.length];
          s.coins=14;s.inventory={};const poor=__t.buy(s,"pocion");
          return {full,poor,coins:s.coins,sellNothing:__t.sell(s,"pocion")}}''')
        self.assertEqual(r['full'], [False, None, 100, 0])
        self.assertEqual((r['poor'], r['coins'], r['sellNothing']), (False, 14, False))

    def test_equipment_is_not_lost_when_bag_is_full(self):
        r = self.js('''()=>{const s=__t.newState(0,0),m=s.party[0];
          m.equipment={acc1:"amuleto",acc2:"brazal"};s.inventory={amuleto:9,brazal:1};
          const off=__t.unequip(s,m,"acc1"),swap=__t.equip(s,m,"brazal");
          return [off,swap,m.equipment,s.inventory]}''')
        self.assertEqual(r, [False, False, {'acc1': 'amuleto', 'acc2': 'brazal'},
                             {'amuleto': 9, 'brazal': 1}])


if __name__ == '__main__':
    unittest.main(verbosity=2)
