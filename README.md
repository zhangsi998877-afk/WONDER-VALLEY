# WONDER-VALLEY
这是一个偏自由的开放世界搭建游戏

## 乐享奇境 · Wonder Valley

在溪湾小镇自由建造，和伙伴对话，在探索活动中练习英语。游戏可以按教材和年级调整回答要求。

### 本地试玩

下载仓库并解压后进入 `WonderValley` 目录。

- **键盘版**　用支持 WebGL 2 的 Chrome 或 Edge 打开 `index.html`，无需安装开发依赖。
- **本机语音版**　在装有 64 位 Python 3 的 Windows 电脑上双击 `启动乐享奇境.cmd`，运行时保留命令窗口。识别使用随项目提供的 Vosk 模型，当前仅供成人试音。普通网页和直接打开的 HTML 支持键盘回答。
- **操作**　WASD 移动，鼠标拖动转向，E 互动，V 交谈，M 打开地图，B 建造，Esc 设置。首次进入有新手引导。

存档保存在当前浏览器。文件版与本机服务版的进度相互独立。

### 开发与打包

在仓库根目录运行以下命令。开发需要 Node.js 和 npm，生成电脑验收包还需要 Python 3。

```sh
cd WonderValley
npm ci
npm run build
python pack.py
```

`npm run build` 从源码生成可独立运行的 `WonderValley/index.html`。`pack.py` 使用同级的 `art` 目录准备图集，并将验收压缩包输出到仓库根目录。教材数据已经内置，正常构建无需同步题库。

### 项目文档

- [操作和验收指南](WonderValley/验收指南.md)
- [开发与验收记录](WonderValley/开发与验收记录.md)
- [上线前检查和已知限制](WonderValley/上线前检查.md)
- [Three.js 许可](WonderValley/Three-LICENSE.txt) 和 [Vosk 许可](WonderValley/Vosk-LICENSE.txt)
