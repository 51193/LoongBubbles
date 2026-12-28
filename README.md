# 重岳龙泡泡 · LoongBubbles

一款基于 **Tauri v2 + TypeScript + 纯矢量 SVG** 打造的《明日方舟》重岳龙泡泡（朝陇山「龙泡泡毛绒玩偶 - 重岳VER.」造型）跨平台桌面宠物，支持 **Windows** 与 **Linux**。

<p align="center">
  <img src="docs/preview.png" alt="重岳龙泡泡预览" width="380" />
</p>

## 特性亮点

- **官方造型纯矢量重绘**：严格还原朝陇山重岳龙泡泡的 3/4 梨形团子比例、竖长半眯橘瞳、暖米点眉、分叉龙角、360° 环绕红金念珠与银灰丝绸流苏、侧身火焰月牙贴布纹与黑红金菱形飘带。
- **低耗整面超柔短毛绒质感**：启动时离屏一次性预烘焙水晶超柔短毛绒（Minky Plush）透明贴图，GPU 缓存叠加，60fps 动画常驻几乎零额外 CPU 开销。
- **软体弹簧物理与丰富动作**：
  - 待机呼吸眨眼、平滑视线追踪与小动作
  - 蹦跳摇摆散步、自主巡逻
  - 三连打拳套路（配重岳「我无」风格墨黑鎏金水墨弧斩与同心冲击环特效）
  - 拎起悬空四爪乱蹬、松手 Q 弹落地回弹
  - 摸头贴贴持续蹭手与冒爱心、伸大懒腰、品炎国青瓷茶（动态热气 + 点头抿茶）、融化小饼打盹
- **安静纯粹**：无吵闹对话弹窗，支持右键快捷菜单与系统托盘控制。

## 下载安装

前往本仓库的 [Releases](../../releases) 页面下载对应平台的安装包：

- **Windows**：下载 `.exe`（NSIS 安装包）或 `.msi` 安装运行即可。
- **Linux**：下载 `.AppImage` 或 `.deb` / `.rpm`。
  > **KDE / GNOME Wayland 提示**：若在 Wayland 下遇到窗口无法自由定位或透明异常，建议通过 XWayland 启动：
  > ```bash
  > GDK_BACKEND=x11 ./loong-bubbles_*.AppImage
  > ```

## 本地开发与编译

### 环境要求
- Node.js 20+
- Rust (`rustup`)
- Linux 额外系统依赖（Ubuntu/Debian）：
  ```bash
  sudo apt update && sudo apt install -y \
    libwebkit2gtk-4.1-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
    libxdo-dev \
    patchelf
  ```

### 常用命令
```bash
# 安装前端依赖
npm install

# 打开浏览器「视觉打磨台」预览全部动作与表情
npm run dev

# 启动 Tauri 桌宠开发窗口（Linux Wayland 可加 GDK_BACKEND=x11）
npm run tauri dev

# 本地打包当前平台安装包
npm run tauri build
```

## 开源协议与声明

- 本项目代码采用 [MIT License](LICENSE) 开源。
- 角色形象原型《明日方舟》重岳及「龙泡泡」毛绒玩偶设计版权归 **鹰角网络（Hypergryph）/ 朝陇山** 所有，本项目为非商业粉丝二创作品。
