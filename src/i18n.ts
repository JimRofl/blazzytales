export type Language = 'en' | 'ru';

export const LEVEL_NAMES: Record<number, { en: string; ru: string }> = {
  1: { en: '1-1 Quiet Glade', ru: '1-1 Тихая полянка' },
  2: { en: '1-2 Mushroom Canopy', ru: '1-2 Грибные кроны' },
  3: { en: '1-3 Dragon Peak', ru: '1-3 Вершина дракона' },
  4: { en: '1-4 Twilight Thicket', ru: '1-4 Сумеречная чаща' },
  5: { en: '1-5 Emerald Canyon', ru: '1-5 Изумрудный каньон' },
  6: { en: '1-6 Amber Grove', ru: '1-6 Огненная роща' },
  7: { en: '1-7 Misty Pass', ru: '1-7 Туманный перевал' },
  8: { en: '1-8 Castle Outskirts', ru: '1-8 Предместье замка' },
  9: { en: '1-9 Fierce Guardian', ru: '1-9 Грозный Страж' },
};

export interface Translations {
  gameTitle: string;
  loadingForest: string;
  menuSettings: string;
  menuStories: string;
  menuCharacter: string;
  menuPlay: string;
  episodeHeader: string;
  settingsTitle: string;
  settingsReset: string;
  settingsUnlockAll: string;
  settingsLanguageBtn: string;
  toastProgressReset: string;
  toastAllUnlocked: string;
  toastLanguageChanged: string;
  hudScore: (score: number) => string;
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
  modalClearTitle: string;
  modalClearBody: (bonus: number, score: number, stars: number, total: number) => string;
  modalClearBtn: string;
  modalGameOverTitle: string;
  modalGameOverBody: (levelNum: number, score: number, highScore: number) => string;
  modalGameOverBtn: string;
  modalVictoryTitle: string;
  modalVictoryBody: (levelCount: number, score: number, stars: number, total: number, highScore: number) => string;
  modalVictoryBtn: string;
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
}

const EN: Translations = {
  gameTitle: 'Dragon Leap',
  loadingForest: 'Adventures are loading...',
  menuSettings: 'Settings',
  menuStories: 'Stories',
  menuCharacter: 'Character',
  menuPlay: 'Play',
  episodeHeader: 'Episode 1: Dark Forest',
  settingsTitle: 'Settings',
  settingsReset: 'Reset',
  settingsUnlockAll: 'Unlock All Levels',
  settingsLanguageBtn: 'Language: EN',
  toastProgressReset: 'Progress reset!',
  toastAllUnlocked: 'All levels unlocked!',
  toastLanguageChanged: 'Language: English',
  hudScore: (score) => `Score: ${score}`,
  hudKeyFound: 'Key found! To the door!',
  hudKeyWithBoss: 'Guardian has the key!',
  hudKeyNotFound: 'Key not found',
  hudSoundOn: 'SOUND: ♪',
  hudSoundOff: 'SOUND: ×',
  hudBack: 'BACK',
  bossName: 'Fierce Guardian',
  touchMove: 'MOVE',
  touchFire: 'FIRE',
  touchJump: 'JUMP',
  modalPausedTitle: 'PAUSED',
  modalPausedBody: 'Taking a quick rest in the glade!',
  modalPausedBtn: 'RESUME',
  modalClearTitle: 'LEVEL CLEAR!',
  modalClearBody: (bonus, score, stars, total) =>
    `Level bonus: +${bonus}\nScore: ${score}   •   Stars: ${stars}/${total}`,
  modalClearBtn: 'NEXT',
  modalGameOverTitle: 'GAME OVER',
  modalGameOverBody: (levelNum, score, highScore) =>
    `All hearts lost!\nRestarting Level ${levelNum}.\nScore: ${score}   •   Best: ${highScore}`,
  modalGameOverBtn: 'RETRY',
  modalVictoryTitle: 'VICTORY!',
  modalVictoryBody: (levelCount, score, stars, total, highScore) =>
    `The Fierce Guardian is defeated!\nAll ${levelCount} levels completed!\nScore: ${score}  •  Stars: ${stars}/${total}  •  Best: ${highScore}`,
  modalVictoryBtn: 'PLAY AGAIN',
  modalToLevelsBtn: 'LEVELS',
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
};

const RU: Translations = {
  gameTitle: 'Прыг-Дракоша',
  loadingForest: 'Приключения загружаются',
  menuSettings: 'Настройки',
  menuStories: 'Истории',
  menuCharacter: 'Персонаж',
  menuPlay: 'Играть',
  episodeHeader: 'Эпизод 1: Тёмный лес',
  settingsTitle: 'Настройки',
  settingsReset: 'Обнуление',
  settingsUnlockAll: 'Открыть все уровни',
  settingsLanguageBtn: 'Язык: RU',
  toastProgressReset: 'Прогресс сброшен!',
  toastAllUnlocked: 'Все уровни открыты!',
  toastLanguageChanged: 'Язык: Русский',
  hudScore: (score) => `Очки: ${score}`,
  hudKeyFound: 'Ключ найден! К двери!',
  hudKeyWithBoss: 'Ключ у Стража!',
  hudKeyNotFound: 'Ключ не найден',
  hudSoundOn: 'ЗВУК: ♪',
  hudSoundOff: 'ЗВУК: ×',
  hudBack: 'НАЗАД',
  bossName: 'Грозный Страж',
  touchMove: 'ДВИЖЕНИЕ',
  touchFire: 'ОГОНЬ',
  touchJump: 'ПРЫЖОК',
  modalPausedTitle: 'ПАУЗА',
  modalPausedBody: 'Передохнём на полянке!',
  modalPausedBtn: 'ПРОДОЛЖИТЬ',
  modalClearTitle: 'УРОВЕНЬ ПРОЙДЕН!',
  modalClearBody: (bonus, score, stars, total) =>
    `Бонус уровня: +${bonus}\nОчки: ${score}   •   Звёзды: ${stars}/${total}`,
  modalClearBtn: 'ДАЛЕЕ',
  modalGameOverTitle: 'ПОРАЖЕНИЕ',
  modalGameOverBody: (levelNum, score, highScore) =>
    `Дракоша потерял все сердца!\nНачинаем уровень ${levelNum} заново.\nСчёт: ${score}   •   Рекорд: ${highScore}`,
  modalGameOverBtn: 'ЗАНОВО',
  modalVictoryTitle: 'ПОБЕДА!',
  modalVictoryBody: (levelCount, score, stars, total, highScore) =>
    `Грозный Страж повержен!\nДракоша прошёл все ${levelCount} уровней!\nОчки: ${score}  •  Звёзды: ${stars}/${total}  •  Рекорд: ${highScore}`,
  modalVictoryBtn: 'ИГРАТЬ СНОВА',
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
};

export function getTranslations(lang: Language): Translations {
  return lang === 'ru' ? RU : EN;
}

export function getLevelName(levelId: number, lang: Language): string {
  const entry = LEVEL_NAMES[levelId];
  if (!entry) return lang === 'ru' ? `Уровень ${levelId}` : `Level ${levelId}`;
  return entry[lang];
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
