from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
here=Path(__file__).resolve().parent
root=here.parents[2]
models=root/'art/models'
game=root/'WonderValley'
proof=root/'art/proofs/新角色'
def write_bundle(path, entries):
    for file in entries: assert file.is_file(),file
    with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=5) as archive:
        for file,name in entries.items():
            archive.write(file,name)
    with ZipFile(path) as archive:
        assert not archive.testzip()
        assert len(archive.namelist())==len(entries)
        for file,name in entries.items():
            if file.name in ('index.html','角色预览.html','girl.glb','boy.glb'):
                assert file.read_bytes()==archive.read(name)
        print(path.name,len(entries),path.stat().st_size)
entries={game/'Three-LICENSE.txt':'Three-LICENSE.txt'}
for name in ['角色预览.html','girl.glb','boy.glb','使用说明.md']:
    entries[models/name]=name
for name in ['girl.sculta','boy.sculta','girl-check.txt','boy-check.txt','sculpt.mjs']:
    entries[here/name]='Sculta/'+name
for name in ['旅行伙伴','背影','侧身','向前走','男孩正面','女孩正面']:
    entries[proof/(name+'.png')]='预览/'+name+'.png'
entries[proof/'动态选角.mp4']='预览/动态选角.mp4'
write_bundle(models/'乐享奇境-新版玩家模型与Sculta源文件.zip',entries)
runtime=['启动乐享奇境.cmd','验收指南.md','开发与验收记录.md','local.py','index.html','Three-LICENSE.txt','Vosk-LICENSE.txt','engine','vosk-model-small-en-us-0.15']
files={}
for name in runtime:
    p=game/name
    for item in [p] if p.is_file() else sorted(p.rglob('*')):
        if item.is_file(): files[item]='WonderValley/'+item.relative_to(game).as_posix()
for name in ['主界面','选择角色','男孩正面','女孩正面','男孩庭院','女孩庭院','男孩对话','选角390','选角844']:
    files[proof/(name+'.png')]='WonderValley/角色实机截图/'+name+'.png'
files[proof/'动态选角.mp4']='WonderValley/角色实机截图/动态选角.mp4'
write_bundle(root/'乐享奇境-PC验收版-0.1-动态选角版.zip',files)

