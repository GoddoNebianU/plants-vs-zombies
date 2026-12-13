import type { PlantType, ZombieType } from './config';
import { getProgress, updateProgress } from './save';

export type Lang = 'en' | 'zh';

const EN = {
  'doc.title': 'Backyard Siege: Plants vs. Zombies',
  'doc.canvasLabel': 'Backyard Siege game canvas',
  'menu.plants': 'PLANTS',
  'menu.vs': 'vs.',
  'menu.zombies': 'ZOMBIES',
  'menu.tagline': 'Ten waves. Five lanes. One very nervous house.',
  'menu.start': 'Start the defense',
  'menu.how': 'How to play',
  'menu.soundOn': 'Sound on',
  'menu.soundOff': 'Sound off',
  'menu.madeHere': 'Every plant, zombie, and sound is drawn and synthesized in the browser.',
  'menu.keys': '1-6 packets  ·  7 shovel  ·  Space pause  ·  M mute  ·  Enter start',
  'menu.click': 'Click to begin. Sound starts on your first click.',
  'menu.record': 'YOUR RECORD',
  'menu.wins': 'Victories · {count}',
  'menu.bestStars': 'Best rating',
  'menu.bestWave': 'Best wave {wave}',
  'menu.endless': 'Endless',
  'menu.endlessLocked': 'Endless — win to unlock',
  'menu.endlessHint': 'Each cycle: +10% waves, +8% zombie HP, +3% sun interval.',
  'menu.endlessLockedHint': 'Win the day level once to unlock Endless.',
  'guide.title': 'Field guide',
  'guide.subtitle': 'What eats what, and what stops it.',
  'guide.close': 'Close',
  'guide.plants': 'Plants',
  'guide.zombies': 'Zombies',
  'guide.instructions':
    'Sun falls from the sky and sunflowers make more. Packets cost sun and recharge. Click a packet, then a lawn tile. Every row has one lawnmower; after it runs, a zombie that reaches the house ends the run. The shovel removes a plant and pays nothing back.',
  'guide.start': 'Start the defense',
  'guide.back': 'Back to the menu',
  'unit.sun': '{value} sun',
  'unit.totalHp': '{value} total HP',

  'plant.sunflower.name': 'Sunflower',
  'plant.sunflower.blurb': 'Makes 25 sun every 10 seconds',
  'plant.peashooter.name': 'Peashooter',
  'plant.peashooter.blurb': 'Fires a pea every 1.4 seconds',
  'plant.wallnut.name': 'Wall-nut',
  'plant.wallnut.blurb': 'Soaks up damage so others can shoot',
  'plant.snowpea.name': 'Snow Pea',
  'plant.snowpea.blurb': 'Slows zombies to half speed',
  'plant.cherrybomb.name': 'Cherry Bomb',
  'plant.cherrybomb.blurb': 'Explodes in a 3x3 area after a short fuse',
  'plant.repeater.name': 'Repeater',
  'plant.repeater.blurb': 'Fires two peas per volley',

  'zombie.normal.name': 'Zombie',
  'zombie.normal.blurb': 'Shambles in and eats whatever stands in front of it.',
  'zombie.cone.name': 'Conehead',
  'zombie.cone.blurb': 'A traffic cone soaks up 340 damage before the head is exposed.',
  'zombie.bucket.name': 'Buckethead',
  'zombie.bucket.blurb': 'A metal bucket absorbs 760 damage. Heavy, slow, stubborn.',
  'zombie.flag.name': 'Flag Zombie',
  'zombie.flag.blurb': 'Leads the big waves. Moves faster than the rest of the horde.',

  'hud.sun': 'SUN',
  'hud.shovel': 'Shovel',
  'hud.noRefund': 'No refund',
  'hud.ready': 'GET READY',
  'hud.readyIn': 'GET READY · {seconds}s',
  'hud.startWave': 'Start wave now',
  'hud.cycle': 'CYCLE {cycle}',
  'hud.wave': 'WAVE {wave} / {total}',
  'hud.secured': 'LAWN SECURED',
  'hud.overrun': 'OVERRUN',
  'hud.zombiesLeft': '{count} zombies left',
  'hud.pause': 'Pause',
  'hud.resume': 'Resume',
  'hud.sound': 'Sound',
  'hud.muted': 'Muted',
  'hud.cooldown': '{seconds}s',
  'hud.defaultInfo': 'Pick a seed packet, then click a lawn tile. Click sun to collect it.',
  'hud.shovelInfo': 'Shovel selected: click a plant to dig it up. No refund.',
  'hud.plantInfo': '{name}  ·  {cost} sun  ·  {blurb}',
  'hud.hint': '1-6 packets   ·   7 shovel   ·   Space / P pause   ·   M mute   ·   R restart',

  'pause.title': 'Paused',
  'pause.subtitle': 'The lawn holds its breath.',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart level',
  'pause.menu': 'Main menu',
  'pause.controls': 'Space or P resumes. 1-6 select a packet. 7 selects the shovel. R restarts.',

  'over.winTitle': 'Lawn secured',
  'over.winSub':
    'All ten waves are compost. The house still stands, and the sunflowers are taking a bow.',
  'over.loseTitle': 'The zombies ate your brains',
  'over.loseSub':
    'They broke through on wave {wave}. The lawnmower can only save a row once.',
  'over.stats': '{defeated} of {total} zombies stopped  ·  Wave {wave} of {waves}',
  'over.best': 'Best wave {wave}',
  'over.bestEndless': 'Best wave {wave}  ·  Cycle {cycle}',
  'over.newRecord': 'NEW RECORD — wave {wave}',
  'over.newStars': 'Best rating improved',
  'over.endlessUnlocked': 'ENDLESS UNLOCKED',
  'over.tip': 'Sunflowers pay for the whole lawn. Plant them early.',
  'over.playAgain': 'Play again',
  'over.menu': 'Main menu',

  'banner.intro': 'Zombies are coming. Plant your defenses.',
  'banner.first': 'First wave incoming!',
  'banner.huge': 'A huge wave of zombies is approaching!',
  'banner.wave': 'A wave of zombies is approaching!',
  'banner.waveN': 'Wave {wave} of {total}',
  'banner.win': 'Lawn secured!',
  'banner.cycle': 'Cycle {cycle}. They keep coming.',

  'toast.nothingToDig': 'Nothing to dig up on that tile.',
  'toast.plantRemoved': 'Plant removed. The shovel offers no refunds.',
  'toast.tileOccupied': 'That tile already has a plant.',
  'toast.recharging': '{name} is still recharging.',
  'toast.notEnoughSun': 'Not enough sun for {name}.',
  'toast.mower': 'Lawnmower deployed!',

  'lang.en': 'EN',
  'lang.zh': '中文',
} as const;

export type TranslationKey = keyof typeof EN;
export type TranslationParams = Record<string, string | number>;
export interface Message {
  key: TranslationKey;
  params?: TranslationParams;
}

const ZH: Record<TranslationKey, string> = {
  'doc.title': '后院围城：植物大战僵尸',
  'doc.canvasLabel': '后院围城游戏画布',
  'menu.plants': '植物',
  'menu.vs': '大战',
  'menu.zombies': '僵尸',
  'menu.tagline': '十波僵尸，五条草坪，还有一栋紧张到发抖的房子。',
  'menu.start': '开始防守',
  'menu.how': '玩法说明',
  'menu.soundOn': '声音开启',
  'menu.soundOff': '声音关闭',
  'menu.madeHere': '每一株植物、每一只僵尸和每一段音效都在浏览器里绘制或合成。',
  'menu.keys': '1-6 选择植物  ·  7 铲子  ·  空格暂停  ·  M 静音  ·  回车开始',
  'menu.click': '点击开始。第一次点击后才会播放声音。',
  'menu.record': '我的战绩',
  'menu.wins': '通关 · {count}',
  'menu.bestStars': '最佳评级',
  'menu.bestWave': '最佳波数 {wave}',
  'menu.endless': '无尽模式',
  'menu.endlessLocked': '无尽模式 · 通关解锁',
  'menu.endlessHint': '每循环一次：波次 +10%，僵尸生命 +8%，阳光间隔 +3%。',
  'menu.endlessLockedHint': '先通关一次白天关卡，即可解锁无尽模式。',
  'guide.title': '战地手册',
  'guide.subtitle': '谁吃谁，以及什么能挡住它。',
  'guide.close': '关闭',
  'guide.plants': '植物',
  'guide.zombies': '僵尸',
  'guide.instructions':
    '阳光会从天上落下，向日葵也会产出阳光。卡牌需要消耗阳光并有冷却。\n先点卡牌，再点草坪格子。每行有一台割草机；割草机用掉后，\n僵尸再走到房子前就会结束本局。铲子会移除植物，但不返还阳光。',
  'guide.start': '开始防守',
  'guide.back': '返回主菜单',
  'unit.sun': '{value} 阳光',
  'unit.totalHp': '总生命 {value}',

  'plant.sunflower.name': '向日葵',
  'plant.sunflower.blurb': '每 10 秒产出 25 阳光',
  'plant.peashooter.name': '豌豆射手',
  'plant.peashooter.blurb': '每 1.4 秒发射一颗豌豆',
  'plant.wallnut.name': '坚果墙',
  'plant.wallnut.blurb': '吸收伤害，保护后排输出',
  'plant.snowpea.name': '寒冰射手',
  'plant.snowpea.blurb': '让僵尸减速到一半',
  'plant.cherrybomb.name': '樱桃炸弹',
  'plant.cherrybomb.blurb': '短暂引信后在 3×3 范围爆炸',
  'plant.repeater.name': '双发射手',
  'plant.repeater.blurb': '每次齐射两发豌豆',

  'zombie.normal.name': '普通僵尸',
  'zombie.normal.blurb': '步履蹒跚，遇到什么就啃什么。',
  'zombie.cone.name': '路障僵尸',
  'zombie.cone.blurb': '路障能吸收 340 点伤害，之后才会露出头部。',
  'zombie.bucket.name': '铁桶僵尸',
  'zombie.bucket.blurb': '铁桶能吸收 760 点伤害。沉重、缓慢、固执。',
  'zombie.flag.name': '旗帜僵尸',
  'zombie.flag.blurb': '带头冲锋，比普通僵尸走得更快。',

  'hud.sun': '阳光',
  'hud.shovel': '铲子',
  'hud.noRefund': '不退款',
  'hud.ready': '准备迎战',
  'hud.readyIn': '准备迎战 · {seconds} 秒',
  'hud.startWave': '立即开波',
  'hud.cycle': '第 {cycle} 循环',
  'hud.wave': '第 {wave} / {total} 波',
  'hud.secured': '草坪守住了',
  'hud.overrun': '防线失守',
  'hud.zombiesLeft': '剩余 {count} 只僵尸',
  'hud.pause': '暂停',
  'hud.resume': '继续',
  'hud.sound': '声音',
  'hud.muted': '静音',
  'hud.cooldown': '{seconds}秒',
  'hud.defaultInfo': '先选一张植物卡牌，再点击草坪格子。点击阳光即可收集。',
  'hud.shovelInfo': '已选择铲子：点击植物将其挖掉。不返还阳光。',
  'hud.plantInfo': '{name}  ·  {cost} 阳光  ·  {blurb}',
  'hud.hint': '1-6 植物   ·   7 铲子   ·   空格 / P 暂停   ·   M 静音   ·   R 重开',

  'pause.title': '已暂停',
  'pause.subtitle': '草坪屏住了呼吸。',
  'pause.resume': '继续',
  'pause.restart': '重开本关',
  'pause.menu': '主菜单',
  'pause.controls': '空格或 P 继续。1-6 选择植物卡牌。7 选择铲子。R 重开。',

  'over.winTitle': '草坪守住了',
  'over.winSub': '十波僵尸都化作了肥料。房子依然屹立，向日葵正在鞠躬谢幕。',
  'over.loseTitle': '僵尸吃掉了你的脑子',
  'over.loseSub': '它们在第 {wave} 波突破了防线。割草机每行只能救一次。',
  'over.stats': '已阻止 {defeated} / {total} 只僵尸  ·  第 {wave} / {waves} 波',
  'over.best': '最佳波数 {wave}',
  'over.bestEndless': '最佳波数 {wave}  ·  第 {cycle} 循环',
  'over.newRecord': '新纪录：第 {wave} 波',
  'over.newStars': '最佳评级提升',
  'over.endlessUnlocked': '无尽模式已解锁',
  'over.tip': '向日葵能养活整片草坪，尽早种下它们。',
  'over.playAgain': '再来一局',
  'over.menu': '主菜单',

  'banner.intro': '僵尸来了。布置你的防线。',
  'banner.first': '第一波僵尸即将到来！',
  'banner.huge': '一大波僵尸正在接近！',
  'banner.wave': '一波僵尸正在接近！',
  'banner.waveN': '第 {wave} / {total} 波',
  'banner.win': '草坪守住了！',
  'banner.cycle': '第 {cycle} 循环。它们还会再来。',

  'toast.nothingToDig': '这个格子上没有可挖的东西。',
  'toast.plantRemoved': '植物已移除。铲子不返还阳光。',
  'toast.tileOccupied': '这个格子已经有植物了。',
  'toast.recharging': '{name} 还在冷却中。',
  'toast.notEnoughSun': '阳光不足，无法种植{name}。',
  'toast.mower': '割草机启动！',

  'lang.en': 'EN',
  'lang.zh': '中文',
};

const DICTS: Record<Lang, Record<TranslationKey, string>> = { en: EN, zh: ZH };
const listeners = new Set<() => void>();

let current: Lang = getProgress().lang;

function applyDocumentLang(): void {
  document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en';
  document.title = DICTS[current]['doc.title'];
  document.getElementById('app')?.setAttribute('aria-label', DICTS[current]['doc.canvasLabel']);
}

export function lang(): Lang {
  return current;
}

export function setLang(next: Lang): void {
  if (next === current) return;
  current = next;
  updateProgress({ lang: next });
  applyDocumentLang();
  for (const listener of [...listeners]) listener();
}

export function toggleLang(): void {
  setLang(current === 'en' ? 'zh' : 'en');
}

export function onLangChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function t(key: TranslationKey, params?: TranslationParams): string {
  const template = DICTS[current][key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

const PLANT_KEYS: Record<PlantType, { name: TranslationKey; blurb: TranslationKey }> = {
  sunflower: { name: 'plant.sunflower.name', blurb: 'plant.sunflower.blurb' },
  peashooter: { name: 'plant.peashooter.name', blurb: 'plant.peashooter.blurb' },
  wallnut: { name: 'plant.wallnut.name', blurb: 'plant.wallnut.blurb' },
  snowpea: { name: 'plant.snowpea.name', blurb: 'plant.snowpea.blurb' },
  cherrybomb: { name: 'plant.cherrybomb.name', blurb: 'plant.cherrybomb.blurb' },
  repeater: { name: 'plant.repeater.name', blurb: 'plant.repeater.blurb' },
};

const ZOMBIE_KEYS: Record<ZombieType, { name: TranslationKey; blurb: TranslationKey }> = {
  normal: { name: 'zombie.normal.name', blurb: 'zombie.normal.blurb' },
  cone: { name: 'zombie.cone.name', blurb: 'zombie.cone.blurb' },
  bucket: { name: 'zombie.bucket.name', blurb: 'zombie.bucket.blurb' },
  flag: { name: 'zombie.flag.name', blurb: 'zombie.flag.blurb' },
};

export function plantName(type: PlantType): string {
  return t(PLANT_KEYS[type].name);
}

export function plantBlurb(type: PlantType): string {
  return t(PLANT_KEYS[type].blurb);
}

export function zombieName(type: ZombieType): string {
  return t(ZOMBIE_KEYS[type].name);
}

export function zombieBlurb(type: ZombieType): string {
  return t(ZOMBIE_KEYS[type].blurb);
}

export function message(key: TranslationKey, params?: TranslationParams): Message {
  return { key, params };
}

export function renderMessage(entry: Message): string {
  const params = { ...entry.params };
  if (typeof params.plant === 'string') {
    params.name = plantName(params.plant as PlantType);
  }
  return t(entry.key, params);
}

applyDocumentLang();
