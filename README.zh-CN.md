# 后院围城：植物大战僵尸

[English](README.md) · [在线游玩](https://GoddoNebianU.github.io/plants-vs-zombies/)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8A2BE2?logo=phaser&logoColor=white)](https://phaser.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![Deploy](https://github.com/GoddoNebianU/plants-vs-zombies/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/plants-vs-zombies/actions/workflows/deploy.yml)

一个完整的浏览器版《植物大战僵尸》白天关卡重制：五条草坪、九列格子、六种植物、四种僵尸，以及以 13 只僵尸大波收尾的十波进攻。画面和声音全部在运行时生成——Canvas 2D 贴图、simplex 噪声草坪颗粒、粒子，以及合成为 data URI 的 22.05 kHz WAV 音效——因此游戏不加载任何图片、音频或字体文件。界面提供英文和简体中文，主菜单与 HUD 上都有可持久保存的切换开关。

![中文主菜单](screenshots/menu-zh.png)

## 功能

- **5 × 9 草坪**：带房子、门廊、每行一台一次性割草机、棋盘格草地和白天天空。
- **阳光经济**：初始 200 阳光；天空每 7.5 秒掉落一颗阳光，每株向日葵每 10 秒产出 25 阳光。阳光不足或卡牌冷却时卡牌会变暗，并显示数字冷却。
- **六种植物**：向日葵、豌豆射手、坚果墙、寒冰射手、樱桃炸弹、双发射手，各有独立的费用、冷却、生命和行为。
- **四种僵尸**：普通僵尸、路障僵尸、铁桶僵尸，以及带头冲锋的旗帜僵尸。头盔护甲会吸收伤害，并在头部暴露前逐级破损。
- **十波、49 只僵尸**：每波数量依次为 `1, 2, 2, 3, 4, 5, 6, 6, 7, 13`；最后一波会标记为「一大波僵尸」。
- **割草机**：每行一台，僵尸走到房子前时触发一次。同一行第二次被突破时本局结束。
- **完整流程**：主菜单、战地手册、暂停界面、重开、返回菜单，以及带击杀和波次统计的胜负结算。
- **英文 / 中文**：主菜单和 HUD 都有可见的 `EN / 中文` 开关（暂停和结算界面也能操作），切换后所有文案立即更新，同时设置 `document.documentElement.lang`，并把选择保存到 `localStorage`。
- **细节表现**：植物待机浮动、射击后坐、啃食反应、受击闪白、粒子爆发、樱桃炸弹震屏与闪光，以及合成音效。
- **静音持久化**：声音开关通过 `localStorage` 跨刷新保留。
- **自适应画布**：Phaser `Scale.FIT` 让 1280 × 720 的舞台在较小窗口中也完整可见。

![中文对战界面：向日葵、豌豆射手和坚果墙](screenshots/gameplay-zh.png)

## 操作

| 输入 | 功能 |
| --- | --- |
| 鼠标 / 触屏 | 收集阳光、选择卡牌、在格子上种植或挖掘 |
| `EN` / `中文` | 切换语言（主菜单与游戏内 HUD）；选择会持久保存 |
| `1` – `6` | 依次选择向日葵、豌豆射手、坚果墙、寒冰射手、樱桃炸弹、双发射手 |
| `7` | 选择铲子（不返还阳光） |
| `Esc`、`P` 或 `Space` | 暂停或继续 |
| `M` | 静音或取消静音 |
| `R` | 重开本关 |
| `Enter` | 从主菜单开始；`Esc` 关闭战地手册 |

主菜单的 **玩法说明** 会打开战地手册，**声音开启/关闭** 可在开局前切换音频。种下植物后会清除当前选择；再次按同一卡牌键可取消选择。

## 阵容

| 植物 | 费用 | 冷却 | 生命 | 行为 |
| --- | ---: | ---: | ---: | --- |
| 向日葵 | 50 | 7 秒 | 300 | 每 10 秒产出 25 阳光 |
| 豌豆射手 | 100 | 7 秒 | 300 | 每 1.4 秒发射一颗 20 伤害的豌豆 |
| 坚果墙 | 50 | 24 秒 | 1400 | 纯肉盾；生命低于 62% 时贴图开裂 |
| 寒冰射手 | 175 | 8 秒 | 300 | 20 伤害豌豆，并附加 3.2 秒减速（半速） |
| 樱桃炸弹 | 150 | 32 秒 | 250 | 1.35 秒引信后造成 3 × 3 范围 1900 伤害 |
| 双发射手 | 200 | 8 秒 | 300 | 每次齐射两发豌豆，间隔 150 毫秒 |

| 僵尸 | 基础生命 | 护甲 | 速度 | 说明 |
| --- | ---: | ---: | ---: | --- |
| 普通僵尸 | 220 | 0 | 21 像素/秒 | 标准步行者 |
| 路障僵尸 | 220 | 340 | 20 像素/秒 | 护甲低于 45% 时路障破损 |
| 铁桶僵尸 | 220 | 760 | 18 像素/秒 | 最慢、最耐打 |
| 旗帜僵尸 | 260 | 0 | 29 像素/秒 | 带领大波进攻 |

僵尸以 0.5 秒为间隔、每秒 68 点伤害啃食本行第一株植物。僵尸走到房子前会触发该行割草机，割草机以 760 像素/秒清扫整行。

## 技术栈

| 层 | 选择 |
| --- | --- |
| 游戏引擎 | [Phaser 3.90](https://phaser.io/) — 场景、Arcade 物理、补间、粒子 |
| 语言 | TypeScript 5.9（严格模式，`noUnusedLocals`） |
| 构建 / 开发服务器 | Vite 6.4 + Bun 1.4.5，端口 5176 |
| 音频 | Howler 2.2.4 播放运行时合成的 WAV data URI |
| 动效 | GSAP 3.15 驱动菜单、横幅、提示和 HUD 动画 |
| 工具库 | lodash-es 4.18（`shuffle`、`range`）、eventemitter3 5.0（游戏事件）、simplex-noise 4.0（草坪纹理颗粒） |
| 美术 | 启动时用 Canvas 2D 程序化生成贴图；没有远程或二进制素材 |
| 国际化 | 单个带类型的字典（`src/core/i18n.ts`），包含英文和简体中文、语言变更订阅以及 `localStorage` 持久化 |

## 快速开始

环境要求：**Bun 1.4+**。

```bash
bun install
bun run dev      # http://localhost:5176
```

生产构建与预览：

```bash
bun run build    # tsc --noEmit && vite build
bun run preview  # 在 http://localhost:5176 提供 dist/
```

`bun run dev` 和 `bun run preview` 都使用严格端口 5176。

在线游玩：<https://GoddoNebianU.github.io/plants-vs-zombies/>

## 部署

推送到 `main` 或手动触发 `workflow_dispatch` 会运行 `.github/workflows/deploy.yml`：

1. `bun install --frozen-lockfile`
2. `bun run build`
3. `actions/configure-pages` 与 `actions/upload-pages-artifact`
4. `actions/deploy-pages`

工作流申请 `pages: write` 与 `id-token: write` 权限。Vite 使用 `base: './'`，因此构建出的 `dist/` 在项目页子路径下也能正确解析资源。GitHub Pages 以 `build_type=workflow` 配置。

## 验证

2026-12-13 在 Bun 1.4.5 与 Chromium 上检查：

- `bun run build` 通过：TypeScript 零报错，Vite 转换 675 个模块，输出 `dist/assets/index-*.js` 为 1,685.89 kB（gzip 408.81 kB），CSS 为 0.40 kB。
- 1280 × 720 无头 Chromium：首次加载为英文，`<html lang="en">`；点击 `中文` 后 `<html lang="zh-CN">`，菜单、战地手册、种子栏、HUD、暂停界面以及两种结算界面立即翻译，并写入 `bs-lang=zh`。切回 `EN` 后恢复英文并写入 `bs-lang=en`。未记录控制台错误或页面异常。
- 失败与胜利界面是在开发会话中调用 `GameScene.finish()` 进入的；两种界面都在英文和中文下检查过，包括始终显示的 HUD 语言开关。
- 已在浏览器中实际操作主菜单、战地手册、植物/僵尸图鉴、收集阳光、种植、第一波、暂停/继续、静音持久化和 `R` 重开。未记录控制台错误或页面异常。
- `bun run preview` 在 5176 端口提供构建后的 `dist/`，菜单渲染时没有控制台错误（唯一失败的请求是缺失的 `/favicon.ico`）。
- GitHub Pages 工作流已成功完成；<https://GoddoNebianU.github.io/plants-vs-zombies/> 使用相对 `./assets/` 路径提供构建结果。
- 截图来自上述实际运行，不是设计稿。
- 未自动化完整十波通关；除 `GameScene.finish()` 之外，最终波次和真实打到胜负的流程没有通过实际游玩跑完。

## 项目结构

```text
src/
├── core/
│   ├── config.ts      # 网格、植物/僵尸数值、波次、快捷键
│   ├── i18n.ts        # 中英文字典、语言状态、持久化
│   ├── textures.ts    # 程序化 Canvas 2D 美术和行走动画
│   ├── audio.ts       # WAV 合成、Howler 播放、静音持久化
│   └── state.ts       # 阳光、冷却、波次进度、类型化事件
├── game/
│   ├── GameScene.ts   # 格子放置、波次、豌豆、阳光、胜负
│   ├── Plant.ts       # 攻击/产阳光/引信计时、伤害、动画
│   ├── Zombie.ts      # 移动、护甲、啃食、减速、死亡
│   ├── Sun.ts         # 下落与可收集阳光
│   ├── Pea.ts         # Arcade 投射物
│   └── Lawnmower.ts   # 一次性整行防御
├── scenes/
│   ├── BootScene.ts   # 贴图与动画生成
│   └── MenuScene.ts   # 标题界面、战地手册、开始流程
├── ui/
│   ├── UIScene.ts     # 种子栏、波次面板、横幅、暂停、结算
│   ├── LanguageSwitch.ts # 共用 EN/中文 开关
│   └── Button.ts      # 共用的木/叶/暗色按钮组件
└── main.ts            # Phaser 配置与音频解锁
```

## 设计说明

- 植物和僵尸位于 `ROWS × COLS` 网格；豌豆和僵尸碰撞盒使用 Arcade 物理组，移动与啃食则是网格/行逻辑。
- 游戏只有一个白天关卡，关卡数据在 `src/core/config.ts`；植物、僵尸数值和波次组成都是数据表，而不是散落的常量。
- 所有显示文案都在 `src/core/i18n.ts`。事件负载携带字典键和参数，因此语言切换时，即使横幅、提示、暂停或结算界面正在显示，也会立即重新渲染。
- 音频是装饰性的：解码失败会被吞掉，不会破坏游戏。Howler 在第一次指针或按键操作时解锁。
- 运行时没有网络请求；没有后端、存档文件或账号。

## 许可证

[MIT](./LICENSE) © 2026 GoddoNebianU

Plants vs. Zombies 是 PopCap Games / Electronic Arts 的商标。本项目是非商业粉丝重制，美术和音频均为原创程序化生成。
