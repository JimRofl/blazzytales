export type Language = 'en' | 'ru';

export function detectDeviceLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en';
  const primary =
    (typeof navigator.language === 'string' && navigator.language.trim()) ||
    (Array.isArray(navigator.languages)
      ? navigator.languages.find((l) => typeof l === 'string' && l.trim().length > 0)?.trim()
      : undefined);
  if (primary && /^ru(?:[-_]|$)/i.test(primary)) {
    return 'ru';
  }
  return 'en';
}

export interface EpisodeDef {
  id: number;
  title: { en: string; ru: string };
  bossName: { en: string; ru: string };
  bossNormalKey: string;
  bossDefeatedKey: string;
  legacyNormalMargin?: boolean;
}

export const EPISODES: EpisodeDef[] = [
  {
    id: 1,
    title: { en: '1: Dark Forest', ru: '1: Чернолесье' },
    bossName: { en: 'Thunderhorn', ru: 'Гаврюша' },
    bossNormalKey: 'selector_guardian',
    bossDefeatedKey: 'selector_guardian_defeated',
    legacyNormalMargin: true,
  },
  {
    id: 2,
    title: { en: '2: Bearblaze', ru: '2: Полосатая опасность' },
    bossName: { en: 'Bearblaze', ru: 'Михасик' },
    bossNormalKey: 'selector_boss_ep2',
    bossDefeatedKey: 'selector_boss_ep2_defeated',
  },
  {
    id: 3,
    title: { en: '3: Shellking', ru: '3: Водный путь' },
    bossName: { en: 'Shellking', ru: 'Тортилыч' },
    bossNormalKey: 'selector_boss_ep3',
    bossDefeatedKey: 'selector_boss_ep3_defeated',
  },
  {
    id: 4,
    title: { en: '4: Flufftail', ru: '4: С ветки на ветку' },
    bossName: { en: 'Flufftail', ru: 'Беляшик' },
    bossNormalKey: 'selector_boss_ep4',
    bossDefeatedKey: 'selector_boss_ep4_defeated',
  },
  {
    id: 5,
    title: { en: '5: Alpacore', ru: '5: По колено в снегу' },
    bossName: { en: 'Alpacore', ru: 'Альпачино' },
    bossNormalKey: 'selector_boss_ep5',
    bossDefeatedKey: 'selector_boss_ep5_defeated',
  },
  {
    id: 6,
    title: { en: '6: Swiftfoot', ru: '6: Бродячий Цирк' },
    bossName: { en: 'Swiftfoot', ru: 'Косой' },
    bossNormalKey: 'selector_boss_ep6',
    bossDefeatedKey: 'selector_boss_ep6_defeated',
  },
  {
    id: 7,
    title: { en: '7: Featherdash', ru: '7: Среди песков' },
    bossName: { en: 'Featherdash', ru: 'Эмочка' },
    bossNormalKey: 'selector_boss_ep7',
    bossDefeatedKey: 'selector_boss_ep7_defeated',
  },
];

export const EPISODE_COUNT = EPISODES.length;

export function getEpisodeDef(episodeIndex: number): EpisodeDef {
  const clamped = Math.max(0, Math.min(EPISODES.length - 1, Math.floor(episodeIndex)));
  return EPISODES[clamped];
}

export const LEVEL_SUBTITLES: Record<number, { en: string; ru: string }> = {
  1: { en: 'Quiet Glade', ru: 'Тихая Полянка' },
  2: { en: 'Mushroom Canopy', ru: 'Грибные кроны' },
  3: { en: 'Dragon Peak', ru: 'Вершина дракона' },
  4: { en: 'Twilight Thicket', ru: 'Сумеречная чаща' },
  5: { en: 'Emerald Canyon', ru: 'Изумрудный каньон' },
  6: { en: 'Amber Grove', ru: 'Огненная роща' },
  7: { en: 'Misty Pass', ru: 'Туманный перевал' },
  8: { en: 'Castle Outskirts', ru: 'Предместье замка' },
  9: { en: 'Mossy Ruins', ru: 'Мшистые руины' },
  10: { en: 'Whispering Spire', ru: 'Шепчущий шпиль' },
  11: { en: 'Shadow Ravine', ru: 'Теневое ущелье' },
  12: { en: 'Crystal Ascent', ru: 'Хрустальный подъём' },
  13: { en: 'Obsidian Bridge', ru: 'Обсидиановый мост' },
  14: { en: 'Citadel Steps', ru: 'Ступени цитадели' },
  15: { en: 'Thunderhorn', ru: 'Гаврюша' },
};

export interface Translations {
  gameTitle: string;
  loadingForest: string;
  menuSettings: string;
  menuStories: string;
  menuDungeon: string;
  menuCharacter: string;
  menuPlay: string;
  dungeonAssemble: string;
  dungeonOpen: string;
  dungeonEnter: string;
  dungeonClaim: string;
  dungeonComicHint: string;
  dungeonCompletedToast: string;
  dungeonSwordClaimedToast: string;
  episodeHeader: string;
  selectorOpenChest: string;
  selectorChestOpened: string;
  settingsTitle: string;
  settingsReset: string;
  settingsUnlockAll: string;
  settingsCompleteAll: string;
  settingsUnlockAllOrbs: string;
  settingsLanguageBtn: string;
  settingsFullscreenOn: string;
  settingsFullscreenOff: string;
  storiesTitle: string;
  characterUpgradeTitle: string;
  charTabFlameTitle: string;
  charTabSwordTitle: string;
  charTabBackpackTitle: string;
  charTabEyeTitle: string;
  charTabSwordEmpty: string;
  charTabSwordEmptySub: string;
  charTabBackpackEmpty: string;
  charTabBackpackEmptySub: string;
  charTabEyeEmpty: string;
  charTabEyeEmptySub: string;
  charNotEnoughCoins: string;
  charComingSoon: string;
  charComingSoonHint: string;
  charUpgradePrefix: string;
  charUpgradeMax: string;
  charReloadTitle: string;
  charRangeTitle: string;
  charSpeedTitle: string;
  charPowerTitle: string;
  charUnitSec: string;
  charUnitMeter: string;
  charUpgradeReloadDelta: (deltaSec: string) => string;
  charUpgradeRangeDelta: (deltaM: number) => string;
  charUpgradeSpeedDelta: (deltaPct: number) => string;
  charUpgradePowerDelta: (deltaPower: number) => string;
  storiesLockedToast: (required: number) => string;
  toastProgressReset: string;
  toastAllUnlocked: string;
  toastAllCompleted: string;
  toastAllOrbsUnlocked: string;
  toastLanguageChanged: string;
  hudKeyFound: string;
  hudKeyWithBoss: string;
  hudKeyNotFound: string;
  hudSoundOn: string;
  hudSoundOff: string;
  hudBack: string;
  bossName: string;
  touchMove: string;
  touchFire: string;
  touchJump: string;
  modalPausedTitle: string;
  modalPausedBody: string;
  modalPausedBtn: string;
  pauseWord: string;
  levelSettingsTitle: string;
  levelSettingsMusic: string;
  levelSettingsSfx: string;
  levelSettingsRestart: string;
  levelSettingsResume: string;
  levelSettingsSelector: string;
  levelSettingsExit: string;
  levelSettingsClose: string;
  modalClearTitle: string;
  modalBossClearTitle: string;
  modalBossDefeatSubtitle: string;
  modalClearBody: (stars: number, total: number) => string;
  modalClearBtn: string;
  modalClearSelectorBtn: string;
  modalClearNextBtn: string;
  modalFailTitle: string;
  modalFailSubtitle: string;
  modalFailSelectorBtn: string;
  modalFailRestartBtn: string;
  modalGameOverTitle: string;
  modalGameOverBody: (levelLabel: string | number) => string;
  modalGameOverBtn: string;
  modalVictoryTitle: string;
  modalVictoryBody: (levelCount: number, stars: number, total: number) => string;
  modalVictoryBtn: string;
  modalNextEpisodeBtn: string;
  modalToLevelsBtn: string;
  hintLevel1: string;
  hintBoss: string;
  popupSaved: string;
  toastCheckpoint: string;
  toastBossEngaged: string;
  toastBossDefeated: string;
  popupKeyFound: string;
  toastKeyFound: string;
  popupDefeatBoss: string;
  popupNeedKey: string;
  toastDefeatBoss: string;
  toastNeedKey: string;
  toastRespawnCheckpoint: string;
  toastRespawnStart: string;
  popupArmor: string;
  popupSecret: string;
  selectorEditorBtn: string;
  editorTitle: string;
  editorCustomLevelName: string;
  editorPlayBtn: string;
  editorBgBtn: string;
  editorSaveBtn: string;
  editorClearBtn: string;
  editorPanBtn: string;
  editorPanHint: string;
  editorReturnBtn: string;
  editorReplayBtn: string;
  editorSavedToast: string;
  editorClearedToast: string;
  editorMaxStarsToast: string;
  editorNeedSpawn: string;
  editorNeedKey: string;
  editorNeedDoor: string;
  editorToolEarth: string;
  editorToolMoving: string;
  editorToolMushroom: string;
  editorToolSpike: string;
  editorToolRock: string;
  editorToolCheckpoint: string;
  editorToolSpawn: string;
  editorToolKey: string;
  editorToolDoor: string;
  editorToolStar: string;
  editorToolHedgehog: string;
  editorToolBat: string;
  editorToolArmadillo: string;
  editorToolEchidna: string;
  editorToolEraser: string;
}

const EN: Translations = {
  gameTitle: 'Dragon Leap',
  loadingForest: 'Adventures are loading...',
  menuSettings: 'Settings',
  menuStories: 'Stories',
  menuDungeon: 'Dungeon',
  menuCharacter: 'Character',
  menuPlay: 'Play',
  dungeonAssemble: 'Assemble',
  dungeonOpen: 'Open',
  dungeonEnter: 'Enter',
  dungeonClaim: 'Claim',
  dungeonComicHint: 'Tap to continue',
  dungeonCompletedToast: 'Bas-relief restored!',
  dungeonSwordClaimedToast: 'Dragon Sword claimed!',
  episodeHeader: '1: Dark Forest',
  selectorOpenChest: 'Open chest',
  selectorChestOpened: 'Chest opened!',
  settingsTitle: 'Settings',
  settingsReset: 'Reset',
  settingsUnlockAll: 'Unlock All Levels',
  settingsCompleteAll: 'Complete ALL',
  settingsUnlockAllOrbs: 'Unlock All Orbs',
  settingsLanguageBtn: 'Language: EN',
  settingsFullscreenOn: 'Fullscreen: ON',
  settingsFullscreenOff: 'Fullscreen: OFF',
  storiesTitle: 'Stories',
  characterUpgradeTitle: 'Character Upgrade',
  charTabFlameTitle: "Dragon's Flame",
  charTabSwordTitle: 'Dragon Sword',
  charTabBackpackTitle: 'Dragon Backpack',
  charTabEyeTitle: 'Magic Amulets',
  charTabSwordEmpty: 'No Swords Found',
  charTabSwordEmptySub: "You haven't found any swords yet.",
  charTabBackpackEmpty: 'No Backpacks Found',
  charTabBackpackEmptySub: "You haven't found any backpacks yet.",
  charTabEyeEmpty: 'No Amulets Found',
  charTabEyeEmptySub: "You haven't found any amulets yet.",
  charNotEnoughCoins: 'Not enough coins',
  charComingSoon: 'Coming Soon',
  charComingSoonHint: 'New upgrades are on the way!',
  charUpgradePrefix: 'Upgrade: ',
  charUpgradeMax: 'Max',
  charReloadTitle: 'Reload Speed',
  charRangeTitle: 'Range',
  charSpeedTitle: 'Flight Speed',
  charPowerTitle: 'Attack Power',
  charUnitSec: 's',
  charUnitMeter: 'm',
  charUpgradeReloadDelta: (deltaSec) => `-${deltaSec} second`,
  charUpgradeRangeDelta: (deltaM) => `+ ${deltaM} m range`,
  charUpgradeSpeedDelta: (deltaPct) => `+ ${deltaPct} % speed`,
  charUpgradePowerDelta: (deltaPower) => `+ ${deltaPower} power`,
  storiesLockedToast: (required) => `Collect ${required} stars to unlock!`,
  toastProgressReset: 'Progress reset!',
  toastAllUnlocked: 'All levels unlocked!',
  toastAllCompleted: 'All episodes completed!',
  toastAllOrbsUnlocked: 'All magic orbs unlocked!',
  toastLanguageChanged: 'Language: English',
  hudKeyFound: 'Key found! To the door!',
  hudKeyWithBoss: 'Guardian has the key!',
  hudKeyNotFound: 'Key not found',
  hudSoundOn: 'SOUND: ♪',
  hudSoundOff: 'SOUND: ×',
  hudBack: 'BACK',
  bossName: 'Thunderhorn',
  touchMove: 'MOVE',
  touchFire: 'FIRE',
  touchJump: 'JUMP',
  modalPausedTitle: 'PAUSED',
  modalPausedBody: 'Taking a quick rest in the glade!',
  modalPausedBtn: 'RESUME',
  pauseWord: 'Pause',
  levelSettingsTitle: 'Settings',
  levelSettingsMusic: 'Music',
  levelSettingsSfx: 'Sound',
  levelSettingsRestart: 'Restart',
  levelSettingsResume: 'Resume',
  levelSettingsSelector: 'Selector',
  levelSettingsExit: 'Exit',
  levelSettingsClose: 'Close',
  modalClearTitle: 'Level Complete',
  modalBossClearTitle: 'Victory',
  modalBossDefeatSubtitle: 'Boss Defeat',
  modalClearBody: (stars, total) => `Stars: ${stars}/${total}`,
  modalClearBtn: 'NEXT',
  modalClearSelectorBtn: 'Selector',
  modalClearNextBtn: 'Next Level',
  modalFailTitle: 'Level Failed',
  modalFailSubtitle: 'Out of Lives',
  modalFailSelectorBtn: 'Selector',
  modalFailRestartBtn: 'Restart',
  modalGameOverTitle: 'GAME OVER',
  modalGameOverBody: (levelLabel) => `All hearts lost!\nRestarting Level ${levelLabel}.`,
  modalGameOverBtn: 'RETRY',
  modalVictoryTitle: 'VICTORY!',
  modalVictoryBody: (levelCount, stars, total) =>
    `The Fierce Guardian is defeated!\nAll ${levelCount} levels completed!\nStars: ${stars}/${total}`,
  modalVictoryBtn: 'PLAY AGAIN',
  modalNextEpisodeBtn: 'PLAY NEXT',
  modalToLevelsBtn: 'LEVEL SELECTOR',
  hintLevel1: '←/→ or A/D: move   Space/W/↑: jump\nF / Shift / X: breathe fire',
  hintBoss: 'Jump onto the arena to start the fight!\nFlame: F / Shift / X',
  popupSaved: 'Saved!',
  toastCheckpoint: 'Checkpoint activated!',
  toastBossEngaged: 'The Fierce Guardian enters the fight!',
  toastBossDefeated: 'Fierce Guardian defeated! Grab the key!',
  popupKeyFound: 'Key found!',
  toastKeyFound: 'Key found! Run to the door!',
  popupDefeatBoss: 'Defeat Guardian!',
  popupNeedKey: 'Need the key!',
  toastDefeatBoss: 'Defeat the Fierce Guardian to get the key!',
  toastNeedKey: 'Find the golden key first!',
  toastRespawnCheckpoint: 'Back to checkpoint!',
  toastRespawnStart: 'Oops! Try again!',
  popupArmor: 'ARMOR!',
  popupSecret: 'Secret!',
  selectorEditorBtn: 'Editor',
  editorTitle: 'Level Editor',
  editorCustomLevelName: 'Custom Level',
  editorPlayBtn: 'Test',
  editorBgBtn: 'BG',
  editorSaveBtn: 'Save',
  editorClearBtn: 'Clear',
  editorPanBtn: 'Pan',
  editorPanHint: 'Drag to pan camera',
  editorReturnBtn: 'Editor',
  editorReplayBtn: 'Replay',
  editorSavedToast: 'Level saved!',
  editorClearedToast: 'Workspace cleared!',
  editorMaxStarsToast: 'Max 3 stars — oldest moved',
  editorNeedSpawn: 'Place Dragon spawn first!',
  editorNeedKey: 'Place the golden key!',
  editorNeedDoor: 'Place the exit door!',
  editorToolEarth: 'Earth Block',
  editorToolMoving: 'Moving Platform',
  editorToolMushroom: 'Bouncing Mushroom',
  editorToolSpike: 'Retractable Spikes',
  editorToolRock: 'Falling Rock',
  editorToolCheckpoint: 'Checkpoint Flag',
  editorToolSpawn: 'Dragon Spawn (1)',
  editorToolKey: 'Golden Key (1)',
  editorToolDoor: 'Exit Door (1)',
  editorToolStar: 'Star (max 3)',
  editorToolHedgehog: 'Hedgehog',
  editorToolBat: 'Bat',
  editorToolArmadillo: 'Armadillo',
  editorToolEchidna: 'Echidna',
  editorToolEraser: 'Eraser',
};

const RU: Translations = {
  gameTitle: 'Dragon Leap',
  loadingForest: 'Приключения загружаются',
  menuSettings: 'Настройки',
  menuStories: 'Истории',
  menuDungeon: 'Подземелье',
  menuCharacter: 'Персонаж',
  menuPlay: 'Играть',
  dungeonAssemble: 'Собрать',
  dungeonOpen: 'Открыть',
  dungeonEnter: 'Войти',
  dungeonClaim: 'Забрать',
  dungeonComicHint: 'Нажми, чтобы продолжить',
  dungeonCompletedToast: 'Барельеф восстановлен!',
  dungeonSwordClaimedToast: 'Драконий меч получен!',
  episodeHeader: '1: Чернолесье',
  selectorOpenChest: 'Открыть сундук',
  selectorChestOpened: 'Сундук открыт!',
  settingsTitle: 'Настройки',
  settingsReset: 'Обнуление',
  settingsUnlockAll: 'Открыть все уровни',
  settingsCompleteAll: 'Завершить все',
  settingsUnlockAllOrbs: 'Открыть все шары',
  settingsLanguageBtn: 'Язык: RU',
  settingsFullscreenOn: 'Полный экран: ВКЛ',
  settingsFullscreenOff: 'Полный экран: ВЫКЛ',
  storiesTitle: 'Истории',
  characterUpgradeTitle: 'Прокачка персонажа',
  charTabFlameTitle: 'Драконье Пламя',
  charTabSwordTitle: 'Драконий Меч',
  charTabBackpackTitle: 'Драконий рюкзак',
  charTabEyeTitle: 'Магические Амулеты',
  charTabSwordEmpty: 'Мечи не найдены',
  charTabSwordEmptySub: 'Вы ещё не нашли ни одного меча.',
  charTabBackpackEmpty: 'Рюкзаки не найдены',
  charTabBackpackEmptySub: 'Вы ещё не нашли ни одного рюкзака.',
  charTabEyeEmpty: 'Амулеты не найдены',
  charTabEyeEmptySub: 'Вы ещё не нашли ни одного амулета.',
  charNotEnoughCoins: 'У вас недостаточно монет',
  charComingSoon: 'Скоро',
  charComingSoonHint: 'Новые улучшения появятся совсем скоро!',
  charUpgradePrefix: 'Улучшение: ',
  charUpgradeMax: 'Max',
  charReloadTitle: 'Скорость перезарядки пламени',
  charRangeTitle: 'Дальность полёта пламени',
  charSpeedTitle: 'Скорость полёта пламени',
  charPowerTitle: 'Сила атаки пламени',
  charUnitSec: 's',
  charUnitMeter: 'm',
  charUpgradeReloadDelta: (deltaSec) => `-${deltaSec.replace('.', ',')} секунды`,
  charUpgradeRangeDelta: (deltaM) => `+ ${deltaM} м дальности`,
  charUpgradeSpeedDelta: (deltaPct) => `+ ${deltaPct} % скорости`,
  charUpgradePowerDelta: (deltaPower) => `+ ${deltaPower} сила`,
  storiesLockedToast: (required) => `Собери ${required} звёзд, чтобы открыть!`,
  toastProgressReset: 'Прогресс сброшен!',
  toastAllUnlocked: 'Все уровни открыты!',
  toastAllCompleted: 'Все эпизоды пройдены!',
  toastAllOrbsUnlocked: 'Все магические шары открыты!',
  toastLanguageChanged: 'Язык: Русский',
  hudKeyFound: 'Ключ найден! К двери!',
  hudKeyWithBoss: 'Ключ у Стража!',
  hudKeyNotFound: 'Ключ не найден',
  hudSoundOn: 'ЗВУК: ♪',
  hudSoundOff: 'ЗВУК: ×',
  hudBack: 'НАЗАД',
  bossName: 'Гаврюша',
  touchMove: 'ДВИЖЕНИЕ',
  touchFire: 'ОГОНЬ',
  touchJump: 'ПРЫЖОК',
  modalPausedTitle: 'ПАУЗА',
  modalPausedBody: 'Передохнём на полянке!',
  modalPausedBtn: 'ПРОДОЛЖИТЬ',
  pauseWord: 'Пауза',
  levelSettingsTitle: 'Настройки',
  levelSettingsMusic: 'Музыка',
  levelSettingsSfx: 'Звуки',
  levelSettingsRestart: 'Заново',
  levelSettingsResume: 'Продолжить',
  levelSettingsSelector: 'Выбор уровней',
  levelSettingsExit: 'Выйти',
  levelSettingsClose: 'Закрыть',
  modalClearTitle: 'Уровень пройден',
  modalBossClearTitle: 'Победа',
  modalBossDefeatSubtitle: 'Босс повержен',
  modalClearBody: (stars, total) => `Звёзды: ${stars}/${total}`,
  modalClearBtn: 'ДАЛЕЕ',
  modalClearSelectorBtn: 'Селектор',
  modalClearNextBtn: 'Дальше',
  modalFailTitle: 'Уровень провален',
  modalFailSubtitle: 'Закончились жизни',
  modalFailSelectorBtn: 'Селектор',
  modalFailRestartBtn: 'Заново',
  modalGameOverTitle: 'ПОРАЖЕНИЕ',
  modalGameOverBody: (levelLabel) =>
    `Герой потерял все сердца!\nНачинаем уровень ${levelLabel} заново.`,
  modalGameOverBtn: 'ЗАНОВО',
  modalVictoryTitle: 'ПОБЕДА!',
  modalVictoryBody: (levelCount, stars, total) =>
    `Грозный Страж повержен!\nВсе ${levelCount} уровней пройдены!\nЗвёзды: ${stars}/${total}`,
  modalVictoryBtn: 'ИГРАТЬ СНОВА',
  modalNextEpisodeBtn: 'ИГРАТЬ ДАЛЬШЕ',
  modalToLevelsBtn: 'К УРОВНЯМ',
  hintLevel1: '←/→ или A/D: шаг   Пробел/W/↑: прыжок\nF / Shift / X: выдохнуть пламя',
  hintBoss: 'Перепрыгни на арену, чтобы начать бой!\nПламя: F / Shift / X',
  popupSaved: 'Сохранено!',
  toastCheckpoint: 'Точка сохранения активирована!',
  toastBossEngaged: 'Грозный Страж вступает в бой!',
  toastBossDefeated: 'Грозный Страж повержен! Забери ключ!',
  popupKeyFound: 'Ключ найден!',
  toastKeyFound: 'Ключ найден! Беги к двери!',
  popupDefeatBoss: 'Победи Стража!',
  popupNeedKey: 'Нужен ключ!',
  toastDefeatBoss: 'Победи Грозного Стража, чтобы получить ключ!',
  toastNeedKey: 'Сначала найди золотой ключ!',
  toastRespawnCheckpoint: 'Возвращение к флажку!',
  toastRespawnStart: 'Ой! Попробуй ещё раз!',
  popupArmor: 'БРОНЯ!',
  popupSecret: 'Секрет!',
  selectorEditorBtn: 'Редактор',
  editorTitle: 'Конструктор уровней',
  editorCustomLevelName: 'Свой уровень',
  editorPlayBtn: 'Играть',
  editorBgBtn: 'Фон',
  editorSaveBtn: 'Сохранить',
  editorClearBtn: 'Очистить',
  editorPanBtn: 'Камера',
  editorPanHint: 'Тяни для прокрутки',
  editorReturnBtn: 'Редактор',
  editorReplayBtn: 'Заново',
  editorSavedToast: 'Уровень сохранён!',
  editorClearedToast: 'Поле очищено!',
  editorMaxStarsToast: 'Максимум 3 звезды — старая заменена',
  editorNeedSpawn: 'Поставь старт дракона!',
  editorNeedKey: 'Поставь золотой ключ!',
  editorNeedDoor: 'Поставь выходную дверь!',
  editorToolEarth: 'Блок земли',
  editorToolMoving: 'Движущаяся платформа',
  editorToolMushroom: 'Прыгучий гриб',
  editorToolSpike: 'Выдвижные шипы',
  editorToolRock: 'Падающий камень',
  editorToolCheckpoint: 'Флажок сохранения',
  editorToolSpawn: 'Старт дракона (1)',
  editorToolKey: 'Золотой ключ (1)',
  editorToolDoor: 'Выходная дверь (1)',
  editorToolStar: 'Звезда (до 3)',
  editorToolHedgehog: 'Ёжик',
  editorToolBat: 'Летучая мышь',
  editorToolArmadillo: 'Броненосец',
  editorToolEchidna: 'Ехидна',
  editorToolEraser: 'Ластик',
};

export function getTranslations(lang: Language): Translations {
  return lang === 'ru' ? RU : EN;
}

const EPISODE_LEVEL_SUBTITLES: Record<string, { en: string; ru: string }> = {
  '2-1': { en: 'Stone Labyrinth', ru: 'Каменный лабиринт' },
  '2-2': { en: 'Ancient Citadel', ru: 'Древняя цитадель' },
  '2-3': { en: 'Forest Ruins', ru: 'Лесные руины' },
};

export function getLevelName(levelId: number, lang: Language, episodeNum = 1): string {
  const code = `${episodeNum}-${levelId}`;
  if (levelId === 15) {
    const epDef = getEpisodeDef(episodeNum - 1);
    return `${code} ${epDef.bossName[lang]}`;
  }
  const epEntry = EPISODE_LEVEL_SUBTITLES[code];
  if (epEntry) return `${code} ${epEntry[lang]}`;
  const entry = LEVEL_SUBTITLES[levelId];
  if (!entry) return lang === 'ru' ? `Уровень ${code}` : `Level ${code}`;
  return `${code} ${entry[lang]}`;
}

export function getLevelIntroLines(
  levelId: number,
  lang: Language,
  episodeNum = 1
): { line1: string; line2: string } {
  const code = `${episodeNum}-${levelId}`;
  const title =
    levelId === 15
      ? getEpisodeDef(episodeNum - 1).bossName[lang]
      : EPISODE_LEVEL_SUBTITLES[code]?.[lang] ?? LEVEL_SUBTITLES[levelId]?.[lang] ?? '';
  return {
    line1: lang === 'ru' ? `Уровень ${code}` : `Level ${code}`,
    line2: title,
  };
}

export function countStarMaskBits(mask: number): number {
  let count = 0;
  let m = mask & 0b111;
  while (m > 0) {
    count += m & 1;
    m >>= 1;
  }
  return count;
}
