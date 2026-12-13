# 后院围城：植物大战僵尸

[English](README.md) · [在线游玩](https://GoddoNebianU.github.io/plants-vs-zombies/)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8A2BE2?logo=phaser&logoColor=white)](https://phaser.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![Deploy](https://github.com/GoddoNebianU/plants-vs-zombies/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/plants-vs-zombies/actions/workflows/deploy.yml)

一个完整的浏览器版《植物大战僵尸》白天关卡重制：五条草坪、九列格子、六种植物、四种僵尸，以及以 13 只僵尸大波收尾的十波进攻。通关会留下记录、三星评级，并解锁每循环都会加强的无尽模式。画面和声音全部在运行时生成——Canvas 2D 贴图、simplex 噪声草坪颗粒、粒子，以及合成为 data URI 的 22.05 kHz WAV 音效——因此游戏不加载任何图片、音频或字体文件。界面提供英文和简体中文，主菜单与 HUD 上都有可持久保存的切换开关。

![中文主菜单](screenshots/menu-zh.png)

## 功能

- **5 × 9 草坪**：带房子、门廊、每行一台一次性割草机、棋盘格草地和白天天空。
- **阳光经济**：初始 200 阳光；天空每 7.5 秒掉落一颗阳光，每株向日葵每 10 秒产出 25 阳光。阳光不足或卡牌冷却时卡牌会变暗，并显示数字冷却。
- **六种植物**：向日葵、豌豆射手、坚果墙、寒冰射手、樱桃炸弹、双发射手，各有独立的费用、冷却、生命和行为。
- **四种僵尸**：普通僵尸、路障僵尸、铁桶僵尸，以及带头冲锋的旗帜僵尸。头盔护甲会吸收伤害，并在头部暴露前逐级破损。
- **十波、49 只僵尸**：每波数量依次为 `1, 2, 2, 3, 4, 5, 6, 6, 7, 13`；最后一波会标记为「一大波僵尸」。
- **割草机**：每行一台，僵尸走到房子前时触发一次。同一行第二次被突破时本局结束。
- **星级与纪录**：不消耗割草机通关得 3 星，用掉 1 台得 2 星，2 台及以上得 1 星。结算页显示三颗星、最佳波数和破纪录提示。
- **无尽模式**：首次通关解锁。每完成一个循环，波次数量 +10%、僵尸生命与护甲 +8%、天空阳光间隔 +3%；HUD 显示当前 `CYCLE N`，直到草坪失守才结束。
- **进度存档**：`bs-progress-v1` 保存 `{wins, bestWave, stars, endlessUnlocked, muted, lang}`；旧的 `bs-muted` / `bs-lang` 会在首次加载时迁移。刷新后菜单仍显示通关次数、最佳评级、最佳波数和无尽入口。
- **更快开局**：5 秒准备时间按真实时间倒数，另有 `立即开波` 按钮；第一只僵尸在 20 秒内进入草坪。重试准备同样是 5 秒。
- **完整流程**：主菜单（含战绩卡）、战地手册、暂停界面、重开、返回菜单，以及带击杀、波次、星级和最佳波数的胜负结算。
- **英文 / 中文**：主菜单和 HUD 都有可见的 `EN / 中文` 开关（暂停和结算界面也能操作），切换后所有文案立即更新，同时设置 `document.documentElement.lang`，并把选择保存到 `localStorage`。
- **细节表现**：植物待机浮动、射击后坐、啃食反应、受击闪白、粒子爆发、樱桃炸弹震屏与闪光，以及合成音效。
- **设置持久化**：静音与语言写入同一条版本化记录，跨刷新保留。
- **自适应画布**：Phaser `Scale.FIT` 让 1280 × 720 的舞台在较小窗口中也完整可见。

![中文对战界面：向日葵、豌豆射手和坚果墙](screenshots/gameplay-zh.png)

![菜单显示 1 次通关、三颗星、最佳波数 10，无尽模式已解锁](screenshots/progress.png)

![无尽模式第 2 循环：循环横幅与 CYCLE 2 HUD](screenshots/endless.png)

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
| `立即开波` | 准备阶段直接开始本波，不必等完 5 秒 |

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
bun run dev        # http://localhost:5176
bun test           # 存档、星级、迁移、无尽数值
bun run typecheck  # tsc --noEmit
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

2026-12-13 在 Bun 1.4.5 与 Chromium（Playwright 无头，1280 × 720）上检查：

- `bun test`：9 通过 / 0 失败（45 条断言），覆盖星级规则、存档迁移、损坏字段钳制、最佳波数持久化和无尽递增。
- `bun run typecheck` 零报错。`bun run build` 零报错，转换 678 个模块，输出 `dist/assets/index-*.js` 为 1,695.73 kB（gzip 411.85 kB），CSS 为 0.40 kB。
- 用自动化玩家实际打完整十波（每只僵尸生成后立即被击杀）并触发真实胜利：49 / 49 只僵尸被阻止，第 10 波，未使用割草机，3 星，`bestWave=10`，无尽模式解锁。存档为 `{"wins":1,"bestWave":10,"stars":3,"endlessUnlocked":true,"muted":false,"lang":"en"}`，旧 `bs-muted` / `bs-lang` 键已移除。
- 刷新页面后，菜单显示 `通关 · 1`、三颗金星、`最佳波数 10`，以及可用的 `无尽模式` 入口。
- 从点击开始到第一只僵尸进入草坪：16.8 秒（≤ 20 秒）。从点击「再来一局」到第 1 波：5.13 秒（≤ 6 秒）。`立即开波` 在 0.32 秒内开始本波。
- 用同一自动化玩家完整跑完一个无尽循环：本局继续进入第 2 循环，11 波、63 只僵尸、生命 ×1.08、天空阳光间隔 7.725 秒；HUD 显示 `CYCLE 2`。
- 浏览器运行未记录控制台错误或页面异常。截图来自上述实际运行，不是设计稿。

## 项目结构

```text
tests/
└── progress.test.ts   # 星级、存档迁移、纪录、无尽递增
src/
├── core/
│   ├── config.ts      # 网格、植物/僵尸数值、波次、快捷键
│   ├── i18n.ts        # 中英文字典、语言状态、持久化
│   ├── save.ts        # bs-progress-v1 存档、迁移、星级、结算
│   ├── run.ts         # 经典/无尽运行规格与递增曲线
│   ├── textures.ts    # 程序化 Canvas 2D 美术和行走动画
│   ├── audio.ts       # WAV 合成、Howler 播放、静音持久化
│   └── state.ts       # 阳光、冷却、波次/循环进度、类型化事件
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
│   ├── stars.ts       # 三星评级绘制
│   └── Button.ts      # 共用的木/叶/暗色按钮组件
└── main.ts            # Phaser 配置与音频解锁
```

## 设计说明

- 植物和僵尸位于 `ROWS × COLS` 网格；豌豆和僵尸碰撞盒使用 Arcade 物理组，移动与啃食则是网格/行逻辑。
- 游戏只有一个白天关卡，关卡数据在 `src/core/config.ts`；植物、僵尸数值和波次组成都是数据表，而不是散落的常量。
- 所有显示文案都在 `src/core/i18n.ts`。事件负载携带字典键和参数，因此语言切换时，即使横幅、提示、暂停或结算界面正在显示，也会立即重新渲染。
- 音频是装饰性的：解码失败会被吞掉，不会破坏游戏。Howler 在第一次指针或按键操作时解锁。
- 进度是一条版本化的 `localStorage` 记录（`bs-progress-v1`），没有后端或账号。星级规则、无尽曲线和最佳波数更新都是 `src/core/save.ts` 与 `src/core/run.ts` 里的纯函数，可以脱离浏览器测试。
- 运行时没有网络请求。

## 许可证

[MIT](./LICENSE) © 2026 GoddoNebianU

Plants vs. Zombies 是 PopCap Games / Electronic Arts 的商标。本项目是非商业粉丝重制，美术和音频均为原创程序化生成。
