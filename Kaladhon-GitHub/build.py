"""Generate the standalone browser edition from src and assets."""
from base64 import b64encode
from pathlib import Path
import re
import sys
ROOT = Path(__file__).resolve().parent

def embed(path):
    if path.suffix in ('.png','.wav'):
        mime = 'image/png' if path.suffix == '.png' else 'audio/wav'
        return 'data:'+mime+';base64,'+b64encode(path.read_bytes()).decode()
    return re.sub(r'@@([\w./-]+)@@',lambda m:embed(ROOT/m[1]),path.read_text(encoding='utf-8'))

if __name__ == '__main__':
    target = ROOT/'Kaladhon-visual.html'
    result = embed(ROOT/'src/index.html').encode()
    if b'@@assets/' in result or b'@@src/' in result: raise ValueError('Referencias pendientes')
    if '--check' in sys.argv:
        if result != target.read_bytes(): raise SystemExit('Ejecuta python build.py y guarda el HTML actualizado.')
    else:
        target.write_bytes(result)
    print(target.name,len(result))
