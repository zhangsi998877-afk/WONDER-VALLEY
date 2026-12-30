"""Build the playable PC release and its offline scene gallery together."""
import base64
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

game = Path(__file__).resolve().parent
root = game.parent
art = root / 'art'
proofs = art / 'proofs/全场景'
screens = game / '实机截图'
runtime = [
    '启动乐享奇境.cmd', '验收指南.md', '开发与验收记录.md', '上线前检查.md', 'local.py', 'index.html',
    'Three-LICENSE.txt', 'Vosk-LICENSE.txt', 'engine', 'vosk-model-small-en-us-0.15',
]
# Preserve older releases for layout comparisons.
packages = [root / f'乐享奇境-PC验收版-0.1{suffix}.zip' for suffix in ('', '-上线前修复版')]


def build_game():
    subprocess.run(['node', 'build.cjs'], cwd=game, check=True)
    page = (game / 'index.html').read_bytes()
    for scene in ('welcome', 'garden', 'cottage', 'visit', 'fireflies'):
        source = (game / 'illustrations' / (scene + '.jpg')).read_bytes()
        if not source or base64.b64encode(source) not in page:
            raise ValueError(f'Missing embedded illustration: {scene}')
    cards = sorted((game / 'postcards').glob('*.jpg'))
    if len(cards) != 8 or any(base64.b64encode(p.read_bytes()) not in page for p in cards):
        raise ValueError('Missing start location preview')
    music = (game / '溪湾晨光.mp3').read_bytes()
    if not music or base64.b64encode(music) not in page:
        raise ValueError('Missing offline soundtrack')
    library = json.loads((game / 'textbooks.json').read_text('utf-8'))
    if not library['books'] or any(book_id.encode() not in page for book_id in library['books']):
        raise ValueError('Missing offline textbook library')
    vocals = json.loads((game / 'vocals.json').read_text('utf-8'))
    if set(vocals) != {'benny', 'fairy', 'boy', 'girl', 'pippa', 'finn', 'otto'}:
        raise ValueError('Incomplete voice cast')
    for role, lines in vocals.items():
        if not lines or any(not clip or clip.encode('ascii') not in page for clip in lines.values()):
            raise ValueError(f'Missing embedded voice clip for {role}')
    guides = json.loads((game / 'guide-lines.json').read_text('utf-8'))
    for role in ('benny', 'fairy', 'pippa', 'otto', 'finn'):
        if not guides.get(role) or any(not clip or clip.encode('ascii') not in page for clip in guides[role].values()):
            raise ValueError(f'Missing guide clips for {role}')
    prompts = json.loads((game / 'npc-lines.json').read_text('utf-8'))
    for role in ('benny', 'fairy', 'pippa', 'otto', 'finn'):
        if not prompts.get(role) or any(not clip or clip.encode('ascii') not in page for clip in prompts[role].values()):
            raise ValueError(f'Missing bilingual NPC audio for {role}')
    fairy = json.loads((game / 'fairy-zh.json').read_text('utf-8'))
    if '什么使风筝飞起来？' not in fairy or any(not clip or clip.encode('ascii') not in page for clip in fairy.values()):
        raise ValueError('Missing Mandarin character cues')
    outings = json.loads((game / 'outing-vocals.json').read_text('utf-8'))['fairy']
    if len(outings) != 37 or any(not clip or clip.encode('ascii') not in page for clip in outings.values()):
        raise ValueError('Missing outing dialogue')
    trails = json.loads((game / 'trails-vocals.json').read_text('utf-8'))['fairy']
    if len(trails) != 40 or any(not clip or clip.encode('ascii') not in page for clip in trails.values()):
        raise ValueError('Missing trail dialogue')
    if base64.b64encode((game / 'village-bell.mp3').read_bytes()) not in page:
        raise ValueError('Missing clock chime')
    return page


def sync_gallery():
    images = sorted(proofs.glob('*.jpg'))
    names = [p.name for p in images]
    if len(names) != 84 or [n[:3] for n in names if n[0].isdigit()] != [f'{i:02}-' for i in range(42)]:
        raise ValueError('Expected 42 main scenes and 42 alternate viewport captures')
    template = (art / 'source/全场景图集.html.in').read_text('utf-8')
    gallery = template.replace('/*MANIFEST*/[]', json.dumps(names, ensure_ascii=False))
    (proofs / 'index.html').write_text(gallery, 'utf-8')
    folder = screens / '全场景'
    folder.mkdir(parents=True, exist_ok=True)
    for image in images:
        shutil.copyfile(image, folder / image.name)
    local = gallery.replace('../../../WonderValley/index.html', '../index.html')
    local = local.replace("/*IMAGE_ROOT*/''", "'全场景/'")
    index = screens / 'index.html'
    index.write_text(local, 'utf-8')
    shortcuts = sorted(screens.glob('[0-9][0-9]-*.jpg'))
    review = screens / '精修对比'
    comparison = [review / 'index.html', review / '花房.jpg', review / '阅读室.jpg',
                  *sorted((review / '上一版').glob('*.jpg'))]
    spatial = screens / '布局对比'
    comparison.extend([spatial / 'index.html', *sorted((spatial / '上一版').glob('*.jpg'))])
    courses = [screens / (label+'.jpg') for label in ('学习词库','词库对话','词库地图','情境词卡','采花口语')]
    return [index, *shortcuts, *courses, *(folder / name for name in names), *comparison]


def release():
    page = build_game()
    captures = sync_gallery()
    note = (art / '全场景美术交接.md').read_text('utf-8')
    note = note.split('工作区可')[0] + '打开 [实机图集](实机截图/index.html) 查看全部画面。\n\n## 对照范围' + note.split('## 对照范围')[1]
    with TemporaryDirectory(dir=root) as work:
        staged = Path(work) / 'pc.zip'
        with ZipFile(staged, 'w', ZIP_DEFLATED, compresslevel=5) as archive:
            for name in runtime:
                src = game / name
                if not src.exists():
                    raise FileNotFoundError(src)
                for path in [src] if src.is_file() else sorted(src.rglob('*')):
                    if path.is_file():
                        archive.write(path, 'WonderValley/' + path.relative_to(game).as_posix())
            for path in captures:
                archive.write(path, 'WonderValley/' + path.relative_to(game).as_posix())
            archive.writestr('WonderValley/全场景美术说明.md', note)
        with ZipFile(staged) as archive:
            if archive.testzip() or archive.read('WonderValley/index.html') != page:
                raise ValueError('Release verification failed')
            print('Verified', len(archive.namelist()), 'entries,', staged.stat().st_size, 'bytes')
        for dest in packages:
            copy = Path(work) / dest.name
            shutil.copyfile(staged, copy)
            copy.replace(dest)


if __name__ == '__main__':
    release()
