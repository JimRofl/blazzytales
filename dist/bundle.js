"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // phaser-global:phaser-global
  var require_phaser_global = __commonJS({
    "phaser-global:phaser-global"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global());

  // src/fontLayout.ts
  var sizes = /* @__PURE__ */ new WeakMap();
  var measureContext = null;
  function fitReplacementFont(text) {
    if (!text.style.fontFamily.includes("Baloo Cyrillic")) return;
    if (!document.fonts.check("700 24px 'Balsamiq Layout Reference'") || !document.fonts.check("400 24px 'Baloo Cyrillic'")) return;
    if (!measureContext) measureContext = document.createElement("canvas").getContext("2d");
    if (!measureContext) return;
    const previous = sizes.get(text);
    const currentSize = parseFloat(String(text.style.fontSize));
    const requested = previous && previous.applied === currentSize ? previous.requested : currentSize;
    const lines = String(text.text).split("\n");
    const measure = (family) => {
      const weight = family === "Balsamiq Layout Reference" ? "700" : "400";
      measureContext.font = `${weight} ${requested}px '${family}'`;
      const width = Math.max(0, ...lines.map((line) => measureContext.measureText(line).width));
      const height = Math.max(0, ...lines.map((line) => {
        const metrics = measureContext.measureText(line || "Mg\u0414\u0440\u0443");
        return metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      }));
      return { width, height };
    };
    const old = measure("Balsamiq Layout Reference");
    const replacement = measure("Baloo Cyrillic");
    const ratio = Math.min(
      replacement.width ? old.width / replacement.width : 1,
      replacement.height ? old.height / replacement.height : 1
    );
    const applied = Math.max(1, Math.floor(requested * ratio * 100) / 100);
    text.style.fontSize = applied;
    sizes.set(text, { requested, applied });
  }

  // src/display.ts
  var MAX_RENDER_DPR = 3;
  var currentDpr = 1;
  var logicalWidth = 1280;
  var logicalHeight = 720;
  function computeRenderDpr() {
    if (typeof window === "undefined") return 1;
    return Math.min(Math.max(window.devicePixelRatio || 1, 1), MAX_RENDER_DPR);
  }
  function getRenderDpr() {
    return currentDpr;
  }
  function getTextResolution() {
    return Math.max(2, Math.ceil(currentDpr));
  }
  function setDisplayMetrics(cssW, cssH, dpr) {
    logicalWidth = Math.max(1, Math.round(cssW));
    logicalHeight = Math.max(1, Math.round(cssH));
    currentDpr = Math.min(Math.max(dpr || 1, 1), MAX_RENDER_DPR);
  }
  function getLogicalSize(scene) {
    const dpr = currentDpr || 1;
    const width = logicalWidth > 0 ? logicalWidth : Math.max(1, Math.round(scene.scale.width / dpr));
    const height = logicalHeight > 0 ? logicalHeight : Math.max(1, Math.round(scene.scale.height / dpr));
    return { width, height, dpr };
  }
  function syncUiCamera(scene) {
    const { width, height, dpr } = getLogicalSize(scene);
    const cam = scene.cameras.main;
    if (cam) {
      cam.setZoom(dpr);
      cam.centerOn(width * 0.5, height * 0.5);
    }
    return { width, height, dpr };
  }
  var BG_SAFE_WIDTH = 1920;
  var BG_SAFE_HEIGHT = 1080;
  function computeSafeZoneCoverScale(vw, vh, imgW, imgH) {
    const safeImgW = Math.max(1, imgW);
    const safeImgH = Math.max(1, imgH);
    const coverScale = Math.max(vw / safeImgW, vh / safeImgH);
    if (safeImgW > BG_SAFE_WIDTH && safeImgH > BG_SAFE_HEIGHT) {
      const safeContainScale = Math.min(vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
      return Math.max(coverScale, safeContainScale);
    }
    return coverScale;
  }
  function getViewportSafeInsets() {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return { top: 0, right: 0, bottom: 0, left: 0 };
    }
    const style = window.getComputedStyle(document.documentElement);
    const parse = (prop) => {
      const val = parseFloat(style.getPropertyValue(prop));
      return Number.isFinite(val) && val > 0 ? val : 0;
    };
    return {
      top: parse("--sat"),
      right: parse("--sar"),
      bottom: parse("--sab"),
      left: parse("--sal")
    };
  }

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global());

  // src/i18n.ts
  function detectDeviceLanguage() {
    if (typeof navigator === "undefined") return "en";
    const primary = typeof navigator.language === "string" && navigator.language.trim() || (Array.isArray(navigator.languages) ? navigator.languages.find((l) => typeof l === "string" && l.trim().length > 0)?.trim() : void 0);
    if (primary && /^ru(?:[-_]|$)/i.test(primary)) {
      return "ru";
    }
    return "en";
  }
  var EPISODES = [
    {
      id: 1,
      title: { en: "1: Dark Forest", ru: "1: \u0427\u0435\u0440\u043D\u043E\u043B\u0435\u0441\u044C\u0435" },
      bossName: { en: "Thunderhorn", ru: "\u0413\u0430\u0432\u0440\u044E\u0448\u0430" },
      bossNormalKey: "selector_guardian",
      bossDefeatedKey: "selector_guardian_defeated",
      legacyNormalMargin: true
    },
    {
      id: 2,
      title: { en: "2: Bearblaze", ru: "2: \u041F\u043E\u043B\u043E\u0441\u0430\u0442\u0430\u044F \u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C" },
      bossName: { en: "Bearblaze", ru: "\u041C\u0438\u0445\u0430\u0441\u0438\u043A" },
      bossNormalKey: "selector_boss_ep2",
      bossDefeatedKey: "selector_boss_ep2_defeated"
    },
    {
      id: 3,
      title: { en: "3: Shellking", ru: "3: \u0412\u043E\u0434\u043D\u044B\u0439 \u043F\u0443\u0442\u044C" },
      bossName: { en: "Shellking", ru: "\u0422\u043E\u0440\u0442\u0438\u043B\u044B\u0447" },
      bossNormalKey: "selector_boss_ep3",
      bossDefeatedKey: "selector_boss_ep3_defeated"
    },
    {
      id: 4,
      title: { en: "4: Flufftail", ru: "4: \u0421 \u0432\u0435\u0442\u043A\u0438 \u043D\u0430 \u0432\u0435\u0442\u043A\u0443" },
      bossName: { en: "Flufftail", ru: "\u0411\u0435\u043B\u044F\u0448\u0438\u043A" },
      bossNormalKey: "selector_boss_ep4",
      bossDefeatedKey: "selector_boss_ep4_defeated"
    },
    {
      id: 5,
      title: { en: "5: Alpacore", ru: "5: \u041F\u043E \u043A\u043E\u043B\u0435\u043D\u043E \u0432 \u0441\u043D\u0435\u0433\u0443" },
      bossName: { en: "Alpacore", ru: "\u0410\u043B\u044C\u043F\u0430\u0447\u0438\u043D\u043E" },
      bossNormalKey: "selector_boss_ep5",
      bossDefeatedKey: "selector_boss_ep5_defeated"
    },
    {
      id: 6,
      title: { en: "6: Swiftfoot", ru: "6: \u0411\u0440\u043E\u0434\u044F\u0447\u0438\u0439 \u0426\u0438\u0440\u043A" },
      bossName: { en: "Swiftfoot", ru: "\u041A\u043E\u0441\u043E\u0439" },
      bossNormalKey: "selector_boss_ep6",
      bossDefeatedKey: "selector_boss_ep6_defeated"
    },
    {
      id: 7,
      title: { en: "7: Featherdash", ru: "7: \u0421\u0440\u0435\u0434\u0438 \u043F\u0435\u0441\u043A\u043E\u0432" },
      bossName: { en: "Featherdash", ru: "\u042D\u043C\u043E\u0447\u043A\u0430" },
      bossNormalKey: "selector_boss_ep7",
      bossDefeatedKey: "selector_boss_ep7_defeated"
    }
  ];
  var EPISODE_COUNT = EPISODES.length;
  function getEpisodeDef(episodeIndex) {
    const clamped = Math.max(0, Math.min(EPISODES.length - 1, Math.floor(episodeIndex)));
    return EPISODES[clamped];
  }
  var LEVEL_SUBTITLES = {
    1: { en: "Quiet Glade", ru: "\u0422\u0438\u0445\u0430\u044F \u041F\u043E\u043B\u044F\u043D\u043A\u0430" },
    2: { en: "Mushroom Canopy", ru: "\u0413\u0440\u0438\u0431\u043D\u044B\u0435 \u043A\u0440\u043E\u043D\u044B" },
    3: { en: "Dragon Peak", ru: "\u0412\u0435\u0440\u0448\u0438\u043D\u0430 \u0434\u0440\u0430\u043A\u043E\u043D\u0430" },
    4: { en: "Twilight Thicket", ru: "\u0421\u0443\u043C\u0435\u0440\u0435\u0447\u043D\u0430\u044F \u0447\u0430\u0449\u0430" },
    5: { en: "Emerald Canyon", ru: "\u0418\u0437\u0443\u043C\u0440\u0443\u0434\u043D\u044B\u0439 \u043A\u0430\u043D\u044C\u043E\u043D" },
    6: { en: "Amber Grove", ru: "\u041E\u0433\u043D\u0435\u043D\u043D\u0430\u044F \u0440\u043E\u0449\u0430" },
    7: { en: "Misty Pass", ru: "\u0422\u0443\u043C\u0430\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u0430\u043B" },
    8: { en: "Castle Outskirts", ru: "\u041F\u0440\u0435\u0434\u043C\u0435\u0441\u0442\u044C\u0435 \u0437\u0430\u043C\u043A\u0430" },
    9: { en: "Mossy Ruins", ru: "\u041C\u0448\u0438\u0441\u0442\u044B\u0435 \u0440\u0443\u0438\u043D\u044B" },
    10: { en: "Whispering Spire", ru: "\u0428\u0435\u043F\u0447\u0443\u0449\u0438\u0439 \u0448\u043F\u0438\u043B\u044C" },
    11: { en: "Shadow Ravine", ru: "\u0422\u0435\u043D\u0435\u0432\u043E\u0435 \u0443\u0449\u0435\u043B\u044C\u0435" },
    12: { en: "Crystal Ascent", ru: "\u0425\u0440\u0443\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0439 \u043F\u043E\u0434\u044A\u0451\u043C" },
    13: { en: "Obsidian Bridge", ru: "\u041E\u0431\u0441\u0438\u0434\u0438\u0430\u043D\u043E\u0432\u044B\u0439 \u043C\u043E\u0441\u0442" },
    14: { en: "Citadel Steps", ru: "\u0421\u0442\u0443\u043F\u0435\u043D\u0438 \u0446\u0438\u0442\u0430\u0434\u0435\u043B\u0438" },
    15: { en: "Thunderhorn", ru: "\u0413\u0430\u0432\u0440\u044E\u0448\u0430" }
  };
  var EN = {
    gameTitle: "Dragon Leap",
    loadingForest: "Adventures are loading...",
    menuSettings: "Settings",
    menuStories: "Stories",
    menuCharacter: "Character",
    menuPlay: "Play",
    episodeHeader: "1: Dark Forest",
    selectorOpenChest: "Open chest",
    selectorChestOpened: "Chest opened!",
    settingsTitle: "Settings",
    settingsReset: "Reset",
    settingsUnlockAll: "Unlock All Levels",
    settingsCompleteAll: "Complete ALL",
    settingsUnlockAllOrbs: "Unlock All Orbs",
    settingsLanguageBtn: "Language: EN",
    settingsFullscreenOn: "Fullscreen: ON",
    settingsFullscreenOff: "Fullscreen: OFF",
    storiesTitle: "Stories",
    characterUpgradeTitle: "Character Upgrade",
    storiesLockedToast: (required) => `Collect ${required} stars to unlock!`,
    toastProgressReset: "Progress reset!",
    toastAllUnlocked: "All levels unlocked!",
    toastAllCompleted: "All episodes completed!",
    toastAllOrbsUnlocked: "All magic orbs unlocked!",
    toastLanguageChanged: "Language: English",
    hudKeyFound: "Key found! To the door!",
    hudKeyWithBoss: "Guardian has the key!",
    hudKeyNotFound: "Key not found",
    hudSoundOn: "SOUND: \u266A",
    hudSoundOff: "SOUND: \xD7",
    hudBack: "BACK",
    bossName: "Thunderhorn",
    touchMove: "MOVE",
    touchFire: "FIRE",
    touchJump: "JUMP",
    modalPausedTitle: "PAUSED",
    modalPausedBody: "Taking a quick rest in the glade!",
    modalPausedBtn: "RESUME",
    pauseWord: "Pause",
    levelSettingsTitle: "Settings",
    levelSettingsMusic: "Music",
    levelSettingsSfx: "Sound",
    levelSettingsRestart: "Restart",
    levelSettingsResume: "Resume",
    levelSettingsSelector: "Selector",
    levelSettingsExit: "Exit",
    levelSettingsClose: "Close",
    modalClearTitle: "Level Complete",
    modalBossClearTitle: "Victory",
    modalBossDefeatSubtitle: "Boss Defeat",
    modalClearBody: (stars, total) => `Stars: ${stars}/${total}`,
    modalClearBtn: "NEXT",
    modalClearSelectorBtn: "Selector",
    modalClearNextBtn: "Next Level",
    modalFailTitle: "Level Failed",
    modalFailSubtitle: "Out of Lives",
    modalFailSelectorBtn: "Selector",
    modalFailRestartBtn: "Restart",
    modalGameOverTitle: "GAME OVER",
    modalGameOverBody: (levelLabel) => `All hearts lost!
Restarting Level ${levelLabel}.`,
    modalGameOverBtn: "RETRY",
    modalVictoryTitle: "VICTORY!",
    modalVictoryBody: (levelCount, stars, total) => `The Fierce Guardian is defeated!
All ${levelCount} levels completed!
Stars: ${stars}/${total}`,
    modalVictoryBtn: "PLAY AGAIN",
    modalNextEpisodeBtn: "PLAY NEXT",
    modalToLevelsBtn: "LEVEL SELECTOR",
    hintLevel1: "\u2190/\u2192 or A/D: move   Space/W/\u2191: jump\nF / Shift / X: breathe fire",
    hintBoss: "Jump onto the arena to start the fight!\nFlame: F / Shift / X",
    popupSaved: "Saved!",
    toastCheckpoint: "Checkpoint activated!",
    toastBossEngaged: "The Fierce Guardian enters the fight!",
    toastBossDefeated: "Fierce Guardian defeated! Grab the key!",
    popupKeyFound: "Key found!",
    toastKeyFound: "Key found! Run to the door!",
    popupDefeatBoss: "Defeat Guardian!",
    popupNeedKey: "Need the key!",
    toastDefeatBoss: "Defeat the Fierce Guardian to get the key!",
    toastNeedKey: "Find the golden key first!",
    toastRespawnCheckpoint: "Back to checkpoint!",
    toastRespawnStart: "Oops! Try again!"
  };
  var RU = {
    gameTitle: "Dragon Leap",
    loadingForest: "\u041F\u0440\u0438\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u044E\u0442\u0441\u044F",
    menuSettings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    menuStories: "\u0418\u0441\u0442\u043E\u0440\u0438\u0438",
    menuCharacter: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436",
    menuPlay: "\u0418\u0433\u0440\u0430\u0442\u044C",
    episodeHeader: "1: \u0427\u0435\u0440\u043D\u043E\u043B\u0435\u0441\u044C\u0435",
    selectorOpenChest: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0443\u043D\u0434\u0443\u043A",
    selectorChestOpened: "\u0421\u0443\u043D\u0434\u0443\u043A \u043E\u0442\u043A\u0440\u044B\u0442!",
    settingsTitle: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    settingsReset: "\u041E\u0431\u043D\u0443\u043B\u0435\u043D\u0438\u0435",
    settingsUnlockAll: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435 \u0443\u0440\u043E\u0432\u043D\u0438",
    settingsCompleteAll: "\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0432\u0441\u0435",
    settingsUnlockAllOrbs: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435 \u0448\u0430\u0440\u044B",
    settingsLanguageBtn: "\u042F\u0437\u044B\u043A: RU",
    settingsFullscreenOn: "\u041F\u043E\u043B\u043D\u044B\u0439 \u044D\u043A\u0440\u0430\u043D: \u0412\u041A\u041B",
    settingsFullscreenOff: "\u041F\u043E\u043B\u043D\u044B\u0439 \u044D\u043A\u0440\u0430\u043D: \u0412\u042B\u041A\u041B",
    storiesTitle: "\u0418\u0441\u0442\u043E\u0440\u0438\u0438",
    characterUpgradeTitle: "\u041F\u0440\u043E\u043A\u0430\u0447\u043A\u0430 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430",
    storiesLockedToast: (required) => `\u0421\u043E\u0431\u0435\u0440\u0438 ${required} \u0437\u0432\u0451\u0437\u0434, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u044C!`,
    toastProgressReset: "\u041F\u0440\u043E\u0433\u0440\u0435\u0441\u0441 \u0441\u0431\u0440\u043E\u0448\u0435\u043D!",
    toastAllUnlocked: "\u0412\u0441\u0435 \u0443\u0440\u043E\u0432\u043D\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044B!",
    toastAllCompleted: "\u0412\u0441\u0435 \u044D\u043F\u0438\u0437\u043E\u0434\u044B \u043F\u0440\u043E\u0439\u0434\u0435\u043D\u044B!",
    toastAllOrbsUnlocked: "\u0412\u0441\u0435 \u043C\u0430\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0448\u0430\u0440\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u044B!",
    toastLanguageChanged: "\u042F\u0437\u044B\u043A: \u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    hudKeyFound: "\u041A\u043B\u044E\u0447 \u043D\u0430\u0439\u0434\u0435\u043D! \u041A \u0434\u0432\u0435\u0440\u0438!",
    hudKeyWithBoss: "\u041A\u043B\u044E\u0447 \u0443 \u0421\u0442\u0440\u0430\u0436\u0430!",
    hudKeyNotFound: "\u041A\u043B\u044E\u0447 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D",
    hudSoundOn: "\u0417\u0412\u0423\u041A: \u266A",
    hudSoundOff: "\u0417\u0412\u0423\u041A: \xD7",
    hudBack: "\u041D\u0410\u0417\u0410\u0414",
    bossName: "\u0413\u0430\u0432\u0440\u044E\u0448\u0430",
    touchMove: "\u0414\u0412\u0418\u0416\u0415\u041D\u0418\u0415",
    touchFire: "\u041E\u0413\u041E\u041D\u042C",
    touchJump: "\u041F\u0420\u042B\u0416\u041E\u041A",
    modalPausedTitle: "\u041F\u0410\u0423\u0417\u0410",
    modalPausedBody: "\u041F\u0435\u0440\u0435\u0434\u043E\u0445\u043D\u0451\u043C \u043D\u0430 \u043F\u043E\u043B\u044F\u043D\u043A\u0435!",
    modalPausedBtn: "\u041F\u0420\u041E\u0414\u041E\u041B\u0416\u0418\u0422\u042C",
    pauseWord: "\u041F\u0430\u0443\u0437\u0430",
    levelSettingsTitle: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    levelSettingsMusic: "\u041C\u0443\u0437\u044B\u043A\u0430",
    levelSettingsSfx: "\u0417\u0432\u0443\u043A\u0438",
    levelSettingsRestart: "\u0417\u0430\u043D\u043E\u0432\u043E",
    levelSettingsResume: "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C",
    levelSettingsSelector: "\u0412\u044B\u0431\u043E\u0440 \u0443\u0440\u043E\u0432\u043D\u0435\u0439",
    levelSettingsExit: "\u0412\u044B\u0439\u0442\u0438",
    levelSettingsClose: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
    modalClearTitle: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043F\u0440\u043E\u0439\u0434\u0435\u043D",
    modalBossClearTitle: "\u041F\u043E\u0431\u0435\u0434\u0430",
    modalBossDefeatSubtitle: "\u0411\u043E\u0441\u0441 \u043F\u043E\u0432\u0435\u0440\u0436\u0435\u043D",
    modalClearBody: (stars, total) => `\u0417\u0432\u0451\u0437\u0434\u044B: ${stars}/${total}`,
    modalClearBtn: "\u0414\u0410\u041B\u0415\u0415",
    modalClearSelectorBtn: "\u0421\u0435\u043B\u0435\u043A\u0442\u043E\u0440",
    modalClearNextBtn: "\u0414\u0430\u043B\u044C\u0448\u0435",
    modalFailTitle: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043F\u0440\u043E\u0432\u0430\u043B\u0435\u043D",
    modalFailSubtitle: "\u0417\u0430\u043A\u043E\u043D\u0447\u0438\u043B\u0438\u0441\u044C \u0436\u0438\u0437\u043D\u0438",
    modalFailSelectorBtn: "\u0421\u0435\u043B\u0435\u043A\u0442\u043E\u0440",
    modalFailRestartBtn: "\u0417\u0430\u043D\u043E\u0432\u043E",
    modalGameOverTitle: "\u041F\u041E\u0420\u0410\u0416\u0415\u041D\u0418\u0415",
    modalGameOverBody: (levelLabel) => `\u0413\u0435\u0440\u043E\u0439 \u043F\u043E\u0442\u0435\u0440\u044F\u043B \u0432\u0441\u0435 \u0441\u0435\u0440\u0434\u0446\u0430!
\u041D\u0430\u0447\u0438\u043D\u0430\u0435\u043C \u0443\u0440\u043E\u0432\u0435\u043D\u044C ${levelLabel} \u0437\u0430\u043D\u043E\u0432\u043E.`,
    modalGameOverBtn: "\u0417\u0410\u041D\u041E\u0412\u041E",
    modalVictoryTitle: "\u041F\u041E\u0411\u0415\u0414\u0410!",
    modalVictoryBody: (levelCount, stars, total) => `\u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436 \u043F\u043E\u0432\u0435\u0440\u0436\u0435\u043D!
\u0412\u0441\u0435 ${levelCount} \u0443\u0440\u043E\u0432\u043D\u0435\u0439 \u043F\u0440\u043E\u0439\u0434\u0435\u043D\u044B!
\u0417\u0432\u0451\u0437\u0434\u044B: ${stars}/${total}`,
    modalVictoryBtn: "\u0418\u0413\u0420\u0410\u0422\u042C \u0421\u041D\u041E\u0412\u0410",
    modalNextEpisodeBtn: "\u0418\u0413\u0420\u0410\u0422\u042C \u0414\u0410\u041B\u042C\u0428\u0415",
    modalToLevelsBtn: "\u041A \u0423\u0420\u041E\u0412\u041D\u042F\u041C",
    hintLevel1: "\u2190/\u2192 \u0438\u043B\u0438 A/D: \u0448\u0430\u0433   \u041F\u0440\u043E\u0431\u0435\u043B/W/\u2191: \u043F\u0440\u044B\u0436\u043E\u043A\nF / Shift / X: \u0432\u044B\u0434\u043E\u0445\u043D\u0443\u0442\u044C \u043F\u043B\u0430\u043C\u044F",
    hintBoss: "\u041F\u0435\u0440\u0435\u043F\u0440\u044B\u0433\u043D\u0438 \u043D\u0430 \u0430\u0440\u0435\u043D\u0443, \u0447\u0442\u043E\u0431\u044B \u043D\u0430\u0447\u0430\u0442\u044C \u0431\u043E\u0439!\n\u041F\u043B\u0430\u043C\u044F: F / Shift / X",
    popupSaved: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E!",
    toastCheckpoint: "\u0422\u043E\u0447\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0430\u043A\u0442\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u0430!",
    toastBossEngaged: "\u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436 \u0432\u0441\u0442\u0443\u043F\u0430\u0435\u0442 \u0432 \u0431\u043E\u0439!",
    toastBossDefeated: "\u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436 \u043F\u043E\u0432\u0435\u0440\u0436\u0435\u043D! \u0417\u0430\u0431\u0435\u0440\u0438 \u043A\u043B\u044E\u0447!",
    popupKeyFound: "\u041A\u043B\u044E\u0447 \u043D\u0430\u0439\u0434\u0435\u043D!",
    toastKeyFound: "\u041A\u043B\u044E\u0447 \u043D\u0430\u0439\u0434\u0435\u043D! \u0411\u0435\u0433\u0438 \u043A \u0434\u0432\u0435\u0440\u0438!",
    popupDefeatBoss: "\u041F\u043E\u0431\u0435\u0434\u0438 \u0421\u0442\u0440\u0430\u0436\u0430!",
    popupNeedKey: "\u041D\u0443\u0436\u0435\u043D \u043A\u043B\u044E\u0447!",
    toastDefeatBoss: "\u041F\u043E\u0431\u0435\u0434\u0438 \u0413\u0440\u043E\u0437\u043D\u043E\u0433\u043E \u0421\u0442\u0440\u0430\u0436\u0430, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043A\u043B\u044E\u0447!",
    toastNeedKey: "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u043D\u0430\u0439\u0434\u0438 \u0437\u043E\u043B\u043E\u0442\u043E\u0439 \u043A\u043B\u044E\u0447!",
    toastRespawnCheckpoint: "\u0412\u043E\u0437\u0432\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u043A \u0444\u043B\u0430\u0436\u043A\u0443!",
    toastRespawnStart: "\u041E\u0439! \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439 \u0435\u0449\u0451 \u0440\u0430\u0437!"
  };
  function getTranslations(lang) {
    return lang === "ru" ? RU : EN;
  }
  function getLevelName(levelId, lang, episodeNum = 1) {
    const code = `${episodeNum}-${levelId}`;
    if (levelId === 15) {
      const epDef = getEpisodeDef(episodeNum - 1);
      return `${code} ${epDef.bossName[lang]}`;
    }
    const entry = LEVEL_SUBTITLES[levelId];
    if (!entry) return lang === "ru" ? `\u0423\u0440\u043E\u0432\u0435\u043D\u044C ${code}` : `Level ${code}`;
    return `${code} ${entry[lang]}`;
  }
  function getLevelIntroLines(levelId, lang, episodeNum = 1) {
    const code = `${episodeNum}-${levelId}`;
    const title = levelId === 15 ? getEpisodeDef(episodeNum - 1).bossName[lang] : LEVEL_SUBTITLES[levelId]?.[lang] ?? "";
    return {
      line1: lang === "ru" ? `\u0423\u0440\u043E\u0432\u0435\u043D\u044C ${code}` : `Level ${code}`,
      line2: title
    };
  }
  function countStarMaskBits(mask) {
    let count = 0;
    let m = mask & 7;
    while (m > 0) {
      count += m & 1;
      m >>= 1;
    }
    return count;
  }

  // src/platform.ts
  var SAVE_KEY = "puggy_leap_save_v1";
  var MAX_LEVELS = 15;
  var EPISODE_STARS_TOTAL = MAX_LEVELS * 3;
  var memoryFallback = /* @__PURE__ */ new Map();
  function isEpisodeCompleted(ep) {
    if (!ep || !Array.isArray(ep.completedLevels)) return false;
    for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
      if (!ep.completedLevels.includes(lvl)) return false;
    }
    return true;
  }
  function getEpisodeCollectedStars(ep) {
    if (!ep || !ep.levelStars) return 0;
    let total = 0;
    for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
      const count = ep.levelStars[String(lvl)];
      if (typeof count === "number" && Number.isFinite(count) && count > 0) {
        total += Math.min(3, Math.floor(count));
      }
    }
    return Math.min(EPISODE_STARS_TOTAL, total);
  }
  function createDefaultEpisodeProgress(unlockedLevel = 1) {
    return {
      unlockedLevel,
      completedLevels: [],
      levelStars: {},
      levelStarMasks: {},
      chestOpened: false
    };
  }
  function createDefaultEpisodes() {
    const episodes = {};
    for (let ep = 1; ep <= EPISODE_COUNT; ep++) {
      episodes[String(ep)] = createDefaultEpisodeProgress(ep === 1 ? 1 : 0);
    }
    return episodes;
  }
  var DEFAULT_SAVE = {
    schemaVersion: 9,
    coins: 0,
    bestLevel: 1,
    unlockedLevel: 1,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
    currentEpisode: 0,
    episodes: createDefaultEpisodes(),
    orbsUnlockedCheat: false,
    muted: false,
    musicVolume: 0.15,
    sfxVolume: 0.15,
    language: "en",
    languageManual: false
  };
  function sanitizeEpisodeProgress(raw, isFirstEpisode, fallbackBestLevel) {
    const src = raw && typeof raw === "object" ? raw : {};
    const minUnlocked = isFirstEpisode ? 1 : 0;
    const rawUnlocked = Number.isFinite(src.unlockedLevel) ? src.unlockedLevel : Number.isFinite(fallbackBestLevel) ? fallbackBestLevel : minUnlocked;
    const unlockedLevel = Math.max(minUnlocked, Math.min(MAX_LEVELS, Math.floor(rawUnlocked)));
    const completedSet = /* @__PURE__ */ new Set();
    if (Array.isArray(src.completedLevels)) {
      for (const id of src.completedLevels) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= MAX_LEVELS) {
          completedSet.add(id);
        }
      }
    }
    const levelStarMasks = {};
    if (src.levelStarMasks && typeof src.levelStarMasks === "object") {
      for (const [k, v] of Object.entries(src.levelStarMasks)) {
        const numId = Number(k);
        if (Number.isInteger(numId) && numId >= 1 && numId <= MAX_LEVELS && typeof v === "number" && Number.isFinite(v)) {
          levelStarMasks[String(numId)] = Math.floor(v) & 7;
        }
      }
    }
    const levelStars = {};
    if (src.levelStars && typeof src.levelStars === "object") {
      for (const [k, v] of Object.entries(src.levelStars)) {
        const numId = Number(k);
        if (Number.isInteger(numId) && numId >= 1 && numId <= MAX_LEVELS && typeof v === "number" && Number.isFinite(v)) {
          const clamped = Math.max(0, Math.min(3, Math.floor(v)));
          const key = String(numId);
          if (levelStarMasks[key] === void 0 && clamped > 0) {
            levelStarMasks[key] = (1 << clamped) - 1;
          }
        }
      }
    }
    for (const [key, mask] of Object.entries(levelStarMasks)) {
      levelStars[key] = countStarMaskBits(mask);
    }
    return {
      unlockedLevel,
      completedLevels: Array.from(completedSet).sort((a, b) => a - b),
      levelStars,
      levelStarMasks,
      chestOpened: Boolean(src.chestOpened)
    };
  }
  function sanitizeSaveData(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const coins = Number.isFinite(src.coins) ? Math.max(0, Math.floor(src.coins)) : 0;
    const prevSchemaVersion = Number.isFinite(src.schemaVersion) ? Math.floor(src.schemaVersion) : 0;
    const rawEpisodes = src.episodes && typeof src.episodes === "object" ? src.episodes : null;
    const episodes = {};
    for (let ep = 1; ep <= EPISODE_COUNT; ep++) {
      const epKey = String(ep);
      if (rawEpisodes && rawEpisodes[epKey]) {
        episodes[epKey] = sanitizeEpisodeProgress(rawEpisodes[epKey], ep === 1);
      } else if (ep === 1) {
        episodes[epKey] = sanitizeEpisodeProgress(
          {
            unlockedLevel: src.unlockedLevel,
            completedLevels: src.completedLevels,
            levelStars: src.levelStars,
            levelStarMasks: src.levelStarMasks
          },
          true,
          src.bestLevel
        );
      } else {
        episodes[epKey] = createDefaultEpisodeProgress(0);
      }
    }
    for (let ep = 2; ep <= EPISODE_COUNT; ep++) {
      const prevEp = episodes[String(ep - 1)];
      const currEp = episodes[String(ep)];
      if (isEpisodeCompleted(prevEp)) {
        currEp.unlockedLevel = Math.max(currEp.unlockedLevel, 1);
      } else if (prevSchemaVersion < 6 && currEp.completedLevels.length === 0 && currEp.unlockedLevel <= 1) {
        currEp.unlockedLevel = 0;
      }
    }
    const ep1 = episodes["1"];
    const bestLevel = Math.max(
      ep1.unlockedLevel,
      Number.isFinite(src.bestLevel) ? Math.min(MAX_LEVELS, Math.max(1, Math.floor(src.bestLevel))) : 1
    );
    const currentEpisode = Number.isFinite(src.currentEpisode) ? Math.max(0, Math.min(EPISODE_COUNT - 1, Math.floor(src.currentEpisode))) : 0;
    const hasManualOverride = src.languageManual === true && (src.language === "ru" || src.language === "en");
    const isLegacyManualRu = src.languageManual === void 0 && src.language === "ru";
    const languageManual = hasManualOverride || isLegacyManualRu;
    const language = languageManual ? src.language === "ru" ? "ru" : "en" : detectDeviceLanguage();
    const musicVolume = typeof src.musicVolume === "number" && Number.isFinite(src.musicVolume) ? Math.max(0, Math.min(1, src.musicVolume)) : 0.15;
    const sfxVolume = typeof src.sfxVolume === "number" && Number.isFinite(src.sfxVolume) ? Math.max(0, Math.min(1, src.sfxVolume)) : 0.15;
    const poseBagSet = /* @__PURE__ */ new Set();
    if (Array.isArray(src.levelCompletePoseBag)) {
      for (const id of src.levelCompletePoseBag) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= 10) {
          poseBagSet.add(id);
        }
      }
    }
    const levelCompletePoseBag = Array.from(poseBagSet);
    const bossPoseBagSet = /* @__PURE__ */ new Set();
    if (Array.isArray(src.bossDefeatPoseBag)) {
      for (const id of src.bossDefeatPoseBag) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= BOSS_DEFEAT_POSE_COUNT) {
          bossPoseBagSet.add(id);
        }
      }
    }
    const bossDefeatPoseBag = Array.from(bossPoseBagSet);
    const failPoseBagSet = /* @__PURE__ */ new Set();
    if (Array.isArray(src.levelFailPoseBag)) {
      for (const id of src.levelFailPoseBag) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= LEVEL_FAIL_POSE_COUNT) {
          failPoseBagSet.add(id);
        }
      }
    }
    const levelFailPoseBag = Array.from(failPoseBagSet);
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      coins,
      bestLevel,
      unlockedLevel: ep1.unlockedLevel,
      completedLevels: [...ep1.completedLevels],
      levelStars: { ...ep1.levelStars },
      levelStarMasks: { ...ep1.levelStarMasks },
      currentEpisode,
      episodes,
      orbsUnlockedCheat: Boolean(src.orbsUnlockedCheat),
      muted: Boolean(src.muted),
      musicVolume,
      sfxVolume,
      language,
      languageManual,
      levelCompletePoseBag,
      bossDefeatPoseBag,
      levelFailPoseBag
    };
  }
  var LEVEL_COMPLETE_POSE_COUNT = 10;
  var BOSS_DEFEAT_POSE_COUNT = 3;
  var LEVEL_FAIL_POSE_COUNT = 4;
  function drawNextLevelCompletePose(save) {
    const validBag = [];
    const seen = /* @__PURE__ */ new Set();
    if (Array.isArray(save.levelCompletePoseBag)) {
      for (const id of save.levelCompletePoseBag) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= LEVEL_COMPLETE_POSE_COUNT && !seen.has(id)) {
          seen.add(id);
          validBag.push(id);
        }
      }
    }
    const bag = validBag.length > 0 ? validBag : Array.from({ length: LEVEL_COMPLETE_POSE_COUNT }, (_, idx) => idx + 1);
    const pickIdx = Math.floor(Math.random() * bag.length);
    const picked = bag.splice(pickIdx, 1)[0];
    save.levelCompletePoseBag = bag;
    return picked;
  }
  function drawNextBossDefeatPose(save) {
    const validBag = [];
    const seen = /* @__PURE__ */ new Set();
    if (Array.isArray(save.bossDefeatPoseBag)) {
      for (const id of save.bossDefeatPoseBag) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= BOSS_DEFEAT_POSE_COUNT && !seen.has(id)) {
          seen.add(id);
          validBag.push(id);
        }
      }
    }
    const bag = validBag.length > 0 ? validBag : Array.from({ length: BOSS_DEFEAT_POSE_COUNT }, (_, idx) => idx + 1);
    const pickIdx = Math.floor(Math.random() * bag.length);
    const picked = bag.splice(pickIdx, 1)[0];
    save.bossDefeatPoseBag = bag;
    return picked;
  }
  function drawNextLevelFailPose(save) {
    const validBag = [];
    const seen = /* @__PURE__ */ new Set();
    if (Array.isArray(save.levelFailPoseBag)) {
      for (const id of save.levelFailPoseBag) {
        if (typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= LEVEL_FAIL_POSE_COUNT && !seen.has(id)) {
          seen.add(id);
          validBag.push(id);
        }
      }
    }
    const bag = validBag.length > 0 ? validBag : Array.from({ length: LEVEL_FAIL_POSE_COUNT }, (_, idx) => idx + 1);
    const pickIdx = Math.floor(Math.random() * bag.length);
    const picked = bag.splice(pickIdx, 1)[0];
    save.levelFailPoseBag = bag;
    return picked;
  }
  function safeLocalGet(key, fallback) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) {
          return JSON.parse(raw);
        }
      }
    } catch {
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  }
  function safeLocalSet(key, value) {
    memoryFallback.set(key, value);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
    }
  }
  function getInitialLanguage() {
    const localSave = safeLocalGet(SAVE_KEY, {});
    if (localSave?.languageManual === true && (localSave.language === "ru" || localSave.language === "en")) {
      return localSave.language;
    }
    if (localSave?.languageManual === void 0 && localSave?.language === "ru") {
      return "ru";
    }
    return detectDeviceLanguage();
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    try {
      if (storage) {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 500));
        const rawSave = await Promise.race([
          storage.get(SAVE_KEY),
          timeout
        ]);
        return sanitizeSaveData(rawSave);
      }
    } catch {
    }
    const localSave = safeLocalGet(SAVE_KEY, {});
    return sanitizeSaveData(localSave);
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(SAVE_KEY, data).catch(() => {
      });
    } else {
      safeLocalSet(SAVE_KEY, data);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) {
      return () => {
      };
    }
    return storage.onAutoSave(
      () => {
        const { save } = getSnapshot();
        return {
          [SAVE_KEY]: save
        };
      },
      { intervalMs: 1e4 }
    );
  }
  function setTouchControls(_mode) {
    window.pillowfort?.gamepad?.setControls(null);
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
      this.loadingElements = [];
    }
    preload() {
      this.cameras.main.setBackgroundColor("#000000");
      let progressValue = 0;
      const bgRect = this.add.rectangle(0, 0, 1, 1, 0, 1).setOrigin(0, 0).setDepth(0);
      const box = this.add.graphics().setDepth(2);
      const fill = this.add.graphics().setDepth(3);
      const initialLang = getInitialLanguage();
      const label = this.add.text(0, 0, getTranslations(initialLang).loadingForest, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "20px",
        color: "#f4f1e6",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1).setDepth(3);
      let logoImg;
      let barLeft = 0;
      let barTop = 0;
      let barW = 320;
      let barH = 20;
      let lastLabelFontSize = 0;
      const drawProgressFill = () => {
        if (!fill.active) return;
        fill.clear();
        if (progressValue > 0) {
          fill.fillStyle(16777215, 1);
          fill.fillRoundedRect(barLeft, barTop, Math.max(8, barW * progressValue), barH, 6);
        }
      };
      const layoutLoadingUi = () => {
        if (!bgRect.active || !this.cameras?.main) return;
        const { width: vw, height: vh } = syncUiCamera(this);
        const compact = Math.min(vw, vh) < 520;
        bgRect.setPosition(0, 0).setSize(vw, vh);
        barW = Math.min(compact ? 300 : 380, Math.max(180, vw - 56));
        barH = compact ? 16 : 20;
        const boxPad = compact ? 6 : 8;
        const boxW = barW + boxPad * 2;
        const boxH = barH + boxPad * 2;
        const bottomMargin = compact ? 22 : 40;
        const barCenterY = vh - bottomMargin - boxH * 0.5;
        barLeft = vw * 0.5 - barW * 0.5;
        barTop = barCenterY - barH * 0.5;
        const boxTop = barCenterY - boxH * 0.5;
        box.clear();
        box.fillStyle(0, 1);
        box.fillRoundedRect(vw * 0.5 - boxW * 0.5, boxTop, boxW, boxH, 10);
        box.lineStyle(2, 16777215, 1);
        box.strokeRoundedRect(vw * 0.5 - boxW * 0.5, boxTop, boxW, boxH, 10);
        drawProgressFill();
        const labelFontSize = compact ? 16 : 20;
        if (labelFontSize !== lastLabelFontSize) {
          lastLabelFontSize = labelFontSize;
          label.setFontSize(labelFontSize);
        }
        label.setPosition(vw * 0.5, boxTop - (compact ? 10 : 14));
        if (logoImg && logoImg.active) {
          const labelTopY = label.y - label.displayHeight;
          const availableH = Math.max(80, labelTopY - (compact ? 24 : 44));
          const maxLogoW = Math.min(vw * (compact ? 0.56 : 0.48), 440);
          const maxLogoH = Math.min(availableH * 0.72, 290);
          const scale = Math.min(maxLogoW / logoImg.width, maxLogoH / logoImg.height);
          logoImg.setScale(scale);
          logoImg.setPosition(vw * 0.5, Math.round(labelTopY * 0.52));
        }
      };
      const showLogo = () => {
        if (!bgRect.active || logoImg || !this.textures.exists("jb_games_logo")) return;
        this.textures.get("jb_games_logo").setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        logoImg = this.add.image(0, 0, "jb_games_logo").setOrigin(0.5).setDepth(1);
        this.loadingElements.push(logoImg);
        layoutLoadingUi();
      };
      this.loadingElements = [bgRect, box, fill, label];
      layoutLoadingUi();
      this.loadingResizeHandler = () => layoutLoadingUi();
      this.scale.on("resize", this.loadingResizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.loadingResizeHandler) {
          this.scale.off("resize", this.loadingResizeHandler);
          this.loadingResizeHandler = void 0;
        }
      });
      if (this.textures.exists("jb_games_logo")) {
        showLogo();
      } else {
        this.load.once("filecomplete-image-jb_games_logo", showLogo);
        this.load.image("jb_games_logo", "assets/ui/jb_games_logo.png");
      }
      this.savePromise = Promise.race([
        loadSaveData(),
        new Promise((resolve) => setTimeout(() => resolve(void 0), 150))
      ]);
      void this.savePromise.then((save) => {
        if (save && label.active && save.language !== initialLang) {
          label.setText(getTranslations(save.language).loadingForest);
          layoutLoadingUi();
        }
      });
      if (document.fonts) {
        void Promise.all([
          document.fonts.load("400 20px 'Baloo Cyrillic'"),
          document.fonts.load("400 24px 'Baloo Cyrillic'", "\u041F\u0440\u0438\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F"),
          document.fonts.ready
        ]).then(() => {
          if (label.active) {
            label.updateText();
            layoutLoadingUi();
          }
        });
      }
      this.load.on("progress", (val) => {
        progressValue = import_phaser.default.Math.Clamp(val, 0, 1);
        drawProgressFill();
      });
      this.load.image("title_bg_nologo", "assets/backgrounds/title_bg_nologo.jpg");
      this.load.image("selector_bg", "assets/backgrounds/selector_bg.jpg");
      this.load.image("character_bg", "assets/backgrounds/character_bg.jpg");
      this.load.image("forest_sky", "assets/backgrounds/forest_sky.png");
      this.load.image("forest_mid", "assets/backgrounds/forest_mid.png");
      this.load.image("bg_level_1", "assets/backgrounds/bg_level_1.jpg");
      this.load.image("title_logo", "assets/ui/title_logo.png");
      this.load.image("btn_menu_settings", "assets/ui/btn_menu_settings.png");
      this.load.image("btn_menu_shop", "assets/ui/btn_menu_shop.png");
      this.load.image("btn_menu_map", "assets/ui/btn_menu_map.png");
      this.load.image("btn_menu_play", "assets/ui/btn_menu_play.png");
      this.load.image("btn_exit2", "assets/ui/btn_exit2.png");
      this.load.image("selector_panel", "assets/ui/selector_panel.png");
      this.load.image("selector_title_back", "assets/ui/selector_title_back.png");
      this.load.image("selector_star_counter_back", "assets/ui/selector_star_counter_back.png");
      this.load.image("lvl_btn_gold", "assets/ui/lvl_btn_gold.png");
      this.load.image("lvl_btn_open", "assets/ui/lvl_btn_open.png");
      this.load.image("lvl_btn_locked", "assets/ui/lvl_btn_locked.png");
      this.load.image("lvl_btn_padlock", "assets/ui/lvl_btn_padlock.png");
      this.load.image("selector_star_gold", "assets/ui/selector_star_gold.png");
      this.load.image("selector_star_gray", "assets/ui/selector_star_gray.png");
      this.load.image("selector_chest_closed", "assets/ui/selector_chest_closed.png");
      this.load.image("selector_chest_closed_body", "assets/ui/selector_chest_closed_body.png");
      this.load.image("selector_chest_lock", "assets/ui/selector_chest_lock.png");
      this.load.image("selector_chest_open", "assets/ui/selector_chest_open.png");
      this.load.image("selector_guardian", "assets/ui/selector_guardian.png");
      this.load.image("selector_guardian_defeated", "assets/ui/selector_guardian_defeated.png");
      this.load.image("selector_pedestal", "assets/ui/selector_pedestal.png");
      this.load.image("selector_arrow_left", "assets/ui/selector_arrow_left.png");
      this.load.image("selector_arrow_right", "assets/ui/selector_arrow_right.png");
      this.load.image("selector_dot_active", "assets/ui/selector_dot_active.png");
      this.load.image("selector_dot_inactive", "assets/ui/selector_dot_inactive.png");
      this.load.image("hud_pill_outer", "assets/ui/hud_pill_outer.png");
      this.load.image("hud_pill_slot", "assets/ui/hud_pill_slot.png");
      this.load.image("hud_heart", "assets/ui/hud_heart.png");
      this.load.image("hud_star", "assets/ui/hud_star.png");
      this.load.image("hud_coin", "assets/ui/hud_coin.png");
      this.load.image("hud_key_gold", "assets/ui/hud_key_gold.png");
      this.load.image("hud_key_empty", "assets/ui/hud_key_empty.png");
      this.load.image("hud_btn_sound_off", "assets/ui/hud_btn_sound_off.png");
      this.load.image("hud_btn_sound_on", "assets/ui/hud_btn_sound_on.png");
      this.load.image("hud_btn_back", "assets/ui/hud_btn_back.png");
      this.load.image("hud_btn_pause", "assets/ui/hud_btn_pause.png");
      this.load.image("hud_btn_pause_active", "assets/ui/hud_btn_pause_active.png");
      this.load.image("hud_btn_settings", "assets/ui/hud_btn_settings.png");
      this.load.image("pause_btn_restart", "assets/ui/pause_btn_restart.png");
      this.load.image("pause_btn_resume", "assets/ui/pause_btn_resume.png");
      this.load.image("pause_btn_selector", "assets/ui/pause_btn_selector.png");
      this.load.image("pause_icon_sound", "assets/ui/pause_icon_sound.png");
      this.load.image("pause_icon_music", "assets/ui/pause_icon_music.png");
      this.load.image("pause_slider_track", "assets/ui/pause_slider_track.png");
      this.load.image("pause_slider_fill", "assets/ui/pause_slider_fill.png");
      this.load.image("pause_slider_knob", "assets/ui/pause_slider_knob.png");
      this.load.image("touch_dpad_base", "assets/ui/touch_dpad_base.png");
      this.load.image("touch_dpad_knob", "assets/ui/touch_dpad_knob.png");
      this.load.image("touch_btn_fire", "assets/ui/touch_btn_fire.png");
      this.load.image("touch_btn_jump", "assets/ui/touch_btn_jump.png");
      this.load.image("lc_card", "assets/ui/lc_card.png");
      this.load.image("lc_ribbon", "assets/ui/lc_ribbon.png");
      this.load.image("lc_boss_ribbon", "assets/ui/lc_boss_ribbon.png");
      this.load.image("lc_boss_victory_en", "assets/ui/lc_boss_victory_en.png");
      this.load.image("lc_star_gold", "assets/ui/lc_star_gold.png");
      this.load.image("lc_star_empty", "assets/ui/lc_star_empty.png");
      this.load.image("lc_btn_selector", "assets/ui/lc_btn_selector.png");
      this.load.image("lc_btn_next", "assets/ui/lc_btn_next.png");
      for (let i = 1; i <= 10; i++) {
        const num = String(i).padStart(2, "0");
        this.load.image(`lc_blazzy_pose_${num}`, `assets/ui/lc_blazzy_pose_${num}.png`);
      }
      for (let i = 1; i <= 3; i++) {
        const num = String(i).padStart(2, "0");
        this.load.image(`lc_boss_defeat_pose_${num}`, `assets/ui/lc_boss_defeat_pose_${num}.png`);
      }
      this.load.image("lf_ribbon", "assets/ui/lf_ribbon.png");
      this.load.image("lf_hearts_empty", "assets/ui/lf_hearts_empty.png");
      this.load.image("lf_btn_restart", "assets/ui/lf_btn_restart.png");
      for (let i = 1; i <= 4; i++) {
        const num = String(i).padStart(2, "0");
        this.load.image(`lf_blazzy_pose_${num}`, `assets/ui/lf_blazzy_pose_${num}.png`);
      }
      this.load.image("dragon_boy_idle", "assets/sprites/dragon_boy_idle.png");
      this.load.image("dragon_boy_happy", "assets/sprites/dragon_boy_happy.png");
      this.load.image("dragon_boy_key_raise", "assets/sprites/dragon_boy_key_raise.png");
      this.load.image("hedgehog", "assets/sprites/hedgehog.png");
      this.load.image("bat", "assets/sprites/bat.png");
      this.load.image("boss_bull", "assets/sprites/boss_bull.png");
      this.load.image("checkpoint_pole_v3", "assets/sprites/checkpoint_pole_v3.png");
      this.load.image("checkpoint_flag_v3", "assets/sprites/checkpoint_flag_v3.png");
      this.load.image("earth_block", "assets/sprites/earth_block.png");
      this.load.image("moving_platform", "assets/sprites/moving_platform.png");
      this.load.image("mushroom_pad", "assets/sprites/mushroom_pad.png");
      this.load.image("golden_key", "assets/sprites/golden_key.png");
      this.load.image("falling_rock", "assets/sprites/falling_rock.png");
      this.load.image("berry_gem", "assets/sprites/berry_gem.png");
      this.load.image("door_arch", "assets/sprites/door_arch.png");
      this.load.image("door_glow", "assets/sprites/door_glow.png");
      this.load.image("door_leaf", "assets/sprites/door_leaf.png");
      this.load.image("door_leaf_open", "assets/sprites/door_leaf_open.png");
      this.load.image("door_lock", "assets/sprites/door_lock.png");
      this.load.spritesheet("dragon_boy_run_sheet", "assets/sprites/dragon_boy_run_sheet_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("dragon_boy_jump_sheet", "assets/sprites/dragon_boy_jump_sheet_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("dragon_boy_flame_sheet", "assets/sprites/dragon_boy_flame_sheet_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_bull_charge_anim", "assets/sprites/boss_bull_charge_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_bull_angry_anim", "assets/sprites/boss_bull_angry_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_bull_jump_ram_anim", "assets/sprites/boss_bull_jump_ram_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bat_fly_anim", "assets/sprites/bat_fly_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("exit_door", "assets/sprites/exit_door_sheet_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("hedgehog_walk", "assets/sprites/hedgehog_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("golden_key_anim", "assets/sprites/golden_key_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("berry_gem_anim", "assets/sprites/berry_gem_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_menu", "assets/audio/bgm_menu.mp3");
      this.load.audio("bgm_forest", "assets/audio/bgm_forest.mp3");
      this.load.audio("bgm_boss", "assets/audio/bgm_boss.mp3");
      this.load.audio("sfx_jump", "assets/audio/sfx_jump.wav");
      this.load.audio("sfx_bounce", "assets/audio/sfx_bounce.wav");
      this.load.audio("sfx_key", "assets/audio/sfx_key.wav");
      this.load.audio("sfx_door", "assets/audio/sfx_door.wav");
      this.load.audio("sfx_gem", "assets/audio/sfx_gem.wav");
      this.load.audio("sfx_hurt", "assets/audio/sfx_hurt.wav");
      this.load.audio("sfx_rock_warn", "assets/audio/sfx_rock_warn.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_flame", "assets/audio/sfx_flame.wav");
      this.load.audio("sfx_enemy_poof", "assets/audio/sfx_enemy_poof.wav");
      this.load.audio("sfx_checkpoint", "assets/audio/sfx_checkpoint.wav");
      this.load.audio("sfx_boss_charge", "assets/audio/sfx_boss_charge.wav");
      this.load.audio("sfx_boss_hit", "assets/audio/sfx_boss_hit.wav");
      this.load.audio("sfx_level_complete", "assets/audio/sfx_level_complete.wav");
      this.load.audio("sfx_boss_victory", "assets/audio/sfx_boss_victory.wav");
      this.load.audio("sfx_level_fail", "assets/audio/sfx_level_fail.wav");
      this.load.audio("sfx_star_place", "assets/audio/sfx_star_place.wav");
    }
    async create() {
      for (const key of this.textures.getTextureKeys()) {
        if (key === "__DEFAULT" || key === "__MISSING" || key === "__WHITE") continue;
        this.textures.get(key).setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
      }
      this.createParticleTextures();
      this.createAnimations();
      try {
        if (document.fonts) {
          await Promise.race([
            Promise.all([
              document.fonts.load("400 16px 'Baloo Cyrillic'"),
              document.fonts.load("400 24px 'Baloo Cyrillic'"),
              document.fonts.load(
                "400 32px 'Baloo Cyrillic'",
                "\u041F\u0440\u0438\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F \u0418\u0433\u0440\u0430\u0442\u044C \u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043F\u0440\u043E\u0439\u0434\u0435\u043D \u041F\u043E\u0431\u0435\u0434\u0430 \u0411\u043E\u0441\u0441 \u043F\u043E\u0432\u0435\u0440\u0436\u0435\u043D \u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043F\u0440\u043E\u0432\u0430\u043B\u0435\u043D \u0417\u0430\u043A\u043E\u043D\u0447\u0438\u043B\u0438\u0441\u044C \u0436\u0438\u0437\u043D\u0438 \u0421\u0435\u043B\u0435\u043A\u0442\u043E\u0440 \u0414\u0430\u043B\u044C\u0448\u0435 \u0417\u0430\u043D\u043E\u0432\u043E"
              ),
              document.fonts.ready
            ]),
            new Promise((resolve) => setTimeout(resolve, 200))
          ]);
        }
      } catch {
      }
      const save = await (this.savePromise ?? Promise.race([
        loadSaveData(),
        new Promise((resolve) => setTimeout(() => resolve(void 0), 100))
      ]));
      for (const el of this.loadingElements) {
        if (el.active) el.destroy();
      }
      this.loadingElements = [];
      if (!this.scene.isActive("GameScene")) {
        this.scene.start("GameScene", { save });
      }
      if (!this.scene.isActive("HudScene")) {
        this.scene.launch("HudScene");
      }
    }
    enableHighQualitySmoothing(ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    }
    createParticleTextures() {
      if (!this.textures.exists("sparkle_px")) {
        const tex = this.textures.createCanvas("sparkle_px", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 32, 32);
          const glow = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          glow.addColorStop(0, "rgba(255, 255, 255, 1)");
          glow.addColorStop(0.35, "rgba(255, 245, 180, 0.92)");
          glow.addColorStop(0.7, "rgba(255, 213, 79, 0.35)");
          glow.addColorStop(1, "rgba(255, 213, 79, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, 32, 32);
          ctx.fillStyle = "#fffdf0";
          ctx.beginPath();
          ctx.moveTo(16, 2);
          ctx.quadraticCurveTo(18, 14, 30, 16);
          ctx.quadraticCurveTo(18, 18, 16, 30);
          ctx.quadraticCurveTo(14, 18, 2, 16);
          ctx.quadraticCurveTo(14, 14, 16, 2);
          ctx.closePath();
          ctx.fill();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("dust_px")) {
        const tex = this.textures.createCanvas("dust_px", 16, 16);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 16, 16);
          const puff = ctx.createRadialGradient(8, 8, 1, 8, 8, 7.5);
          puff.addColorStop(0, "rgba(255, 255, 255, 0.96)");
          puff.addColorStop(0.55, "rgba(245, 240, 220, 0.85)");
          puff.addColorStop(1, "rgba(245, 240, 220, 0)");
          ctx.fillStyle = puff;
          ctx.beginPath();
          ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
          ctx.fill();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("warn_px")) {
        const tex = this.textures.createCanvas("warn_px", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 128, 128);
          ctx.fillStyle = "#5d241b";
          ctx.beginPath();
          ctx.arc(64, 64, 56, 0, Math.PI * 2);
          ctx.fill();
          const badgeGrad = ctx.createLinearGradient(0, 14, 0, 114);
          badgeGrad.addColorStop(0, "#ff8a73");
          badgeGrad.addColorStop(1, "#e84d35");
          ctx.fillStyle = badgeGrad;
          ctx.beginPath();
          ctx.arc(64, 64, 48, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff8dc";
          ctx.beginPath();
          ctx.roundRect(56, 28, 16, 44, 8);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(64, 92, 9, 0, Math.PI * 2);
          ctx.fill();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_proj")) {
        const tex = this.textures.createCanvas("flame_proj", 160, 96);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 160, 96);
          ctx.save();
          ctx.scale(4, 4);
          const outerGrad = ctx.createLinearGradient(0, 12, 39, 12);
          outerGrad.addColorStop(0, "#d9230f");
          outerGrad.addColorStop(0.55, "#ff4d1a");
          outerGrad.addColorStop(1, "#ff8824");
          ctx.fillStyle = outerGrad;
          ctx.beginPath();
          ctx.moveTo(39, 12);
          ctx.quadraticCurveTo(28, 1, 14, 3);
          ctx.lineTo(2, 6);
          ctx.lineTo(8, 10);
          ctx.lineTo(0, 12);
          ctx.lineTo(8, 14);
          ctx.lineTo(2, 18);
          ctx.lineTo(14, 21);
          ctx.quadraticCurveTo(28, 23, 39, 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#ffa62e";
          ctx.beginPath();
          ctx.moveTo(36, 12);
          ctx.quadraticCurveTo(27, 4, 16, 6);
          ctx.lineTo(8, 9);
          ctx.lineTo(12, 12);
          ctx.lineTo(8, 15);
          ctx.lineTo(16, 18);
          ctx.quadraticCurveTo(27, 20, 36, 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#fff49c";
          ctx.beginPath();
          ctx.ellipse(27, 12, 7, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(29, 12, 3.5, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_stream_sheet")) {
        const tex = this.textures.createCanvas("flame_stream_sheet", 1024, 256);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 1024, 256);
          const fw = 256;
          const fh = 128;
          for (let i = 0; i < 8; i++) {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const ox = col * fw;
            const oy = row * fh;
            const phase = i / 8 * Math.PI * 2;
            ctx.save();
            ctx.translate(ox, oy);
            ctx.beginPath();
            ctx.rect(0, 0, fw, fh);
            ctx.clip();
            const cy = fh * 0.5;
            const noseX = 228 + Math.sin(phase) * 3.5;
            const w1 = Math.sin(phase) * 9;
            const w2 = Math.sin(phase + 1.9) * 10;
            const w3 = Math.cos(phase + 0.7) * 8;
            const w4 = Math.sin(phase + 3.4) * 7;
            const haloGrad = ctx.createRadialGradient(184, cy, 12, 166, cy, 88);
            haloGrad.addColorStop(0, "rgba(255, 130, 32, 0.42)");
            haloGrad.addColorStop(0.55, "rgba(232, 54, 16, 0.22)");
            haloGrad.addColorStop(1, "rgba(196, 26, 8, 0)");
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.ellipse(166, cy, 88, 52, 0, 0, Math.PI * 2);
            ctx.fill();
            const outerGrad = ctx.createLinearGradient(16, cy, noseX, cy);
            outerGrad.addColorStop(0, "rgba(186, 22, 10, 0.08)");
            outerGrad.addColorStop(0.18, "rgba(214, 34, 12, 0.82)");
            outerGrad.addColorStop(0.55, "#f24312");
            outerGrad.addColorStop(0.84, "#ff6e1a");
            outerGrad.addColorStop(1, "#ff9d2e");
            ctx.fillStyle = outerGrad;
            ctx.beginPath();
            ctx.moveTo(noseX, cy);
            ctx.bezierCurveTo(noseX - 6, cy - 30, 186, cy - 42 + w1 * 0.4, 146, cy - 36 + w2 * 0.55);
            ctx.quadraticCurveTo(126, cy - 48 + w1 * 0.8, 104, cy - 33 + w3 * 0.6);
            ctx.quadraticCurveTo(86, cy - 42 + w2 * 0.85, 62, cy - 22 + w4 * 0.7);
            ctx.quadraticCurveTo(42, cy - 26 + w1 * 0.75, 18 + Math.sin(phase) * 6, cy - 6 + w3 * 0.65);
            ctx.quadraticCurveTo(44, cy - 2 + w2 * 0.4, 12 + Math.cos(phase + 1.2) * 7, cy + w1 * 0.55);
            ctx.quadraticCurveTo(44, cy + 5 + w3 * 0.4, 22 + Math.cos(phase) * 6, cy + 12 + w4 * 0.6);
            ctx.quadraticCurveTo(50, cy + 29 - w2 * 0.75, 74, cy + 23 - w1 * 0.7);
            ctx.quadraticCurveTo(96, cy + 42 - w3 * 0.85, 122, cy + 33 - w4 * 0.6);
            ctx.quadraticCurveTo(148, cy + 47 - w2 * 0.65, 168, cy + 37 - w1 * 0.45);
            ctx.bezierCurveTo(194, cy + 38, noseX - 6, cy + 30, noseX, cy);
            ctx.closePath();
            ctx.fill();
            const peelTopX = 96 - i * 11 % 58;
            const peelTopY = cy - 36 - Math.sin(phase + 0.6) * 7;
            ctx.fillStyle = "rgba(255, 92, 22, 0.84)";
            ctx.beginPath();
            ctx.ellipse(peelTopX, peelTopY, 13, 5.5, -0.32, 0, Math.PI * 2);
            ctx.fill();
            const peelBotX = 112 - (i + 4) * 11 % 58;
            const peelBotY = cy + 35 + Math.cos(phase + 0.4) * 7;
            ctx.fillStyle = "rgba(255, 84, 20, 0.82)";
            ctx.beginPath();
            ctx.ellipse(peelBotX, peelBotY, 12, 5, 0.3, 0, Math.PI * 2);
            ctx.fill();
            const midGrad = ctx.createLinearGradient(56, cy, noseX - 8, cy);
            midGrad.addColorStop(0, "rgba(255, 96, 18, 0.25)");
            midGrad.addColorStop(0.28, "#ff7d1c");
            midGrad.addColorStop(0.68, "#ffb32b");
            midGrad.addColorStop(1, "#ffe066");
            ctx.fillStyle = midGrad;
            ctx.beginPath();
            ctx.moveTo(noseX - 6, cy);
            ctx.bezierCurveTo(noseX - 10, cy - 22, 182, cy - 30 - w2 * 0.3, 146, cy - 23 + w3 * 0.45);
            ctx.quadraticCurveTo(118, cy - 32 + w4 * 0.6, 92, cy - 16 + w1 * 0.55);
            ctx.quadraticCurveTo(68, cy - 14 + w2 * 0.5, 48 + Math.cos(phase) * 6, cy + w3 * 0.45);
            ctx.quadraticCurveTo(72, cy + 15 - w1 * 0.5, 98, cy + 17 - w4 * 0.55);
            ctx.quadraticCurveTo(124, cy + 31 - w2 * 0.55, 152, cy + 23 - w3 * 0.4);
            ctx.bezierCurveTo(186, cy + 28, noseX - 10, cy + 22, noseX - 6, cy);
            ctx.closePath();
            ctx.fill();
            const innerGrad = ctx.createLinearGradient(108, cy, noseX - 14, cy);
            innerGrad.addColorStop(0, "rgba(255, 210, 74, 0.25)");
            innerGrad.addColorStop(0.35, "#ffe066");
            innerGrad.addColorStop(0.75, "#fff5b0");
            innerGrad.addColorStop(1, "#fffef0");
            ctx.fillStyle = innerGrad;
            ctx.beginPath();
            ctx.moveTo(noseX - 13, cy);
            ctx.bezierCurveTo(noseX - 16, cy - 15, 182, cy - 19 + w1 * 0.2, 154, cy - 12 - w2 * 0.3);
            ctx.quadraticCurveTo(126, cy - 14 + w3 * 0.35, 102 + Math.sin(phase) * 5, cy + w4 * 0.3);
            ctx.quadraticCurveTo(128, cy + 14 - w1 * 0.35, 156, cy + 12 + w2 * 0.3);
            ctx.bezierCurveTo(184, cy + 18, noseX - 16, cy + 15, noseX - 13, cy);
            ctx.closePath();
            ctx.fill();
            const coreR = 24 + Math.sin(phase * 2) * 2.5;
            const coreGrad = ctx.createRadialGradient(192, cy, 2, 188, cy, coreR);
            coreGrad.addColorStop(0, "rgba(255, 255, 255, 1)");
            coreGrad.addColorStop(0.42, "rgba(255, 252, 214, 0.95)");
            coreGrad.addColorStop(0.78, "rgba(255, 224, 110, 0.45)");
            coreGrad.addColorStop(1, "rgba(255, 190, 60, 0)");
            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.ellipse(190, cy, coreR * 1.18, coreR * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            tex.add(i, 0, ox, oy, fw, fh);
          }
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_aura_glow")) {
        const tex = this.textures.createCanvas("flame_aura_glow", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 128, 128);
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
          grad.addColorStop(0, "rgba(255, 228, 140, 0.85)");
          grad.addColorStop(0.32, "rgba(255, 126, 32, 0.56)");
          grad.addColorStop(0.68, "rgba(232, 46, 14, 0.22)");
          grad.addColorStop(1, "rgba(200, 24, 8, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_core_tex")) {
        const tex = this.textures.createCanvas("flame_core_tex", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 64, 64);
          const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 255, 255, 1)");
          grad.addColorStop(0.32, "rgba(255, 252, 206, 0.94)");
          grad.addColorStop(0.64, "rgba(255, 188, 66, 0.42)");
          grad.addColorStop(1, "rgba(255, 110, 20, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_wisp_tex")) {
        const tex = this.textures.createCanvas("flame_wisp_tex", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 64, 64);
          const grad = ctx.createLinearGradient(4, 32, 60, 32);
          grad.addColorStop(0, "rgba(255, 255, 255, 0)");
          grad.addColorStop(0.32, "rgba(255, 255, 255, 0.72)");
          grad.addColorStop(0.72, "rgba(255, 255, 255, 0.96)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0.98)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(60, 32);
          ctx.bezierCurveTo(58, 16, 40, 12, 24, 18);
          ctx.quadraticCurveTo(12, 22, 4, 32);
          ctx.quadraticCurveTo(12, 42, 24, 46);
          ctx.bezierCurveTo(40, 52, 58, 48, 60, 32);
          ctx.closePath();
          ctx.fill();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_ring_tex")) {
        const tex = this.textures.createCanvas("flame_ring_tex", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 128, 128);
          const outerRing = ctx.createRadialGradient(64, 64, 28, 64, 64, 60);
          outerRing.addColorStop(0, "rgba(255, 160, 48, 0)");
          outerRing.addColorStop(0.45, "rgba(255, 128, 28, 0.55)");
          outerRing.addColorStop(0.68, "rgba(255, 232, 130, 0.92)");
          outerRing.addColorStop(0.84, "rgba(255, 112, 24, 0.45)");
          outerRing.addColorStop(1, "rgba(255, 72, 16, 0)");
          ctx.fillStyle = outerRing;
          ctx.beginPath();
          ctx.arc(64, 64, 60, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 252, 224, 0.92)";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(64, 64, 46, 0, Math.PI * 2);
          ctx.stroke();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_spark_tex")) {
        const tex = this.textures.createCanvas("flame_spark_tex", 32, 16);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 32, 16);
          const grad = ctx.createLinearGradient(2, 8, 30, 8);
          grad.addColorStop(0, "rgba(255, 110, 24, 0)");
          grad.addColorStop(0.45, "rgba(255, 198, 72, 0.9)");
          grad.addColorStop(0.82, "rgba(255, 255, 236, 1)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(30, 8);
          ctx.quadraticCurveTo(22, 3, 2, 8);
          ctx.quadraticCurveTo(22, 13, 30, 8);
          ctx.closePath();
          ctx.fill();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("flame_smoke_tex")) {
        const tex = this.textures.createCanvas("flame_smoke_tex", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 64, 64);
          const lobes = [
            [32, 32, 22, 0.52],
            [23, 30, 15, 0.4],
            [40, 34, 15, 0.38],
            [32, 23, 14, 0.35]
          ];
          for (const [lx, ly, lr, la] of lobes) {
            const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
            g.addColorStop(0, `rgba(255, 246, 236, ${la})`);
            g.addColorStop(0.6, `rgba(232, 218, 206, ${la * 0.45})`);
            g.addColorStop(1, "rgba(210, 196, 188, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(lx, ly, lr, 0, Math.PI * 2);
            ctx.fill();
          }
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("ember_px")) {
        const tex = this.textures.createCanvas("ember_px", 16, 16);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 16, 16);
          const ember = ctx.createRadialGradient(8, 8, 1, 8, 8, 7.5);
          ember.addColorStop(0, "rgba(255, 250, 196, 1)");
          ember.addColorStop(0.45, "rgba(255, 148, 36, 0.92)");
          ember.addColorStop(1, "rgba(255, 84, 20, 0)");
          ctx.fillStyle = ember;
          ctx.beginPath();
          ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
          ctx.fill();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      const drawRefHeart = (key, size, topColor, midColor, bottomColor, hiColor, rimColor, outlineColor) => {
        if (this.textures.exists(key)) return;
        const tex = this.textures.createCanvas(key, size, size);
        if (!tex) return;
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, size, size);
        ctx.save();
        const s = size / 256;
        ctx.scale(s, s);
        const heartPath = () => {
          ctx.beginPath();
          ctx.moveTo(128, 224);
          ctx.bezierCurveTo(56, 174, 24, 128, 24, 84);
          ctx.bezierCurveTo(24, 44, 54, 24, 86, 24);
          ctx.bezierCurveTo(106, 24, 120, 36, 128, 52);
          ctx.bezierCurveTo(136, 36, 150, 24, 170, 24);
          ctx.bezierCurveTo(202, 24, 232, 44, 232, 84);
          ctx.bezierCurveTo(232, 128, 200, 174, 128, 224);
          ctx.closePath();
        };
        heartPath();
        ctx.lineWidth = 30;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.strokeStyle = outlineColor;
        ctx.stroke();
        heartPath();
        const grad = ctx.createLinearGradient(0, 24, 0, 224);
        grad.addColorStop(0, topColor);
        grad.addColorStop(0.55, midColor);
        grad.addColorStop(1, bottomColor);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.save();
        heartPath();
        ctx.clip();
        ctx.fillStyle = hiColor;
        ctx.beginPath();
        ctx.ellipse(78, 72, 28, 17, -0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rimColor;
        ctx.beginPath();
        ctx.ellipse(174, 68, 20, 11, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(136, 208);
        ctx.bezierCurveTo(190, 168, 218, 126, 218, 86);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
        tex.refresh();
        tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
      };
      drawRefHeart(
        "heart_full",
        64,
        "#ff6e82",
        "#ff4c68",
        "#e3284b",
        "rgba(255, 222, 230, 0.82)",
        "rgba(255, 175, 190, 0.36)",
        "#5c1322"
      );
      drawRefHeart(
        "hud_heart",
        256,
        "#ff6e82",
        "#ff4c68",
        "#e3284b",
        "rgba(255, 222, 230, 0.82)",
        "rgba(255, 175, 190, 0.36)",
        "#5c1322"
      );
      drawRefHeart(
        "heart_empty",
        64,
        "#523e3b",
        "#42312e",
        "#322422",
        "rgba(255, 255, 255, 0.16)",
        "rgba(255, 255, 255, 0.08)",
        "#221513"
      );
      const drawRefCoin = (key, size) => {
        if (this.textures.exists(key)) return;
        const tex = this.textures.createCanvas(key, size, size);
        if (!tex) return;
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, size, size);
        ctx.save();
        const s = size / 256;
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.arc(128, 128, 102, 0, Math.PI * 2);
        ctx.lineWidth = 30;
        ctx.strokeStyle = "#5e3d0a";
        ctx.stroke();
        const outerGrad = ctx.createLinearGradient(44, 34, 212, 222);
        outerGrad.addColorStop(0, "#fff7ad");
        outerGrad.addColorStop(0.45, "#ffe052");
        outerGrad.addColorStop(1, "#e6a117");
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.arc(128, 128, 102, 0, Math.PI * 2);
        ctx.fill();
        const innerGrad = ctx.createLinearGradient(64, 56, 192, 200);
        innerGrad.addColorStop(0, "#ffe34f");
        innerGrad.addColorStop(0.55, "#ffd026");
        innerGrad.addColorStop(1, "#f2b114");
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(128, 128, 72, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 9;
        ctx.strokeStyle = "#c98612";
        ctx.beginPath();
        ctx.arc(128, 128, 72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 254, 225, 0.72)";
        ctx.lineWidth = 9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(128, 128, 88, Math.PI * 1.06, Math.PI * 1.48, false);
        ctx.stroke();
        ctx.restore();
        tex.refresh();
        tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
      };
      drawRefCoin("coin_gold", 64);
      drawRefCoin("hud_coin", 256);
      const drawRefKey = (key, size, topColor, midColor, bottomColor, hiColor, outlineColor) => {
        if (this.textures.exists(key)) return;
        const tex = this.textures.createCanvas(key, size, size);
        if (!tex) return;
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, size, size);
        ctx.save();
        const s = size / 256;
        ctx.scale(s, s);
        ctx.translate(128, 128);
        ctx.rotate(-Math.PI / 4);
        const bowX = 46;
        const bowR = 58;
        const holeR = 22;
        const drawBodyShapes = (mode) => {
          ctx.beginPath();
          ctx.roundRect(-98, -17, 122, 34, 11);
          if (mode === "stroke") ctx.stroke();
          else ctx.fill();
          ctx.beginPath();
          ctx.roundRect(-90, 6, 25, 40, 7);
          if (mode === "stroke") ctx.stroke();
          else ctx.fill();
          ctx.beginPath();
          ctx.roundRect(-53, 6, 22, 35, 7);
          if (mode === "stroke") ctx.stroke();
          else ctx.fill();
          ctx.beginPath();
          ctx.arc(bowX, 0, bowR, 0, Math.PI * 2);
          if (mode === "stroke") ctx.stroke();
          else ctx.fill();
        };
        ctx.lineWidth = 30;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.strokeStyle = outlineColor;
        drawBodyShapes("stroke");
        const fillGrad = ctx.createLinearGradient(-96, -54, 102, 54);
        fillGrad.addColorStop(0, topColor);
        fillGrad.addColorStop(0.5, midColor);
        fillGrad.addColorStop(1, bottomColor);
        ctx.fillStyle = fillGrad;
        drawBodyShapes("fill");
        ctx.strokeStyle = hiColor;
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-84, -7);
        ctx.lineTo(-4, -7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bowX, 0, bowR - 11, Math.PI * 1.08, Math.PI * 1.72, false);
        ctx.stroke();
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(bowX, 0, holeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = 13;
        ctx.strokeStyle = outlineColor;
        ctx.beginPath();
        ctx.arc(bowX, 0, holeR + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        tex.refresh();
        tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
      };
      drawRefKey(
        "hud_key_empty",
        256,
        "#d5dfe4",
        "#a6b1b7",
        "#808b91",
        "rgba(255, 255, 255, 0.55)",
        "#1e282a"
      );
      drawRefKey(
        "hud_key_gold",
        256,
        "#fff7a6",
        "#ffd83d",
        "#e39b12",
        "rgba(255, 255, 232, 0.72)",
        "#5e3d0a"
      );
      const doorLeafSrc = this.textures.exists("door_leaf") ? this.textures.get("door_leaf").getSourceImage() : null;
      if (doorLeafSrc) {
        if (!this.textures.exists("door_leaf_left")) {
          const tex = this.textures.createCanvas("door_leaf_left", 256, 256);
          if (tex) {
            const ctx = tex.getContext();
            this.enableHighQualitySmoothing(ctx);
            ctx.clearRect(0, 0, 256, 256);
            ctx.drawImage(doorLeafSrc, 0, 0, 128, 256, 0, 0, 128, 256);
            ctx.globalCompositeOperation = "source-atop";
            ctx.fillStyle = "rgba(72, 34, 14, 0.45)";
            ctx.fillRect(126, 0, 2, 256);
            ctx.globalCompositeOperation = "source-over";
            tex.refresh();
            tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
          }
        }
        if (!this.textures.exists("door_leaf_right")) {
          const tex = this.textures.createCanvas("door_leaf_right", 256, 256);
          if (tex) {
            const ctx = tex.getContext();
            this.enableHighQualitySmoothing(ctx);
            ctx.clearRect(0, 0, 256, 256);
            ctx.drawImage(doorLeafSrc, 128, 0, 128, 256, 128, 0, 128, 256);
            ctx.globalCompositeOperation = "source-atop";
            ctx.fillStyle = "rgba(72, 34, 14, 0.45)";
            ctx.fillRect(128, 0, 2, 256);
            ctx.globalCompositeOperation = "source-over";
            tex.refresh();
            tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
          }
        }
      }
      const doorGlowSrc = this.textures.exists("door_glow") ? this.textures.get("door_glow").getSourceImage() : null;
      if (doorGlowSrc && !this.textures.exists("door_portal_glow")) {
        const tex = this.textures.createCanvas("door_portal_glow", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 256, 256);
          ctx.drawImage(doorGlowSrc, 0, 0);
          ctx.globalCompositeOperation = "source-atop";
          const rad = ctx.createRadialGradient(128, 150, 10, 128, 148, 108);
          rad.addColorStop(0, "#fffdf0");
          rad.addColorStop(0.32, "#ffef9c");
          rad.addColorStop(0.72, "#ffc94d");
          rad.addColorStop(1, "#d97a28");
          ctx.fillStyle = rad;
          ctx.fillRect(0, 0, 256, 256);
          ctx.fillStyle = "rgba(255, 252, 224, 0.28)";
          ctx.beginPath();
          ctx.moveTo(96, 42);
          ctx.lineTo(132, 42);
          ctx.lineTo(106, 244);
          ctx.lineTo(66, 244);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255, 250, 210, 0.22)";
          ctx.beginPath();
          ctx.moveTo(142, 42);
          ctx.lineTo(170, 42);
          ctx.lineTo(186, 244);
          ctx.lineTo(144, 244);
          ctx.closePath();
          ctx.fill();
          const edge = ctx.createLinearGradient(58, 0, 198, 0);
          edge.addColorStop(0, "rgba(130, 58, 14, 0.35)");
          edge.addColorStop(0.14, "rgba(130, 58, 14, 0)");
          edge.addColorStop(0.86, "rgba(130, 58, 14, 0)");
          edge.addColorStop(1, "rgba(130, 58, 14, 0.35)");
          ctx.fillStyle = edge;
          ctx.fillRect(0, 0, 256, 256);
          ctx.globalCompositeOperation = "source-over";
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("door_threshold_aura")) {
        const tex = this.textures.createCanvas("door_threshold_aura", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 256, 256);
          const aura = ctx.createRadialGradient(128, 152, 12, 128, 152, 118);
          aura.addColorStop(0, "rgba(255, 244, 178, 0.62)");
          aura.addColorStop(0.45, "rgba(255, 214, 98, 0.26)");
          aura.addColorStop(1, "rgba(255, 195, 70, 0)");
          ctx.fillStyle = aura;
          ctx.fillRect(0, 0, 256, 256);
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("unlock_ring_px")) {
        const tex = this.textures.createCanvas("unlock_ring_px", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 128, 128);
          ctx.strokeStyle = "rgba(255, 215, 64, 0.85)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(64, 64, 48, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#fffce0";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(64, 64, 48, 0, Math.PI * 2);
          ctx.stroke();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("checkpoint_glow")) {
        const tex = this.textures.createCanvas("checkpoint_glow", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 128, 128);
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
          grad.addColorStop(0, "rgba(255, 252, 220, 0.95)");
          grad.addColorStop(0.28, "rgba(255, 224, 112, 0.62)");
          grad.addColorStop(0.62, "rgba(255, 186, 66, 0.22)");
          grad.addColorStop(1, "rgba(255, 168, 48, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("confetti_px")) {
        const tex = this.textures.createCanvas("confetti_px", 16, 16);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 16, 16);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(2, 4, 12, 8, 2.5);
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          ctx.fillRect(3, 5, 10, 2);
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      const drawUiStar = (key, fillTop, fillMid, fillBottom, strokeCol, glossAlpha) => {
        if (this.textures.exists(key)) return;
        const size = 256;
        const tex = this.textures.createCanvas(key, size, size);
        if (!tex) return;
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, size, size);
        const cx = size * 0.5;
        const cy = size * 0.53;
        const outerR = 104;
        const innerR = 52;
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const angle = -Math.PI / 2 + i * Math.PI / 5;
          pts.push({
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r
          });
        }
        const traceRoundedStar = () => {
          ctx.beginPath();
          const n = pts.length;
          for (let i = 0; i < n; i++) {
            const prev = pts[(i - 1 + n) % n];
            const curr = pts[i];
            const next = pts[(i + 1) % n];
            const t = i % 2 === 0 ? 0.24 : 0.16;
            const p1x = curr.x + (prev.x - curr.x) * t;
            const p1y = curr.y + (prev.y - curr.y) * t;
            const p2x = curr.x + (next.x - curr.x) * t;
            const p2y = curr.y + (next.y - curr.y) * t;
            if (i === 0) ctx.moveTo(p1x, p1y);
            else ctx.lineTo(p1x, p1y);
            ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
          }
          ctx.closePath();
        };
        traceRoundedStar();
        ctx.lineWidth = 30;
        ctx.lineJoin = "round";
        ctx.strokeStyle = strokeCol;
        ctx.stroke();
        traceRoundedStar();
        const grad = ctx.createLinearGradient(0, cy - outerR, 0, cy + outerR);
        grad.addColorStop(0, fillTop);
        grad.addColorStop(0.5, fillMid);
        grad.addColorStop(1, fillBottom);
        ctx.fillStyle = grad;
        ctx.fill();
        if (glossAlpha > 0) {
          ctx.save();
          traceRoundedStar();
          ctx.clip();
          const hiGrad = ctx.createRadialGradient(cx - 18, cy - 36, 8, cx - 10, cy - 22, 84);
          hiGrad.addColorStop(0, `rgba(255, 255, 232, ${glossAlpha})`);
          hiGrad.addColorStop(0.65, `rgba(255, 252, 200, ${glossAlpha * 0.35})`);
          hiGrad.addColorStop(1, "rgba(255, 252, 200, 0)");
          ctx.fillStyle = hiGrad;
          ctx.fillRect(0, 0, size, size);
          ctx.restore();
        }
        tex.refresh();
        tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
      };
      drawUiStar("hud_star", "#fff9ad", "#ffde45", "#f2ad12", "#5e3d0a", 0.72);
      drawUiStar("ui_star_filled", "#fff9ad", "#ffde45", "#f2ad12", "#5e3d0a", 0.72);
      drawUiStar("ui_star_empty", "#cbc7b8", "#b0ab9a", "#8f8a79", "#5c5749", 0.2);
      if (!this.textures.exists("title_mist_tex")) {
        const tex = this.textures.createCanvas("title_mist_tex", 512, 256);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 512, 256);
          const puffs = [
            [70, 148, 128, 56, 0.28],
            [190, 134, 152, 64, 0.24],
            [322, 154, 140, 58, 0.27],
            [448, 140, 136, 60, 0.25],
            [125, 178, 118, 44, 0.2],
            [268, 172, 132, 48, 0.22],
            [402, 176, 122, 46, 0.2],
            [24, 166, 108, 42, 0.18]
          ];
          for (const [px, py, rx, ry, a] of puffs) {
            for (const wrapX of [-512, 0, 512]) {
              ctx.save();
              ctx.translate(px + wrapX, py);
              ctx.scale(1, ry / rx);
              const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
              grad.addColorStop(0, `rgba(215, 255, 248, ${a})`);
              grad.addColorStop(0.5, `rgba(165, 240, 232, ${a * 0.52})`);
              grad.addColorStop(1, "rgba(140, 230, 224, 0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(0, 0, rx, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
          ctx.globalCompositeOperation = "destination-in";
          const vFade = ctx.createLinearGradient(0, 0, 0, 256);
          vFade.addColorStop(0, "rgba(255,255,255,0)");
          vFade.addColorStop(0.28, "rgba(255,255,255,1)");
          vFade.addColorStop(0.76, "rgba(255,255,255,1)");
          vFade.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = vFade;
          ctx.fillRect(0, 0, 512, 256);
          ctx.globalCompositeOperation = "source-over";
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("title_firefly_tex")) {
        const tex = this.textures.createCanvas("title_firefly_tex", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 32, 32);
          const g = ctx.createRadialGradient(16, 16, 0.5, 16, 16, 15);
          g.addColorStop(0, "rgba(255, 255, 255, 1)");
          g.addColorStop(0.24, "rgba(255, 255, 240, 0.92)");
          g.addColorStop(0.55, "rgba(255, 255, 255, 0.32)");
          g.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("title_play_glow")) {
        const tex = this.textures.createCanvas("title_play_glow", 256, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 256, 128);
          ctx.save();
          ctx.translate(128, 64);
          ctx.scale(1, 0.5);
          const g = ctx.createRadialGradient(0, 0, 18, 0, 0, 122);
          g.addColorStop(0, "rgba(154, 255, 140, 0.9)");
          g.addColorStop(0.48, "rgba(92, 232, 118, 0.45)");
          g.addColorStop(0.78, "rgba(255, 236, 128, 0.16)");
          g.addColorStop(1, "rgba(92, 232, 118, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 122, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("title_star_flash")) {
        const tex = this.textures.createCanvas("title_star_flash", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 128, 128);
          const bloom = ctx.createRadialGradient(64, 64, 2, 64, 64, 54);
          bloom.addColorStop(0, "rgba(255, 255, 255, 0.98)");
          bloom.addColorStop(0.22, "rgba(255, 246, 198, 0.72)");
          bloom.addColorStop(0.55, "rgba(255, 218, 108, 0.22)");
          bloom.addColorStop(1, "rgba(255, 200, 72, 0)");
          ctx.fillStyle = bloom;
          ctx.fillRect(0, 0, 128, 128);
          ctx.save();
          ctx.translate(64, 64);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "rgba(255, 248, 212, 0.82)";
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.quadraticCurveTo(3.5, -3.5, 28, 0);
          ctx.quadraticCurveTo(3.5, 3.5, 0, 28);
          ctx.quadraticCurveTo(-3.5, 3.5, -28, 0);
          ctx.quadraticCurveTo(-3.5, -3.5, 0, -28);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.translate(64, 64);
          ctx.fillStyle = "rgba(255, 255, 250, 0.98)";
          ctx.beginPath();
          ctx.moveTo(0, -60);
          ctx.quadraticCurveTo(5.5, -5.5, 60, 0);
          ctx.quadraticCurveTo(5.5, 5.5, 0, 60);
          ctx.quadraticCurveTo(-5.5, 5.5, -60, 0);
          ctx.quadraticCurveTo(-5.5, -5.5, 0, -60);
          ctx.closePath();
          ctx.fill();
          const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
          core.addColorStop(0, "rgba(255, 255, 255, 1)");
          core.addColorStop(0.55, "rgba(255, 255, 245, 0.85)");
          core.addColorStop(1, "rgba(255, 255, 245, 0)");
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          tex.refresh();
          tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
    }
    createAnimations() {
      if (!this.anims.exists("dragon_boy_run_start")) {
        this.anims.create({
          key: "dragon_boy_run_start",
          frames: this.anims.generateFrameNumbers("dragon_boy_run_sheet", {
            frames: [0, 1, 2, 3]
          }),
          frameRate: 18,
          repeat: 0
        });
      }
      if (!this.anims.exists("dragon_boy_run_loop")) {
        this.anims.create({
          key: "dragon_boy_run_loop",
          frames: this.anims.generateFrameNumbers("dragon_boy_run_sheet", {
            frames: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
          }),
          frameRate: 14,
          repeat: -1
        });
      }
      if (!this.anims.exists("dragon_boy_run_stop")) {
        this.anims.create({
          key: "dragon_boy_run_stop",
          frames: this.anims.generateFrameNumbers("dragon_boy_run_sheet", {
            frames: [23, 24, 25]
          }),
          frameRate: 18,
          repeat: 0
        });
      }
      if (!this.anims.exists("dragon_boy_jump_rise")) {
        this.anims.create({
          key: "dragon_boy_jump_rise",
          frames: this.anims.generateFrameNumbers("dragon_boy_jump_sheet", {
            frames: [1, 2, 3, 4, 7, 8, 9]
          }),
          frameRate: 16,
          repeat: 0
        });
      }
      if (!this.anims.exists("dragon_boy_jump_apex")) {
        this.anims.create({
          key: "dragon_boy_jump_apex",
          frames: this.anims.generateFrameNumbers("dragon_boy_jump_sheet", {
            frames: [9, 10, 11]
          }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("dragon_boy_jump_fall")) {
        this.anims.create({
          key: "dragon_boy_jump_fall",
          frames: this.anims.generateFrameNumbers("dragon_boy_jump_sheet", {
            frames: [12, 13, 14, 15, 16, 18]
          }),
          frameRate: 14,
          repeat: 0
        });
      }
      if (!this.anims.exists("dragon_boy_jump_land")) {
        this.anims.create({
          key: "dragon_boy_jump_land",
          frames: this.anims.generateFrameNumbers("dragon_boy_jump_sheet", {
            frames: [19, 20, 21, 22, 25, 26, 27]
          }),
          frameRate: 22,
          repeat: 0
        });
      }
      if (!this.anims.exists("dragon_boy_breath")) {
        this.anims.create({
          key: "dragon_boy_breath",
          frames: this.anims.generateFrameNumbers("dragon_boy_flame_sheet", {
            frames: [0, 1, 1, 1, 0]
          }),
          frameRate: 15,
          repeat: 0
        });
      }
      if (!this.anims.exists("flame_stream_loop")) {
        this.anims.create({
          key: "flame_stream_loop",
          frames: Array.from({ length: 8 }, (_, frame) => ({
            key: "flame_stream_sheet",
            frame
          })),
          frameRate: 22,
          repeat: -1
        });
      }
      if (!this.anims.exists("hedgehog_patrol")) {
        this.anims.create({
          key: "hedgehog_patrol",
          frames: this.anims.generateFrameNumbers("hedgehog_walk", { start: 6, end: 21 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("key_float")) {
        this.anims.create({
          key: "key_float",
          frames: this.anims.generateFrameNumbers("golden_key_anim", { start: 0, end: 23 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("star_float")) {
        this.anims.create({
          key: "star_float",
          frames: this.anims.generateFrameNumbers("berry_gem_anim", { start: 0, end: 23 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("boss_bull_charge")) {
        this.anims.create({
          key: "boss_bull_charge",
          frames: this.anims.generateFrameNumbers("boss_bull_charge_anim", {
            frames: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
          }),
          frameRate: 14,
          repeat: -1
        });
      }
      if (!this.anims.exists("boss_bull_angry")) {
        this.anims.create({
          key: "boss_bull_angry",
          frames: this.anims.generateFrameNumbers("boss_bull_angry_anim", {
            start: 3,
            end: 18
          }),
          frameRate: 14,
          repeat: -1
        });
      }
      if (!this.anims.exists("boss_bull_recover")) {
        this.anims.create({
          key: "boss_bull_recover",
          frames: this.anims.generateFrameNumbers("boss_bull_angry_anim", {
            frames: [24, 25, 26, 27]
          }),
          frameRate: 10,
          repeat: 0
        });
      }
      if (!this.anims.exists("boss_bull_jump_windup")) {
        this.anims.create({
          key: "boss_bull_jump_windup",
          frames: this.anims.generateFrameNumbers("boss_bull_jump_ram_anim", {
            frames: [2, 3, 4, 5, 6]
          }),
          frameRate: 12,
          repeat: 0
        });
      }
      if (!this.anims.exists("boss_bull_jump_leap")) {
        this.anims.create({
          key: "boss_bull_jump_leap",
          frames: this.anims.generateFrameNumbers("boss_bull_jump_ram_anim", {
            frames: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
          }),
          frameRate: 14,
          repeat: 0
        });
      }
      if (!this.anims.exists("boss_bull_jump_land")) {
        this.anims.create({
          key: "boss_bull_jump_land",
          frames: this.anims.generateFrameNumbers("boss_bull_jump_ram_anim", {
            frames: [22, 23, 24, 25, 26, 27, 28]
          }),
          frameRate: 14,
          repeat: 0
        });
      }
      if (!this.anims.exists("bat_fly")) {
        this.anims.create({
          key: "bat_fly",
          frames: this.anims.generateFrameNumbers("bat_fly_anim", {
            frames: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25]
          }),
          frameRate: 12,
          repeat: -1
        });
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global());

  // src/audio.ts
  var import_phaser2 = __toESM(require_phaser_global());
  var AudioManager = class {
    constructor(scene, initialMuted = false, initialMusicVolume = 0.15, initialSfxVolume = 0.15) {
      this.currentBgmKey = "bgm_menu";
      this.bgmBaseVolume = 0.34;
      this.musicVolume = 0.15;
      this.sfxVolume = 0.15;
      this.muted = false;
      this.unlocked = false;
      this.bgmFadedOut = false;
      this.scene = scene;
      this.muted = initialMuted;
      this.musicVolume = import_phaser2.default.Math.Clamp(initialMusicVolume, 0, 1);
      this.sfxVolume = import_phaser2.default.Math.Clamp(initialSfxVolume, 0, 1);
      this.scene.sound.mute = initialMuted;
    }
    getEffectiveBgmVolume() {
      if (this.musicVolume <= 1e-3) return 0;
      return import_phaser2.default.Math.Clamp(this.bgmBaseVolume * (this.musicVolume / 0.5), 0, 1);
    }
    getEffectiveSfxVolume(baseVolume) {
      if (this.sfxVolume <= 1e-3) return 0;
      return import_phaser2.default.Math.Clamp(baseVolume * (this.sfxVolume / 0.5), 0, 1);
    }
    cancelBgmFade() {
      if (this.bgmFadeTween) {
        this.bgmFadeTween.stop();
        this.bgmFadeTween = void 0;
      }
    }
    setRawBgmVolume(vol) {
      if (this.bgm && "setVolume" in this.bgm && typeof this.bgm.setVolume === "function") {
        this.bgm.setVolume(import_phaser2.default.Math.Clamp(vol, 0, 1));
      }
    }
    getRawBgmVolume() {
      if (this.bgm && "volume" in this.bgm) {
        const v = this.bgm.volume;
        if (typeof v === "number" && Number.isFinite(v)) return v;
      }
      return this.getEffectiveBgmVolume();
    }
    getMusicVolume() {
      return this.musicVolume;
    }
    getSfxVolume() {
      return this.sfxVolume;
    }
    setMusicVolume(volume) {
      this.musicVolume = import_phaser2.default.Math.Clamp(volume, 0, 1);
      if (this.muted && this.musicVolume > 1e-3) {
        this.setMuted(false);
      }
      if (this.bgmFadedOut) return;
      this.cancelBgmFade();
      const eff = this.getEffectiveBgmVolume();
      this.setRawBgmVolume(eff);
      if (this.unlocked && !this.muted && eff > 0 && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    setSfxVolume(volume) {
      this.sfxVolume = import_phaser2.default.Math.Clamp(volume, 0, 1);
      if (this.muted && this.sfxVolume > 1e-3) {
        this.setMuted(false);
      }
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (!this.bgmFadedOut) {
          if (this.bgm && !this.bgm.isPlaying && !this.muted) {
            this.setRawBgmVolume(this.getEffectiveBgmVolume());
            this.bgm.play();
          } else if (!this.bgm) {
            this.startCurrentBgm();
          }
        }
        return;
      }
      this.unlocked = true;
      const ctx = this.scene.sound.context;
      if (ctx && ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
      if (!this.bgmFadedOut) {
        this.startCurrentBgm();
      }
    }
    startCurrentBgm(fadeInMs = 0) {
      if (!this.scene.cache.audio.exists(this.currentBgmKey)) return;
      this.cancelBgmFade();
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
      const targetVol = this.getEffectiveBgmVolume();
      const startVol = fadeInMs > 0 ? 1e-4 : targetVol;
      this.bgm = this.scene.sound.add(this.currentBgmKey, {
        loop: true,
        volume: startVol
      });
      if (!this.muted) {
        this.bgm.play();
        if (fadeInMs > 0 && targetVol > 1e-3 && this.scene.tweens) {
          const bgmRef = this.bgm;
          this.bgmFadeTween = this.scene.tweens.addCounter({
            from: 0,
            to: 1,
            duration: fadeInMs,
            ease: "Sine.easeOut",
            onUpdate: (tw) => {
              if (this.bgm !== bgmRef || this.bgmFadedOut) return;
              const p = tw.getValue() ?? 1;
              this.setRawBgmVolume(this.getEffectiveBgmVolume() * p);
            },
            onComplete: () => {
              this.bgmFadeTween = void 0;
              if (this.bgm === bgmRef && !this.bgmFadedOut) {
                this.setRawBgmVolume(this.getEffectiveBgmVolume());
              }
            }
          });
        }
      }
    }
    setBgmTrack(key, volume = 0.34, fadeInMs = 320) {
      const wasFadedOut = this.bgmFadedOut;
      this.bgmFadedOut = false;
      this.cancelBgmFade();
      this.bgmBaseVolume = volume;
      const eff = this.getEffectiveBgmVolume();
      if (this.currentBgmKey === key && this.bgm) {
        if (this.unlocked && !this.muted && !this.bgm.isPlaying) {
          if (wasFadedOut && fadeInMs > 0 && eff > 1e-3 && this.scene.tweens) {
            const bgmRef = this.bgm;
            this.setRawBgmVolume(1e-4);
            this.bgm.play();
            this.bgmFadeTween = this.scene.tweens.addCounter({
              from: 0,
              to: 1,
              duration: fadeInMs,
              ease: "Sine.easeOut",
              onUpdate: (tw) => {
                if (this.bgm !== bgmRef || this.bgmFadedOut) return;
                const p = tw.getValue() ?? 1;
                this.setRawBgmVolume(this.getEffectiveBgmVolume() * p);
              },
              onComplete: () => {
                this.bgmFadeTween = void 0;
                if (this.bgm === bgmRef && !this.bgmFadedOut) {
                  this.setRawBgmVolume(this.getEffectiveBgmVolume());
                }
              }
            });
          } else {
            this.setRawBgmVolume(eff);
            this.bgm.play();
          }
        } else {
          this.setRawBgmVolume(eff);
        }
        return;
      }
      this.currentBgmKey = key;
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
      if (this.unlocked) {
        this.startCurrentBgm(fadeInMs);
      }
    }
    fadeOutBgm(durationMs = 1e3) {
      this.bgmFadedOut = true;
      this.cancelBgmFade();
      if (!this.bgm || !this.bgm.isPlaying) {
        if (this.bgm) {
          this.setRawBgmVolume(0);
          this.bgm.stop();
        }
        return;
      }
      const bgmRef = this.bgm;
      const startVol = this.getRawBgmVolume();
      if (startVol <= 1e-3 || durationMs <= 0 || !this.scene.tweens) {
        this.setRawBgmVolume(0);
        bgmRef.stop();
        return;
      }
      this.bgmFadeTween = this.scene.tweens.addCounter({
        from: startVol,
        to: 0,
        duration: durationMs,
        ease: "Sine.easeOut",
        onUpdate: (tw) => {
          if (this.bgm !== bgmRef) return;
          const val = tw.getValue() ?? 0;
          this.setRawBgmVolume(val);
        },
        onComplete: () => {
          this.bgmFadeTween = void 0;
          if (this.bgm === bgmRef) {
            this.setRawBgmVolume(0);
            bgmRef.stop();
          }
        }
      });
    }
    getCurrentBgmKey() {
      return this.currentBgmKey;
    }
    playSfx(key, volume = 0.65, rate = 1) {
      if (this.muted || !this.unlocked) return;
      const eff = this.getEffectiveSfxVolume(volume);
      if (eff <= 1e-3) return;
      if (key === "sfx_step") {
        this.playProceduralStep(eff, rate);
        return;
      }
      if (key === "sfx_land") {
        this.playProceduralLand(eff, rate);
        return;
      }
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume: eff, rate });
      }
    }
    getWebAudioContext() {
      const ctx = this.scene.sound.context;
      if (!ctx || ctx.state !== "running") return null;
      return ctx;
    }
    playProceduralStep(volume, rate) {
      const ctx = this.getWebAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = 0.062;
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(185 * rate, now);
      osc.frequency.exponentialRampToValueAtTime(78 * rate, now + dur);
      oscGain.gain.setValueAtTime(1e-4, now);
      oscGain.gain.linearRampToValueAtTime(volume * 0.42, now + 5e-3);
      oscGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
      const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.045));
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(920 * rate, now);
      filter.Q.setValueAtTime(1.4, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(volume * 0.22, now);
      noiseGain.gain.exponentialRampToValueAtTime(1e-4, now + 0.045);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    }
    playProceduralLand(volume, rate) {
      const ctx = this.getWebAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = 0.11;
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145 * rate, now);
      osc.frequency.exponentialRampToValueAtTime(48 * rate, now + dur);
      oscGain.gain.setValueAtTime(1e-4, now);
      oscGain.gain.linearRampToValueAtTime(volume * 0.58, now + 6e-3);
      oscGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
      const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.075));
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.5);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(640 * rate, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(volume * 0.28, now);
      noiseGain.gain.exponentialRampToValueAtTime(1e-4, now + 0.075);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    }
    isMuted() {
      return this.muted;
    }
    isBgmPlaying() {
      return Boolean(this.bgm?.isPlaying);
    }
    isBgmFadedOut() {
      return this.bgmFadedOut;
    }
    setMuted(mute) {
      this.muted = mute;
      this.scene.sound.mute = mute;
      if (!mute && !this.bgmFadedOut && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        this.setRawBgmVolume(this.getEffectiveBgmVolume());
        this.bgm.play();
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    destroy() {
      this.cancelBgmFade();
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameBus = new eventemitter3_default();

  // src/levels.ts
  var BLOCK_SPAN = 118;
  function halfWidthOf(blocks) {
    return (blocks * BLOCK_SPAN + 6) * 0.5;
  }
  function hogOn(plat, speed, insetLeft = 28, insetRight = 28) {
    const hw = halfWidthOf(plat.blocks);
    const minX = Math.round(plat.x - hw + insetLeft);
    const maxX = Math.round(plat.x + hw - insetRight);
    return {
      x: Math.round((minX + maxX) * 0.5),
      y: plat.y,
      minX,
      maxX,
      speed
    };
  }
  function batAt(x, y, span, speed, worldWidth, ampY = 22, freqY = 3.2) {
    return {
      x,
      y,
      minX: Math.max(110, x - span),
      maxX: Math.min(worldWidth - 110, x + span),
      speed,
      ampY,
      freqY
    };
  }
  function rockAbove(x, platY, intervalSec, initialDelaySec, fallSpeed, dropDist = 330) {
    return {
      x,
      spawnY: Math.max(24, platY - dropDist),
      warnY: Math.max(72, platY - Math.round(dropDist * 0.68)),
      intervalSec,
      initialDelaySec,
      fallSpeed
    };
  }
  function buildLevel1() {
    const worldWidth = 4450;
    const worldHeight = 980;
    const p0 = { x: 220, y: 830, blocks: 3 };
    const p1 = { x: 560, y: 775, blocks: 2 };
    const p2 = { x: 890, y: 715, blocks: 2 };
    const p3 = { x: 1225, y: 760, blocks: 2 };
    const p4 = { x: 1810, y: 690, blocks: 2 };
    const p5 = { x: 2140, y: 625, blocks: 2 };
    const p6 = { x: 2480, y: 460, blocks: 3 };
    const p7 = { x: 2830, y: 520, blocks: 2 };
    const p8 = { x: 3170, y: 595, blocks: 2 };
    const pKey = { x: 3210, y: 415, blocks: 2 };
    const p9 = { x: 3745, y: 540, blocks: 2 };
    const p10 = { x: 4100, y: 490, blocks: 3 };
    const s1Step = { x: 1035, y: 625, blocks: 1 };
    const s1Perch = { x: 1170, y: 540, blocks: 1 };
    const s2Perch = { x: 2460, y: 285, blocks: 1 };
    const s3Step = { x: 3840, y: 445, blocks: 1 };
    const s3Perch = { x: 3990, y: 355, blocks: 1 };
    return {
      id: 1,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 1: \u0422\u0438\u0445\u0430\u044F \u043F\u043E\u043B\u044F\u043D\u043A\u0430",
      subtitle: "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0443\u0442\u044C \u0441\u043B\u0435\u0432\u0430 \u043D\u0430\u043F\u0440\u0430\u0432\u043E: \u0441\u043E\u0431\u0435\u0440\u0438 \u043A\u043B\u044E\u0447 \u0438 \u043E\u0442\u043A\u0440\u043E\u0439 \u0434\u0432\u0435\u0440\u044C",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_1" },
      spawn: { x: 160, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 4160, y: p10.y },
      checkpoints: [{ x: p6.x, y: p6.y }],
      platforms: [p0, p1, p2, p3, p4, p5, p6, p7, p8, pKey, p9, p10, s1Step, s1Perch, s2Perch, s3Step, s3Perch],
      movingPlatforms: [
        { x: 1455, y: 745, endX: 1580, endY: 705, speed: 76 },
        { x: 3400, y: 585, endX: 3515, endY: 550, speed: 80 }
      ],
      mushrooms: [
        { x: 2210, y: p5.y, bounceVy: -840 },
        { x: 3170, y: p8.y, bounceVy: -845 },
        { x: 2350, y: p6.y, bounceVy: -850 }
      ],
      hedgehogs: [hogOn(p2, 56), hogOn(p4, 60), hogOn(p7, 62), hogOn(p9, 64)],
      bats: [],
      rockDroppers: [],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel2() {
    const worldWidth = 1560;
    const worldHeight = 3100;
    const p0 = { x: 780, y: 2940, blocks: 4 };
    const p1 = { x: 420, y: 2855, blocks: 2 };
    const p2 = { x: 260, y: 2770, blocks: 2 };
    const p3 = { x: 460, y: 2595, blocks: 2 };
    const p4 = { x: 810, y: 2515, blocks: 2 };
    const p5 = { x: 1160, y: 2430, blocks: 2 };
    const p6 = { x: 1e3, y: 2245, blocks: 3 };
    const p7 = { x: 460, y: 1975, blocks: 2 };
    const p8 = { x: 780, y: 1890, blocks: 2 };
    const p9 = { x: 1100, y: 1805, blocks: 2 };
    const p10 = { x: 940, y: 1620, blocks: 2 };
    const p11 = { x: 610, y: 1535, blocks: 2 };
    const p12 = { x: 330, y: 1450, blocks: 3 };
    const p13 = { x: 1020, y: 1200, blocks: 2 };
    const p14 = { x: 1280, y: 1115, blocks: 2 };
    const p15 = { x: 1080, y: 930, blocks: 2 };
    const p16 = { x: 750, y: 845, blocks: 2 };
    const p17 = { x: 420, y: 760, blocks: 2 };
    const pKey = { x: 205, y: 680, blocks: 1 };
    const p18 = { x: 640, y: 675, blocks: 2 };
    const p19 = { x: 780, y: 490, blocks: 2 };
    const p19b = { x: 520, y: 415, blocks: 2 };
    const p20 = { x: 780, y: 340, blocks: 3 };
    const s1Perch = { x: 190, y: 2510, blocks: 1 };
    const s2Perch = { x: 1190, y: 1545, blocks: 1 };
    const s3Perch = { x: 1060, y: 415, blocks: 1 };
    return {
      id: 2,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 2: \u0413\u0440\u0438\u0431\u043D\u044B\u0435 \u043A\u0440\u043E\u043D\u044B",
      subtitle: "\u0412\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0439 \u043F\u043E\u0434\u044A\u0451\u043C \u0432\u0432\u0435\u0440\u0445 \u043F\u043E \u0434\u0440\u0435\u0432\u043D\u0438\u043C \u0432\u0435\u0442\u0432\u044F\u043C \u043A \u0432\u0435\u0440\u0448\u0438\u043D\u0435 \u043A\u0440\u043E\u043D\u044B!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_1" },
      spawn: { x: 780, y: p0.y },
      spawnFacing: -1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 780, y: p20.y },
      checkpoints: [
        { x: p6.x, y: p6.y },
        { x: p12.x, y: p12.y }
      ],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        p15,
        p16,
        p17,
        pKey,
        p18,
        p19,
        p19b,
        p20,
        s1Perch,
        s2Perch,
        s3Perch
      ],
      movingPlatforms: [
        { x: 680, y: 2220, endX: 680, endY: 1980, speed: 84 },
        { x: 600, y: 1430, endX: 810, endY: 1210, speed: 88 }
      ],
      mushrooms: [
        { x: 220, y: p2.y, bounceVy: -845 },
        { x: 1220, y: p5.y, bounceVy: -850 },
        { x: 1160, y: p9.y, bounceVy: -850 },
        { x: 1340, y: p14.y, bounceVy: -850 },
        { x: 685, y: p18.y, bounceVy: -850 }
      ],
      hedgehogs: [
        hogOn(p3, 66),
        hogOn(p7, 68),
        hogOn(p11, 70),
        hogOn(p13, 72),
        hogOn(p19, 72)
      ],
      bats: [
        batAt(660, 2410, 170, 94, worldWidth, 18, 3),
        batAt(940, 1510, 165, 98, worldWidth, 20, 3.1),
        batAt(750, 735, 175, 102, worldWidth, 20, 3.2),
        batAt(190, 2410, 110, 96, worldWidth, 16, 3.3),
        batAt(1190, 1450, 120, 98, worldWidth, 16, 3.3)
      ],
      rockDroppers: [
        rockAbove(780, p8.y, 3.25, 1.3, 310, 310),
        rockAbove(1080, p15.y, 3.15, 1.8, 315, 310)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel3() {
    const worldWidth = 4800;
    const worldHeight = 1120;
    const p0 = { x: 4560, y: 960, blocks: 3 };
    const p1 = { x: 4200, y: 900, blocks: 2 };
    const p2 = { x: 3860, y: 835, blocks: 2 };
    const p3 = { x: 3520, y: 900, blocks: 2 };
    const p4 = { x: 3170, y: 725, blocks: 2 };
    const p5 = { x: 2560, y: 780, blocks: 3 };
    const p6 = { x: 2200, y: 705, blocks: 2 };
    const p7 = { x: 1865, y: 625, blocks: 2 };
    const p8 = { x: 1270, y: 690, blocks: 2 };
    const pKey = { x: 1250, y: 505, blocks: 2 };
    const p9 = { x: 950, y: 615, blocks: 2 };
    const p10 = { x: 610, y: 535, blocks: 2 };
    const p11 = { x: 250, y: 460, blocks: 3 };
    const s1Step = { x: 4040, y: 750, blocks: 1 };
    const s1Perch = { x: 4180, y: 665, blocks: 1 };
    const s2Perch = { x: 2830, y: 595, blocks: 1 };
    const s3Perch = { x: 595, y: 360, blocks: 1 };
    return {
      id: 3,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 3: \u0412\u0435\u0440\u0448\u0438\u043D\u0430 \u0434\u0440\u0430\u043A\u043E\u043D\u0430",
      subtitle: "\u041F\u043E\u0445\u043E\u0434 \u0441\u043F\u0440\u0430\u0432\u0430 \u043D\u0430\u043B\u0435\u0432\u043E \u043F\u043E \u0433\u043E\u0440\u043D\u044B\u043C \u043E\u0441\u0442\u0440\u043E\u0432\u0430\u043C \u043D\u0430\u0434 \u0432\u043E\u0434\u043E\u043F\u0430\u0434\u043E\u043C!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_2" },
      spawn: { x: 4600, y: p0.y },
      spawnFacing: -1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 200, y: p11.y },
      checkpoints: [{ x: p5.x, y: p5.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        pKey,
        p9,
        p10,
        p11,
        s1Step,
        s1Perch,
        s2Perch,
        s3Perch
      ],
      movingPlatforms: [
        { x: 2955, y: 735, endX: 2835, endY: 770, speed: 94 },
        { x: 1650, y: 645, endX: 1485, endY: 680, speed: 98 }
      ],
      mushrooms: [
        { x: 3455, y: p3.y, bounceVy: -850 },
        { x: 2690, y: p5.y, bounceVy: -855 },
        { x: 1200, y: p8.y, bounceVy: -855 }
      ],
      hedgehogs: [
        hogOn(p1, 74),
        hogOn(p6, 78),
        hogOn(p8, 76, 94, 28),
        hogOn(pKey, 76),
        hogOn(p10, 82)
      ],
      bats: [
        batAt(3170, 610, 175, 104, worldWidth, 22, 3.2),
        batAt(1865, 515, 185, 108, worldWidth, 24, 3.2),
        batAt(950, 505, 175, 110, worldWidth, 22, 3.3),
        batAt(4180, 590, 140, 108, worldWidth, 18, 3.4),
        batAt(2830, 515, 145, 110, worldWidth, 18, 3.4),
        batAt(595, 290, 140, 112, worldWidth, 18, 3.4)
      ],
      rockDroppers: [
        rockAbove(3860, p2.y, 3.05, 1.2, 325, 340),
        rockAbove(1865, p7.y, 2.95, 1.6, 330, 340),
        rockAbove(950, p9.y, 2.9, 1.9, 335, 340),
        rockAbove(460, p11.y, 2.95, 1.5, 330, 260)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel4() {
    const worldWidth = 1680;
    const worldHeight = 3300;
    const p0 = { x: 840, y: 240, blocks: 3 };
    const p1 = { x: 520, y: 420, blocks: 2 };
    const p2 = { x: 940, y: 590, blocks: 2 };
    const p3 = { x: 1280, y: 770, blocks: 2 };
    const p4 = { x: 460, y: 1110, blocks: 3 };
    const p5 = { x: 840, y: 1290, blocks: 2 };
    const p6 = { x: 1220, y: 1465, blocks: 2 };
    const p7 = { x: 860, y: 1645, blocks: 2 };
    const p8 = { x: 490, y: 1825, blocks: 2 };
    const p9 = { x: 1260, y: 2155, blocks: 3 };
    const p10 = { x: 880, y: 2340, blocks: 2 };
    const p11 = { x: 420, y: 2495, blocks: 2 };
    const p12 = { x: 640, y: 2675, blocks: 2 };
    const p13 = { x: 1060, y: 2850, blocks: 2 };
    const p14 = { x: 840, y: 3120, blocks: 4 };
    const ret1 = { x: 520, y: 2945, blocks: 2 };
    const ret2 = { x: 580, y: 2765, blocks: 1 };
    const ret3 = { x: 640, y: 2415, blocks: 1 };
    const s1Perch = { x: 250, y: 355, blocks: 1 };
    const s2Perch = { x: 1460, y: 1385, blocks: 1 };
    const s3Perch = { x: 230, y: 2740, blocks: 1 };
    const s3Return = { x: 350, y: 2565, blocks: 1 };
    return {
      id: 4,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 4: \u0421\u0443\u043C\u0435\u0440\u0435\u0447\u043D\u0430\u044F \u0447\u0430\u0449\u0430",
      subtitle: "\u041E\u0441\u0442\u043E\u0440\u043E\u0436\u043D\u044B\u0439 \u0441\u043F\u0443\u0441\u043A \u0441\u0432\u0435\u0440\u0445\u0443 \u0432\u043D\u0438\u0437 \u0432 \u0433\u043B\u0443\u0431\u043E\u043A\u043E\u0435 \u0443\u0449\u0435\u043B\u044C\u0435 \u0432\u043E\u0434\u043E\u043F\u0430\u0434\u0430!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_2" },
      spawn: { x: 840, y: p0.y },
      spawnFacing: -1,
      keyPos: { x: 380, y: p11.y - 58 },
      doorPos: { x: 860, y: p14.y },
      checkpoints: [
        { x: p4.x, y: p4.y },
        { x: p9.x, y: p9.y }
      ],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        ret1,
        ret2,
        ret3,
        s1Perch,
        s2Perch,
        s3Perch,
        s3Return
      ],
      movingPlatforms: [
        { x: 1060, y: 880, endX: 680, endY: 1005, speed: 102 },
        { x: 680, y: 1930, endX: 1080, endY: 2050, speed: 106 }
      ],
      mushrooms: [
        { x: 585, y: p1.y, bounceVy: -865 },
        { x: 875, y: p2.y, bounceVy: -865 },
        { x: 1215, y: p3.y, bounceVy: -865 },
        { x: 775, y: p5.y, bounceVy: -865 },
        { x: 1155, y: p6.y, bounceVy: -865 },
        { x: 925, y: p7.y, bounceVy: -865 },
        { x: 555, y: p8.y, bounceVy: -865 },
        { x: 945, y: p10.y, bounceVy: -865 },
        { x: 490, y: p11.y, bounceVy: -865 },
        { x: 575, y: p12.y, bounceVy: -855 },
        { x: 645, y: p14.y, bounceVy: -860 },
        { x: 455, y: ret1.y, bounceVy: -860 },
        { x: 230, y: s3Perch.y, bounceVy: -855 }
      ],
      hedgehogs: [
        hogOn(p1, 82, 28, 92),
        hogOn(p3, 86, 92, 28),
        hogOn(p5, 88, 92, 28),
        hogOn(p7, 90, 28, 92),
        hogOn(p10, 92, 28, 92),
        hogOn(p11, 84, 28, 96)
      ],
      bats: [
        batAt(740, 480, 190, 112, worldWidth, 24, 3.2),
        batAt(1040, 1340, 195, 116, worldWidth, 24, 3.3),
        batAt(640, 1710, 195, 118, worldWidth, 24, 3.3),
        batAt(880, 2740, 200, 120, worldWidth, 22, 3.4),
        batAt(250, 275, 120, 114, worldWidth, 16, 3.4),
        batAt(1460, 1310, 120, 118, worldWidth, 16, 3.4)
      ],
      rockDroppers: [
        rockAbove(1280, p3.y, 2.85, 1.1, 340, 320),
        rockAbove(1220, p6.y, 2.8, 1.4, 345, 320),
        rockAbove(880, p10.y, 2.75, 1.2, 345, 320),
        rockAbove(1060, p13.y, 2.75, 1.6, 350, 320),
        rockAbove(230, s3Perch.y, 2.8, 1.5, 345, 250)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel5() {
    const worldWidth = 2600;
    const worldHeight = 2400;
    const p0 = { x: 220, y: 2230, blocks: 3 };
    const p1 = { x: 560, y: 2170, blocks: 2 };
    const p2 = { x: 1240, y: 2170, blocks: 2 };
    const p3 = { x: 1580, y: 2115, blocks: 2 };
    const p4 = { x: 1930, y: 2170, blocks: 2 };
    const p5 = { x: 2280, y: 2110, blocks: 2 };
    const p6 = { x: 2120, y: 1925, blocks: 2 };
    const p7 = { x: 2120, y: 1735, blocks: 2 };
    const p8 = { x: 1770, y: 1685, blocks: 2 };
    const p9 = { x: 1370, y: 1720, blocks: 3 };
    const p10 = { x: 630, y: 1660, blocks: 2 };
    const p11 = { x: 280, y: 1590, blocks: 2 };
    const p12 = { x: 450, y: 1405, blocks: 2 };
    const p13 = { x: 460, y: 1210, blocks: 2 };
    const p14 = { x: 810, y: 1165, blocks: 2 };
    const p15 = { x: 1210, y: 1185, blocks: 3 };
    const p16 = { x: 1590, y: 1135, blocks: 1 };
    const p17 = { x: 1865, y: 1175, blocks: 2 };
    const p18 = { x: 2220, y: 1110, blocks: 2 };
    const p19 = { x: 2320, y: 920, blocks: 2 };
    const p20 = { x: 2040, y: 835, blocks: 1 };
    const p21 = { x: 1850, y: 650, blocks: 2 };
    const p22 = { x: 1165, y: 590, blocks: 2 };
    const p23 = { x: 890, y: 545, blocks: 1 };
    const p24 = { x: 615, y: 500, blocks: 2 };
    const p25 = { x: 260, y: 500, blocks: 3 };
    const s1Step = { x: 1415, y: 2025, blocks: 1 };
    const s1Perch = { x: 1560, y: 1940, blocks: 1 };
    const s2Perch = { x: 720, y: 1480, blocks: 1 };
    const s3Step = { x: 1035, y: 500, blocks: 1 };
    const s3Perch = { x: 1185, y: 415, blocks: 1 };
    return {
      id: 5,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 5: \u0418\u0437\u0443\u043C\u0440\u0443\u0434\u043D\u044B\u0439 \u043A\u0430\u043D\u044C\u043E\u043D",
      subtitle: "\u0417\u0438\u0433\u0437\u0430\u0433\u043E\u043E\u0431\u0440\u0430\u0437\u043D\u044B\u0439 \u043F\u043E\u0434\u044A\u0451\u043C \u0441\u0435\u0440\u043F\u0430\u043D\u0442\u0438\u043D\u043E\u043C \u043F\u043E \u044F\u0440\u0443\u0441\u0430\u043C \u043E\u0441\u0435\u043D\u043D\u0435\u0433\u043E \u043A\u0430\u043D\u044C\u043E\u043D\u0430!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_3" },
      spawn: { x: 170, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: 2360, y: p19.y - 58 },
      doorPos: { x: 220, y: p25.y },
      checkpoints: [
        { x: p9.x, y: p9.y },
        { x: p15.x, y: p15.y }
      ],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        p15,
        p16,
        p17,
        p18,
        p19,
        p20,
        p21,
        p22,
        p23,
        p24,
        p25,
        s1Step,
        s1Perch,
        s2Perch,
        s3Step,
        s3Perch
      ],
      movingPlatforms: [
        { x: 775, y: 2165, endX: 1030, endY: 2165, speed: 108 },
        { x: 2340, y: 1915, endX: 2340, endY: 1735, speed: 104 },
        { x: 1095, y: 1715, endX: 835, endY: 1665, speed: 112 },
        { x: 240, y: 1390, endX: 240, endY: 1215, speed: 108 },
        { x: 1640, y: 645, endX: 1370, endY: 595, speed: 118 }
      ],
      mushrooms: [
        { x: 2340, y: p5.y, bounceVy: -855 },
        { x: 220, y: p11.y, bounceVy: -855 },
        { x: 560, y: p10.y, bounceVy: -855 },
        { x: 2280, y: p18.y, bounceVy: -860 },
        { x: 2040, y: p20.y, bounceVy: -860 }
      ],
      hedgehogs: [
        hogOn(p1, 90),
        hogOn(p3, 92),
        hogOn(p4, 94),
        hogOn(p7, 96),
        hogOn(p10, 92, 92, 28),
        hogOn(p13, 96),
        hogOn(p17, 98),
        hogOn(p19, 92, 28, 72),
        hogOn(p22, 100),
        hogOn(p24, 100)
      ],
      bats: [
        batAt(1580, 2005, 190, 122, worldWidth, 24, 3.3),
        batAt(2120, 1815, 175, 124, worldWidth, 20, 3.3),
        batAt(630, 1550, 190, 126, worldWidth, 22, 3.4),
        batAt(810, 1055, 190, 126, worldWidth, 22, 3.4),
        batAt(1590, 1020, 170, 128, worldWidth, 24, 3.4),
        batAt(1850, 540, 190, 130, worldWidth, 22, 3.5),
        batAt(1560, 1865, 145, 124, worldWidth, 16, 3.4),
        batAt(720, 1405, 145, 126, worldWidth, 16, 3.5),
        batAt(1185, 345, 145, 130, worldWidth, 18, 3.5)
      ],
      rockDroppers: [
        rockAbove(1240, p2.y, 2.75, 1.1, 355, 310),
        rockAbove(1770, p8.y, 2.7, 1.4, 355, 310),
        rockAbove(450, p12.y, 2.7, 1.6, 360, 280),
        rockAbove(810, p14.y, 2.65, 1.2, 360, 310),
        rockAbove(1165, p22.y, 2.6, 1.5, 365, 310),
        rockAbove(890, p23.y, 2.65, 1.8, 365, 310),
        rockAbove(1035, s3Step.y, 2.65, 1.5, 360, 250)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel6() {
    const worldWidth = 3200;
    const worldHeight = 1950;
    const p0 = { x: 240, y: 1040, blocks: 3 };
    const p1 = { x: 600, y: 1140, blocks: 2 };
    const p2 = { x: 950, y: 1245, blocks: 2 };
    const p3 = { x: 1310, y: 1360, blocks: 2 };
    const p4 = { x: 2010, y: 1525, blocks: 2 };
    const p5 = { x: 2370, y: 1620, blocks: 2 };
    const p6 = { x: 2780, y: 1620, blocks: 3 };
    const p7 = { x: 2740, y: 1435, blocks: 2 };
    const p8 = { x: 2720, y: 1180, blocks: 2 };
    const p9 = { x: 2440, y: 1100, blocks: 2 };
    const p10 = { x: 2620, y: 910, blocks: 2 };
    const p11 = { x: 2920, y: 825, blocks: 2 };
    const p12 = { x: 2780, y: 635, blocks: 2 };
    const pKey = { x: 2950, y: 545, blocks: 2 };
    const p14 = { x: 2560, y: 545, blocks: 3 };
    const p15 = { x: 1810, y: 515, blocks: 2 };
    const p16 = { x: 1530, y: 470, blocks: 1 };
    const p17 = { x: 1235, y: 535, blocks: 2 };
    const p18 = { x: 560, y: 500, blocks: 2 };
    const p19 = { x: 240, y: 500, blocks: 3 };
    const s1Perch = { x: 1740, y: 1785, blocks: 1 };
    const s1Return = { x: 1920, y: 1605, blocks: 1 };
    const s2Step = { x: 1450, y: 1180, blocks: 1 };
    const s2Perch = { x: 1580, y: 1005, blocks: 1 };
    const s3Step = { x: 1390, y: 385, blocks: 1 };
    const s3Perch = { x: 1540, y: 300, blocks: 1 };
    return {
      id: 6,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 6: \u041E\u0433\u043D\u0435\u043D\u043D\u0430\u044F \u0440\u043E\u0449\u0430",
      subtitle: "\u0411\u043E\u043B\u044C\u0448\u0430\u044F \u043F\u0435\u0442\u043B\u044F: \u0441\u043F\u0443\u0441\u0442\u0438\u0441\u044C \u043F\u043E \u043A\u043E\u0440\u043D\u044F\u043C, \u043F\u043E\u0434\u043D\u0438\u043C\u0438\u0441\u044C \u0437\u0430 \u043A\u043B\u044E\u0447\u043E\u043C \u0438 \u0432\u0435\u0440\u043D\u0438\u0441\u044C \u043F\u043E \u043A\u0440\u043E\u043D\u0430\u043C!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_3" },
      spawn: { x: 190, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: 2990, y: pKey.y - 58 },
      doorPos: { x: 200, y: p19.y },
      checkpoints: [
        { x: p6.x, y: p6.y },
        { x: p14.x, y: p14.y }
      ],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        pKey,
        p14,
        p15,
        p16,
        p17,
        p18,
        p19,
        s1Perch,
        s1Return,
        s2Step,
        s2Perch,
        s3Step,
        s3Perch
      ],
      movingPlatforms: [
        { x: 1525, y: 1410, endX: 1795, endY: 1490, speed: 116 },
        { x: 2955, y: 1415, endX: 2955, endY: 1185, speed: 114 },
        { x: 2280, y: 545, endX: 2015, endY: 515, speed: 122 },
        { x: 1015, y: 535, endX: 775, endY: 500, speed: 124 }
      ],
      mushrooms: [
        { x: 2905, y: p6.y, bounceVy: -860 },
        { x: 2380, y: p9.y, bounceVy: -865 },
        { x: 2975, y: p11.y, bounceVy: -865 },
        { x: 1740, y: s1Perch.y, bounceVy: -860 },
        { x: 1310, y: p3.y, bounceVy: -860 },
        { x: 1450, y: s2Step.y, bounceVy: -860 }
      ],
      hedgehogs: [
        hogOn(p1, 98),
        hogOn(p3, 100, 28, 86),
        hogOn(p4, 102),
        hogOn(p7, 104),
        hogOn(p10, 104),
        hogOn(p15, 106),
        hogOn(p17, 106),
        hogOn(p18, 108)
      ],
      bats: [
        batAt(950, 1135, 195, 130, worldWidth, 24, 3.4),
        batAt(2370, 1495, 200, 132, worldWidth, 24, 3.4),
        batAt(2720, 1065, 195, 134, worldWidth, 22, 3.5),
        batAt(1810, 405, 195, 134, worldWidth, 22, 3.5),
        batAt(1235, 425, 195, 136, worldWidth, 24, 3.5),
        batAt(1740, 1710, 150, 130, worldWidth, 18, 3.5),
        batAt(1580, 935, 160, 134, worldWidth, 18, 3.5),
        batAt(1540, 230, 155, 136, worldWidth, 18, 3.5)
      ],
      rockDroppers: [
        rockAbove(1310, p3.y, 2.55, 1, 365, 310),
        rockAbove(2370, p5.y, 2.5, 1.4, 370, 310),
        rockAbove(2720, p8.y, 2.5, 1.2, 370, 300),
        rockAbove(2780, p12.y, 2.45, 1.6, 370, 300),
        rockAbove(1530, p16.y, 2.45, 1.1, 375, 310),
        rockAbove(560, p18.y, 2.45, 1.5, 375, 310),
        rockAbove(1390, s3Step.y, 2.5, 1.5, 370, 240)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 125 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel7() {
    const worldWidth = 1800;
    const worldHeight = 3500;
    const p0 = { x: 280, y: 3330, blocks: 3 };
    const p1 = { x: 620, y: 3250, blocks: 2 };
    const p2 = { x: 1320, y: 2990, blocks: 2 };
    const p3 = { x: 1520, y: 2905, blocks: 1 };
    const p4 = { x: 1300, y: 2720, blocks: 2 };
    const p5 = { x: 520, y: 2545, blocks: 2 };
    const p6 = { x: 260, y: 2460, blocks: 2 };
    const p7 = { x: 460, y: 2275, blocks: 3 };
    const p8 = { x: 1235, y: 2020, blocks: 1 };
    const p9 = { x: 1475, y: 1935, blocks: 2 };
    const p10 = { x: 1300, y: 1745, blocks: 2 };
    const p11 = { x: 520, y: 1575, blocks: 2 };
    const p12 = { x: 280, y: 1490, blocks: 1 };
    const p13 = { x: 485, y: 1300, blocks: 3 };
    const p14 = { x: 970, y: 1015, blocks: 2 };
    const p15 = { x: 1210, y: 935, blocks: 1 };
    const p16 = { x: 1e3, y: 750, blocks: 2 };
    const pKey = { x: 1560, y: 685, blocks: 2 };
    const p18 = { x: 710, y: 665, blocks: 2 };
    const p19 = { x: 450, y: 580, blocks: 1 };
    const p20 = { x: 675, y: 395, blocks: 2 };
    const p21 = { x: 960, y: 330, blocks: 3 };
    const s1Perch = { x: 1530, y: 2635, blocks: 1 };
    const s2Perch = { x: 220, y: 1215, blocks: 1 };
    const s3Step = { x: 1390, y: 595, blocks: 1 };
    const s3Perch = { x: 1550, y: 505, blocks: 1 };
    return {
      id: 7,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 7: \u0422\u0443\u043C\u0430\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u0430\u043B",
      subtitle: "\u041A\u0440\u0443\u0442\u043E\u0439 \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u0439 \u043F\u043E\u0434\u044A\u0451\u043C \u043F\u043E \u0432\u043E\u0437\u0434\u0443\u0448\u043D\u044B\u043C \u043B\u0438\u0444\u0442\u0430\u043C \u0432\u044B\u0441\u043E\u043A\u043E \u0432 \u0433\u043E\u0440\u044B!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_4" },
      spawn: { x: 240, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: 1590, y: pKey.y - 58 },
      doorPos: { x: 980, y: p21.y },
      checkpoints: [
        { x: p7.x, y: p7.y },
        { x: p13.x, y: p13.y }
      ],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        p15,
        p16,
        pKey,
        p18,
        p19,
        p20,
        p21,
        s1Perch,
        s2Perch,
        s3Step,
        s3Perch
      ],
      movingPlatforms: [
        { x: 830, y: 3220, endX: 1110, endY: 3e3, speed: 116 },
        { x: 1090, y: 2690, endX: 740, endY: 2550, speed: 120 },
        { x: 730, y: 2245, endX: 1035, endY: 2030, speed: 124 },
        { x: 1085, y: 1720, endX: 735, endY: 1580, speed: 126 },
        { x: 757, y: 1280, endX: 757, endY: 1020, speed: 122 },
        { x: 1210, y: 745, endX: 1350, endY: 690, speed: 128 }
      ],
      mushrooms: [
        { x: 1520, y: p3.y, bounceVy: -865 },
        { x: 215, y: p6.y, bounceVy: -865 },
        { x: 1535, y: p9.y, bounceVy: -870 },
        { x: 280, y: p12.y, bounceVy: -870 },
        { x: 1210, y: p15.y, bounceVy: -865 },
        { x: 450, y: p19.y, bounceVy: -865 }
      ],
      hedgehogs: [
        hogOn(p1, 106),
        hogOn(p2, 108),
        hogOn(p5, 110),
        hogOn(p10, 112),
        hogOn(p11, 112),
        hogOn(p14, 114),
        hogOn(pKey, 112),
        hogOn(p20, 114)
      ],
      bats: [
        batAt(1300, 2605, 185, 136, worldWidth, 24, 3.5),
        batAt(1235, 1905, 185, 138, worldWidth, 24, 3.5),
        batAt(1300, 1630, 195, 140, worldWidth, 24, 3.6),
        batAt(955, 905, 195, 140, worldWidth, 24, 3.6),
        batAt(710, 555, 185, 142, worldWidth, 22, 3.6),
        batAt(1530, 2560, 140, 136, worldWidth, 18, 3.6),
        batAt(220, 1145, 135, 140, worldWidth, 18, 3.6),
        batAt(1550, 435, 140, 142, worldWidth, 18, 3.6)
      ],
      rockDroppers: [
        rockAbove(1320, p2.y, 2.4, 1, 380, 310),
        rockAbove(520, p5.y, 2.35, 1.3, 380, 310),
        rockAbove(1235, p8.y, 2.35, 1.1, 385, 310),
        rockAbove(520, p11.y, 2.3, 1.5, 385, 310),
        rockAbove(1e3, p16.y, 2.3, 1.2, 390, 310),
        rockAbove(1530, s1Perch.y, 2.35, 1.4, 380, 250),
        rockAbove(1390, s3Step.y, 2.35, 1.6, 390, 240)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel8() {
    const worldWidth = 3600;
    const worldHeight = 2600;
    const p0 = { x: 220, y: 2380, blocks: 3 };
    const p1 = { x: 560, y: 2320, blocks: 2 };
    const p2 = { x: 1270, y: 2270, blocks: 2 };
    const p3 = { x: 1580, y: 2205, blocks: 1 };
    const p4 = { x: 1860, y: 2265, blocks: 2 };
    const p5 = { x: 2580, y: 2215, blocks: 2 };
    const p6 = { x: 2920, y: 2150, blocks: 2 };
    const p7 = { x: 3260, y: 2085, blocks: 2 };
    const p8 = { x: 3060, y: 1895, blocks: 2 };
    const p9 = { x: 3140, y: 1620, blocks: 3 };
    const p10 = { x: 3240, y: 1430, blocks: 2 };
    const p11 = { x: 2940, y: 1345, blocks: 2 };
    const p12 = { x: 2960, y: 1075, blocks: 2 };
    const p13 = { x: 3260, y: 990, blocks: 2 };
    const p14 = { x: 3100, y: 800, blocks: 2 };
    const p15 = { x: 2760, y: 730, blocks: 2 };
    const p16 = { x: 2040, y: 685, blocks: 3 };
    const p17 = { x: 1690, y: 625, blocks: 2 };
    const p18 = { x: 1380, y: 560, blocks: 1 };
    const p19 = { x: 740, y: 520, blocks: 2 };
    const p20 = { x: 360, y: 500, blocks: 3 };
    const p21 = { x: 560, y: 685, blocks: 2 };
    const p22 = { x: 320, y: 870, blocks: 2 };
    const p23 = { x: 620, y: 1060, blocks: 2 };
    const p24 = { x: 420, y: 1255, blocks: 2 };
    const p25 = { x: 740, y: 1455, blocks: 3 };
    const p26 = { x: 1455, y: 1415, blocks: 1 };
    const p27 = { x: 1700, y: 1455, blocks: 2 };
    const p28 = { x: 2050, y: 1455, blocks: 3 };
    const s1Step = { x: 1715, y: 2175, blocks: 1 };
    const s1Perch = { x: 1865, y: 2085, blocks: 1 };
    const s2Perch = { x: 3385, y: 725, blocks: 1 };
    const s3Step = { x: 1615, y: 1325, blocks: 1 };
    const s3Perch = { x: 1465, y: 1235, blocks: 1 };
    return {
      id: 8,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 8: \u041F\u0440\u0435\u0434\u043C\u0435\u0441\u0442\u044C\u0435 \u0437\u0430\u043C\u043A\u0430",
      subtitle: "\u0413\u0440\u0430\u043D\u0434-\u0438\u0441\u043F\u044B\u0442\u0430\u043D\u0438\u0435 \u0432\u043E \u0432\u0441\u0435\u0445 \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F\u0445 \u043F\u0435\u0440\u0435\u0434 \u0431\u0438\u0442\u0432\u043E\u0439 \u0441\u043E \u0421\u0442\u0440\u0430\u0436\u0435\u043C!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_4" },
      spawn: { x: 170, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: 300, y: p20.y - 58 },
      doorPos: { x: 2100, y: p28.y },
      checkpoints: [
        { x: p9.x, y: p9.y },
        { x: p16.x, y: p16.y },
        { x: p25.x, y: p25.y }
      ],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        p15,
        p16,
        p17,
        p18,
        p19,
        p20,
        p21,
        p22,
        p23,
        p24,
        p25,
        p26,
        p27,
        p28,
        s1Step,
        s1Perch,
        s2Perch,
        s3Step,
        s3Perch
      ],
      movingPlatforms: [
        { x: 775, y: 2310, endX: 1055, endY: 2270, speed: 132 },
        { x: 2075, y: 2265, endX: 2365, endY: 2215, speed: 134 },
        { x: 3410, y: 1880, endX: 3410, endY: 1625, speed: 128 },
        { x: 2735, y: 1320, endX: 2735, endY: 1080, speed: 130 },
        { x: 2545, y: 725, endX: 2310, endY: 685, speed: 136 },
        { x: 1210, y: 560, endX: 945, endY: 520, speed: 138 },
        { x: 1010, y: 1455, endX: 1260, endY: 1415, speed: 138 }
      ],
      mushrooms: [
        { x: 3320, y: p7.y, bounceVy: -870 },
        { x: 3010, y: p9.y, bounceVy: -870 },
        { x: 3320, y: p13.y, bounceVy: -870 },
        // West descent safety return mushrooms
        { x: 510, y: p21.y, bounceVy: -865 },
        { x: 370, y: p22.y, bounceVy: -865 },
        { x: 570, y: p23.y, bounceVy: -870 },
        { x: 470, y: p24.y, bounceVy: -870 },
        { x: 660, y: p25.y, bounceVy: -875 }
      ],
      hedgehogs: [
        hogOn(p1, 114),
        hogOn(p2, 116),
        hogOn(p4, 116),
        hogOn(p5, 118),
        hogOn(p8, 118),
        hogOn(p11, 118),
        hogOn(p14, 120),
        hogOn(p17, 120),
        hogOn(p19, 122),
        hogOn(p21, 114, 72, 28),
        hogOn(p23, 116, 28, 72),
        hogOn(p27, 124)
      ],
      bats: [
        batAt(1270, 2155, 200, 142, worldWidth, 24, 3.6),
        batAt(1860, 2145, 200, 144, worldWidth, 24, 3.6),
        batAt(2920, 2030, 195, 144, worldWidth, 22, 3.6),
        batAt(3240, 1315, 190, 144, worldWidth, 22, 3.6),
        batAt(2960, 960, 195, 146, worldWidth, 22, 3.7),
        batAt(2760, 615, 195, 146, worldWidth, 22, 3.7),
        batAt(1380, 445, 190, 148, worldWidth, 24, 3.7),
        batAt(320, 765, 180, 144, worldWidth, 20, 3.6),
        batAt(1455, 1300, 185, 148, worldWidth, 22, 3.7),
        batAt(1865, 2015, 150, 144, worldWidth, 18, 3.7),
        batAt(3385, 655, 140, 146, worldWidth, 18, 3.7),
        batAt(1465, 1160, 150, 148, worldWidth, 18, 3.7)
      ],
      rockDroppers: [
        rockAbove(560, p1.y, 2.35, 1, 385, 310),
        rockAbove(1580, p3.y, 2.3, 1.3, 390, 310),
        rockAbove(2580, p5.y, 2.3, 1.5, 390, 310),
        rockAbove(3240, p10.y, 2.3, 1.2, 390, 300),
        rockAbove(2960, p12.y, 2.25, 1.6, 395, 300),
        rockAbove(2760, p15.y, 2.25, 1.1, 395, 300),
        rockAbove(1690, p17.y, 2.25, 1.4, 395, 300),
        rockAbove(740, p19.y, 2.25, 1.7, 395, 300),
        rockAbove(420, p24.y, 2.3, 1.3, 390, 290),
        rockAbove(1455, p26.y, 2.25, 1.5, 395, 300),
        rockAbove(1615, s3Step.y, 2.3, 1.4, 395, 250)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel9() {
    const worldWidth = 4850;
    const worldHeight = 1220;
    const p0 = { x: 220, y: 980, blocks: 3 };
    const p1 = { x: 580, y: 910, blocks: 2 };
    const p2 = { x: 920, y: 830, blocks: 2 };
    const p3 = { x: 1270, y: 920, blocks: 2 };
    const p4 = { x: 1940, y: 860, blocks: 2 };
    const p5 = { x: 2290, y: 780, blocks: 2 };
    const p6 = { x: 2660, y: 610, blocks: 3 };
    const p7 = { x: 3040, y: 690, blocks: 2 };
    const p8 = { x: 3390, y: 775, blocks: 2 };
    const pKey = { x: 3420, y: 580, blocks: 2 };
    const p9 = { x: 4060, y: 710, blocks: 2 };
    const p10 = { x: 4480, y: 635, blocks: 3 };
    const s1Perch = { x: 920, y: 635, blocks: 1 };
    const s2Perch = { x: 2660, y: 415, blocks: 1 };
    const s3Step = { x: 4230, y: 545, blocks: 1 };
    const s3Perch = { x: 4060, y: 455, blocks: 1 };
    return {
      id: 9,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 9: \u041C\u0448\u0438\u0441\u0442\u044B\u0435 \u0440\u0443\u0438\u043D\u044B",
      subtitle: "\u0414\u0440\u0435\u0432\u043D\u0438\u0435 \u043A\u0430\u043C\u0435\u043D\u043D\u044B\u0435 \u043C\u043E\u0441\u0442\u044B \u0438 \u0432\u044B\u0441\u043E\u043A\u0438\u0435 \u0441\u0432\u043E\u0434\u044B \u2014 \u0434\u043E\u0431\u0435\u0440\u0438\u0441\u044C \u0434\u043E \u043A\u043B\u044E\u0447\u0430 \u0438 \u0432\u043E\u0440\u043E\u0442!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_5" },
      spawn: { x: 165, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 4545, y: p10.y },
      checkpoints: [{ x: p6.x, y: p6.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        pKey,
        p9,
        p10,
        s1Perch,
        s2Perch,
        s3Step,
        s3Perch
      ],
      movingPlatforms: [
        { x: 1500, y: 905, endX: 1710, endY: 865, speed: 122 },
        { x: 3630, y: 765, endX: 3830, endY: 720, speed: 128 }
      ],
      mushrooms: [
        { x: 985, y: p2.y, bounceVy: -865 },
        { x: 2350, y: p5.y, bounceVy: -865 },
        { x: 2540, y: p6.y, bounceVy: -865 },
        { x: 3340, y: p8.y, bounceVy: -865 }
      ],
      hedgehogs: [
        hogOn(p1, 112),
        hogOn(p3, 114),
        hogOn(p4, 116),
        hogOn(p7, 118),
        hogOn(pKey, 114),
        hogOn(p9, 120)
      ],
      bats: [
        batAt(920, 560, 175, 138, worldWidth, 22, 3.5),
        batAt(1940, 745, 195, 140, worldWidth, 22, 3.6),
        batAt(2660, 345, 155, 142, worldWidth, 18, 3.6),
        batAt(3040, 580, 185, 142, worldWidth, 22, 3.6),
        batAt(4060, 385, 155, 144, worldWidth, 18, 3.6)
      ],
      rockDroppers: [
        rockAbove(1270, p3.y, 2.3, 1.1, 390, 320),
        rockAbove(2290, p5.y, 2.25, 1.4, 395, 320),
        rockAbove(3040, p7.y, 2.25, 1.2, 395, 320),
        rockAbove(4060, p9.y, 2.2, 1.5, 400, 310)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel10() {
    const worldWidth = 1860;
    const worldHeight = 3320;
    const p0 = { x: 930, y: 3140, blocks: 3 };
    const p1 = { x: 560, y: 3055, blocks: 2 };
    const p2 = { x: 280, y: 2965, blocks: 2 };
    const p3 = { x: 510, y: 2775, blocks: 2 };
    const p4 = { x: 870, y: 2690, blocks: 2 };
    const p5 = { x: 1230, y: 2605, blocks: 2 };
    const p6 = { x: 1560, y: 2515, blocks: 2 };
    const p7 = { x: 1310, y: 2325, blocks: 2 };
    const p8 = { x: 600, y: 2075, blocks: 2 };
    const p9 = { x: 300, y: 1985, blocks: 2 };
    const p10 = { x: 560, y: 1790, blocks: 3 };
    const p11 = { x: 1260, y: 1545, blocks: 2 };
    const p12 = { x: 1560, y: 1455, blocks: 2 };
    const p13 = { x: 1320, y: 1260, blocks: 2 };
    const p14 = { x: 960, y: 1175, blocks: 2 };
    const p15 = { x: 600, y: 1090, blocks: 2 };
    const p16 = { x: 310, y: 1e3, blocks: 2 };
    const p17 = { x: 560, y: 805, blocks: 2 };
    const pKey = { x: 1560, y: 740, blocks: 2 };
    const p18 = { x: 880, y: 560, blocks: 2 };
    const p19 = { x: 1240, y: 470, blocks: 2 };
    const p20 = { x: 930, y: 365, blocks: 3 };
    const s1Perch = { x: 220, y: 2695, blocks: 1 };
    const s2Perch = { x: 1620, y: 1185, blocks: 1 };
    const s3Perch = { x: 520, y: 475, blocks: 1 };
    return {
      id: 10,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 10: \u0428\u0435\u043F\u0447\u0443\u0449\u0438\u0439 \u0448\u043F\u0438\u043B\u044C",
      subtitle: "\u0412\u043E\u0441\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435 \u043F\u043E \u0434\u0440\u0435\u0432\u043D\u0435\u0439 \u0431\u0430\u0448\u043D\u0435 \u0441\u043A\u0432\u043E\u0437\u044C \u0442\u0443\u043C\u0430\u043D \u0438 \u0432\u043E\u0437\u0434\u0443\u0448\u043D\u044B\u0435 \u043B\u0438\u0444\u0442\u044B!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_5" },
      spawn: { x: 930, y: p0.y },
      spawnFacing: -1,
      keyPos: { x: 1605, y: pKey.y - 58 },
      doorPos: { x: 930, y: p20.y },
      checkpoints: [{ x: p10.x, y: p10.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        p15,
        p16,
        p17,
        pKey,
        p18,
        p19,
        p20,
        s1Perch,
        s2Perch,
        s3Perch
      ],
      movingPlatforms: [
        { x: 1075, y: 2300, endX: 835, endY: 2095, speed: 126 },
        { x: 865, y: 1765, endX: 1030, endY: 1565, speed: 130 },
        { x: 795, y: 800, endX: 1325, endY: 750, speed: 134 },
        { x: 1325, y: 705, endX: 1095, endY: 605, speed: 128 }
      ],
      mushrooms: [
        { x: 225, y: p2.y, bounceVy: -870 },
        { x: 1615, y: p6.y, bounceVy: -870 },
        { x: 245, y: p9.y, bounceVy: -870 },
        { x: 1615, y: p12.y, bounceVy: -870 },
        { x: 255, y: p16.y, bounceVy: -870 },
        { x: 515, y: p17.y, bounceVy: -870 }
      ],
      hedgehogs: [
        hogOn(p1, 114),
        hogOn(p4, 116),
        hogOn(p7, 118),
        hogOn(p8, 118),
        hogOn(p11, 120),
        hogOn(p14, 122),
        hogOn(pKey, 116, 28, 86),
        hogOn(p19, 124)
      ],
      bats: [
        batAt(220, 2620, 145, 142, worldWidth, 18, 3.6),
        batAt(870, 2580, 195, 144, worldWidth, 22, 3.6),
        batAt(960, 1065, 200, 146, worldWidth, 22, 3.7),
        batAt(1620, 1110, 145, 146, worldWidth, 18, 3.7),
        batAt(520, 400, 155, 148, worldWidth, 18, 3.7)
      ],
      rockDroppers: [
        rockAbove(510, p3.y, 2.25, 1, 395, 310),
        rockAbove(1230, p5.y, 2.25, 1.4, 395, 310),
        rockAbove(1320, p13.y, 2.2, 1.2, 400, 310),
        rockAbove(600, p15.y, 2.2, 1.6, 400, 310),
        rockAbove(880, p18.y, 2.15, 1.3, 405, 290)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel11() {
    const worldWidth = 5050;
    const worldHeight = 1280;
    const p0 = { x: 4800, y: 1020, blocks: 3 };
    const p1 = { x: 4430, y: 940, blocks: 2 };
    const p2 = { x: 4080, y: 855, blocks: 2 };
    const p3 = { x: 3420, y: 920, blocks: 2 };
    const p4 = { x: 3070, y: 740, blocks: 2 };
    const p5 = { x: 2560, y: 810, blocks: 3 };
    const p6 = { x: 1920, y: 740, blocks: 2 };
    const p7 = { x: 1580, y: 655, blocks: 2 };
    const p8 = { x: 1230, y: 750, blocks: 2 };
    const pKey = { x: 1230, y: 550, blocks: 2 };
    const p9 = { x: 600, y: 675, blocks: 2 };
    const p10 = { x: 240, y: 590, blocks: 3 };
    const s1Perch = { x: 4080, y: 655, blocks: 1 };
    const s2Perch = { x: 2560, y: 605, blocks: 1 };
    const s3Step = { x: 490, y: 492, blocks: 1 };
    const s3Perch = { x: 630, y: 405, blocks: 1 };
    return {
      id: 11,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 11: \u0422\u0435\u043D\u0435\u0432\u043E\u0435 \u0443\u0449\u0435\u043B\u044C\u0435",
      subtitle: "\u0421\u0442\u0440\u0435\u043C\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u043F\u043E\u0445\u043E\u0434 \u0441\u043F\u0440\u0430\u0432\u0430 \u043D\u0430\u043B\u0435\u0432\u043E \u043D\u0430\u0434 \u0433\u043B\u0443\u0431\u043E\u043A\u0438\u043C \u0442\u0451\u043C\u043D\u044B\u043C \u0443\u0449\u0435\u043B\u044C\u0435\u043C!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_6" },
      spawn: { x: 4860, y: p0.y },
      spawnFacing: -1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 185, y: p10.y },
      checkpoints: [{ x: p5.x, y: p5.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        pKey,
        p9,
        p10,
        s1Perch,
        s2Perch,
        s3Step,
        s3Perch
      ],
      movingPlatforms: [
        { x: 3850, y: 865, endX: 3650, endY: 910, speed: 134 },
        { x: 2295, y: 795, endX: 2145, endY: 750, speed: 136 },
        { x: 1005, y: 740, endX: 825, endY: 685, speed: 138 }
      ],
      mushrooms: [
        { x: 4020, y: p2.y, bounceVy: -870 },
        { x: 3355, y: p3.y, bounceVy: -870 },
        { x: 2680, y: p5.y, bounceVy: -870 },
        { x: 1290, y: p8.y, bounceVy: -870 }
      ],
      hedgehogs: [
        hogOn(p1, 120),
        hogOn(p4, 122),
        hogOn(p6, 124),
        hogOn(p7, 124),
        hogOn(pKey, 120),
        hogOn(p9, 126)
      ],
      bats: [
        batAt(4080, 580, 160, 146, worldWidth, 18, 3.7),
        batAt(3070, 625, 195, 148, worldWidth, 24, 3.7),
        batAt(2560, 530, 155, 148, worldWidth, 18, 3.7),
        batAt(1580, 540, 195, 150, worldWidth, 24, 3.8),
        batAt(600, 335, 155, 150, worldWidth, 18, 3.8)
      ],
      rockDroppers: [
        rockAbove(4430, p1.y, 2.2, 1, 405, 320),
        rockAbove(3420, p3.y, 2.15, 1.3, 405, 320),
        rockAbove(1920, p6.y, 2.15, 1.5, 410, 320),
        rockAbove(1230, pKey.y, 2.15, 1.2, 410, 300),
        rockAbove(600, p9.y, 2.1, 1.6, 410, 310)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel12() {
    const worldWidth = 2850;
    const worldHeight = 2280;
    const p0 = { x: 230, y: 2080, blocks: 3 };
    const p1 = { x: 600, y: 2010, blocks: 2 };
    const p2 = { x: 1290, y: 1960, blocks: 2 };
    const p3 = { x: 1640, y: 2020, blocks: 2 };
    const p4 = { x: 2e3, y: 1945, blocks: 2 };
    const p5 = { x: 2370, y: 1875, blocks: 2 };
    const p6 = { x: 2540, y: 1680, blocks: 2 };
    const p7 = { x: 2220, y: 1430, blocks: 2 };
    const p8 = { x: 1860, y: 1365, blocks: 2 };
    const p9 = { x: 1450, y: 1400, blocks: 3 };
    const p10 = { x: 760, y: 1340, blocks: 2 };
    const p11 = { x: 380, y: 1270, blocks: 2 };
    const p12 = { x: 240, y: 1075, blocks: 2 };
    const p13 = { x: 560, y: 825, blocks: 2 };
    const p14 = { x: 920, y: 755, blocks: 2 };
    const p15 = { x: 1600, y: 710, blocks: 2 };
    const pKey = { x: 1600, y: 510, blocks: 2 };
    const p16 = { x: 1960, y: 650, blocks: 2 };
    const p17 = { x: 2550, y: 590, blocks: 3 };
    const s1Perch = { x: 1640, y: 1815, blocks: 1 };
    const s2Perch = { x: 1860, y: 1165, blocks: 1 };
    const s3Perch = { x: 920, y: 550, blocks: 1 };
    return {
      id: 12,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 12: \u0425\u0440\u0443\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0439 \u043F\u043E\u0434\u044A\u0451\u043C",
      subtitle: "\u0422\u0440\u0438 \u044F\u0440\u0443\u0441\u0430 \u0433\u043E\u0440\u043D\u043E\u0433\u043E \u0441\u0435\u0440\u043F\u0430\u043D\u0442\u0438\u043D\u0430 \u0441 \u0445\u0438\u0442\u0440\u044B\u043C\u0438 \u043F\u043E\u0434\u044A\u0451\u043C\u043D\u0438\u043A\u0430\u043C\u0438 \u0438 \u043B\u043E\u0432\u0443\u0448\u043A\u0430\u043C\u0438!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_6" },
      spawn: { x: 175, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 2610, y: p17.y },
      checkpoints: [{ x: p9.x, y: p9.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        p15,
        pKey,
        p16,
        p17,
        s1Perch,
        s2Perch,
        s3Perch
      ],
      movingPlatforms: [
        { x: 825, y: 2005, endX: 1065, endY: 1965, speed: 136 },
        { x: 2560, y: 1585, endX: 2450, endY: 1435, speed: 132 },
        { x: 1175, y: 1390, endX: 985, endY: 1345, speed: 138 },
        { x: 240, y: 975, endX: 340, endY: 830, speed: 134 },
        { x: 1145, y: 750, endX: 1375, endY: 715, speed: 140 },
        { x: 2180, y: 645, endX: 2295, endY: 600, speed: 140 }
      ],
      mushrooms: [
        { x: 1705, y: p3.y, bounceVy: -870 },
        { x: 2430, y: p5.y, bounceVy: -875 },
        { x: 1920, y: p8.y, bounceVy: -870 },
        { x: 320, y: p11.y, bounceVy: -875 },
        { x: 980, y: p14.y, bounceVy: -870 },
        { x: 1660, y: p15.y, bounceVy: -875 }
      ],
      hedgehogs: [
        hogOn(p1, 124),
        hogOn(p2, 124),
        hogOn(p4, 126),
        hogOn(p7, 126),
        hogOn(p10, 128),
        hogOn(p13, 128),
        hogOn(pKey, 122),
        hogOn(p16, 130)
      ],
      bats: [
        batAt(1640, 1745, 160, 150, worldWidth, 18, 3.7),
        batAt(2e3, 1835, 195, 150, worldWidth, 24, 3.7),
        batAt(1860, 1090, 160, 152, worldWidth, 18, 3.8),
        batAt(760, 1225, 195, 152, worldWidth, 22, 3.8),
        batAt(920, 475, 160, 154, worldWidth, 18, 3.8),
        batAt(1960, 535, 195, 154, worldWidth, 22, 3.8)
      ],
      rockDroppers: [
        rockAbove(1290, p2.y, 2.15, 1, 410, 300),
        rockAbove(2e3, p4.y, 2.15, 1.4, 410, 300),
        rockAbove(2220, p7.y, 2.1, 1.2, 415, 300),
        rockAbove(760, p10.y, 2.1, 1.5, 415, 300),
        rockAbove(1600, pKey.y, 2.1, 1.3, 415, 290),
        rockAbove(1960, p16.y, 2.05, 1.6, 420, 300)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel13() {
    const worldWidth = 5150;
    const worldHeight = 1340;
    const p0 = { x: 220, y: 1060, blocks: 3 };
    const p1 = { x: 590, y: 980, blocks: 2 };
    const p2 = { x: 910, y: 900, blocks: 1 };
    const p3 = { x: 1550, y: 960, blocks: 2 };
    const p4 = { x: 1900, y: 775, blocks: 2 };
    const p5 = { x: 2550, y: 840, blocks: 3 };
    const p6 = { x: 2920, y: 755, blocks: 1 };
    const p7 = { x: 3560, y: 810, blocks: 2 };
    const pKey = { x: 3560, y: 605, blocks: 2 };
    const p8 = { x: 3910, y: 730, blocks: 2 };
    const p9 = { x: 4540, y: 660, blocks: 2 };
    const p10 = { x: 4900, y: 585, blocks: 3 };
    const s1Perch = { x: 910, y: 695, blocks: 1 };
    const s2Perch = { x: 2550, y: 635, blocks: 1 };
    const s3Perch = { x: 4540, y: 455, blocks: 1 };
    return {
      id: 13,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 13: \u041E\u0431\u0441\u0438\u0434\u0438\u0430\u043D\u043E\u0432\u044B\u0439 \u043C\u043E\u0441\u0442",
      subtitle: "\u0423\u0437\u043A\u0438\u0435 \u043F\u0430\u0440\u044F\u0449\u0438\u0435 \u043A\u0430\u043C\u043D\u0438, \u0431\u044B\u0441\u0442\u0440\u044B\u0435 \u043F\u043B\u0430\u0442\u0444\u043E\u0440\u043C\u044B \u0438 \u0448\u043A\u0432\u0430\u043B \u043A\u0430\u043C\u043D\u0435\u043F\u0430\u0434\u043E\u0432!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_7" },
      spawn: { x: 165, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: pKey.x, y: pKey.y - 58 },
      doorPos: { x: 4960, y: p10.y },
      checkpoints: [{ x: p5.x, y: p5.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        pKey,
        p8,
        p9,
        p10,
        s1Perch,
        s2Perch,
        s3Perch
      ],
      movingPlatforms: [
        { x: 1120, y: 905, endX: 1325, endY: 955, speed: 142 },
        { x: 2130, y: 785, endX: 2295, endY: 830, speed: 144 },
        { x: 3130, y: 760, endX: 3335, endY: 805, speed: 146 },
        { x: 4140, y: 720, endX: 4315, endY: 670, speed: 148 }
      ],
      mushrooms: [
        { x: 910, y: p2.y, bounceVy: -875 },
        { x: 1615, y: p3.y, bounceVy: -875 },
        { x: 2430, y: p5.y, bounceVy: -875 },
        { x: 3625, y: p7.y, bounceVy: -875 },
        { x: 4605, y: p9.y, bounceVy: -875 }
      ],
      hedgehogs: [
        hogOn(p1, 128),
        hogOn(p3, 126, 28, 92),
        hogOn(p4, 130),
        hogOn(pKey, 126),
        hogOn(p8, 132),
        hogOn(p9, 130, 28, 92)
      ],
      bats: [
        batAt(910, 620, 160, 154, worldWidth, 18, 3.8),
        batAt(1900, 660, 195, 156, worldWidth, 24, 3.8),
        batAt(2550, 560, 155, 156, worldWidth, 18, 3.8),
        batAt(2920, 645, 185, 158, worldWidth, 22, 3.9),
        batAt(3910, 615, 195, 158, worldWidth, 24, 3.9),
        batAt(4540, 380, 155, 160, worldWidth, 18, 3.9)
      ],
      rockDroppers: [
        rockAbove(590, p1.y, 2.05, 1, 420, 320),
        rockAbove(1550, p3.y, 2.05, 1.3, 420, 320),
        rockAbove(1900, p4.y, 2, 1.6, 425, 320),
        rockAbove(2920, p6.y, 2, 1.2, 425, 310),
        rockAbove(3560, pKey.y, 2, 1.5, 425, 300),
        rockAbove(3910, p8.y, 1.95, 1.1, 430, 310),
        rockAbove(4540, p9.y, 1.95, 1.4, 430, 310)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  function buildLevel14() {
    const worldWidth = 2450;
    const worldHeight = 2900;
    const p0 = { x: 240, y: 2700, blocks: 3 };
    const p1 = { x: 610, y: 2615, blocks: 2 };
    const p2 = { x: 1290, y: 2545, blocks: 2 };
    const p3 = { x: 1650, y: 2465, blocks: 2 };
    const p4 = { x: 2040, y: 2380, blocks: 2 };
    const p5 = { x: 2170, y: 2180, blocks: 2 };
    const p6 = { x: 1850, y: 1930, blocks: 2 };
    const p7 = { x: 1490, y: 1845, blocks: 2 };
    const p8 = { x: 1120, y: 1760, blocks: 3 };
    const p9 = { x: 460, y: 1680, blocks: 2 };
    const p10 = { x: 290, y: 1480, blocks: 2 };
    const p11 = { x: 610, y: 1225, blocks: 2 };
    const p12 = { x: 960, y: 1140, blocks: 2 };
    const p13 = { x: 1640, y: 1065, blocks: 2 };
    const p14 = { x: 2010, y: 980, blocks: 2 };
    const pKey = { x: 2140, y: 780, blocks: 2 };
    const p15 = { x: 1740, y: 695, blocks: 2 };
    const p16 = { x: 1060, y: 620, blocks: 2 };
    const p17 = { x: 690, y: 540, blocks: 2 };
    const p18 = { x: 310, y: 460, blocks: 3 };
    const s1Perch = { x: 1650, y: 2260, blocks: 1 };
    const s2Perch = { x: 960, y: 935, blocks: 1 };
    const s3Perch = { x: 1060, y: 415, blocks: 1 };
    return {
      id: 14,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 14: \u0421\u0442\u0443\u043F\u0435\u043D\u0438 \u0446\u0438\u0442\u0430\u0434\u0435\u043B\u0438",
      subtitle: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0440\u0443\u0431\u0435\u0436 \u043F\u0435\u0440\u0435\u0434 \u0442\u0440\u043E\u043D\u043E\u043C \u0421\u0442\u0440\u0430\u0436\u0430 \u2014 \u0441\u043E\u0431\u0435\u0440\u0438\u0441\u044C \u0441 \u0441\u0438\u043B\u0430\u043C\u0438!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_level_7" },
      spawn: { x: 185, y: p0.y },
      spawnFacing: 1,
      keyPos: { x: 2195, y: pKey.y - 58 },
      doorPos: { x: 245, y: p18.y },
      checkpoints: [{ x: p8.x, y: p8.y }],
      platforms: [
        p0,
        p1,
        p2,
        p3,
        p4,
        p5,
        p6,
        p7,
        p8,
        p9,
        p10,
        p11,
        p12,
        p13,
        p14,
        pKey,
        p15,
        p16,
        p17,
        p18,
        s1Perch,
        s2Perch,
        s3Perch
      ],
      movingPlatforms: [
        { x: 835, y: 2605, endX: 1065, endY: 2555, speed: 146 },
        { x: 2170, y: 2080, endX: 2075, endY: 1935, speed: 142 },
        { x: 845, y: 1750, endX: 685, endY: 1690, speed: 148 },
        { x: 290, y: 1380, endX: 385, endY: 1230, speed: 144 },
        { x: 1185, y: 1135, endX: 1415, endY: 1075, speed: 150 },
        { x: 1515, y: 690, endX: 1285, endY: 630, speed: 152 }
      ],
      mushrooms: [
        { x: 1715, y: p3.y, bounceVy: -875 },
        { x: 2105, y: p4.y, bounceVy: -875 },
        { x: 395, y: p9.y, bounceVy: -875 },
        { x: 1025, y: p12.y, bounceVy: -875 },
        { x: 2075, y: p14.y, bounceVy: -875 },
        { x: 1125, y: p16.y, bounceVy: -875 }
      ],
      hedgehogs: [
        hogOn(p1, 130),
        hogOn(p2, 132),
        hogOn(p6, 134),
        hogOn(p7, 134),
        hogOn(p11, 136),
        hogOn(p13, 136),
        hogOn(pKey, 128, 28, 92),
        hogOn(p15, 138),
        hogOn(p17, 138)
      ],
      bats: [
        batAt(1650, 2190, 160, 156, worldWidth, 18, 3.8),
        batAt(1490, 1735, 195, 158, worldWidth, 24, 3.9),
        batAt(960, 865, 160, 160, worldWidth, 18, 3.9),
        batAt(1640, 955, 195, 160, worldWidth, 24, 3.9),
        batAt(1060, 345, 160, 162, worldWidth, 18, 4),
        batAt(690, 425, 190, 162, worldWidth, 22, 4)
      ],
      rockDroppers: [
        rockAbove(1290, p2.y, 1.95, 1, 430, 300),
        rockAbove(1850, p6.y, 1.95, 1.3, 430, 300),
        rockAbove(460, p9.y, 1.95, 1.5, 430, 300),
        rockAbove(610, p11.y, 1.9, 1.1, 435, 300),
        rockAbove(1640, p13.y, 1.9, 1.4, 435, 300),
        rockAbove(1740, p15.y, 1.9, 1.2, 435, 290),
        rockAbove(690, p17.y, 1.85, 1.6, 440, 290)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
        { x: s2Perch.x, y: s2Perch.y - 52 },
        { x: s3Perch.x, y: s3Perch.y - 52 }
      ]
    };
  }
  var LEVEL_15_BOSS = {
    id: 15,
    name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 15: \u0413\u0430\u0432\u0440\u044E\u0448\u0430",
    subtitle: "\u041F\u0435\u0440\u0435\u043F\u0440\u044B\u0433\u043D\u0438 \u043D\u0430 \u0430\u0440\u0435\u043D\u0443, \u0443\u043A\u043B\u043E\u043D\u044F\u0439\u0441\u044F \u043E\u0442 \u0430\u0442\u0430\u043A \u0438 \u043E\u043F\u0430\u043B\u0438 \u0421\u0442\u0440\u0430\u0436\u0430 \u043F\u043B\u0430\u043C\u0435\u043D\u0435\u043C!",
    worldWidth: 1680,
    worldHeight: 900,
    background: {
      type: "image",
      key: "bg_level_8"
    },
    spawn: { x: 205, y: 720 },
    keyPos: { x: 1010, y: 685 },
    keyFromBoss: true,
    doorPos: { x: 1525, y: 740 },
    checkpoints: [],
    platforms: [
      // Starting platform right beside the boss arena (disappears once hero jumps onto the arena)
      { x: 205, y: 720, blocks: 2, isStartPlatform: true },
      // Wide main arena floor (427..1613, center X = 1020)
      { x: 1020, y: 740, blocks: 10 },
      // Tactical elevated ledges (one-way pass-through, reachable by normal jump)
      { x: 680, y: 630, blocks: 2 },
      { x: 1280, y: 630, blocks: 2 },
      { x: 980, y: 525, blocks: 2 },
      // High challenging star perches
      { x: 510, y: 525, blocks: 1 },
      { x: 980, y: 415, blocks: 1 },
      { x: 1450, y: 525, blocks: 1 }
    ],
    movingPlatforms: [],
    mushrooms: [],
    hedgehogs: [],
    bats: [],
    rockDroppers: [],
    stars: [
      { x: 510, y: 470 },
      { x: 980, y: 360 },
      { x: 1450, y: 470 }
    ],
    boss: {
      name: "\u0413\u0430\u0432\u0440\u044E\u0448\u0430",
      x: 1180,
      y: 740,
      minX: 495,
      maxX: 1525,
      maxHp: 10,
      chargeSpeed: 540,
      triggerX: 425
    }
  };
  var LEVELS = [
    buildLevel1(),
    buildLevel2(),
    buildLevel3(),
    buildLevel4(),
    buildLevel5(),
    buildLevel6(),
    buildLevel7(),
    buildLevel8(),
    buildLevel9(),
    buildLevel10(),
    buildLevel11(),
    buildLevel12(),
    buildLevel13(),
    buildLevel14(),
    LEVEL_15_BOSS
  ];

  // src/touchInput.ts
  var touchInputState = {
    moveX: 0,
    jumpDown: false,
    flameDown: false
  };
  function resetTouchInput() {
    touchInputState.moveX = 0;
    touchInputState.jumpDown = false;
    touchInputState.flameDown = false;
  }

  // src/scenes/GameScene.ts
  var GRAVITY_Y = 1280;
  var MOVE_SPEED = 248;
  var GROUND_ACCEL = 1950;
  var AIR_ACCEL = 1450;
  var JUMP_VY = -575;
  var COYOTE_TIME = 0.115;
  var JUMP_BUFFER_TIME = 0.125;
  var DRAGON_SCALE = 0.155;
  var DRAGON_RUN_SCALE_MULT = 1.085;
  var DRAGON_JUMP_SCALE_MULT = 1.235;
  var DRAGON_BODY_W = 180;
  var DRAGON_BODY_H = 310;
  var DOOR_SCALE = 0.36;
  var DOOR_GROUND_SINK = 6;
  var DOOR_LEFT_HINGE_OFFSET = (58 - 128) * DOOR_SCALE;
  var DOOR_RIGHT_HINGE_OFFSET = (198 - 128) * DOOR_SCALE;
  var DOOR_LOCK_Y_OFFSET = (256 - 159.5) * DOOR_SCALE;
  var CHECKPOINT_POLE_SCALE = 0.62;
  var CHECKPOINT_GROUND_SINK = 5;
  var CHECKPOINT_FLAG_SCALE = 0.165;
  var CHECKPOINT_FLAG_STRIPS = 20;
  var CHECKPOINT_FLAG_ATTACH_X = 1.2;
  var CHECKPOINT_FLAG_TOP_OFFSET = 68.5;
  var CHECKPOINT_FLAG_LOW_OFFSET = 30.5;
  var BAT_SCALE = 0.145;
  var BAT_ANIM_SCALE = BAT_SCALE * 1.146;
  var BOSS_SCALE = 0.245;
  var BOSS_ANIM_SCALE_MULT = 1.43;
  var BOSS_JUMP_ANIM_SCALE_MULT = 1.18;
  var BOSS_GRAVITY = 1280;
  var BOSS_ANTI_CAMP_SEC = 3;
  var BOSS_BODY_W = 280;
  var BOSS_BODY_H = 310;
  var DEFAULT_MAX_LIVES = 3;
  var DEFAULT_FLAME_STATS = {
    range: 152,
    // 50% of previous 304.5px range
    cooldown: 3,
    speed: 145,
    // 50% of previous 290 px/s speed
    damage: 1
  };
  var HEDGEHOG_MAX_HP = 1;
  var BAT_MAX_HP = 2;
  var ENEMY_HP_BAR_W = 34;
  var ENEMY_HP_BAR_H = 4;
  var HEART_DROP_CHANCE = 0.25;
  var COIN_DROP_CHANCE = 0.25;
  var HEDGEHOG_COIN_VALUE = 1;
  var BAT_COIN_VALUE = 3;
  var DROP_LIFETIME = 10;
  var DROP_BLINK_START = 8;
  var GameScene = class extends import_phaser3.default.Scene {
    constructor() {
      super({ key: "GameScene" });
      this.saveData = {
        ...DEFAULT_SAVE,
        completedLevels: [],
        levelStars: {},
        levelStarMasks: {},
        currentEpisode: 0,
        episodes: createDefaultEpisodes(),
        language: getInitialLanguage(),
        languageManual: false
      };
      // State
      this.screen = "title";
      this.episodeIndex = 0;
      this.levelIndex = 0;
      this.levelBuildId = 0;
      this.lives = DEFAULT_MAX_LIVES;
      this.maxLives = DEFAULT_MAX_LIVES;
      this.flameStats = { ...DEFAULT_FLAME_STATS };
      this.hasKey = false;
      this.starsCollected = 0;
      this.starsTotal = 0;
      this.runStarMask = 0;
      this.levelStartStarMask = 0;
      this.lastLevelClearPrevStars = 0;
      this.lastLevelClearTotalStars = 0;
      this.lastLevelClearPose = 1;
      this.lastBossDefeatPose = 1;
      this.levelClearRunId = 0;
      this.lastLevelFailPose = 1;
      this.levelFailRunId = 0;
      this.enemiesDefeated = 0;
      this.celebrating = false;
      this.invulnTimer = 0;
      this.respawnTimer = 0;
      this.baseZoom = 1.65;
      this.zoomPulseActive = false;
      this.activeCheckpoint = null;
      this.pendingChestOpenEpisode = null;
      this.facingDir = 1;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.wasOnGround = false;
      this.jumpHeld = false;
      this.activeMovingPlatform = null;
      this.playerPrevLeft = 0;
      this.playerPrevRight = 0;
      this.playerPrevBottom = 0;
      this.playerPlatformId = null;
      this.playerSamePlatformTimer = 0;
      this.lastJumpPressed = false;
      this.lastFlamePressed = false;
      this.lastPausePressed = false;
      this.flameCooldown = 0;
      this.flameInputSuppressTimer = 0;
      this.flameAnimTimer = 0;
      this.flameAnimDuration = 0.34;
      this.pendingFlameShot = false;
      this.pendingFlameDelay = 0;
      this.flameMouthEmberTimer = 0;
      this.airborneAnimGrace = 0;
      this.animTime = 0;
      this.idleBlinkTimer = 2.6;
      this.idleBlinkActive = 0;
      this.runStepDustTimer = 0;
      this.runStepSoundTimer = 0;
      this.runStepAlt = false;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.bgAvailX = 0;
      this.bgAvailY = 0;
      this.startPlatformImgs = [];
      this.startPlatformDisappeared = false;
      this.movingPlatforms = [];
      this.mushrooms = [];
      this.hedgehogs = [];
      this.bats = [];
      this.checkpoints = [];
      this.rockDroppers = [];
      this.activeFlames = [];
      this.heartDrops = [];
      this.coinDrops = [];
      this.onUiStart = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.openSelector();
      };
      this.onUiOpenSelector = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.openSelector();
      };
      this.onUiOpenSettings = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.openSettings();
      };
      this.onUiOpenStories = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.openStories();
      };
      this.onUiOpenCharacter = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.openCharacter();
      };
      this.onUiResetProgress = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.resetProgress();
      };
      this.onUiUnlockAllLevels = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.unlockAllLevels();
      };
      this.onUiCompleteAllLevels = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.completeAllLevels();
      };
      this.onUiUnlockAllOrbs = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.unlockAllOrbs();
      };
      this.onUiToggleLanguage = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.toggleLanguage();
      };
      this.onUiBackToTitle = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.5);
        this.setScreen("title");
      };
      this.onUiExitToSelector = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.5);
        this.exitToSelector();
      };
      this.onUiSelectLevel = (levelIndex) => {
        const epProg = this.getEpisodeProgress();
        if (levelIndex + 1 > epProg.unlockedLevel) {
          return;
        }
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.selectLevel(levelIndex);
      };
      this.onUiSelectEpisode = (episodeIndex) => {
        const next = import_phaser3.default.Math.Clamp(Math.floor(episodeIndex), 0, EPISODE_COUNT - 1);
        if (next === this.episodeIndex) return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.5);
        this.episodeIndex = next;
        this.saveData.currentEpisode = next;
        persistSaveData(this.saveData);
        this.emitHudState();
      };
      this.onUiChangeEpisode = (delta) => {
        const next = ((this.episodeIndex + delta) % EPISODE_COUNT + EPISODE_COUNT) % EPISODE_COUNT;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.5);
        this.episodeIndex = next;
        this.saveData.currentEpisode = next;
        persistSaveData(this.saveData);
        this.emitHudState();
      };
      this.onUiNextLevel = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.advanceToNextLevel();
      };
      this.onUiRestartGame = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        if (this.screen === "gameover" || this.screen === "paused" || this.screen === "level_settings") {
          this.restartCurrentLevel();
        } else if (this.screen === "victory") {
          this.selectLevel(0);
        } else {
          this.startNewRun();
        }
      };
      this.onUiResume = () => {
        if (this.screen === "paused" || this.screen === "level_settings") {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_click", 0.5);
          this.setScreen("playing");
        }
      };
      this.onUiTogglePause = () => {
        this.togglePause();
      };
      this.onUiOpenLevelSettings = () => {
        if (this.screen === "playing") {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_click", 0.55);
          this.setScreen("level_settings");
        } else if (this.screen === "level_settings" || this.screen === "paused") {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_click", 0.5);
          this.setScreen("playing");
        }
      };
      this.onUiCloseLevelSettings = () => {
        if (this.screen === "level_settings" || this.screen === "paused") {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_click", 0.5);
          this.setScreen("playing");
        }
      };
      this.onUiSetMusicVolume = (volume) => {
        const clamped = import_phaser3.default.Math.Clamp(Number.isFinite(volume) ? volume : 0.15, 0, 1);
        this.audio.unlockAndStartBgm();
        this.audio.setMusicVolume(clamped);
        this.saveData.musicVolume = clamped;
        this.saveData.muted = this.audio.isMuted();
        persistSaveData(this.saveData);
      };
      this.onUiSetSfxVolume = (volume) => {
        const clamped = import_phaser3.default.Math.Clamp(Number.isFinite(volume) ? volume : 0.15, 0, 1);
        this.audio.unlockAndStartBgm();
        this.audio.setSfxVolume(clamped);
        this.saveData.sfxVolume = clamped;
        this.saveData.muted = this.audio.isMuted();
        persistSaveData(this.saveData);
      };
      this.onUiToggleMute = () => {
        this.toggleMute();
      };
      this.onUiUnlockAudio = () => {
        this.audio?.unlockAndStartBgm();
      };
      this.onUiFireFlame = () => {
        if (this.screen === "playing" && !this.celebrating && this.respawnTimer <= 0 && this.flameCooldown <= 0 && this.flameInputSuppressTimer <= 0) {
          this.audio?.unlockAndStartBgm();
          this.fireFlame();
        }
      };
      this.onUiCheatDelta = (kind, delta) => {
        if (this.screen !== "playing" || this.celebrating) return;
        this.audio?.unlockAndStartBgm();
        let changed = false;
        if (kind === "heart") {
          const next = import_phaser3.default.Math.Clamp(this.lives + delta, 0, 99);
          if (next !== this.lives) {
            this.lives = next;
            changed = true;
          }
        } else if (kind === "star") {
          const maxStars = Math.max(3, this.starsTotal || 3);
          const next = import_phaser3.default.Math.Clamp(this.starsCollected + delta, 0, maxStars);
          if (next !== this.starsCollected) {
            this.starsCollected = next;
            const mask = next > 0 ? (1 << Math.min(next, 3)) - 1 : 0;
            this.runStarMask = mask;
            const levelNum = this.levelIndex + 1;
            const key = String(levelNum);
            const epProg = this.getEpisodeProgress();
            epProg.levelStars = {
              ...epProg.levelStars,
              [key]: next
            };
            epProg.levelStarMasks = {
              ...epProg.levelStarMasks,
              [key]: mask
            };
            if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
              this.pendingChestOpenEpisode = this.episodeIndex;
            }
            this.syncLegacySaveFields();
            persistSaveData(this.saveData);
            changed = true;
          }
        } else if (kind === "coin") {
          const next = Math.max(0, this.saveData.coins + delta);
          if (next !== this.saveData.coins) {
            this.saveData.coins = next;
            persistSaveData(this.saveData);
            changed = true;
          }
        }
        if (changed) {
          if (delta > 0) {
            this.audio?.playSfx("sfx_gem", 0.42, 1.22);
          } else {
            this.audio?.playSfx("sfx_click", 0.36, 0.85);
          }
          this.emitHudState();
        }
      };
      this.onUiChestOpened = (epIdx) => {
        const epProg = this.getEpisodeProgress(epIdx);
        epProg.chestOpened = true;
        if (this.pendingChestOpenEpisode === epIdx) {
          this.pendingChestOpenEpisode = null;
        }
        this.syncLegacySaveFields();
        persistSaveData(this.saveData);
      };
    }
    get t() {
      return getTranslations(this.saveData.language);
    }
    getEpisodeProgress(epIdx = this.episodeIndex) {
      const clamped = import_phaser3.default.Math.Clamp(epIdx, 0, EPISODE_COUNT - 1);
      const key = String(clamped + 1);
      if (!this.saveData.episodes) {
        this.saveData.episodes = createDefaultEpisodes();
      }
      if (!this.saveData.episodes[key]) {
        this.saveData.episodes[key] = createDefaultEpisodeProgress(clamped === 0 ? 1 : 0);
      }
      return this.saveData.episodes[key];
    }
    syncLegacySaveFields() {
      const ep1 = this.getEpisodeProgress(0);
      this.saveData.unlockedLevel = ep1.unlockedLevel;
      this.saveData.bestLevel = Math.max(this.saveData.bestLevel, ep1.unlockedLevel);
      this.saveData.completedLevels = [...ep1.completedLevels];
      this.saveData.levelStars = { ...ep1.levelStars };
      this.saveData.levelStarMasks = { ...ep1.levelStarMasks };
      this.saveData.currentEpisode = this.episodeIndex;
    }
    syncDocumentLanguage() {
      if (typeof document !== "undefined") {
        document.documentElement.lang = this.saveData.language;
        document.title = this.t.gameTitle;
      }
    }
    init(data) {
      if (data?.save) {
        const episodes = createDefaultEpisodes();
        if (data.save.episodes && typeof data.save.episodes === "object") {
          for (let ep = 1; ep <= EPISODE_COUNT; ep++) {
            const k = String(ep);
            const rawEp = data.save.episodes[k];
            if (rawEp) {
              episodes[k] = {
                unlockedLevel: rawEp.unlockedLevel ?? (ep === 1 ? 1 : 0),
                completedLevels: [...rawEp.completedLevels ?? []],
                levelStars: { ...rawEp.levelStars ?? {} },
                levelStarMasks: { ...rawEp.levelStarMasks ?? {} },
                chestOpened: Boolean(rawEp.chestOpened)
              };
            }
          }
        } else {
          episodes["1"] = {
            unlockedLevel: data.save.unlockedLevel ?? 1,
            completedLevels: [...data.save.completedLevels ?? []],
            levelStars: { ...data.save.levelStars ?? {} },
            levelStarMasks: { ...data.save.levelStarMasks ?? {} },
            chestOpened: false
          };
        }
        this.saveData = {
          ...DEFAULT_SAVE,
          ...data.save,
          completedLevels: [...episodes["1"].completedLevels],
          levelStars: { ...episodes["1"].levelStars },
          levelStarMasks: { ...episodes["1"].levelStarMasks },
          currentEpisode: import_phaser3.default.Math.Clamp(data.save.currentEpisode ?? 0, 0, EPISODE_COUNT - 1),
          episodes,
          language: data.save.language === "ru" ? "ru" : "en",
          languageManual: Boolean(data.save.languageManual)
        };
      }
      this.syncDocumentLanguage();
      this.screen = "title";
      this.episodeIndex = import_phaser3.default.Math.Clamp(this.saveData.currentEpisode ?? 0, 0, EPISODE_COUNT - 1);
      this.levelIndex = 0;
      this.maxLives = DEFAULT_MAX_LIVES;
      this.lives = this.maxLives;
      this.flameStats = { ...DEFAULT_FLAME_STATS };
      this.hasKey = false;
      this.starsCollected = 0;
      this.starsTotal = 0;
      this.runStarMask = 0;
      this.enemiesDefeated = 0;
      this.celebrating = false;
      this.invulnTimer = 0;
      this.respawnTimer = 0;
      this.activeCheckpoint = null;
      this.pendingChestOpenEpisode = null;
      this.facingDir = 1;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.wasOnGround = false;
      this.activeMovingPlatform = null;
      this.playerPrevLeft = 0;
      this.playerPrevRight = 0;
      this.playerPrevBottom = 0;
      this.playerPlatformId = null;
      this.playerSamePlatformTimer = 0;
      this.zoomPulseActive = false;
      this.lastJumpPressed = false;
      this.lastFlamePressed = false;
      this.lastPausePressed = false;
      this.flameCooldown = 0;
      this.flameAnimTimer = 0;
      this.flameAnimDuration = 0.34;
      this.pendingFlameShot = false;
      this.pendingFlameDelay = 0;
      this.flameMouthEmberTimer = 0;
      this.flameMouthGlow = void 0;
      this.airborneAnimGrace = 0;
      this.animTime = 0;
      this.idleBlinkTimer = 2.6;
      this.idleBlinkActive = 0;
      this.runStepDustTimer = 0;
      this.runStepSoundTimer = 0;
      this.runStepAlt = false;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.bgImage = void 0;
      this.bgSky = void 0;
      this.bgMid = void 0;
      this.bgOverlay = void 0;
      this.bgAvailX = 0;
      this.bgAvailY = 0;
      this.levelGroup = void 0;
      this.platformGroup = void 0;
      this.startPlatformImgs = [];
      this.startPlatformCollider = void 0;
      this.startPlatformBounds = void 0;
      this.startPlatformDisappeared = false;
      this.rockGroup = void 0;
      this.starGroup = void 0;
      this.flameGroup = void 0;
      this.activeFlames = [];
      this.heartDropGroup = void 0;
      this.heartDrops = [];
      this.coinDropGroup = void 0;
      this.coinDrops = [];
      this.keySprite = void 0;
      this.doorSprite = void 0;
      this.doorGlow = void 0;
      this.doorAura = void 0;
      this.doorLeafLeft = void 0;
      this.doorLeafRight = void 0;
      this.doorLock = void 0;
      this.doorExitProp = void 0;
      this.doorExitHalo = void 0;
      this.startHintText = void 0;
      this.ambientEmitter = void 0;
      this.bossArenaFx = void 0;
      this.boss = void 0;
      this.movingPlatforms = [];
      this.mushrooms = [];
      this.hedgehogs = [];
      this.bats = [];
      this.checkpoints = [];
      this.rockDroppers = [];
      this.player = void 0;
    }
    create() {
      this.audio = new AudioManager(
        this,
        this.saveData.muted,
        this.saveData.musicVolume,
        this.saveData.sfxVolume
      );
      this.physics.world.gravity.y = GRAVITY_Y;
      this.createParallaxBackground();
      this.levelGroup = this.add.group();
      this.setupInputs();
      this.bindUiEvents();
      this.buildLevel(0);
      this.updateCameraLayout();
      this.ambientEmitter = this.add.particles(0, 0, "sparkle_px", {
        x: { min: 0, max: 2300 },
        y: { min: 100, max: 1450 },
        lifespan: 4200,
        speedY: { min: -18, max: -6 },
        speedX: { min: -12, max: 12 },
        scale: { start: 0.24, end: 0.03 },
        alpha: { start: 0.45, end: 0 },
        frequency: 160,
        quantity: 1
      });
      this.ambientEmitter.setDepth(2);
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        save: this.saveData
      }));
      this.events.once("shutdown", this.handleShutdown, this);
      this.events.once("destroy", this.handleShutdown, this);
      this.registerWindowHandle();
      setTouchControls("menu");
      this.syncBgmForScreen();
      this.input.on("pointerdown", () => this.audio?.unlockAndStartBgm());
      this.input.keyboard?.on("keydown", () => this.audio?.unlockAndStartBgm());
      this.emitHudState();
    }
    handleShutdown() {
      resetTouchInput();
      if (this.resizeHandler) {
        this.scale.off("resize", this.resizeHandler);
        this.resizeHandler = void 0;
      }
      this.unbindUiEvents();
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = void 0;
      }
      this.audio?.destroy();
      this.clearBossArenaEffects();
      this.doorExitProp?.destroy();
      this.doorExitProp = void 0;
      this.doorExitHalo?.destroy();
      this.doorExitHalo = void 0;
      this.player = void 0;
      this.ambientEmitter = void 0;
      this.bgImage = void 0;
      this.bgSky = void 0;
      this.bgMid = void 0;
      this.bgOverlay = void 0;
      this.levelGroup = void 0;
      this.platformGroup = void 0;
      this.startPlatformImgs = [];
      this.startPlatformCollider = void 0;
      this.startPlatformBounds = void 0;
      this.rockGroup = void 0;
      this.starGroup = void 0;
      this.flameGroup = void 0;
      this.activeFlames = [];
      this.flameMouthGlow = void 0;
      this.heartDropGroup = void 0;
      this.heartDrops = [];
      this.coinDropGroup = void 0;
      this.coinDrops = [];
      this.keySprite = void 0;
      this.doorSprite = void 0;
      this.doorGlow = void 0;
      this.doorAura = void 0;
      this.doorLeafLeft = void 0;
      this.doorLeafRight = void 0;
      this.doorLock = void 0;
      this.startHintText = void 0;
      this.boss = void 0;
      this.movingPlatforms = [];
      this.mushrooms = [];
      this.hedgehogs = [];
      this.bats = [];
      this.checkpoints = [];
      this.rockDroppers = [];
    }
    createParallaxBackground() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage = this.add.image(w * 0.5, h * 0.5, "bg_level_1").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-20);
      this.bgSky = this.add.tileSprite(0, 0, w, h, "forest_sky").setOrigin(0, 0).setScrollFactor(0).setDepth(-20).setVisible(false);
      this.bgMid = this.add.tileSprite(0, 0, w, h, "forest_mid").setOrigin(0, 0).setScrollFactor(0).setDepth(-10).setVisible(false);
      this.bgOverlay = this.add.rectangle(w * 0.5, h * 0.5, w, h, 0, 0).setScrollFactor(0).setDepth(-5).setVisible(false);
      this.layoutParallax();
    }
    applyLevelBackground(level) {
      const bg = level.background;
      if (bg.type === "image") {
        if (this.bgImage) {
          if (this.textures.exists(bg.key)) {
            this.bgImage.setTexture(bg.key);
          } else if (bg.key.startsWith("bg_level_")) {
            const buildSnapshot = this.levelBuildId;
            this.load.once(`filecomplete-image-${bg.key}`, () => {
              if (this.textures.exists(bg.key)) {
                this.textures.get(bg.key).setFilter(import_phaser3.default.Textures.FilterMode.LINEAR);
              }
              if (this.bgImage?.active && this.levelBuildId === buildSnapshot) {
                this.bgImage.setTexture(bg.key);
                this.layoutParallax();
              }
            });
            this.load.image(bg.key, `assets/backgrounds/${bg.key}.jpg`);
            if (!this.load.isLoading()) {
              this.load.start();
            }
          }
          if (bg.tint !== void 0) {
            this.bgImage.setTint(bg.tint);
          } else {
            this.bgImage.clearTint();
          }
          this.bgImage.setVisible(true);
        }
        this.bgSky?.setVisible(false);
        this.bgMid?.setVisible(false);
      } else {
        this.bgImage?.setVisible(false);
        if (this.bgSky) {
          this.bgSky.setVisible(true);
          if (bg.tint !== void 0) {
            this.bgSky.setTint(bg.tint);
          } else {
            this.bgSky.clearTint();
          }
        }
        if (this.bgMid) {
          this.bgMid.setVisible(true);
          if (bg.tint !== void 0) {
            this.bgMid.setTint(bg.tint);
          } else {
            this.bgMid.clearTint();
          }
        }
      }
      if (this.bgOverlay) {
        if (bg.overlayColor !== void 0 && (bg.overlayAlpha ?? 0) > 0) {
          this.bgOverlay.setFillStyle(bg.overlayColor, bg.overlayAlpha);
          this.bgOverlay.setVisible(true);
        } else {
          this.bgOverlay.setVisible(false);
        }
      }
      this.layoutParallax();
    }
    layoutParallax() {
      const cam = this.cameras.main;
      const { width: vw, height: vh } = getLogicalSize(this);
      const zoom = Math.max(0.5, this.baseZoom);
      const visW = vw / zoom;
      const visH = vh / zoom;
      if (this.bgOverlay) {
        this.bgOverlay.setPosition(cam.width * 0.5, cam.height * 0.5);
        this.bgOverlay.setSize(visW + 60, visH + 60);
      }
      if (this.bgImage && this.bgImage.visible) {
        const texW = this.bgImage.width || 2600;
        const texH = this.bgImage.height || 1440;
        const coverScale = computeSafeZoneCoverScale(visW, visH, texW, texH);
        this.bgImage.setScale(coverScale);
        this.bgAvailX = Math.max(0, (texW * coverScale - visW) * 0.5);
        this.bgAvailY = Math.max(0, (texH * coverScale - visH) * 0.5);
        this.updateParallaxScroll();
      }
      if (this.bgSky && this.bgMid && this.bgSky.visible) {
        const scaleY = Math.max(visH / 1024, 0.25);
        this.bgSky.setPosition(cam.width * 0.5 - visW * 0.5, cam.height * 0.5 - visH * 0.5);
        this.bgSky.setSize(visW / scaleY + 40, 1024);
        this.bgSky.setScale(scaleY);
        const midScale = Math.max(visH / 1024, 0.25);
        this.bgMid.setPosition(cam.width * 0.5 - visW * 0.5, cam.height * 0.5 - visH * 0.5 + (visH - 1024 * midScale));
        this.bgMid.setSize(visW / midScale + 40, 1024);
        this.bgMid.setScale(midScale);
      }
      this.layoutBossArenaEffects();
    }
    ensureBossFxTextures() {
      if (!this.textures.exists("boss_storm_glow")) {
        const tex = this.textures.createCanvas("boss_storm_glow", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
          grad.addColorStop(0, "rgba(255, 220, 210, 0.95)");
          grad.addColorStop(0.28, "rgba(255, 110, 95, 0.58)");
          grad.addColorStop(0.62, "rgba(130, 62, 168, 0.22)");
          grad.addColorStop(1, "rgba(30, 12, 54, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 256);
          tex.refresh();
        }
      }
      if (!this.textures.exists("boss_ember_px")) {
        const tex = this.textures.createCanvas("boss_ember_px", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 252, 224, 1)");
          grad.addColorStop(0.35, "rgba(255, 184, 68, 0.92)");
          grad.addColorStop(0.7, "rgba(255, 92, 26, 0.45)");
          grad.addColorStop(1, "rgba(255, 56, 16, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
    }
    clearBossArenaEffects() {
      const fx = this.bossArenaFx;
      if (!fx) return;
      fx.stormGlow.destroy();
      fx.flashOverlay.destroy();
      fx.rainGfx.destroy();
      fx.lightningGfx.destroy();
      fx.emberEmitter.destroy();
      this.bossArenaFx = void 0;
    }
    setupBossArenaEffects(level) {
      this.clearBossArenaEffects();
      if (!level.boss) return;
      this.ensureBossFxTextures();
      const stormGlow = this.add.image(0, 0, "boss_storm_glow").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-16).setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0.34);
      const rainGfx = this.add.graphics().setScrollFactor(0).setDepth(-14);
      const lightningGfx = this.add.graphics().setScrollFactor(0).setDepth(-13).setBlendMode(import_phaser3.default.BlendModes.ADD);
      const flashOverlay = this.add.rectangle(0, 0, 100, 100, 13954303, 0).setScrollFactor(0).setDepth(-12).setBlendMode(import_phaser3.default.BlendModes.ADD);
      const emberEmitter = this.add.particles(0, 0, "boss_ember_px", {
        x: { min: 140, max: Math.max(400, level.worldWidth - 120) },
        y: { min: Math.max(260, level.worldHeight - 260), max: level.worldHeight + 10 },
        lifespan: { min: 2600, max: 4600 },
        speedY: { min: -78, max: -28 },
        speedX: { min: -28, max: 32 },
        scale: { start: 0.48, end: 0.06 },
        alpha: { start: 0.88, end: 0 },
        tint: [16742178, 16755251, 16769126, 16734762],
        blendMode: import_phaser3.default.BlendModes.ADD,
        frequency: 65,
        quantity: 1
      });
      emberEmitter.setDepth(-6);
      const rainDrops = [];
      for (let i = 0; i < 42; i++) {
        rainDrops.push({
          u: Math.random(),
          v: Math.random(),
          len: 14 + Math.random() * 20,
          speed: 0.55 + Math.random() * 0.45,
          alpha: 0.1 + Math.random() * 0.16
        });
      }
      this.bossArenaFx = {
        stormGlow,
        flashOverlay,
        rainGfx,
        lightningGfx,
        emberEmitter,
        rainDrops,
        activeBolt: null,
        nextStrikeTimer: 1.35 + Math.random() * 1.1,
        elapsed: 0,
        visLeft: 0,
        visTop: 0,
        visW: 800,
        visH: 500
      };
      this.layoutBossArenaEffects();
    }
    layoutBossArenaEffects() {
      const fx = this.bossArenaFx;
      if (!fx) return;
      const cam = this.cameras.main;
      const { width: vw, height: vh } = getLogicalSize(this);
      const zoom = Math.max(0.5, this.baseZoom);
      const visW = vw / zoom;
      const visH = vh / zoom;
      const visLeft = cam.width * 0.5 - visW * 0.5;
      const visTop = cam.height * 0.5 - visH * 0.5;
      fx.visLeft = visLeft;
      fx.visTop = visTop;
      fx.visW = visW;
      fx.visH = visH;
      fx.stormGlow.setPosition(visLeft + visW * 0.52, visTop + visH * 0.28);
      fx.stormGlow.setDisplaySize(visW * 0.72, visH * 0.62);
      fx.flashOverlay.setPosition(cam.width * 0.5, cam.height * 0.5);
      fx.flashOverlay.setSize(visW + 60, visH + 60);
    }
    spawnBossLightningBolt(fx) {
      const startX = fx.visLeft + fx.visW * import_phaser3.default.Math.FloatBetween(0.32, 0.68);
      const startY = fx.visTop + fx.visH * import_phaser3.default.Math.FloatBetween(0.04, 0.16);
      const endY = fx.visTop + fx.visH * import_phaser3.default.Math.FloatBetween(0.48, 0.66);
      const totalH = Math.max(60, endY - startY);
      const steps = import_phaser3.default.Math.Between(7, 10);
      const segments = [];
      let curX = startX;
      let curY = startY;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const jitter = (1 - t * 0.35) * fx.visW * 0.042;
        const nextX = curX + import_phaser3.default.Math.FloatBetween(-jitter, jitter);
        const nextY = startY + totalH * t + import_phaser3.default.Math.FloatBetween(-4, 4);
        segments.push({
          x1: curX,
          y1: curY,
          x2: nextX,
          y2: nextY,
          width: Math.max(1.2, 3.2 * (1 - t * 0.45))
        });
        if (i >= 2 && i <= steps - 2 && Math.random() < 0.44) {
          const branchDir = Math.random() < 0.5 ? -1 : 1;
          let bx = nextX;
          let by = nextY;
          const bSteps = import_phaser3.default.Math.Between(2, 4);
          for (let b = 1; b <= bSteps; b++) {
            const bnx = bx + branchDir * import_phaser3.default.Math.FloatBetween(12, 26) + import_phaser3.default.Math.FloatBetween(-8, 8);
            const bny = by + import_phaser3.default.Math.FloatBetween(14, 28);
            segments.push({
              x1: bx,
              y1: by,
              x2: bnx,
              y2: bny,
              width: Math.max(0.9, 1.8 * (1 - b / (bSteps + 1)))
            });
            bx = bnx;
            by = bny;
          }
        }
        curX = nextX;
        curY = nextY;
      }
      const engaged = Boolean(this.boss?.engaged);
      fx.activeBolt = {
        segments,
        elapsed: 0,
        duration: import_phaser3.default.Math.FloatBetween(0.36, 0.52),
        peakAlpha: engaged ? import_phaser3.default.Math.FloatBetween(0.82, 1) : import_phaser3.default.Math.FloatBetween(0.65, 0.85),
        doubleFlash: Math.random() < 0.65
      };
    }
    updateBossArenaEffects(dt) {
      const fx = this.bossArenaFx;
      if (!fx) return;
      fx.elapsed += dt;
      const t = fx.elapsed;
      const bossAlive = Boolean(this.boss && this.boss.hp > 0);
      const bossEngaged = Boolean(this.boss?.engaged && this.boss.hp > 0);
      let flashIntensity = 0;
      fx.lightningGfx.clear();
      if (fx.activeBolt) {
        const bolt = fx.activeBolt;
        bolt.elapsed += dt;
        const p = import_phaser3.default.Math.Clamp(bolt.elapsed / bolt.duration, 0, 1);
        let env = 0;
        if (bolt.doubleFlash) {
          if (p < 0.14) {
            env = p / 0.14;
          } else if (p < 0.28) {
            env = import_phaser3.default.Math.Linear(1, 0.22, (p - 0.14) / 0.14);
          } else if (p < 0.42) {
            env = import_phaser3.default.Math.Linear(0.22, 0.92, (p - 0.28) / 0.14);
          } else {
            env = 0.92 * Math.pow(1 - (p - 0.42) / 0.58, 1.65);
          }
        } else {
          env = p < 0.15 ? p / 0.15 : Math.pow(1 - (p - 0.15) / 0.85, 1.6);
        }
        const boltAlpha = import_phaser3.default.Math.Clamp(env * bolt.peakAlpha, 0, 1);
        flashIntensity = boltAlpha;
        if (boltAlpha > 0.02) {
          for (const seg of bolt.segments) {
            fx.lightningGfx.lineStyle(seg.width * 3.4, 6472959, boltAlpha * 0.28);
            fx.lightningGfx.beginPath();
            fx.lightningGfx.moveTo(seg.x1, seg.y1);
            fx.lightningGfx.lineTo(seg.x2, seg.y2);
            fx.lightningGfx.strokePath();
            fx.lightningGfx.lineStyle(seg.width * 1.7, 11068159, boltAlpha * 0.62);
            fx.lightningGfx.beginPath();
            fx.lightningGfx.moveTo(seg.x1, seg.y1);
            fx.lightningGfx.lineTo(seg.x2, seg.y2);
            fx.lightningGfx.strokePath();
            fx.lightningGfx.lineStyle(seg.width * 0.8, 16777215, boltAlpha);
            fx.lightningGfx.beginPath();
            fx.lightningGfx.moveTo(seg.x1, seg.y1);
            fx.lightningGfx.lineTo(seg.x2, seg.y2);
            fx.lightningGfx.strokePath();
          }
        }
        if (bolt.elapsed >= bolt.duration) {
          fx.activeBolt = null;
          fx.nextStrikeTimer = bossEngaged ? import_phaser3.default.Math.FloatBetween(2.1, 4.5) : bossAlive ? import_phaser3.default.Math.FloatBetween(2.8, 5.6) : import_phaser3.default.Math.FloatBetween(4.6, 8.2);
        }
      } else {
        fx.nextStrikeTimer -= dt;
        if (fx.nextStrikeTimer <= 0) {
          this.spawnBossLightningBolt(fx);
        }
      }
      const overlayAlpha = flashIntensity * (bossEngaged ? 0.24 : 0.18);
      fx.flashOverlay.setAlpha(overlayAlpha);
      const pulse = 0.5 + 0.32 * Math.sin(t * 1.65) + 0.18 * Math.sin(t * 3.1 + 1.4);
      const baseGlowAlpha = bossEngaged ? 0.34 : bossAlive ? 0.26 : 0.18;
      fx.stormGlow.setAlpha(import_phaser3.default.Math.Clamp(baseGlowAlpha + pulse * 0.14 + flashIntensity * 0.34, 0, 0.85));
      const glowScaleBoost = 1 + pulse * 0.06 + flashIntensity * 0.12;
      fx.stormGlow.setDisplaySize(fx.visW * 0.72 * glowScaleBoost, fx.visH * 0.62 * glowScaleBoost);
      fx.stormGlow.setTint(flashIntensity > 0.35 ? 12313855 : bossEngaged ? 16734802 : 14173272);
      fx.rainGfx.clear();
      const rainBoost = 1 + flashIntensity * 1.4;
      for (const drop of fx.rainDrops) {
        drop.v += drop.speed * dt;
        drop.u -= drop.speed * 0.19 * dt;
        if (drop.v > 1.05) {
          drop.v -= 1.12;
          drop.u = Math.random();
        }
        if (drop.u < -0.05) {
          drop.u += 1.1;
        }
        const centerMask = 1 - Math.min(1, Math.abs(drop.u - 0.5) * 2.1);
        const a = import_phaser3.default.Math.Clamp(drop.alpha * (0.4 + 0.6 * centerMask) * rainBoost, 0, 0.45);
        if (a <= 0.015) continue;
        const rx = fx.visLeft + drop.u * fx.visW;
        const ry = fx.visTop + drop.v * fx.visH;
        fx.rainGfx.lineStyle(1.1, 13165823, a);
        fx.rainGfx.beginPath();
        fx.rainGfx.moveTo(rx, ry);
        fx.rainGfx.lineTo(rx - drop.len * 0.24, ry + drop.len);
        fx.rainGfx.strokePath();
      }
    }
    setupInputs() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keys = {
        a: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
        w: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
        space: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
        f: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.F),
        x: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.X),
        shift: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SHIFT),
        p: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.P),
        esc: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ESC),
        r: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.R),
        m: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.M)
      };
      kb.on("keydown-P", () => this.togglePause());
      kb.on("keydown-ESC", () => this.togglePause());
      kb.on("keydown-M", () => this.toggleMute());
      kb.on("keydown-R", () => {
        if (this.screen === "playing") {
          this.audio.playSfx("sfx_click", 0.5);
          this.restartCurrentLevel();
        }
      });
      kb.on("keydown-ENTER", () => this.handleMenuConfirm());
      kb.on("keydown-SPACE", () => {
        if (this.screen !== "playing") {
          this.handleMenuConfirm();
        }
      });
      kb.on("keydown-LEFT", () => {
        if (this.screen === "selector") {
          this.onUiChangeEpisode(-1);
        }
      });
      kb.on("keydown-RIGHT", () => {
        if (this.screen === "selector") {
          this.onUiChangeEpisode(1);
        }
      });
    }
    bindUiEvents() {
      gameBus.on("ui:start", this.onUiStart);
      gameBus.on("ui:open-selector", this.onUiOpenSelector);
      gameBus.on("ui:open-settings", this.onUiOpenSettings);
      gameBus.on("ui:open-stories", this.onUiOpenStories);
      gameBus.on("ui:open-character", this.onUiOpenCharacter);
      gameBus.on("ui:back-to-title", this.onUiBackToTitle);
      gameBus.on("ui:exit-to-selector", this.onUiExitToSelector);
      gameBus.on("ui:select-level", this.onUiSelectLevel);
      gameBus.on("ui:select-episode", this.onUiSelectEpisode);
      gameBus.on("ui:change-episode", this.onUiChangeEpisode);
      gameBus.on("ui:next-level", this.onUiNextLevel);
      gameBus.on("ui:restart-game", this.onUiRestartGame);
      gameBus.on("ui:resume", this.onUiResume);
      gameBus.on("ui:toggle-pause", this.onUiTogglePause);
      gameBus.on("ui:open-level-settings", this.onUiOpenLevelSettings);
      gameBus.on("ui:close-level-settings", this.onUiCloseLevelSettings);
      gameBus.on("ui:set-music-volume", this.onUiSetMusicVolume);
      gameBus.on("ui:set-sfx-volume", this.onUiSetSfxVolume);
      gameBus.on("ui:toggle-mute", this.onUiToggleMute);
      gameBus.on("ui:reset-progress", this.onUiResetProgress);
      gameBus.on("ui:unlock-all-levels", this.onUiUnlockAllLevels);
      gameBus.on("ui:complete-all-levels", this.onUiCompleteAllLevels);
      gameBus.on("ui:unlock-all-orbs", this.onUiUnlockAllOrbs);
      gameBus.on("ui:toggle-language", this.onUiToggleLanguage);
      gameBus.on("ui:unlock-audio", this.onUiUnlockAudio);
      gameBus.on("ui:fire-flame", this.onUiFireFlame);
      gameBus.on("ui:cheat-delta", this.onUiCheatDelta);
      gameBus.on("ui:chest-opened", this.onUiChestOpened);
    }
    unbindUiEvents() {
      gameBus.off("ui:start", this.onUiStart);
      gameBus.off("ui:open-selector", this.onUiOpenSelector);
      gameBus.off("ui:open-settings", this.onUiOpenSettings);
      gameBus.off("ui:open-stories", this.onUiOpenStories);
      gameBus.off("ui:open-character", this.onUiOpenCharacter);
      gameBus.off("ui:back-to-title", this.onUiBackToTitle);
      gameBus.off("ui:exit-to-selector", this.onUiExitToSelector);
      gameBus.off("ui:select-level", this.onUiSelectLevel);
      gameBus.off("ui:select-episode", this.onUiSelectEpisode);
      gameBus.off("ui:change-episode", this.onUiChangeEpisode);
      gameBus.off("ui:next-level", this.onUiNextLevel);
      gameBus.off("ui:restart-game", this.onUiRestartGame);
      gameBus.off("ui:resume", this.onUiResume);
      gameBus.off("ui:toggle-pause", this.onUiTogglePause);
      gameBus.off("ui:open-level-settings", this.onUiOpenLevelSettings);
      gameBus.off("ui:close-level-settings", this.onUiCloseLevelSettings);
      gameBus.off("ui:set-music-volume", this.onUiSetMusicVolume);
      gameBus.off("ui:set-sfx-volume", this.onUiSetSfxVolume);
      gameBus.off("ui:toggle-mute", this.onUiToggleMute);
      gameBus.off("ui:reset-progress", this.onUiResetProgress);
      gameBus.off("ui:unlock-all-levels", this.onUiUnlockAllLevels);
      gameBus.off("ui:complete-all-levels", this.onUiCompleteAllLevels);
      gameBus.off("ui:unlock-all-orbs", this.onUiUnlockAllOrbs);
      gameBus.off("ui:toggle-language", this.onUiToggleLanguage);
      gameBus.off("ui:unlock-audio", this.onUiUnlockAudio);
      gameBus.off("ui:fire-flame", this.onUiFireFlame);
      gameBus.off("ui:cheat-delta", this.onUiCheatDelta);
      gameBus.off("ui:chest-opened", this.onUiChestOpened);
    }
    handleMenuConfirm() {
      if (this.screen === "title") {
        this.onUiOpenSelector();
      } else if (this.screen === "level_clear") {
        this.onUiNextLevel();
      } else if (this.screen === "victory") {
        if (this.episodeIndex + 1 < EPISODE_COUNT) {
          this.onUiNextLevel();
        } else {
          this.onUiRestartGame();
        }
      } else if (this.screen === "gameover") {
        this.onUiRestartGame();
      } else if (this.screen === "paused") {
        this.onUiResume();
      }
    }
    syncBgmForScreen() {
      if (!this.audio) return;
      if (this.screen === "level_clear" || this.screen === "gameover" || this.screen === "victory") {
        this.audio.fadeOutBgm(1050);
        return;
      }
      if (this.screen === "title" || this.screen === "selector" || this.screen === "settings" || this.screen === "stories" || this.screen === "character") {
        this.audio.setBgmTrack("bgm_menu", 0.34);
        return;
      }
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      if (level.boss && this.boss && this.boss.engaged && this.boss.hp > 0) {
        this.audio.setBgmTrack("bgm_boss", 0.42);
      } else {
        this.audio.setBgmTrack("bgm_forest", 0.34);
      }
    }
    setScreen(next) {
      const prev = this.screen;
      this.screen = next;
      if (this.startHintText?.active) {
        this.startHintText.setVisible(next === "playing");
      }
      if (next === "playing") {
        if (prev !== "playing") {
          resetTouchInput();
          this.lastFlamePressed = true;
          this.lastJumpPressed = true;
          this.flameInputSuppressTimer = Math.max(this.flameInputSuppressTimer, 0.26);
        }
        this.physics.world.resume();
        setTouchControls("playing");
      } else {
        this.physics.world.pause();
        resetTouchInput();
        setTouchControls("menu");
      }
      this.syncBgmForScreen();
      this.emitHudState();
    }
    togglePause() {
      if (this.screen === "playing") {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.5);
        this.setScreen("paused");
      } else if (this.screen === "paused" || this.screen === "level_settings") {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.5);
        this.setScreen("playing");
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.emitHudState();
    }
    openSelector() {
      const epProg = this.getEpisodeProgress();
      if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
        this.pendingChestOpenEpisode = this.episodeIndex;
      }
      this.setScreen("selector");
    }
    openSettings() {
      this.setScreen("settings");
    }
    openStories() {
      this.setScreen("stories");
    }
    openCharacter() {
      this.setScreen("character");
    }
    getTotalCollectedStars() {
      let total = 0;
      const episodes = this.saveData.episodes ?? {};
      for (const epProg of Object.values(episodes)) {
        if (!epProg || !epProg.levelStars) continue;
        for (const count of Object.values(epProg.levelStars)) {
          if (typeof count === "number" && Number.isFinite(count) && count > 0) {
            total += Math.min(3, Math.floor(count));
          }
        }
      }
      return total;
    }
    resetProgress() {
      this.episodeIndex = 0;
      this.pendingChestOpenEpisode = null;
      this.saveData = {
        ...DEFAULT_SAVE,
        completedLevels: [],
        levelStars: {},
        levelStarMasks: {},
        currentEpisode: 0,
        episodes: createDefaultEpisodes(),
        orbsUnlockedCheat: false,
        muted: this.saveData.muted,
        language: detectDeviceLanguage(),
        languageManual: false
      };
      const wasMuted = this.saveData.muted;
      this.audio?.setMusicVolume(this.saveData.musicVolume);
      this.audio?.setSfxVolume(this.saveData.sfxVolume);
      if (wasMuted) {
        this.audio?.setMuted(true);
      }
      this.syncDocumentLanguage();
      this.starsCollected = 0;
      this.runStarMask = 0;
      persistSaveData(this.saveData);
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastProgressReset, "#ffb4a2");
    }
    unlockAllLevels() {
      for (let ep = 0; ep < EPISODE_COUNT; ep++) {
        const epProg = this.getEpisodeProgress(ep);
        epProg.unlockedLevel = LEVELS.length;
      }
      this.syncLegacySaveFields();
      this.saveData.bestLevel = LEVELS.length;
      persistSaveData(this.saveData);
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastAllUnlocked, "#a8ffbe");
    }
    completeAllLevels() {
      const allLevelIds = LEVELS.map((lvl) => lvl.id);
      for (let ep = 0; ep < EPISODE_COUNT; ep++) {
        const epProg = this.getEpisodeProgress(ep);
        epProg.unlockedLevel = LEVELS.length;
        epProg.completedLevels = [...allLevelIds];
        for (const lvlId of allLevelIds) {
          const key = String(lvlId);
          epProg.levelStars[key] = 3;
          epProg.levelStarMasks[key] = 7;
        }
      }
      this.syncLegacySaveFields();
      this.saveData.bestLevel = LEVELS.length;
      persistSaveData(this.saveData);
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastAllCompleted, "#ffe885");
    }
    unlockAllOrbs() {
      this.saveData.orbsUnlockedCheat = true;
      persistSaveData(this.saveData);
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastAllOrbsUnlocked, "#ffe885");
    }
    toggleLanguage() {
      this.saveData.language = this.saveData.language === "en" ? "ru" : "en";
      this.saveData.languageManual = true;
      this.syncDocumentLanguage();
      persistSaveData(this.saveData);
      if (this.startHintText?.active) {
        const level = LEVELS[this.levelIndex] ?? LEVELS[0];
        this.startHintText.setText(level.boss ? this.t.hintBoss : this.t.hintLevel1);
      }
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastLanguageChanged, "#ffe885");
    }
    exitToSelector() {
      this.lives = this.maxLives;
      this.hasKey = false;
      this.starsCollected = 0;
      this.runStarMask = 0;
      this.enemiesDefeated = 0;
      this.celebrating = false;
      this.activeCheckpoint = null;
      const epProg = this.getEpisodeProgress();
      if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
        this.pendingChestOpenEpisode = this.episodeIndex;
      }
      this.buildLevel(0);
      this.setScreen("selector");
    }
    startNewRun() {
      this.selectLevel(0);
    }
    selectLevel(idx) {
      const clamped = import_phaser3.default.Math.Clamp(idx, 0, LEVELS.length - 1);
      this.lives = this.maxLives;
      this.enemiesDefeated = 0;
      this.levelIndex = clamped;
      this.buildLevel(clamped);
      this.setScreen("playing");
      gameBus.emit("hud:level-intro", LEVELS[this.levelIndex].id, this.episodeIndex + 1);
    }
    restartCurrentLevel() {
      this.lives = this.maxLives;
      this.buildLevel(this.levelIndex);
      this.setScreen("playing");
      gameBus.emit("hud:level-intro", LEVELS[this.levelIndex].id, this.episodeIndex + 1);
    }
    completeCurrentLevel() {
      const levelNum = this.levelIndex + 1;
      const epProg = this.getEpisodeProgress();
      if (!epProg.completedLevels.includes(levelNum)) {
        epProg.completedLevels = [...epProg.completedLevels, levelNum].sort((a, b) => a - b);
      }
      const key = String(levelNum);
      const prevMask = this.levelStartStarMask & 7;
      const savedMask = (epProg.levelStarMasks[key] ?? 0) & 7;
      const mergedMask = (savedMask | this.runStarMask) & 7;
      this.runStarMask = mergedMask;
      this.starsCollected = countStarMaskBits(mergedMask);
      this.lastLevelClearPrevStars = Math.min(this.starsCollected, countStarMaskBits(prevMask));
      this.lastLevelClearTotalStars = this.starsCollected;
      const isBossLevel = Boolean(LEVELS[this.levelIndex]?.boss) || levelNum === 15;
      if (isBossLevel) {
        this.lastBossDefeatPose = drawNextBossDefeatPose(this.saveData);
      } else {
        this.lastLevelClearPose = drawNextLevelCompletePose(this.saveData);
      }
      this.levelClearRunId += 1;
      epProg.levelStarMasks = {
        ...epProg.levelStarMasks,
        [key]: mergedMask
      };
      epProg.levelStars = {
        ...epProg.levelStars,
        [key]: this.starsCollected
      };
      if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
        this.pendingChestOpenEpisode = this.episodeIndex;
      }
      if (levelNum < LEVELS.length) {
        epProg.unlockedLevel = Math.max(epProg.unlockedLevel, levelNum + 1);
      }
      if ((isEpisodeCompleted(epProg) || levelNum >= LEVELS.length) && this.episodeIndex + 1 < EPISODE_COUNT) {
        const nextEpProg = this.getEpisodeProgress(this.episodeIndex + 1);
        nextEpProg.unlockedLevel = Math.max(nextEpProg.unlockedLevel, 1);
      }
      this.syncLegacySaveFields();
      persistSaveData(this.saveData);
    }
    advanceToNextLevel() {
      const nextIdx = this.levelIndex + 1;
      if (nextIdx >= LEVELS.length) {
        if (this.episodeIndex + 1 < EPISODE_COUNT) {
          this.episodeIndex += 1;
          this.saveData.currentEpisode = this.episodeIndex;
          const nextEpProg = this.getEpisodeProgress(this.episodeIndex);
          nextEpProg.unlockedLevel = Math.max(nextEpProg.unlockedLevel, 1);
          this.syncLegacySaveFields();
          persistSaveData(this.saveData);
          this.selectLevel(0);
          return;
        }
        this.setScreen("victory");
        return;
      }
      this.levelIndex = nextIdx;
      this.lives = this.maxLives;
      const epProg = this.getEpisodeProgress();
      epProg.unlockedLevel = Math.max(epProg.unlockedLevel, this.levelIndex + 1);
      this.syncLegacySaveFields();
      persistSaveData(this.saveData);
      this.buildLevel(this.levelIndex);
      this.setScreen("playing");
      gameBus.emit("hud:level-intro", LEVELS[this.levelIndex].id, this.episodeIndex + 1);
    }
    clearLevelObjects() {
      this.movingPlatforms = [];
      this.mushrooms = [];
      this.hedgehogs = [];
      this.bats = [];
      this.checkpoints = [];
      this.rockDroppers = [];
      this.heartDrops = [];
      this.coinDrops = [];
      this.startPlatformImgs = [];
      this.startPlatformCollider = void 0;
      this.startPlatformBounds = void 0;
      this.startPlatformDisappeared = false;
      this.boss = void 0;
      this.keySprite = void 0;
      this.doorSprite = void 0;
      this.doorGlow = void 0;
      this.doorAura = void 0;
      this.doorLeafLeft = void 0;
      this.doorLeafRight = void 0;
      this.doorLock = void 0;
      this.doorExitProp?.destroy();
      this.doorExitProp = void 0;
      this.doorExitHalo?.destroy();
      this.doorExitHalo = void 0;
      this.startHintText = void 0;
      this.activeMovingPlatform = null;
      this.clearBossArenaEffects();
      if (this.platformGroup?.children) this.platformGroup.clear(true, true);
      if (this.rockGroup?.children) this.rockGroup.clear(true, true);
      if (this.starGroup?.children) this.starGroup.clear(true, true);
      this.clearAllActiveFlames();
      if (this.flameMouthGlow?.active) this.flameMouthGlow.destroy();
      this.flameMouthGlow = void 0;
      if (this.flameGroup?.children) this.flameGroup.clear(true, true);
      if (this.heartDropGroup?.children) this.heartDropGroup.clear(true, true);
      if (this.coinDropGroup?.children) this.coinDropGroup.clear(true, true);
      if (this.levelGroup?.children) this.levelGroup.clear(true, true);
    }
    buildLevel(idx) {
      this.levelBuildId += 1;
      this.clearLevelObjects();
      const level = LEVELS[idx] ?? LEVELS[0];
      this.hasKey = false;
      const epProg = this.getEpisodeProgress();
      const savedStarMask = (epProg.levelStarMasks[String(level.id)] ?? 0) & 7;
      this.levelStartStarMask = savedStarMask;
      this.runStarMask = savedStarMask;
      this.starsCollected = countStarMaskBits(savedStarMask);
      this.starsTotal = level.stars.length;
      this.celebrating = false;
      this.invulnTimer = 0;
      this.respawnTimer = 0;
      this.activeCheckpoint = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.zoomPulseActive = false;
      this.flameCooldown = 0;
      this.flameInputSuppressTimer = 0.26;
      this.lastFlamePressed = true;
      this.lastJumpPressed = true;
      resetTouchInput();
      this.flameAnimTimer = 0;
      this.pendingFlameShot = false;
      this.pendingFlameDelay = 0;
      this.flameMouthEmberTimer = 0;
      this.airborneAnimGrace = 0;
      this.idleBlinkTimer = 2.6;
      this.idleBlinkActive = 0;
      this.runStepDustTimer = 0;
      this.runStepSoundTimer = 0.08;
      this.runStepAlt = false;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.playerPlatformId = null;
      this.playerSamePlatformTimer = 0;
      this.syncBgmForScreen();
      this.physics.world.setBounds(0, -160, level.worldWidth, level.worldHeight + 360);
      this.cameras.main.setBounds(0, 0, level.worldWidth, level.worldHeight);
      if (this.ambientEmitter) {
        this.ambientEmitter.setConfig({
          x: { min: 0, max: level.worldWidth },
          y: { min: 100, max: level.worldHeight - 80 }
        });
        this.ambientEmitter.setVisible(!level.boss);
      }
      this.updateCameraLayout();
      this.applyLevelBackground(level);
      this.setupBossArenaEffects(level);
      const levelGroup = this.levelGroup ?? (this.levelGroup = this.add.group());
      const platformGroup = this.physics.add.staticGroup();
      const rockGroup = this.physics.add.group({ allowGravity: true, immovable: false });
      const starGroup = this.physics.add.group({ allowGravity: false, immovable: true });
      const flameGroup = this.physics.add.group({ allowGravity: false, immovable: false });
      const heartDropGroup = this.physics.add.group({ allowGravity: true, immovable: false });
      const coinDropGroup = this.physics.add.group({ allowGravity: true, immovable: false });
      this.platformGroup = platformGroup;
      this.rockGroup = rockGroup;
      this.starGroup = starGroup;
      this.flameGroup = flameGroup;
      this.heartDropGroup = heartDropGroup;
      this.coinDropGroup = coinDropGroup;
      for (const plat of level.platforms) {
        const blockSpan = 118;
        const totalWidth = plat.blocks * blockSpan + 6;
        const startX = plat.x - (plat.blocks - 1) * blockSpan * 0.5;
        const blockImgs = [];
        for (let i = 0; i < plat.blocks; i++) {
          const bx = startX + i * blockSpan;
          const img = this.add.image(bx, plat.y - 8, "earth_block").setOrigin(0.5, 0).setScale(0.25).setDepth(5);
          levelGroup.add(img);
          blockImgs.push(img);
        }
        const collider = this.add.zone(plat.x, plat.y + 18, totalWidth - 8, 36);
        this.physics.add.existing(collider, true);
        const body = collider.body;
        body.checkCollision.down = false;
        body.checkCollision.left = false;
        body.checkCollision.right = false;
        body.checkCollision.up = true;
        platformGroup.add(collider);
        levelGroup.add(collider);
        if (plat.isStartPlatform) {
          this.startPlatformImgs = blockImgs;
          this.startPlatformCollider = collider;
          this.startPlatformBounds = {
            minX: plat.x - totalWidth * 0.5,
            maxX: plat.x + totalWidth * 0.5,
            y: plat.y
          };
        }
      }
      for (const mp of level.movingPlatforms) {
        const sprite = this.physics.add.image(mp.x, mp.y, "moving_platform").setScale(0.29).setDepth(6);
        const body = sprite.body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.moves = false;
        body.setSize(420, 110);
        body.setOffset(46, 124);
        body.checkCollision.down = false;
        body.checkCollision.left = false;
        body.checkCollision.right = false;
        body.checkCollision.up = true;
        body.updateFromGameObject();
        body.prev.copy(body.position);
        body.prevFrame.copy(body.position);
        levelGroup.add(sprite);
        this.movingPlatforms.push({
          sprite,
          startX: mp.x,
          startY: mp.y,
          endX: mp.endX,
          endY: mp.endY,
          speed: mp.speed,
          progress: 0,
          dir: 1,
          prevX: mp.x,
          prevY: mp.y,
          deltaX: 0,
          deltaY: 0
        });
      }
      for (const m of level.mushrooms) {
        const sprite = this.physics.add.image(m.x, m.y, "mushroom_pad").setOrigin(0.5, 1).setScale(0.27).setDepth(7);
        const body = sprite.body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.setSize(190, 110);
        body.setOffset(33, 24);
        body.updateFromGameObject();
        levelGroup.add(sprite);
        this.mushrooms.push({
          sprite,
          bounceVy: m.bounceVy ?? -830,
          cooldown: 0
        });
      }
      for (let cpIdx = 0; cpIdx < level.checkpoints.length; cpIdx++) {
        const cp = level.checkpoints[cpIdx];
        const baseY = cp.y + CHECKPOINT_GROUND_SINK;
        const flagLowY = baseY - CHECKPOINT_FLAG_LOW_OFFSET;
        const flagTopY = baseY - CHECKPOINT_FLAG_TOP_OFFSET;
        const glow = this.add.image(cp.x + 6, flagTopY - 4, "checkpoint_glow").setOrigin(0.5, 0.5).setScale(0.25).setAlpha(0).setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(6.2);
        levelGroup.add(glow);
        const pole = this.add.image(cp.x, baseY, "checkpoint_pole_v3").setOrigin(0.5, 1).setScale(CHECKPOINT_POLE_SCALE).setDepth(6.4);
        levelGroup.add(pole);
        const flagStrips = [];
        const texW = 256;
        const texH = 256;
        for (let i = 0; i < CHECKPOINT_FLAG_STRIPS; i++) {
          const sx = Math.floor(i * texW / CHECKPOINT_FLAG_STRIPS);
          const nextSx = Math.floor((i + 1) * texW / CHECKPOINT_FLAG_STRIPS);
          const cropW = i < CHECKPOINT_FLAG_STRIPS - 1 ? nextSx - sx + 1.5 : texW - sx;
          const strip = this.add.image(cp.x + CHECKPOINT_FLAG_ATTACH_X, flagLowY, "checkpoint_flag_v3").setOrigin(0, 0.5).setScale(CHECKPOINT_FLAG_SCALE).setCrop(sx, 0, cropW, texH).setDepth(6.7);
          levelGroup.add(strip);
          flagStrips.push(strip);
        }
        const zone = this.add.zone(cp.x, cp.y - 46, 52, 96);
        this.physics.add.existing(zone, true);
        levelGroup.add(zone);
        const cpRuntime = {
          x: cp.x,
          y: cp.y,
          baseY,
          flagLowY,
          flagTopY,
          pole,
          glow,
          flagStrips,
          zone,
          activated: false,
          raiseProgress: 0,
          unfurlProgress: 0,
          wavePhase: cpIdx * 1.7,
          gustBoost: 0,
          hoistSparkleTimer: 0
        };
        this.renderCheckpointFlag(cpRuntime);
        this.checkpoints.push(cpRuntime);
      }
      const doorVisualY = level.doorPos.y + DOOR_GROUND_SINK;
      this.doorGlow = this.add.image(level.doorPos.x, doorVisualY, "door_portal_glow").setOrigin(0.5, 1).setScale(DOOR_SCALE).setDepth(5.5).setVisible(false);
      this.doorAura = this.add.image(level.doorPos.x, doorVisualY, "door_threshold_aura").setOrigin(0.5, 1).setScale(DOOR_SCALE * 1.18).setDepth(5.6).setBlendMode(import_phaser3.default.BlendModes.ADD).setVisible(false);
      this.doorLeafLeft = this.add.image(level.doorPos.x + DOOR_LEFT_HINGE_OFFSET, doorVisualY, "door_leaf_left").setOrigin(58 / 256, 1).setScale(DOOR_SCALE).setDepth(6);
      this.doorLeafRight = this.add.image(level.doorPos.x + DOOR_RIGHT_HINGE_OFFSET, doorVisualY, "door_leaf_right").setOrigin(198 / 256, 1).setScale(DOOR_SCALE).setDepth(6);
      this.doorSprite = this.physics.add.sprite(level.doorPos.x, doorVisualY, "door_arch").setOrigin(0.5, 1).setScale(DOOR_SCALE).setDepth(6.2);
      const doorBody = this.doorSprite.body;
      doorBody.setAllowGravity(false);
      doorBody.setImmovable(true);
      doorBody.setSize(140, 190);
      doorBody.setOffset(58, 56);
      doorBody.updateFromGameObject();
      this.doorLock = this.add.image(level.doorPos.x, doorVisualY - DOOR_LOCK_Y_OFFSET, "door_lock").setOrigin(0.5, 0.5).setScale(DOOR_SCALE).setDepth(6.3);
      levelGroup.add(this.doorGlow);
      levelGroup.add(this.doorAura);
      levelGroup.add(this.doorLeafLeft);
      levelGroup.add(this.doorLeafRight);
      levelGroup.add(this.doorSprite);
      levelGroup.add(this.doorLock);
      level.stars.forEach((s, starIdx) => {
        const alreadyCollected = Boolean(savedStarMask & 1 << starIdx);
        if (alreadyCollected) {
          const ghost = this.add.image(s.x, s.y, "hud_star").setOrigin(0.5, 0.5).setScale(0.62).setAlpha(0.32).setTint(12110008).setDepth(7.5);
          levelGroup.add(ghost);
          return;
        }
        const star = this.physics.add.image(s.x, s.y, "hud_star").setOrigin(0.5, 0.5).setScale(0.66).setDepth(8);
        starGroup.add(star);
        star.setData("starIndex", starIdx);
        const sBody = star.body;
        sBody.setAllowGravity(false);
        sBody.setImmovable(true);
        sBody.setSize(52, 52);
        sBody.setOffset(5, 4);
        sBody.updateFromGameObject();
        this.tweens.add({
          targets: star,
          y: s.y - 6,
          duration: 850 + Math.random() * 250,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
        this.tweens.add({
          targets: star,
          scaleX: 0.72,
          scaleY: 0.72,
          duration: 1050 + Math.random() * 200,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      });
      for (const h of level.hedgehogs) {
        const hog = this.physics.add.sprite(h.x, h.y, "hedgehog_walk", 6).setOrigin(0.5, 1).setScale(0.21).setDepth(9);
        const hBody = hog.body;
        hBody.setAllowGravity(false);
        hBody.setImmovable(true);
        hBody.moves = false;
        hBody.setSize(165, 125);
        hBody.setOffset(45, 122);
        hBody.updateFromGameObject();
        hBody.prev.copy(hBody.position);
        hBody.prevFrame.copy(hBody.position);
        hog.play("hedgehog_patrol");
        levelGroup.add(hog);
        const barY = h.y - 46;
        const hpBarBg = this.add.rectangle(h.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 1838863, 0.85).setOrigin(0.5, 0.5).setDepth(14);
        const hpBarFill = this.add.rectangle(h.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 15087929, 1).setOrigin(0, 0.5).setDepth(14.1);
        levelGroup.add(hpBarBg);
        levelGroup.add(hpBarFill);
        this.hedgehogs.push({
          sprite: hog,
          minX: h.minX,
          maxX: h.maxX,
          speed: h.speed,
          dir: 1,
          hp: HEDGEHOG_MAX_HP,
          maxHp: HEDGEHOG_MAX_HP,
          hitFlashTimer: 0,
          hpBarBg,
          hpBarFill
        });
      }
      for (const b of level.bats) {
        const initPhase = Math.random() * Math.PI * 2;
        const ampY = b.ampY ?? 22;
        const startY = b.y + Math.sin(initPhase) * ampY;
        const batSprite = this.physics.add.sprite(b.x, startY, "bat_fly_anim", 16).setOrigin(0.5, 0.5).setScale(BAT_ANIM_SCALE).setDepth(10);
        const bBody = batSprite.body;
        bBody.setAllowGravity(false);
        bBody.setImmovable(true);
        bBody.moves = false;
        bBody.setSize(192, 154);
        bBody.setOffset(160, 179);
        bBody.updateFromGameObject();
        bBody.prev.copy(bBody.position);
        bBody.prevFrame.copy(bBody.position);
        batSprite.play({ key: "bat_fly", startFrame: import_phaser3.default.Math.Between(0, 9) });
        levelGroup.add(batSprite);
        const barY = startY - 34;
        const hpBarBg = this.add.rectangle(b.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 1838863, 0.85).setOrigin(0.5, 0.5).setDepth(14);
        const hpBarFill = this.add.rectangle(b.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 15087929, 1).setOrigin(0, 0.5).setDepth(14.1);
        levelGroup.add(hpBarBg);
        levelGroup.add(hpBarFill);
        const midX = (b.minX + b.maxX) * 0.5;
        const halfSpan = Math.max(1, (b.maxX - b.minX) * 0.5);
        const initNorm = import_phaser3.default.Math.Clamp((b.x - midX) / halfSpan, -1, 1);
        this.bats.push({
          sprite: batSprite,
          minX: b.minX,
          maxX: b.maxX,
          baseY: b.y,
          speed: b.speed,
          ampY,
          freqY: b.freqY ?? 3.2,
          phase: initPhase,
          patrolPhase: Math.asin(initNorm),
          prevX: b.x,
          prevY: startY,
          dir: 1,
          hp: BAT_MAX_HP,
          maxHp: BAT_MAX_HP,
          hitFlashTimer: 0,
          hpBarBg,
          hpBarFill
        });
      }
      if (level.boss) {
        const bd = level.boss;
        const bossSprite = this.physics.add.sprite(bd.x, bd.y, "boss_bull").setOrigin(0.5, 1).setScale(BOSS_SCALE).setDepth(10);
        const bossBody = bossSprite.body;
        bossBody.setAllowGravity(false);
        bossBody.setImmovable(true);
        bossBody.moves = false;
        levelGroup.add(bossSprite);
        this.boss = {
          name: bd.name,
          sprite: bossSprite,
          minX: bd.minX,
          maxX: bd.maxX,
          groundY: bd.y,
          hp: bd.maxHp,
          maxHp: bd.maxHp,
          chargeSpeed: bd.chargeSpeed,
          triggerX: bd.triggerX,
          state: "idle",
          stateTimer: 0.9,
          hitFlashTimer: 0,
          dustTimer: 0,
          snortTimer: 0,
          dir: -1,
          vx: 0,
          vy: 0,
          targetX: bd.x,
          targetY: bd.y,
          jumpRamCooldown: 0,
          engaged: false
        };
        this.syncBossBody();
        bossSprite.on("animationstart", () => {
          this.applyBossScale();
          this.syncBossBody();
        });
        bossSprite.on("animationupdate", () => this.syncBossBody());
      }
      for (const rd of level.rockDroppers) {
        const warnLine = this.add.rectangle(rd.x, rd.warnY + 140, 6, 280, 16740440, 0).setDepth(4);
        const warnIcon = this.add.image(rd.x, rd.warnY, "warn_px").setScale(0.275).setAlpha(0).setDepth(15);
        levelGroup.add(warnLine);
        levelGroup.add(warnIcon);
        this.rockDroppers.push({
          x: rd.x,
          spawnY: rd.spawnY,
          warnY: rd.warnY,
          intervalSec: rd.intervalSec,
          timerSec: rd.initialDelaySec,
          fallSpeed: rd.fallSpeed ?? 320,
          warningActive: false,
          warnIcon,
          warnLine
        });
      }
      if (idx === 0) {
        this.startHintText = this.add.text(level.spawn.x + 50, level.spawn.y + 62, this.t.hintLevel1, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: "15px",
          color: "#fff9e6",
          backgroundColor: "#3a271c",
          padding: { x: 10, y: 6 },
          align: "center",
          lineSpacing: 4
        }).setOrigin(0.5, 0).setScale(0.62).setVisible(this.screen === "playing").setDepth(12);
        levelGroup.add(this.startHintText);
      } else if (level.boss) {
        this.startHintText = this.add.text(level.spawn.x + 25, level.spawn.y + 62, this.t.hintBoss, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: "15px",
          color: "#fff9e6",
          backgroundColor: "#3a271c",
          padding: { x: 10, y: 6 },
          align: "center",
          lineSpacing: 4
        }).setOrigin(0.5, 0).setScale(0.62).setVisible(this.screen === "playing").setDepth(12);
        levelGroup.add(this.startHintText);
      }
      const spawnFacing = level.spawnFacing ?? 1;
      this.player = this.physics.add.sprite(level.spawn.x, level.spawn.y, "dragon_boy_idle").setOrigin(0.5, 1).setScale(DRAGON_SCALE).setFlipX(spawnFacing > 0).setDepth(10);
      this.facingDir = spawnFacing;
      this.wasOnGround = true;
      this.coyoteTimer = COYOTE_TIME;
      const pBody = this.player.body;
      pBody.setMaxVelocity(420, 960);
      pBody.setCollideWorldBounds(false);
      this.syncDragonBody(true);
      this.recordPlayerPrevBounds();
      this.player.on("animationstart", () => {
        this.applyDragonScale();
        this.syncDragonBody();
      });
      this.player.on("animationupdate", () => this.syncDragonBody());
      this.player.on("animationcomplete", (anim) => {
        if (!this.player?.active) return;
        if (anim.key === "dragon_boy_run_start") {
          if (!this.celebrating && !this.runStopping) {
            this.player.play("dragon_boy_run_loop", true);
          }
        } else if (anim.key === "dragon_boy_run_stop") {
          this.runStopping = false;
          if (!this.celebrating && this.flameAnimTimer <= 0) {
            this.player.setTexture("dragon_boy_idle");
            this.applyDragonScale();
            this.syncDragonBody();
          }
        } else if (anim.key === "dragon_boy_jump_land") {
          this.landAnimTimer = 0;
          if (!this.celebrating && this.flameAnimTimer <= 0) {
            this.player.setTexture("dragon_boy_idle");
            this.applyDragonScale();
            this.syncDragonBody();
          }
        } else if (anim.key === "dragon_boy_breath") {
          this.flameAnimTimer = 0;
        }
      });
      levelGroup.add(this.player);
      if (!level.keyFromBoss) {
        this.spawnGoldenKey(level.keyPos.x, level.keyPos.y, false);
      }
      this.physics.add.collider(this.player, platformGroup);
      this.physics.add.collider(heartDropGroup, platformGroup);
      this.physics.add.collider(coinDropGroup, platformGroup);
      for (const mp of this.movingPlatforms) {
        this.physics.add.collider(heartDropGroup, mp.sprite);
        this.physics.add.collider(coinDropGroup, mp.sprite);
      }
      this.physics.add.overlap(this.player, heartDropGroup, (_p, heartObj) => {
        this.handleHeartDropPickup(heartObj);
      });
      this.physics.add.overlap(this.player, coinDropGroup, (_p, coinObj) => {
        this.handleCoinDropPickup(coinObj);
      });
      for (const m of this.mushrooms) {
        this.physics.add.overlap(this.player, m.sprite, () => this.handleMushroomBounce(m));
      }
      for (const cp of this.checkpoints) {
        this.physics.add.overlap(this.player, cp.zone, () => this.activateCheckpoint(cp));
      }
      if (this.doorSprite) {
        this.physics.add.overlap(this.player, this.doorSprite, () => this.handleDoorTouch());
      }
      this.physics.add.overlap(this.player, starGroup, (_p, starObj) => {
        this.handleStarPickup(starObj);
      });
      for (const h of this.hedgehogs) {
        this.physics.add.overlap(this.player, h.sprite, () => {
          if (h.sprite.active) this.handlePlayerHurt(false);
        });
        this.physics.add.overlap(flameGroup, h.sprite, (objA, objB) => {
          const flameObj = objA === h.sprite ? objB : objA;
          this.handleFlameHitHedgehog(flameObj, h);
        });
      }
      for (const b of this.bats) {
        this.physics.add.overlap(this.player, b.sprite, () => {
          if (b.sprite.active) this.handlePlayerHurt(false);
        });
        this.physics.add.overlap(flameGroup, b.sprite, (objA, objB) => {
          const flameObj = objA === b.sprite ? objB : objA;
          this.handleFlameHitBat(flameObj, b);
        });
      }
      if (this.boss) {
        const bossSprite = this.boss.sprite;
        this.physics.add.overlap(this.player, bossSprite, () => {
          if (bossSprite.active && this.boss && this.boss.hp > 0) {
            this.handlePlayerHurt(false);
          }
        });
        this.physics.add.overlap(flameGroup, bossSprite, (objA, objB) => {
          const flameObj = objA === bossSprite ? objB : objA;
          this.handleFlameHitBoss(flameObj);
        });
      }
      this.physics.add.overlap(this.player, rockGroup, () => this.handlePlayerHurt(false));
      this.physics.add.collider(rockGroup, platformGroup, (rockObj) => {
        this.shatterRock(rockObj);
      });
      this.cameras.main.startFollow(this.player, true, 0.16, 0.14);
      this.cameras.main.setFollowOffset(0, 18);
      this.cameras.main.centerOn(level.spawn.x + spawnFacing * 60, level.spawn.y - 40);
      if (this.screen !== "playing") {
        this.physics.world.pause();
      }
      this.emitHudState();
    }
    spawnGoldenKey(x, y, stationary = false) {
      const levelGroup = this.levelGroup ?? (this.levelGroup = this.add.group());
      this.keySprite = this.physics.add.sprite(x, y, "hud_key_gold").setOrigin(0.5, 0.5).setScale(0.76).setDepth(8);
      const keyBody = this.keySprite.body;
      keyBody.setAllowGravity(false);
      keyBody.setImmovable(true);
      keyBody.moves = false;
      keyBody.setSize(52, 56);
      keyBody.setOffset(4, 4);
      keyBody.updateFromGameObject();
      keyBody.prev.copy(keyBody.position);
      keyBody.prevFrame.copy(keyBody.position);
      if (!stationary) {
        this.tweens.add({
          targets: this.keySprite,
          y: y - 8,
          duration: 950,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
        this.tweens.add({
          targets: this.keySprite,
          scaleX: 0.82,
          scaleY: 0.82,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      }
      levelGroup.add(this.keySprite);
      this.physics.add.overlap(this.player, this.keySprite, () => this.handleKeyPickup());
    }
    activateCheckpoint(cp) {
      if (cp.activated || this.celebrating) return;
      cp.activated = true;
      cp.gustBoost = 1;
      cp.hoistSparkleTimer = 0.04;
      this.activeCheckpoint = { x: cp.x, y: cp.y };
      this.tweens.killTweensOf(cp.pole);
      cp.pole.setScale(CHECKPOINT_POLE_SCALE);
      this.tweens.add({
        targets: cp.pole,
        scaleX: CHECKPOINT_POLE_SCALE * 1.13,
        scaleY: CHECKPOINT_POLE_SCALE * 0.93,
        duration: 95,
        ease: "Quad.easeOut",
        onComplete: () => {
          if (!cp.pole.active) return;
          this.tweens.add({
            targets: cp.pole,
            scaleX: CHECKPOINT_POLE_SCALE,
            scaleY: CHECKPOINT_POLE_SCALE,
            duration: 340,
            ease: "Back.easeOut"
          });
        }
      });
      this.tweens.killTweensOf(cp);
      this.tweens.add({
        targets: cp,
        raiseProgress: 1,
        duration: 560,
        ease: "Back.easeOut"
      });
      this.tweens.add({
        targets: cp,
        unfurlProgress: 1,
        duration: 460,
        ease: "Cubic.easeOut"
      });
      if (cp.glow.active) {
        this.tweens.killTweensOf(cp.glow);
        cp.glow.setPosition(cp.x + 12, cp.flagTopY - 2);
        cp.glow.setScale(0.28).setAlpha(0);
        this.tweens.add({
          targets: cp.glow,
          scale: 1.18,
          alpha: 0.9,
          duration: 240,
          ease: "Quad.easeOut",
          onComplete: () => {
            if (!cp.glow.active) return;
            this.tweens.add({
              targets: cp.glow,
              scale: 0.72,
              alpha: 0.36,
              duration: 420,
              ease: "Sine.easeInOut",
              onComplete: () => {
                if (!cp.glow.active) return;
                this.tweens.add({
                  targets: cp.glow,
                  scale: { from: 0.68, to: 0.8 },
                  alpha: { from: 0.28, to: 0.46 },
                  duration: 1350,
                  yoyo: true,
                  repeat: -1,
                  ease: "Sine.easeInOut"
                });
              }
            });
          }
        });
      }
      const ring = this.add.image(cp.x, cp.flagTopY - 12, "unlock_ring_px").setOrigin(0.5).setScale(0.14).setAlpha(0.95).setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(19);
      this.tweens.add({
        targets: ring,
        scale: 0.86,
        alpha: 0,
        duration: 460,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      this.audio.playSfx("sfx_checkpoint", 0.78);
      this.spawnSparkleBurst(cp.x + 10, cp.flagTopY - 4, 24, [16766784, 16775364, 16757575, 16777215]);
      this.spawnConfettiBurst(cp.x + 10, cp.flagTopY - 6, 22);
      gameBus.emit("hud:toast", this.t.toastCheckpoint, "#a8ffbe");
      this.emitHudState();
    }
    updateCheckpoints(dt) {
      for (const cp of this.checkpoints) {
        if (!cp.pole.active) continue;
        if (cp.gustBoost > 0) {
          cp.gustBoost = Math.max(0, cp.gustBoost - dt * 0.85);
        }
        if (cp.activated && cp.raiseProgress < 0.96) {
          cp.hoistSparkleTimer -= dt;
          if (cp.hoistSparkleTimer <= 0) {
            cp.hoistSparkleTimer = 0.065;
            const curY = import_phaser3.default.Math.Linear(cp.flagLowY, cp.flagTopY, cp.raiseProgress);
            this.spawnSparkleBurst(cp.x + 8, curY, 4, [16766784, 16775364, 16777215]);
          }
        }
        const waveSpeed = cp.activated ? 5.6 + cp.gustBoost * 4.4 : 2.1;
        cp.wavePhase += dt * waveSpeed;
        this.renderCheckpointFlag(cp);
      }
    }
    renderCheckpointFlag(cp) {
      const strips = cp.flagStrips;
      const count = strips.length;
      if (count === 0) return;
      const uProgress = import_phaser3.default.Math.Clamp(cp.unfurlProgress, 0, 1);
      const flagY = import_phaser3.default.Math.Linear(cp.flagLowY, cp.flagTopY, cp.raiseProgress);
      const attachX = cp.x + CHECKPOINT_FLAG_ATTACH_X;
      const gustStretch = cp.gustBoost * 0.09;
      const scaleX = CHECKPOINT_FLAG_SCALE * (0.58 + 0.42 * uProgress + gustStretch);
      const scaleY = CHECKPOINT_FLAG_SCALE * (0.86 + 0.14 * uProgress);
      const alpha = 0.92 + 0.08 * uProgress;
      const ampY = cp.activated ? 3.2 + cp.gustBoost * 2.9 : 0.85;
      const horizAmp = cp.activated ? 1.35 + cp.gustBoost * 1.15 : 0.35;
      const droopAmp = (1 - uProgress) * 6.5;
      for (let i = 0; i < count; i++) {
        const strip = strips[i];
        if (!strip.active) continue;
        const u = count > 1 ? i / (count - 1) : 0;
        const pin = Math.pow(u, 1.35);
        const primaryWave = Math.sin(cp.wavePhase - u * 4.4);
        const secondaryFlutter = Math.sin(cp.wavePhase * 1.9 - u * 7.6 + 1.1) * 0.28;
        const wave = primaryWave + secondaryFlutter;
        const dy = pin * wave * ampY + Math.pow(u, 1.45) * droopAmp;
        const dx = -Math.pow(u, 1.55) * (0.65 + 0.55 * Math.cos(cp.wavePhase * 1.1 - u * 3.8)) * horizAmp;
        const crestShade = Math.cos(cp.wavePhase - u * 4.4) * pin;
        if (uProgress > 0.02) {
          const shade = import_phaser3.default.Math.Clamp(0.93 + crestShade * 0.07, 0.85, 1);
          const r = Math.round(import_phaser3.default.Math.Linear(198, 255, uProgress) * shade);
          const g = Math.round(import_phaser3.default.Math.Linear(204, 251, uProgress) * shade);
          const b = Math.round(import_phaser3.default.Math.Linear(210, 246, uProgress) * shade);
          strip.setTint(r << 16 | g << 8 | b);
        } else {
          strip.setTint(13028562);
        }
        strip.setPosition(attachX + dx, flagY + dy);
        strip.setScale(scaleX, scaleY);
        strip.setAlpha(alpha);
      }
    }
    getDragonScaleMult(textureKey) {
      if (textureKey === "dragon_boy_run_sheet") return DRAGON_RUN_SCALE_MULT;
      if (textureKey === "dragon_boy_jump_sheet") return DRAGON_JUMP_SCALE_MULT;
      return 1;
    }
    applyDragonScale() {
      if (!this.player?.active) return;
      const mult = this.getDragonScaleMult(this.player.texture?.key);
      this.player.setScale(DRAGON_SCALE * mult, DRAGON_SCALE * mult);
    }
    syncDragonBody(syncPosition = false) {
      if (!this.player?.body) return;
      const body = this.player.body;
      const fw = this.player.frame?.width ?? 512;
      const fh = this.player.frame?.height ?? 512;
      const effMultX = Math.max(0.5, Math.abs(this.player.scaleX || DRAGON_SCALE) / DRAGON_SCALE);
      const effMultY = Math.max(0.5, Math.abs(this.player.scaleY || DRAGON_SCALE) / DRAGON_SCALE);
      const bodyW = DRAGON_BODY_W / effMultX;
      const bodyH = DRAGON_BODY_H / effMultY;
      const footPad = 4 / effMultY;
      body.updateBounds();
      body.setSize(bodyW, bodyH, false);
      body.setOffset((fw - bodyW) * 0.5, fh - footPad - bodyH);
      if (syncPosition) {
        body.updateFromGameObject();
      }
    }
    recordPlayerPrevBounds() {
      const pBody = this.player?.body;
      if (!pBody) return;
      this.playerPrevLeft = pBody.left;
      this.playerPrevRight = pBody.right;
      this.playerPrevBottom = pBody.bottom;
    }
    shiftPlayer(dx, dy) {
      if (!this.player?.active) return;
      this.player.x += dx;
      this.player.y += dy;
      const pBody = this.player.body;
      if (pBody) {
        pBody.position.x += dx;
        pBody.position.y += dy;
        pBody.prev.x += dx;
        pBody.prev.y += dy;
        pBody.prevFrame.x += dx;
        pBody.prevFrame.y += dy;
        pBody.updateCenter();
      }
    }
    updateCameraLayout() {
      const { width: vw, height: vh, dpr } = getLogicalSize(this);
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const isBossLevel = Boolean(level.boss);
      const refW = isBossLevel ? 871 : 765;
      const refH = isBossLevel ? 571 : 500;
      const minZoom = isBossLevel ? 0.81 : 0.92;
      const maxZoom = isBossLevel ? 1.49 : 1.68;
      const fitWorldZoom = Math.max(vw / level.worldWidth, vh / level.worldHeight);
      const targetZoom = import_phaser3.default.Math.Clamp(Math.min(vw / refW, vh / refH), minZoom, maxZoom);
      this.baseZoom = Math.max(targetZoom, fitWorldZoom);
      if (!this.zoomPulseActive) {
        this.cameras.main.setZoom(this.baseZoom * dpr);
      }
      this.layoutParallax();
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      if (this.screen === "title" || this.screen === "selector" || this.screen === "settings" || this.screen === "stories") {
        this.animTime += dt;
        if (this.player?.active) {
          this.updateIdlePose(dt);
        }
        this.updateParallaxScroll();
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      this.stepSimulation(dt);
    }
    pollInputs() {
      let moveX = 0;
      let jumpDown = false;
      let flameDown = false;
      if (this.cursors?.left.isDown || this.keys?.a.isDown) moveX -= 1;
      if (this.cursors?.right.isDown || this.keys?.d.isDown) moveX += 1;
      if (this.cursors?.up.isDown || this.keys?.w.isDown || this.keys?.space.isDown) {
        jumpDown = true;
      }
      if (this.keys?.f.isDown || this.keys?.x.isDown || this.keys?.shift.isDown) {
        flameDown = true;
      }
      if (Math.abs(touchInputState.moveX) > 0.01) {
        moveX = import_phaser3.default.Math.Clamp(moveX + touchInputState.moveX, -1, 1);
      }
      if (touchInputState.jumpDown) {
        jumpDown = true;
      }
      if (touchInputState.flameDown) {
        flameDown = true;
      }
      let pauseDown = false;
      if (typeof navigator !== "undefined" && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        for (const pad of pads) {
          if (!pad) continue;
          const axisX = pad.axes[0] ?? 0;
          if (Math.abs(axisX) > 0.25) {
            moveX = import_phaser3.default.Math.Clamp(moveX + (axisX > 0 ? 1 : -1), -1, 1);
          }
          if (pad.buttons[14]?.pressed) moveX = -1;
          if (pad.buttons[15]?.pressed) moveX = 1;
          if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed || pad.buttons[12]?.pressed) {
            jumpDown = true;
          }
          if (pad.buttons[2]?.pressed || pad.buttons[3]?.pressed) {
            flameDown = true;
          }
          if (pad.buttons[9]?.pressed) pauseDown = true;
        }
      }
      const jumpJustPressed = jumpDown && !this.lastJumpPressed;
      this.lastJumpPressed = jumpDown;
      const flameJustPressed = flameDown && !this.lastFlamePressed;
      this.lastFlamePressed = flameDown;
      const pauseJustPressed = pauseDown && !this.lastPausePressed;
      this.lastPausePressed = pauseDown;
      return { moveX, jumpDown, jumpJustPressed, flameJustPressed, pauseJustPressed };
    }
    stepSimulation(dt) {
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const input = this.pollInputs();
      if (input.pauseJustPressed) {
        this.togglePause();
        return;
      }
      this.animTime += dt;
      this.updateBossArenaEffects(dt);
      if (this.flameInputSuppressTimer > 0) {
        this.flameInputSuppressTimer = Math.max(0, this.flameInputSuppressTimer - dt);
      }
      if (this.flameCooldown > 0) {
        this.flameCooldown = Math.max(0, this.flameCooldown - dt);
        gameBus.emit("hud:cooldown", this.flameCooldown, this.flameStats.cooldown);
      }
      this.updateMovingPlatforms(dt);
      for (const m of this.mushrooms) {
        if (m.cooldown > 0) m.cooldown = Math.max(0, m.cooldown - dt);
      }
      for (const h of this.hedgehogs) {
        if (!h.sprite.active) continue;
        if (h.hitFlashTimer > 0) {
          h.hitFlashTimer = Math.max(0, h.hitFlashTimer - dt);
          if (h.hitFlashTimer === 0) {
            h.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
          }
        }
        h.sprite.x += h.dir * h.speed * dt;
        if (h.sprite.x >= h.maxX) {
          h.sprite.x = h.maxX;
          h.dir = -1;
        } else if (h.sprite.x <= h.minX) {
          h.sprite.x = h.minX;
          h.dir = 1;
        }
        h.sprite.setFlipX(h.dir < 0);
        const hBody = h.sprite.body;
        hBody.updateFromGameObject();
        hBody.prev.copy(hBody.position);
        hBody.prevFrame.copy(hBody.position);
        const barY = h.sprite.y - 46;
        h.hpBarBg.setPosition(h.sprite.x, barY);
        h.hpBarFill.setPosition(h.sprite.x - ENEMY_HP_BAR_W * 0.5, barY);
      }
      for (const b of this.bats) {
        if (!b.sprite.active) continue;
        if (b.hitFlashTimer > 0) {
          b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);
          if (b.hitFlashTimer === 0) {
            b.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
          }
        }
        b.prevX = b.sprite.x;
        b.prevY = b.sprite.y;
        const midX = (b.minX + b.maxX) * 0.5;
        const halfSpan = Math.max(1, (b.maxX - b.minX) * 0.5);
        const omegaX = b.speed / halfSpan;
        b.patrolPhase += dt * omegaX;
        b.phase += dt * b.freqY;
        const nx = midX + Math.sin(b.patrolPhase) * halfSpan;
        const ny = b.baseY + Math.sin(b.phase) * b.ampY;
        const vx = Math.cos(b.patrolPhase) * b.speed;
        b.sprite.x = nx;
        b.sprite.y = ny;
        if (Math.abs(vx) > 6) {
          b.dir = vx >= 0 ? 1 : -1;
        }
        b.sprite.setFlipX(b.dir < 0);
        b.sprite.setAngle(0);
        b.sprite.setScale(BAT_ANIM_SCALE);
        if (!b.sprite.anims.isPlaying || b.sprite.anims.currentAnim?.key !== "bat_fly") {
          b.sprite.play("bat_fly", true);
        }
        b.sprite.anims.timeScale = 1;
        const bBody = b.sprite.body;
        bBody.updateFromGameObject();
        bBody.prev.copy(bBody.position);
        bBody.prevFrame.copy(bBody.position);
        const barY = b.sprite.y - 34;
        b.hpBarBg.setPosition(b.sprite.x, barY);
        b.hpBarFill.setPosition(b.sprite.x - ENEMY_HP_BAR_W * 0.5, barY);
      }
      this.updateBoss(dt);
      this.updateRockDroppers(dt);
      this.updateFlames(dt, level.worldWidth);
      this.updateHeartDrops(dt, level.worldHeight);
      this.updateCoinDrops(dt, level.worldHeight);
      this.updateCheckpoints(dt);
      for (const obj of this.rockGroup?.getChildren() ?? []) {
        const rock = obj;
        if (rock.active && rock.y > level.worldHeight + 120) {
          rock.destroy();
        }
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        this.player.setAlpha(Math.sin(this.invulnTimer * 28) > 0 ? 0.45 : 1);
        if (this.invulnTimer === 0) {
          this.player.setAlpha(1);
        }
      }
      if (this.respawnTimer > 0) {
        this.respawnTimer = Math.max(0, this.respawnTimer - dt);
        this.recordPlayerPrevBounds();
        return;
      }
      if (this.celebrating) {
        const pBody = this.player.body;
        pBody.setVelocityX(0);
        this.recordPlayerPrevBounds();
        this.updateParallaxScroll();
        return;
      }
      const body = this.player.body;
      let ridingMovingPlatform = false;
      if (this.activeMovingPlatform && this.activeMovingPlatform.sprite.active) {
        const mpBody = this.activeMovingPlatform.sprite.body;
        const stillOverX = body.right > mpBody.left - 4 && body.left < mpBody.right + 4;
        const nearTopY = Math.abs(body.bottom - mpBody.top) <= 10;
        if (stillOverX && nearTopY && body.velocity.y >= -5) {
          ridingMovingPlatform = true;
        } else {
          this.activeMovingPlatform = null;
        }
      }
      const onGround = body.blocked.down || body.touching.down || ridingMovingPlatform;
      if (onGround) {
        const fallDuration = this.airborneAnimGrace;
        const landedFromFall = !this.wasOnGround && (fallDuration > 0.08 || body.velocity.y > 140);
        this.airborneAnimGrace = 0;
        if (landedFromFall) {
          this.spawnDustBurst(this.player.x, this.player.y, 5);
          const landVol = import_phaser3.default.Math.Clamp(0.4 + fallDuration * 0.25, 0.4, 0.62);
          const landRate = 0.94 + Math.random() * 0.12;
          this.audio.playSfx("sfx_land", landVol, landRate);
          this.runStepSoundTimer = 0.14;
          this.landAnimTimer = 0.24;
          const isLandingAnim = this.player.anims.isPlaying && this.player.anims.currentAnim?.key === "dragon_boy_jump_land";
          if (!isLandingAnim && this.flameAnimTimer <= 0 && input.moveX === 0) {
            this.runStopping = false;
            this.player.play("dragon_boy_jump_land", true);
          }
        }
        this.coyoteTimer = COYOTE_TIME;
        const currentPlatId = this.findPlayerPlatformId(level);
        if (currentPlatId !== null) {
          if (currentPlatId === this.playerPlatformId) {
            this.playerSamePlatformTimer += dt;
          } else {
            this.playerPlatformId = currentPlatId;
            this.playerSamePlatformTimer = 0;
          }
        }
      } else {
        this.airborneAnimGrace += dt;
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
        this.activeMovingPlatform = null;
      }
      this.wasOnGround = onGround;
      if (input.jumpJustPressed) {
        this.jumpBufferTimer = JUMP_BUFFER_TIME;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }
      const targetVx = input.moveX * MOVE_SPEED;
      const accel = onGround ? GROUND_ACCEL : AIR_ACCEL;
      if (Math.abs(targetVx - body.velocity.x) <= accel * dt) {
        body.setVelocityX(targetVx);
      } else {
        body.setVelocityX(body.velocity.x + Math.sign(targetVx - body.velocity.x) * accel * dt);
      }
      if (input.moveX !== 0) {
        this.facingDir = input.moveX > 0 ? 1 : -1;
        this.player.setFlipX(this.facingDir > 0);
      }
      if (this.player.x < 28) {
        const dxClamp = 28 - this.player.x;
        this.shiftPlayer(dxClamp, 0);
        if (body.velocity.x < 0) body.setVelocityX(0);
      } else if (this.player.x > level.worldWidth - 28) {
        const dxClamp = level.worldWidth - 28 - this.player.x;
        this.shiftPlayer(dxClamp, 0);
        if (body.velocity.x > 0) body.setVelocityX(0);
      }
      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        body.setVelocityY(JUMP_VY);
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.jumpHeld = true;
        this.landAnimTimer = 0;
        this.runStopping = false;
        this.activeMovingPlatform = null;
        this.audio.playSfx("sfx_jump", 0.55);
        this.spawnDustBurst(this.player.x, this.player.y, 6);
        if (this.flameAnimTimer <= 0) {
          this.player.play("dragon_boy_jump_rise", true);
        }
      }
      if (this.jumpHeld && !input.jumpDown && body.velocity.y < -180) {
        body.setVelocityY(body.velocity.y * 0.56);
        this.jumpHeld = false;
      }
      if (onGround) {
        this.jumpHeld = false;
      }
      if (input.flameJustPressed && this.flameCooldown <= 0 && this.flameInputSuppressTimer <= 0) {
        this.fireFlame();
      }
      if (this.pendingFlameShot) {
        this.pendingFlameDelay -= dt;
        if (this.pendingFlameDelay <= 0) {
          this.pendingFlameShot = false;
          this.spawnFlameProjectile();
        }
      }
      if (this.flameAnimTimer > 0) {
        this.flameAnimTimer = Math.max(0, this.flameAnimTimer - dt);
        if (!this.pendingFlameShot) {
          this.flameMouthEmberTimer -= dt;
          if (this.flameMouthEmberTimer <= 0) {
            this.flameMouthEmberTimer = 0.052;
            const dir = this.facingDir;
            this.spawnDirectionalEmbers(
              this.player.x + dir * 26,
              this.player.y - 34,
              dir,
              2,
              0.55
            );
          }
        }
        if (this.flameAnimTimer <= 0 && this.flameMouthGlow?.active) {
          this.flameMouthGlow.destroy();
          this.flameMouthGlow = void 0;
        }
      } else if (this.flameMouthGlow?.active) {
        this.flameMouthGlow.destroy();
        this.flameMouthGlow = void 0;
      }
      this.updateDragonAnimation(dt, onGround, body.velocity.x, body.velocity.y, input.moveX);
      if (this.player.y > level.worldHeight + 90) {
        this.handlePlayerHurt(true);
      }
      this.recordPlayerPrevBounds();
      this.updateParallaxScroll();
    }
    findPlayerPlatformId(level) {
      if (!this.player?.active) return null;
      const px = this.player.x;
      const py = this.player.y;
      const blockSpan = 118;
      for (let i = 0; i < level.platforms.length; i++) {
        const plat = level.platforms[i];
        const halfW = (plat.blocks * blockSpan + 6) * 0.5;
        if (Math.abs(py - plat.y) <= 22 && px >= plat.x - halfW - 18 && px <= plat.x + halfW + 18) {
          return i;
        }
      }
      return null;
    }
    getBossScaleMult(textureKey) {
      if (textureKey === "boss_bull_charge_anim" || textureKey === "boss_bull_angry_anim") {
        return BOSS_ANIM_SCALE_MULT;
      }
      if (textureKey === "boss_bull_jump_ram_anim") {
        return BOSS_JUMP_ANIM_SCALE_MULT;
      }
      return 1;
    }
    applyBossScale(modX = 1, modY = 1) {
      const boss = this.boss;
      if (!boss?.sprite.active) return;
      const mult = this.getBossScaleMult(boss.sprite.texture?.key);
      boss.sprite.setScale(BOSS_SCALE * mult * modX, BOSS_SCALE * mult * modY);
    }
    syncBossBody() {
      const boss = this.boss;
      if (!boss?.sprite.body) return;
      const body = boss.sprite.body;
      const fw = boss.sprite.frame?.width ?? 512;
      const fh = boss.sprite.frame?.height ?? 512;
      const effMultX = Math.max(0.5, Math.abs(boss.sprite.scaleX || BOSS_SCALE) / BOSS_SCALE);
      const effMultY = Math.max(0.5, Math.abs(boss.sprite.scaleY || BOSS_SCALE) / BOSS_SCALE);
      const bodyW = BOSS_BODY_W / effMultX;
      const bodyH = BOSS_BODY_H / effMultY;
      const footPad = 4 / effMultY;
      body.setSize(bodyW, bodyH, false);
      body.setOffset((fw - bodyW) * 0.5, fh - footPad - bodyH);
      body.updateFromGameObject();
    }
    spawnBullSnortSteam(x, y, dir) {
      const baseAngle = dir > 0 ? -25 : 205;
      const emitter = this.add.particles(x, y, "dust_px", {
        speed: { min: 45, max: 120 },
        angle: { min: baseAngle - 22, max: baseAngle + 22 },
        gravityY: -55,
        scale: { start: 1.05, end: 0.2 },
        alpha: { start: 0.88, end: 0 },
        tint: [16777215, 16765624, 16751232],
        lifespan: 380,
        emitting: false
      });
      emitter.setDepth(16);
      emitter.explode(5);
      this.time.delayedCall(440, () => emitter.destroy());
    }
    startBossJumpRam(boss) {
      this.playerSamePlatformTimer = 0;
      boss.jumpRamCooldown = 4.2;
      boss.state = "jump_windup";
      boss.stateTimer = 0.46;
      boss.vx = 0;
      boss.vy = 0;
      boss.sprite.y = boss.groundY;
      boss.targetX = import_phaser3.default.Math.Clamp(this.player.x, boss.minX, boss.maxX);
      boss.targetY = this.player.y;
      boss.dir = boss.targetX >= boss.sprite.x ? 1 : -1;
      boss.dustTimer = 0;
      boss.snortTimer = 0;
      boss.sprite.setFlipX(boss.dir > 0);
      boss.sprite.setAngle(0);
      boss.sprite.play("boss_bull_jump_windup", true);
      this.applyBossScale(1, 1);
      this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.sprite.y - 44, boss.dir);
      this.spawnDustBurst(boss.sprite.x - boss.dir * 24, boss.groundY, 6);
    }
    vanishStartPlatform() {
      if (this.startPlatformDisappeared) return;
      this.startPlatformDisappeared = true;
      if (this.startPlatformCollider) {
        if (this.platformGroup?.contains(this.startPlatformCollider)) {
          this.platformGroup.remove(this.startPlatformCollider, true, true);
        } else {
          this.startPlatformCollider.destroy();
        }
        this.startPlatformCollider = void 0;
      }
      for (const img of this.startPlatformImgs) {
        if (!img?.active) continue;
        this.spawnDustBurst(img.x, img.y + 18, 7);
        this.tweens.add({
          targets: img,
          alpha: 0,
          y: img.y + 22,
          duration: 240,
          ease: "Quad.easeIn",
          onComplete: () => {
            if (img.active) img.destroy();
          }
        });
      }
      this.startPlatformImgs = [];
      if (this.startHintText?.active) {
        this.tweens.add({
          targets: this.startHintText,
          alpha: 0,
          duration: 200,
          onComplete: () => {
            if (this.startHintText?.active) {
              this.startHintText.destroy();
              this.startHintText = void 0;
            }
          }
        });
      }
    }
    updateBoss(dt) {
      const boss = this.boss;
      if (!boss || !boss.sprite.active || boss.hp <= 0) return;
      if (boss.hitFlashTimer > 0) {
        boss.hitFlashTimer = Math.max(0, boss.hitFlashTimer - dt);
        if (boss.hitFlashTimer === 0) {
          boss.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      }
      if (boss.jumpRamCooldown > 0) {
        boss.jumpRamCooldown = Math.max(0, boss.jumpRamCooldown - dt);
      }
      if (!boss.engaged) {
        if (boss.sprite.anims.isPlaying) boss.sprite.stop();
        if (boss.sprite.texture.key !== "boss_bull") {
          boss.sprite.setTexture("boss_bull");
        }
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        this.syncBossBody();
        const pBody = this.player.body;
        const playerOnGround = pBody.blocked.down || pBody.touching.down;
        const onStartPlat = this.startPlatformBounds !== void 0 && this.player.x >= this.startPlatformBounds.minX - 18 && this.player.x <= this.startPlatformBounds.maxX + 18 && Math.abs(this.player.y - this.startPlatformBounds.y) <= 24;
        const landedOnArena = playerOnGround && !onStartPlat && this.player.x >= boss.triggerX;
        if (landedOnArena) {
          this.vanishStartPlatform();
          this.activeCheckpoint = { x: boss.minX, y: boss.groundY };
          boss.engaged = true;
          boss.state = "idle";
          boss.stateTimer = 0.65;
          this.playerSamePlatformTimer = 0;
          this.audio.setBgmTrack("bgm_boss", 0.42);
          this.cameras.main.shake(120, 5e-3);
          gameBus.emit("hud:toast", this.t.toastBossEngaged, "#ffe885");
          this.emitHudState();
        }
        return;
      }
      const canTriggerJumpRam = boss.jumpRamCooldown <= 0 && this.playerSamePlatformTimer >= BOSS_ANTI_CAMP_SEC && (boss.state === "idle" || boss.state === "recover" || boss.state === "telegraph");
      if (canTriggerJumpRam) {
        this.startBossJumpRam(boss);
      }
      boss.stateTimer -= dt;
      if (boss.state === "idle") {
        boss.vx = 0;
        boss.vy = 0;
        boss.sprite.y = boss.groundY;
        boss.dir = this.player.x >= boss.sprite.x ? 1 : -1;
        if (boss.sprite.anims.isPlaying) boss.sprite.stop();
        if (boss.sprite.texture.key !== "boss_bull") {
          boss.sprite.setTexture("boss_bull");
        }
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        if (boss.stateTimer <= 0) {
          boss.state = "telegraph";
          boss.stateTimer = 0.88;
          boss.dir = this.player.x >= boss.sprite.x ? 1 : -1;
          boss.sprite.setFlipX(boss.dir > 0);
          boss.dustTimer = 0;
          boss.snortTimer = 0;
          boss.sprite.play("boss_bull_angry", true);
          this.applyBossScale(1, 1);
          this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.sprite.y - 46, boss.dir);
        }
      } else if (boss.state === "telegraph") {
        boss.vx = 0;
        boss.sprite.setFlipX(boss.dir > 0);
        if (!boss.sprite.anims.isPlaying || boss.sprite.anims.currentAnim?.key !== "boss_bull_angry") {
          boss.sprite.play("boss_bull_angry", true);
        }
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        if (boss.hitFlashTimer <= 0) {
          const ragePulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
          boss.sprite.setTint(ragePulse > 0.5 ? 16747122 : 16757398).setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
        boss.dustTimer -= dt;
        if (boss.dustTimer <= 0) {
          boss.dustTimer = 0.14;
          this.spawnDustBurst(boss.sprite.x - boss.dir * 26, boss.sprite.y, 4);
        }
        boss.snortTimer -= dt;
        if (boss.snortTimer <= 0) {
          boss.snortTimer = 0.18;
          this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.sprite.y - 44, boss.dir);
        }
        if (boss.stateTimer <= 0) {
          boss.state = "charge";
          boss.stateTimer = 1.4;
          boss.dustTimer = 0;
          boss.snortTimer = 0;
          if (boss.hitFlashTimer <= 0) {
            boss.sprite.setTint(16759456).setTintMode(import_phaser3.default.TintModes.MULTIPLY);
          }
          boss.sprite.play("boss_bull_charge", true);
          this.applyBossScale(1, 1);
          this.audio.playSfx("sfx_boss_charge", 0.7);
          this.spawnDustBurst(boss.sprite.x - boss.dir * 34, boss.sprite.y, 10);
        }
      } else if (boss.state === "charge") {
        const targetVx = boss.dir * boss.chargeSpeed;
        const accel = 2200 * dt;
        if (Math.abs(targetVx - boss.vx) <= accel) {
          boss.vx = targetVx;
        } else {
          boss.vx += Math.sign(targetVx - boss.vx) * accel;
        }
        boss.sprite.x += boss.vx * dt;
        boss.sprite.setFlipX(boss.dir > 0);
        if (!boss.sprite.anims.isPlaying || boss.sprite.anims.currentAnim?.key !== "boss_bull_charge") {
          boss.sprite.play("boss_bull_charge", true);
        }
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        boss.dustTimer -= dt;
        if (boss.dustTimer <= 0) {
          boss.dustTimer = 0.08;
          this.spawnDustBurst(boss.sprite.x - boss.dir * 38, boss.sprite.y, 4);
        }
        const hitWall = boss.dir === -1 && boss.sprite.x <= boss.minX || boss.dir === 1 && boss.sprite.x >= boss.maxX;
        if (hitWall || boss.stateTimer <= 0) {
          boss.sprite.x = import_phaser3.default.Math.Clamp(boss.sprite.x, boss.minX, boss.maxX);
          boss.vx = 0;
          boss.state = "recover";
          boss.stateTimer = 0.85;
          boss.sprite.setAngle(0);
          if (boss.hitFlashTimer <= 0) {
            boss.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
          }
          boss.sprite.play("boss_bull_recover", true);
          this.applyBossScale(1, 1);
          if (hitWall) {
            this.cameras.main.shake(90, 4e-3);
          }
          this.spawnDustBurst(boss.sprite.x + boss.dir * 30, boss.sprite.y, 8);
        }
      } else if (boss.state === "jump_windup") {
        boss.vx = 0;
        boss.vy = 0;
        boss.sprite.y = boss.groundY;
        boss.targetX = import_phaser3.default.Math.Clamp(this.player.x, boss.minX, boss.maxX);
        boss.targetY = this.player.y;
        boss.dir = boss.targetX >= boss.sprite.x ? 1 : -1;
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        if (boss.hitFlashTimer <= 0) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
          boss.sprite.setTint(pulse > 0.5 ? 16742496 : 16755340).setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
        boss.dustTimer -= dt;
        if (boss.dustTimer <= 0) {
          boss.dustTimer = 0.12;
          this.spawnDustBurst(boss.sprite.x - boss.dir * 26, boss.groundY, 4);
        }
        boss.snortTimer -= dt;
        if (boss.snortTimer <= 0) {
          boss.snortTimer = 0.16;
          this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.groundY - 40, boss.dir);
        }
        if (boss.stateTimer <= 0) {
          boss.state = "jump_run";
          boss.stateTimer = 0.65;
          boss.dustTimer = 0;
          boss.sprite.play("boss_bull_charge", true);
          this.audio.playSfx("sfx_boss_charge", 0.72);
          this.spawnDustBurst(boss.sprite.x - boss.dir * 30, boss.groundY, 8);
        }
      } else if (boss.state === "jump_run") {
        boss.targetX = import_phaser3.default.Math.Clamp(this.player.x, boss.minX, boss.maxX);
        boss.targetY = this.player.y;
        const dxToTarget = boss.targetX - boss.sprite.x;
        if (Math.abs(dxToTarget) > 30) {
          boss.dir = dxToTarget >= 0 ? 1 : -1;
        }
        const runSpeed = boss.chargeSpeed * 1.04;
        const targetVx = boss.dir * runSpeed;
        const accel = 2600 * dt;
        if (Math.abs(targetVx - boss.vx) <= accel) {
          boss.vx = targetVx;
        } else {
          boss.vx += Math.sign(targetVx - boss.vx) * accel;
        }
        boss.sprite.x = import_phaser3.default.Math.Clamp(boss.sprite.x + boss.vx * dt, boss.minX, boss.maxX);
        boss.sprite.y = boss.groundY;
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.setAngle(0);
        if (!boss.sprite.anims.isPlaying || boss.sprite.anims.currentAnim?.key !== "boss_bull_charge") {
          boss.sprite.play("boss_bull_charge", true);
        }
        this.applyBossScale(1, 1);
        boss.dustTimer -= dt;
        if (boss.dustTimer <= 0) {
          boss.dustTimer = 0.07;
          this.spawnDustBurst(boss.sprite.x - boss.dir * 34, boss.groundY, 4);
        }
        if (Math.abs(boss.targetX - boss.sprite.x) <= 255 || boss.stateTimer <= 0) {
          boss.state = "jump_air";
          boss.stateTimer = 1.6;
          const isElevated = boss.targetY < boss.groundY - 30;
          const apexY = isElevated ? import_phaser3.default.Math.Clamp(boss.targetY + 8, boss.groundY - 260, boss.groundY - 105) : boss.groundY - 115;
          const rise = Math.max(105, boss.groundY - apexY);
          boss.vy = -Math.sqrt(2 * BOSS_GRAVITY * rise);
          const tApex = -boss.vy / BOSS_GRAVITY;
          const tHit = isElevated ? tApex : tApex * 1.45;
          boss.vx = import_phaser3.default.Math.Clamp((boss.targetX - boss.sprite.x) / Math.max(0.24, tHit), -560, 560);
          if (Math.abs(boss.vx) > 25) {
            boss.dir = boss.vx >= 0 ? 1 : -1;
          }
          boss.sprite.setFlipX(boss.dir > 0);
          boss.sprite.play("boss_bull_jump_leap", true);
          this.applyBossScale(1, 1);
          this.audio.playSfx("sfx_jump", 0.72, 0.7);
          this.spawnDustBurst(boss.sprite.x, boss.groundY, 12);
        }
      } else if (boss.state === "jump_air") {
        boss.vy += BOSS_GRAVITY * dt;
        boss.sprite.x = import_phaser3.default.Math.Clamp(boss.sprite.x + boss.vx * dt, boss.minX, boss.maxX);
        boss.sprite.y += boss.vy * dt;
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        if (boss.sprite.y >= boss.groundY && boss.vy > 0) {
          boss.sprite.y = boss.groundY;
          boss.vx = 0;
          boss.vy = 0;
          boss.state = "jump_land";
          boss.stateTimer = 0.52;
          boss.sprite.setAngle(0);
          if (boss.hitFlashTimer <= 0) {
            boss.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
          }
          boss.sprite.play("boss_bull_jump_land", true);
          this.applyBossScale(1, 1);
          this.cameras.main.shake(110, 5e-3);
          this.spawnDustBurst(boss.sprite.x - 28, boss.groundY, 7);
          this.spawnDustBurst(boss.sprite.x + 28, boss.groundY, 7);
        }
      } else if (boss.state === "jump_land") {
        boss.vx = 0;
        boss.vy = 0;
        boss.sprite.y = boss.groundY;
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        if (boss.stateTimer <= 0) {
          boss.state = "idle";
          boss.stateTimer = 0.72;
          boss.sprite.stop();
          boss.sprite.setTexture("boss_bull");
          this.applyBossScale(1, 1);
        }
      } else if (boss.state === "recover") {
        boss.vx = 0;
        boss.vy = 0;
        boss.sprite.y = boss.groundY;
        boss.sprite.setAngle(0);
        if (boss.sprite.anims.currentAnim?.key !== "boss_bull_recover") {
          boss.sprite.play("boss_bull_recover", true);
        }
        this.applyBossScale(1, 1);
        if (boss.stateTimer <= 0) {
          boss.state = "idle";
          boss.stateTimer = 0.72;
        }
      }
      this.syncBossBody();
    }
    handleFlameHitBoss(flame) {
      const boss = this.boss;
      if (!flame.active || !boss || !boss.sprite.active || boss.hp <= 0 || this.celebrating) return;
      const af = this.findActiveFlame(flame);
      if (af?.dissipating) return;
      if (!boss.engaged) {
        if (af) this.destroyActiveFlame(af);
        else flame.destroy();
        return;
      }
      const fx = flame.x;
      const fy = flame.y;
      const dmg = af?.damage ?? this.flameStats.damage;
      const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
      const dir = af?.dir ?? this.facingDir;
      if (af) this.destroyActiveFlame(af);
      else flame.destroy();
      boss.hp = Math.max(0, boss.hp - dmg);
      boss.hitFlashTimer = 0.14;
      boss.sprite.setTint(16765056).setTintMode(import_phaser3.default.TintModes.FILL);
      this.audio.playSfx("sfx_boss_hit", 0.72);
      this.spawnFlameImpact(fx, fy, powerScale, boss.hp <= 0, dir);
      this.spawnFloatingPopup(boss.sprite.x, boss.sprite.y - 108, `-${dmg}`, "#ffdf78");
      this.emitHudState();
      if (boss.hp <= 0) {
        this.defeatBoss();
      }
    }
    defeatBoss() {
      const boss = this.boss;
      if (!boss) return;
      const bx = import_phaser3.default.Math.Clamp(boss.sprite.x, boss.minX + 20, boss.maxX - 45);
      const by = boss.sprite.y - 54;
      const keyY = boss.groundY - 40;
      boss.sprite.destroy();
      this.boss = void 0;
      this.syncBgmForScreen();
      this.enemiesDefeated += 1;
      this.audio.playSfx("sfx_enemy_poof", 0.85);
      this.cameras.main.shake(220, 0.01);
      this.spawnFlameBurst(bx, by, 28);
      this.spawnSparkleBurst(bx, by, 30, [16766784, 16775620, 16751164, 16777215]);
      this.spawnGoldenKey(bx, keyY, true);
      this.spawnSparkleBurst(bx, keyY, 24, [16766784, 16775620, 16777215]);
      gameBus.emit("hud:toast", this.t.toastBossDefeated, "#ffe875");
      this.emitHudState();
    }
    updateIdlePose(dt) {
      if (this.player.anims.isPlaying) {
        this.player.stop();
      }
      this.player.setAngle(0);
      if (this.idleBlinkActive > 0) {
        this.idleBlinkActive = Math.max(0, this.idleBlinkActive - dt);
        if (this.player.texture.key !== "dragon_boy_happy") {
          this.player.setTexture("dragon_boy_happy");
          this.applyDragonScale();
          this.syncDragonBody();
        }
      } else {
        this.idleBlinkTimer -= dt;
        if (this.idleBlinkTimer <= 0) {
          this.idleBlinkActive = 0.34;
          this.idleBlinkTimer = 2.4 + Math.random() * 1.8;
        }
        if (this.player.texture.key !== "dragon_boy_idle") {
          this.player.setTexture("dragon_boy_idle");
          this.applyDragonScale();
          this.syncDragonBody();
        }
      }
      this.applyDragonScale();
    }
    updateDragonAnimation(dt, onGround, vx, vy, moveX) {
      const absVx = Math.abs(vx);
      if (this.flameAnimTimer > 0) {
        this.idleBlinkActive = 0;
        this.landAnimTimer = 0;
        this.runStopping = false;
        const animDur = Math.max(0.14, this.flameAnimDuration);
        const progress = import_phaser3.default.Math.Clamp(1 - this.flameAnimTimer / animDur, 0, 1);
        this.player.anims.timeScale = import_phaser3.default.Math.Clamp(0.33 / animDur, 0.9, 2.2);
        if (this.player.texture.key !== "dragon_boy_flame_sheet") {
          this.player.play("dragon_boy_breath", true);
        }
        const dir = this.facingDir;
        let recoilOffset = 0;
        if (progress < 0.18) {
          const u = progress / 0.18;
          recoilOffset = -dir * 0.025 * Math.sin(u * Math.PI * 0.5);
        } else if (progress < 0.42) {
          const u = (progress - 0.18) / 0.24;
          const ease = 1 - Math.pow(1 - u, 2);
          recoilOffset = dir * (-0.025 + 0.07 * ease);
        } else {
          const u = (progress - 0.42) / 0.58;
          const ease = 1 - Math.pow(1 - u, 2);
          recoilOffset = dir * (0.045 * (1 - ease));
        }
        this.player.setAngle(0);
        this.player.setOrigin(0.5 + recoilOffset, 1);
        this.applyDragonScale();
        if (this.flameMouthGlow?.active) {
          const mouthX = this.player.x + dir * 25;
          const mouthY = this.player.y - 34;
          this.flameMouthGlow.setPosition(mouthX, mouthY);
          const powerScale = this.getFlamePowerScale(this.flameStats.damage);
          if (this.pendingFlameShot) {
            const chargeU = import_phaser3.default.Math.Clamp(progress / 0.18, 0, 1);
            this.flameMouthGlow.setScale((0.18 + chargeU * 0.28) * powerScale);
            this.flameMouthGlow.setAlpha(0.35 + chargeU * 0.5);
          } else {
            const fadeU = import_phaser3.default.Math.Clamp((progress - 0.18) / 0.82, 0, 1);
            const flicker = 0.88 + 0.12 * Math.sin(this.animTime * 55);
            this.flameMouthGlow.setScale(0.52 * (1 - fadeU * 0.65) * powerScale * flicker);
            this.flameMouthGlow.setAlpha((1 - fadeU) * 0.72 * flicker);
          }
        }
        return;
      }
      if (this.player.originX !== 0.5 || this.player.originY !== 1) {
        this.player.setOrigin(0.5, 1);
      }
      const showAirborne = !onGround && (vy < -25 || vy > 70 || this.airborneAnimGrace > 0.045);
      if (showAirborne) {
        this.idleBlinkActive = 0;
        this.landAnimTimer = 0;
        this.runStopping = false;
        this.player.anims.timeScale = 1;
        const isIdleTex = this.player.texture.key === "dragon_boy_idle" || this.player.texture.key === "dragon_boy_happy" || this.player.texture.key === "dragon_boy_flame_sheet";
        const curKey = isIdleTex ? void 0 : this.player.anims.currentAnim?.key;
        if (vy < -120) {
          if (curKey !== "dragon_boy_jump_rise" && curKey !== "dragon_boy_jump_apex") {
            this.player.play("dragon_boy_jump_rise", true);
          }
        } else if (vy <= 130) {
          const riseDone = curKey !== "dragon_boy_jump_rise" || !this.player.anims.isPlaying || vy > 40;
          if ((curKey !== "dragon_boy_jump_apex" || !this.player.anims.isPlaying) && riseDone) {
            this.player.play("dragon_boy_jump_apex", true);
          }
        } else {
          if (curKey !== "dragon_boy_jump_fall") {
            this.player.play("dragon_boy_jump_fall", true);
          }
        }
        this.player.setAngle(0);
        this.applyDragonScale();
        return;
      }
      this.player.setAngle(0);
      if (absVx > 12 || moveX !== 0) {
        this.idleBlinkActive = 0;
        this.landAnimTimer = 0;
        this.runStopping = false;
        const effectiveSpeed = Math.max(absVx, Math.abs(moveX) * 140);
        const rate = import_phaser3.default.Math.Clamp(effectiveSpeed / MOVE_SPEED, 0.8, 1.35);
        const curAnim = this.player.anims.isPlaying ? this.player.anims.currentAnim?.key : void 0;
        if (curAnim !== "dragon_boy_run_start" && curAnim !== "dragon_boy_run_loop") {
          const fromIdle = this.player.texture.key === "dragon_boy_idle" || this.player.texture.key === "dragon_boy_happy" || curAnim === "dragon_boy_run_stop";
          this.player.play(fromIdle ? "dragon_boy_run_start" : "dragon_boy_run_loop", true);
        }
        this.player.anims.timeScale = rate;
        this.applyDragonScale();
        this.runStepDustTimer -= dt * rate;
        if (this.runStepDustTimer <= 0) {
          this.runStepDustTimer = 0.24;
          this.spawnDustBurst(this.player.x - (this.facingDir > 0 ? 8 : -8), this.player.y, 2);
        }
        if (absVx > 28) {
          this.runStepSoundTimer -= dt * rate;
          if (this.runStepSoundTimer <= 0) {
            this.runStepSoundTimer = 0.23;
            this.runStepAlt = !this.runStepAlt;
            const basePitch = this.runStepAlt ? 0.94 : 1.08;
            const jitter = (Math.random() - 0.5) * 0.06;
            this.audio.playSfx("sfx_step", 0.34, basePitch + jitter);
          }
        }
      } else if (this.landAnimTimer > 0) {
        this.runStepSoundTimer = 0.09;
        this.landAnimTimer = Math.max(0, this.landAnimTimer - dt);
        this.player.anims.timeScale = 1;
        this.applyDragonScale();
      } else {
        this.runStepSoundTimer = 0.07;
        const curAnim = this.player.anims.isPlaying ? this.player.anims.currentAnim?.key : void 0;
        if (curAnim === "dragon_boy_run_loop" || curAnim === "dragon_boy_run_start") {
          this.runStopping = true;
          this.player.anims.timeScale = 1;
          this.player.play("dragon_boy_run_stop", true);
          this.applyDragonScale();
        } else if (this.runStopping && curAnim === "dragon_boy_run_stop") {
          this.player.anims.timeScale = 1;
          this.applyDragonScale();
        } else {
          this.runStopping = false;
          this.player.anims.timeScale = 1;
          this.updateIdlePose(dt);
        }
      }
    }
    getFlamePowerScale(damage) {
      return import_phaser3.default.Math.Clamp(1 + (Math.max(1, damage) - 1) * 0.12, 0.92, 1.48);
    }
    findActiveFlame(sprite) {
      return this.activeFlames.find((af) => af.sprite === sprite);
    }
    destroyActiveFlame(af) {
      if (af.aura?.active) af.aura.destroy();
      if (af.core?.active) af.core.destroy();
      for (const node of af.trail) {
        if (node.sprite?.active) node.sprite.destroy();
      }
      if (af.sprite?.active) af.sprite.destroy();
      this.activeFlames = this.activeFlames.filter((item) => item !== af);
    }
    clearAllActiveFlames() {
      for (const af of [...this.activeFlames]) {
        this.destroyActiveFlame(af);
      }
      this.activeFlames = [];
    }
    fireFlame() {
      if (!this.flameGroup || !this.player?.active) return;
      const cooldown = Math.max(0.12, this.flameStats.cooldown);
      this.flameCooldown = cooldown;
      gameBus.emit("hud:cooldown", this.flameCooldown, cooldown);
      const animDur = import_phaser3.default.Math.Clamp(cooldown * 0.65, 0.16, 0.34);
      this.flameAnimDuration = animDur;
      this.flameAnimTimer = animDur;
      this.pendingFlameShot = true;
      this.pendingFlameDelay = Math.min(0.06, animDur * 0.2);
      this.flameMouthEmberTimer = 0;
      this.idleBlinkActive = 0;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.player.anims.timeScale = import_phaser3.default.Math.Clamp(0.33 / animDur, 0.9, 2.2);
      this.player.play("dragon_boy_breath", true);
      this.applyDragonScale();
      this.syncDragonBody();
      if (this.flameMouthGlow?.active) {
        this.flameMouthGlow.destroy();
      }
      const dir = this.facingDir;
      const powerScale = this.getFlamePowerScale(this.flameStats.damage);
      this.flameMouthGlow = this.add.image(this.player.x + dir * 25, this.player.y - 34, "flame_aura_glow").setDepth(14).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.2 * powerScale).setAlpha(0.42);
    }
    spawnFlameProjectile() {
      if (!this.flameGroup || !this.player?.active || this.celebrating) return;
      const stats = this.flameStats;
      const powerScale = this.getFlamePowerScale(stats.damage);
      const speed = Math.max(40, stats.speed);
      const maxRange = Math.max(36, stats.range);
      const speedFactor = import_phaser3.default.Math.Clamp(speed / DEFAULT_FLAME_STATS.speed, 0.72, 2.1);
      this.audio.playSfx("sfx_flame", Math.min(0.88, 0.68 + (powerScale - 1) * 0.3));
      const dir = this.facingDir >= 0 ? 1 : -1;
      const mouthX = this.player.x + dir * 27;
      const mouthY = this.player.y - 34;
      const spawnX = mouthX + dir * 8;
      const spawnY = mouthY;
      this.spawnMuzzleBurst(mouthX, mouthY, dir, powerScale, speedFactor);
      const baseScaleX = 0.255 * powerScale * (0.94 + Math.min(0.32, (speedFactor - 1) * 0.22));
      const baseScaleY = 0.26 * powerScale;
      const flame = this.physics.add.sprite(spawnX, spawnY, "flame_stream_sheet", 0).setOrigin(0.5, 0.5).setScale(baseScaleX * 0.72, baseScaleY * 0.72).setFlipX(dir < 0).setDepth(12);
      flame.play("flame_stream_loop");
      flame.anims.timeScale = import_phaser3.default.Math.Clamp(0.85 + speedFactor * 0.25, 0.85, 1.55);
      this.flameGroup.add(flame);
      const fBody = flame.body;
      fBody.setSize(148, 76, false);
      fBody.setOffset(dir > 0 ? 84 : 24, 26);
      fBody.updateFromGameObject();
      fBody.prev.copy(fBody.position);
      fBody.prevFrame.copy(fBody.position);
      fBody.setAllowGravity(false);
      fBody.setVelocityX(dir * speed);
      const aura = this.add.image(spawnX, spawnY, "flame_aura_glow").setDepth(11).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.62 * powerScale, 0.44 * powerScale).setAlpha(0.74);
      const core = this.add.image(spawnX + dir * 10 * powerScale, spawnY, "flame_core_tex").setDepth(13).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.42 * powerScale, 0.34 * powerScale).setAlpha(0.95);
      const trailTints = [16767083, 16749604, 16733460, 14035724, 10360840];
      const trail = trailTints.map((tint, i) => {
        const wisp = this.add.image(spawnX - dir * (i + 1) * 5, spawnY, "flame_wisp_tex").setOrigin(0.65, 0.5).setFlipX(dir < 0).setDepth(11.5 - i * 0.05).setBlendMode(import_phaser3.default.BlendModes.ADD).setTint(tint).setScale((0.5 - i * 0.072) * powerScale, (0.36 - i * 0.05) * powerScale).setAlpha(0.58 - i * 0.09);
        return {
          sprite: wisp,
          x: spawnX - dir * (i + 1) * 5,
          y: spawnY,
          phase: i * 1.15
        };
      });
      this.activeFlames.push({
        sprite: flame,
        aura,
        core,
        trail,
        dir,
        spawnX,
        spawnY,
        maxRange,
        speed,
        damage: stats.damage,
        powerScale,
        speedFactor,
        baseScaleX,
        baseScaleY,
        age: 0,
        seed: Math.random() * Math.PI * 2,
        emberTimer: 0.01,
        smokeTimer: 0.04,
        dissipating: false,
        dissipateTimer: 0,
        dissipateDuration: 0.24,
        vx: dir * speed
      });
    }
    spawnMuzzleBurst(x, y, dir, powerScale, speedFactor) {
      const flash = this.add.image(x + dir * 4, y, "flame_core_tex").setDepth(16).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.32 * powerScale).setAlpha(0.98);
      this.tweens.add({
        targets: flash,
        x: x + dir * 14,
        scaleX: 0.82 * powerScale,
        scaleY: 0.62 * powerScale,
        alpha: 0,
        duration: 135,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (flash.active) flash.destroy();
        }
      });
      const ring = this.add.image(x + dir * 6, y, "flame_ring_tex").setDepth(15).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.14 * powerScale, 0.28 * powerScale).setAlpha(0.92);
      this.tweens.add({
        targets: ring,
        x: x + dir * (22 + speedFactor * 8),
        scaleX: 0.42 * powerScale,
        scaleY: 0.78 * powerScale,
        alpha: 0,
        duration: 195,
        ease: "Quad.easeOut",
        onComplete: () => {
          if (ring.active) ring.destroy();
        }
      });
      const tongues = [
        { deg: -24, dist: 32, sx: 0.54, sy: 0.26, tint: 16739866, dur: 175 },
        { deg: -7, dist: 44, sx: 0.68, sy: 0.34, tint: 16762949, dur: 195 },
        { deg: 7, dist: 42, sx: 0.64, sy: 0.32, tint: 16752676, dur: 185 },
        { deg: 24, dist: 30, sx: 0.5, sy: 0.25, tint: 15219474, dur: 170 }
      ];
      for (const t of tongues) {
        const rad = import_phaser3.default.Math.DegToRad(t.deg);
        const tongue = this.add.image(x + dir * 3, y, "flame_wisp_tex").setOrigin(0.15, 0.5).setFlipX(dir < 0).setAngle(dir > 0 ? t.deg : -t.deg).setDepth(15).setBlendMode(import_phaser3.default.BlendModes.ADD).setTint(t.tint).setScale(t.sx * 0.35 * powerScale, t.sy * 0.55 * powerScale).setAlpha(0.95);
        const travel = t.dist * powerScale * (0.85 + speedFactor * 0.2);
        this.tweens.add({
          targets: tongue,
          x: x + dir * (6 + Math.cos(rad) * travel),
          y: y + Math.sin(rad) * travel,
          scaleX: t.sx * 1.18 * powerScale,
          scaleY: t.sy * 0.28 * powerScale,
          alpha: 0,
          duration: t.dur,
          ease: "Cubic.easeOut",
          onComplete: () => {
            if (tongue.active) tongue.destroy();
          }
        });
      }
      const sparkCount = Math.round(7 * powerScale);
      this.spawnDirectionalSparks(x + dir * 6, y, dir, sparkCount, powerScale, speedFactor);
      this.spawnDirectionalEmbers(x + dir * 5, y, dir, Math.round(8 * powerScale), powerScale);
    }
    spawnDirectionalSparks(x, y, dir, count, powerScale, speedFactor) {
      const baseAngle = dir > 0 ? 0 : 180;
      const minSpeed = (95 + speedFactor * 55) * powerScale;
      const maxSpeed = (210 + speedFactor * 95) * powerScale;
      const emitter = this.add.particles(x, y, "flame_spark_tex", {
        speed: { min: minSpeed, max: maxSpeed },
        angle: { min: baseAngle - 28, max: baseAngle + 28 },
        gravityY: -35,
        scaleX: { start: 0.65 * powerScale, end: 0.1 },
        scaleY: { start: 0.45 * powerScale, end: 0.08 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 150, max: 310 },
        blendMode: import_phaser3.default.BlendModes.ADD,
        rotate: {
          onEmit: (p) => {
            const vx = p?.velocityX ?? dir;
            const vy = p?.velocityY ?? 0;
            return import_phaser3.default.Math.RadToDeg(Math.atan2(vy, vx));
          }
        },
        emitting: false
      });
      emitter.setDepth(17);
      emitter.explode(count);
      this.time.delayedCall(360, () => emitter.destroy());
    }
    spawnDirectionalEmbers(x, y, dir, count, scaleMult = 1) {
      const baseAngle = dir > 0 ? 0 : 180;
      const emitter = this.add.particles(x, y, "ember_px", {
        speed: { min: 45, max: 160 },
        angle: { min: baseAngle - 36, max: baseAngle + 36 },
        gravityY: -75,
        scale: { start: 0.95 * scaleMult, end: 0 },
        alpha: { start: 0.96, end: 0 },
        lifespan: { min: 200, max: 420 },
        tint: [16774832, 16755243, 16732699],
        blendMode: import_phaser3.default.BlendModes.ADD,
        emitting: false
      });
      emitter.setDepth(17);
      emitter.explode(count);
      this.time.delayedCall(470, () => emitter.destroy());
    }
    spawnFlameSmoke(x, y, dir, count, scaleMult = 1) {
      const backAngle = dir > 0 ? 180 : 0;
      const emitter = this.add.particles(x, y, "flame_smoke_tex", {
        speed: { min: 14, max: 42 },
        angle: { min: backAngle - 45, max: backAngle + 45 },
        gravityY: -48,
        scale: { start: 0.24 * scaleMult, end: 0.62 * scaleMult },
        alpha: { start: 0.24, end: 0 },
        lifespan: { min: 280, max: 480 },
        tint: [7227962, 9069650, 5389106],
        rotate: { min: 0, max: 360 },
        emitting: false
      });
      emitter.setDepth(10.5);
      emitter.explode(count);
      this.time.delayedCall(540, () => emitter.destroy());
    }
    beginFlameDissipation(af) {
      if (af.dissipating) return;
      af.dissipating = true;
      af.dissipateTimer = 0;
      const fBody = af.sprite.body;
      if (fBody) {
        fBody.enable = false;
        fBody.setVelocity(0, 0);
      }
      const emberCount = Math.round(5 * af.powerScale);
      const emitter = this.add.particles(af.sprite.x, af.sprite.y, "ember_px", {
        speed: { min: 18, max: 68 },
        angle: { min: 0, max: 360 },
        gravityY: -85,
        scale: { start: 0.85 * af.powerScale, end: 0 },
        alpha: { start: 0.9, end: 0 },
        lifespan: { min: 260, max: 520 },
        tint: [16773798, 16751398, 15221268],
        blendMode: import_phaser3.default.BlendModes.ADD,
        emitting: false
      });
      emitter.setDepth(16);
      emitter.explode(emberCount);
      this.time.delayedCall(560, () => emitter.destroy());
      this.spawnFlameSmoke(af.sprite.x, af.sprite.y, af.dir, 2, af.powerScale * 0.95);
    }
    spawnFlameImpact(x, y, powerScale, isKill, dir) {
      const burstScale = powerScale * (isKill ? 1.24 : 1);
      const core = this.add.image(x, y, "flame_core_tex").setDepth(19).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.42 * burstScale).setAlpha(1);
      this.tweens.add({
        targets: core,
        scale: 1.35 * burstScale,
        alpha: 0,
        duration: 145,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (core.active) core.destroy();
        }
      });
      const ring = this.add.image(x, y, "flame_ring_tex").setDepth(18).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.18 * burstScale).setAlpha(0.95);
      this.tweens.add({
        targets: ring,
        scale: 0.96 * burstScale,
        alpha: 0,
        duration: 215,
        ease: "Quad.easeOut",
        onComplete: () => {
          if (ring.active) ring.destroy();
        }
      });
      const petalCount = isKill ? 6 : 4;
      for (let i = 0; i < petalCount; i++) {
        const angleDeg = 360 / petalCount * i + import_phaser3.default.Math.Between(-14, 14);
        const rad = import_phaser3.default.Math.DegToRad(angleDeg);
        const petal = this.add.image(x, y, "flame_wisp_tex").setDepth(17).setBlendMode(import_phaser3.default.BlendModes.ADD).setAngle(angleDeg).setTint(i % 2 === 0 ? 16757558 : 16734744).setScale(0.32 * burstScale, 0.24 * burstScale).setAlpha(0.92);
        const dist = import_phaser3.default.Math.FloatBetween(20, 38) * burstScale;
        this.tweens.add({
          targets: petal,
          x: x + Math.cos(rad) * dist,
          y: y + Math.sin(rad) * dist,
          scaleX: 0.56 * burstScale,
          scaleY: 0.1 * burstScale,
          alpha: 0,
          duration: 210,
          ease: "Cubic.easeOut",
          onComplete: () => {
            if (petal.active) petal.destroy();
          }
        });
      }
      const sparkCount = Math.round((isKill ? 14 : 9) * powerScale);
      const sparkEmitter = this.add.particles(x, y, "flame_spark_tex", {
        speed: { min: 90 * burstScale, max: 260 * burstScale },
        angle: { min: 0, max: 360 },
        gravityY: 120,
        scaleX: { start: 0.72 * burstScale, end: 0.08 },
        scaleY: { start: 0.5 * burstScale, end: 0.08 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 170, max: 340 },
        blendMode: import_phaser3.default.BlendModes.ADD,
        rotate: {
          onEmit: (p) => {
            const vx = p?.velocityX ?? 1;
            const vy = p?.velocityY ?? 0;
            return import_phaser3.default.Math.RadToDeg(Math.atan2(vy, vx));
          }
        },
        emitting: false
      });
      sparkEmitter.setDepth(19);
      sparkEmitter.explode(sparkCount);
      this.time.delayedCall(390, () => sparkEmitter.destroy());
      this.spawnFlameBurst(x, y, Math.round((isKill ? 18 : 11) * powerScale));
      this.spawnFlameSmoke(x, y, dir, isKill ? 4 : 2, burstScale);
      if (isKill || powerScale >= 1.2) {
        this.cameras.main.shake(95, 35e-4 * Math.min(1.5, powerScale));
      }
    }
    updateFlames(dt, worldWidth) {
      if (this.activeFlames.length === 0) return;
      for (const af of [...this.activeFlames]) {
        if (!af.sprite.active) {
          this.destroyActiveFlame(af);
          continue;
        }
        af.age += dt;
        const dir = af.dir;
        if (af.dissipating) {
          af.dissipateTimer += dt;
          const u = import_phaser3.default.Math.Clamp(af.dissipateTimer / af.dissipateDuration, 0, 1);
          const fade = 1 - u;
          af.vx *= Math.pow(0.05, dt);
          af.sprite.x += af.vx * dt;
          af.sprite.y -= 18 * dt;
          const bodyScale = Math.max(0.02, 1 - u * 0.88);
          af.sprite.setScale(af.baseScaleX * bodyScale, af.baseScaleY * (1 - u * 0.78));
          af.sprite.setAlpha(Math.pow(fade, 1.2));
          const coreFade = Math.max(0, 1 - u * 1.85);
          af.core.setPosition(af.sprite.x + dir * 6 * af.powerScale * fade, af.sprite.y);
          af.core.setScale(0.4 * af.powerScale * coreFade);
          af.core.setAlpha(coreFade * 0.9);
          af.aura.setPosition(af.sprite.x, af.sprite.y);
          af.aura.setScale(0.62 * af.powerScale * (1 - u * 0.55), 0.44 * af.powerScale * (1 - u * 0.55));
          af.aura.setAlpha(0.65 * Math.pow(fade, 1.3));
          for (let i = 0; i < af.trail.length; i++) {
            const node = af.trail[i];
            node.x += af.vx * 0.45 * dt;
            node.y -= (24 + i * 6) * dt;
            node.sprite.setPosition(node.x, node.y);
            const tFade = Math.max(0, fade * (0.68 - i * 0.1));
            node.sprite.setAlpha(tFade);
            node.sprite.setScale(
              (0.45 - i * 0.06) * af.powerScale * (0.4 + fade * 0.6),
              (0.32 - i * 0.04) * af.powerScale * (0.4 + fade * 0.6)
            );
          }
          if (u >= 1) {
            this.destroyActiveFlame(af);
          }
          continue;
        }
        const traveled = Math.abs(af.sprite.x - af.spawnX);
        const rangeRatio = import_phaser3.default.Math.Clamp(traveled / af.maxRange, 0, 1);
        const launchEase = import_phaser3.default.Math.Clamp(af.age / 0.075, 0, 1);
        const spawnGrow = 0.72 + 0.28 * (1 - Math.pow(1 - launchEase, 2));
        const tailTaper = rangeRatio > 0.84 ? 1 - (rangeRatio - 0.84) / 0.16 * 0.2 : 1;
        const wave1 = Math.sin(af.age * 34 + af.seed);
        const wave2 = Math.cos(af.age * 48 + af.seed * 1.7);
        const sx = af.baseScaleX * spawnGrow * tailTaper * (1 + 0.075 * wave1);
        const sy = af.baseScaleY * spawnGrow * tailTaper * (1 + 0.095 * wave2);
        af.sprite.setScale(sx, sy);
        const auraStretch = 0.64 * af.powerScale * spawnGrow * tailTaper * (0.95 + Math.min(0.28, (af.speedFactor - 1) * 0.2));
        af.aura.setPosition(af.sprite.x - dir * 4 * af.powerScale, af.sprite.y);
        af.aura.setScale(
          auraStretch * (1 + 0.08 * wave1),
          0.46 * af.powerScale * spawnGrow * tailTaper * (1 + 0.08 * wave2)
        );
        af.aura.setAlpha((0.68 + 0.14 * wave1) * tailTaper);
        const coreX = af.sprite.x + dir * (13 * af.powerScale * spawnGrow);
        const coreY = af.sprite.y + Math.sin(af.age * 52 + af.seed) * 1.2;
        af.core.setPosition(coreX, coreY);
        af.core.setScale(
          0.46 * af.powerScale * spawnGrow * tailTaper * (0.92 + 0.14 * wave2),
          0.35 * af.powerScale * spawnGrow * tailTaper * (0.92 + 0.14 * wave1)
        );
        af.core.setAlpha((0.88 + 0.12 * wave2) * tailTaper);
        const trailSpacing = (7.5 + Math.min(9, af.speedFactor * 4.2)) * af.powerScale;
        const followRate = Math.min(1, dt * (18 + af.speedFactor * 7));
        for (let i = 0; i < af.trail.length; i++) {
          const node = af.trail[i];
          const targetX = af.sprite.x - dir * (6 + (i + 1) * trailSpacing);
          const flutterY = Math.sin(af.age * 26 - node.phase + af.seed) * (2.6 + i * 1.15) * af.powerScale;
          const targetY = af.sprite.y + flutterY;
          node.x = import_phaser3.default.Math.Linear(node.x, targetX, followRate);
          node.y = import_phaser3.default.Math.Linear(node.y, targetY, followRate);
          node.sprite.setPosition(node.x, node.y);
          const nodePulse = 0.9 + 0.14 * Math.sin(af.age * 38 - i * 1.3 + af.seed);
          node.sprite.setScale(
            (0.5 - i * 0.072) * af.powerScale * spawnGrow * tailTaper * nodePulse,
            (0.35 - i * 0.048) * af.powerScale * spawnGrow * tailTaper * nodePulse
          );
          node.sprite.setAlpha((0.58 - i * 0.09) * tailTaper);
        }
        af.emberTimer -= dt;
        if (af.emberTimer <= 0) {
          af.emberTimer = import_phaser3.default.Math.Clamp(0.042 / Math.sqrt(af.speedFactor), 0.022, 0.05);
          const emitX = af.sprite.x - dir * (10 * af.powerScale);
          const emitY = af.sprite.y + import_phaser3.default.Math.FloatBetween(-6, 6) * af.powerScale;
          this.spawnDirectionalEmbers(emitX, emitY, dir > 0 ? -1 : 1, af.powerScale > 1.2 ? 3 : 2, 0.72 * af.powerScale);
        }
        af.smokeTimer -= dt;
        if (af.smokeTimer <= 0) {
          af.smokeTimer = import_phaser3.default.Math.Clamp(0.085 / Math.sqrt(af.speedFactor), 0.045, 0.1);
          const smokeX = af.sprite.x - dir * (18 * af.powerScale);
          const smokeY = af.sprite.y + import_phaser3.default.Math.FloatBetween(-4, 4);
          this.spawnFlameSmoke(smokeX, smokeY, dir, 1, 0.75 * af.powerScale);
        }
        if (af.sprite.x < -80 || af.sprite.x > worldWidth + 80) {
          this.destroyActiveFlame(af);
        } else if (traveled >= af.maxRange) {
          this.beginFlameDissipation(af);
        }
      }
    }
    handleFlameHitHedgehog(flame, h) {
      if (!flame.active || !h.sprite.active || this.celebrating) return;
      const af = this.findActiveFlame(flame);
      if (af?.dissipating) return;
      const hx = h.sprite.x;
      const hy = h.sprite.y - 18;
      const dmg = af?.damage ?? this.flameStats.damage;
      const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
      const dir = af?.dir ?? this.facingDir;
      if (af) this.destroyActiveFlame(af);
      else flame.destroy();
      h.hp = Math.max(0, h.hp - dmg);
      h.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (h.hp / h.maxHp));
      if (h.hp > 0) {
        h.hitFlashTimer = 0.12;
        h.sprite.setTint(16765056).setTintMode(import_phaser3.default.TintModes.FILL);
        this.audio.playSfx("sfx_boss_hit", 0.52, 1.25);
        this.spawnFlameImpact(hx, hy, powerScale, false, dir);
        this.spawnFloatingPopup(hx, hy - 18, `-${dmg}`, "#ffdf78");
        return;
      }
      h.sprite.destroy();
      h.hpBarBg.destroy();
      h.hpBarFill.destroy();
      this.hedgehogs = this.hedgehogs.filter((item) => item !== h);
      this.enemiesDefeated += 1;
      this.audio.playSfx("sfx_enemy_poof", 0.72);
      this.spawnFlameImpact(hx, hy, powerScale, true, dir);
      this.spawnSparkleBurst(hx, hy, 10, [16769126, 16751164, 16777215]);
      this.maybeSpawnEnemyDrop(hx, hy, HEDGEHOG_COIN_VALUE);
      this.emitHudState();
    }
    handleFlameHitBat(flame, b) {
      if (!flame.active || !b.sprite.active || this.celebrating) return;
      const af = this.findActiveFlame(flame);
      if (af?.dissipating) return;
      const bx = b.sprite.x;
      const by = b.sprite.y;
      const dmg = af?.damage ?? this.flameStats.damage;
      const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
      const dir = af?.dir ?? this.facingDir;
      if (af) this.destroyActiveFlame(af);
      else flame.destroy();
      b.hp = Math.max(0, b.hp - dmg);
      b.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (b.hp / b.maxHp));
      if (b.hp > 0) {
        b.hitFlashTimer = 0.12;
        b.sprite.setTint(16765056).setTintMode(import_phaser3.default.TintModes.FILL);
        this.audio.playSfx("sfx_boss_hit", 0.52, 1.25);
        this.spawnFlameImpact(bx, by, powerScale, false, dir);
        this.spawnFloatingPopup(bx, by - 18, `-${dmg}`, "#ffdf78");
        return;
      }
      b.sprite.destroy();
      b.hpBarBg.destroy();
      b.hpBarFill.destroy();
      this.bats = this.bats.filter((item) => item !== b);
      this.enemiesDefeated += 1;
      this.audio.playSfx("sfx_enemy_poof", 0.72);
      this.spawnFlameImpact(bx, by, powerScale, true, dir);
      this.spawnSparkleBurst(bx, by, 12, [16769126, 16751164, 16777215]);
      this.maybeSpawnEnemyDrop(bx, by, BAT_COIN_VALUE);
      this.emitHudState();
    }
    maybeSpawnEnemyDrop(x, y, coinValue) {
      const roll = Math.random();
      if (roll < HEART_DROP_CHANCE) {
        this.spawnHeartDrop(x, y);
      } else if (roll < HEART_DROP_CHANCE + COIN_DROP_CHANCE) {
        this.spawnCoinDrop(x, y, coinValue);
      }
    }
    spawnHeartDrop(x, y) {
      if (!this.heartDropGroup) return;
      const heart = this.physics.add.image(x, y - 6, "hud_heart").setOrigin(0.5, 0.5).setScale(0.46).setDepth(11);
      this.heartDropGroup.add(heart);
      const body = heart.body;
      body.setAllowGravity(true);
      body.setBounce(0.25, 0.35);
      body.setDragX(160);
      body.setVelocity(import_phaser3.default.Math.Between(-55, 55), -230);
      body.setCollideWorldBounds(false);
      body.setSize(52, 46);
      body.setOffset(6, 5);
      body.updateFromGameObject();
      body.prev.copy(body.position);
      body.prevFrame.copy(body.position);
      this.heartDrops.push({
        sprite: heart,
        age: 0,
        maxAge: DROP_LIFETIME
      });
    }
    spawnCoinDrop(x, y, value) {
      if (!this.coinDropGroup) return;
      const coin = this.physics.add.image(x, y - 6, "hud_coin").setOrigin(0.5, 0.5).setScale(0.46).setDepth(11);
      coin.setData("coinValue", value);
      this.coinDropGroup.add(coin);
      const body = coin.body;
      body.setAllowGravity(true);
      body.setBounce(0.25, 0.35);
      body.setDragX(160);
      body.setVelocity(import_phaser3.default.Math.Between(-55, 55), -230);
      body.setCollideWorldBounds(false);
      body.setSize(52, 52);
      body.setOffset(5, 5);
      body.updateFromGameObject();
      body.prev.copy(body.position);
      body.prevFrame.copy(body.position);
      this.coinDrops.push({
        sprite: coin,
        value,
        age: 0,
        maxAge: DROP_LIFETIME
      });
    }
    updateHeartDrops(dt, worldHeight) {
      for (let i = this.heartDrops.length - 1; i >= 0; i--) {
        const hd = this.heartDrops[i];
        if (!hd.sprite.active) {
          this.heartDrops.splice(i, 1);
          continue;
        }
        hd.age += dt;
        if (hd.sprite.y > worldHeight + 120 || hd.age >= hd.maxAge) {
          hd.sprite.destroy();
          this.heartDrops.splice(i, 1);
          continue;
        }
        if (hd.age >= DROP_BLINK_START) {
          hd.sprite.setAlpha(Math.sin(hd.age * 26) > 0 ? 1 : 0.22);
        } else {
          hd.sprite.setAlpha(1);
        }
      }
    }
    updateCoinDrops(dt, worldHeight) {
      for (let i = this.coinDrops.length - 1; i >= 0; i--) {
        const cd = this.coinDrops[i];
        if (!cd.sprite.active) {
          this.coinDrops.splice(i, 1);
          continue;
        }
        cd.age += dt;
        if (cd.sprite.y > worldHeight + 120 || cd.age >= cd.maxAge) {
          cd.sprite.destroy();
          this.coinDrops.splice(i, 1);
          continue;
        }
        if (cd.age >= DROP_BLINK_START) {
          cd.sprite.setAlpha(Math.sin(cd.age * 26) > 0 ? 1 : 0.22);
        } else {
          cd.sprite.setAlpha(1);
        }
      }
    }
    handleHeartDropPickup(heart) {
      if (!heart.active || this.celebrating || this.respawnTimer > 0) return;
      if (this.lives >= this.maxLives) return;
      const hx = heart.x;
      const hy = heart.y;
      heart.destroy();
      this.heartDrops = this.heartDrops.filter((item) => item.sprite !== heart);
      this.lives = Math.min(this.maxLives, this.lives + 1);
      this.audio.playSfx("sfx_gem", 0.68, 1.15);
      this.spawnSparkleBurst(hx, hy, 14, [16732016, 16765404, 16777215]);
      this.spawnFloatingPopup(hx, hy - 16, "+1 \u2665", "#ff8fa3");
      this.emitHudState();
    }
    handleCoinDropPickup(coin) {
      if (!coin.active || this.celebrating || this.respawnTimer > 0) return;
      const cx = coin.x;
      const cy = coin.y;
      const value = Math.max(1, Number(coin.getData("coinValue")) || 1);
      coin.destroy();
      this.coinDrops = this.coinDrops.filter((item) => item.sprite !== coin);
      const cam = this.cameras.main;
      const { width: vw, height: vh, dpr } = getLogicalSize(this);
      const screenX = import_phaser3.default.Math.Clamp(((cx - cam.worldView.x) * cam.zoom + cam.x) / dpr, 20, vw - 20);
      const screenY = import_phaser3.default.Math.Clamp(((cy - cam.worldView.y) * cam.zoom + cam.y) / dpr, 20, vh - 20);
      this.saveData.coins += value;
      persistSaveData(this.saveData);
      this.audio.playSfx("sfx_gem", 0.68, 1.28);
      this.spawnSparkleBurst(cx, cy, 14, [16769126, 16775388, 16757575]);
      this.spawnFloatingPopup(cx, cy - 16, `+${value}`, "#ffe675");
      gameBus.emit("hud:coin-fly", screenX, screenY, value);
      this.emitHudState();
    }
    spawnFlameBurst(x, y, count) {
      const emitter = this.add.particles(x, y, "ember_px", {
        speed: { min: 35, max: 175 },
        angle: { min: 0, max: 360 },
        gravityY: -60,
        scale: { start: 1.05, end: 0 },
        alpha: { start: 0.95, end: 0 },
        lifespan: { min: 220, max: 440 },
        tint: [16774300, 16749092, 16727327],
        emitting: false
      });
      emitter.setDepth(18);
      emitter.explode(count);
      this.time.delayedCall(500, () => emitter.destroy());
    }
    updateMovingPlatforms(dt) {
      const prevActiveMp = this.activeMovingPlatform;
      const canCollidePlayer = Boolean(
        this.player?.active && this.respawnTimer <= 0 && !this.celebrating
      );
      const pBody = canCollidePlayer ? this.player.body : null;
      for (const mp of this.movingPlatforms) {
        const mpBody = mp.sprite.body;
        const prevMpLeft = mpBody.left;
        const prevMpRight = mpBody.right;
        const prevMpTop = mpBody.top;
        const dx = mp.endX - mp.startX;
        const dy = mp.endY - mp.startY;
        const dist = Math.hypot(dx, dy) || 1;
        mp.prevX = mp.sprite.x;
        mp.prevY = mp.sprite.y;
        mp.progress += mp.dir * mp.speed * dt / dist;
        if (mp.progress >= 1) {
          mp.progress = 1;
          mp.dir = -1;
        } else if (mp.progress <= 0) {
          mp.progress = 0;
          mp.dir = 1;
        }
        const easeT = 0.5 - 0.5 * Math.cos(mp.progress * Math.PI);
        const nx = mp.startX + dx * easeT;
        const ny = mp.startY + dy * easeT;
        mp.sprite.setPosition(nx, ny);
        mpBody.updateFromGameObject();
        mpBody.prev.copy(mpBody.position);
        mpBody.prevFrame.copy(mpBody.position);
        mp.deltaX = nx - mp.prevX;
        mp.deltaY = ny - mp.prevY;
        if (!pBody) continue;
        if (prevActiveMp === mp) {
          const wasOverX = pBody.right > prevMpLeft - 4 && pBody.left < prevMpRight + 4;
          const nearTop = pBody.bottom >= prevMpTop - 8 && pBody.bottom <= Math.max(prevMpTop, mpBody.top) + 18;
          if (pBody.velocity.y >= -5 && wasOverX && nearTop) {
            this.shiftPlayer(mp.deltaX, mpBody.top - pBody.bottom);
            pBody.setVelocityY(0);
            pBody.blocked.down = true;
            pBody.blocked.none = false;
            pBody.touching.down = true;
            pBody.touching.none = false;
            this.activeMovingPlatform = mp;
          } else {
            this.activeMovingPlatform = null;
          }
        } else if (this.activeMovingPlatform === null) {
          const mpVy = dt > 0 ? mp.deltaY / dt : 0;
          const minLandVy = mp.deltaY < 0 ? mpVy - 25 : -10;
          const pVert = pBody.bottom - this.playerPrevBottom;
          const mpVert = mpBody.top - prevMpTop;
          const relVert = pVert - mpVert;
          const movingDownRelative = pBody.velocity.y >= minLandVy && relVert >= -0.5;
          const wasAbove = this.playerPrevBottom <= prevMpTop + 8;
          const nowAtOrBelow = pBody.bottom >= mpBody.top - 1.5;
          if (movingDownRelative && wasAbove && nowAtOrBelow) {
            const t = relVert > 1e-4 ? import_phaser3.default.Math.Clamp((prevMpTop - this.playerPrevBottom) / relVert, 0, 1) : 1;
            const pLeftAtT = import_phaser3.default.Math.Linear(this.playerPrevLeft, pBody.left, t);
            const pRightAtT = import_phaser3.default.Math.Linear(this.playerPrevRight, pBody.right, t);
            const mpLeftAtT = import_phaser3.default.Math.Linear(prevMpLeft, mpBody.left, t);
            const mpRightAtT = import_phaser3.default.Math.Linear(prevMpRight, mpBody.right, t);
            if (pRightAtT > mpLeftAtT - 4 && pLeftAtT < mpRightAtT + 4) {
              const carryDx = (1 - t) * mp.deltaX;
              this.shiftPlayer(carryDx, mpBody.top - pBody.bottom);
              pBody.setVelocityY(0);
              pBody.blocked.down = true;
              pBody.blocked.none = false;
              pBody.touching.down = true;
              pBody.touching.none = false;
              this.activeMovingPlatform = mp;
            }
          }
        }
      }
    }
    updateRockDroppers(dt) {
      const cam = this.cameras.main;
      const viewW = cam.worldView.width > 0 ? cam.worldView.width : cam.width;
      const viewH = cam.worldView.height > 0 ? cam.worldView.height : cam.height;
      for (const rd of this.rockDroppers) {
        const inActiveRange = Math.abs(rd.x - this.player.x) < 900 && Math.abs(rd.warnY - this.player.y) < 750;
        if (!inActiveRange) {
          rd.warningActive = false;
          rd.warnIcon.setAlpha(0);
          rd.warnLine.setAlpha(0);
          rd.timerSec = Math.max(1.15, Math.min(rd.timerSec, 1.45));
          continue;
        }
        rd.timerSec -= dt;
        if (rd.timerSec <= 1.05 && rd.timerSec > 0) {
          if (!rd.warningActive) {
            rd.warningActive = true;
            const nearPlayer = Math.abs(rd.x - this.player.x) < viewW * 0.75 && Math.abs(rd.warnY - this.player.y) < viewH * 0.75;
            if (nearPlayer) {
              this.audio.playSfx("sfx_rock_warn", 0.42);
            }
          }
          const blink = 0.5 + 0.5 * Math.sin(rd.timerSec * 24);
          rd.warnIcon.setAlpha(0.55 + 0.45 * blink);
          rd.warnIcon.setScale((1 + 0.16 * blink) * 0.25);
          rd.warnLine.setAlpha(0.18 + 0.18 * blink);
        } else if (rd.timerSec <= 0) {
          rd.timerSec = rd.intervalSec;
          rd.warningActive = false;
          rd.warnIcon.setAlpha(0);
          rd.warnLine.setAlpha(0);
          this.spawnFallingRock(rd.x, rd.spawnY, rd.fallSpeed);
        } else {
          rd.warnIcon.setAlpha(0);
          rd.warnLine.setAlpha(0);
        }
      }
    }
    spawnFallingRock(x, y, fallSpeed) {
      const rock = this.physics.add.image(x, y, "falling_rock").setScale(0.19).setDepth(11);
      this.rockGroup?.add(rock);
      const body = rock.body;
      body.setAllowGravity(false);
      body.setVelocityY(fallSpeed);
      body.setAngularVelocity(import_phaser3.default.Math.Between(-90, 90));
      body.setCircle(95, 33, 33);
      body.updateFromGameObject();
      body.prev.copy(body.position);
      body.prevFrame.copy(body.position);
    }
    shatterRock(rock) {
      if (!rock.active) return;
      const rx = rock.x;
      const ry = rock.y;
      rock.destroy();
      this.spawnDustBurst(rx, ry, 7);
    }
    handleMushroomBounce(m) {
      if (m.cooldown > 0 || this.celebrating) return;
      const pBody = this.player.body;
      if (pBody.velocity.y < -120) return;
      m.cooldown = 0.22;
      pBody.setVelocityY(m.bounceVy);
      this.coyoteTimer = 0;
      this.jumpHeld = false;
      this.activeMovingPlatform = null;
      this.audio.playSfx("sfx_bounce", 0.72);
      this.spawnSparkleBurst(m.sprite.x, m.sprite.y - 26, 12, [16753585, 16774064, 16777215]);
      this.tweens.add({
        targets: m.sprite,
        scaleX: 0.34,
        scaleY: 0.17,
        duration: 85,
        yoyo: true,
        ease: "Back.easeOut"
      });
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.player.anims.timeScale = 1;
      this.player.play("dragon_boy_jump_rise", true);
      this.applyDragonScale();
      this.syncDragonBody();
    }
    handleStarPickup(star) {
      if (!star.active || this.celebrating) return;
      const sx = star.x;
      const sy = star.y;
      const starIdx = star.getData("starIndex") ?? 0;
      star.destroy();
      const levelNum = this.levelIndex + 1;
      const epProg = this.getEpisodeProgress();
      const prevMask = epProg.levelStarMasks[String(levelNum)] ?? 0;
      const mergedMask = (prevMask | this.runStarMask | 1 << starIdx) & 7;
      this.runStarMask = mergedMask;
      this.starsCollected = countStarMaskBits(mergedMask);
      this.audio.playSfx("sfx_gem", 0.65);
      this.spawnSparkleBurst(sx, sy, 14, [16769126, 16775388, 11071686]);
      this.emitHudState();
    }
    handleKeyPickup() {
      if (this.hasKey || !this.keySprite?.active || this.celebrating) return;
      const kx = this.keySprite.x;
      const ky = this.keySprite.y;
      this.keySprite.destroy();
      this.keySprite = void 0;
      const cam = this.cameras.main;
      const { width: vw, height: vh, dpr } = getLogicalSize(this);
      const screenX = import_phaser3.default.Math.Clamp(((kx - cam.worldView.x) * cam.zoom + cam.x) / dpr, 20, vw - 20);
      const screenY = import_phaser3.default.Math.Clamp(((ky - cam.worldView.y) * cam.zoom + cam.y) / dpr, 20, vh - 20);
      this.hasKey = true;
      this.audio.playSfx("sfx_gem", 0.7);
      this.spawnSparkleBurst(kx, ky, 16, [16766784, 16775388, 16777215]);
      gameBus.emit("hud:toast", this.t.toastKeyFound, "#ffe875");
      gameBus.emit("hud:key-fly", screenX, screenY);
      this.emitHudState();
    }
    handleDoorTouch() {
      if (this.celebrating) return;
      if (!this.hasKey) {
        if (this.doorSprite && !this.doorSprite.getData("lockedHintCooldown")) {
          this.doorSprite.setData("lockedHintCooldown", true);
          const msg = this.boss && this.boss.hp > 0 ? this.t.popupDefeatBoss : this.t.popupNeedKey;
          const toastMsg = this.boss && this.boss.hp > 0 ? this.t.toastDefeatBoss : this.t.toastNeedKey;
          this.spawnFloatingPopup(this.doorSprite.x, this.doorSprite.y - 95, msg, "#ffd1b3");
          gameBus.emit("hud:toast", toastMsg, "#ffd1b3");
          this.time.delayedCall(1400, () => {
            if (this.doorSprite?.active) {
              this.doorSprite.setData("lockedHintCooldown", false);
            }
          });
        }
        return;
      }
      this.celebrating = true;
      this.hasKey = false;
      this.emitHudState();
      const buildId = this.levelBuildId;
      const stillValid = () => this.scene.isActive("GameScene") && this.levelBuildId === buildId;
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const doorX = level.doorPos.x;
      const doorY = level.doorPos.y;
      const lockY = doorY + DOOR_GROUND_SINK - DOOR_LOCK_Y_OFFSET;
      this.invulnTimer = 0;
      this.flameAnimTimer = 0;
      this.pendingFlameShot = false;
      this.landAnimTimer = 0;
      this.runStopping = false;
      const pBody = this.player.body;
      pBody.setVelocity(0, 0);
      pBody.setAllowGravity(false);
      const spawnUnlockRing = (rx, ry, startScale, endScale) => {
        const ring = this.add.image(rx, ry, "unlock_ring_px").setOrigin(0.5, 0.5).setScale(startScale * 0.5).setAlpha(0.95).setDepth(13);
        this.tweens.add({
          targets: ring,
          scale: endScale * 0.5,
          alpha: 0,
          duration: 340,
          ease: "Cubic.easeOut",
          onComplete: () => ring.destroy()
        });
      };
      const setDoorLeafTint = (t) => {
        const r = Math.round(import_phaser3.default.Math.Linear(255, 156, t));
        const g = Math.round(import_phaser3.default.Math.Linear(255, 102, t));
        const b = Math.round(import_phaser3.default.Math.Linear(255, 61, t));
        const col = r << 16 | g << 8 | b;
        this.doorLeafLeft?.setTint(col);
        this.doorLeafRight?.setTint(col);
      };
      const fromRight = this.player.x > doorX + 8;
      const approachDir = fromRight ? -1 : 1;
      const approachX = doorX - approachDir * 30;
      this.facingDir = approachDir;
      this.player.setAlpha(1);
      this.player.clearTint();
      this.player.setFlipX(approachDir > 0);
      this.player.setAngle(0);
      this.player.setDepth(10.9);
      this.player.play("dragon_boy_run_loop", true);
      this.player.anims.timeScale = 0.88;
      this.applyDragonScale();
      this.syncDragonBody();
      this.tweens.add({
        targets: this.player,
        x: approachX,
        y: doorY,
        duration: 240,
        ease: "Sine.easeOut",
        onComplete: () => {
          if (!stillValid()) return;
          this.player.stop();
          this.player.anims.timeScale = 1;
          this.player.setTexture("dragon_boy_idle");
          this.applyDragonScale();
          const keyStartX = approachX + approachDir * 12;
          const keyStartY = doorY - 26;
          this.doorExitHalo?.destroy();
          this.doorExitHalo = this.add.image(keyStartX, keyStartY, "door_threshold_aura").setOrigin(0.5, 0.5).setScale(0.22).setAlpha(0.75).setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(11.8);
          this.doorExitProp?.destroy();
          this.doorExitProp = this.add.image(keyStartX, keyStartY, "hud_key_gold").setOrigin(0.5, 0.5).setScale(0.56).setAngle(approachDir * -32).setDepth(12);
          this.tweens.add({
            targets: this.doorExitHalo,
            x: doorX,
            y: lockY,
            scale: 0.28,
            duration: 210,
            ease: "Quad.easeOut"
          });
          this.tweens.add({
            targets: this.doorExitProp,
            x: doorX,
            y: lockY,
            angle: 0,
            duration: 210,
            ease: "Quad.easeOut",
            onComplete: () => {
              if (!stillValid() || !this.doorExitProp?.active) return;
              this.audio.playSfx("sfx_key", 0.82, 1.15);
              this.tweens.add({
                targets: this.doorExitProp,
                angle: 90,
                duration: 180,
                ease: "Sine.easeInOut",
                onComplete: () => {
                  if (!stillValid()) return;
                  spawnUnlockRing(doorX, lockY, 0.25, 1.35);
                  this.spawnSparkleBurst(doorX, lockY, 26, [16766784, 16775620, 16777215]);
                  if (this.doorLock?.active) {
                    this.tweens.add({
                      targets: this.doorLock,
                      y: lockY - 5,
                      duration: 80,
                      ease: "Quad.easeOut",
                      onComplete: () => {
                        if (!stillValid() || !this.doorLock?.active) return;
                        this.tweens.add({
                          targets: this.doorLock,
                          y: lockY + 12,
                          alpha: 0,
                          duration: 160,
                          ease: "Quad.easeIn",
                          onComplete: () => {
                            this.doorLock?.setVisible(false);
                          }
                        });
                      }
                    });
                  }
                  if (this.doorExitProp?.active) {
                    this.tweens.add({
                      targets: this.doorExitProp,
                      alpha: 0,
                      scale: 0.17,
                      duration: 160,
                      onComplete: () => {
                        this.doorExitProp?.destroy();
                        this.doorExitProp = void 0;
                      }
                    });
                  }
                  if (this.doorExitHalo?.active) {
                    this.tweens.add({
                      targets: this.doorExitHalo,
                      alpha: 0,
                      scale: 0.4,
                      duration: 180,
                      onComplete: () => {
                        this.doorExitHalo?.destroy();
                        this.doorExitHalo = void 0;
                      }
                    });
                  }
                  this.time.delayedCall(130, () => {
                    if (!stillValid()) return;
                    this.audio.playSfx("sfx_door", 0.82);
                    this.player.setTexture("dragon_boy_happy");
                    this.applyDragonScale();
                    if (this.doorGlow?.active) {
                      this.doorGlow.setVisible(true).setAlpha(0);
                      this.tweens.add({
                        targets: this.doorGlow,
                        alpha: 1,
                        duration: 340,
                        ease: "Sine.easeOut"
                      });
                    }
                    if (this.doorAura?.active) {
                      this.doorAura.setVisible(true).setAlpha(0);
                      this.tweens.add({
                        targets: this.doorAura,
                        alpha: 0.85,
                        duration: 380,
                        ease: "Sine.easeOut"
                      });
                    }
                    const beginWalkIn = () => {
                      if (!stillValid()) return;
                      const portalEmitter = this.add.particles(doorX, doorY - 12, "sparkle_px", {
                        x: { min: -16, max: 16 },
                        y: { min: -44, max: 0 },
                        speedY: { min: -48, max: -22 },
                        speedX: { min: -8, max: 8 },
                        scale: { start: 0.38, end: 0.03 },
                        alpha: { start: 0.9, end: 0 },
                        tint: [16775620, 16766784, 16777215],
                        lifespan: 520,
                        emitting: false
                      });
                      portalEmitter.setDepth(9.8);
                      portalEmitter.explode(14);
                      this.time.delayedCall(600, () => portalEmitter.destroy());
                      this.player.setDepth(10.9);
                      this.player.play("dragon_boy_run_loop", true);
                      this.player.anims.timeScale = 0.88;
                      this.applyDragonScale();
                      this.tweens.add({
                        targets: this.player,
                        x: doorX - approachDir * 3,
                        y: doorY,
                        duration: 190,
                        ease: "Sine.easeInOut",
                        onComplete: () => {
                          if (!stillValid()) return;
                          this.player.stop();
                          this.player.anims.timeScale = 1;
                          this.player.setTexture("dragon_boy_happy");
                          this.applyDragonScale();
                          const baseScale = this.player.scaleX;
                          this.doorGlow?.setDepth(5.5);
                          this.doorAura?.setDepth(5.6);
                          this.player.setDepth(9.5);
                          this.doorLeafLeft?.setDepth(10.6);
                          this.doorLeafRight?.setDepth(10.6);
                          this.doorSprite?.setDepth(10.8);
                          const startX = this.player.x;
                          const entryState = { t: 0 };
                          this.tweens.add({
                            targets: entryState,
                            t: 1,
                            duration: 420,
                            ease: "Sine.easeInOut",
                            onUpdate: () => {
                              if (!stillValid() || !this.player?.active) return;
                              const u = entryState.t;
                              const stepArc = Math.sin(u * Math.PI) * 3.5;
                              this.player.x = import_phaser3.default.Math.Linear(startX, doorX, u);
                              this.player.y = import_phaser3.default.Math.Linear(doorY, doorY - 6, u) - stepArc;
                              const propScale = baseScale * import_phaser3.default.Math.Linear(1, 0.72, u);
                              this.player.setScale(propScale, propScale);
                              const alphaU = import_phaser3.default.Math.Clamp((u - 0.18) / 0.82, 0, 1);
                              this.player.setAlpha(1 - alphaU * alphaU);
                              const warmG = Math.round(import_phaser3.default.Math.Linear(255, 240, u));
                              const warmB = Math.round(import_phaser3.default.Math.Linear(255, 168, u));
                              this.player.setTint(255 << 16 | warmG << 8 | warmB);
                            },
                            onComplete: () => {
                              if (!stillValid()) return;
                              this.player.setVisible(false);
                              this.player.clearTint();
                              const finishClosedDoor = () => {
                                if (!stillValid()) return;
                                this.audio.playSfx("sfx_click", 0.55, 0.92);
                                spawnUnlockRing(doorX, doorY - 40, 0.35, 1.55);
                                this.spawnSparkleBurst(doorX, doorY - 40, 26, [16766784, 16775620, 11071686, 16777215]);
                                if (this.doorGlow?.active) {
                                  this.tweens.add({
                                    targets: this.doorGlow,
                                    alpha: 0,
                                    duration: 200,
                                    onComplete: () => this.doorGlow?.setVisible(false)
                                  });
                                }
                                if (this.doorAura?.active) {
                                  this.tweens.add({
                                    targets: this.doorAura,
                                    alpha: 0,
                                    duration: 200,
                                    onComplete: () => this.doorAura?.setVisible(false)
                                  });
                                }
                                this.time.delayedCall(250, () => {
                                  if (!stillValid()) return;
                                  this.completeCurrentLevel();
                                  this.setScreen("level_clear");
                                });
                              };
                              if (this.doorLeafLeft?.active && this.doorLeafRight?.active) {
                                const closeState = { t: 1 };
                                this.tweens.add({
                                  targets: closeState,
                                  t: 0,
                                  duration: 320,
                                  ease: "Cubic.easeOut",
                                  onUpdate: () => {
                                    if (!stillValid()) return;
                                    const s = DOOR_SCALE * import_phaser3.default.Math.Linear(1, 0.13, closeState.t);
                                    this.doorLeafLeft?.setScale(s, DOOR_SCALE);
                                    this.doorLeafRight?.setScale(s, DOOR_SCALE);
                                    setDoorLeafTint(closeState.t);
                                  },
                                  onComplete: () => {
                                    this.doorLeafLeft?.clearTint();
                                    this.doorLeafRight?.clearTint();
                                    finishClosedDoor();
                                  }
                                });
                              } else {
                                finishClosedDoor();
                              }
                            }
                          });
                        }
                      });
                    };
                    if (this.doorLeafLeft?.active && this.doorLeafRight?.active) {
                      const openState = { t: 0 };
                      this.tweens.add({
                        targets: openState,
                        t: 1,
                        duration: 360,
                        ease: "Cubic.easeInOut",
                        onUpdate: () => {
                          if (!stillValid()) return;
                          const s = DOOR_SCALE * import_phaser3.default.Math.Linear(1, 0.13, openState.t);
                          this.doorLeafLeft?.setScale(s, DOOR_SCALE);
                          this.doorLeafRight?.setScale(s, DOOR_SCALE);
                          setDoorLeafTint(openState.t);
                        },
                        onComplete: beginWalkIn
                      });
                    } else {
                      beginWalkIn();
                    }
                  });
                }
              });
            }
          });
        }
      });
    }
    handlePlayerHurt(fellOff = false) {
      if (this.celebrating || this.respawnTimer > 0) return;
      if (!fellOff && this.invulnTimer > 0) return;
      this.lives -= 1;
      this.audio.playSfx("sfx_hurt", 0.72);
      this.cameras.main.shake(160, 8e-3);
      this.player.setTint(16739179).setTintMode(import_phaser3.default.TintModes.FILL);
      this.time.delayedCall(150, () => {
        if (this.player?.active) {
          this.player.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      });
      this.emitHudState();
      if (this.lives <= 0) {
        this.lives = 0;
        this.lastLevelFailPose = drawNextLevelFailPose(this.saveData);
        this.levelFailRunId += 1;
        persistSaveData(this.saveData);
        this.setScreen("gameover");
        return;
      }
      if (fellOff) {
        const level = LEVELS[this.levelIndex] ?? LEVELS[0];
        const target = this.activeCheckpoint ?? level.spawn;
        this.respawnTimer = 0.25;
        this.invulnTimer = 1.6;
        const pBody = this.player.body;
        pBody.reset(target.x, target.y - 4);
        pBody.prevFrame.copy(pBody.position);
        this.activeMovingPlatform = null;
        this.recordPlayerPrevBounds();
        this.spawnSparkleBurst(target.x, target.y - 24, 14, [11071686, 16777215]);
        gameBus.emit(
          "hud:toast",
          this.activeCheckpoint ? this.t.toastRespawnCheckpoint : this.t.toastRespawnStart,
          "#ffb4a2"
        );
      } else {
        this.invulnTimer = 1.6;
        const pBody = this.player.body;
        if (pBody.velocity.y > -180) {
          pBody.setVelocityY(-240);
        }
        this.spawnFloatingPopup(this.player.x, this.player.y - 54, "-1 \u2665", "#ff8080");
      }
    }
    spawnSparkleBurst(x, y, count, tints) {
      const emitter = this.add.particles(x, y, "sparkle_px", {
        speed: { min: 55, max: 210 },
        angle: { min: 0, max: 360 },
        gravityY: 220,
        scale: { start: 0.58, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 450, max: 850 },
        tint: tints,
        emitting: false
      });
      emitter.setDepth(20);
      emitter.explode(count);
      this.time.delayedCall(950, () => emitter.destroy());
    }
    spawnConfettiBurst(x, y, count) {
      const emitter = this.add.particles(x, y, "confetti_px", {
        speed: { min: 65, max: 195 },
        angle: { min: 205, max: 335 },
        gravityY: 260,
        scale: { start: 0.52, end: 0.16 },
        rotate: { min: -260, max: 260 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 650, max: 1150 },
        tint: [16766784, 15686215, 16774084, 9368248, 16754491],
        emitting: false
      });
      emitter.setDepth(21);
      emitter.explode(count);
      this.time.delayedCall(1250, () => emitter.destroy());
    }
    spawnDustBurst(x, y, count) {
      const emitter = this.add.particles(x, y, "dust_px", {
        speed: { min: 25, max: 95 },
        angle: { min: 195, max: 345 },
        gravityY: 90,
        scale: { start: 0.9, end: 0 },
        alpha: { start: 0.75, end: 0 },
        lifespan: 360,
        emitting: false
      });
      emitter.setDepth(15);
      emitter.explode(count);
      this.time.delayedCall(420, () => emitter.destroy());
    }
    spawnFloatingPopup(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "16px",
        color,
        stroke: "#2c1e14",
        strokeThickness: 3,
        padding: { x: 4, y: 4 }
      }).setOrigin(0.5).setDepth(25);
      this.tweens.add({
        targets: label,
        y: y - 34,
        alpha: 0,
        duration: 950,
        ease: "Quad.easeOut",
        onComplete: () => label.destroy()
      });
    }
    updateParallaxScroll() {
      const cam = this.cameras.main;
      if (this.bgImage && this.bgImage.visible) {
        const level = LEVELS[this.levelIndex] ?? LEVELS[0];
        const { width: vw, height: vh } = getLogicalSize(this);
        const zoom = Math.max(0.5, this.baseZoom);
        const visW = vw / zoom;
        const visH = vh / zoom;
        const maxScrollX = Math.max(1, level.worldWidth - visW);
        const maxScrollY = Math.max(1, level.worldHeight - visH);
        const progX = import_phaser3.default.Math.Clamp(cam.worldView.x / maxScrollX, 0, 1);
        const progY = import_phaser3.default.Math.Clamp(cam.worldView.y / maxScrollY, 0, 1);
        const offsetX = import_phaser3.default.Math.Clamp((0.5 - progX) * 2 * this.bgAvailX, -this.bgAvailX, this.bgAvailX);
        const offsetY = import_phaser3.default.Math.Clamp((0.5 - progY) * 2 * this.bgAvailY, -this.bgAvailY, this.bgAvailY);
        this.bgImage.setPosition(cam.width * 0.5 + offsetX, cam.height * 0.5 + offsetY);
      }
      if (this.bgSky && this.bgSky.visible) {
        this.bgSky.tilePositionX = cam.worldView.x * 0.14;
      }
      if (this.bgMid && this.bgMid.visible) {
        this.bgMid.tilePositionX = cam.worldView.x * 0.32;
      }
    }
    emitHudState() {
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const lang = this.saveData.language;
      const epProg = this.getEpisodeProgress();
      const episodeStars = getEpisodeCollectedStars(epProg);
      const episodeStarsTotal = LEVELS.length * 3;
      const episodeChestOpened = Boolean(epProg.chestOpened);
      const shouldPlayChestOpen = this.screen === "selector" && this.pendingChestOpenEpisode === this.episodeIndex && episodeStars >= episodeStarsTotal && !episodeChestOpened;
      const payload = {
        screen: this.screen,
        language: lang,
        coins: this.saveData.coins,
        lives: this.lives,
        maxLives: this.maxLives,
        episodeIndex: this.episodeIndex,
        episodeCount: EPISODE_COUNT,
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        levelName: getLevelName(level.id, lang, this.episodeIndex + 1),
        hasKey: this.hasKey,
        starsCollected: this.starsCollected,
        starsTotal: this.starsTotal,
        totalCollectedStars: this.getTotalCollectedStars(),
        episodeStars,
        episodeStarsTotal,
        episodeChestOpened,
        shouldPlayChestOpen,
        orbsUnlockedCheat: Boolean(this.saveData.orbsUnlockedCheat),
        muted: this.audio?.isMuted() ?? false,
        musicVolume: this.audio?.getMusicVolume() ?? this.saveData.musicVolume ?? 0.15,
        sfxVolume: this.audio?.getSfxVolume() ?? this.saveData.sfxVolume ?? 0.15,
        unlockedLevel: epProg.unlockedLevel,
        completedLevels: [...epProg.completedLevels],
        levelStars: { ...epProg.levelStars },
        levelStarMasks: { ...epProg.levelStarMasks },
        flameCooldown: this.flameCooldown,
        flameCooldownMax: this.flameStats.cooldown,
        bossName: level.boss ? getEpisodeDef(this.episodeIndex).bossName[lang] : void 0,
        bossHp: this.boss ? this.boss.hp : 0,
        bossMaxHp: level.boss?.maxHp ?? 0,
        checkpointsActivated: this.checkpoints.filter((c) => c.activated).length,
        checkpointsTotal: this.checkpoints.length,
        levelClearPrevStars: this.lastLevelClearPrevStars,
        levelClearTotalStars: this.lastLevelClearTotalStars,
        levelClearPose: this.lastLevelClearPose,
        bossDefeatPose: this.lastBossDefeatPose,
        levelClearRunId: this.levelClearRunId,
        levelFailPose: this.lastLevelFailPose,
        levelFailRunId: this.levelFailRunId
      };
      gameBus.emit("hud:update", payload);
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          const body = scene.player?.body;
          const bossRemaining = scene.boss && scene.boss.hp > 0 ? 1 : 0;
          const epProg = scene.getEpisodeProgress();
          return {
            screen: scene.screen === "level_clear" ? "playing" : scene.screen,
            rawScreen: scene.screen,
            language: scene.saveData.language,
            coins: scene.saveData.coins,
            lives: scene.lives,
            maxLives: scene.maxLives,
            episode: scene.episodeIndex + 1,
            episodeCount: EPISODE_COUNT,
            level: scene.levelIndex + 1,
            unlockedLevel: epProg.unlockedLevel,
            hasKey: scene.hasKey,
            starsCollected: scene.starsCollected,
            starsTotal: scene.starsTotal,
            totalCollectedStars: scene.getTotalCollectedStars(),
            episodeStars: getEpisodeCollectedStars(epProg),
            episodeStarsTotal: LEVELS.length * 3,
            episodeChestOpened: Boolean(epProg.chestOpened),
            orbsUnlockedCheat: Boolean(scene.saveData.orbsUnlockedCheat),
            musicVolume: scene.audio?.getMusicVolume() ?? scene.saveData.musicVolume ?? 0.15,
            sfxVolume: scene.audio?.getSfxVolume() ?? scene.saveData.sfxVolume ?? 0.15,
            levelStars: { ...epProg.levelStars },
            levelStarMasks: { ...epProg.levelStarMasks },
            levelClearPose: scene.lastLevelClearPose,
            levelCompletePoseBag: [...scene.saveData.levelCompletePoseBag ?? []],
            bossDefeatPose: scene.lastBossDefeatPose,
            bossDefeatPoseBag: [...scene.saveData.bossDefeatPoseBag ?? []],
            levelClearPrevStars: scene.lastLevelClearPrevStars,
            levelClearTotalStars: scene.lastLevelClearTotalStars,
            levelFailPose: scene.lastLevelFailPose,
            levelFailPoseBag: [...scene.saveData.levelFailPoseBag ?? []],
            flameStats: { ...scene.flameStats },
            flameCooldown: Number(scene.flameCooldown.toFixed(2)),
            activeFlamesCount: scene.activeFlames.length,
            heartDropsActive: scene.heartDrops.filter((h) => h.sprite.active).length,
            coinDropsActive: scene.coinDrops.filter((c) => c.sprite.active).length,
            enemiesDefeated: scene.enemiesDefeated,
            enemiesRemaining: scene.hedgehogs.filter((h) => h.sprite.active).length + scene.bats.filter((b) => b.sprite.active).length + bossRemaining,
            bossHp: scene.boss?.hp ?? 0,
            bossMaxHp: LEVELS[scene.levelIndex]?.boss?.maxHp ?? 0,
            bossEngaged: Boolean(scene.boss?.engaged),
            startPlatformDisappeared: scene.startPlatformDisappeared,
            bossState: scene.boss?.state ?? null,
            bossX: scene.boss ? Math.round(scene.boss.sprite.x) : null,
            bossY: scene.boss ? Math.round(scene.boss.sprite.y) : null,
            bgmTrack: scene.audio?.getCurrentBgmKey() ?? null,
            keyX: scene.keySprite?.active ? Math.round(scene.keySprite.x) : null,
            keyY: scene.keySprite?.active ? Math.round(scene.keySprite.y) : null,
            ridingMovingPlatform: Boolean(scene.activeMovingPlatform),
            renderDpr: getRenderDpr(),
            cameraZoom: Number((scene.cameras.main.zoom / getRenderDpr()).toFixed(3)),
            playerSamePlatformTimer: Number(scene.playerSamePlatformTimer.toFixed(2)),
            checkpointsActivated: scene.checkpoints.filter((c) => c.activated).length,
            player: {
              x: Math.round(scene.player?.x ?? 0),
              y: Math.round(scene.player?.y ?? 0),
              vx: Math.round(body?.velocity.x ?? 0),
              vy: Math.round(body?.velocity.y ?? 0),
              onGround: Boolean(body?.blocked.down || body?.touching.down || scene.activeMovingPlatform),
              facingRight: scene.facingDir > 0,
              anim: scene.player?.anims.isPlaying ? scene.player.anims.currentAnim?.key ?? null : null,
              texture: scene.player?.texture?.key ?? null
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = 1 / 60;
          for (let i = 0; i < steps; i++) {
            if (scene.screen === "playing") {
              scene.physics.world.bodies.forEach((b) => {
                if (b.enable) {
                  b.resetFlags();
                  if (b.gameObject) b.updateFromGameObject();
                  if (b.moves) {
                    b.prev.copy(b.position);
                    b.prevFrame.copy(b.position);
                  }
                }
              });
              scene.physics.world.step(dt);
              scene.stepSimulation(dt);
              scene.physics.world.postUpdate();
            }
          }
        },
        pause() {
          if (scene.screen === "playing") scene.setScreen("paused");
        },
        resume() {
          if (scene.screen === "paused" || scene.screen === "level_settings") scene.setScreen("playing");
        },
        restart() {
          scene.startNewRun();
        },
        loadLevel(idx) {
          const clamped = import_phaser3.default.Math.Clamp(idx, 0, LEVELS.length - 1);
          scene.levelIndex = clamped;
          scene.lives = scene.maxLives;
          scene.buildLevel(clamped);
          scene.setScreen("playing");
          gameBus.emit("hud:level-intro", LEVELS[scene.levelIndex].id, scene.episodeIndex + 1);
        },
        selectEpisode(epIdx) {
          const next = import_phaser3.default.Math.Clamp(Math.floor(epIdx), 0, EPISODE_COUNT - 1);
          scene.episodeIndex = next;
          scene.saveData.currentEpisode = next;
          persistSaveData(scene.saveData);
          scene.emitHudState();
        },
        openSelector() {
          scene.openSelector();
        },
        openSettings() {
          scene.openSettings();
        },
        openLevelSettings() {
          if (scene.screen === "playing" || scene.screen === "paused") {
            scene.setScreen("level_settings");
          }
        },
        openStories() {
          scene.openStories();
        },
        openCharacter() {
          scene.openCharacter();
        },
        unlockAllOrbs() {
          scene.unlockAllOrbs();
        },
        setFlameStats(partial) {
          if (typeof partial.speed === "number" && Number.isFinite(partial.speed)) {
            scene.flameStats.speed = Math.max(40, partial.speed);
          }
          if (typeof partial.range === "number" && Number.isFinite(partial.range)) {
            scene.flameStats.range = Math.max(36, partial.range);
          }
          if (typeof partial.cooldown === "number" && Number.isFinite(partial.cooldown)) {
            scene.flameStats.cooldown = Math.max(0.12, partial.cooldown);
          }
          if (typeof partial.damage === "number" && Number.isFinite(partial.damage)) {
            scene.flameStats.damage = Math.max(1, partial.damage);
          }
          scene.emitHudState();
          return { ...scene.flameStats };
        },
        triggerLevelComplete(prevStars, totalStars) {
          if (typeof prevStars === "number") {
            const p = import_phaser3.default.Math.Clamp(Math.floor(prevStars), 0, 3);
            scene.levelStartStarMask = (1 << p) - 1;
          }
          if (typeof totalStars === "number") {
            const t = import_phaser3.default.Math.Clamp(Math.floor(totalStars), 0, 3);
            scene.runStarMask = (1 << t) - 1;
            scene.starsCollected = t;
          }
          scene.completeCurrentLevel();
          scene.setScreen("level_clear");
        },
        triggerLevelFail() {
          scene.lives = 0;
          scene.lastLevelFailPose = drawNextLevelFailPose(scene.saveData);
          scene.levelFailRunId += 1;
          persistSaveData(scene.saveData);
          scene.setScreen("gameover");
        }
      };
    }
  };

  // src/scenes/HudScene.ts
  var import_phaser5 = __toESM(require_phaser_global());

  // src/scenes/StoriesController.ts
  var import_phaser4 = __toESM(require_phaser_global());
  var STORY_ORB_THRESHOLDS = [10, 25, 50, 75, 100];
  var StoriesController = class {
    constructor(scene, parent, callbacks) {
      this.orbs = [];
      this.candleGlows = [];
      this.vw = 1280;
      this.vh = 720;
      this.animElapsed = 0;
      this.phase = "idle";
      this.phaseElapsed = 0;
      this.activeOrbIndex = -1;
      this.activeOrbX = 640;
      this.activeOrbY = 360;
      this.cutsceneElapsed = 0;
      this.cutsceneDuration = 10;
      this.currentLanguage = "en";
      this.scene = scene;
      this.parent = parent;
      this.callbacks = callbacks;
    }
    isPlayingCutscene() {
      return this.phase !== "idle";
    }
    getPhase() {
      return this.phase;
    }
    getCutsceneElapsed() {
      return Number(this.cutsceneElapsed.toFixed(2));
    }
    destroy() {
      if (this.escKeyHandler && this.scene.input.keyboard) {
        this.scene.input.keyboard.off("keydown-ESC", this.escKeyHandler);
        this.escKeyHandler = void 0;
      }
      this.orbs = [];
      this.candleGlows = [];
      this.cutsceneRefs = void 0;
      this.storiesWorld = void 0;
      this.backBtn = void 0;
      this.fadeCurtain = void 0;
      if (this.root?.active) {
        this.root.destroy(true);
      }
      this.root = void 0;
      this.phase = "idle";
      this.phaseElapsed = 0;
      this.cutsceneElapsed = 0;
      this.activeOrbIndex = -1;
    }
    render(hudState, vw, vh) {
      const prevPhase = this.phase;
      const prevCutsceneElapsed = this.cutsceneElapsed;
      const prevOrbIdx = this.activeOrbIndex;
      this.destroy();
      this.vw = vw;
      this.vh = vh;
      this.animElapsed = 0;
      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const compact = vw < 640 || vh < 480;
      const portrait = vw < vh * 0.92;
      const t = getTranslations(hudState.language);
      const totalStars = hudState.totalCollectedStars ?? 0;
      const allUnlockedCheat = Boolean(hudState.orbsUnlockedCheat);
      this.root = this.scene.add.container(0, 0);
      this.parent.add(this.root);
      const baseBackdrop = this.scene.add.rectangle(cx, cy, vw, vh, 722962, 1);
      this.root.add(baseBackdrop);
      const world = this.scene.add.container(0, 0);
      this.storiesWorld = world;
      this.root.add(world);
      if (this.scene.textures.exists("stories_bg")) {
        const bgImg = this.scene.add.image(cx, cy * 0.9, "stories_bg");
        const imgW = bgImg.width || 1024;
        const imgH = bgImg.height || 1024;
        const bgScale = Math.max(vw / imgW, vh / imgH) * 1.04;
        bgImg.setScale(bgScale);
        world.add(bgImg);
        if (this.scene.textures.exists("checkpoint_glow")) {
          const dispW = imgW * bgScale;
          const dispH = imgH * bgScale;
          const bgCenterY = cy * 0.9;
          const candleSpots = [
            { nx: 0.22, ny: 0.26, r: 95, alpha: 0.42 },
            { nx: 0.48, ny: 0.44, r: 85, alpha: 0.36 },
            { nx: 0.77, ny: 0.21, r: 78, alpha: 0.38 },
            { nx: 0.73, ny: 0.38, r: 92, alpha: 0.42 }
          ];
          candleSpots.forEach((spot, i) => {
            const gx = cx + (spot.nx - 0.5) * dispW;
            const gy = bgCenterY + (spot.ny - 0.5) * dispH;
            const baseScale = spot.r * bgScale / 140;
            const glow = this.scene.add.image(gx, gy, "checkpoint_glow").setTint(16764782).setAlpha(spot.alpha).setScale(baseScale).setBlendMode(import_phaser4.default.BlendModes.ADD);
            world.add(glow);
            this.candleGlows.push({
              img: glow,
              baseAlpha: spot.alpha,
              baseScale,
              phase: i * 1.6,
              speed: 2.8 + i * 0.55
            });
          });
        }
      }
      if (this.scene.textures.exists("stories_table")) {
        const tableImg = this.scene.add.image(cx, vh + Math.round(vh * 0.04), "stories_table").setOrigin(0.5, 1);
        const tW = tableImg.width || 2048;
        const tH = tableImg.height || 1024;
        const targetTableH = portrait ? vh * 0.62 : vh * 0.56;
        const scaleW = vw * 1.08 / tW;
        const scaleH = targetTableH / tH;
        const tableScale = Math.max(scaleW, scaleH);
        tableImg.setScale(tableScale);
        world.add(tableImg);
      } else {
        const fallbackTable = this.scene.add.graphics();
        fallbackTable.fillStyle(6043166, 1);
        fallbackTable.fillRect(0, vh * 0.54, vw, vh * 0.46);
        world.add(fallbackTable);
      }
      const bannerY = compact ? 38 : Math.max(46, Math.round(vh * 0.082));
      const bannerW = compact ? Math.min(vw - 130, 220) : Math.min(320, Math.round(vw * 0.28));
      const bannerH = compact ? 42 : 54;
      const bannerContainer = this.buildTitleBanner(cx, bannerY, bannerW, bannerH, t.storiesTitle);
      world.add(bannerContainer);
      const starRowY = bannerY + bannerH * 0.5 + (compact ? 22 : 28);
      const starCounter = this.buildTotalStarCounter(cx, starRowY, totalStars, compact);
      world.add(starCounter);
      const orbSpecs = portrait ? [
        { nx: 0.2, ny: 0.47, depthScale: 0.92 },
        { nx: 0.5, ny: 0.45, depthScale: 0.9 },
        { nx: 0.8, ny: 0.47, depthScale: 0.92 },
        { nx: 0.33, ny: 0.72, depthScale: 1.02 },
        { nx: 0.67, ny: 0.72, depthScale: 1.02 }
      ] : [
        { nx: 0.145, ny: 0.47, depthScale: 1 },
        { nx: 0.325, ny: 0.54, depthScale: 1.06 },
        { nx: 0.505, ny: 0.43, depthScale: 0.92 },
        { nx: 0.685, ny: 0.52, depthScale: 1 },
        { nx: 0.855, ny: 0.44, depthScale: 0.93 }
      ];
      const baseOrbH = portrait ? Math.min(vh * 0.21, vw * 0.32, 168) : Math.min(vh * 0.33, vw * 0.165, 224);
      const indexedSpecs = orbSpecs.map((spec, idx) => ({ spec, idx }));
      indexedSpecs.sort((a, b) => a.spec.ny - b.spec.ny);
      for (const { spec, idx } of indexedSpecs) {
        const threshold = STORY_ORB_THRESHOLDS[idx];
        const unlocked = allUnlockedCheat || totalStars >= threshold;
        const orbX = Math.round(vw * spec.nx);
        const orbY = Math.round(vh * spec.ny);
        const orbH = Math.round(baseOrbH * spec.depthScale);
        const node = this.createOrbNode(
          idx,
          threshold,
          unlocked,
          totalStars,
          allUnlockedCheat,
          orbX,
          orbY,
          orbH,
          compact
        );
        world.add(node.container);
        this.orbs.push(node);
      }
      this.backBtn = this.callbacks.makeBackButton(vw, vh, compact, () => {
        if (this.phase !== "idle") return;
        this.callbacks.onBackToTitle();
      });
      this.root.add(this.backBtn);
      const cutsceneRoot = this.scene.add.container(0, 0).setVisible(false);
      this.root.add(cutsceneRoot);
      this.cutsceneRefs = this.buildCutsceneStage(cutsceneRoot, vw, vh);
      this.fadeCurtain = this.scene.add.rectangle(cx, cy, vw + 4, vh + 4, 0, 0).setOrigin(0.5);
      this.root.add(this.fadeCurtain);
      if (this.scene.input.keyboard) {
        this.escKeyHandler = () => {
          if (this.phase === "cutscene") {
            this.phase = "cutscene_fade_out";
            this.phaseElapsed = 0;
          }
        };
        this.scene.input.keyboard.on("keydown-ESC", this.escKeyHandler);
      }
      if (prevPhase !== "idle") {
        this.phase = prevPhase;
        this.cutsceneElapsed = prevCutsceneElapsed;
        this.activeOrbIndex = prevOrbIdx;
        const matched = this.orbs.find((o) => o.index === prevOrbIdx);
        if (matched) {
          this.activeOrbX = matched.x;
          this.activeOrbY = matched.glassCenterY;
        }
        if (this.backBtn) this.backBtn.setVisible(false);
        if (prevPhase === "cutscene" || prevPhase === "cutscene_fade_in" || prevPhase === "cutscene_fade_out") {
          this.cutsceneRefs.root.setVisible(true);
          this.applyCutsceneFrame(this.cutsceneElapsed);
        }
      }
    }
    buildTitleBanner(cx, cy, w, h, title) {
      const c = this.scene.add.container(cx, cy);
      const gfx = this.scene.add.graphics();
      const halfW = w * 0.5;
      const halfH = h * 0.5;
      const tailW = Math.round(h * 0.62);
      gfx.fillStyle(1313285, 0.45);
      gfx.fillRoundedRect(-halfW - 4, -halfH + 5, w + 8, h, 14);
      const leftTail = [
        new import_phaser4.default.Math.Vector2(-halfW + 6, -halfH + 6),
        new import_phaser4.default.Math.Vector2(-halfW - tailW, -halfH + 2),
        new import_phaser4.default.Math.Vector2(-halfW - tailW * 0.62, 2),
        new import_phaser4.default.Math.Vector2(-halfW - tailW, halfH + 8),
        new import_phaser4.default.Math.Vector2(-halfW + 6, halfH + 4)
      ];
      gfx.fillStyle(9324304, 1);
      gfx.fillPoints(leftTail, true);
      gfx.lineStyle(2.5, 4923654, 1);
      gfx.strokePoints(leftTail, true);
      const rightTail = [
        new import_phaser4.default.Math.Vector2(halfW - 6, -halfH + 6),
        new import_phaser4.default.Math.Vector2(halfW + tailW, -halfH + 2),
        new import_phaser4.default.Math.Vector2(halfW + tailW * 0.62, 2),
        new import_phaser4.default.Math.Vector2(halfW + tailW, halfH + 8),
        new import_phaser4.default.Math.Vector2(halfW - 6, halfH + 4)
      ];
      gfx.fillStyle(9324304, 1);
      gfx.fillPoints(rightTail, true);
      gfx.lineStyle(2.5, 4923654, 1);
      gfx.strokePoints(rightTail, true);
      gfx.fillStyle(13200916, 1);
      gfx.fillRoundedRect(-halfW, -halfH, w, h, 14);
      gfx.fillStyle(15573035, 1);
      gfx.fillRoundedRect(-halfW + 4, -halfH + 4, w - 8, h * 0.56, 10);
      gfx.fillStyle(16765545, 0.55);
      gfx.fillRoundedRect(-halfW + 10, -halfH + 6, w - 20, h * 0.24, 6);
      gfx.lineStyle(3, 6039815, 1);
      gfx.strokeRoundedRect(-halfW, -halfH, w, h, 14);
      gfx.lineStyle(1.5, 16770206, 0.72);
      gfx.strokeRoundedRect(-halfW + 3, -halfH + 3, w - 6, h - 6, 11);
      const fontPx = Math.max(20, Math.round(h * 0.58));
      const txt = this.scene.add.text(0, -1, title, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: `${fontPx}px`,
        color: "#fff9e6",
        stroke: "#592908",
        strokeThickness: 6,
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5);
      const maxTxtW = w - 28;
      if (txt.width > maxTxtW && txt.width > 0) {
        txt.setScale(maxTxtW / txt.width);
      }
      c.add([gfx, txt]);
      return c;
    }
    buildTotalStarCounter(cx, cy, totalStars, compact) {
      const c = this.scene.add.container(cx, cy);
      const starSize = compact ? 28 : 36;
      const fontPx = compact ? 22 : 28;
      const numTxt = this.scene.add.text(0, 0, `${totalStars}`, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: `${fontPx}px`,
        color: "#fff4c7",
        stroke: "#4a2408",
        strokeThickness: 5,
        padding: { x: 4, y: 2 }
      }).setOrigin(0, 0.5);
      const gap = compact ? 6 : 8;
      const totalW = starSize + gap + numTxt.width;
      const pillPadX = compact ? 14 : 18;
      const pillH = compact ? 34 : 42;
      const pillW = Math.max(compact ? 84 : 104, totalW + pillPadX * 2);
      const pill = this.scene.add.graphics();
      pill.fillStyle(2167821, 0.72);
      pill.fillRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);
      pill.lineStyle(2, 15251796, 0.85);
      pill.strokeRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);
      const startX = -totalW * 0.5;
      let starObj;
      if (this.scene.textures.exists("hud_star")) {
        starObj = this.scene.add.image(startX + starSize * 0.5, 0, "hud_star").setDisplaySize(starSize, starSize);
      } else {
        starObj = this.scene.add.text(startX + starSize * 0.5, 0, "\u2605", {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${fontPx}px`,
          color: "#ffd95e"
        }).setOrigin(0.5);
      }
      numTxt.setPosition(startX + starSize + gap, 1);
      c.add([pill, starObj, numTxt]);
      return c;
    }
    createOrbNode(index, threshold, unlocked, totalStars, allUnlockedCheat, x, y, orbVisualH, compact) {
      const c = this.scene.add.container(x, y);
      const bodyRatio = 340 / 512;
      const texScale = orbVisualH / (512 * bodyRatio);
      const orbW = 248 * texScale;
      const pedestalBottomY = orbVisualH * 0.5;
      const glassOffsetY = pedestalBottomY - 226 * texScale;
      const glassRadius = 104 * texScale;
      const shadow = this.scene.add.graphics();
      shadow.fillStyle(1181957, 0.42);
      shadow.fillEllipse(0, pedestalBottomY - 2, orbW * 0.96, Math.max(14, orbVisualH * 0.13));
      shadow.fillStyle(722179, 0.56);
      shadow.fillEllipse(0, pedestalBottomY - 2, orbW * 0.68, Math.max(9, orbVisualH * 0.085));
      c.add(shadow);
      let aura;
      if (unlocked && this.scene.textures.exists("checkpoint_glow")) {
        aura = this.scene.add.image(0, glassOffsetY, "checkpoint_glow").setDisplaySize(glassRadius * 3.1, glassRadius * 3.1).setTint(16766566).setAlpha(0.55).setBlendMode(import_phaser4.default.BlendModes.ADD);
        c.add(aura);
      }
      const texKey = unlocked ? "story_orb_unlocked" : "story_orb_locked";
      if (this.scene.textures.exists(texKey)) {
        const orbImg = this.scene.add.image(0, pedestalBottomY, texKey).setOrigin(0.5, 0.992).setScale(texScale);
        c.add(orbImg);
      }
      let playBtn;
      const sparkles = [];
      if (unlocked) {
        playBtn = this.scene.add.graphics();
        playBtn.setPosition(0, glassOffsetY);
        this.drawGreenPlayTriangle(playBtn, glassRadius * 0.56, false);
        c.add(playBtn);
        const checkGfx = this.scene.add.graphics();
        const checkY = pedestalBottomY - 28 * texScale;
        const checkS = Math.max(11, Math.round(glassRadius * 0.3));
        checkGfx.lineStyle(Math.max(5, checkS * 0.44), 1460767, 1);
        checkGfx.beginPath();
        checkGfx.moveTo(-checkS * 0.72, checkY - checkS * 0.08);
        checkGfx.lineTo(-checkS * 0.12, checkY + checkS * 0.55);
        checkGfx.lineTo(checkS * 0.88, checkY - checkS * 0.65);
        checkGfx.strokePath();
        checkGfx.lineStyle(Math.max(3, checkS * 0.26), 6485334, 1);
        checkGfx.beginPath();
        checkGfx.moveTo(-checkS * 0.72, checkY - checkS * 0.08);
        checkGfx.lineTo(-checkS * 0.12, checkY + checkS * 0.55);
        checkGfx.lineTo(checkS * 0.88, checkY - checkS * 0.65);
        checkGfx.strokePath();
        c.add(checkGfx);
        if (this.scene.textures.exists("sparkle_px")) {
          for (let s = 0; s < 4; s++) {
            const spScale = (compact ? 0.45 : 0.62) + s % 2 * 0.18;
            const sp = this.scene.add.image(0, glassOffsetY, "sparkle_px").setTint(s % 2 === 0 ? 16774835 : 16765517).setScale(spScale).setAlpha(0.75).setBlendMode(import_phaser4.default.BlendModes.ADD);
            c.add(sp);
            sparkles.push({
              img: sp,
              angle: s / 4 * Math.PI * 2 + index * 0.7,
              radius: glassRadius * (0.95 + s % 2 * 0.22),
              speed: 0.75 + s % 3 * 0.25,
              phase: s * 1.4 + index,
              baseScale: spScale
            });
          }
        }
      } else {
        const lockGfx = this.scene.add.graphics();
        lockGfx.setPosition(0, glassOffsetY);
        this.drawPadlockIcon(lockGfx, glassRadius * 0.48);
        c.add(lockGfx);
      }
      const badgeY = pedestalBottomY + (compact ? 18 : 22);
      const shownStars = unlocked ? allUnlockedCheat ? Math.max(totalStars, threshold) : threshold : totalStars;
      const badgeTextStr = `${Math.min(shownStars, threshold)}/${threshold}`;
      const badge = this.buildOrbStarBadge(0, badgeY, badgeTextStr, unlocked, compact);
      c.add(badge);
      const hitW = Math.max(orbW * 1.05, 84);
      const hitH = Math.max(orbVisualH * 1.15, 110);
      const hitZone = this.scene.add.rectangle(0, 6, hitW, hitH, 0, 0);
      c.add(hitZone);
      c.setSize(hitW, hitH);
      c.setInteractive({ useHandCursor: true });
      const node = {
        index,
        threshold,
        unlocked,
        x,
        y,
        glassCenterY: y + glassOffsetY,
        baseScale: 1,
        container: c,
        aura,
        playBtn,
        sparkles
      };
      c.on("pointerover", () => {
        if (this.phase !== "idle") return;
        if (unlocked) {
          this.scene.tweens.killTweensOf(c);
          this.scene.tweens.add({ targets: c, scaleX: 1.06, scaleY: 1.06, duration: 110, ease: "Quad.easeOut" });
          if (playBtn) {
            playBtn.clear();
            this.drawGreenPlayTriangle(playBtn, glassRadius * 0.62, true);
          }
        }
      });
      c.on("pointerout", () => {
        if (this.phase !== "idle") return;
        this.scene.tweens.killTweensOf(c);
        this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 120, ease: "Quad.easeOut" });
        if (unlocked && playBtn) {
          playBtn.clear();
          this.drawGreenPlayTriangle(playBtn, glassRadius * 0.56, false);
        }
      });
      c.on("pointerdown", () => {
        if (this.phase !== "idle") return;
        if (unlocked) {
          this.startOrbCutscene(node);
        } else {
          this.triggerLockedShake(node);
        }
      });
      return node;
    }
    drawGreenPlayTriangle(gfx, r, hovered) {
      const pts = [
        new import_phaser4.default.Math.Vector2(-r * 0.56, -r * 0.78),
        new import_phaser4.default.Math.Vector2(r * 0.88, 0),
        new import_phaser4.default.Math.Vector2(-r * 0.56, r * 0.78)
      ];
      gfx.fillStyle(hovered ? 10223526 : 5436008, hovered ? 0.45 : 0.28);
      gfx.fillTriangle(
        pts[0].x - 5,
        pts[0].y - 5,
        pts[1].x + 7,
        pts[1].y,
        pts[2].x - 5,
        pts[2].y + 5
      );
      gfx.fillStyle(hovered ? 7208830 : 4581474, 0.94);
      gfx.fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y);
      gfx.fillStyle(13303756, 0.55);
      gfx.fillTriangle(
        pts[0].x + r * 0.14,
        pts[0].y + r * 0.22,
        pts[1].x - r * 0.22,
        -r * 0.05,
        pts[0].x + r * 0.14,
        r * 0.08
      );
      gfx.lineStyle(Math.max(2.5, r * 0.09), 15138792, 0.95);
      gfx.strokePoints(pts, true);
    }
    drawPadlockIcon(gfx, r) {
      const bodyW = r * 1.18;
      const bodyH = r * 0.96;
      const bodyY = r * 0.06;
      const shackleR = bodyW * 0.31;
      gfx.lineStyle(Math.max(5, r * 0.26), 2239288, 0.92);
      gfx.beginPath();
      gfx.arc(0, bodyY - 2, shackleR, Math.PI, 0, false);
      gfx.strokePath();
      gfx.lineStyle(Math.max(3, r * 0.15), 14477042, 0.96);
      gfx.beginPath();
      gfx.arc(0, bodyY - 2, shackleR, Math.PI, 0, false);
      gfx.strokePath();
      gfx.fillStyle(2239288, 0.92);
      gfx.fillRoundedRect(-bodyW * 0.5 - 2, bodyY - 2, bodyW + 4, bodyH + 4, r * 0.22);
      gfx.fillStyle(13227749, 0.96);
      gfx.fillRoundedRect(-bodyW * 0.5, bodyY, bodyW, bodyH, r * 0.18);
      gfx.fillStyle(15923196, 0.72);
      gfx.fillRoundedRect(-bodyW * 0.44, bodyY + 3, bodyW * 0.88, bodyH * 0.34, r * 0.12);
      const khY = bodyY + bodyH * 0.44;
      gfx.fillStyle(2897477, 0.95);
      gfx.fillCircle(0, khY, Math.max(3, r * 0.13));
      gfx.fillTriangle(
        -r * 0.08,
        khY + r * 0.06,
        r * 0.08,
        khY + r * 0.06,
        0,
        khY + r * 0.34
      );
    }
    buildOrbStarBadge(x, y, label, unlocked, compact) {
      const c = this.scene.add.container(x, y);
      const fontPx = compact ? 14 : 17;
      const starSize = compact ? 16 : 20;
      const txt = this.scene.add.text(0, 0, label, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: `${fontPx}px`,
        color: unlocked ? "#fff7d6" : "#e0d6c8",
        stroke: "#2c1808",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      const gap = 5;
      const contentW = starSize + gap + txt.width;
      const badgeW = Math.max(compact ? 74 : 92, contentW + (compact ? 18 : 24));
      const badgeH = compact ? 24 : 28;
      const bg = this.scene.add.graphics();
      bg.fillStyle(1313542, 0.55);
      bg.fillRoundedRect(-badgeW * 0.5, -badgeH * 0.5 + 2, badgeW, badgeH, 8);
      bg.fillStyle(unlocked ? 9393692 : 3877926, 0.94);
      bg.fillRoundedRect(-badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, 8);
      bg.lineStyle(2, unlocked ? 16108391 : 8021336, 0.95);
      bg.strokeRoundedRect(-badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, 8);
      const startX = -contentW * 0.5;
      let starObj;
      if (this.scene.textures.exists("hud_star")) {
        starObj = this.scene.add.image(startX + starSize * 0.5, 0, "hud_star").setDisplaySize(starSize, starSize);
      } else {
        starObj = this.scene.add.text(startX + starSize * 0.5, 0, "\u2605", {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${fontPx}px`,
          color: "#ffd95e"
        }).setOrigin(0.5);
      }
      txt.setPosition(startX + starSize + gap, 0);
      c.add([bg, starObj, txt]);
      return c;
    }
    triggerLockedShake(node) {
      this.callbacks.playSfx("sfx_click", 0.45);
      const c = node.container;
      this.scene.tweens.killTweensOf(c);
      c.x = node.x;
      this.scene.tweens.add({
        targets: c,
        x: node.x + 8,
        duration: 48,
        yoyo: true,
        repeat: 3,
        ease: "Sine.easeInOut",
        onComplete: () => {
          c.x = node.x;
        }
      });
      const lang = this.scene.registry.get("lang") ?? "en";
      void lang;
      this.callbacks.showToast(
        getTranslations(this.currentLanguage).storiesLockedToast(node.threshold),
        "#ffd4a3"
      );
    }
    setLanguage(lang) {
      this.currentLanguage = lang;
    }
    playOrbByIndex(index) {
      const node = this.orbs.find((o) => o.index === index);
      if (!node || !node.unlocked || this.phase !== "idle") return false;
      this.startOrbCutscene(node);
      return true;
    }
    startOrbCutscene(node) {
      this.callbacks.playSfx("sfx_key", 0.55);
      this.activeOrbIndex = node.index;
      this.activeOrbX = node.x;
      this.activeOrbY = node.glassCenterY;
      this.phase = "zoom_in";
      this.phaseElapsed = 0;
      this.cutsceneElapsed = 0;
      if (this.backBtn?.active) {
        this.backBtn.setVisible(false);
      }
      if (this.cutsceneRefs) {
        this.resetCutsceneState(this.cutsceneRefs);
      }
    }
    buildCutsceneStage(root, vw, vh) {
      const stageW = 1280;
      const stageH = 720;
      const baseStageScale = Math.max(vw / stageW, vh / stageH);
      const baseStageX = vw * 0.5;
      const baseStageY = vh * 0.5;
      const bgFill = this.scene.add.rectangle(vw * 0.5, vh * 0.5, vw + 4, vh + 4, 1058848, 1);
      root.add(bgFill);
      const stage = this.scene.add.container(baseStageX, baseStageY).setScale(baseStageScale);
      root.add(stage);
      const closeupLayer = this.scene.add.container(0, 0);
      const closeupBgKey = this.scene.textures.exists("bg_forest_green") ? "bg_forest_green" : "stories_bg";
      const closeupBg = this.scene.add.image(0, 0, closeupBgKey).setOrigin(0.5);
      const cBgScale = Math.max(stageW * 1.25 / (closeupBg.width || 1376), stageH * 1.25 / (closeupBg.height || 768));
      closeupBg.setScale(cBgScale).setTint(15269872);
      closeupLayer.add(closeupBg);
      const closeupLines = this.scene.add.graphics();
      closeupLayer.add(closeupLines);
      const seriousKey = this.scene.textures.exists("cutscene_hero_serious") ? "cutscene_hero_serious" : "dragon_boy_idle";
      const closeupHero = this.scene.add.image(0, 40, seriousKey).setOrigin(0.5, 0.68);
      const seriousScale = 520 / 260;
      closeupHero.setScale(seriousScale);
      closeupLayer.add(closeupHero);
      const glintKey = this.scene.textures.exists("sparkle_px") ? "sparkle_px" : "hud_star";
      const closeupGlint = this.scene.add.image(-125, -145, glintKey).setTint(16776160).setScale(0).setAlpha(0).setBlendMode(import_phaser4.default.BlendModes.ADD);
      closeupLayer.add(closeupGlint);
      stage.add(closeupLayer);
      const worldLayer = this.scene.add.container(0, 0).setVisible(false);
      const worldBg = this.scene.add.image(0, 0, closeupBgKey).setOrigin(0.5);
      const wBgScale = Math.max(stageW * 1.45 / (worldBg.width || 1376), stageH * 1.45 / (worldBg.height || 768));
      worldBg.setScale(wBgScale);
      worldLayer.add(worldBg);
      const worldMid = this.scene.add.container(0, 0);
      worldLayer.add(worldMid);
      const blockW = 96;
      const blockH = 72;
      const leftLedgeTopY = 120;
      for (let bx = -640; bx <= -170; bx += blockW) {
        const blk = this.scene.add.image(bx + blockW * 0.5, leftLedgeTopY + blockH * 0.5, "earth_block").setDisplaySize(blockW + 4, blockH + 4);
        worldMid.add(blk);
        const under = this.scene.add.image(bx + blockW * 0.5, leftLedgeTopY + blockH * 1.5, "earth_block").setDisplaySize(blockW + 4, blockH + 4).setTint(13156264);
        worldMid.add(under);
      }
      const valleyTopY = 248;
      for (let bx = -160; bx <= 680; bx += blockW) {
        const blk = this.scene.add.image(bx + blockW * 0.5, valleyTopY + blockH * 0.5, "earth_block").setDisplaySize(blockW + 4, blockH + 4);
        worldMid.add(blk);
        const under = this.scene.add.image(bx + blockW * 0.5, valleyTopY + blockH * 1.5, "earth_block").setDisplaySize(blockW + 4, blockH + 4).setTint(13156264);
        worldMid.add(under);
      }
      const movingPlatform = this.scene.add.image(250, 20, "moving_platform").setDisplaySize(190, 56);
      worldMid.add(movingPlatform);
      const hedgehog = this.scene.add.sprite(70, valleyTopY, "hedgehog").setOrigin(0.5, 0.92).setScale(0.36);
      if (this.scene.anims.exists("hedgehog_walk")) {
        hedgehog.play("hedgehog_walk");
      }
      worldMid.add(hedgehog);
      const bushKey = this.scene.textures.exists("cutscene_bush") ? "cutscene_bush" : "mushroom_pad";
      const bushBack = this.scene.add.image(475, valleyTopY + 10, bushKey).setOrigin(0.5, 0.96).setScale(0.76).setTint(14217946);
      worldMid.add(bushBack);
      const heroSprite = this.scene.add.sprite(-420, leftLedgeTopY, "dragon_boy_idle").setOrigin(0.5, 0.96).setScale(0.28);
      worldMid.add(heroSprite);
      const hurtKey = this.scene.textures.exists("cutscene_hero_hurt") ? "cutscene_hero_hurt" : "dragon_boy_idle";
      const heroHurtImg = this.scene.add.image(70, valleyTopY, hurtKey).setOrigin(0.5, 0.96).setScale(0.3).setVisible(false);
      worldMid.add(heroHurtImg);
      const bushFront = this.scene.add.image(525, valleyTopY + 14, bushKey).setOrigin(0.5, 0.96).setScale(0.88);
      worldMid.add(bushFront);
      const impactFlash = this.scene.add.graphics().setVisible(false);
      worldMid.add(impactFlash);
      const impactBurst = this.scene.add.container(0, 0).setVisible(false);
      worldMid.add(impactBurst);
      const worldFg = this.scene.add.container(0, 0);
      worldLayer.add(worldFg);
      const motes = [];
      const moteTex = this.scene.textures.exists("sparkle_px") ? "sparkle_px" : "dust_px";
      for (let i = 0; i < 20; i++) {
        const mx = i * 173 % 1200 - 600;
        const my = i * 97 % 620 - 310;
        const depthFactor = i % 3 === 0 ? 1.85 : i % 3 === 1 ? 1.25 : 0.7;
        const img = this.scene.add.image(mx, my, moteTex).setTint(i % 2 === 0 ? 16774064 : 10944488).setScale(0.35 + i % 4 * 0.22).setAlpha(0).setBlendMode(import_phaser4.default.BlendModes.ADD);
        worldFg.add(img);
        motes.push({
          img,
          baseX: mx,
          baseY: my,
          speedX: 16 + i % 5 * 9,
          speedY: -8 - i % 4 * 5,
          phase: i * 1.1,
          depthFactor
        });
      }
      stage.add(worldLayer);
      const bulletVignette = this.scene.add.graphics().setAlpha(0);
      root.add(bulletVignette);
      const barH = Math.max(24, Math.round(vh * 0.06));
      const letterboxTop = this.scene.add.rectangle(vw * 0.5, barH * 0.5, vw + 4, barH, 329482, 0.94);
      const letterboxBot = this.scene.add.rectangle(vw * 0.5, vh - barH * 0.5, vw + 4, barH, 329482, 0.94);
      root.add([letterboxTop, letterboxBot]);
      return {
        root,
        stage,
        stageW,
        stageH,
        baseStageScale,
        baseStageX,
        baseStageY,
        closeupLayer,
        closeupBg,
        closeupLines,
        closeupHero,
        closeupGlint,
        worldLayer,
        worldBg,
        worldMid,
        worldFg,
        heroSprite,
        heroHurtImg,
        movingPlatform,
        hedgehog,
        bushBack,
        bushFront,
        impactFlash,
        impactBurst,
        bulletVignette,
        motes,
        dustPuffs: [],
        letterboxTop,
        letterboxBot,
        jumpedSfx: false,
        hitSfx: false,
        bushRustled: false,
        lastDustTime: -1,
        shakeTimer: 0
      };
    }
    resetCutsceneState(c) {
      c.jumpedSfx = false;
      c.hitSfx = false;
      c.bushRustled = false;
      c.lastDustTime = -1;
      c.shakeTimer = 0;
      for (const p of c.dustPuffs) {
        if (p.img.active) p.img.destroy();
      }
      c.dustPuffs = [];
      c.impactFlash.clear().setVisible(false);
      c.impactBurst.removeAll(true);
      c.impactBurst.setVisible(false);
      c.bulletVignette.setAlpha(0);
      c.stage.setPosition(c.baseStageX, c.baseStageY).setScale(c.baseStageScale).setAngle(0);
      c.closeupLayer.setVisible(true);
      c.worldLayer.setVisible(false);
      c.heroSprite.setVisible(true).setAngle(0).setFlipX(false);
      c.heroHurtImg.setVisible(false).setAngle(0);
    }
    spawnDustPuff(c, x, y, tint = 16116950, count = 1) {
      if (!this.scene.textures.exists("dust_px")) return;
      for (let i = 0; i < count; i++) {
        const img = this.scene.add.image(
          x + import_phaser4.default.Math.FloatBetween(-12, 12),
          y + import_phaser4.default.Math.FloatBetween(-8, 4),
          "dust_px"
        ).setTint(tint).setScale(import_phaser4.default.Math.FloatBetween(0.9, 1.7)).setAlpha(0.88);
        c.worldMid.add(img);
        c.dustPuffs.push({
          img,
          vx: import_phaser4.default.Math.FloatBetween(-95, -20),
          vy: import_phaser4.default.Math.FloatBetween(-75, -18),
          life: 0,
          maxLife: import_phaser4.default.Math.FloatBetween(0.32, 0.55)
        });
      }
    }
    drawComicImpact(c, x, y) {
      c.impactFlash.clear();
      c.impactFlash.setVisible(true);
      c.impactFlash.setPosition(x, y);
      const spikes = 12;
      const pts = [];
      for (let i = 0; i < spikes * 2; i++) {
        const ang = i / (spikes * 2) * Math.PI * 2;
        const rad = i % 2 === 0 ? 94 : 44;
        pts.push(new import_phaser4.default.Math.Vector2(Math.cos(ang) * rad, Math.sin(ang) * rad));
      }
      c.impactFlash.fillStyle(16734762, 0.94);
      c.impactFlash.fillPoints(pts, true);
      c.impactFlash.lineStyle(5, 16774557, 1);
      c.impactFlash.strokePoints(pts, true);
      c.impactBurst.removeAll(true);
      c.impactBurst.setPosition(x, y).setVisible(true);
      const bangTxt = this.scene.add.text(0, -14, "OUCH!", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "42px",
        color: "#fff8c4",
        stroke: "#7a190a",
        strokeThickness: 8
      }).setOrigin(0.5).setAngle(-8);
      if (this.currentLanguage === "ru") {
        bangTxt.setText("\u041E\u0419!");
      }
      c.impactBurst.add(bangTxt);
      if (this.scene.textures.exists("hud_star")) {
        for (let i = 0; i < 6; i++) {
          const ang = i / 6 * Math.PI * 2 + 0.3;
          const st = this.scene.add.image(Math.cos(ang) * 76, Math.sin(ang) * 64, "hud_star").setDisplaySize(28, 28).setAngle(i * 42);
          c.impactBurst.add(st);
        }
      }
    }
    update(dt) {
      if (!this.root?.active) return;
      this.animElapsed += dt;
      for (const cg of this.candleGlows) {
        if (!cg.img.active) continue;
        const flick = 0.5 + 0.35 * Math.sin(this.animElapsed * cg.speed + cg.phase) + 0.15 * Math.sin(this.animElapsed * (cg.speed * 2.1) + cg.phase);
        cg.img.setAlpha(cg.baseAlpha * (0.72 + flick * 0.45));
        cg.img.setScale(cg.baseScale * (0.92 + flick * 0.16));
      }
      for (const orb of this.orbs) {
        if (!orb.unlocked) continue;
        const pulse = 0.5 + 0.5 * Math.sin(this.animElapsed * 2.6 + orb.index * 1.1);
        if (orb.aura?.active) {
          orb.aura.setAlpha(0.36 + pulse * 0.32);
        }
        if (orb.playBtn?.active && this.phase === "idle") {
          const pScale = 0.96 + pulse * 0.08;
          orb.playBtn.setScale(pScale);
        }
        for (const sp of orb.sparkles) {
          if (!sp.img.active) continue;
          const a = sp.angle + this.animElapsed * sp.speed;
          const glassOff = orb.glassCenterY - orb.y;
          sp.img.setPosition(Math.cos(a) * sp.radius, glassOff + Math.sin(a) * sp.radius * 0.85);
          const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.animElapsed * 3.8 + sp.phase));
          sp.img.setAlpha(tw * 0.9);
          sp.img.setScale(sp.baseScale * (0.7 + tw * 0.45));
        }
      }
      if (this.phase === "idle") return;
      const cx = this.vw * 0.5;
      const cy = this.vh * 0.5;
      const world = this.storiesWorld;
      const curtain = this.fadeCurtain;
      const cs = this.cutsceneRefs;
      if (!world || !curtain || !cs) return;
      this.phaseElapsed += dt;
      if (this.phase === "zoom_in") {
        const dur = 0.9;
        const u = import_phaser4.default.Math.Clamp(this.phaseElapsed / dur, 0, 1);
        const ease = u * u * (3 - 2 * u);
        const zoom = 1 + ease * 3.6;
        world.setScale(zoom);
        world.setPosition(
          import_phaser4.default.Math.Linear(0, cx - this.activeOrbX * zoom, ease),
          import_phaser4.default.Math.Linear(0, cy - this.activeOrbY * zoom, ease)
        );
        const fadeU = import_phaser4.default.Math.Clamp((u - 0.42) / 0.58, 0, 1);
        curtain.setAlpha(fadeU * fadeU);
        if (u >= 1) {
          curtain.setAlpha(1);
          cs.root.setVisible(true);
          this.cutsceneElapsed = 0;
          this.applyCutsceneFrame(0);
          this.phase = "cutscene_fade_in";
          this.phaseElapsed = 0;
        }
        return;
      }
      if (this.phase === "cutscene_fade_in") {
        const dur = 0.35;
        const u = import_phaser4.default.Math.Clamp(this.phaseElapsed / dur, 0, 1);
        curtain.setAlpha(1 - u);
        this.cutsceneElapsed += dt;
        this.updateDustPuffs(cs, dt);
        this.applyCutsceneFrame(this.cutsceneElapsed);
        if (u >= 1) {
          curtain.setAlpha(0);
          this.phase = "cutscene";
          this.phaseElapsed = 0;
        }
        return;
      }
      if (this.phase === "cutscene") {
        this.cutsceneElapsed += dt;
        this.updateDustPuffs(cs, dt);
        this.applyCutsceneFrame(this.cutsceneElapsed);
        if (this.cutsceneElapsed >= this.cutsceneDuration) {
          this.phase = "cutscene_fade_out";
          this.phaseElapsed = 0;
        }
        return;
      }
      if (this.phase === "cutscene_fade_out") {
        const dur = 0.42;
        const u = import_phaser4.default.Math.Clamp(this.phaseElapsed / dur, 0, 1);
        curtain.setAlpha(u);
        this.updateDustPuffs(cs, dt);
        if (u >= 1) {
          curtain.setAlpha(1);
          cs.root.setVisible(false);
          const zoom = 4.6;
          world.setScale(zoom);
          world.setPosition(cx - this.activeOrbX * zoom, cy - this.activeOrbY * zoom);
          this.phase = "zoom_out";
          this.phaseElapsed = 0;
        }
        return;
      }
      if (this.phase === "zoom_out") {
        const dur = 0.95;
        const u = import_phaser4.default.Math.Clamp(this.phaseElapsed / dur, 0, 1);
        const fadeAlpha = import_phaser4.default.Math.Clamp(1 - u / 0.4, 0, 1);
        curtain.setAlpha(fadeAlpha);
        const easeOut = 1 - Math.pow(1 - u, 3);
        const zoom = 4.6 - easeOut * 3.6;
        const inv = 1 - easeOut;
        world.setScale(zoom);
        world.setPosition(
          (cx - this.activeOrbX * zoom) * inv,
          (cy - this.activeOrbY * zoom) * inv
        );
        if (u >= 1) {
          curtain.setAlpha(0);
          world.setScale(1);
          world.setPosition(0, 0);
          if (this.backBtn?.active) {
            this.backBtn.setVisible(true);
          }
          this.phase = "idle";
          this.phaseElapsed = 0;
          this.activeOrbIndex = -1;
        }
      }
    }
    updateDustPuffs(c, dt) {
      for (let i = c.dustPuffs.length - 1; i >= 0; i--) {
        const p = c.dustPuffs[i];
        p.life += dt;
        if (p.life >= p.maxLife || !p.img.active) {
          if (p.img.active) p.img.destroy();
          c.dustPuffs.splice(i, 1);
          continue;
        }
        const u = p.life / p.maxLife;
        p.img.x += p.vx * dt;
        p.img.y += p.vy * dt;
        p.img.setAlpha((1 - u) * 0.85);
        p.img.setScale(p.img.scaleX + dt * 0.9);
      }
    }
    applyCutsceneFrame(t) {
      const c = this.cutsceneRefs;
      if (!c) return;
      const leftLedgeTopY = 120;
      const valleyTopY = 248;
      if (t < 2.2) {
        c.closeupLayer.setVisible(true);
        c.worldLayer.setVisible(false);
        c.bulletVignette.setAlpha(0);
        const u = import_phaser4.default.Math.Clamp(t / 2.2, 0, 1);
        const pushZoom = 1 + u * 0.18;
        c.stage.setScale(c.baseStageScale * pushZoom);
        c.stage.setPosition(
          c.baseStageX,
          c.baseStageY + Math.sin(t * 2.5) * 2
        );
        c.stage.setAngle(0);
        const seriousBaseScale = 520 / 260;
        const breath = 1 + Math.sin(t * 3.8) * 0.015;
        c.closeupHero.setScale(seriousBaseScale * breath, seriousBaseScale * (2 - breath));
        c.closeupHero.setPosition(Math.sin(t * 26) * (u > 0.65 ? 2.5 : 0.6), 44);
        c.closeupLines.clear();
        c.closeupLines.lineStyle(4, 16775382, 0.24 + u * 0.16);
        const lineCount = 26;
        for (let i = 0; i < lineCount; i++) {
          const ang = i / lineCount * Math.PI * 2 + Math.floor(t * 14) * 0.09;
          const innerR = 235 + i * 37 % 65;
          const outerR = 760;
          c.closeupLines.lineBetween(
            Math.cos(ang) * innerR,
            Math.sin(ang) * innerR,
            Math.cos(ang) * outerR,
            Math.sin(ang) * outerR
          );
        }
        if (t >= 0.75 && t <= 1.45) {
          const gu = (t - 0.75) / 0.7;
          const gInt = Math.sin(gu * Math.PI);
          c.closeupGlint.setAlpha(gInt * 0.98).setScale(0.4 + gInt * 2.2).setAngle(gu * 95);
        } else {
          c.closeupGlint.setAlpha(0);
        }
        return;
      }
      c.closeupLayer.setVisible(false);
      c.worldLayer.setVisible(true);
      let worldClock = t - 2.2;
      if (t > 4.2 && t <= 6.8) {
        worldClock = 2 + (t - 4.2) * 0.14;
      } else if (t > 6.8) {
        worldClock = 2 + 2.6 * 0.14 + (t - 6.8);
      }
      const platX = 275 + Math.sin(worldClock * 1.15 - 0.3) * 105 + (t > 4.2 ? 38 : 0);
      c.movingPlatform.setPosition(platX, -28);
      const hedgeTargetX = 72 + Math.sin(worldClock * 1.65) * 42;
      const hedgeVelSign = Math.cos(worldClock * 1.65);
      c.hedgehog.setPosition(hedgeTargetX, valleyTopY);
      c.hedgehog.setFlipX(hedgeVelSign < 0);
      if (t >= 7.45 && t < 7.85) {
        const su = (t - 7.45) / 0.4;
        const squash = Math.sin(su * Math.PI);
        c.hedgehog.setScale(0.36 * (1 + squash * 0.25), 0.36 * (1 - squash * 0.24));
      } else {
        c.hedgehog.setScale(0.36, 0.36);
      }
      if (t < 4.2) {
        c.bulletVignette.setAlpha(0);
        c.heroSprite.setVisible(true).setAngle(0).setFlipX(true);
        c.heroHurtImg.setVisible(false);
        c.worldBg.setPosition(0, 0);
        c.worldMid.setPosition(0, 0);
        c.worldFg.setPosition(0, 0);
        c.stage.setScale(c.baseStageScale * 1.02).setPosition(c.baseStageX, c.baseStageY).setAngle(0);
        for (const m of c.motes) {
          m.img.setAlpha(0);
        }
        if (t < 2.75) {
          const cu = (t - 2.2) / 0.55;
          const crouch = Math.sin(cu * Math.PI * 0.85);
          c.heroSprite.stop();
          c.heroSprite.setTexture("dragon_boy_idle");
          c.heroSprite.setPosition(-490 + Math.sin(t * 48) * 2.5 * crouch, leftLedgeTopY);
          c.heroSprite.setScale(0.28 * (1 + crouch * 0.16), 0.28 * (1 - crouch * 0.22));
          if (t - c.lastDustTime > 0.18) {
            c.lastDustTime = t;
            this.spawnDustPuff(c, -505, leftLedgeTopY - 4, 16116950, 1);
          }
        } else if (t < 3.55) {
          const ru = (t - 2.75) / 0.8;
          const hx = import_phaser4.default.Math.Linear(-490, -185, ru);
          c.heroSprite.setPosition(hx, leftLedgeTopY);
          c.heroSprite.setScale(0.28, 0.28);
          if (this.scene.anims.exists("dragon_boy_run_loop") && c.heroSprite.anims.currentAnim?.key !== "dragon_boy_run_loop") {
            c.heroSprite.play("dragon_boy_run_loop");
          }
          if (t - c.lastDustTime > 0.11) {
            c.lastDustTime = t;
            this.spawnDustPuff(c, hx - 22, leftLedgeTopY - 6, 15918276, 1);
          }
        } else {
          if (!c.jumpedSfx) {
            c.jumpedSfx = true;
            this.callbacks.playSfx("sfx_jump", 0.6);
            this.spawnDustPuff(c, -185, leftLedgeTopY - 6, 16777215, 4);
          }
          const ju = (t - 3.55) / 0.65;
          const hx = import_phaser4.default.Math.Linear(-185, 22, ju);
          const hy = leftLedgeTopY - Math.sin(ju * Math.PI * 0.5) * 188;
          c.heroSprite.setPosition(hx, hy);
          c.heroSprite.setScale(0.28, 0.28);
          c.heroSprite.setAngle(-8 + ju * 14);
          if (this.scene.anims.exists("dragon_boy_jump_rise") && c.heroSprite.anims.currentAnim?.key !== "dragon_boy_jump_rise") {
            c.heroSprite.play("dragon_boy_jump_rise");
          }
        }
        return;
      }
      if (t < 6.8) {
        const bu = (t - 4.2) / 2.6;
        c.heroSprite.setVisible(true).setFlipX(true);
        c.heroHurtImg.setVisible(false);
        if (this.scene.textures.exists("dragon_boy_jump_sheet")) {
          c.heroSprite.stop();
          c.heroSprite.setTexture("dragon_boy_jump_sheet", 10);
        }
        if (this.scene.anims.exists("hedgehog_walk") && c.hedgehog.anims.isPlaying) {
          c.hedgehog.anims.timeScale = 0.15;
        }
        const hx = 22 + bu * 38;
        const hy = leftLedgeTopY - 188 + Math.sin(bu * Math.PI) * -14 + bu * 18;
        c.heroSprite.setPosition(hx, hy);
        const zoomEnv = bu < 0.2 ? import_phaser4.default.Math.Clamp(bu / 0.2, 0, 1) : bu > 0.85 ? import_phaser4.default.Math.Clamp((1 - bu) / 0.15, 0, 1) * 0.35 + 0.65 : 1;
        const camZoom2 = c.baseStageScale * (1.02 + zoomEnv * 0.72);
        const orbitAngle = Math.sin((bu - 0.5) * Math.PI) * 0.68;
        c.worldBg.setPosition(-orbitAngle * 185, Math.cos(orbitAngle) * 24 - 20);
        c.worldMid.setPosition(0, 0);
        c.worldFg.setPosition(orbitAngle * 260, 0);
        c.heroSprite.setScale(0.28, 0.28);
        c.heroSprite.setAngle(6 + orbitAngle * 8);
        const focusX = hx + Math.sin(orbitAngle) * 58;
        const focusY = hy - 34 + Math.sin(bu * Math.PI * 2) * 16;
        c.stage.setScale(camZoom2);
        c.stage.setPosition(
          c.baseStageX - focusX * camZoom2,
          c.baseStageY - focusY * camZoom2
        );
        c.stage.setAngle(0);
        const vigAlpha = Math.sin(import_phaser4.default.Math.Clamp(bu * 1.15, 0, 1) * Math.PI) * 0.62;
        c.bulletVignette.clear();
        c.bulletVignette.setAlpha(vigAlpha);
        c.bulletVignette.lineStyle(Math.max(24, this.vw * 0.045), 1456204, 0.78);
        c.bulletVignette.strokeRect(0, 0, this.vw, this.vh);
        c.bulletVignette.lineStyle(4, 8319743, 0.45);
        c.bulletVignette.strokeRect(14, 14, this.vw - 28, this.vh - 28);
        for (const m of c.motes) {
          m.img.setPosition(
            m.baseX + Math.sin(t * 0.9 + m.phase) * 18 + orbitAngle * 90 * m.depthFactor,
            m.baseY + Math.cos(t * 0.8 + m.phase) * 12
          );
          m.img.setAlpha(vigAlpha * 0.95);
        }
        return;
      }
      if (c.hedgehog.anims.isPlaying) {
        c.hedgehog.anims.timeScale = 1;
      }
      c.bulletVignette.setAlpha(0);
      for (const m of c.motes) {
        m.img.setAlpha(0);
      }
      c.worldBg.setPosition(0, 0);
      c.worldFg.setPosition(0, 0);
      c.stage.setAngle(0);
      if (t < 8.2) {
        const pullU = import_phaser4.default.Math.Clamp((t - 6.8) / 0.42, 0, 1);
        const pullEase = 1 - Math.pow(1 - pullU, 3);
        const camZoom2 = import_phaser4.default.Math.Linear(c.baseStageScale * 1.5, c.baseStageScale * 1.04, pullEase);
        let shakeX = 0;
        let shakeY = 0;
        if (t >= 7.45 && t < 7.82) {
          const sAmp = (1 - (t - 7.45) / 0.37) * 18;
          shakeX = Math.sin(t * 95) * sAmp;
          shakeY = Math.cos(t * 82) * sAmp;
        }
        const focusX = import_phaser4.default.Math.Linear(60, 120, pullEase);
        const focusY = import_phaser4.default.Math.Linear(-50, 20, pullEase);
        c.stage.setScale(camZoom2);
        c.stage.setPosition(
          c.baseStageX - focusX * camZoom2 * (1 - pullEase * 0.72) + shakeX,
          c.baseStageY - focusY * camZoom2 * (1 - pullEase * 0.72) + shakeY
        );
        if (t < 7.45) {
          const fu = (t - 6.8) / 0.65;
          const hx = import_phaser4.default.Math.Linear(60, hedgeTargetX, fu);
          const hy = import_phaser4.default.Math.Linear(-50, valleyTopY - 42, fu * fu);
          c.heroSprite.setVisible(true);
          c.heroHurtImg.setVisible(false);
          c.heroSprite.setPosition(hx, hy);
          c.heroSprite.setScale(0.28, 0.28);
          c.heroSprite.setAngle(import_phaser4.default.Math.Linear(14, -34, fu));
        } else {
          if (!c.hitSfx) {
            c.hitSfx = true;
            this.callbacks.playSfx("sfx_hurt", 0.65);
            this.callbacks.playSfx("sfx_bounce", 0.55);
            this.drawComicImpact(c, hedgeTargetX, valleyTopY - 38);
            this.spawnDustPuff(c, hedgeTargetX, valleyTopY - 22, 16766287, 6);
          }
          const bounceU = (t - 7.45) / 0.75;
          if (bounceU < 0.6) {
            const fScale = 0.6 + Math.sin(bounceU / 0.6 * Math.PI) * 0.65;
            c.impactFlash.setVisible(true).setScale(fScale).setAlpha(1 - bounceU / 0.6);
            c.impactBurst.setVisible(true).setScale(0.85 + bounceU * 0.5).setAlpha(1 - bounceU / 0.6);
          } else {
            c.impactFlash.setVisible(false);
            c.impactBurst.setVisible(false);
          }
          c.heroSprite.setVisible(false);
          c.heroHurtImg.setVisible(true);
          const hx = import_phaser4.default.Math.Linear(hedgeTargetX, hedgeTargetX + 110, bounceU);
          const arcH = Math.sin(bounceU * Math.PI) * 165;
          c.heroHurtImg.setPosition(hx, valleyTopY - arcH);
          c.heroHurtImg.setScale(0.3, 0.3);
          c.heroHurtImg.setAngle(-12 + bounceU * 24);
        }
        return;
      }
      c.impactFlash.setVisible(false);
      c.impactBurst.setVisible(false);
      c.heroSprite.setVisible(false);
      const endU = import_phaser4.default.Math.Clamp((t - 8.2) / 1.8, 0, 1);
      const camZoom = c.baseStageScale * 1.04;
      c.stage.setScale(camZoom);
      c.stage.setPosition(
        c.baseStageX - import_phaser4.default.Math.Linear(34, 72, endU) * camZoom,
        c.baseStageY - 8 * camZoom
      );
      if (t < 9.28) {
        const runU = (t - 8.2) / 1.08;
        const startX = hedgeTargetX + 110;
        const hx = import_phaser4.default.Math.Linear(startX, 515, runU);
        const hop = Math.abs(Math.sin(runU * Math.PI * 6.5)) * 22;
        c.heroHurtImg.setVisible(true);
        c.heroHurtImg.setPosition(hx, valleyTopY - hop);
        c.heroHurtImg.setScale(0.3, 0.3);
        c.heroHurtImg.setAngle(6 + Math.sin(runU * Math.PI * 13) * 7);
        if (t - c.lastDustTime > 0.08) {
          c.lastDustTime = t;
          this.spawnDustPuff(c, hx - 28, valleyTopY - 8, 15918276, 1);
        }
      } else {
        c.heroHurtImg.setVisible(false);
        if (!c.bushRustled) {
          c.bushRustled = true;
          this.callbacks.playSfx("sfx_enemy_poof", 0.5);
          this.spawnDustPuff(c, 510, valleyTopY - 58, 5818724, 7);
        }
        const rustleU = (t - 9.28) / 0.72;
        const damp = 1 - rustleU * 0.85;
        const wiggle = Math.sin(rustleU * Math.PI * 9) * damp;
        c.bushFront.setScale(0.88 * (1 + wiggle * 0.08), 0.88 * (1 - wiggle * 0.07));
        c.bushFront.setAngle(wiggle * 6);
        c.bushBack.setScale(0.76 * (1 - wiggle * 0.06), 0.76 * (1 + wiggle * 0.05));
      }
    }
  };

  // src/scenes/HudScene.ts
  var SCREEN_DIM_COLOR = 397334;
  var SCREEN_DIM_ALPHA = 0.625;
  var LEVEL_COMPLETE_DIM_COLOR = 0;
  var LEVEL_COMPLETE_DIM_ALPHA = 0.7;
  var LEVEL_COMPLETE_POSES = [
    { key: "lc_blazzy_pose_01", path: "assets/ui/lc_blazzy_pose_01.png", cx: 998, cy: 759.5, w: 492, h: 617 },
    { key: "lc_blazzy_pose_02", path: "assets/ui/lc_blazzy_pose_02.png", cx: 960.5, cy: 776.5, w: 603, h: 607 },
    { key: "lc_blazzy_pose_03", path: "assets/ui/lc_blazzy_pose_03.png", cx: 1005, cy: 769, w: 394, h: 500 },
    { key: "lc_blazzy_pose_04", path: "assets/ui/lc_blazzy_pose_04.png", cx: 980.5, cy: 782, w: 419, h: 524 },
    { key: "lc_blazzy_pose_05", path: "assets/ui/lc_blazzy_pose_05.png", cx: 976.5, cy: 782.5, w: 627, h: 579 },
    { key: "lc_blazzy_pose_06", path: "assets/ui/lc_blazzy_pose_06.png", cx: 952.5, cy: 749.5, w: 469, h: 637 },
    { key: "lc_blazzy_pose_07", path: "assets/ui/lc_blazzy_pose_07.png", cx: 933, cy: 781.5, w: 480, h: 593 },
    { key: "lc_blazzy_pose_08", path: "assets/ui/lc_blazzy_pose_08.png", cx: 978, cy: 762.5, w: 528, h: 549 },
    { key: "lc_blazzy_pose_09", path: "assets/ui/lc_blazzy_pose_09.png", cx: 984, cy: 762.5, w: 534, h: 635 },
    { key: "lc_blazzy_pose_10", path: "assets/ui/lc_blazzy_pose_10.png", cx: 961, cy: 760, w: 598, h: 640 }
  ];
  var BOSS_DEFEAT_POSES = [
    { key: "lc_boss_defeat_pose_01", path: "assets/ui/lc_boss_defeat_pose_01.png", cx: 960, cy: 739, w: 580, h: 345 },
    { key: "lc_boss_defeat_pose_02", path: "assets/ui/lc_boss_defeat_pose_02.png", cx: 954, cy: 724, w: 616, h: 425 },
    { key: "lc_boss_defeat_pose_03", path: "assets/ui/lc_boss_defeat_pose_03.png", cx: 958, cy: 742, w: 630, h: 432 }
  ];
  var LEVEL_FAIL_POSES = [
    { key: "lf_blazzy_pose_01", path: "assets/ui/lf_blazzy_pose_01.png", cx: 957, cy: 782.5, w: 484, h: 450 },
    { key: "lf_blazzy_pose_02", path: "assets/ui/lf_blazzy_pose_02.png", cx: 1000.5, cy: 783, w: 494, h: 479 },
    { key: "lf_blazzy_pose_03", path: "assets/ui/lf_blazzy_pose_03.png", cx: 962, cy: 784.5, w: 468, h: 463 },
    { key: "lf_blazzy_pose_04", path: "assets/ui/lf_blazzy_pose_04.png", cx: 954.5, cy: 797.5, w: 482, h: 473 }
  ];
  var DEFAULT_BOSS_METRICS = {
    contentHeightRatio: 0.76,
    contentWidthRatio: 0.72,
    feetBottomPadRatio: 0.11,
    hasBakedShadow: false,
    shadowWidthRatio: 0.82,
    visualHeightMult: 1
  };
  var BOSS_SPRITE_METRICS = {
    selector_guardian: {
      contentHeightRatio: 0.761,
      contentWidthRatio: 0.738,
      feetBottomPadRatio: 0.126,
      hasBakedShadow: true,
      shadowWidthRatio: 0.88,
      visualHeightMult: 1
    },
    selector_boss_ep2: {
      contentHeightRatio: 0.741,
      contentWidthRatio: 0.653,
      feetBottomPadRatio: 0.134,
      hasBakedShadow: true,
      shadowWidthRatio: 0.82,
      visualHeightMult: 1
    },
    selector_boss_ep3: {
      contentHeightRatio: 0.709,
      contentWidthRatio: 0.664,
      feetBottomPadRatio: 0.146,
      hasBakedShadow: true,
      shadowWidthRatio: 0.84,
      visualHeightMult: 1
    },
    selector_boss_ep4: {
      contentHeightRatio: 0.721,
      contentWidthRatio: 0.704,
      feetBottomPadRatio: 0.137,
      hasBakedShadow: true,
      shadowWidthRatio: 0.64,
      visualHeightMult: 1.12,
      offsetXRatio: 0.11,
      maxWidthMult: 1.22
    },
    selector_boss_ep5: {
      contentHeightRatio: 0.788,
      contentWidthRatio: 0.64,
      feetBottomPadRatio: 0.11,
      hasBakedShadow: true,
      shadowWidthRatio: 0.8,
      visualHeightMult: 1.24
    },
    selector_boss_ep6: {
      contentHeightRatio: 0.793,
      contentWidthRatio: 0.638,
      feetBottomPadRatio: 0.099,
      hasBakedShadow: true,
      shadowWidthRatio: 0.82,
      visualHeightMult: 1.48,
      maxWidthMult: 1.1
    },
    selector_boss_ep7: {
      contentHeightRatio: 0.793,
      contentWidthRatio: 0.653,
      feetBottomPadRatio: 0.106,
      hasBakedShadow: false,
      shadowWidthRatio: 0.78,
      visualHeightMult: 1.28,
      maxWidthMult: 1.05
    },
    selector_guardian_defeated: {
      contentHeightRatio: 0.964,
      contentWidthRatio: 0.953,
      feetBottomPadRatio: 0.018,
      hasBakedShadow: false,
      shadowWidthRatio: 0.88,
      visualHeightMult: 1.2,
      offsetXRatio: 0.02,
      maxWidthMult: 1.12
    },
    selector_boss_ep2_defeated: {
      contentHeightRatio: 0.957,
      contentWidthRatio: 0.938,
      feetBottomPadRatio: 0.022,
      hasBakedShadow: false,
      shadowWidthRatio: 0.84,
      visualHeightMult: 1.18,
      maxWidthMult: 1.05
    },
    selector_boss_ep3_defeated: {
      contentHeightRatio: 0.957,
      contentWidthRatio: 0.931,
      feetBottomPadRatio: 0.021,
      hasBakedShadow: false,
      shadowWidthRatio: 0.84,
      visualHeightMult: 1.18,
      maxWidthMult: 1.05
    },
    selector_boss_ep4_defeated: {
      contentHeightRatio: 0.955,
      contentWidthRatio: 0.948,
      feetBottomPadRatio: 0.021,
      hasBakedShadow: false,
      shadowWidthRatio: 0.68,
      visualHeightMult: 1.22,
      offsetXRatio: 0.13,
      maxWidthMult: 1.24
    },
    selector_boss_ep5_defeated: {
      contentHeightRatio: 0.959,
      contentWidthRatio: 0.925,
      feetBottomPadRatio: 0.021,
      hasBakedShadow: false,
      shadowWidthRatio: 0.84,
      visualHeightMult: 1.34,
      maxWidthMult: 1.05
    },
    selector_boss_ep6_defeated: {
      contentHeightRatio: 0.959,
      contentWidthRatio: 0.953,
      feetBottomPadRatio: 0.021,
      hasBakedShadow: false,
      shadowWidthRatio: 0.7,
      visualHeightMult: 1.16,
      maxWidthMult: 1.22
    },
    selector_boss_ep7_defeated: {
      contentHeightRatio: 0.957,
      contentWidthRatio: 0.943,
      feetBottomPadRatio: 0.021,
      hasBakedShadow: false,
      shadowWidthRatio: 0.78,
      visualHeightMult: 1.3,
      maxWidthMult: 1.14
    }
  };
  var DEFEATED_BOSS_DIZZY_CONFIG = {
    selector_guardian_defeated: {
      clearRect: { x: 126, y: 0, w: 155, h: 68 },
      cx: 204,
      cy: 33,
      rx: 66,
      ry: 20,
      tiltRad: -0.105,
      starSize: 42
    },
    selector_boss_ep2_defeated: {
      clearRect: { x: 122, y: 0, w: 178, h: 72 },
      cx: 211,
      cy: 40,
      rx: 74,
      ry: 21,
      tiltRad: -0.08,
      starSize: 34
    },
    selector_boss_ep3_defeated: {
      clearRect: { x: 58, y: 0, w: 202, h: 95 },
      cx: 159,
      cy: 50,
      rx: 78,
      ry: 23,
      tiltRad: -0.09,
      starSize: 34
    },
    selector_boss_ep4_defeated: {
      clearRect: { x: 24, y: 0, w: 214, h: 98 },
      cx: 131,
      cy: 52,
      rx: 80,
      ry: 23,
      tiltRad: -0.08,
      starSize: 34
    },
    selector_boss_ep5_defeated: {
      clearRect: { x: 110, y: 0, w: 118, h: 72 },
      cx: 169,
      cy: 39,
      rx: 52,
      ry: 17,
      tiltRad: -0.07,
      starSize: 30
    },
    selector_boss_ep6_defeated: {
      clearRect: { x: 184, y: 0, w: 145, h: 80 },
      cx: 256,
      cy: 43,
      rx: 62,
      ry: 19,
      tiltRad: -0.08,
      starSize: 32
    },
    selector_boss_ep7_defeated: {
      clearRect: { x: 108, y: 0, w: 138, h: 90 },
      cx: 177,
      cy: 48,
      rx: 60,
      ry: 19,
      tiltRad: -0.08,
      starSize: 32
    }
  };
  var HudScene = class extends import_phaser5.default.Scene {
    constructor() {
      super({ key: "HudScene" });
      this.hudState = {
        screen: "title",
        language: getInitialLanguage(),
        coins: 0,
        lives: 3,
        maxLives: 3,
        episodeIndex: 0,
        episodeCount: EPISODE_COUNT,
        levelIndex: 0,
        levelCount: LEVELS.length,
        levelName: "1-1 Quiet Glade",
        hasKey: false,
        starsCollected: 0,
        starsTotal: 3,
        totalCollectedStars: 0,
        episodeStars: 0,
        episodeStarsTotal: LEVELS.length * 3,
        episodeChestOpened: false,
        shouldPlayChestOpen: false,
        orbsUnlockedCheat: false,
        muted: false,
        musicVolume: 0.15,
        sfxVolume: 0.15,
        unlockedLevel: 1,
        completedLevels: [],
        levelStars: {},
        levelStarMasks: {},
        flameCooldown: 0,
        flameCooldownMax: 3
      };
      this.levelIntroActive = false;
      this.touchModeActive = false;
      this.touchInputBlockUntil = 0;
      this.movePointerId = null;
      this.actionPointers = /* @__PURE__ */ new Map();
      this.joyOriginX = 0;
      this.joyOriginY = 0;
      this.joyKnobX = 0;
      this.joyKnobY = 0;
      this.joyRestX = 100;
      this.joyRestY = 500;
      this.joyRadius = 60;
      this.knobRadius = 26;
      this.touchZoneTop = 240;
      this.touchSplitY = 480;
      this.fireBtnCenter = { x: 0, y: 0, r: 44 };
      this.jumpBtnCenter = { x: 0, y: 0, r: 48 };
      this.desktopFireRadius = 38;
      this.topHudBottom = 72;
      this.activeCheat = null;
      this.keyFlying = false;
      this.keyDisplayW = 29;
      this.keyDisplayH = 31;
      this.flyingCoinImgs = [];
      this.pendingFlyCoins = 0;
      this.settingsBtnHovered = false;
      this.settingsBtnX = 0;
      this.settingsBtnY = 0;
      this.topBtnSize = 44;
      this.activeSliderDrag = null;
      // Live Start Screen animation state (cleaned up whenever leaving title screen)
      this.titleAnimState = null;
      this.lastLevelClearAnimatedRunId = -1;
      this.lastLevelFailAnimatedRunId = -1;
      this.levelCompleteAnimState = null;
      this.selectorDizzyAnim = null;
      this.onGlobalPointerMove = (pointer) => {
        if (this.activeSliderDrag && this.activeSliderDrag.pointerId === pointer.id) {
          if (pointer.isDown) {
            this.activeSliderDrag.updateFromClientX(pointer.worldX);
          } else {
            this.activeSliderDrag = null;
          }
        }
      };
      this.onGlobalPointerUp = (pointer) => {
        if (this.activeSliderDrag && this.activeSliderDrag.pointerId === pointer.id) {
          const kind2 = this.activeSliderDrag.kind;
          this.activeSliderDrag = null;
          if (kind2 === "sfx") {
            this.playUiSfx("sfx_click", 0.45);
          }
        }
        if (!this.activeCheat || this.activeCheat.pointerId !== pointer.id) return;
        const { kind, heldTriggered } = this.activeCheat;
        this.cancelActiveCheat();
        if (!heldTriggered && this.hudState.screen === "playing") {
          const posDelta = kind === "coin" ? 10 : 1;
          gameBus.emit("ui:cheat-delta", kind, posDelta);
          this.pulseCheatIcon(kind, true);
        }
      };
      this.cancelActiveCheat = () => {
        if (this.cheatHoldTimer) {
          this.cheatHoldTimer.remove(false);
          this.cheatHoldTimer = void 0;
        }
        if (this.cheatRepeatTimer) {
          this.cheatRepeatTimer.remove(false);
          this.cheatRepeatTimer = void 0;
        }
        if (this.activeCheat) {
          const icon = this.getCheatIcon(this.activeCheat.kind);
          if (icon?.active) {
            const baseScale = icon.getData("baseScale") || icon.scaleX || 0.34;
            this.tweens.killTweensOf(icon);
            icon.setScale(baseScale);
          }
          this.activeCheat = null;
        }
      };
      this.clearAllTouchPointers = () => {
        this.movePointerId = null;
        this.actionPointers.clear();
        resetTouchInput();
        this.redrawTouchControls();
      };
      this.onDomTouchStart = (e) => {
        if (!this.touchModeActive) {
          this.touchModeActive = true;
          this.relayoutTouchControls();
        }
        if (this.hudState.screen !== "playing") return;
        if (performance.now() < this.touchInputBlockUntil) {
          if (e.cancelable) e.preventDefault();
          return;
        }
        const { width: vw } = getLogicalSize(this);
        let handledAny = false;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const touch = e.changedTouches[i];
          const pos = this.mapTouchCoords(touch);
          if (pos.y < this.touchZoneTop) continue;
          handledAny = true;
          if (pos.x <= vw * 0.49) {
            if (this.movePointerId === null) {
              this.movePointerId = touch.identifier;
              this.joyOriginX = pos.x;
              this.joyOriginY = pos.y;
              this.joyKnobX = pos.x;
              this.joyKnobY = pos.y;
              this.updateMoveFromKnob();
            }
          } else {
            const action = pos.y < this.touchSplitY ? "fire" : "jump";
            this.actionPointers.set(touch.identifier, action);
            this.syncActionButtons();
          }
        }
        if (handledAny) {
          if (e.cancelable) e.preventDefault();
          this.redrawTouchControls();
        }
      };
      this.onDomTouchMove = (e) => {
        if (this.hudState.screen !== "playing" || this.movePointerId === null) return;
        let movedJoystick = false;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const touch = e.changedTouches[i];
          if (touch.identifier !== this.movePointerId) continue;
          const pos = this.mapTouchCoords(touch);
          const dx = pos.x - this.joyOriginX;
          const dy = pos.y - this.joyOriginY;
          const dist = Math.hypot(dx, dy);
          if (dist > this.joyRadius && dist > 0) {
            const scale = this.joyRadius / dist;
            this.joyKnobX = this.joyOriginX + dx * scale;
            this.joyKnobY = this.joyOriginY + dy * scale;
          } else {
            this.joyKnobX = pos.x;
            this.joyKnobY = pos.y;
          }
          this.updateMoveFromKnob();
          movedJoystick = true;
        }
        if (movedJoystick) {
          if (e.cancelable) e.preventDefault();
          this.redrawTouchControls();
        }
      };
      this.onDomTouchEnd = (e) => {
        let changed = false;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const touch = e.changedTouches[i];
          if (touch.identifier === this.movePointerId) {
            this.movePointerId = null;
            touchInputState.moveX = 0;
            changed = true;
          }
          if (this.actionPointers.has(touch.identifier)) {
            this.actionPointers.delete(touch.identifier);
            this.syncActionButtons();
            changed = true;
          }
        }
        if (changed) {
          if (e.cancelable) e.preventDefault();
          this.redrawTouchControls();
        }
      };
      this.onFullscreenChange = () => {
        if (this.hudState.screen === "settings") {
          this.renderOverlay();
        }
      };
    }
    create() {
      this.keyFlying = false;
      this.flyingKeyImg = void 0;
      this.flyingCoinImgs = [];
      this.pendingFlyCoins = 0;
      this.activeCheat = null;
      this.cheatHoldTimer = void 0;
      this.cheatRepeatTimer = void 0;
      this.levelIntroHoldTimer = void 0;
      this.levelIntroActive = false;
      this.settingsBtnHovered = false;
      this.activeSliderDrag = null;
      this.titleAnimState = null;
      this.levelCompleteAnimState = null;
      this.selectorDizzyAnim = null;
      this.lastLevelClearAnimatedRunId = -1;
      this.lastLevelFailAnimatedRunId = -1;
      this.movePointerId = null;
      this.actionPointers.clear();
      resetTouchInput();
      this.touchModeActive = this.detectTouchDevice();
      this.hudContainer = this.add.container(0, 0).setDepth(100);
      this.touchContainer = this.add.container(0, 0).setDepth(120);
      this.overlayContainer = this.add.container(0, 0).setDepth(200);
      this.storiesController = new StoriesController(this, this.overlayContainer, {
        makeBackButton: (vw, vh, compact, onClick) => this.makeRoundBlueBackButton(vw, vh, compact, onClick),
        playSfx: (key, volume = 0.5) => {
          gameBus.emit("ui:unlock-audio");
          const effVol = this.getScaledSfxVolume(volume);
          if (!this.hudState.muted && effVol > 1e-3 && this.cache.audio.exists(key)) {
            try {
              this.sound.play(key, { volume: effVol });
            } catch {
            }
          }
        },
        showToast: (msg, color) => this.onHudToast(msg, color),
        onBackToTitle: () => gameBus.emit("ui:back-to-title")
      });
      this.createTopHud();
      this.createLevelIntro();
      this.createDesktopFireButton();
      this.createTouchControls();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "18px",
        color: "#fff6d1",
        backgroundColor: "#2d2018",
        padding: { x: 14, y: 7 }
      }).setOrigin(0.5, 0).setAlpha(0).setDepth(260);
      gameBus.on("hud:update", this.onHudUpdate, this);
      gameBus.on("hud:toast", this.onHudToast, this);
      gameBus.on("hud:cooldown", this.onHudCooldown, this);
      gameBus.on("hud:key-fly", this.onKeyFly, this);
      gameBus.on("hud:coin-fly", this.onCoinFly, this);
      gameBus.on("hud:level-intro", this.onLevelIntro, this);
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.addEventListener("touchstart", this.onDomTouchStart, { passive: false });
        canvas.addEventListener("touchmove", this.onDomTouchMove, { passive: false });
        canvas.addEventListener("touchend", this.onDomTouchEnd, { passive: false });
        canvas.addEventListener("touchcancel", this.onDomTouchEnd, { passive: false });
      }
      this.input.on("gameout", this.clearAllTouchPointers, this);
      this.input.on("gameout", this.cancelActiveCheat, this);
      this.input.on("pointermove", this.onGlobalPointerMove, this);
      this.input.on("pointerup", this.onGlobalPointerUp, this);
      this.resizeHandler = () => this.relayout();
      this.scale.on("resize", this.resizeHandler);
      document.addEventListener("fullscreenchange", this.onFullscreenChange);
      document.addEventListener("webkitfullscreenchange", this.onFullscreenChange);
      this.events.once("shutdown", () => {
        gameBus.off("hud:update", this.onHudUpdate, this);
        gameBus.off("hud:toast", this.onHudToast, this);
        gameBus.off("hud:cooldown", this.onHudCooldown, this);
        gameBus.off("hud:key-fly", this.onKeyFly, this);
        gameBus.off("hud:coin-fly", this.onCoinFly, this);
        gameBus.off("hud:level-intro", this.onLevelIntro, this);
        if (canvas) {
          canvas.removeEventListener("touchstart", this.onDomTouchStart);
          canvas.removeEventListener("touchmove", this.onDomTouchMove);
          canvas.removeEventListener("touchend", this.onDomTouchEnd);
          canvas.removeEventListener("touchcancel", this.onDomTouchEnd);
        }
        this.input.off("gameout", this.clearAllTouchPointers, this);
        this.input.off("gameout", this.cancelActiveCheat, this);
        this.input.off("pointermove", this.onGlobalPointerMove, this);
        this.input.off("pointerup", this.onGlobalPointerUp, this);
        document.removeEventListener("fullscreenchange", this.onFullscreenChange);
        document.removeEventListener("webkitfullscreenchange", this.onFullscreenChange);
        this.activeSliderDrag = null;
        this.cancelActiveCheat();
        this.cancelLevelIntro();
        this.clearAllTouchPointers();
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.cancelFlyingKey();
        this.cancelFlyingCoins();
        this.storiesController?.destroy();
        this.storiesController = void 0;
        this.titleAnimState = null;
        this.levelCompleteAnimState = null;
        this.selectorDizzyAnim = null;
        this.lastLevelClearAnimatedRunId = -1;
        this.lastLevelFailAnimatedRunId = -1;
        this.overlayContainer?.removeAll(true);
        this.touchContainer?.removeAll(true);
        this.hudContainer?.removeAll(true);
      });
      this.refreshHudValues();
      this.relayout();
      this.renderOverlay();
      this.preloadExtraEpisodeBosses();
    }
    update(_time, delta) {
      const dt = Math.min(Math.max(delta, 0), 50) * 1e-3;
      if (this.hudState.screen === "stories") {
        this.storiesController?.update(dt);
        return;
      }
      if (this.hudState.screen === "selector" && this.selectorDizzyAnim) {
        this.updateSelectorDizzyStars(dt);
        return;
      }
      if (this.hudState.screen === "level_clear" && this.levelCompleteAnimState) {
        this.updateLevelCompleteAnimations(dt);
        return;
      }
      const anim = this.titleAnimState;
      if (!anim || this.hudState.screen !== "title") return;
      anim.elapsed += dt;
      const t = anim.elapsed;
      if (anim.mistFar?.active) {
        anim.mistFar.tilePositionX += dt * 15;
        anim.mistFar.setAlpha(0.25 + Math.sin(t * 0.52) * 0.045);
      }
      if (anim.mistNear?.active) {
        anim.mistNear.tilePositionX -= dt * 9.5;
        anim.mistNear.setAlpha(0.17 + Math.cos(t * 0.41 + 1.2) * 0.038);
      }
      let blinkingWindowIdx = -1;
      let blinkDimAmount = 0;
      const wb = anim.windowBlink;
      if (anim.windowGlows.length > 0) {
        if (wb.active) {
          wb.cycleElapsed += dt;
          const u = import_phaser5.default.Math.Clamp(wb.cycleElapsed / wb.cycleDuration, 0, 1);
          if (u < 0.18) {
            blinkDimAmount = u / 0.18;
          } else if (u < 0.5) {
            blinkDimAmount = 1;
          } else if (u < 0.72) {
            blinkDimAmount = 1 - (u - 0.5) / 0.22;
          } else {
            blinkDimAmount = 0;
          }
          blinkingWindowIdx = wb.windowIdx;
          if (wb.cycleElapsed >= wb.cycleDuration) {
            wb.blinksRemaining -= 1;
            if (wb.blinksRemaining > 0) {
              wb.cycleElapsed = 0;
              wb.cycleDuration = import_phaser5.default.Math.FloatBetween(0.32, 0.44);
            } else {
              wb.active = false;
              wb.windowIdx = -1;
              wb.cooldown = import_phaser5.default.Math.FloatBetween(7, 20);
              blinkingWindowIdx = -1;
              blinkDimAmount = 0;
            }
          }
        } else {
          wb.cooldown -= dt;
          if (wb.cooldown <= 0) {
            const candidates = [];
            for (let i = 0; i < anim.windowGlows.length; i++) {
              if (anim.windowGlows[i].blinkable) candidates.push(i);
            }
            if (candidates.length > 0) {
              const filtered = candidates.length > 1 ? candidates.filter((idx) => idx !== wb.lastWindowIdx) : candidates;
              const picked = filtered[import_phaser5.default.Math.Between(0, filtered.length - 1)];
              wb.active = true;
              wb.windowIdx = picked;
              wb.lastWindowIdx = picked;
              wb.blinksRemaining = import_phaser5.default.Math.Between(2, 3);
              wb.cycleElapsed = 0;
              wb.cycleDuration = import_phaser5.default.Math.FloatBetween(0.32, 0.44);
            } else {
              wb.cooldown = import_phaser5.default.Math.FloatBetween(7, 20);
            }
          }
        }
      }
      for (let i = 0; i < anim.windowGlows.length; i++) {
        const w = anim.windowGlows[i];
        if (!w.img.active) continue;
        const flicker = 0.5 + 0.3 * Math.sin(t * w.speed1 + w.phase) + 0.2 * Math.sin(t * w.speed2 + w.phase * 2.1);
        const dim = i === blinkingWindowIdx ? blinkDimAmount : 0;
        const litFactor = 1 - dim * 0.92;
        w.img.setAlpha(w.baseAlpha * (0.68 + flicker * 0.52) * litFactor);
        const sc = w.baseScale * (0.9 + flicker * 0.2) * (1 - dim * 0.3);
        w.img.setScale(sc);
        if (w.dimOverlay?.active) {
          w.dimOverlay.setAlpha(dim * 0.88);
        }
      }
      const sw = anim.swordSheen;
      if (anim.swordSheenImg?.active) {
        if (sw.active) {
          sw.elapsed += dt;
          const rawP = import_phaser5.default.Math.Clamp(sw.elapsed / sw.duration, 0, 1);
          const easedP = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
          const sheenEnv = Math.sin(rawP * Math.PI);
          this.updateSwordSheenTexture(easedP);
          anim.swordSheenImg.setVisible(true);
          anim.swordSheenImg.setAlpha(0.88 * sheenEnv);
          if (!sw.flashTriggered && rawP >= 0.84) {
            sw.flashTriggered = true;
            anim.swordFlash.active = true;
            anim.swordFlash.elapsed = 0;
          }
          if (sw.elapsed >= sw.duration) {
            sw.active = false;
            sw.elapsed = 0;
            sw.cooldown = import_phaser5.default.Math.FloatBetween(4, 10);
            anim.swordSheenImg.setVisible(false);
          }
        } else {
          if (anim.swordSheenImg.visible) {
            anim.swordSheenImg.setVisible(false);
          }
          sw.cooldown -= dt;
          if (sw.cooldown <= 0) {
            sw.active = true;
            sw.elapsed = 0;
            sw.flashTriggered = false;
          }
        }
      }
      const sf = anim.swordFlash;
      if (anim.swordFlashImg?.active) {
        if (sf.active) {
          sf.elapsed += dt;
          const u = import_phaser5.default.Math.Clamp(sf.elapsed / sf.duration, 0, 1);
          const intensity = u < 0.24 ? Math.sin(u / 0.24 * Math.PI * 0.5) : Math.pow(Math.cos((u - 0.24) / 0.76 * Math.PI * 0.5), 1.5);
          anim.swordFlashImg.setVisible(true);
          anim.swordFlashImg.setAlpha(intensity * 0.98);
          anim.swordFlashImg.setScale(anim.swordFlashBaseScale * (0.2 + intensity * 0.95));
          anim.swordFlashImg.setAngle(u * 54);
          if (sf.elapsed >= sf.duration) {
            sf.active = false;
            anim.swordFlashImg.setVisible(false);
          }
        } else if (anim.swordFlashImg.visible) {
          anim.swordFlashImg.setVisible(false);
        }
      }
      if (anim.logoContainer?.active) {
        const ls = anim.logoSheen;
        let sheenEnv = 0;
        if (anim.logoSheenImg?.active) {
          if (ls.active) {
            ls.elapsed += dt;
            const rawP = import_phaser5.default.Math.Clamp(ls.elapsed / ls.duration, 0, 1);
            const easedP = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
            sheenEnv = Math.sin(rawP * Math.PI);
            this.updateLogoSheenTexture(easedP);
            anim.logoSheenImg.setVisible(true);
            anim.logoSheenImg.setAlpha(0.76 * sheenEnv);
            if (ls.elapsed >= ls.duration) {
              ls.active = false;
              ls.elapsed = 0;
              ls.cooldown = import_phaser5.default.Math.FloatBetween(4, 10);
              anim.logoSheenImg.setVisible(false);
              sheenEnv = 0;
            }
          } else {
            if (anim.logoSheenImg.visible) {
              anim.logoSheenImg.setVisible(false);
            }
            ls.cooldown -= dt;
            if (ls.cooldown <= 0) {
              ls.active = true;
              ls.elapsed = 0;
            }
          }
        }
        if (anim.logoGlow?.active) {
          anim.logoGlow.setAlpha(0.11 + sheenEnv * 0.24);
        }
        if (anim.logoSparkles.length > 0) {
          anim.logoSparkleCooldown -= dt;
          if (anim.logoSparkleCooldown <= 0) {
            const idleIndices = [];
            for (let i = 0; i < anim.logoSparkles.length; i++) {
              if (!anim.logoSparkles[i].active) idleIndices.push(i);
            }
            if (idleIndices.length > 0) {
              const filtered = idleIndices.length > 1 ? idleIndices.filter((idx) => idx !== anim.lastLogoSparkleIdx) : idleIndices;
              const picked = filtered[import_phaser5.default.Math.Between(0, filtered.length - 1)];
              const sp = anim.logoSparkles[picked];
              sp.active = true;
              sp.elapsed = 0;
              anim.lastLogoSparkleIdx = picked;
            }
            anim.logoSparkleCooldown = import_phaser5.default.Math.FloatBetween(3, 7);
          }
          for (const sp of anim.logoSparkles) {
            if (!sp.img.active) continue;
            if (sp.active) {
              sp.elapsed += dt;
              const u = import_phaser5.default.Math.Clamp(sp.elapsed / sp.duration, 0, 1);
              const intensity = u < 0.26 ? Math.sin(u / 0.26 * Math.PI * 0.5) : Math.pow(Math.cos((u - 0.26) / 0.74 * Math.PI * 0.5), 1.55);
              sp.img.setVisible(true);
              sp.img.setAlpha(intensity * 0.98);
              sp.img.setScale(sp.baseScale * (0.18 + intensity * 0.98));
              sp.img.setAngle(sp.rotDir * u * 52);
              if (sp.elapsed >= sp.duration) {
                sp.active = false;
                sp.img.setVisible(false);
              }
            } else if (sp.img.visible) {
              sp.img.setVisible(false);
            }
          }
        }
      }
      for (const f of anim.fireflies) {
        if (!f.img.active) continue;
        f.y -= f.vy * dt;
        if (f.y < f.minY) {
          f.y = f.maxY;
          f.baseX = (f.baseX + anim.vw * 0.37) % Math.max(1, anim.vw * 0.92) + anim.vw * 0.04;
        }
        f.x = f.baseX + Math.sin(t * f.swaySpeed + f.phase) * f.swayAmp;
        const pulse = 0.5 + 0.5 * Math.sin(t * f.pulseSpeed + f.pulsePhase);
        const edgeFadeTop = import_phaser5.default.Math.Clamp((f.y - f.minY) / 48, 0, 1);
        const edgeFadeBot = import_phaser5.default.Math.Clamp((f.maxY - f.y) / 48, 0, 1);
        const edgeFade = Math.min(edgeFadeTop, edgeFadeBot);
        f.img.setPosition(f.x, f.y);
        f.img.setAlpha(f.maxAlpha * (0.28 + pulse * 0.72) * edgeFade);
        f.img.setScale(f.baseScale * (0.78 + pulse * 0.34));
      }
      if (anim.playBtn?.active && anim.playGlow?.active) {
        const hovered = Boolean(anim.playBtn.getData("hovered"));
        const pressed = Boolean(anim.playBtn.getData("pressed"));
        const playPulse = 0.5 + 0.5 * Math.sin(t * 3.05);
        if (hovered) {
          anim.playGlow.setAlpha(0.7);
          anim.playGlow.setDisplaySize(anim.playGlowBaseW * 1.09, anim.playGlowBaseH * 1.12);
        } else if (pressed) {
          anim.playGlow.setAlpha(0.35);
          anim.playGlow.setDisplaySize(anim.playGlowBaseW * 0.96, anim.playGlowBaseH * 0.96);
        } else {
          anim.playGlow.setAlpha(0.26 + playPulse * 0.46);
          const gScale = 0.96 + playPulse * 0.13;
          anim.playGlow.setDisplaySize(anim.playGlowBaseW * gScale, anim.playGlowBaseH * gScale);
          const btnIdleScale = 0.985 + playPulse * 0.065;
          if (!this.tweens.isTweening(anim.playBtn)) {
            anim.playBtn.setScale(btnIdleScale);
          }
        }
      }
    }
    updateSwordSheenTexture(progress) {
      const sheenTex = this.textures.exists("title_sword_sheen") ? this.textures.get("title_sword_sheen") : void 0;
      if (!sheenTex || typeof sheenTex.getContext !== "function") return;
      const w = 256;
      const h = 128;
      const ctx = sheenTex.getContext();
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(8, 96);
      ctx.lineTo(207, 3);
      ctx.lineTo(252, 7);
      ctx.lineTo(218, 53);
      ctx.lineTo(22, 124);
      ctx.closePath();
      ctx.clip();
      const bandX = -48 + progress * (w + 96);
      const bandY = h * 0.78 - progress * (h * 0.56);
      ctx.translate(bandX, bandY);
      ctx.rotate(0.45);
      const mainHalfW = 28;
      const mainGrad = ctx.createLinearGradient(-mainHalfW, 0, mainHalfW, 0);
      mainGrad.addColorStop(0, "rgba(220, 248, 255, 0)");
      mainGrad.addColorStop(0.3, "rgba(235, 252, 255, 0.45)");
      mainGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.98)");
      mainGrad.addColorStop(0.7, "rgba(235, 252, 255, 0.45)");
      mainGrad.addColorStop(1, "rgba(220, 248, 255, 0)");
      ctx.fillStyle = mainGrad;
      ctx.fillRect(-mainHalfW, -h * 1.4, mainHalfW * 2, h * 2.8);
      const trailOffset = -30;
      const trailHalfW = 7;
      const trailGrad = ctx.createLinearGradient(
        trailOffset - trailHalfW,
        0,
        trailOffset + trailHalfW,
        0
      );
      trailGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      trailGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.65)");
      trailGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = trailGrad;
      ctx.fillRect(trailOffset - trailHalfW, -h * 1.4, trailHalfW * 2, h * 2.8);
      ctx.restore();
      sheenTex.refresh();
    }
    updateLogoSheenTexture(progress) {
      const sheenTex = this.textures.exists("title_logo_sheen") ? this.textures.get("title_logo_sheen") : void 0;
      if (!sheenTex || typeof sheenTex.getContext !== "function") return;
      const logoSrc = this.textures.exists("title_logo") ? this.textures.get("title_logo").getSourceImage() : void 0;
      if (!logoSrc) return;
      const size = 256;
      const ctx = sheenTex.getContext();
      ctx.clearRect(0, 0, size, size);
      const bandCenterX = -84 + progress * (size + 168);
      ctx.save();
      ctx.translate(bandCenterX, size * 0.5);
      ctx.rotate(0.42);
      const mainHalfW = 40;
      const mainGrad = ctx.createLinearGradient(-mainHalfW, 0, mainHalfW, 0);
      mainGrad.addColorStop(0, "rgba(255, 250, 210, 0)");
      mainGrad.addColorStop(0.28, "rgba(255, 250, 214, 0.36)");
      mainGrad.addColorStop(0.5, "rgba(255, 255, 248, 0.92)");
      mainGrad.addColorStop(0.72, "rgba(255, 250, 214, 0.36)");
      mainGrad.addColorStop(1, "rgba(255, 250, 210, 0)");
      ctx.fillStyle = mainGrad;
      ctx.fillRect(-mainHalfW, -size, mainHalfW * 2, size * 2);
      const trailOffset = -46;
      const trailHalfW = 11;
      const trailGrad = ctx.createLinearGradient(
        trailOffset - trailHalfW,
        0,
        trailOffset + trailHalfW,
        0
      );
      trailGrad.addColorStop(0, "rgba(255, 255, 245, 0)");
      trailGrad.addColorStop(0.5, "rgba(255, 255, 245, 0.58)");
      trailGrad.addColorStop(1, "rgba(255, 255, 245, 0)");
      ctx.fillStyle = trailGrad;
      ctx.fillRect(trailOffset - trailHalfW, -size, trailHalfW * 2, size * 2);
      ctx.restore();
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(logoSrc, 0, 0, size, size);
      ctx.globalCompositeOperation = "source-over";
      sheenTex.refresh();
    }
    ensureLevelCompleteEffectTextures() {
      if (!this.textures.exists("lc_confetti_rect")) {
        const tex = this.textures.createCanvas("lc_confetti_rect", 24, 14);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 24, 14);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(2, 2, 20, 10, 3);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.fillRect(3, 3, 18, 3);
          tex.refresh();
          tex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("lc_tinsel_strip")) {
        const tex = this.textures.createCanvas("lc_tinsel_strip", 24, 72);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 24, 72);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(12, 4);
          ctx.bezierCurveTo(21, 16, 3, 28, 12, 38);
          ctx.bezierCurveTo(21, 48, 3, 58, 12, 68);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255,0.92)";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(11, 5);
          ctx.bezierCurveTo(19, 16, 4, 28, 11, 38);
          ctx.bezierCurveTo(19, 48, 4, 58, 11, 67);
          ctx.stroke();
          tex.refresh();
          tex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
        }
      }
      for (let i = 0; i < 3; i++) {
        const key = `lc_star_sheen_${i}`;
        if (!this.textures.exists(key)) {
          const tex = this.textures.createCanvas(key, 128, 128);
          if (tex) {
            tex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
          }
        }
      }
    }
    updateLevelCompleteStarSheenTexture(texKey, progress) {
      const sheenTex = this.textures.exists(texKey) ? this.textures.get(texKey) : void 0;
      if (!sheenTex || typeof sheenTex.getContext !== "function") return;
      const starSrc = this.textures.exists("lc_star_gold") ? this.textures.get("lc_star_gold").getSourceImage() : void 0;
      if (!starSrc) return;
      const size = 128;
      const ctx = sheenTex.getContext();
      ctx.clearRect(0, 0, size, size);
      const bandCenterX = -46 + progress * (size + 92);
      ctx.save();
      ctx.translate(bandCenterX, size * 0.5);
      ctx.rotate(0.45);
      const mainHalfW = 24;
      const mainGrad = ctx.createLinearGradient(-mainHalfW, 0, mainHalfW, 0);
      mainGrad.addColorStop(0, "rgba(255, 250, 210, 0)");
      mainGrad.addColorStop(0.28, "rgba(255, 250, 214, 0.45)");
      mainGrad.addColorStop(0.5, "rgba(255, 255, 250, 0.96)");
      mainGrad.addColorStop(0.72, "rgba(255, 250, 214, 0.45)");
      mainGrad.addColorStop(1, "rgba(255, 250, 210, 0)");
      ctx.fillStyle = mainGrad;
      ctx.fillRect(-mainHalfW, -size, mainHalfW * 2, size * 2);
      const trailOffset = -26;
      const trailHalfW = 7;
      const trailGrad = ctx.createLinearGradient(
        trailOffset - trailHalfW,
        0,
        trailOffset + trailHalfW,
        0
      );
      trailGrad.addColorStop(0, "rgba(255, 255, 245, 0)");
      trailGrad.addColorStop(0.5, "rgba(255, 255, 245, 0.65)");
      trailGrad.addColorStop(1, "rgba(255, 255, 245, 0)");
      ctx.fillStyle = trailGrad;
      ctx.fillRect(trailOffset - trailHalfW, -size, trailHalfW * 2, size * 2);
      ctx.restore();
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(starSrc, 0, 0, size, size);
      ctx.globalCompositeOperation = "source-over";
      sheenTex.refresh();
    }
    updateLevelCompleteAnimations(dt) {
      const anim = this.levelCompleteAnimState;
      if (!anim) return;
      anim.elapsed += dt;
      const t = anim.elapsed;
      for (const c of anim.confetti) {
        if (!c.img.active) continue;
        c.y += c.vy * dt;
        c.x += c.vx * dt;
        if (c.y > anim.vh + 32) {
          c.y = -import_phaser5.default.Math.FloatBetween(18, 90);
          c.x = import_phaser5.default.Math.FloatBetween(0, anim.vw);
        }
        if (c.x < -30) c.x = anim.vw + 24;
        if (c.x > anim.vw + 30) c.x = -24;
        const drawX = c.x + Math.sin(t * c.swaySpeed + c.phase) * c.swayAmp;
        const flip = Math.cos(t * c.flipSpeed + c.flipPhase);
        c.img.setPosition(drawX, c.y);
        c.img.setAngle(c.img.angle + c.rotSpeed * dt);
        c.img.setScale(c.baseScaleX, c.baseScaleY * (0.18 + Math.abs(flip) * 0.82));
      }
      for (const ts of anim.tinsel) {
        if (!ts.img.active) continue;
        ts.y += ts.vy * dt;
        if (ts.y > anim.vh + 64) {
          ts.y = -import_phaser5.default.Math.FloatBetween(40, 140);
          ts.x = import_phaser5.default.Math.FloatBetween(0, anim.vw);
        }
        const drawX = ts.x + Math.sin(t * ts.swaySpeed + ts.phase) * ts.swayAmp;
        const swayAngle = Math.sin(t * ts.rotSpeed + ts.phase) * ts.rotAmp;
        const shimmer = 0.62 + 0.38 * Math.sin(t * ts.shimmerSpeed + ts.phase * 1.7);
        ts.img.setPosition(drawX, ts.y);
        ts.img.setAngle(swayAngle);
        ts.img.setAlpha(ts.baseAlpha * shimmer);
      }
      for (const st of anim.stars) {
        if (!st.ready) continue;
        if (st.sheenImg?.active) {
          if (st.sheenActive) {
            st.sheenElapsed += dt;
            const rawP = import_phaser5.default.Math.Clamp(st.sheenElapsed / st.sheenDuration, 0, 1);
            const easedP = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
            const sheenEnv = Math.sin(rawP * Math.PI);
            this.updateLevelCompleteStarSheenTexture(st.sheenTexKey, easedP);
            st.sheenImg.setVisible(true);
            st.sheenImg.setAlpha(0.84 * sheenEnv);
            if (st.sheenElapsed >= st.sheenDuration) {
              st.sheenActive = false;
              st.sheenElapsed = 0;
              st.sheenCooldown = import_phaser5.default.Math.FloatBetween(2.8, 5.8);
              st.sheenImg.setVisible(false);
            }
          } else {
            if (st.sheenImg.visible) {
              st.sheenImg.setVisible(false);
            }
            st.sheenCooldown -= dt;
            if (st.sheenCooldown <= 0) {
              st.sheenActive = true;
              st.sheenElapsed = 0;
            }
          }
        }
        if (st.sparkles.length > 0) {
          st.sparkleCooldown -= dt;
          if (st.sparkleCooldown <= 0) {
            const idleIndices = [];
            for (let i = 0; i < st.sparkles.length; i++) {
              if (!st.sparkles[i].active) idleIndices.push(i);
            }
            if (idleIndices.length > 0) {
              const filtered = idleIndices.length > 1 ? idleIndices.filter((idx) => idx !== st.lastSparkleIdx) : idleIndices;
              const picked = filtered[import_phaser5.default.Math.Between(0, filtered.length - 1)];
              const sp = st.sparkles[picked];
              sp.active = true;
              sp.elapsed = 0;
              st.lastSparkleIdx = picked;
            }
            st.sparkleCooldown = import_phaser5.default.Math.FloatBetween(1.4, 3.4);
          }
          for (const sp of st.sparkles) {
            if (!sp.img.active) continue;
            if (sp.active) {
              sp.elapsed += dt;
              const u = import_phaser5.default.Math.Clamp(sp.elapsed / sp.duration, 0, 1);
              const intensity = u < 0.26 ? Math.sin(u / 0.26 * Math.PI * 0.5) : Math.pow(Math.cos((u - 0.26) / 0.74 * Math.PI * 0.5), 1.55);
              sp.img.setVisible(true);
              sp.img.setAlpha(intensity * 0.98);
              sp.img.setScale(sp.baseScale * (0.2 + intensity * 0.96));
              sp.img.setAngle(sp.rotDir * u * 54);
              if (sp.elapsed >= sp.duration) {
                sp.active = false;
                sp.img.setVisible(false);
              }
            } else if (sp.img.visible) {
              sp.img.setVisible(false);
            }
          }
        }
      }
    }
    preloadExtraEpisodeBosses() {
      let queued = 0;
      const storiesAssets = [
        ["stories_bg", "assets/backgrounds/stories_bg.png"],
        ["stories_table", "assets/backgrounds/stories_table.png"],
        ["story_orb_locked", "assets/ui/story_orb_locked.png"],
        ["story_orb_unlocked", "assets/ui/story_orb_unlocked.png"],
        ["cutscene_hero_serious", "assets/sprites/cutscene_hero_serious.png"],
        ["cutscene_hero_hurt", "assets/sprites/cutscene_hero_hurt.png"],
        ["cutscene_bush", "assets/sprites/cutscene_bush.png"]
      ];
      const storiesKeys = new Set(storiesAssets.map(([k]) => k));
      for (const [key, path] of storiesAssets) {
        if (!this.textures.exists(key)) {
          this.load.image(key, path);
          queued++;
        }
      }
      for (const pose of LEVEL_COMPLETE_POSES) {
        if (!this.textures.exists(pose.key)) {
          this.load.image(pose.key, pose.path);
          queued++;
        }
      }
      if (!this.textures.exists("lc_boss_victory_en")) {
        this.load.image("lc_boss_victory_en", "assets/ui/lc_boss_victory_en.png");
        queued++;
      }
      for (const pose of BOSS_DEFEAT_POSES) {
        if (!this.textures.exists(pose.key)) {
          this.load.image(pose.key, pose.path);
          queued++;
        }
      }
      for (const pose of LEVEL_FAIL_POSES) {
        if (!this.textures.exists(pose.key)) {
          this.load.image(pose.key, pose.path);
          queued++;
        }
      }
      for (let i = 2; i <= 8; i++) {
        const bgKey = `bg_level_${i}`;
        if (!this.textures.exists(bgKey)) {
          this.load.image(bgKey, `assets/backgrounds/${bgKey}.jpg`);
          queued++;
        }
      }
      for (let ep = 2; ep <= EPISODE_COUNT; ep++) {
        const normalKey = `selector_boss_ep${ep}`;
        const defeatedKey = `selector_boss_ep${ep}_defeated`;
        if (!this.textures.exists(normalKey)) {
          this.load.image(normalKey, `assets/ui/${normalKey}.png`);
          queued++;
        }
        if (!this.textures.exists(defeatedKey)) {
          this.load.image(defeatedKey, `assets/ui/${defeatedKey}.png`);
          queued++;
        }
      }
      if (queued === 0) return;
      const onFileComplete = (key) => {
        if (this.textures.exists(key)) {
          this.textures.get(key).setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
        }
        if (key.startsWith("selector_boss_ep") && (this.hudState.screen === "selector" || this.hudState.screen === "level_clear")) {
          this.renderOverlay();
        } else if ((key.startsWith("lc_blazzy_pose_") || key.startsWith("lc_boss_defeat_pose_") || key === "lc_boss_victory_en") && this.hudState.screen === "level_clear") {
          this.renderOverlay();
        } else if (key.startsWith("lf_blazzy_pose_") && this.hudState.screen === "gameover") {
          this.renderOverlay();
        } else if (storiesKeys.has(key) && this.hudState.screen === "stories" && !this.storiesController?.isPlayingCutscene()) {
          this.renderOverlay();
        }
      };
      this.load.on("filecomplete-image", onFileComplete);
      this.load.once("complete", () => {
        this.load.off("filecomplete-image", onFileComplete);
        if (this.hudState.screen === "selector" || this.hudState.screen === "level_clear" || this.hudState.screen === "gameover") {
          this.renderOverlay();
        } else if (this.hudState.screen === "stories" && !this.storiesController?.isPlayingCutscene()) {
          this.renderOverlay();
        }
      });
      this.load.start();
    }
    getOverlayTitleFontPx(vw, vh) {
      return Math.round(import_phaser5.default.Math.Clamp(Math.min(vw, vh) * 0.092, 34, 60));
    }
    createLevelIntro() {
      this.levelIntroDim = this.add.rectangle(0, 0, 1280, 720, SCREEN_DIM_COLOR, 1).setOrigin(0.5, 0.5).setAlpha(0).setVisible(false).setDepth(178);
      this.levelIntroContainer = this.add.container(0, 0).setDepth(180).setVisible(false);
      this.levelIntroLine1 = this.add.text(0, -24, "", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "30px",
        color: "#ffe885",
        stroke: "#152820",
        strokeThickness: 6,
        align: "center",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setShadow(0, 3, "rgba(0, 0, 0, 0.55)", 6, false, true);
      this.levelIntroLine2 = this.add.text(0, 26, "", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "44px",
        color: "#fffdf2",
        stroke: "#152820",
        strokeThickness: 7,
        align: "center",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setShadow(0, 4, "rgba(0, 0, 0, 0.6)", 8, false, true);
      this.levelIntroContainer.add([this.levelIntroLine1, this.levelIntroLine2]);
    }
    getScaledSfxVolume(baseVolume) {
      const sfxVol = this.hudState.sfxVolume ?? 0.15;
      if (sfxVol <= 1e-3) return 0;
      return import_phaser5.default.Math.Clamp(baseVolume * (sfxVol / 0.5), 0, 1);
    }
    playUiSfx(key, volume = 0.5) {
      gameBus.emit("ui:unlock-audio");
      const eff = this.getScaledSfxVolume(volume);
      if (!this.hudState.muted && eff > 1e-3 && this.cache.audio.exists(key)) {
        try {
          this.sound.play(key, { volume: eff });
        } catch {
        }
      }
    }
    createTopHud() {
      this.leftPlate = this.add.nineslice(0, 0, "hud_pill_outer", void 0, 538, 82, 41, 41, 0, 0).setOrigin(0, 0.5);
      this.heartSlot = this.add.nineslice(0, 0, "hud_pill_slot", void 0, 94, 48, 22, 22, 0, 0).setOrigin(0, 0.5);
      this.starSlot = this.add.nineslice(0, 0, "hud_pill_slot", void 0, 121, 48, 22, 22, 0, 0).setOrigin(0, 0.5);
      this.coinSlot = this.add.nineslice(0, 0, "hud_pill_slot", void 0, 122, 48, 22, 22, 0, 0).setOrigin(0, 0.5);
      this.keySlot = this.add.nineslice(0, 0, "hud_pill_slot", void 0, 54, 48, 22, 22, 0, 0).setOrigin(0, 0.5).setVisible(false);
      const hudNumStyle = {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "18px",
        color: "#ffffff"
      };
      this.heartIcon = this.add.image(0, 0, "hud_heart").setOrigin(0.5, 0.5);
      this.livesText = this.add.text(0, 0, "3", hudNumStyle).setOrigin(0.5, 0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.35)", 2, false, true);
      this.starIcon = this.add.image(0, 0, "hud_star").setOrigin(0.5, 0.5);
      this.starsText = this.add.text(0, 0, "0/3", hudNumStyle).setOrigin(0.5, 0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.35)", 2, false, true);
      this.coinIcon = this.add.image(0, 0, "hud_coin").setOrigin(0.5, 0.5);
      this.coinsText = this.add.text(0, 0, "0", hudNumStyle).setOrigin(0.5, 0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.35)", 2, false, true);
      this.keyBadgeIcon = this.add.image(0, 0, "hud_key_empty").setOrigin(0.5, 0.5);
      this.heartCheatZone = this.createCheatZone("heart");
      this.starCheatZone = this.createCheatZone("star");
      this.coinCheatZone = this.createCheatZone("coin");
      this.bossBarContainer = this.add.container(0, 0).setVisible(false);
      this.bossBarPlate = this.add.nineslice(0, 0, "hud_pill_outer", void 0, 320, 82, 41, 41, 0, 0).setOrigin(0, 0.5);
      this.bossBarFill = this.add.graphics();
      this.bossNameText = this.add.text(0, 0, "Thunderhorn", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "16px",
        color: "#2d3b44"
      }).setOrigin(0, 0.5);
      this.bossBarContainer.add([
        this.bossBarPlate,
        this.bossBarFill,
        this.bossNameText
      ]);
      this.settingsBtn = this.createCircleIconButton(() => gameBus.emit("ui:open-level-settings"));
      this.hudContainer.add([
        this.leftPlate,
        this.heartSlot,
        this.starSlot,
        this.coinSlot,
        this.keySlot,
        this.heartIcon,
        this.livesText,
        this.starIcon,
        this.starsText,
        this.coinIcon,
        this.coinsText,
        this.keyBadgeIcon,
        this.heartCheatZone,
        this.starCheatZone,
        this.coinCheatZone,
        this.bossBarContainer,
        this.settingsBtn
      ]);
    }
    createCheatZone(kind) {
      const zone = this.add.zone(0, 0, 48, 42).setOrigin(0.5, 0.5);
      zone.setInteractive({ useHandCursor: true });
      zone.on("pointerdown", (pointer) => {
        if (this.hudState.screen !== "playing") return;
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 300);
        this.startCheatPress(kind, pointer.id);
      });
      zone.on("pointerout", (pointer) => {
        if (this.activeCheat && this.activeCheat.pointerId === pointer.id) {
          this.cancelActiveCheat();
        }
      });
      return zone;
    }
    getCheatIcon(kind) {
      if (kind === "heart") return this.heartIcon;
      if (kind === "star") return this.starIcon;
      return this.coinIcon;
    }
    pulseCheatIcon(kind, grow) {
      const icon = this.getCheatIcon(kind);
      if (!icon?.active) return;
      this.tweens.killTweensOf(icon);
      const baseScale = icon.getData("baseScale") || icon.scaleX || 0.34;
      const mult = grow ? 1.28 : 0.84;
      icon.setScale(baseScale);
      this.tweens.add({
        targets: icon,
        scaleX: baseScale * mult,
        scaleY: baseScale * mult,
        duration: 95,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    startCheatPress(kind, pointerId) {
      this.cancelActiveCheat();
      this.activeCheat = { kind, pointerId, heldTriggered: false };
      const icon = this.getCheatIcon(kind);
      if (icon?.active) {
        const baseScale = icon.getData("baseScale") || icon.scaleX || 0.34;
        this.tweens.killTweensOf(icon);
        icon.setScale(baseScale * 0.88);
      }
      const negDelta = kind === "coin" ? -10 : -1;
      this.cheatHoldTimer = this.time.delayedCall(400, () => {
        if (!this.activeCheat || this.activeCheat.kind !== kind || this.activeCheat.pointerId !== pointerId) {
          return;
        }
        if (this.hudState.screen !== "playing") {
          this.cancelActiveCheat();
          return;
        }
        this.activeCheat.heldTriggered = true;
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
        gameBus.emit("ui:cheat-delta", kind, negDelta);
        this.pulseCheatIcon(kind, false);
        this.cheatRepeatTimer = this.time.addEvent({
          delay: 180,
          loop: true,
          callback: () => {
            if (!this.activeCheat || this.activeCheat.kind !== kind || this.activeCheat.pointerId !== pointerId || this.hudState.screen !== "playing") {
              this.cancelActiveCheat();
              return;
            }
            this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
            gameBus.emit("ui:cheat-delta", kind, negDelta);
            this.pulseCheatIcon(kind, false);
          }
        });
      });
    }
    createCircleIconButton(onClick) {
      const c = this.add.container(0, 0);
      const img = this.add.image(0, 0, "hud_btn_settings").setOrigin(0.5, 0.5);
      this.settingsBtnImg = img;
      c.add([img]);
      c.setSize(this.topBtnSize, this.topBtnSize);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => {
        this.settingsBtnHovered = true;
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1.07, scaleY: 1.07, duration: 90, ease: "Quad.easeOut" });
        this.redrawCircleButtons();
      });
      c.on("pointerout", () => {
        this.settingsBtnHovered = false;
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: "Quad.easeOut" });
        this.redrawCircleButtons();
      });
      c.on("pointerdown", () => {
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
        this.tweens.killTweensOf(c);
        c.setScale(0.86);
        this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 130, ease: "Back.easeOut" });
        onClick();
      });
      return c;
    }
    redrawCircleButtons() {
      const drawSize = Math.round(this.topBtnSize * (112 / 71));
      if (this.settingsBtnImg?.active) {
        this.settingsBtnImg.setDisplaySize(drawSize, drawSize);
        if (this.settingsBtnHovered) {
          this.settingsBtnImg.setTint(16120831);
        } else {
          this.settingsBtnImg.clearTint();
        }
      }
    }
    createDesktopFireButton() {
      this.desktopFireContainer = this.add.container(0, 0).setVisible(false);
      this.desktopFireImg = this.add.image(0, 0, "touch_btn_fire").setOrigin(0.5, 0.5).setDisplaySize(this.desktopFireRadius * 2.08, this.desktopFireRadius * 2.08);
      this.desktopFireGfx = this.add.graphics();
      this.desktopFireLabel = this.add.text(0, 0, "", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "18px",
        color: "#ffffff"
      }).setOrigin(0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.45)", 3, false, true);
      const hit = this.add.circle(0, 0, this.desktopFireRadius, 0, 0);
      this.desktopFireContainer.add([
        hit,
        this.desktopFireImg,
        this.desktopFireGfx,
        this.desktopFireLabel
      ]);
      this.desktopFireContainer.setSize(this.desktopFireRadius * 2, this.desktopFireRadius * 2);
      this.desktopFireContainer.setInteractive({ useHandCursor: true });
      this.desktopFireContainer.on("pointerdown", () => {
        if (this.hudState.screen === "playing" && this.hudState.flameCooldown <= 0 && performance.now() >= this.touchInputBlockUntil) {
          gameBus.emit("ui:fire-flame");
        }
      });
      this.hudContainer.add(this.desktopFireContainer);
    }
    makePillButton(w, h, labelStr, onClick, fill = 2901816, border = 15254652) {
      const c = this.add.container(0, 0);
      const bg = this.add.graphics();
      const drawBg = (color) => {
        bg.clear();
        bg.fillStyle(1774092, 0.7);
        bg.fillRoundedRect(-w * 0.5 + 2, -h * 0.5 + 3, w, h, 8);
        bg.fillStyle(color, 0.96);
        bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
        bg.lineStyle(2, border, 1);
        bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
      };
      drawBg(fill);
      const lbl = this.add.text(0, 1, labelStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: w > 130 ? "19px" : "15px",
        color: "#fff9e6"
      }).setOrigin(0.5).setName("label");
      const hitRect = this.add.rectangle(0, 0, w, h, 0, 0);
      c.add([hitRect, bg, lbl]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => drawBg(import_phaser5.default.Display.Color.ValueToColor(fill).brighten(18).color));
      c.on("pointerout", () => drawBg(fill));
      c.on("pointerdown", () => {
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
        onClick();
      });
      return c;
    }
    detectTouchDevice() {
      if (typeof window === "undefined") return false;
      return "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0 || Boolean(window.matchMedia?.("(pointer: coarse)").matches);
    }
    createTouchControls() {
      this.touchZoneGfx = this.add.graphics();
      this.joyBaseImg = this.add.image(0, 0, "touch_dpad_base").setOrigin(0.5, 0.5);
      this.joyKnobImg = this.add.image(0, 0, "touch_dpad_knob").setOrigin(0.5, 0.5);
      this.fireBtnImg = this.add.image(0, 0, "touch_btn_fire").setOrigin(0.5, 0.5);
      this.fireCdGfx = this.add.graphics();
      this.jumpBtnImg = this.add.image(0, 0, "touch_btn_jump").setOrigin(0.5, 0.5);
      this.fireBtnLabel = this.add.text(0, 0, "", {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: "20px",
        color: "#ffffff",
        padding: { x: 4, y: 4 }
      }).setOrigin(0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.45)", 3, false, true);
      this.touchContainer.add([
        this.touchZoneGfx,
        this.joyBaseImg,
        this.joyKnobImg,
        this.fireBtnImg,
        this.fireCdGfx,
        this.jumpBtnImg,
        this.fireBtnLabel
      ]);
      this.touchContainer.setVisible(false);
    }
    mapTouchCoords(touch) {
      const canvas = this.game.canvas;
      if (!canvas) return { x: touch.clientX, y: touch.clientY };
      const rect = canvas.getBoundingClientRect();
      const { width: vw, height: vh } = getLogicalSize(this);
      const scaleX = vw / Math.max(1, rect.width);
      const scaleY = vh / Math.max(1, rect.height);
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY
      };
    }
    updateMoveFromKnob() {
      const dx = this.joyKnobX - this.joyOriginX;
      const deadzone = 8;
      if (Math.abs(dx) <= deadzone) {
        touchInputState.moveX = 0;
      } else {
        touchInputState.moveX = dx < 0 ? -1 : 1;
      }
    }
    syncActionButtons() {
      let fire = false;
      let jump = false;
      for (const action of this.actionPointers.values()) {
        if (action === "fire") fire = true;
        else jump = true;
      }
      touchInputState.flameDown = fire;
      touchInputState.jumpDown = jump;
    }
    onHudUpdate(state) {
      const prevScreen = this.hudState.screen;
      const prevLives = this.hudState.lives;
      const prevLevel = this.hudState.levelIndex;
      this.hudState = state;
      if (state.screen !== "playing") {
        this.clearAllTouchPointers();
        this.cancelActiveCheat();
        this.cancelLevelIntro();
      } else if (prevScreen !== "playing" || prevLevel !== state.levelIndex) {
        this.clearAllTouchPointers();
        this.cancelActiveCheat();
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      }
      if (!state.hasKey || state.screen === "selector" || state.screen === "title" || state.screen === "character" || prevLevel !== state.levelIndex) {
        this.cancelFlyingKey();
      }
      if (state.screen === "selector" || state.screen === "title" || state.screen === "settings" || state.screen === "character" || prevLevel !== state.levelIndex) {
        this.cancelFlyingCoins();
      }
      this.refreshHudValues(prevLives);
      this.relayout();
      if (prevScreen !== state.screen || state.screen !== "playing") {
        this.renderOverlay();
      }
    }
    onLevelIntro(levelId, episodeNum) {
      this.cancelLevelIntro();
      const epNum = episodeNum ?? this.hudState.episodeIndex + 1;
      const { line1, line2 } = getLevelIntroLines(levelId, this.hudState.language, epNum);
      this.levelIntroLine1.setText(line1);
      this.levelIntroLine2.setText(line2);
      this.levelIntroActive = true;
      const { width: vw, height: vh } = syncUiCamera(this);
      this.relayoutLevelIntro(vw, vh);
      this.levelIntroDim.setVisible(true).setAlpha(0);
      this.levelIntroContainer.setVisible(true).setScale(0.25).setAlpha(0);
      this.tweens.add({
        targets: this.levelIntroDim,
        alpha: SCREEN_DIM_ALPHA,
        duration: 280,
        ease: "Quad.easeOut"
      });
      this.tweens.add({
        targets: this.levelIntroContainer,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        duration: 360,
        ease: "Back.easeOut",
        onComplete: () => {
          if (!this.levelIntroActive) return;
          this.levelIntroHoldTimer = this.time.delayedCall(2e3, () => {
            if (!this.levelIntroActive) return;
            this.levelIntroHoldTimer = void 0;
            this.tweens.add({
              targets: this.levelIntroDim,
              alpha: 0,
              duration: 300,
              ease: "Quad.easeIn"
            });
            this.tweens.add({
              targets: this.levelIntroContainer,
              scaleX: 0.2,
              scaleY: 0.2,
              alpha: 0,
              duration: 320,
              ease: "Back.easeIn",
              onComplete: () => {
                this.cancelLevelIntro();
              }
            });
          });
        }
      });
    }
    cancelLevelIntro() {
      this.levelIntroActive = false;
      if (this.levelIntroHoldTimer) {
        this.levelIntroHoldTimer.remove(false);
        this.levelIntroHoldTimer = void 0;
      }
      if (this.levelIntroDim?.active) {
        this.tweens.killTweensOf(this.levelIntroDim);
        this.levelIntroDim.setAlpha(0).setVisible(false);
      }
      if (this.levelIntroContainer?.active) {
        this.tweens.killTweensOf(this.levelIntroContainer);
        this.levelIntroContainer.setAlpha(0).setScale(1).setVisible(false);
      }
    }
    relayoutLevelIntro(vw, vh) {
      if (!this.levelIntroDim?.active || !this.levelIntroContainer?.active) return;
      const titleFontPx = this.getOverlayTitleFontPx(vw, vh);
      const strokePx = Math.max(5, Math.round(titleFontPx * 0.16));
      this.levelIntroDim.setPosition(vw * 0.5, vh * 0.5).setSize(vw, vh);
      this.levelIntroContainer.setPosition(vw * 0.5, vh * 0.5);
      this.levelIntroLine1.setFontSize(`${titleFontPx}px`).setStroke("#152820", strokePx).setScale(1);
      this.levelIntroLine2.setFontSize(`${titleFontPx}px`).setStroke("#152820", strokePx).setScale(1);
      const maxW = Math.max(160, vw - 48);
      const scale1 = this.levelIntroLine1.width > maxW && this.levelIntroLine1.width > 0 ? maxW / this.levelIntroLine1.width : 1;
      const scale2 = this.levelIntroLine2.width > maxW && this.levelIntroLine2.width > 0 ? maxW / this.levelIntroLine2.width : 1;
      const uniformScale = Math.min(scale1, scale2);
      this.levelIntroLine1.setScale(uniformScale);
      this.levelIntroLine2.setScale(uniformScale);
      if (this.levelIntroLine2.text) {
        const l1H = this.levelIntroLine1.displayHeight;
        const l2H = this.levelIntroLine2.displayHeight;
        const spacing = Math.max(8, Math.round(titleFontPx * 0.12 * uniformScale));
        this.levelIntroLine1.setPosition(0, -(l2H + spacing) * 0.5);
        this.levelIntroLine2.setPosition(0, (l1H + spacing) * 0.5);
      } else {
        this.levelIntroLine1.setPosition(0, 0);
      }
    }
    onHudCooldown(remaining, max) {
      this.hudState.flameCooldown = remaining;
      this.hudState.flameCooldownMax = max;
      this.redrawDesktopFireButton();
      if (this.touchContainer?.visible) {
        this.redrawTouchControls();
      }
    }
    cancelFlyingKey() {
      if (this.flyingKeyImg) {
        this.tweens.killTweensOf(this.flyingKeyImg);
        this.flyingKeyImg.destroy();
        this.flyingKeyImg = void 0;
      }
      this.keyFlying = false;
    }
    cancelFlyingCoins() {
      for (const img of this.flyingCoinImgs) {
        if (img.active) {
          this.tweens.killTweensOf(img);
          img.destroy();
        }
      }
      this.flyingCoinImgs = [];
      this.pendingFlyCoins = 0;
    }
    syncKeyIconVisual() {
      if (!this.keyBadgeIcon?.active) return;
      const collected = this.hudState.hasKey && !this.keyFlying;
      const targetTex = collected ? "hud_key_gold" : "hud_key_empty";
      if (this.keyBadgeIcon.texture.key !== targetTex) {
        this.keyBadgeIcon.setTexture(targetTex);
      }
      this.keyBadgeIcon.setDisplaySize(this.keyDisplayW, this.keyDisplayH);
      this.keyBadgeIcon.setData("baseScale", this.keyBadgeIcon.scaleX);
      this.keyBadgeIcon.clearTint().setTintMode(import_phaser5.default.TintModes.MULTIPLY);
      this.keyBadgeIcon.setAlpha(1);
      if (this.keySlot?.active) {
        this.keySlot.setVisible(false);
      }
    }
    onKeyFly(startX, startY) {
      this.cancelFlyingKey();
      this.keyFlying = true;
      this.syncKeyIconVisual();
      const targetX = this.keyBadgeIcon.x;
      const targetY = this.keyBadgeIcon.y;
      const goldFrame = this.textures.getFrame("hud_key_gold");
      const targetScale = goldFrame && goldFrame.height > 0 ? this.keyDisplayH / goldFrame.height : this.keyDisplayH / 65;
      const flyKey = this.add.image(startX, startY, "hud_key_gold").setOrigin(0.5, 0.5).setScale(targetScale * 1.65).setDepth(250);
      this.flyingKeyImg = flyKey;
      this.tweens.add({
        targets: flyKey,
        x: targetX,
        y: targetY,
        scale: targetScale,
        angle: 360,
        duration: 520,
        ease: "Cubic.easeInOut",
        onComplete: () => {
          if (this.flyingKeyImg === flyKey) {
            flyKey.destroy();
            this.flyingKeyImg = void 0;
          }
          this.keyFlying = false;
          this.syncKeyIconVisual();
          if (this.keyBadgeIcon?.active) {
            this.tweens.killTweensOf(this.keyBadgeIcon);
            const baseScale = this.keyBadgeIcon.getData("baseScale") || targetScale;
            this.keyBadgeIcon.setScale(baseScale);
            this.tweens.add({
              targets: this.keyBadgeIcon,
              scaleX: baseScale * 1.28,
              scaleY: baseScale * 1.28,
              duration: 130,
              yoyo: true,
              ease: "Back.easeOut"
            });
          }
        }
      });
    }
    onCoinFly(startX, startY, amount) {
      if (!this.coinIcon?.active) return;
      const addAmt = Math.max(1, Math.floor(amount));
      this.pendingFlyCoins += addAmt;
      this.updateCoinsText();
      const targetX = this.coinIcon.x;
      const targetY = this.coinIcon.y;
      const targetScale = this.coinIcon.getData("baseScale") || this.coinIcon.scaleX || 0.1;
      const flyCoin = this.add.image(startX, startY, "hud_coin").setOrigin(0.5, 0.5).setScale(targetScale * 1.35).setDepth(250);
      this.flyingCoinImgs.push(flyCoin);
      this.tweens.add({
        targets: flyCoin,
        x: targetX,
        y: targetY,
        scale: targetScale,
        angle: 360,
        duration: 460,
        ease: "Cubic.easeInOut",
        onComplete: () => {
          this.flyingCoinImgs = this.flyingCoinImgs.filter((img) => img !== flyCoin);
          if (flyCoin.active) flyCoin.destroy();
          this.pendingFlyCoins = Math.max(0, this.pendingFlyCoins - addAmt);
          this.updateCoinsText();
          this.relayout();
          if (this.coinIcon?.active) {
            this.tweens.killTweensOf(this.coinIcon);
            const baseScale = this.coinIcon.getData("baseScale") || this.coinIcon.scaleX;
            this.coinIcon.setScale(baseScale);
            this.tweens.add({
              targets: this.coinIcon,
              scaleX: baseScale * 1.38,
              scaleY: baseScale * 1.38,
              duration: 120,
              yoyo: true,
              ease: "Back.easeOut"
            });
          }
        }
      });
    }
    updateCoinsText() {
      if (!this.coinsText?.active) return;
      const displayed = Math.max(0, this.hudState.coins - this.pendingFlyCoins);
      this.coinsText.setText(`${displayed}`);
    }
    onHudToast(message, color = "#fff6d1") {
      this.toastText.setText(message);
      this.toastText.setColor(color);
      this.toastText.setAlpha(1);
      this.tweens.killTweensOf(this.toastText);
      this.tweens.add({
        targets: this.toastText,
        alpha: 0,
        delay: 1600,
        duration: 500,
        ease: "Quad.easeOut"
      });
    }
    refreshHudValues(prevLives) {
      const s = this.hudState;
      const t = getTranslations(s.language);
      this.livesText.setText(`${s.lives}`);
      if (prevLives !== void 0 && s.lives !== prevLives && this.heartIcon?.active && !this.activeCheat) {
        this.tweens.killTweensOf(this.heartIcon);
        const baseScale = this.heartIcon.getData("baseScale") || this.heartIcon.scaleX || 0.5;
        this.heartIcon.setScale(baseScale);
        this.tweens.add({
          targets: this.heartIcon,
          scaleX: baseScale * 1.32,
          scaleY: baseScale * 1.32,
          duration: 120,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      }
      this.starsText.setText(`${s.starsCollected}/${s.starsTotal}`);
      this.updateCoinsText();
      this.bossNameText.setText(s.bossName ?? t.bossName);
      this.syncKeyIconVisual();
      this.redrawCircleButtons();
    }
    computeLevelUiScale(vw, vh) {
      return import_phaser5.default.Math.Clamp(Math.min(vh / 420, vw / 640), 1, 2.25);
    }
    relayout() {
      const { width: vw, height: vh } = syncUiCamera(this);
      const narrow = vw < 480;
      const compact = vw < 860;
      const targetUiScale = this.computeLevelUiScale(vw, vh);
      const margin = narrow ? 8 : compact ? 10 : Math.round(12 * Math.min(1.6, targetUiScale));
      const t = getTranslations(this.hudState.language);
      const showHud = this.hudState.screen !== "title" && this.hudState.screen !== "selector" && this.hudState.screen !== "settings" && this.hudState.screen !== "stories" && this.hudState.screen !== "character" && this.hudState.screen !== "paused" && this.hudState.screen !== "level_settings" && this.hudState.screen !== "level_clear" && this.hudState.screen !== "gameover";
      this.hudContainer.setVisible(showHud);
      const bossMax = this.hudState.bossMaxHp ?? 0;
      const bossHp = Math.max(0, this.hudState.bossHp ?? 0);
      const showBoss = showHud && bossMax > 0;
      this.bossBarContainer.setVisible(showBoss);
      const leftOffsetScale = Math.min(1.2, Math.max(1, targetUiScale * 0.72));
      const leftOffset = narrow ? 48 : Math.round((this.touchModeActive || compact ? 62 : 60) * leftOffsetScale);
      const rightMargin = margin;
      const availW = Math.max(120, vw - leftOffset - rightMargin);
      const OUTER_SRC_H = 82;
      const OUTER_VISUAL_MID_Y = 36;
      const OUTER_VISUAL_PAD_L = 7;
      const OUTER_VISUAL_PAD_R = 8;
      const SLOT_SRC_H = 48;
      const baseH = 56;
      const baseSlotH = 31;
      const baseFontPx = 18;
      const baseBossFontPx = 15;
      const baseHeartH = 30;
      const baseStarH = 33;
      const baseCoinH = 33;
      const baseKeyH = 32;
      const baseSlotGap = 10;
      const baseSlotPadR = 11;
      const baseKeySlotW = 38;
      const baseBtnGap = 10;
      const baseMinGroupGap = 12;
      const BOSS_SEGMENTS = 10;
      const baseBossPadX = 18;
      const baseBossNameGap = 10;
      const baseSegW = 16;
      const baseSegGap = 3;
      const baseTrackPad = 4;
      if (showBoss) {
        this.bossNameText.setText(this.hudState.bossName ?? t.bossName);
      }
      const measureRow = (scale) => {
        const fontPx = Math.max(8, Math.round(baseFontPx * scale * 10) / 10);
        const fontStr = `${fontPx}px`;
        this.livesText.setFontSize(fontStr);
        this.starsText.setFontSize(fontStr);
        this.coinsText.setFontSize(fontStr);
        const bossFontPx = Math.max(7.5, Math.round(baseBossFontPx * scale * 10) / 10);
        this.bossNameText.setFontSize(`${bossFontPx}px`).setScale(1);
        const lh2 = Math.max(24, Math.round(baseH * scale));
        const outerScale2 = lh2 / OUTER_SRC_H;
        const outerPadL = OUTER_VISUAL_PAD_L * outerScale2;
        const outerPadR = OUTER_VISUAL_PAD_R * outerScale2;
        const slotH = Math.max(13, Math.round(baseSlotH * scale));
        const heartH = Math.max(13, baseHeartH * scale);
        const heartW = heartH * (64 / 56);
        const starH = Math.max(14, baseStarH * scale);
        const starW = starH * (62 / 60);
        const coinH = Math.max(14, baseCoinH * scale);
        const coinW = coinH * (62 / 63);
        const keyH = Math.max(14, baseKeyH * scale);
        const keyW = keyH * (61 / 65);
        const slotGap = Math.max(4, baseSlotGap * scale);
        const slotPadR = Math.max(5, baseSlotPadR * scale);
        const btnGap = Math.max(4, Math.round(baseBtnGap * scale));
        const minGroupGap = Math.max(4, Math.round(baseMinGroupGap * scale));
        const livesTextW = Math.max(14 * scale, Math.ceil(this.livesText.width));
        const starsTextW = Math.max(28 * scale, Math.ceil(this.starsText.width));
        const coinsTextW = Math.max(22 * scale, Math.ceil(this.coinsText.width));
        const heartSlotW = Math.max(66 * scale, Math.ceil(heartW + 6 * scale + livesTextW + slotPadR));
        const starSlotW = Math.max(86 * scale, Math.ceil(starW + 6 * scale + starsTextW + slotPadR));
        const coinSlotW = Math.max(84 * scale, Math.ceil(coinW + 6 * scale + coinsTextW + slotPadR));
        const keySlotW = Math.max(24, Math.round(baseKeySlotW * scale));
        const lw2 = Math.ceil(
          outerPadL + slotGap + heartSlotW + slotGap + starSlotW + slotGap + coinSlotW + slotGap + keySlotW + slotGap + outerPadR
        );
        const bossPadX = Math.max(8, baseBossPadX * scale);
        const bossNameGap = Math.max(4, baseBossNameGap * scale);
        const segW = Math.max(5, baseSegW * scale);
        const segGap = Math.max(1.5, baseSegGap * scale);
        const trackPad = Math.max(2, baseTrackPad * scale);
        const bossNameW = showBoss ? Math.ceil(this.bossNameText.width) : 0;
        const trackInnerW = BOSS_SEGMENTS * segW + (BOSS_SEGMENTS - 1) * segGap;
        const trackW = trackInnerW + trackPad * 2;
        const bossW = showBoss ? Math.ceil(bossPadX + bossNameW + bossNameGap + trackW + bossPadX) : 0;
        const btnSize = Math.round(lh2 * 0.9);
        const rightW = btnSize;
        const totalW = showBoss ? lw2 + bossW + rightW + minGroupGap * 2 : lw2 + rightW + minGroupGap;
        return {
          scale,
          lh: lh2,
          outerScale: outerScale2,
          outerPadL,
          outerPadR,
          slotH,
          heartW,
          heartH,
          starW,
          starH,
          coinW,
          coinH,
          keyW,
          keyH,
          slotGap,
          slotPadR,
          btnGap,
          btnSize,
          minGroupGap,
          heartSlotW,
          starSlotW,
          coinSlotW,
          keySlotW,
          lw: lw2,
          bossPadX,
          bossNameGap,
          bossNameW,
          segW,
          segGap,
          trackPad,
          trackW,
          bossW,
          rightW,
          totalW
        };
      };
      let m = measureRow(targetUiScale);
      if (m.totalW > availW) {
        let hudScale2 = Math.max(0.32, targetUiScale * (availW / m.totalW));
        m = measureRow(hudScale2);
        if (m.totalW > availW) {
          hudScale2 = Math.max(0.28, hudScale2 * (availW / m.totalW) * 0.99);
          m = measureRow(hudScale2);
        }
      }
      const hudScale = m.scale;
      const lh = m.lh;
      this.topHudBottom = margin + lh;
      const midY = margin + lh * 0.5;
      const outerScale = m.outerScale;
      const contentY = midY + (OUTER_VISUAL_MID_Y - OUTER_SRC_H * 0.5) * outerScale;
      const slotScale = m.slotH / SLOT_SRC_H;
      const placeSlot = (slot, x, widthPx) => {
        const rawW = Math.max(48, Math.round(widthPx / slotScale));
        slot.setPosition(x, contentY);
        slot.setSize(rawW, SLOT_SRC_H);
        slot.setScale(slotScale);
      };
      let cursorX = leftOffset + m.outerPadL + m.slotGap;
      const heartSlotLeft = cursorX;
      const heartSlotInset = m.heartW * 0.42;
      placeSlot(this.heartSlot, heartSlotLeft + heartSlotInset, m.heartSlotW - heartSlotInset);
      const heartCx = heartSlotLeft + m.heartW * 0.5;
      this.heartIcon.setDisplaySize(m.heartW, m.heartH).setPosition(heartCx, contentY);
      this.heartIcon.setData("baseScale", this.heartIcon.scaleX);
      const livesAreaLeft = heartSlotLeft + m.heartW;
      const livesAreaRight = heartSlotLeft + m.heartSlotW - m.slotPadR * 0.45;
      this.livesText.setPosition((livesAreaLeft + livesAreaRight) * 0.5, contentY);
      cursorX += m.heartSlotW + m.slotGap;
      const starSlotLeft = cursorX;
      const starSlotInset = m.starW * 0.44;
      placeSlot(this.starSlot, starSlotLeft + starSlotInset, m.starSlotW - starSlotInset);
      const starIconShiftX = m.starW * 0.1;
      const starCx = starSlotLeft + m.starW * 0.5 + starIconShiftX;
      this.starIcon.setDisplaySize(m.starW, m.starH).setPosition(starCx, contentY);
      this.starIcon.setData("baseScale", this.starIcon.scaleX);
      const starsAreaLeft = starSlotLeft + m.starW + starIconShiftX * 0.5;
      const starsAreaRight = starSlotLeft + m.starSlotW - m.slotPadR * 0.45;
      this.starsText.setPosition((starsAreaLeft + starsAreaRight) * 0.5, contentY);
      cursorX += m.starSlotW + m.slotGap;
      const coinSlotLeft = cursorX;
      const coinSlotInset = m.coinW * 0.42;
      placeSlot(this.coinSlot, coinSlotLeft + coinSlotInset, m.coinSlotW - coinSlotInset);
      const coinCx = coinSlotLeft + m.coinW * 0.5;
      this.coinIcon.setDisplaySize(m.coinW, m.coinH).setPosition(coinCx, contentY);
      this.coinIcon.setData("baseScale", this.coinIcon.scaleX);
      const coinsAreaLeft = coinSlotLeft + m.coinW;
      const coinsAreaRight = coinSlotLeft + m.coinSlotW - m.slotPadR * 0.45;
      this.coinsText.setPosition((coinsAreaLeft + coinsAreaRight) * 0.5, contentY);
      cursorX += m.coinSlotW + m.slotGap;
      const keySlotLeft = cursorX;
      placeSlot(this.keySlot, keySlotLeft, m.keySlotW);
      const keyCx = keySlotLeft + m.keySlotW * 0.5;
      this.keyDisplayW = m.keyW;
      this.keyDisplayH = m.keyH;
      this.keyBadgeIcon.setPosition(keyCx, contentY);
      this.syncKeyIconVisual();
      cursorX += m.keySlotW + m.slotGap + m.outerPadR;
      const lw = Math.ceil(cursorX - leftOffset);
      this.leftPlate.setPosition(leftOffset, midY);
      this.leftPlate.setSize(Math.max(88, Math.round(lw / outerScale)), OUTER_SRC_H);
      this.leftPlate.setScale(outerScale);
      const zoneH = Math.max(32, lh + 6);
      const updateCheatZone = (zone, left, right) => {
        const zw = Math.max(28, Math.ceil(right - left));
        zone.setPosition((left + right) * 0.5, midY);
        zone.setSize(zw, zoneH);
        zone.input?.hitArea?.setSize?.(zw, zoneH);
      };
      updateCheatZone(this.heartCheatZone, heartSlotLeft - 4, heartSlotLeft + m.heartSlotW + 4);
      updateCheatZone(this.starCheatZone, starSlotLeft - 4, starSlotLeft + m.starSlotW + 4);
      updateCheatZone(this.coinCheatZone, coinSlotLeft - 4, coinSlotLeft + m.coinSlotW + 4);
      this.topBtnSize = m.btnSize;
      const rightX = vw - rightMargin;
      const settingsCx = rightX - this.topBtnSize * 0.5;
      const btnHitSize = Math.max(36, this.topBtnSize);
      this.settingsBtnX = settingsCx;
      this.settingsBtnY = contentY;
      this.settingsBtn.setPosition(settingsCx, contentY);
      this.settingsBtn.setSize(btnHitSize, btnHitSize);
      this.settingsBtn.input?.hitArea?.setSize?.(btnHitSize, btnHitSize);
      this.redrawCircleButtons();
      const toastY = showHud ? margin + lh + 10 : margin + 12;
      if (showBoss) {
        const freeLeft = leftOffset + lw;
        const freeRight = settingsCx - this.topBtnSize * 0.5;
        const maxBossAvail = Math.max(60, freeRight - freeLeft - m.minGroupGap * 2);
        const bossW = Math.min(m.bossW, maxBossAvail);
        const bossH = lh;
        const screenCenter = vw * 0.5;
        const comfortGap = Math.max(m.minGroupGap, Math.round(18 * hudScale));
        const canUseScreenCenter = screenCenter - bossW * 0.5 >= freeLeft + comfortGap && screenCenter + bossW * 0.5 <= freeRight - comfortGap;
        const bossCx = canUseScreenCenter ? screenCenter : (freeLeft + freeRight) * 0.5;
        const bossX = bossCx - bossW * 0.5;
        this.bossBarPlate.setPosition(bossX, midY);
        this.bossBarPlate.setSize(Math.max(80, Math.round(bossW / outerScale)), OUTER_SRC_H);
        this.bossBarPlate.setScale(outerScale);
        const nameX = bossX + m.bossPadX;
        this.bossNameText.setPosition(nameX, contentY);
        const trackX = nameX + m.bossNameW + m.bossNameGap;
        const trackW = Math.max(40, bossX + bossW - m.bossPadX - trackX);
        const trackH = Math.max(12, Math.round(bossH * 0.48));
        const trackY = contentY - trackH * 0.5;
        const trackRadius = Math.max(4, Math.round(trackH * 0.46));
        this.bossBarFill.clear();
        this.bossBarFill.fillStyle(4937825, 0.94);
        this.bossBarFill.fillRoundedRect(trackX, trackY, trackW, trackH, trackRadius);
        this.bossBarFill.lineStyle(Math.max(1, 1.2 * hudScale), 3489863, 0.7);
        this.bossBarFill.strokeRoundedRect(trackX, trackY, trackW, trackH, trackRadius);
        const innerPad = Math.max(2, Math.round(3 * hudScale));
        const segGap = Math.max(1.5, 2.6 * hudScale);
        const usableW = Math.max(20, trackW - innerPad * 2 - segGap * (BOSS_SEGMENTS - 1));
        const segW = usableW / BOSS_SEGMENTS;
        const segH = Math.max(6, trackH - innerPad * 2);
        const segY = trackY + innerPad;
        const segR = Math.max(1.5, Math.min(3.5, segH * 0.28));
        const filledSegments = bossMax > 0 ? import_phaser5.default.Math.Clamp(Math.ceil(bossHp / bossMax * BOSS_SEGMENTS), 0, BOSS_SEGMENTS) : 0;
        for (let i = 0; i < BOSS_SEGMENTS; i++) {
          const sx = trackX + innerPad + i * (segW + segGap);
          if (i < filledSegments) {
            this.bossBarFill.fillStyle(15680580, 1);
            this.bossBarFill.fillRoundedRect(sx, segY, segW, segH, segR);
            const hiH = Math.max(1.5, segH * 0.32);
            this.bossBarFill.fillStyle(16757922, 0.72);
            this.bossBarFill.fillRoundedRect(
              sx + Math.min(1, segW * 0.1),
              segY + Math.min(1, segH * 0.1),
              Math.max(1, segW - Math.min(2, segW * 0.2)),
              hiH,
              Math.max(1, segR * 0.6)
            );
          } else {
            this.bossBarFill.fillStyle(3094591, 0.72);
            this.bossBarFill.fillRoundedRect(sx, segY, segW, segH, segR);
          }
        }
      }
      const showDesktopFire = this.hudState.screen === "playing" && !this.touchModeActive;
      this.desktopFireContainer.setVisible(showDesktopFire);
      if (showDesktopFire) {
        this.desktopFireRadius = Math.round(38 * targetUiScale);
        const dfDiameter = this.desktopFireRadius * 2;
        this.desktopFireContainer.setSize(dfDiameter, dfDiameter);
        this.desktopFireContainer.input?.hitArea?.setSize?.(dfDiameter, dfDiameter);
        const dfMargin = compact ? 14 : Math.round(18 * Math.min(1.6, targetUiScale));
        this.desktopFireContainer.setPosition(
          vw - dfMargin - this.desktopFireRadius,
          vh - dfMargin - this.desktopFireRadius
        );
        this.redrawDesktopFireButton();
      }
      const toastFontPx = Math.round(18 * Math.min(1.5, targetUiScale));
      this.toastText.setFontSize(`${toastFontPx}px`);
      this.toastText.setPosition(
        vw * 0.5,
        this.hudState.screen === "stories" ? vh - 56 : toastY
      );
      this.relayoutLevelIntro(vw, vh);
      this.relayoutTouchControls();
      if (this.overlayContainer.list.length > 0) {
        this.renderOverlay();
      }
    }
    drawFireCooldownRing(gfx, cx, cy, r, cooldownRem, cooldownMax) {
      gfx.clear();
      if (cooldownRem <= 1e-3 || cooldownMax <= 0) return;
      const progress = import_phaser5.default.Math.Clamp(1 - cooldownRem / cooldownMax, 0, 1);
      const ringThickness = Math.max(7, Math.round(r * 0.22));
      const trackR = r - ringThickness * 0.5 - 1;
      const innerR = Math.max(6, r - ringThickness - 1.5);
      gfx.fillStyle(791576, 0.26);
      gfx.fillCircle(cx, cy + 2, r + 1);
      gfx.fillStyle(15266293, 0.42);
      gfx.fillCircle(cx, cy, r);
      gfx.fillStyle(5397862, 0.84);
      gfx.fillCircle(cx, cy, innerR);
      gfx.fillStyle(10406102, 0.22);
      gfx.beginPath();
      gfx.moveTo(cx, cy);
      gfx.arc(cx, cy, innerR, -Math.PI * 0.5, 0, false);
      gfx.closePath();
      gfx.fillPath();
      gfx.lineStyle(ringThickness, 13161692, 0.44);
      gfx.strokeCircle(cx, cy, trackR);
      if (progress > 5e-3) {
        const startAngle = -Math.PI * 0.5;
        const endAngle = startAngle + Math.PI * 2 * progress;
        gfx.lineStyle(ringThickness, 15887894, 0.98);
        gfx.beginPath();
        gfx.arc(cx, cy, trackR, startAngle, endAngle, false);
        gfx.strokePath();
        gfx.lineStyle(Math.max(2.5, ringThickness * 0.42), 16756027, 0.92);
        gfx.beginPath();
        gfx.arc(cx, cy, trackR, startAngle, endAngle, false);
        gfx.strokePath();
      }
      gfx.lineStyle(1.5, 16777215, 0.55);
      gfx.strokeCircle(cx, cy, r - 0.75);
    }
    redrawDesktopFireButton() {
      if (!this.desktopFireContainer?.visible) return;
      const rem = this.hudState.flameCooldown;
      const max = this.hudState.flameCooldownMax;
      const onCooldown = rem > 1e-3 && max > 0;
      const imgSize = this.desktopFireRadius * 2.08;
      this.desktopFireImg.setDisplaySize(imgSize, imgSize);
      this.desktopFireImg.setVisible(!onCooldown);
      if (onCooldown) {
        this.drawFireCooldownRing(this.desktopFireGfx, 0, 0, this.desktopFireRadius, rem, max);
        const formatted = this.hudState.language === "ru" ? `${rem.toFixed(1).replace(".", ",")} s` : `${rem.toFixed(1)} s`;
        const labelFontPx = Math.max(15, Math.round(this.desktopFireRadius * 0.47));
        this.desktopFireLabel.setText(formatted);
        this.desktopFireLabel.setFontSize(`${labelFontPx}px`);
        this.desktopFireLabel.setPosition(0, 0);
        this.desktopFireLabel.setVisible(true);
      } else {
        this.desktopFireGfx.clear();
        this.desktopFireLabel.setVisible(false);
      }
    }
    relayoutTouchControls() {
      if (!this.touchContainer) return;
      const visible = this.touchModeActive && this.hudState.screen === "playing";
      this.touchContainer.setVisible(visible);
      if (!visible) return;
      const { width: vw, height: vh } = getLogicalSize(this);
      const touchScale = this.computeLevelUiScale(vw, vh);
      const margin = Math.round(12 * touchScale);
      this.joyRadius = Math.round(54 * touchScale);
      this.knobRadius = Math.round(25 * touchScale);
      this.joyRestX = margin + this.joyRadius + Math.round(14 * touchScale);
      this.joyRestY = vh - margin - this.joyRadius - Math.round(10 * touchScale);
      const maxAvailRightH = Math.max(150, vh - (this.topHudBottom + 24) - margin);
      const targetJumpR = Math.round(44 * touchScale);
      const targetFireR = Math.round(40 * touchScale);
      const jumpR = Math.min(targetJumpR, Math.max(34, Math.floor(maxAvailRightH * 0.23)));
      const fireR = Math.min(targetFireR, Math.max(32, Math.floor(maxAvailRightH * 0.21)));
      const verticalGap = Math.round(14 * touchScale);
      const btnX = vw - margin - Math.max(fireR, jumpR) - Math.round(10 * touchScale);
      const jumpY = vh - margin - jumpR - Math.round(8 * touchScale);
      const fireY = jumpY - jumpR - fireR - verticalGap;
      this.jumpBtnCenter = {
        x: Math.round(btnX),
        y: Math.round(jumpY),
        r: jumpR
      };
      this.fireBtnCenter = {
        x: Math.round(btnX),
        y: Math.round(fireY),
        r: fireR
      };
      this.touchSplitY = Math.round((this.fireBtnCenter.y + this.jumpBtnCenter.y) * 0.5);
      this.touchZoneTop = Math.max(
        this.topHudBottom + 14,
        Math.min(Math.round(vh * 0.38), this.fireBtnCenter.y - fireR - Math.round(28 * touchScale))
      );
      const fireLabelPx = Math.max(16, Math.round(fireR * 0.43));
      this.fireBtnLabel.setFontSize(`${fireLabelPx}px`);
      this.fireBtnLabel.setPosition(this.fireBtnCenter.x, this.fireBtnCenter.y);
      this.redrawTouchControls();
    }
    redrawTouchControls() {
      if (!this.touchContainer || !this.touchContainer.visible) return;
      const moveActive = this.movePointerId !== null;
      const firePressed = touchInputState.flameDown;
      const jumpPressed = touchInputState.jumpDown;
      this.touchZoneGfx.clear();
      const jx = moveActive ? this.joyOriginX : this.joyRestX;
      const jy = moveActive ? this.joyOriginY : this.joyRestY;
      const kx = moveActive ? this.joyKnobX : this.joyRestX;
      const ky = moveActive ? this.joyKnobY : this.joyRestY;
      const dpadSize = this.joyRadius * 2.15;
      const knobSize = this.knobRadius * 2.15;
      this.joyBaseImg.setPosition(jx, jy).setDisplaySize(dpadSize, dpadSize).setAlpha(moveActive ? 1 : 0.88);
      this.joyKnobImg.setPosition(kx, ky).setDisplaySize(knobSize, knobSize).setAlpha(moveActive ? 1 : 0.92);
      const fx = this.fireBtnCenter.x;
      const fy = this.fireBtnCenter.y;
      const fr = this.fireBtnCenter.r;
      const rem = this.hudState.flameCooldown;
      const max = this.hudState.flameCooldownMax;
      const onCooldown = rem > 1e-3 && max > 0;
      if (onCooldown) {
        this.fireBtnImg.setVisible(false);
        this.drawFireCooldownRing(this.fireCdGfx, fx, fy, fr, rem, max);
        const formatted = this.hudState.language === "ru" ? `${rem.toFixed(1).replace(".", ",")} s` : `${rem.toFixed(1)} s`;
        this.fireBtnLabel.setText(formatted);
        this.fireBtnLabel.setPosition(fx, fy);
        this.fireBtnLabel.setVisible(true);
      } else {
        this.fireCdGfx.clear();
        this.fireBtnLabel.setVisible(false);
        const drawSize = fr * 2.08 * (firePressed ? 0.93 : 1);
        this.fireBtnImg.setVisible(true).setPosition(fx, fy).setDisplaySize(drawSize, drawSize).setAlpha(firePressed ? 1 : 0.95);
        if (firePressed) this.fireBtnImg.setTint(16773336);
        else this.fireBtnImg.clearTint();
      }
      const jpx = this.jumpBtnCenter.x;
      const jpy = this.jumpBtnCenter.y;
      const jumpSize = this.jumpBtnCenter.r * 2.08 * (jumpPressed ? 0.93 : 1);
      this.jumpBtnImg.setPosition(jpx, jpy).setDisplaySize(jumpSize, jumpSize).setAlpha(jumpPressed ? 1 : 0.94);
      if (jumpPressed) this.jumpBtnImg.setTint(15269872);
      else this.jumpBtnImg.clearTint();
    }
    makeGlossyMenuButton(textureKey, w, h, labelStr, onClick) {
      const c = this.add.container(0, 0);
      const bg = this.add.image(0, 0, textureKey).setDisplaySize(w, h);
      let fontSize = Math.max(16, Math.round(h * 0.35));
      if (labelStr.length >= 16) {
        fontSize = Math.max(14, Math.round(h * 0.27));
      } else if (labelStr.length >= 12) {
        fontSize = Math.max(15, Math.round(h * 0.31));
      }
      const lbl = this.add.text(0, -1, labelStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: `${fontSize}px`,
        color: "#ffffff",
        padding: { x: 4, y: 4 }
      }).setOrigin(0.5).setName("label");
      const maxLblW = w - 28;
      if (lbl.width > maxLblW && lbl.width > 0) {
        lbl.setScale(maxLblW / lbl.width);
      }
      const hitRect = this.add.rectangle(0, 0, w, h, 0, 0);
      c.add([hitRect, bg, lbl]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.setData("hovered", false);
      c.setData("pressed", false);
      c.on("pointerover", () => {
        c.setData("hovered", true);
        bg.setTint(16056312);
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1.055, scaleY: 1.055, duration: 110, ease: "Quad.easeOut" });
      });
      c.on("pointerout", () => {
        c.setData("hovered", false);
        c.setData("pressed", false);
        bg.clearTint();
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 130, ease: "Quad.easeOut" });
      });
      c.on("pointerdown", () => {
        c.setData("pressed", true);
        bg.setTint(14413540);
        this.tweens.killTweensOf(c);
        c.setScale(0.94);
        onClick();
      });
      c.on("pointerup", () => {
        c.setData("pressed", false);
        if (c.getData("hovered")) {
          bg.setTint(16056312);
        } else {
          bg.clearTint();
        }
        this.tweens.killTweensOf(c);
        this.tweens.add({
          targets: c,
          scaleX: c.getData("hovered") ? 1.055 : 1,
          scaleY: c.getData("hovered") ? 1.055 : 1,
          duration: 120,
          ease: "Back.easeOut"
        });
      });
      return c;
    }
    makeRoundBlueBackButton(vw, vh, compact, onClick) {
      const insets = getViewportSafeInsets();
      const backMargin = compact ? 12 : 20;
      const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
      const backContainer = this.add.container(
        vw - insets.right - backMargin - backSize * 0.5,
        insets.top + backMargin + backSize * 0.5
      );
      const backImg = this.add.image(0, 0, "btn_exit2").setDisplaySize(backSize, backSize);
      const backHit = this.add.circle(0, 0, backSize * 0.5, 0, 0);
      backContainer.add([backHit, backImg]);
      backContainer.setSize(backSize, backSize);
      backContainer.setInteractive({ useHandCursor: true });
      backContainer.on("pointerover", () => {
        this.tweens.killTweensOf(backContainer);
        this.tweens.add({ targets: backContainer, scaleX: 1.08, scaleY: 1.08, duration: 90 });
      });
      backContainer.on("pointerout", () => {
        this.tweens.killTweensOf(backContainer);
        this.tweens.add({ targets: backContainer, scaleX: 1, scaleY: 1, duration: 90 });
      });
      backContainer.on("pointerdown", () => {
        backContainer.setScale(0.92);
        onClick();
      });
      return backContainer;
    }
    playUiClickOnly() {
      gameBus.emit("ui:unlock-audio");
      if (!this.hudState.muted && this.cache.audio.exists("sfx_click")) {
        try {
          this.sound.play("sfx_click", { volume: 0.45 });
        } catch {
        }
      }
    }
    isFullscreenActive() {
      if (typeof document === "undefined") return false;
      const doc = document;
      return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
    }
    toggleFullscreen() {
      this.playUiClickOnly();
      if (typeof document === "undefined") return;
      try {
        const doc = document;
        const el = document.documentElement;
        let result;
        if (this.isFullscreenActive()) {
          if (typeof doc.exitFullscreen === "function") {
            result = doc.exitFullscreen();
          } else if (typeof doc.webkitExitFullscreen === "function") {
            result = doc.webkitExitFullscreen();
          }
        } else {
          if (typeof el.requestFullscreen === "function") {
            result = el.requestFullscreen();
          } else if (typeof el.webkitRequestFullscreen === "function") {
            result = el.webkitRequestFullscreen();
          }
        }
        if (result && typeof result.catch === "function") {
          void result.catch(() => {
          });
        }
      } catch {
      }
    }
    computeUniformFontSize(texts, maxWidth, maxFontPx, minFontPx = 10, paddingX = 4) {
      const upper = Math.max(minFontPx, Math.floor(maxFontPx * 2) / 2);
      if (texts.length === 0 || maxWidth <= 0) return upper;
      if (this.measureCanvasCtx === void 0) {
        const c = document.createElement("canvas");
        this.measureCanvasCtx = c.getContext("2d");
      }
      const ctx = this.measureCanvasCtx;
      const availW = Math.max(16, maxWidth - paddingX * 2);
      if (!ctx) return upper;
      const maxWidthAt = (px) => {
        ctx.font = `400 ${px}px 'Baloo Cyrillic', sans-serif`;
        let widest = 0;
        for (const str of texts) {
          const w = ctx.measureText(str).width;
          if (w > widest) widest = w;
        }
        return widest;
      };
      const widestAtUpper = maxWidthAt(upper);
      if (widestAtUpper <= availW || widestAtUpper <= 0) {
        return upper;
      }
      let lo = minFontPx;
      let hi = upper;
      while (hi - lo > 0.5) {
        const mid = (lo + hi) * 0.5;
        if (maxWidthAt(mid) <= availW) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return Math.max(minFontPx, Math.floor(lo * 2) / 2);
    }
    ensureSelectorDizzyTextures() {
      if (!this.textures.exists("selector_dizzy_star")) {
        const size = 128;
        const tex = this.textures.createCanvas("selector_dizzy_star", size, size);
        if (tex) {
          const ctx = tex.getContext();
          const cx = size * 0.5;
          const cy = size * 0.5;
          const outerR = 49;
          const innerR = 23;
          const pts = [];
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const a = -Math.PI * 0.5 + i * Math.PI / 5;
            pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
          }
          const traceRoundedStar = () => {
            ctx.beginPath();
            for (let i = 0; i < pts.length; i++) {
              const prev = pts[(i - 1 + pts.length) % pts.length];
              const curr = pts[i];
              const next = pts[(i + 1) % pts.length];
              const blend = i % 2 === 0 ? 0.16 : 0.22;
              const p1x = curr.x + (prev.x - curr.x) * blend;
              const p1y = curr.y + (prev.y - curr.y) * blend;
              const p2x = curr.x + (next.x - curr.x) * blend;
              const p2y = curr.y + (next.y - curr.y) * blend;
              if (i === 0) ctx.moveTo(p1x, p1y);
              else ctx.lineTo(p1x, p1y);
              ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
            }
            ctx.closePath();
          };
          const grad = ctx.createLinearGradient(cx - 20, cy - outerR, cx + 22, cy + outerR);
          grad.addColorStop(0, "#fff9a8");
          grad.addColorStop(0.45, "#ffdf44");
          grad.addColorStop(1, "#f4a322");
          traceRoundedStar();
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.lineWidth = 7.5;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.strokeStyle = "#3b1f14";
          ctx.stroke();
          ctx.save();
          traceRoundedStar();
          ctx.clip();
          const spec = ctx.createRadialGradient(cx - 12, cy - 16, 2, cx - 10, cy - 12, 34);
          spec.addColorStop(0, "rgba(255, 255, 245, 0.85)");
          spec.addColorStop(0.55, "rgba(255, 250, 200, 0.28)");
          spec.addColorStop(1, "rgba(255, 245, 180, 0)");
          ctx.fillStyle = spec;
          ctx.fillRect(0, 0, size, size);
          ctx.restore();
          tex.refresh();
          tex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("selector_dizzy_dot")) {
        const size = 40;
        const tex = this.textures.createCanvas("selector_dizzy_dot", size, size);
        if (tex) {
          const ctx = tex.getContext();
          const cx = size * 0.5;
          const cy = size * 0.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 11, 0, Math.PI * 2);
          const grad = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 11);
          grad.addColorStop(0, "#fffce0");
          grad.addColorStop(0.65, "#ffe055");
          grad.addColorStop(1, "#f0a224");
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.lineWidth = 4.2;
          ctx.strokeStyle = "#3b1f14";
          ctx.stroke();
          tex.refresh();
          tex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists("selector_dizzy_glow")) {
        const size = 64;
        const tex = this.textures.createCanvas("selector_dizzy_glow", size, size);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 248, 175, 0.92)");
          grad.addColorStop(0.45, "rgba(255, 214, 72, 0.44)");
          grad.addColorStop(1, "rgba(255, 188, 40, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, size, size);
          tex.refresh();
          tex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
        }
      }
    }
    getDefeatedBossCleanTextureKey(baseKey) {
      const cfg = DEFEATED_BOSS_DIZZY_CONFIG[baseKey];
      if (!cfg || !this.textures.exists(baseKey)) return baseKey;
      const cleanKey = `${baseKey}__nostars`;
      if (this.textures.exists(cleanKey)) return cleanKey;
      const srcTex = this.textures.get(baseKey);
      const srcImg = srcTex.getSourceImage();
      if (!srcImg) return baseKey;
      const w = srcImg.width || 0;
      const h = srcImg.height || 0;
      if (w <= 0 || h <= 0) return baseKey;
      const canvasTex = this.textures.createCanvas(cleanKey, w, h);
      if (!canvasTex) return baseKey;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(srcImg, 0, 0, w, h);
      ctx.clearRect(cfg.clearRect.x, cfg.clearRect.y, cfg.clearRect.w, cfg.clearRect.h);
      canvasTex.refresh();
      canvasTex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
      return cleanKey;
    }
    attachDefeatedBossDizzyStars(bossTexKey, bossW, bossH, bossX, bossY, bossScale, children) {
      const cfg = DEFEATED_BOSS_DIZZY_CONFIG[bossTexKey];
      if (!cfg) return;
      this.ensureSelectorDizzyTextures();
      const leftX = bossX - bossW * 0.5 * bossScale;
      const topY = bossY - bossH * bossScale;
      const orbitCx = leftX + cfg.cx * bossScale;
      const orbitCy = topY + cfg.cy * bossScale;
      const rx = cfg.rx * bossScale;
      const ry = cfg.ry * bossScale;
      const starDisplaySize = cfg.starSize * bossScale;
      const dotDisplaySize = Math.max(5, starDisplaySize * 0.25);
      const container = this.add.container(orbitCx, orbitCy);
      const swirlBackGfx = this.add.graphics();
      const swirlFrontGfx = this.add.graphics();
      container.add([swirlBackGfx, swirlFrontGfx]);
      const items = [];
      const starCount = 3;
      for (let i = 0; i < starCount; i++) {
        const baseAngle = i * Math.PI * 2 / starCount - 0.35;
        const glow = this.add.image(0, 0, "selector_dizzy_glow").setBlendMode(import_phaser5.default.BlendModes.ADD).setAlpha(0.5);
        const sprite = this.add.image(0, 0, "selector_dizzy_star");
        container.add([glow, sprite]);
        items.push({
          kind: "star",
          sprite,
          glow,
          baseAngle,
          baseDisplaySize: starDisplaySize * (i === 0 ? 1.06 : i === 1 ? 0.96 : 1),
          spinSpeed: i % 2 === 0 ? 2.4 : -2.15,
          spinOffset: i * 1.15,
          radiusMult: 1,
          yOffset: 0
        });
      }
      for (let i = 0; i < 3; i++) {
        const baseAngle = (i + 0.5) * Math.PI * 2 / 3 - 0.35;
        const sprite = this.add.image(0, 0, "selector_dizzy_dot");
        container.add(sprite);
        items.push({
          kind: "dot",
          sprite,
          baseAngle,
          baseDisplaySize: dotDisplaySize * (i === 1 ? 0.85 : 1.05),
          spinSpeed: 0,
          spinOffset: 0,
          radiusMult: i % 2 === 0 ? 1.12 : 0.86,
          yOffset: (i - 1) * 1.5 * bossScale
        });
      }
      children.push(container);
      this.selectorDizzyAnim = {
        container,
        swirlBackGfx,
        swirlFrontGfx,
        items,
        baseX: orbitCx,
        baseY: orbitCy,
        rx,
        ry,
        tiltRad: cfg.tiltRad,
        bobAmp: bossH * bossScale * 85e-4,
        lineWidth: Math.max(1.2, 2.2 * bossScale),
        elapsed: 0
      };
      this.updateSelectorDizzyStars(0);
    }
    updateSelectorDizzyStars(dt) {
      const anim = this.selectorDizzyAnim;
      if (!anim || !anim.container.active) return;
      anim.elapsed += dt;
      const t = anim.elapsed;
      const orbitSpeed = 2.45;
      const cosT = Math.cos(anim.tiltRad);
      const sinT = Math.sin(anim.tiltRad);
      const breathPhase = t * Math.PI / 1.9;
      anim.container.setPosition(anim.baseX, anim.baseY - Math.sin(breathPhase) * anim.bobAmp);
      const drawSwirlArc = (gfx, startA, spanA, rScale, alpha, widthMult) => {
        const steps = 14;
        gfx.lineStyle(anim.lineWidth * widthMult, 3874580, alpha);
        gfx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const a = startA + spanA * s / steps;
          const lx = Math.cos(a) * anim.rx * rScale;
          const ly = Math.sin(a) * anim.ry * rScale;
          const px = lx * cosT - ly * sinT;
          const py = lx * sinT + ly * cosT;
          if (s === 0) gfx.moveTo(px, py);
          else gfx.lineTo(px, py);
        }
        gfx.strokePath();
      };
      anim.swirlBackGfx.clear();
      anim.swirlFrontGfx.clear();
      const trailAngle = t * orbitSpeed;
      const arcs = [
        { a0: trailAngle + 0.35, span: 1.55, rScale: 0.94, w: 0.85 },
        { a0: trailAngle + 2.55, span: 1.35, rScale: 1.07, w: 0.72 },
        { a0: trailAngle + 4.45, span: 1.2, rScale: 0.84, w: 0.65 }
      ];
      for (const arc of arcs) {
        const midA = arc.a0 + arc.span * 0.5;
        const inFront = Math.sin(midA) >= 0;
        const targetGfx = inFront ? anim.swirlFrontGfx : anim.swirlBackGfx;
        const alpha = inFront ? 0.54 : 0.32;
        drawSwirlArc(targetGfx, arc.a0, arc.span, arc.rScale, alpha, arc.w);
      }
      const depthEntries = [
        { z: -0.05, objs: [anim.swirlBackGfx] },
        { z: 0.05, objs: [anim.swirlFrontGfx] }
      ];
      for (const item of anim.items) {
        const a = item.baseAngle + t * orbitSpeed;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        const lx = cosA * anim.rx * item.radiusMult;
        const ly = sinA * anim.ry * item.radiusMult + item.yOffset;
        const px = lx * cosT - ly * sinT;
        const py = lx * sinT + ly * cosT;
        const depth01 = 0.5 + 0.5 * sinA;
        const perspScale = import_phaser5.default.Math.Linear(0.78, 1.18, depth01);
        const twinkle = item.kind === "star" ? 1 + 0.06 * Math.sin(t * 6.5 + item.spinOffset * 2.1) : 1;
        const dispSize = item.baseDisplaySize * perspScale * twinkle;
        const alpha = import_phaser5.default.Math.Linear(0.82, 1, depth01);
        item.sprite.setPosition(px, py);
        item.sprite.setDisplaySize(dispSize, dispSize);
        item.sprite.setAlpha(alpha);
        if (item.kind === "star") {
          const wobble = Math.sin(t * 3.8 + item.spinOffset) * 0.14;
          item.sprite.setRotation(t * item.spinSpeed + item.spinOffset + wobble);
          if (depth01 < 0.45) {
            item.sprite.setTint(15915419);
          } else {
            item.sprite.clearTint();
          }
        }
        const objs = [];
        if (item.glow) {
          const glowSize = dispSize * (1.55 + 0.25 * depth01);
          item.glow.setPosition(px, py);
          item.glow.setDisplaySize(glowSize, glowSize);
          item.glow.setAlpha(import_phaser5.default.Math.Linear(0.18, 0.52, depth01) * twinkle);
          objs.push(item.glow);
        }
        objs.push(item.sprite);
        depthEntries.push({ z: sinA, objs });
      }
      depthEntries.sort((a, b) => a.z - b.z);
      for (const entry of depthEntries) {
        for (const obj of entry.objs) {
          anim.container.bringToTop(obj);
        }
      }
    }
    renderOverlay() {
      this.titleAnimState = null;
      this.levelCompleteAnimState = null;
      this.selectorDizzyAnim = null;
      if (this.hudState.screen !== "stories") {
        this.storiesController?.destroy();
      }
      this.overlayContainer.removeAll(true);
      const s = this.hudState;
      if (s.screen === "playing") return;
      const t = getTranslations(s.language);
      const { width: vw, height: vh } = syncUiCamera(this);
      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const compact = vw < 640 || vh < 480;
      if (s.screen === "stories") {
        this.storiesController?.setLanguage(s.language);
        this.storiesController?.render(s, vw, vh);
        return;
      }
      if (s.screen === "title") {
        const portrait = vw < vh;
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 530462, 1);
        const children = [baseBg];
        const hasSeparatedLogo = this.textures.exists("title_bg_nologo") && this.textures.exists("title_logo");
        const bgKey = hasSeparatedLogo ? "title_bg_nologo" : "title_bg";
        const sceneContainer = this.add.container(cx, cy);
        let sceneBaseX = cx;
        let sceneBaseY = cy;
        let bgScale = 1;
        let dispW = vw;
        let dispH = vh;
        let mistFar;
        let mistNear;
        const windowGlows = [];
        let swordSheenImg;
        let swordFlashImg;
        let swordFlashBaseScale = 0.7;
        if (this.textures.exists(bgKey)) {
          const bgImg = this.add.image(0, 0, bgKey);
          const imgW = bgImg.width || 2600;
          const imgH = bgImg.height || 1440;
          if (portrait) {
            const baseScale = Math.max(vw / BG_SAFE_WIDTH, vh * 0.55 / BG_SAFE_HEIGHT);
            bgScale = Math.max(baseScale, vw / imgW, vh * 0.55 / imgH);
            dispW = imgW * bgScale;
            dispH = imgH * bgScale;
            const safeW = imgW > BG_SAFE_WIDTH ? BG_SAFE_WIDTH * bgScale : dispW;
            const desiredX = cx + (0.5 - 0.36) * safeW;
            const minX = vw - dispW * 0.5;
            const maxX = dispW * 0.5;
            sceneBaseX = import_phaser5.default.Math.Clamp(desiredX, minX, maxX);
            sceneBaseY = Math.min(dispH * 0.5, vh * 0.32);
          } else {
            bgScale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
            dispW = imgW * bgScale;
            dispH = imgH * bgScale;
            sceneBaseX = cx;
            sceneBaseY = cy;
          }
          bgImg.setScale(bgScale);
          sceneContainer.setPosition(sceneBaseX, sceneBaseY);
          sceneContainer.add(bgImg);
          if (this.textures.exists("checkpoint_glow")) {
            const castleLights = [
              // Main central arched window (brightest warm hearth glow)
              { nx: 0.5858, ny: 0.4428, radiusPx: 92, alpha: 0.58, tint: 16768893, blinkable: true, winW: 28, winH: 42 },
              // Lower castle gate archway (soft inviting warm pulse - not a window)
              { nx: 0.5855, ny: 0.502, radiusPx: 72, alpha: 0.24, tint: 16758876, blinkable: false },
              // Top spire window
              { nx: 0.5857, ny: 0.3025, radiusPx: 42, alpha: 0.48, tint: 16770186, blinkable: true, winW: 12, winH: 18 },
              // Upper center tower window
              { nx: 0.5878, ny: 0.3765, radiusPx: 40, alpha: 0.46, tint: 16768893, blinkable: true, winW: 11, winH: 15 },
              // Mid-left tower window
              { nx: 0.5639, ny: 0.3987, radiusPx: 34, alpha: 0.42, tint: 16767861, blinkable: true, winW: 8, winH: 12 },
              // Mid-right tower window
              { nx: 0.6072, ny: 0.4013, radiusPx: 34, alpha: 0.42, tint: 16767861, blinkable: true, winW: 7, winH: 13 },
              // Far-left turret window
              { nx: 0.5323, ny: 0.4049, radiusPx: 32, alpha: 0.4, tint: 16766315, blinkable: true, winW: 9, winH: 13 },
              // Inner-left & inner-right flanking windows
              { nx: 0.5784, ny: 0.4101, radiusPx: 26, alpha: 0.34, tint: 16768893, blinkable: true, winW: 6, winH: 8 },
              { nx: 0.5938, ny: 0.4099, radiusPx: 26, alpha: 0.34, tint: 16768893, blinkable: true, winW: 6, winH: 10 }
            ];
            castleLights.forEach((light, idx) => {
              const lx = (light.nx - 0.5) * dispW;
              const ly = (light.ny - 0.5) * dispH;
              let dimOverlay;
              if (light.blinkable && light.winW && light.winH) {
                const ow = light.winW * bgScale;
                const oh = light.winH * bgScale;
                dimOverlay = this.add.graphics();
                dimOverlay.fillStyle(1462108, 1);
                dimOverlay.fillRoundedRect(
                  lx - ow * 0.5,
                  ly - oh * 0.5,
                  ow,
                  oh,
                  { tl: ow * 0.5, tr: ow * 0.5, bl: ow * 0.12, br: ow * 0.12 }
                );
                dimOverlay.setAlpha(0);
                sceneContainer.add(dimOverlay);
              }
              const baseGlowScale = light.radiusPx * bgScale / 128;
              const glowImg = this.add.image(lx, ly, "checkpoint_glow").setScale(baseGlowScale).setTint(light.tint).setAlpha(light.alpha).setBlendMode(import_phaser5.default.BlendModes.ADD);
              sceneContainer.add(glowImg);
              windowGlows.push({
                img: glowImg,
                dimOverlay,
                blinkable: light.blinkable,
                baseAlpha: light.alpha,
                baseScale: baseGlowScale,
                phase: idx * 1.37,
                speed1: 2.1 + idx % 4 * 0.45,
                speed2: 4.3 + idx % 3 * 0.65
              });
            });
          }
          if (this.textures.exists("title_mist_tex")) {
            const mistW = dispW * 1.15;
            const farMistH = Math.max(110, Math.round(dispH * 0.3));
            mistFar = this.add.tileSprite(0, dispH * 0.11, mistW, farMistH, "title_mist_tex").setTint(10287083).setAlpha(0.25).setBlendMode(import_phaser5.default.BlendModes.SCREEN);
            mistFar.tileScaleX = Math.max(0.75, dispW / 1280);
            mistFar.tileScaleY = farMistH / 256;
            sceneContainer.add(mistFar);
            const nearMistH = Math.max(100, Math.round(dispH * 0.24));
            mistNear = this.add.tileSprite(0, dispH * 0.22, mistW, nearMistH, "title_mist_tex").setTint(13172725).setAlpha(0.17).setBlendMode(import_phaser5.default.BlendModes.SCREEN);
            mistNear.tileScaleX = Math.max(0.95, dispW / 1024);
            mistNear.tileScaleY = nearMistH / 256;
            mistNear.tilePositionX = 180;
            sceneContainer.add(mistNear);
          }
          if (!this.textures.exists("title_sword_sheen")) {
            const swordTex = this.textures.createCanvas("title_sword_sheen", 256, 128);
            if (swordTex) {
              swordTex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
            }
          }
          if (this.textures.exists("title_sword_sheen")) {
            const swCenterNx = 1266 / 2600;
            const swCenterNy = 855 / 1440;
            swordSheenImg = this.add.image(
              (swCenterNx - 0.5) * dispW,
              (swCenterNy - 0.5) * dispH,
              "title_sword_sheen"
            ).setOrigin(0.5).setDisplaySize(252 / 2600 * dispW, 132 / 1440 * dispH).setBlendMode(import_phaser5.default.BlendModes.ADD).setAlpha(0).setVisible(false);
            sceneContainer.add(swordSheenImg);
          }
          const swordFlashKey = this.textures.exists("title_star_flash") ? "title_star_flash" : this.textures.exists("sparkle_px") ? "sparkle_px" : "";
          if (swordFlashKey) {
            const isStarTex = swordFlashKey === "title_star_flash";
            swordFlashBaseScale = (isStarTex ? 0.88 : 1.35) * bgScale;
            const tipNx = 1427 / 2658;
            const tipNy = 806 / 1472;
            swordFlashImg = this.add.image((tipNx - 0.5) * dispW, (tipNy - 0.5) * dispH, swordFlashKey).setTint(15925247).setAlpha(0).setScale(swordFlashBaseScale).setBlendMode(import_phaser5.default.BlendModes.ADD).setVisible(false);
            sceneContainer.add(swordFlashImg);
          }
          children.push(sceneContainer);
          if (portrait) {
            const fadeH = Math.round(vh * 0.14);
            const fadeTop = sceneBaseY + dispH * 0.5 - fadeH;
            const fadeGfx = this.add.graphics();
            const steps = 12;
            for (let i = 0; i < steps; i++) {
              const frac = (i + 1) / steps;
              const y0 = fadeTop + i / steps * fadeH;
              fadeGfx.fillStyle(530462, frac * frac);
              fadeGfx.fillRect(0, y0, vw, Math.ceil(fadeH / steps) + 1);
            }
            children.push(fadeGfx);
          }
        }
        const safeDispW = dispW > BG_SAFE_WIDTH * bgScale ? BG_SAFE_WIDTH * bgScale : dispW;
        const safeDispH = dispH > BG_SAFE_HEIGHT * bgScale ? BG_SAFE_HEIGHT * bgScale : dispH;
        let logoContainer;
        const logoBaseX = sceneBaseX + (0.320312 - 0.5) * safeDispW;
        const logoBaseY = sceneBaseY + (0.218981 - 0.5) * safeDispH;
        let logoGlow;
        let logoSheenImg;
        const logoSparkles = [];
        if (hasSeparatedLogo) {
          logoContainer = this.add.container(logoBaseX, logoBaseY).setScale(bgScale);
          if (this.textures.exists("checkpoint_glow")) {
            logoGlow = this.add.image(0, 12, "checkpoint_glow").setDisplaySize(760, 420).setTint(16769405).setAlpha(0.11).setBlendMode(import_phaser5.default.BlendModes.ADD);
            logoContainer.add(logoGlow);
          }
          const logoImg = this.add.image(0, 0, "title_logo").setOrigin(0.5);
          logoContainer.add(logoImg);
          if (!this.textures.exists("title_logo_sheen")) {
            const sheenTex = this.textures.createCanvas("title_logo_sheen", 256, 256);
            if (sheenTex) {
              sheenTex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
            }
          }
          if (this.textures.exists("title_logo_sheen")) {
            const logoW = logoImg.width || 638;
            const logoH = logoImg.height || 361;
            logoSheenImg = this.add.image(0, 0, "title_logo_sheen").setOrigin(0.5).setDisplaySize(logoW, logoH).setBlendMode(import_phaser5.default.BlendModes.ADD).setAlpha(0).setVisible(false);
            logoContainer.add(logoSheenImg);
          }
          const flashKey = this.textures.exists("title_star_flash") ? "title_star_flash" : this.textures.exists("sparkle_px") ? "sparkle_px" : "";
          if (flashKey) {
            const isStarTex = flashKey === "title_star_flash";
            const scaleUnit = isStarTex ? 0.72 : 1.15;
            const flashSpots = [
              // Top-left edge of "B"
              { x: -206, y: -74, scale: 1.05 * scaleUnit, duration: 0.72, tint: 16776688, rotDir: 1 },
              // Upper crown of "A" / "Z" in "BLAZZY"
              { x: -28, y: -82, scale: 0.92 * scaleUnit, duration: 0.78, tint: 16774328, rotDir: -1 },
              // Upper-right edge of "Y"
              { x: 214, y: -64, scale: 1.12 * scaleUnit, duration: 0.75, tint: 16777215, rotDir: 1 },
              // Golden "T" corner in "TALES"
              { x: -124, y: 34, scale: 0.88 * scaleUnit, duration: 0.74, tint: 16771476, rotDir: -1 },
              // Center-right of "E" / "S" in "TALES"
              { x: 112, y: 66, scale: 0.96 * scaleUnit, duration: 0.8, tint: 16775116, rotDir: 1 },
              // Top-right corner rivet gleam
              { x: 268, y: -88, scale: 0.78 * scaleUnit, duration: 0.68, tint: 16777215, rotDir: -1 }
            ];
            for (const spot of flashSpots) {
              const sp = this.add.image(spot.x, spot.y, flashKey).setTint(spot.tint).setAlpha(0).setScale(spot.scale).setBlendMode(import_phaser5.default.BlendModes.ADD).setVisible(false);
              logoContainer.add(sp);
              logoSparkles.push({
                img: sp,
                active: false,
                elapsed: 0,
                duration: spot.duration,
                baseScale: spot.scale,
                rotDir: spot.rotDir
              });
            }
          }
          children.push(logoContainer);
        }
        const fireflies = [];
        if (this.textures.exists("title_firefly_tex")) {
          const fireflyCount = portrait ? 20 : 28;
          const maxY = portrait ? Math.min(vh * 0.62, dispH) : vh + 18;
          const minY = -18;
          const palette = [16771453, 8388584, 16765530, 11075574, 16774061];
          for (let i = 0; i < fireflyCount; i++) {
            const fracX = (i * 0.6180339887 + 0.07) % 1;
            const fracY = (i * 0.3819660113 + 0.13) % 1;
            const baseX = vw * (0.04 + fracX * 0.92);
            const y = minY + fracY * (maxY - minY);
            const baseScale = (compact ? 0.24 : 0.3) + i % 5 * 0.095;
            const tint = palette[i % palette.length];
            const maxAlpha = 0.52 + i % 4 * 0.11;
            const img = this.add.image(baseX, y, "title_firefly_tex").setTint(tint).setScale(baseScale).setAlpha(maxAlpha * 0.7).setBlendMode(import_phaser5.default.BlendModes.ADD);
            children.push(img);
            fireflies.push({
              img,
              x: baseX,
              y,
              baseX,
              vy: 14 + i % 6 * 4.5,
              swayAmp: 10 + i % 5 * 5.5,
              swaySpeed: 0.75 + i % 4 * 0.28,
              phase: i * 1.7,
              pulseSpeed: 1.5 + i % 5 * 0.42,
              pulsePhase: i * 2.1,
              baseScale,
              maxAlpha,
              minY,
              maxY
            });
          }
        }
        let playBtn;
        let playGlow;
        let playGlowBaseW = 0;
        let playGlowBaseH = 0;
        if (portrait) {
          const panelW = Math.min(vw - 24, 384);
          const panelH = Math.min(vh * 0.45, 340);
          const panelLeft = (vw - panelW) * 0.5;
          const panelTop = vh - panelH - 30;
          const panelCx = vw * 0.5;
          const panel = this.add.graphics();
          panel.fillStyle(15661302, 0.34);
          panel.fillRoundedRect(panelLeft, panelTop, panelW, panelH, 20);
          panel.lineStyle(1.5, 16777215, 0.45);
          panel.strokeRoundedRect(panelLeft, panelTop, panelW, panelH, 20);
          children.push(panel);
          const btnW = Math.min(panelW - 56, 240);
          const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor((panelH - 54) / 4));
          const adjW = Math.round(btnH * (431 / 160));
          const gap = Math.max(8, Math.floor((panelH - 24 - btnH * 4) / 3.4));
          const startY = panelTop + 16 + btnH * 0.5;
          const settingsBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.menuSettings, () => {
            gameBus.emit("ui:open-settings");
          });
          settingsBtn.setPosition(panelCx, startY);
          const storiesBtn = this.makeGlossyMenuButton("btn_menu_shop", adjW, btnH, t.menuStories, () => {
            gameBus.emit("ui:open-stories");
          });
          storiesBtn.setPosition(panelCx, startY + (btnH + gap));
          const charBtn = this.makeGlossyMenuButton("btn_menu_map", adjW, btnH, t.menuCharacter, () => {
            gameBus.emit("ui:open-character");
          });
          charBtn.setPosition(panelCx, startY + 2 * (btnH + gap));
          const playY = panelTop + panelH - 16 - btnH * 0.5;
          if (this.textures.exists("title_play_glow")) {
            playGlowBaseW = adjW * 1.24;
            playGlowBaseH = btnH * 1.68;
            playGlow = this.add.image(panelCx, playY, "title_play_glow").setDisplaySize(playGlowBaseW, playGlowBaseH).setAlpha(0.36).setBlendMode(import_phaser5.default.BlendModes.ADD);
            children.push(playGlow);
          }
          playBtn = this.makeGlossyMenuButton("btn_menu_play", adjW, btnH, t.menuPlay, () => {
            gameBus.emit("ui:open-selector");
          });
          playBtn.setPosition(panelCx, playY);
          children.push(settingsBtn, storiesBtn, charBtn, playBtn);
        } else {
          const panelW = import_phaser5.default.Math.Clamp(Math.round(vw * 0.325), 236, 406);
          const rightMargin = Math.max(14, Math.round(vw * 0.044));
          const panelLeft = vw - rightMargin - panelW;
          const panelCx = panelLeft + panelW * 0.5;
          const panel = this.add.graphics();
          panel.fillStyle(15924218, 0.36);
          panel.fillRect(panelLeft, 0, panelW, vh);
          panel.lineStyle(1.5, 16777215, 0.32);
          panel.lineBetween(panelLeft, 0, panelLeft, vh);
          panel.lineBetween(panelLeft + panelW, 0, panelLeft + panelW, vh);
          children.push(panel);
          const btnW = Math.min(panelW - 56, 286);
          const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor(vh * 0.145));
          const adjW = Math.round(btnH * (431 / 160));
          const topPad = Math.max(24, Math.round(vh * 0.075));
          const gap = Math.max(12, Math.min(30, Math.round(vh * 0.036)));
          const settingsBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.menuSettings, () => {
            gameBus.emit("ui:open-settings");
          });
          settingsBtn.setPosition(panelCx, topPad + btnH * 0.5);
          const storiesBtn = this.makeGlossyMenuButton("btn_menu_shop", adjW, btnH, t.menuStories, () => {
            gameBus.emit("ui:open-stories");
          });
          storiesBtn.setPosition(panelCx, topPad + btnH * 0.5 + (btnH + gap));
          const charBtn = this.makeGlossyMenuButton("btn_menu_map", adjW, btnH, t.menuCharacter, () => {
            gameBus.emit("ui:open-character");
          });
          charBtn.setPosition(panelCx, topPad + btnH * 0.5 + 2 * (btnH + gap));
          const playY = Math.max(
            topPad + btnH * 0.5 + 2 * (btnH + gap) + btnH + 22,
            vh - Math.max(26, Math.round(vh * 0.075)) - btnH * 0.5
          );
          if (this.textures.exists("title_play_glow")) {
            playGlowBaseW = adjW * 1.24;
            playGlowBaseH = btnH * 1.68;
            playGlow = this.add.image(panelCx, playY, "title_play_glow").setDisplaySize(playGlowBaseW, playGlowBaseH).setAlpha(0.36).setBlendMode(import_phaser5.default.BlendModes.ADD);
            children.push(playGlow);
          }
          playBtn = this.makeGlossyMenuButton("btn_menu_play", adjW, btnH, t.menuPlay, () => {
            gameBus.emit("ui:open-selector");
          });
          playBtn.setPosition(panelCx, playY);
          children.push(settingsBtn, storiesBtn, charBtn, playBtn);
        }
        const verFontSize = compact ? 13 : 15;
        const versionLabel = this.add.text(compact ? 14 : 20, vh - (compact ? 8 : 14), "ver 0.84", {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${verFontSize}px`,
          color: "#eef9f4",
          padding: { x: 4, y: 2 }
        }).setOrigin(0, 1).setAlpha(0.92);
        children.push(versionLabel);
        this.titleAnimState = {
          elapsed: 0,
          vw,
          vh,
          portrait,
          mistFar,
          mistNear,
          windowGlows,
          windowBlink: {
            active: false,
            windowIdx: -1,
            lastWindowIdx: -1,
            blinksRemaining: 0,
            cycleElapsed: 0,
            cycleDuration: 0.36,
            cooldown: import_phaser5.default.Math.FloatBetween(7, 20)
          },
          swordSheenImg,
          swordFlashImg,
          swordFlashBaseScale,
          swordSheen: {
            active: false,
            elapsed: 0,
            duration: 0.78,
            cooldown: import_phaser5.default.Math.FloatBetween(4, 10),
            flashTriggered: false
          },
          swordFlash: {
            active: false,
            elapsed: 0,
            duration: 0.66
          },
          logoContainer,
          logoGlow,
          logoSheenImg,
          logoSheen: {
            active: false,
            elapsed: 0,
            duration: 1.15,
            cooldown: import_phaser5.default.Math.FloatBetween(4, 10)
          },
          logoSparkles,
          logoSparkleCooldown: import_phaser5.default.Math.FloatBetween(3, 7),
          lastLogoSparkleIdx: -1,
          fireflies,
          playBtn,
          playGlow,
          playGlowBaseW,
          playGlowBaseH
        };
        this.overlayContainer.add(children);
        return;
      }
      if (s.screen === "character") {
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 532518, 1);
        const children = [baseBg];
        if (this.textures.exists("character_bg")) {
          const bgImg = this.add.image(cx, cy, "character_bg");
          const imgW = bgImg.width || 2600;
          const imgH = bgImg.height || 1440;
          const scale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
          bgImg.setScale(scale).setPosition(cx, cy);
          children.push(bgImg);
        }
        const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
          gameBus.emit("ui:back-to-title");
        });
        children.push(backContainer);
        this.overlayContainer.add(children);
        return;
      }
      if (s.screen === "settings") {
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 532518, 1);
        const children = [baseBg];
        if (this.textures.exists("selector_bg")) {
          const bgImg = this.add.image(cx, cy, "selector_bg");
          const imgW = bgImg.width || 2600;
          const imgH = bgImg.height || 1440;
          const scale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
          bgImg.setScale(scale).setPosition(cx, cy);
          children.push(bgImg);
        }
        const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
          gameBus.emit("ui:back-to-title");
        });
        children.push(backContainer);
        const cardW2 = Math.min(vw - 32, compact ? 380 : 480);
        const cardH2 = Math.min(vh - 48, compact ? 440 : 570);
        const cardLeft = cx - cardW2 * 0.5;
        const cardTop2 = cy - cardH2 * 0.5;
        const cardGfx = this.add.graphics();
        cardGfx.fillStyle(15267571, 0.82);
        cardGfx.fillRoundedRect(cardLeft, cardTop2, cardW2, cardH2, 28);
        cardGfx.lineStyle(2, 16777215, 0.72);
        cardGfx.strokeRoundedRect(cardLeft, cardTop2, cardW2, cardH2, 28);
        const headerH = compact ? 42 : 52;
        const headerW = Math.min(cardW2 - 44, Math.round(cardW2 * 0.78));
        cardGfx.fillStyle(16120826, 0.94);
        cardGfx.fillRoundedRect(cx - headerW * 0.5, cardTop2 + 2, headerW, headerH, {
          tl: 0,
          tr: 0,
          bl: 22,
          br: 22
        });
        children.push(cardGfx);
        const headerFontPx = compact ? 20 : 26;
        const headerTitle = this.add.text(cx, cardTop2 + 2 + headerH * 0.5, t.settingsTitle, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${headerFontPx}px`,
          color: "#6b502a"
        }).setOrigin(0.5);
        children.push(headerTitle);
        const btnCount = 6;
        const bodyTop = cardTop2 + headerH + (compact ? 10 : 14);
        const bodyH = cardTop2 + cardH2 - (compact ? 12 : 16) - bodyTop;
        const btnMaxW = Math.min(cardW2 - 48, 330);
        const gap = compact ? 6 : 10;
        const btnH = Math.min(
          Math.round(btnMaxW * (160 / 431)),
          Math.floor((bodyH - gap * (btnCount - 1)) / btnCount)
        );
        const adjW = Math.min(
          btnMaxW,
          Math.max(Math.round(btnH * (431 / 160)) + 48, compact ? 240 : 280)
        );
        const totalStackH = btnH * btnCount + gap * (btnCount - 1);
        const firstY = bodyTop + (bodyH - totalStackH) * 0.5 + btnH * 0.5;
        const resetBtn = this.makeGlossyMenuButton("btn_menu_shop", adjW, btnH, t.settingsReset, () => {
          gameBus.emit("ui:reset-progress");
        });
        resetBtn.setPosition(cx, firstY);
        const unlockBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.settingsUnlockAll, () => {
          gameBus.emit("ui:unlock-all-levels");
        });
        unlockBtn.setPosition(cx, firstY + (btnH + gap));
        const completeAllBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.settingsCompleteAll, () => {
          gameBus.emit("ui:complete-all-levels");
        });
        completeAllBtn.setPosition(cx, firstY + 2 * (btnH + gap));
        const unlockOrbsBtn = this.makeGlossyMenuButton(
          "btn_menu_settings",
          adjW,
          btnH,
          t.settingsUnlockAllOrbs,
          () => {
            gameBus.emit("ui:unlock-all-orbs");
          }
        );
        unlockOrbsBtn.setPosition(cx, firstY + 3 * (btnH + gap));
        const langBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.settingsLanguageBtn, () => {
          gameBus.emit("ui:toggle-language");
        });
        langBtn.setPosition(cx, firstY + 4 * (btnH + gap));
        const fullscreenLabel = this.isFullscreenActive() ? t.settingsFullscreenOn : t.settingsFullscreenOff;
        const fullscreenBtn = this.makeGlossyMenuButton(
          "btn_menu_settings",
          adjW,
          btnH,
          fullscreenLabel,
          () => {
            this.toggleFullscreen();
          }
        );
        fullscreenBtn.setPosition(cx, firstY + 5 * (btnH + gap));
        children.push(resetBtn, unlockBtn, completeAllBtn, unlockOrbsBtn, langBtn, fullscreenBtn);
        this.overlayContainer.add(children);
        return;
      }
      if (s.screen === "selector") {
        const portrait = vw < vh * 0.92;
        const epDef = getEpisodeDef(s.episodeIndex);
        const epCount = Math.max(1, s.episodeCount || EPISODE_COUNT);
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 532518, 1);
        const children = [baseBg];
        let bgScale = Math.min(vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
        if (this.textures.exists("selector_bg")) {
          const bgImg = this.add.image(cx, cy, "selector_bg");
          const imgW = bgImg.width || 2600;
          const imgH = bgImg.height || 1440;
          bgScale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
          bgImg.setScale(bgScale).setPosition(cx, cy);
          children.push(bgImg);
        }
        const safeScale = Math.min(bgScale, vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
        const safeLeft = cx - BG_SAFE_WIDTH * 0.5 * safeScale;
        const safeTop = cy - BG_SAFE_HEIGHT * 0.5 * safeScale;
        const sx = (px) => safeLeft + px * safeScale;
        const sy = (py) => safeTop + py * safeScale;
        const sz = (dim2) => dim2 * safeScale;
        const insets = getViewportSafeInsets();
        const backMargin = compact ? 12 : 20;
        const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
        const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
          gameBus.emit("ui:back-to-title");
        });
        const backBtnX = vw - insets.right - backMargin - backSize * 0.5;
        const backBtnY = insets.top + backMargin + backSize * 0.5;
        backContainer.setPosition(backBtnX, backBtnY);
        const coinBarGap = compact ? 10 : 14;
        const coinPillH = Math.round(backSize * 0.64);
        const coinIconSize = Math.round(backSize * 0.88);
        const coinFontPx = Math.max(16, Math.round(coinPillH * 0.58));
        const coinCountText = this.add.text(0, 0, `${s.coins}`, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${coinFontPx}px`,
          color: "#ffffff",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5, 0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.45)", 3, false, true);
        const coinPillW = Math.max(
          Math.round(backSize * 1.95),
          Math.ceil(coinIconSize * 0.72 + coinCountText.width + coinPillH * 0.85)
        );
        const coinPillRight = backBtnX - backSize * 0.5 - coinBarGap;
        const coinPillLeft = coinPillRight - coinPillW;
        const coinPillCy = backBtnY;
        const coinPillGfx = this.add.graphics();
        coinPillGfx.fillStyle(726556, 0.34);
        coinPillGfx.fillRoundedRect(
          coinPillLeft + coinIconSize * 0.32,
          coinPillCy - coinPillH * 0.5 + 2,
          coinPillW - coinIconSize * 0.32,
          coinPillH,
          coinPillH * 0.5
        );
        coinPillGfx.fillStyle(4674911, 0.88);
        coinPillGfx.fillRoundedRect(
          coinPillLeft + coinIconSize * 0.32,
          coinPillCy - coinPillH * 0.5,
          coinPillW - coinIconSize * 0.32,
          coinPillH,
          coinPillH * 0.5
        );
        coinPillGfx.lineStyle(1.5, 16777215, 0.24);
        coinPillGfx.strokeRoundedRect(
          coinPillLeft + coinIconSize * 0.32,
          coinPillCy - coinPillH * 0.5,
          coinPillW - coinIconSize * 0.32,
          coinPillH,
          coinPillH * 0.5
        );
        const coinIconCx = coinPillLeft + coinIconSize * 0.48;
        const coinImg = this.textures.exists("hud_coin") ? this.add.image(coinIconCx, coinPillCy, "hud_coin").setOrigin(0.5, 0.5).setDisplaySize(coinIconSize, coinIconSize) : void 0;
        const coinTextAreaLeft = coinIconCx + coinIconSize * 0.44;
        const coinTextAreaRight = coinPillRight - coinPillH * 0.28;
        coinCountText.setPosition((coinTextAreaLeft + coinTextAreaRight) * 0.5, coinPillCy);
        const bossLevelNum = LEVELS.find((lvl) => Boolean(lvl.boss))?.id ?? 15;
        const isBossDefeated = s.completedLevels.includes(bossLevelNum);
        const bossTexKey = isBossDefeated && this.textures.exists(epDef.bossDefeatedKey) ? epDef.bossDefeatedKey : epDef.bossNormalKey;
        const lockedTex = this.textures.exists("lvl_btn_locked") ? "lvl_btn_locked" : "lvl_button_03";
        const openTex = this.textures.exists("lvl_btn_open") ? "lvl_btn_open" : "lvl_button_02";
        const goldTex = this.textures.exists("lvl_btn_gold") ? "lvl_btn_gold" : "lvl_button_01";
        const padlockTex = this.textures.exists("lvl_btn_padlock") ? "lvl_btn_padlock" : "lvl_button_lock";
        const starGoldTex = this.textures.exists("selector_star_gold") ? "selector_star_gold" : "ui_star_filled";
        const starGrayTex = this.textures.exists("selector_star_gray") ? "selector_star_gray" : "ui_star_empty";
        const chestClosedKey = this.textures.exists("selector_chest_closed") ? "selector_chest_closed" : "hud_star";
        const chestOpenKey = this.textures.exists("selector_chest_open") ? "selector_chest_open" : chestClosedKey;
        const epStars = Math.min(s.episodeStarsTotal || 45, Math.max(0, s.episodeStars ?? 0));
        const epStarsTotal = s.episodeStarsTotal || 45;
        const playChestAnimNow = Boolean(s.shouldPlayChestOpen);
        const chestAlreadyOpen = Boolean(s.episodeChestOpened) && !playChestAnimNow;
        const allEpisodeTitles = EPISODES.map((ep) => ep.title[s.language]);
        const allBossNames = EPISODES.map((ep) => ep.bossName[s.language]);
        let levelSelecting = false;
        const buildLevelTile = (idx, tx, ty, uScale) => {
          const levelNum = idx + 1;
          const isUnlocked = levelNum <= s.unlockedLevel;
          const starsEarned = Math.min(3, Math.max(0, s.levelStars[String(levelNum)] ?? 0));
          const tileW = 162 * uScale;
          const tileH = 164 * uScale;
          const tile = this.add.container(tx, ty);
          if (!isUnlocked) {
            const bg = this.add.image(0, 0, lockedTex).setDisplaySize(tileW, tileH);
            const lockIcon = this.add.image(0, 0, padlockTex).setDisplaySize(80 * uScale, 103 * uScale);
            tile.add([bg, lockIcon]);
            tile.setSize(tileW, tileH);
            tile.setInteractive({ useHandCursor: true });
            let lockShakeTween;
            tile.on("pointerdown", () => {
              this.playUiClickOnly();
              if (lockShakeTween) {
                lockShakeTween.stop();
                lockShakeTween = void 0;
              }
              this.tweens.killTweensOf(lockIcon);
              this.tweens.killTweensOf(tile);
              lockIcon.setPosition(0, 0).setAngle(0);
              tile.setPosition(tx, ty).setScale(0.93);
              this.tweens.add({
                targets: tile,
                scaleX: 1,
                scaleY: 1,
                duration: 120,
                ease: "Back.easeOut"
              });
              const shakeAmpX = Math.max(5, Math.round(tileW * 0.075));
              const tileAmpX = Math.max(2, Math.round(tileW * 0.024));
              lockShakeTween = this.tweens.addCounter({
                from: 0,
                to: 1,
                duration: 340,
                ease: "Linear",
                onUpdate: (tw) => {
                  if (!lockIcon.active || !tile.active) return;
                  const p = tw.getValue() ?? 0;
                  const osc = Math.sin(p * Math.PI * 6) * (1 - p);
                  lockIcon.setPosition(osc * shakeAmpX, 0).setAngle(osc * 14);
                  tile.setPosition(tx + osc * tileAmpX, ty);
                },
                onComplete: () => {
                  lockShakeTween = void 0;
                  if (lockIcon.active) lockIcon.setPosition(0, 0).setAngle(0);
                  if (tile.active) tile.setPosition(tx, ty);
                }
              });
            });
          } else {
            const isThreeStar = starsEarned >= 3;
            const texKey = isThreeStar ? goldTex : openTex;
            const bg = this.add.image(0, 0, texKey).setDisplaySize(tileW, tileH);
            const numFontPx = Math.max(14, Math.round(64 * uScale));
            const numText = this.add.text(0, -25 * uScale, `${levelNum}`, {
              fontFamily: "'Baloo Cyrillic', sans-serif",
              fontStyle: "400",
              fontSize: `${numFontPx}px`,
              color: "#4a1c15",
              padding: { x: 2, y: 2 }
            }).setOrigin(0.5);
            tile.add([bg, numText]);
            const starOffsetsX = [-40.5, 0, 40.5];
            const starY = 36 * uScale;
            for (let st = 0; st < 3; st++) {
              const isGold = st < starsEarned;
              const starTex = isGold ? starGoldTex : starGrayTex;
              const starW = (isGold ? 42 : 38) * uScale;
              const starH = (isGold ? 43 : 38) * uScale;
              const starImg = this.add.image(starOffsetsX[st] * uScale, starY, starTex).setDisplaySize(starW, starH);
              tile.add(starImg);
            }
            tile.setSize(tileW, tileH);
            tile.setInteractive({ useHandCursor: true });
            tile.setData("hovered", false);
            tile.setData("pressed", false);
            tile.on("pointerover", () => {
              tile.setData("hovered", true);
              if (tile.getData("pressed") || levelSelecting) return;
              this.tweens.killTweensOf(tile);
              this.tweens.add({ targets: tile, scaleX: 1.06, scaleY: 1.06, duration: 85, ease: "Quad.easeOut" });
            });
            tile.on("pointerout", () => {
              tile.setData("hovered", false);
              tile.setData("pressed", false);
              if (levelSelecting) return;
              this.tweens.killTweensOf(tile);
              this.tweens.add({ targets: tile, scaleX: 1, scaleY: 1, duration: 95, ease: "Quad.easeOut" });
            });
            tile.on("pointerdown", () => {
              if (levelSelecting) return;
              tile.setData("pressed", true);
              this.tweens.killTweensOf(tile);
              this.tweens.add({
                targets: tile,
                scaleX: 0.88,
                scaleY: 0.88,
                duration: 55,
                ease: "Quad.easeOut"
              });
            });
            tile.on("pointerup", () => {
              if (!tile.getData("pressed") || levelSelecting) return;
              tile.setData("pressed", false);
              levelSelecting = true;
              this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
              this.tweens.killTweensOf(tile);
              this.tweens.add({
                targets: tile,
                scaleX: 1,
                scaleY: 1,
                duration: 85,
                ease: "Back.easeOut"
              });
              this.time.delayedCall(90, () => {
                if (this.hudState.screen === "selector") {
                  gameBus.emit("ui:select-level", idx);
                }
              });
            });
          }
          return tile;
        };
        const buildEpisodeDot = (epIdx, dx, dy, uScale) => {
          const isCurrent = epIdx === s.episodeIndex;
          const dotContainer = this.add.container(dx, dy);
          const dotKey = isCurrent ? "selector_dot_active" : "selector_dot_inactive";
          const dotW = (isCurrent ? 51 : 43) * uScale;
          const dotH = (isCurrent ? 53 : 45) * uScale;
          if (this.textures.exists(dotKey)) {
            const dotImg = this.add.image(0, 0, dotKey).setDisplaySize(dotW, dotH);
            dotContainer.add(dotImg);
          } else {
            const r = dotW * 0.5;
            const dotGfx = this.add.graphics();
            dotGfx.fillStyle(isCurrent ? 16777215 : 3885138, 1);
            dotGfx.fillCircle(0, 0, r);
            dotContainer.add(dotGfx);
          }
          const hitSize = Math.max(28, Math.round(58 * uScale));
          const dotHit = this.add.circle(0, 0, hitSize * 0.5, 0, 0);
          dotContainer.addAt(dotHit, 0);
          dotContainer.setSize(hitSize, hitSize);
          dotContainer.setInteractive({ useHandCursor: true });
          dotContainer.on("pointerover", () => {
            if (!isCurrent) {
              this.tweens.killTweensOf(dotContainer);
              this.tweens.add({ targets: dotContainer, scaleX: 1.2, scaleY: 1.2, duration: 85 });
            }
          });
          dotContainer.on("pointerout", () => {
            this.tweens.killTweensOf(dotContainer);
            this.tweens.add({ targets: dotContainer, scaleX: 1, scaleY: 1, duration: 85 });
          });
          dotContainer.on("pointerdown", () => {
            gameBus.emit("ui:select-episode", epIdx);
          });
          return dotContainer;
        };
        const makeEpisodeArrow = (dir, ax, ay, arrowH) => {
          const arrowTexKey = dir < 0 ? "selector_arrow_left" : "selector_arrow_right";
          const arrowW = Math.round(arrowH * (99 / 186));
          const hitW = Math.max(48, arrowW + 22);
          const hitH = Math.max(70, arrowH + 24);
          const arrowContainer = this.add.container(ax, ay);
          const hitRect = this.add.rectangle(0, 0, hitW, hitH, 0, 0);
          arrowContainer.add(hitRect);
          if (this.textures.exists(arrowTexKey)) {
            const arrowImg = this.add.image(0, 0, arrowTexKey).setDisplaySize(arrowW, arrowH);
            arrowContainer.add(arrowImg);
          } else {
            const gfx = this.add.graphics();
            const halfH = arrowH * 0.44;
            const halfW = arrowW * 0.36;
            gfx.lineStyle(Math.max(7, Math.round(arrowH * 0.12)), 16775388, 0.98);
            gfx.beginPath();
            if (dir < 0) {
              gfx.moveTo(halfW, -halfH);
              gfx.lineTo(-halfW, 0);
              gfx.lineTo(halfW, halfH);
            } else {
              gfx.moveTo(-halfW, -halfH);
              gfx.lineTo(halfW, 0);
              gfx.lineTo(-halfW, halfH);
            }
            gfx.strokePath();
            arrowContainer.add(gfx);
          }
          arrowContainer.setSize(hitW, hitH);
          arrowContainer.setInteractive({ useHandCursor: true });
          arrowContainer.on("pointerover", () => {
            this.tweens.killTweensOf(arrowContainer);
            this.tweens.add({ targets: arrowContainer, scaleX: 1.1, scaleY: 1.1, duration: 90, ease: "Quad.easeOut" });
          });
          arrowContainer.on("pointerout", () => {
            this.tweens.killTweensOf(arrowContainer);
            this.tweens.add({ targets: arrowContainer, scaleX: 1, scaleY: 1, duration: 90, ease: "Quad.easeOut" });
          });
          arrowContainer.on("pointerdown", () => {
            arrowContainer.setScale(0.9);
            gameBus.emit("ui:change-episode", dir);
          });
          return arrowContainer;
        };
        let chestImg;
        let chestCx = 0;
        let chestBottomY = 0;
        let chestDisplayW = 0;
        let chestTargetH = 0;
        const addRewardChest = (cxPos, bottomY, cScale, showOpenGlow) => {
          chestCx = cxPos;
          chestBottomY = bottomY;
          chestTargetH = 122 * cScale;
          if (chestAlreadyOpen && showOpenGlow && this.textures.exists("checkpoint_glow")) {
            const openGlow = this.add.image(chestCx, chestBottomY - chestTargetH * 0.52, "checkpoint_glow").setOrigin(0.5, 0.5).setDisplaySize(chestTargetH * 1.9, chestTargetH * 1.6).setTint(16769400).setAlpha(0.32).setBlendMode(import_phaser5.default.BlendModes.ADD);
            this.tweens.add({
              targets: openGlow,
              alpha: { from: 0.24, to: 0.44 },
              scaleX: { from: openGlow.scaleX * 0.94, to: openGlow.scaleX * 1.06 },
              scaleY: { from: openGlow.scaleY * 0.94, to: openGlow.scaleY * 1.06 },
              duration: 1600,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut"
            });
            children.push(openGlow);
          }
          if (chestAlreadyOpen) {
            chestImg = this.add.image(chestCx, chestBottomY, chestOpenKey).setOrigin(0.5, 1);
            const openH = chestImg.height || 298;
            const openW = chestImg.width || 326;
            const openScale = 128 * cScale / openH;
            chestImg.setScale(openScale);
            chestDisplayW = openW * openScale;
            children.push(chestImg);
            return;
          }
          if (playChestAnimNow) {
            chestImg = this.add.image(chestCx, chestBottomY, chestClosedKey).setOrigin(0.5, 1);
            chestImg.setScale(cScale);
            chestDisplayW = (chestImg.width || 143) * cScale;
            children.push(chestImg);
            return;
          }
          const hasSplitLock = this.textures.exists("selector_chest_closed_body") && this.textures.exists("selector_chest_lock");
          const bodyKey = hasSplitLock ? "selector_chest_closed_body" : chestClosedKey;
          chestImg = this.add.image(chestCx, chestBottomY, bodyKey).setOrigin(0.5, 1);
          chestImg.setScale(cScale);
          chestDisplayW = (chestImg.width || 143) * cScale;
          children.push(chestImg);
          const lockBaseX = chestCx - 28.5 * cScale;
          const lockBaseY = chestBottomY - 61 * cScale;
          let chestLockImg;
          if (hasSplitLock) {
            chestLockImg = this.add.image(lockBaseX, lockBaseY, "selector_chest_lock").setOrigin(0.5357, 0.1286).setScale(cScale);
            children.push(chestLockImg);
          }
          let chestShakeTween;
          const triggerChestLockShake = () => {
            this.playUiClickOnly();
            if (chestShakeTween) {
              chestShakeTween.stop();
              chestShakeTween = void 0;
            }
            chestImg.setPosition(chestCx, chestBottomY).setAngle(0);
            if (chestLockImg?.active) {
              chestLockImg.setPosition(lockBaseX, lockBaseY).setAngle(0);
            }
            const lockAmpX = Math.max(4, Math.round(chestDisplayW * 0.055));
            const bodyAmpX = Math.max(1.5, Math.round(chestDisplayW * 0.018));
            chestShakeTween = this.tweens.addCounter({
              from: 0,
              to: 1,
              duration: 340,
              ease: "Linear",
              onUpdate: (tw) => {
                if (!chestImg.active) return;
                const p = tw.getValue() ?? 0;
                const osc = Math.sin(p * Math.PI * 6) * (1 - p);
                if (chestLockImg?.active) {
                  chestLockImg.setPosition(lockBaseX + osc * lockAmpX, lockBaseY).setAngle(osc * 18);
                  chestImg.setPosition(chestCx + osc * bodyAmpX, chestBottomY);
                } else {
                  chestImg.setPosition(chestCx + osc * lockAmpX, chestBottomY).setAngle(osc * 8);
                }
              },
              onComplete: () => {
                chestShakeTween = void 0;
                if (chestImg.active) chestImg.setPosition(chestCx, chestBottomY).setAngle(0);
                if (chestLockImg?.active) chestLockImg.setPosition(lockBaseX, lockBaseY).setAngle(0);
              }
            });
          };
          chestImg.setInteractive({ useHandCursor: true });
          chestImg.on("pointerdown", triggerChestLockShake);
          if (chestLockImg) {
            chestLockImg.setInteractive({ useHandCursor: true });
            chestLockImg.on("pointerdown", triggerChestLockShake);
          }
        };
        if (!portrait) {
          if (this.textures.exists("selector_pedestal")) {
            const pedImg = this.add.image(sx(1122), sy(840), "selector_pedestal").setOrigin(0, 0).setScale(safeScale);
            children.push(pedImg);
          }
          if (this.textures.exists(bossTexKey)) {
            const isExactEp1Normal = bossTexKey === "selector_guardian";
            const isExactEp1Defeated = bossTexKey === "selector_guardian_defeated";
            const renderBossTexKey = isBossDefeated ? this.getDefeatedBossCleanTextureKey(bossTexKey) : bossTexKey;
            if (isExactEp1Normal || isExactEp1Defeated) {
              const bossCx1920 = isExactEp1Defeated ? 1490.5 : 1458;
              const bossBot1920 = isExactEp1Defeated ? 940 : 925;
              const bossX = sx(bossCx1920);
              const bossY = sy(bossBot1920);
              const bossImg = this.add.image(bossX, bossY, renderBossTexKey).setOrigin(0.5, 1).setScale(safeScale);
              this.tweens.add({
                targets: bossImg,
                scaleY: safeScale * (isBossDefeated ? 1.014 : 1.022),
                scaleX: safeScale * (isBossDefeated ? 0.992 : 0.988),
                duration: isBossDefeated ? 1900 : 1400,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
              });
              children.push(bossImg);
              if (isBossDefeated) {
                this.attachDefeatedBossDizzyStars(
                  bossTexKey,
                  bossImg.width || 435,
                  bossImg.height || 561,
                  bossX,
                  bossY,
                  safeScale,
                  children
                );
              }
            } else {
              const metrics = BOSS_SPRITE_METRICS[bossTexKey] ?? DEFAULT_BOSS_METRICS;
              const bossImg = this.add.image(0, 0, renderBossTexKey).setOrigin(0.5, 1);
              const bW = bossImg.width || 440;
              const bH = bossImg.height || 584;
              const contentW = Math.max(1, bW * metrics.contentWidthRatio);
              const contentH = Math.max(1, bH * metrics.contentHeightRatio);
              const targetVisibleH = sz(470) * metrics.visualHeightMult;
              const maxVisibleW = sz(435) * (metrics.maxWidthMult ?? 1);
              const bScale = Math.min(targetVisibleH / contentH, maxVisibleW / contentW);
              const renderedVisibleW = contentW * bScale;
              const pedestalTopCx = sx(1480);
              const feetY = sy(912);
              const bossY = feetY + bH * bScale * metrics.feetBottomPadRatio;
              const bossX = pedestalTopCx + bW * bScale * (metrics.offsetXRatio ?? 0);
              const shadowW = Math.min(sz(340), Math.max(sz(150), renderedVisibleW * metrics.shadowWidthRatio));
              const shadowH = Math.max(10, Math.round(sz(34)));
              const shadowGfx = this.add.graphics();
              shadowGfx.fillStyle(467224, metrics.hasBakedShadow ? 0.14 : 0.24);
              shadowGfx.fillEllipse(pedestalTopCx, feetY + 1, shadowW, shadowH);
              shadowGfx.fillStyle(333842, metrics.hasBakedShadow ? 0.24 : 0.38);
              shadowGfx.fillEllipse(pedestalTopCx, feetY + 1, shadowW * 0.72, shadowH * 0.66);
              children.push(shadowGfx);
              bossImg.setScale(bScale).setPosition(bossX, bossY);
              this.tweens.add({
                targets: bossImg,
                scaleY: bScale * (isBossDefeated ? 1.014 : 1.022),
                scaleX: bScale * (isBossDefeated ? 0.992 : 0.988),
                duration: isBossDefeated ? 1900 : 1400,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
              });
              children.push(bossImg);
              if (isBossDefeated) {
                this.attachDefeatedBossDizzyStars(bossTexKey, bW, bH, bossX, bossY, bScale, children);
              }
            }
          }
          const maxPlaqueW = sz(225);
          const plaqueFontPx = this.computeUniformFontSize(allBossNames, maxPlaqueW, sz(40), 10, 4);
          const bossPlaqueLabel = this.add.text(sx(1480), sy(985), epDef.bossName[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${plaqueFontPx}px`,
            color: "#3b2a18",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          children.push(bossPlaqueLabel);
          if (this.textures.exists("selector_panel")) {
            const panelImg = this.add.image(sx(185), sy(75), "selector_panel").setOrigin(0, 0).setScale(safeScale);
            children.push(panelImg);
          }
          if (this.textures.exists("selector_title_back")) {
            const titleBackImg = this.add.image(sx(305), sy(91), "selector_title_back").setOrigin(0, 0).setScale(safeScale);
            children.push(titleBackImg);
          }
          const maxHeaderW = sz(670);
          const headerFontPx = this.computeUniformFontSize(allEpisodeTitles, maxHeaderW, sz(60), 12, 4);
          const headerTitle = this.add.text(sx(682), sy(149), epDef.title[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${headerFontPx}px`,
            color: "#6e1b1b",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          children.push(headerTitle);
          const colCentersX = [326.5, 504.25, 682, 859.75, 1037.5];
          const rowCentersY = [316.5, 494.25, 672];
          for (let idx = 0; idx < LEVELS.length; idx++) {
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            children.push(buildLevelTile(idx, sx(colCentersX[col]), sy(rowCentersY[row]), safeScale));
          }
          const dotSpacing1920 = 72.5;
          for (let epIdx = 0; epIdx < epCount; epIdx++) {
            const dx1920 = 682.5 + (epIdx - (epCount - 1) * 0.5) * dotSpacing1920;
            children.push(buildEpisodeDot(epIdx, sx(dx1920), sy(805.5), safeScale));
          }
          if (this.textures.exists("selector_star_counter_back")) {
            const starCounterBg = this.add.image(sx(475), sy(855), "selector_star_counter_back").setOrigin(0, 0).setScale(safeScale);
            children.push(starCounterBg);
          }
          const starCountFontPx = Math.max(14, Math.round(sz(48)));
          const starCountText = this.add.text(sx(654), sy(902), `${epStars}/${epStarsTotal}`, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${starCountFontPx}px`,
            color: "#ffffff",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5, 0.5).setShadow(0, 2, "rgba(0, 0, 0, 0.55)", 3, false, true);
          const maxStarTextW = sz(172);
          if (starCountText.width > maxStarTextW && starCountText.width > 0) {
            starCountText.setScale(maxStarTextW / starCountText.width);
          }
          children.push(starCountText);
          addRewardChest(sx(817.5), sy(965), safeScale, true);
          const arrowH = compact ? Math.max(54, Math.min(96, Math.round(vh * 0.2))) : Math.max(64, Math.min(168, Math.round(Math.min(vh * 0.155, vw * 0.105))));
          const arrowW = Math.round(arrowH * (99 / 186));
          const arrowEdgePad = compact ? 14 : Math.max(18, Math.round(Math.min(vw, vh) * 0.028));
          const leftArrowX = insets.left + arrowEdgePad + arrowW * 0.5;
          const rightArrowX = vw - insets.right - arrowEdgePad - arrowW * 0.5;
          const arrowY = cy;
          children.push(makeEpisodeArrow(-1, leftArrowX, arrowY, arrowH));
          children.push(makeEpisodeArrow(1, rightArrowX, arrowY, arrowH));
        } else {
          const arrowGutter = Math.max(34, Math.round(vw * 0.095));
          const maxPanelW = Math.min(vw - arrowGutter * 2 - 4, 430);
          const maxPanelH = Math.min(Math.round(vh * 0.54), 420);
          const uScale = Math.min(maxPanelW / 968, maxPanelH / 896);
          const panelCx = vw * 0.5;
          const panelTopY = Math.max(insets.top + backMargin + backSize + 8, Math.round(vh * 0.09));
          const pOriginX = panelCx - 683 * uScale;
          const pOriginY = panelTopY - 93 * uScale;
          const px = (x1920) => pOriginX + x1920 * uScale;
          const py = (y1920) => pOriginY + y1920 * uScale;
          const panelBottomY = py(989);
          const availBottomH = Math.max(120, vh - panelBottomY - 8);
          const pedScale = Math.min(vw * 0.68 / 743, availBottomH * 0.42 / 234);
          const pedCx = vw * 0.5;
          const pedBottomY = vh - 6;
          if (this.textures.exists("selector_pedestal")) {
            const pedImg = this.add.image(pedCx, pedBottomY, "selector_pedestal").setOrigin(0.5, 1).setScale(pedScale);
            children.push(pedImg);
          }
          if (this.textures.exists(bossTexKey)) {
            const isExactEp1Normal = bossTexKey === "selector_guardian";
            const isExactEp1Defeated = bossTexKey === "selector_guardian_defeated";
            const renderBossTexKey = isBossDefeated ? this.getDefeatedBossCleanTextureKey(bossTexKey) : bossTexKey;
            const bossImg = this.add.image(0, 0, renderBossTexKey).setOrigin(0.5, 1);
            const pedFeetY = pedBottomY - 162 * pedScale;
            let bScale;
            let bossX = pedCx;
            let bossY = pedFeetY;
            if (isExactEp1Normal || isExactEp1Defeated) {
              const availBossH = Math.max(84, availBottomH - 130 * pedScale);
              bScale = Math.min(pedScale, availBossH / (bossImg.height || 531));
              bossY = pedFeetY + (isExactEp1Defeated ? 28 : 13) * bScale;
            } else {
              const metrics = BOSS_SPRITE_METRICS[bossTexKey] ?? DEFAULT_BOSS_METRICS;
              const bW = bossImg.width || 440;
              const bH = bossImg.height || 584;
              const contentW = Math.max(1, bW * metrics.contentWidthRatio);
              const contentH = Math.max(1, bH * metrics.contentHeightRatio);
              const targetH = Math.max(80, availBottomH - 130 * pedScale) * metrics.visualHeightMult;
              const maxW = Math.max(100, vw * 0.52) * (metrics.maxWidthMult ?? 1);
              bScale = Math.min(targetH / contentH, maxW / contentW);
              bossY = pedFeetY + bH * bScale * metrics.feetBottomPadRatio;
              bossX = pedCx + bW * bScale * (metrics.offsetXRatio ?? 0);
            }
            bossImg.setScale(bScale).setPosition(bossX, bossY);
            this.tweens.add({
              targets: bossImg,
              scaleY: bScale * (isBossDefeated ? 1.014 : 1.022),
              scaleX: bScale * (isBossDefeated ? 0.992 : 0.988),
              duration: isBossDefeated ? 1900 : 1400,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut"
            });
            children.push(bossImg);
            if (isBossDefeated) {
              this.attachDefeatedBossDizzyStars(
                bossTexKey,
                bossImg.width || 435,
                bossImg.height || 561,
                bossX,
                bossY,
                bScale,
                children
              );
            }
          }
          const maxPlaqueW = 225 * pedScale;
          const plaqueFontPx = this.computeUniformFontSize(allBossNames, maxPlaqueW, 40 * pedScale, 9, 4);
          const bossPlaqueLabel = this.add.text(pedCx - 13 * pedScale, pedBottomY - 89 * pedScale, epDef.bossName[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${plaqueFontPx}px`,
            color: "#3b2a18",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          children.push(bossPlaqueLabel);
          if (this.textures.exists("selector_panel")) {
            children.push(this.add.image(px(185), py(75), "selector_panel").setOrigin(0, 0).setScale(uScale));
          }
          if (this.textures.exists("selector_title_back")) {
            children.push(this.add.image(px(305), py(91), "selector_title_back").setOrigin(0, 0).setScale(uScale));
          }
          const maxHeaderW = 670 * uScale;
          const headerFontPx = this.computeUniformFontSize(allEpisodeTitles, maxHeaderW, 60 * uScale, 10, 4);
          const headerTitle = this.add.text(px(682), py(149), epDef.title[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${headerFontPx}px`,
            color: "#6e1b1b",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          children.push(headerTitle);
          const colCentersX = [326.5, 504.25, 682, 859.75, 1037.5];
          const rowCentersY = [316.5, 494.25, 672];
          for (let idx = 0; idx < LEVELS.length; idx++) {
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            children.push(buildLevelTile(idx, px(colCentersX[col]), py(rowCentersY[row]), uScale));
          }
          for (let epIdx = 0; epIdx < epCount; epIdx++) {
            const dx1920 = 682.5 + (epIdx - (epCount - 1) * 0.5) * 72.5;
            children.push(buildEpisodeDot(epIdx, px(dx1920), py(805.5), uScale));
          }
          if (this.textures.exists("selector_star_counter_back")) {
            children.push(
              this.add.image(px(475), py(855), "selector_star_counter_back").setOrigin(0, 0).setScale(uScale)
            );
          }
          const starCountText = this.add.text(px(654), py(902), `${epStars}/${epStarsTotal}`, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${Math.max(13, Math.round(48 * uScale))}px`,
            color: "#ffffff",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5, 0.5).setShadow(0, 1, "rgba(0, 0, 0, 0.55)", 2, false, true);
          children.push(starCountText);
          addRewardChest(px(817.5), py(965), uScale, false);
          const arrowH = 56;
          const arrowW = Math.round(arrowH * (99 / 186));
          const arrowEdgePad = 8;
          const leftArrowX = insets.left + arrowEdgePad + arrowW * 0.5;
          const rightArrowX = vw - insets.right - arrowEdgePad - arrowW * 0.5;
          const arrowY = py(541);
          children.push(makeEpisodeArrow(-1, leftArrowX, arrowY, arrowH));
          children.push(makeEpisodeArrow(1, rightArrowX, arrowY, arrowH));
        }
        children.push(coinPillGfx);
        if (coinImg) children.push(coinImg);
        children.push(coinCountText, backContainer);
        this.overlayContainer.add(children);
        if (playChestAnimNow) {
          this.hudState.shouldPlayChestOpen = false;
          this.hudState.episodeChestOpened = true;
          gameBus.emit("ui:chest-opened", s.episodeIndex);
          this.playChestOpenAnimation(
            chestImg,
            chestCx,
            chestBottomY,
            chestDisplayW,
            chestTargetH,
            chestOpenKey,
            void 0,
            t.selectorChestOpened
          );
        }
        return;
      }
      if (s.screen === "paused" || s.screen === "level_settings") {
        const dim2 = this.add.rectangle(cx, cy, vw, vh, 0, 0.7).setInteractive();
        const uiScale = Math.min(vw / 1920, vh / 1080);
        const sx = (refX) => cx + (refX - 960) * uiScale;
        const sy = (refY) => cy + (refY - 540) * uiScale;
        const pauseFontPx = Math.max(32, Math.round(156 * uiScale));
        const titleY = Math.round(sy(210));
        const pauseWord = this.add.text(cx, titleY, t.pauseWord, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${pauseFontPx}px`,
          color: "#fff6da",
          stroke: "#352010",
          strokeThickness: Math.max(4, Math.round(22 * uiScale)),
          padding: { x: 14, y: 8 }
        }).setOrigin(0.5).setShadow(
          0,
          Math.max(2, Math.round(5 * uiScale)),
          "rgba(0, 0, 0, 0.5)",
          Math.max(4, Math.round(9 * uiScale)),
          true,
          true
        );
        const topSettingsBtn = this.add.container(this.settingsBtnX, this.settingsBtnY);
        const gearDrawSize = Math.round(this.topBtnSize * (112 / 71));
        const gearImg = this.add.image(0, 0, "hud_btn_settings").setOrigin(0.5, 0.5).setDisplaySize(gearDrawSize, gearDrawSize);
        const gearHitSize = Math.max(44, this.topBtnSize);
        topSettingsBtn.add([gearImg]);
        topSettingsBtn.setSize(gearHitSize, gearHitSize);
        topSettingsBtn.setInteractive({ useHandCursor: true });
        let gearPressed = false;
        topSettingsBtn.setScale(0.88);
        this.tweens.add({
          targets: topSettingsBtn,
          scaleX: 1,
          scaleY: 1,
          duration: 130,
          ease: "Back.easeOut"
        });
        topSettingsBtn.on("pointerover", () => {
          gearImg.setTint(16120831);
          if (!gearPressed) {
            this.tweens.killTweensOf(topSettingsBtn);
            this.tweens.add({
              targets: topSettingsBtn,
              scaleX: 1.07,
              scaleY: 1.07,
              duration: 90,
              ease: "Quad.easeOut"
            });
          }
        });
        topSettingsBtn.on("pointerout", () => {
          gearPressed = false;
          gearImg.clearTint();
          this.tweens.killTweensOf(topSettingsBtn);
          this.tweens.add({
            targets: topSettingsBtn,
            scaleX: 1,
            scaleY: 1,
            duration: 90,
            ease: "Quad.easeOut"
          });
        });
        topSettingsBtn.on("pointerdown", () => {
          gearPressed = true;
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          this.tweens.killTweensOf(topSettingsBtn);
          topSettingsBtn.setScale(0.86);
        });
        topSettingsBtn.on("pointerup", () => {
          if (!gearPressed) return;
          gearPressed = false;
          this.tweens.killTweensOf(topSettingsBtn);
          this.tweens.add({
            targets: topSettingsBtn,
            scaleX: 1,
            scaleY: 1,
            duration: 120,
            ease: "Back.easeOut"
          });
          gameBus.emit("ui:open-level-settings");
        });
        const children = [dim2, pauseWord, topSettingsBtn];
        const iconX = sx(646);
        const trackLeft = sx(713);
        const trackW = 600 * uiScale;
        const trackH = 62 * uiScale;
        const knobInset = 26 * uiScale;
        const fillLeft = trackLeft + knobInset;
        const fillRight = trackLeft + trackW - knobInset;
        const knobDisplaySize = 72 * (128 / 84) * uiScale;
        const slider1Y = sy(440);
        const slider2Y = sy(570);
        const fillTexW = 600;
        const fillTexH = 62;
        const buildGlassySlider = (kind, iconKey, iconDisplaySize, initialValue, rowY) => {
          let value = import_phaser5.default.Math.Clamp(initialValue, 0, 1);
          const iconImg = this.add.image(iconX, rowY, iconKey).setOrigin(0.5, 0.5).setDisplaySize(iconDisplaySize, iconDisplaySize);
          const trackImg = this.add.image(trackLeft, rowY, "pause_slider_track").setOrigin(0, 0.5).setDisplaySize(trackW, trackH);
          const fillImg = this.add.image(trackLeft, rowY, "pause_slider_fill").setOrigin(0, 0.5).setDisplaySize(trackW, trackH);
          const knobImg = this.add.image(fillLeft + (fillRight - fillLeft) * value, rowY, "pause_slider_knob").setOrigin(0.5, 0.5).setDisplaySize(knobDisplaySize, knobDisplaySize);
          const syncSliderVisuals = () => {
            const thumbX = fillLeft + (fillRight - fillLeft) * value;
            knobImg.setPosition(thumbX, rowY);
            if (value <= 5e-3) {
              fillImg.setVisible(false);
            } else {
              fillImg.setVisible(true);
              const relRatio = import_phaser5.default.Math.Clamp((thumbX - trackLeft) / Math.max(1, trackW), 0, 1);
              const cropW = Math.max(20, Math.min(fillTexW, Math.round(fillTexW * relRatio)));
              fillImg.setCrop(0, 0, cropW, fillTexH);
            }
          };
          syncSliderVisuals();
          const updateFromWorldX = (worldX) => {
            const next = import_phaser5.default.Math.Clamp((worldX - fillLeft) / Math.max(1, fillRight - fillLeft), 0, 1);
            const snapped = Math.round(next * 100) / 100;
            if (Math.abs(snapped - value) < 5e-3) return;
            value = snapped;
            if (kind === "music") {
              this.hudState.musicVolume = value;
              gameBus.emit("ui:set-music-volume", value);
            } else {
              this.hudState.sfxVolume = value;
              gameBus.emit("ui:set-sfx-volume", value);
            }
            if (knobImg.active && fillImg.active) {
              syncSliderVisuals();
            }
          };
          const hitPad = Math.max(14, Math.round(28 * uiScale));
          const hitZone = this.add.zone(trackLeft + trackW * 0.5, rowY, trackW + hitPad * 2, Math.max(44, Math.round(78 * uiScale))).setOrigin(0.5).setInteractive({ useHandCursor: true });
          hitZone.on("pointerdown", (pointer) => {
            this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
            updateFromWorldX(pointer.worldX);
            this.activeSliderDrag = {
              pointerId: pointer.id,
              kind,
              updateFromClientX: updateFromWorldX
            };
          });
          children.push(iconImg, trackImg, fillImg, knobImg, hitZone);
        };
        buildGlassySlider("sfx", "pause_icon_sound", 68 * uiScale, s.sfxVolume ?? 0.15, slider1Y);
        buildGlassySlider("music", "pause_icon_music", 64 * uiScale, s.musicVolume ?? 0.15, slider2Y);
        const btnDisplaySize = Math.round(228 * (256 / 201) * uiScale);
        const btnCoreSize = Math.round(228 * uiScale);
        const btnSpacing = Math.round(404 * uiScale);
        const btnRowY = sy(827);
        const btnLabelY = sy(1012);
        const btnLabelFontPx = Math.max(14, Math.round(44 * uiScale));
        const maxBtnLabelW = Math.round(360 * uiScale);
        const buildCircularActionBtn = (x, y, texKey, labelStr, onClick) => {
          const btn = this.add.container(x, y);
          const img = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5).setDisplaySize(btnDisplaySize, btnDisplaySize);
          btn.add([img]);
          const hitD = Math.max(44, btnCoreSize);
          btn.setSize(hitD, hitD);
          btn.setInteractive({ useHandCursor: true });
          let pressed = false;
          btn.on("pointerover", () => {
            img.setTint(16120831);
            if (!pressed) {
              this.tweens.killTweensOf(btn);
              this.tweens.add({
                targets: btn,
                scaleX: 1.07,
                scaleY: 1.07,
                duration: 90,
                ease: "Quad.easeOut"
              });
            }
          });
          btn.on("pointerout", () => {
            pressed = false;
            img.clearTint();
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1,
              scaleY: 1,
              duration: 90,
              ease: "Quad.easeOut"
            });
          });
          btn.on("pointerdown", () => {
            pressed = true;
            this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
            this.tweens.killTweensOf(btn);
            btn.setScale(0.86);
          });
          btn.on("pointerup", () => {
            if (!pressed) return;
            pressed = false;
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1,
              scaleY: 1,
              duration: 120,
              ease: "Back.easeOut"
            });
            onClick();
          });
          const lbl = this.add.text(x, btnLabelY, labelStr, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${btnLabelFontPx}px`,
            color: "#ffffff",
            align: "center",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5, 0.5).setShadow(
            0,
            Math.max(1, Math.round(3 * uiScale)),
            "rgba(0, 0, 0, 0.65)",
            Math.max(4, Math.round(6 * uiScale)),
            false,
            true
          );
          if (lbl.width > maxBtnLabelW && lbl.width > 0) {
            lbl.setScale(maxBtnLabelW / lbl.width);
          }
          children.push(btn, lbl);
        };
        buildCircularActionBtn(
          cx - btnSpacing,
          btnRowY,
          "pause_btn_selector",
          t.levelSettingsSelector,
          () => gameBus.emit("ui:exit-to-selector")
        );
        buildCircularActionBtn(
          cx,
          btnRowY,
          "pause_btn_restart",
          t.levelSettingsRestart,
          () => gameBus.emit("ui:restart-game")
        );
        buildCircularActionBtn(
          cx + btnSpacing,
          btnRowY,
          "pause_btn_resume",
          t.levelSettingsResume,
          () => gameBus.emit("ui:resume")
        );
        this.overlayContainer.add(children);
        return;
      }
      if (s.screen === "level_clear") {
        this.ensureLevelCompleteEffectTextures();
        const isBossLevel = Boolean(LEVELS[s.levelIndex]?.boss) || s.levelIndex + 1 === 15;
        const dim2 = this.add.rectangle(cx, cy, vw, vh, LEVEL_COMPLETE_DIM_COLOR, LEVEL_COMPLETE_DIM_ALPHA).setInteractive();
        const runId = s.levelClearRunId ?? 0;
        const isFreshOpen = runId !== this.lastLevelClearAnimatedRunId;
        if (isFreshOpen) {
          this.lastLevelClearAnimatedRunId = runId;
          if (isBossLevel && this.cache.audio.exists("sfx_boss_victory")) {
            this.playUiSfx("sfx_boss_victory", 0.88);
          } else {
            this.playUiSfx("sfx_level_complete", 0.8);
          }
        }
        const uiScale = Math.min(vw / 1920, vh / 1080);
        const sx = (refX) => cx + (refX - 960) * uiScale;
        const sy = (refY) => cy + (refY - 540) * uiScale;
        const confettiContainer = this.add.container(0, 0);
        const windowContainer = this.add.container(0, 0);
        const confettiPalette = isBossLevel ? [
          16766784,
          16770431,
          16732754,
          14696699,
          8146431,
          4244735,
          6942894,
          16744619,
          16755520,
          16777215
        ] : [
          16766784,
          16732754,
          4244735,
          6942894,
          16744619,
          16755520,
          11766015,
          16774557
        ];
        const tinselPalette = isBossLevel ? [16769126, 16775388, 16766784, 15368444, 16744619, 8444159, 11010027, 16764032] : [16769126, 16775388, 16744619, 8444159, 11010027, 16764032];
        const confettiList = [];
        const confettiCount = isBossLevel ? compact ? 76 : 118 : compact ? 34 : 52;
        for (let i = 0; i < confettiCount; i++) {
          const startX = import_phaser5.default.Math.FloatBetween(0, vw);
          const startY = isFreshOpen ? import_phaser5.default.Math.FloatBetween(-vh * (isBossLevel ? 0.72 : 0.65), vh * (isBossLevel ? 0.35 : 0.25)) : import_phaser5.default.Math.FloatBetween(-40, vh);
          const sc = import_phaser5.default.Math.FloatBetween(0.55, isBossLevel ? 1.32 : 1.18) * Math.max(0.65, uiScale * 1.15);
          const cImg = this.add.image(startX, startY, "lc_confetti_rect").setOrigin(0.5, 0.5).setTint(confettiPalette[i % confettiPalette.length]).setAlpha(import_phaser5.default.Math.FloatBetween(0.8, 0.98)).setAngle(import_phaser5.default.Math.FloatBetween(0, 360)).setScale(sc, sc);
          confettiContainer.add(cImg);
          confettiList.push({
            img: cImg,
            x: startX,
            y: startY,
            vy: import_phaser5.default.Math.FloatBetween(110, isBossLevel ? 265 : 235) * Math.max(0.75, uiScale * 1.25),
            vx: import_phaser5.default.Math.FloatBetween(-28, 28),
            swayAmp: import_phaser5.default.Math.FloatBetween(14, isBossLevel ? 48 : 42) * Math.max(0.7, uiScale * 1.2),
            swaySpeed: import_phaser5.default.Math.FloatBetween(1.6, 3.6),
            phase: import_phaser5.default.Math.FloatBetween(0, Math.PI * 2),
            rotSpeed: import_phaser5.default.Math.FloatBetween(-180, 180),
            flipSpeed: import_phaser5.default.Math.FloatBetween(3.2, 7.2),
            flipPhase: import_phaser5.default.Math.FloatBetween(0, Math.PI * 2),
            baseScaleX: sc,
            baseScaleY: sc
          });
        }
        const tinselList = [];
        const tinselCount = isBossLevel ? compact ? 30 : 48 : compact ? 14 : 22;
        for (let i = 0; i < tinselCount; i++) {
          const startX = import_phaser5.default.Math.FloatBetween(0, vw);
          const startY = isFreshOpen ? import_phaser5.default.Math.FloatBetween(-vh * 0.78, vh * (isBossLevel ? 0.25 : 0.15)) : import_phaser5.default.Math.FloatBetween(-60, vh);
          const scX = import_phaser5.default.Math.FloatBetween(0.55, isBossLevel ? 1.05 : 0.95) * Math.max(0.65, uiScale * 1.15);
          const scY = import_phaser5.default.Math.FloatBetween(0.72, isBossLevel ? 1.48 : 1.35) * Math.max(0.65, uiScale * 1.15);
          const baseAlpha = import_phaser5.default.Math.FloatBetween(0.65, 0.95);
          const tImg = this.add.image(startX, startY, "lc_tinsel_strip").setOrigin(0.5, 0.5).setTint(tinselPalette[i % tinselPalette.length]).setAlpha(baseAlpha).setScale(scX, scY).setBlendMode(import_phaser5.default.BlendModes.ADD);
          confettiContainer.add(tImg);
          tinselList.push({
            img: tImg,
            x: startX,
            y: startY,
            vy: import_phaser5.default.Math.FloatBetween(82, isBossLevel ? 190 : 168) * Math.max(0.75, uiScale * 1.25),
            swayAmp: import_phaser5.default.Math.FloatBetween(18, 56) * Math.max(0.7, uiScale * 1.2),
            swaySpeed: import_phaser5.default.Math.FloatBetween(1.2, 2.6),
            phase: import_phaser5.default.Math.FloatBetween(0, Math.PI * 2),
            rotAmp: import_phaser5.default.Math.FloatBetween(14, 36),
            rotSpeed: import_phaser5.default.Math.FloatBetween(1.5, 3.2),
            shimmerSpeed: import_phaser5.default.Math.FloatBetween(4, 8),
            baseAlpha
          });
        }
        const starAnimList = [];
        this.levelCompleteAnimState = {
          elapsed: 0,
          vw,
          vh,
          confetti: confettiList,
          tinsel: tinselList,
          stars: starAnimList
        };
        const useBossRibbon = isBossLevel && this.textures.exists("lc_boss_ribbon");
        const ribbonW = (useBossRibbon ? 1190 : 1206) * uiScale;
        const ribbonH = (useBossRibbon ? 370 : 403) * uiScale;
        const ribbonY = sy(useBossRibbon ? 185 : 193);
        const ribbonImg = this.add.image(cx, ribbonY, useBossRibbon ? "lc_boss_ribbon" : "lc_ribbon").setOrigin(0.5, 0.5).setDisplaySize(ribbonW, ribbonH);
        windowContainer.add(ribbonImg);
        if (isBossLevel && s.language === "en" && this.textures.exists("lc_boss_victory_en")) {
          const titleImg = this.add.image(cx, sy(144), "lc_boss_victory_en").setOrigin(0.5, 0.5).setDisplaySize(456 * uiScale, 138 * uiScale);
          windowContainer.add(titleImg);
        } else {
          const titleTexKey = isBossLevel ? this.ensureRibbonTitleTexture(`lc_boss_title_${s.language}`, t.modalBossClearTitle) : this.ensureRibbonTitleTexture(`lc_title_${s.language}`, t.modalClearTitle);
          const titleImg = this.add.image(cx, sy(useBossRibbon ? 152 : 164), titleTexKey).setOrigin(0.5, 0.5).setDisplaySize((isBossLevel ? 760 : 820) * uiScale, (isBossLevel ? 190 : 205) * uiScale);
          windowContainer.add(titleImg);
        }
        const totalStars = import_phaser5.default.Math.Clamp(
          s.levelClearTotalStars ?? s.starsCollected ?? 0,
          0,
          3
        );
        const prevStars = import_phaser5.default.Math.Clamp(
          s.levelClearPrevStars ?? 0,
          0,
          totalStars
        );
        const starBaseSize = 183 * uiScale;
        const starPositions = [
          { x: sx(786), y: sy(383), scaleMult: 1 },
          { x: cx, y: sy(368), scaleMult: 1.03 },
          { x: sx(1134), y: sy(383), scaleMult: 1 }
        ];
        starPositions.forEach((pos, idx) => {
          const targetSize = starBaseSize * pos.scaleMult;
          const emptySlot = this.add.image(pos.x, pos.y, "lc_star_empty").setOrigin(0.5, 0.5).setDisplaySize(targetSize, targetSize);
          windowContainer.add(emptySlot);
          const isEarned = idx < totalStars;
          if (!isEarned) return;
          const isNewlyEarned = isFreshOpen && idx >= prevStars;
          const starImg = this.add.image(pos.x, pos.y, "lc_star_gold").setOrigin(0.5, 0.5).setDisplaySize(targetSize, targetSize);
          windowContainer.add(starImg);
          const sheenTexKey = `lc_star_sheen_${idx}`;
          let sheenImg;
          if (this.textures.exists(sheenTexKey)) {
            sheenImg = this.add.image(pos.x, pos.y, sheenTexKey).setOrigin(0.5, 0.5).setDisplaySize(targetSize, targetSize).setBlendMode(import_phaser5.default.BlendModes.ADD).setVisible(false);
            windowContainer.add(sheenImg);
          }
          const starSparkles = [];
          if (this.textures.exists("sparkle_px")) {
            const glintSpots = [
              { dx: -44, dy: -46, sz: 34, rotDir: 1 },
              { dx: 48, dy: -32, sz: 30, rotDir: -1 },
              { dx: -38, dy: 42, sz: 26, rotDir: 1 }
            ];
            for (const g of glintSpots) {
              const spImg = this.add.image(pos.x + g.dx * uiScale, pos.y + g.dy * uiScale, "sparkle_px").setOrigin(0.5, 0.5).setDisplaySize(g.sz * uiScale, g.sz * uiScale).setBlendMode(import_phaser5.default.BlendModes.ADD).setVisible(false);
              windowContainer.add(spImg);
              starSparkles.push({
                img: spImg,
                active: false,
                elapsed: 0,
                duration: import_phaser5.default.Math.FloatBetween(0.58, 0.85),
                baseScale: spImg.scaleX,
                rotDir: g.rotDir
              });
            }
          }
          const starAnimEntry = {
            slotIdx: idx,
            ready: !isNewlyEarned,
            sheenTexKey,
            sheenImg,
            sheenActive: false,
            sheenElapsed: 0,
            sheenDuration: 0.72,
            sheenCooldown: !isNewlyEarned ? 0.65 + idx * 0.85 : 2.6,
            sparkles: starSparkles,
            sparkleCooldown: !isNewlyEarned ? 0.5 + idx * 0.6 : 1.6,
            lastSparkleIdx: -1
          };
          starAnimList.push(starAnimEntry);
          if (isNewlyEarned) {
            const newOrder = idx - prevStars;
            const startDelay = 200 + newOrder * 250;
            const finalScaleX = starImg.scaleX;
            const finalScaleY = starImg.scaleY;
            starImg.setPosition(pos.x, pos.y - 54 * uiScale).setScale(finalScaleX * 2.1, finalScaleY * 2.1).setAngle(-26).setAlpha(0);
            this.tweens.add({
              targets: starImg,
              y: pos.y,
              scaleX: finalScaleX,
              scaleY: finalScaleY,
              angle: 0,
              alpha: 1,
              duration: 360,
              delay: startDelay,
              ease: "Back.easeOut",
              onStart: () => {
                this.time.delayedCall(120, () => {
                  if (this.hudState.screen !== "level_clear") return;
                  const effVol = this.getScaledSfxVolume(0.72);
                  if (!this.hudState.muted && effVol > 1e-3 && this.cache.audio.exists("sfx_star_place")) {
                    try {
                      this.sound.play("sfx_star_place", {
                        volume: effVol,
                        rate: 1 + newOrder * 0.12
                      });
                    } catch {
                    }
                  }
                });
              },
              onComplete: () => {
                if (!starImg.active || !windowContainer.active) return;
                const ring = this.add.graphics().setPosition(pos.x, pos.y);
                ring.lineStyle(Math.max(2, 5 * uiScale), 16774584, 0.95);
                ring.strokeCircle(0, 0, targetSize * 0.28);
                ring.setBlendMode(import_phaser5.default.BlendModes.ADD);
                windowContainer.add(ring);
                this.tweens.add({
                  targets: ring,
                  scaleX: 2.35,
                  scaleY: 2.35,
                  alpha: 0,
                  duration: 420,
                  ease: "Cubic.easeOut",
                  onComplete: () => {
                    if (ring.active) ring.destroy();
                  }
                });
                if (this.textures.exists("sparkle_px")) {
                  const burstCount = 10;
                  for (let b = 0; b < burstCount; b++) {
                    const ang = b / burstCount * Math.PI * 2 + import_phaser5.default.Math.FloatBetween(-0.2, 0.2);
                    const dist = import_phaser5.default.Math.FloatBetween(54, 108) * uiScale;
                    const bSz = import_phaser5.default.Math.FloatBetween(14, 26) * uiScale;
                    const bImg = this.add.image(pos.x, pos.y, "sparkle_px").setOrigin(0.5, 0.5).setDisplaySize(bSz, bSz).setTint(b % 2 === 0 ? 16776160 : 16766784).setBlendMode(import_phaser5.default.BlendModes.ADD);
                    windowContainer.add(bImg);
                    this.tweens.add({
                      targets: bImg,
                      x: pos.x + Math.cos(ang) * dist,
                      y: pos.y + Math.sin(ang) * dist,
                      angle: import_phaser5.default.Math.Between(-120, 120),
                      scaleX: bImg.scaleX * 0.15,
                      scaleY: bImg.scaleY * 0.15,
                      alpha: 0,
                      duration: import_phaser5.default.Math.Between(360, 560),
                      ease: "Cubic.easeOut",
                      onComplete: () => {
                        if (bImg.active) bImg.destroy();
                      }
                    });
                  }
                }
                starAnimEntry.ready = true;
                starAnimEntry.sheenActive = true;
                starAnimEntry.sheenElapsed = 0;
                if (starAnimEntry.sparkles.length >= 2) {
                  starAnimEntry.sparkles[0].active = true;
                  starAnimEntry.sparkles[0].elapsed = 0;
                  this.time.delayedCall(190, () => {
                    if (starAnimEntry.sparkles[1]?.img?.active) {
                      starAnimEntry.sparkles[1].active = true;
                      starAnimEntry.sparkles[1].elapsed = 0;
                    }
                  });
                }
              }
            });
          }
        });
        let centerTexKey = "";
        let poseX = cx;
        let poseY = sy(760);
        let targetW = 480 * uiScale;
        let targetH = 540 * uiScale;
        if (isBossLevel) {
          const poseNum = import_phaser5.default.Math.Clamp(
            Math.floor(s.bossDefeatPose ?? 1),
            1,
            BOSS_DEFEAT_POSES.length
          );
          const bossPose = BOSS_DEFEAT_POSES[poseNum - 1];
          if (this.textures.exists(bossPose.key)) {
            centerTexKey = bossPose.key;
            poseX = sx(bossPose.cx);
            poseY = sy(bossPose.cy);
            targetW = bossPose.w * uiScale;
            targetH = bossPose.h * uiScale;
          } else {
            const epDef = getEpisodeDef(s.episodeIndex);
            centerTexKey = this.textures.exists(epDef.bossDefeatedKey) ? epDef.bossDefeatedKey : this.textures.exists("selector_guardian_defeated") ? "selector_guardian_defeated" : "";
            if (centerTexKey) {
              const srcImg = this.textures.get(centerTexKey).getSourceImage();
              const natW = Math.max(1, srcImg?.width ?? 435);
              const natH = Math.max(1, srcImg?.height ?? 561);
              const maxBossW = 580 * uiScale;
              const maxBossH = 430 * uiScale;
              const fitScale = Math.min(maxBossW / natW, maxBossH / natH);
              targetW = natW * fitScale;
              targetH = natH * fitScale;
              poseX = cx;
              poseY = sy(735);
            }
          }
        } else {
          const poseNum = import_phaser5.default.Math.Clamp(
            Math.floor(s.levelClearPose ?? 1),
            1,
            LEVEL_COMPLETE_POSES.length
          );
          const pose = LEVEL_COMPLETE_POSES[poseNum - 1];
          if (this.textures.exists(pose.key)) {
            centerTexKey = pose.key;
            poseX = sx(pose.cx);
            poseY = sy(pose.cy);
            targetW = pose.w * uiScale;
            targetH = pose.h * uiScale;
          }
        }
        if (centerTexKey && this.textures.exists(centerTexKey)) {
          let poseShadow = null;
          if (isFreshOpen) {
            poseShadow = this.add.image(poseX + 34 * uiScale, poseY + 38 * uiScale, centerTexKey).setOrigin(0.5, 0.5).setDisplaySize(targetW, targetH).setTint(0).setTintMode(import_phaser5.default.TintModes.FILL).setAlpha(0);
            windowContainer.add(poseShadow);
          }
          const poseImg = this.add.image(poseX, poseY, centerTexKey).setOrigin(0.5, 0.5).setDisplaySize(targetW, targetH);
          windowContainer.add(poseImg);
          if (isFreshOpen) {
            const targetScaleX = poseImg.scaleX;
            const targetScaleY = poseImg.scaleY;
            const slapDelay = 120;
            const slapDur = 210;
            poseImg.setPosition(poseX + 28 * uiScale, poseY - 76 * uiScale).setScale(targetScaleX * 1.48, targetScaleY * 1.24).setAngle(-16).setAlpha(0);
            if (poseShadow) {
              poseShadow.setScale(targetScaleX * 1.18, targetScaleY * 1.06).setAngle(-14);
              this.tweens.add({
                targets: poseShadow,
                alpha: 0.34,
                duration: 80,
                delay: slapDelay,
                ease: "Quad.easeOut"
              });
              this.tweens.add({
                targets: poseShadow,
                x: poseX,
                y: poseY + 4 * uiScale,
                scaleX: targetScaleX * 1.02,
                scaleY: targetScaleY * 0.96,
                angle: 3.5,
                duration: slapDur,
                delay: slapDelay,
                ease: "Cubic.easeIn",
                onComplete: () => {
                  if (!poseShadow || !poseShadow.active) return;
                  this.tweens.add({
                    targets: poseShadow,
                    alpha: 0,
                    duration: 90,
                    ease: "Quad.easeOut",
                    onComplete: () => {
                      if (poseShadow?.active) poseShadow.destroy();
                    }
                  });
                }
              });
            }
            this.tweens.add({
              targets: poseImg,
              alpha: 1,
              duration: 75,
              delay: slapDelay,
              ease: "Quad.easeOut"
            });
            this.tweens.add({
              targets: poseImg,
              x: poseX,
              y: poseY,
              scaleX: targetScaleX * 1.09,
              scaleY: targetScaleY * 0.9,
              angle: 3.5,
              duration: slapDur,
              delay: slapDelay,
              ease: "Cubic.easeIn",
              onComplete: () => {
                if (!poseImg.active || !windowContainer.active) return;
                if (this.textures.exists("sparkle_px")) {
                  const puffCount = isBossLevel ? 10 : 6;
                  for (let p = 0; p < puffCount; p++) {
                    const ang = p / puffCount * Math.PI * 2 + 0.35;
                    const rx = targetW * 0.38;
                    const ry = targetH * 0.36;
                    const sx0 = poseX + Math.cos(ang) * rx;
                    const sy0 = poseY + Math.sin(ang) * ry;
                    const dist = import_phaser5.default.Math.FloatBetween(26, isBossLevel ? 72 : 56) * uiScale;
                    const pSz = import_phaser5.default.Math.FloatBetween(14, isBossLevel ? 28 : 24) * uiScale;
                    const pImg = this.add.image(sx0, sy0, "sparkle_px").setOrigin(0.5, 0.5).setDisplaySize(pSz, pSz).setTint(p % 2 === 0 ? 16777215 : 16766784).setBlendMode(import_phaser5.default.BlendModes.ADD);
                    windowContainer.add(pImg);
                    this.tweens.add({
                      targets: pImg,
                      x: sx0 + Math.cos(ang) * dist,
                      y: sy0 + Math.sin(ang) * dist,
                      angle: import_phaser5.default.Math.Between(-90, 90),
                      scaleX: pImg.scaleX * 0.15,
                      scaleY: pImg.scaleY * 0.15,
                      alpha: 0,
                      duration: import_phaser5.default.Math.Between(280, 460),
                      ease: "Cubic.easeOut",
                      onComplete: () => {
                        if (pImg.active) pImg.destroy();
                      }
                    });
                  }
                }
                this.tweens.add({
                  targets: poseImg,
                  scaleX: targetScaleX * 0.96,
                  scaleY: targetScaleY * 1.04,
                  angle: -1.5,
                  duration: 105,
                  ease: "Quad.easeOut",
                  onComplete: () => {
                    if (!poseImg.active) return;
                    this.tweens.add({
                      targets: poseImg,
                      scaleX: targetScaleX,
                      scaleY: targetScaleY,
                      angle: 0,
                      duration: 135,
                      ease: "Back.easeOut"
                    });
                  }
                });
              }
            });
          }
        }
        if (isBossLevel) {
          const bossDefeatFontPx = Math.max(18, Math.round(62 * uiScale));
          const bossDefeatStrokePx = Math.max(3, Math.round(9 * uiScale));
          const bossDefeatLabel = this.add.text(cx, sy(1002), t.modalBossDefeatSubtitle, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${bossDefeatFontPx}px`,
            color: "#e8c16d",
            stroke: "#26140a",
            strokeThickness: bossDefeatStrokePx,
            align: "center",
            padding: { x: 10, y: 6 }
          }).setOrigin(0.5, 0.5).setShadow(
            0,
            Math.max(2, Math.round(5 * uiScale)),
            "rgba(0, 0, 0, 0.82)",
            Math.max(5, Math.round(10 * uiScale)),
            false,
            true
          );
          const maxSubW = 540 * uiScale;
          const baseSubScale = bossDefeatLabel.width > maxSubW && bossDefeatLabel.width > 0 ? maxSubW / bossDefeatLabel.width : 1;
          bossDefeatLabel.setScale(baseSubScale);
          windowContainer.add(bossDefeatLabel);
          if (isFreshOpen) {
            bossDefeatLabel.setScale(baseSubScale * 0.55).setAlpha(0);
            this.tweens.add({
              targets: bossDefeatLabel,
              scaleX: baseSubScale,
              scaleY: baseSubScale,
              alpha: 1,
              duration: 280,
              delay: 320,
              ease: "Back.easeOut"
            });
          }
        }
        const btnDisplaySize = 335 * uiScale;
        const btnHitSize = Math.max(56, Math.round(268 * uiScale));
        const btnLabelFontPx = Math.max(15, Math.round(46 * uiScale));
        const maxBtnLabelW = 360 * uiScale;
        const buildCircularLevelCompleteButton = (xRef, yRef, labelYRef, texKey, labelStr, onClick) => {
          const bx = sx(xRef);
          const by = sy(yRef);
          const btn = this.add.container(bx, by);
          const bgImg = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5).setDisplaySize(btnDisplaySize, btnDisplaySize);
          btn.add(bgImg);
          btn.setSize(btnHitSize, btnHitSize);
          btn.setInteractive({ useHandCursor: true });
          let pressed = false;
          let hovered = false;
          btn.on("pointerover", () => {
            hovered = true;
            bgImg.setTint(16121851);
            if (!pressed) {
              this.tweens.killTweensOf(btn);
              this.tweens.add({
                targets: btn,
                scaleX: 1.06,
                scaleY: 1.06,
                duration: 100,
                ease: "Quad.easeOut"
              });
            }
          });
          btn.on("pointerout", () => {
            hovered = false;
            pressed = false;
            bgImg.clearTint();
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1,
              scaleY: 1,
              duration: 110,
              ease: "Quad.easeOut"
            });
          });
          btn.on("pointerdown", () => {
            pressed = true;
            this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
            bgImg.setTint(14479078);
            this.tweens.killTweensOf(btn);
            btn.setScale(0.9);
          });
          btn.on("pointerup", () => {
            if (!pressed) return;
            pressed = false;
            if (hovered) bgImg.setTint(16121851);
            else bgImg.clearTint();
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: hovered ? 1.06 : 1,
              scaleY: hovered ? 1.06 : 1,
              duration: 120,
              ease: "Back.easeOut"
            });
            this.playUiSfx("sfx_click", 0.45);
            onClick();
          });
          const lbl = this.add.text(bx, sy(labelYRef), labelStr, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${btnLabelFontPx}px`,
            color: "#ffffff",
            align: "center",
            padding: { x: 6, y: 4 }
          }).setOrigin(0.5, 0.5).setShadow(
            0,
            Math.max(2, Math.round(4 * uiScale)),
            "rgba(0, 0, 0, 0.72)",
            Math.max(4, Math.round(8 * uiScale)),
            false,
            true
          );
          if (lbl.width > maxBtnLabelW && lbl.width > 0) {
            lbl.setScale(maxBtnLabelW / lbl.width);
          }
          windowContainer.add([btn, lbl]);
        };
        buildCircularLevelCompleteButton(
          444,
          790,
          982,
          "pause_btn_selector",
          t.modalClearSelectorBtn,
          () => gameBus.emit("ui:exit-to-selector")
        );
        buildCircularLevelCompleteButton(
          1476,
          790,
          982,
          "pause_btn_resume",
          t.modalClearNextBtn,
          () => gameBus.emit("ui:next-level")
        );
        if (isFreshOpen) {
          windowContainer.setAlpha(0);
          this.tweens.add({
            targets: windowContainer,
            alpha: 1,
            duration: 180,
            ease: "Quad.easeOut"
          });
        }
        this.overlayContainer.add([dim2, confettiContainer, windowContainer]);
        return;
      }
      if (s.screen === "gameover") {
        const dim2 = this.add.rectangle(cx, cy, vw, vh, LEVEL_COMPLETE_DIM_COLOR, LEVEL_COMPLETE_DIM_ALPHA).setInteractive();
        const runId = s.levelFailRunId ?? 0;
        const isFreshOpen = runId !== this.lastLevelFailAnimatedRunId;
        if (isFreshOpen) {
          this.lastLevelFailAnimatedRunId = runId;
          this.playUiSfx("sfx_level_fail", 0.85);
        }
        const uiScale = Math.min(vw / 1920, vh / 1080);
        const sx = (refX) => cx + (refX - 960) * uiScale;
        const sy = (refY) => cy + (refY - 540) * uiScale;
        const windowContainer = this.add.container(0, 0);
        const ribbonW = 1110 * uiScale;
        const ribbonH = 312 * uiScale;
        const ribbonImg = this.add.image(cx, sy(205), "lf_ribbon").setOrigin(0.5, 0.5).setDisplaySize(ribbonW, ribbonH);
        windowContainer.add(ribbonImg);
        const titleTexKey = this.ensureRibbonTitleTexture(`lf_title_${s.language}`, t.modalFailTitle);
        const titleImg = this.add.image(cx, sy(154), titleTexKey).setOrigin(0.5, 0.5).setDisplaySize(820 * uiScale, 205 * uiScale);
        windowContainer.add(titleImg);
        const subFontPx = Math.max(16, Math.round(62 * uiScale));
        const subtitleText = this.add.text(cx, sy(362), t.modalFailSubtitle, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: "400",
          fontSize: `${subFontPx}px`,
          color: "#f4d48c",
          stroke: "#361c10",
          strokeThickness: Math.max(4, Math.round(10 * uiScale)),
          align: "center",
          padding: { x: 8, y: 6 }
        }).setOrigin(0.5, 0.5).setShadow(
          0,
          Math.max(2, Math.round(5 * uiScale)),
          "rgba(0, 0, 0, 0.68)",
          Math.max(4, Math.round(8 * uiScale)),
          true,
          true
        );
        const maxSubW = 760 * uiScale;
        if (subtitleText.width > maxSubW && subtitleText.width > 0) {
          subtitleText.setScale(maxSubW / subtitleText.width);
        }
        windowContainer.add(subtitleText);
        const heartsImg = this.add.image(cx, sy(476), "lf_hearts_empty").setOrigin(0.5, 0.5).setDisplaySize(364 * uiScale, 102 * uiScale);
        windowContainer.add(heartsImg);
        const poseNum = import_phaser5.default.Math.Clamp(
          Math.floor(s.levelFailPose ?? 1),
          1,
          LEVEL_FAIL_POSES.length
        );
        const pose = LEVEL_FAIL_POSES[poseNum - 1];
        if (this.textures.exists(pose.key)) {
          const poseX = sx(pose.cx);
          const poseY = sy(pose.cy);
          const targetW = pose.w * uiScale;
          const targetH = pose.h * uiScale;
          let poseShadow = null;
          if (isFreshOpen) {
            poseShadow = this.add.image(poseX + 34 * uiScale, poseY + 38 * uiScale, pose.key).setOrigin(0.5, 0.5).setDisplaySize(targetW, targetH).setTint(0).setTintMode(import_phaser5.default.TintModes.FILL).setAlpha(0);
            windowContainer.add(poseShadow);
          }
          const poseImg = this.add.image(poseX, poseY, pose.key).setOrigin(0.5, 0.5).setDisplaySize(targetW, targetH);
          windowContainer.add(poseImg);
          if (isFreshOpen) {
            const targetScaleX = poseImg.scaleX;
            const targetScaleY = poseImg.scaleY;
            const slapDelay = 120;
            const slapDur = 210;
            poseImg.setPosition(poseX + 28 * uiScale, poseY - 76 * uiScale).setScale(targetScaleX * 1.48, targetScaleY * 1.24).setAngle(-16).setAlpha(0);
            if (poseShadow) {
              poseShadow.setScale(targetScaleX * 1.18, targetScaleY * 1.06).setAngle(-14);
              this.tweens.add({
                targets: poseShadow,
                alpha: 0.34,
                duration: 80,
                delay: slapDelay,
                ease: "Quad.easeOut"
              });
              this.tweens.add({
                targets: poseShadow,
                x: poseX,
                y: poseY + 4 * uiScale,
                scaleX: targetScaleX * 1.02,
                scaleY: targetScaleY * 0.96,
                angle: 3.5,
                duration: slapDur,
                delay: slapDelay,
                ease: "Cubic.easeIn",
                onComplete: () => {
                  if (!poseShadow || !poseShadow.active) return;
                  this.tweens.add({
                    targets: poseShadow,
                    alpha: 0,
                    duration: 90,
                    ease: "Quad.easeOut",
                    onComplete: () => {
                      if (poseShadow?.active) poseShadow.destroy();
                    }
                  });
                }
              });
            }
            this.tweens.add({
              targets: poseImg,
              alpha: 1,
              duration: 75,
              delay: slapDelay,
              ease: "Quad.easeOut"
            });
            this.tweens.add({
              targets: poseImg,
              x: poseX,
              y: poseY,
              scaleX: targetScaleX * 1.09,
              scaleY: targetScaleY * 0.9,
              angle: 3.5,
              duration: slapDur,
              delay: slapDelay,
              ease: "Cubic.easeIn",
              onComplete: () => {
                if (!poseImg.active || !windowContainer.active) return;
                this.tweens.add({
                  targets: poseImg,
                  scaleX: targetScaleX * 0.96,
                  scaleY: targetScaleY * 1.04,
                  angle: -1.5,
                  duration: 105,
                  ease: "Quad.easeOut",
                  onComplete: () => {
                    if (!poseImg.active) return;
                    this.tweens.add({
                      targets: poseImg,
                      scaleX: targetScaleX,
                      scaleY: targetScaleY,
                      angle: 0,
                      duration: 135,
                      ease: "Back.easeOut"
                    });
                  }
                });
              }
            });
          }
        }
        const btnDisplaySize = 335 * uiScale;
        const btnHitSize = Math.max(56, Math.round(268 * uiScale));
        const btnLabelFontPx = Math.max(15, Math.round(46 * uiScale));
        const maxBtnLabelW = 360 * uiScale;
        const buildCircularFailButton = (xRef, yRef, labelYRef, texKey, labelStr, onClick) => {
          const bx = sx(xRef);
          const by = sy(yRef);
          const btn = this.add.container(bx, by);
          const bgImg = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5).setDisplaySize(btnDisplaySize, btnDisplaySize);
          btn.add(bgImg);
          btn.setSize(btnHitSize, btnHitSize);
          btn.setInteractive({ useHandCursor: true });
          let pressed = false;
          let hovered = false;
          btn.on("pointerover", () => {
            hovered = true;
            bgImg.setTint(16121851);
            if (!pressed) {
              this.tweens.killTweensOf(btn);
              this.tweens.add({
                targets: btn,
                scaleX: 1.06,
                scaleY: 1.06,
                duration: 100,
                ease: "Quad.easeOut"
              });
            }
          });
          btn.on("pointerout", () => {
            hovered = false;
            pressed = false;
            bgImg.clearTint();
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1,
              scaleY: 1,
              duration: 110,
              ease: "Quad.easeOut"
            });
          });
          btn.on("pointerdown", () => {
            pressed = true;
            this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
            bgImg.setTint(14479078);
            this.tweens.killTweensOf(btn);
            btn.setScale(0.9);
          });
          btn.on("pointerup", () => {
            if (!pressed) return;
            pressed = false;
            if (hovered) bgImg.setTint(16121851);
            else bgImg.clearTint();
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: hovered ? 1.06 : 1,
              scaleY: hovered ? 1.06 : 1,
              duration: 120,
              ease: "Back.easeOut"
            });
            this.playUiSfx("sfx_click", 0.45);
            onClick();
          });
          const lbl = this.add.text(bx, sy(labelYRef), labelStr, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: "400",
            fontSize: `${btnLabelFontPx}px`,
            color: "#ffffff",
            align: "center",
            padding: { x: 6, y: 4 }
          }).setOrigin(0.5, 0.5).setShadow(
            0,
            Math.max(2, Math.round(4 * uiScale)),
            "rgba(0, 0, 0, 0.72)",
            Math.max(4, Math.round(8 * uiScale)),
            false,
            true
          );
          if (lbl.width > maxBtnLabelW && lbl.width > 0) {
            lbl.setScale(maxBtnLabelW / lbl.width);
          }
          windowContainer.add([btn, lbl]);
        };
        buildCircularFailButton(
          444,
          790,
          982,
          "pause_btn_selector",
          t.modalFailSelectorBtn,
          () => gameBus.emit("ui:exit-to-selector")
        );
        buildCircularFailButton(
          1476,
          790,
          982,
          "lf_btn_restart",
          t.modalFailRestartBtn,
          () => gameBus.emit("ui:restart-game")
        );
        if (isFreshOpen) {
          windowContainer.setAlpha(0);
          this.tweens.add({
            targets: windowContainer,
            alpha: 1,
            duration: 180,
            ease: "Quad.easeOut"
          });
        }
        this.overlayContainer.add([dim2, windowContainer]);
        return;
      }
      const dim = this.add.rectangle(cx, cy, vw, vh, SCREEN_DIM_COLOR, SCREEN_DIM_ALPHA).setInteractive();
      const cardW = Math.min(vw - 28, 490);
      const cardH = Math.min(vh - 20, compact ? 290 : 330);
      const cardTop = cy - cardH * 0.5;
      const card = this.add.graphics();
      card.fillStyle(1912868, 0.95);
      card.fillRoundedRect(cx - cardW * 0.5, cardTop, cardW, cardH, 14);
      card.lineStyle(3, 15912830, 1);
      card.strokeRoundedRect(cx - cardW * 0.5, cardTop, cardW, cardH, 14);
      let headingText = t.modalPausedTitle;
      let headingColor = "#ffe885";
      let bodyText = t.modalPausedBody;
      let btnLabel = t.modalPausedBtn;
      let btnAction = () => gameBus.emit("ui:resume");
      if (s.screen === "victory") {
        const hasNextEpisode = s.episodeIndex + 1 < (s.episodeCount || EPISODE_COUNT);
        headingText = t.modalVictoryTitle;
        headingColor = "#ffe885";
        bodyText = t.modalVictoryBody(s.levelCount, s.starsCollected, s.starsTotal);
        if (hasNextEpisode) {
          btnLabel = t.modalNextEpisodeBtn;
          btnAction = () => gameBus.emit("ui:next-level");
        } else {
          btnLabel = t.modalVictoryBtn;
          btnAction = () => gameBus.emit("ui:restart-game");
        }
      }
      const heading = this.add.text(cx, cardTop + (compact ? 36 : 44), headingText, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: compact ? "22px" : "28px",
        color: headingColor,
        padding: { x: 4, y: 4 },
        align: "center"
      }).setOrigin(0.5);
      const body = this.add.text(cx, cardTop + (compact ? 104 : 120), bodyText, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: "400",
        fontSize: compact ? "16px" : "19px",
        color: "#ebfff0",
        align: "center",
        lineSpacing: 6,
        wordWrap: { width: cardW - 40 }
      }).setOrigin(0.5);
      const actionBtn = this.makePillButton(
        compact ? 210 : 236,
        compact ? 40 : 44,
        btnLabel,
        btnAction,
        3898703,
        16768888
      );
      actionBtn.setPosition(cx, cardTop + cardH - (compact ? 92 : 104));
      const toSelectorBtn = this.makePillButton(
        compact ? 210 : 236,
        compact ? 36 : 38,
        t.modalToLevelsBtn,
        () => gameBus.emit("ui:exit-to-selector"),
        5914158,
        15254652
      );
      toSelectorBtn.setPosition(cx, cardTop + cardH - (compact ? 44 : 50));
      this.overlayContainer.add([dim, card, heading, body, actionBtn, toSelectorBtn]);
    }
    ensureRibbonTitleTexture(texKey, titleText) {
      if (this.textures.exists(texKey)) {
        return texKey;
      }
      const cw = 1024;
      const ch = 256;
      const canvasTex = this.textures.createCanvas(texKey, cw, ch);
      if (!canvasTex) return texKey;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      let fontSize = 104;
      const maxTextWidth = 760;
      const letterSpacing = 1.5;
      const measureChars = (px) => {
        ctx.font = `400 ${px}px 'Baloo Cyrillic', sans-serif`;
        const chars = Array.from(titleText);
        const widths = chars.map((c) => ctx.measureText(c).width);
        const total = widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;
        return { chars, widths, total };
      };
      let measured = measureChars(fontSize);
      if (measured.total > maxTextWidth && measured.total > 0) {
        fontSize = Math.max(64, Math.floor(fontSize * (maxTextWidth / measured.total)));
        measured = measureChars(fontSize);
      }
      const arcRadius = 1800;
      const apexX = cw * 0.5;
      const apexY = 108;
      const arcCenterY = apexY + arcRadius;
      ctx.font = `400 ${fontSize}px 'Baloo Cyrillic', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.miterLimit = 2;
      const strokeW = Math.max(8, Math.round(fontSize * 0.14));
      const fillGrad = ctx.createLinearGradient(0, -fontSize * 0.48, 0, fontSize * 0.48);
      fillGrad.addColorStop(0, "#fff7a8");
      fillGrad.addColorStop(0.45, "#ffd740");
      fillGrad.addColorStop(1, "#f3a114");
      let cursorX = -measured.total * 0.5;
      for (let i = 0; i < measured.chars.length; i++) {
        const chStr = measured.chars[i];
        const w = measured.widths[i];
        const charCenterOffset = cursorX + w * 0.5;
        const angle = charCenterOffset / arcRadius;
        ctx.save();
        ctx.translate(apexX, arcCenterY);
        ctx.rotate(angle);
        ctx.translate(0, -arcRadius);
        ctx.save();
        ctx.shadowColor = "rgba(42, 8, 4, 0.62)";
        ctx.shadowBlur = 7;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 6;
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = "#4a140c";
        ctx.strokeText(chStr, 0, 0);
        ctx.restore();
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = "#4a140c";
        ctx.strokeText(chStr, 0, 0);
        ctx.fillStyle = fillGrad;
        ctx.fillText(chStr, 0, 0);
        ctx.restore();
        cursorX += w + letterSpacing;
      }
      canvasTex.refresh();
      canvasTex.setFilter(import_phaser5.default.Textures.FilterMode.LINEAR);
      return texKey;
    }
    playChestOpenAnimation(chestImg, chestCx, chestBottomY, chestDisplayW, chestTargetH, openTexKey, chestLabel, openedLabelStr) {
      const chestMidY = chestBottomY - chestTargetH * 0.48;
      const baseScaleX = chestImg.scaleX;
      const baseScaleY = chestImg.scaleY;
      const playSfx = (key, volume, rate = 1) => {
        const effVol = this.getScaledSfxVolume(volume);
        if (!this.hudState.muted && effVol > 1e-3 && this.cache.audio.exists(key)) {
          try {
            this.sound.play(key, { volume: effVol, rate });
          } catch {
          }
        }
      };
      const raysGfx = this.add.graphics().setPosition(chestCx, chestMidY).setAlpha(0);
      const rayCount = 12;
      const rayOuterR = Math.max(chestDisplayW, chestTargetH) * 0.96;
      for (let i = 0; i < rayCount; i++) {
        const a0 = i / rayCount * Math.PI * 2;
        const a1 = a0 + Math.PI * 2 / (rayCount * 2.5);
        raysGfx.fillStyle(i % 2 === 0 ? 16770168 : 16774850, 0.36);
        raysGfx.beginPath();
        raysGfx.moveTo(0, 0);
        raysGfx.lineTo(Math.cos(a0) * rayOuterR, Math.sin(a0) * rayOuterR);
        raysGfx.lineTo(Math.cos(a1) * rayOuterR, Math.sin(a1) * rayOuterR);
        raysGfx.closePath();
        raysGfx.fillPath();
      }
      raysGfx.setBlendMode(import_phaser5.default.BlendModes.ADD);
      const chestIndex = this.overlayContainer.getIndex(chestImg);
      this.overlayContainer.addAt(raysGfx, Math.max(0, chestIndex));
      let auraGlow;
      if (this.textures.exists("checkpoint_glow")) {
        auraGlow = this.add.image(chestCx, chestMidY, "checkpoint_glow").setOrigin(0.5, 0.5).setDisplaySize(chestTargetH * 1.6, chestTargetH * 1.4).setTint(16768875).setAlpha(0).setBlendMode(import_phaser5.default.BlendModes.ADD);
        this.overlayContainer.addAt(auraGlow, Math.max(0, this.overlayContainer.getIndex(chestImg)));
      }
      this.tweens.add({
        targets: raysGfx,
        angle: 360,
        duration: 8500,
        repeat: -1,
        ease: "Linear"
      });
      playSfx("sfx_gem", 0.45, 0.85);
      if (auraGlow) {
        this.tweens.add({
          targets: auraGlow,
          alpha: 0.62,
          scaleX: auraGlow.scaleX * 1.25,
          scaleY: auraGlow.scaleY * 1.25,
          duration: 540,
          ease: "Quad.easeIn"
        });
      }
      this.tweens.add({
        targets: raysGfx,
        alpha: 0.55,
        scaleX: { from: 0.35, to: 0.95 },
        scaleY: { from: 0.35, to: 0.95 },
        duration: 540,
        ease: "Quad.easeOut"
      });
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 520,
        ease: "Quad.easeIn",
        onUpdate: (tw) => {
          if (!chestImg.active) return;
          const p = tw.getValue() ?? 0;
          const shake = Math.sin(p * Math.PI * 10) * (3 + p * 7);
          const tilt = Math.sin(p * Math.PI * 10) * (3 + p * 7);
          chestImg.setPosition(chestCx + shake, chestBottomY);
          chestImg.setAngle(tilt);
          chestImg.setScale(baseScaleX * (1 + p * 0.08), baseScaleY * (1 - p * 0.09));
        },
        onComplete: () => {
          if (!chestImg.active) return;
          chestImg.setPosition(chestCx, chestBottomY).setAngle(0);
          this.tweens.add({
            targets: chestImg,
            scaleX: baseScaleX * 1.18,
            scaleY: baseScaleY * 0.82,
            duration: 100,
            ease: "Quad.easeIn",
            onComplete: () => {
              if (!chestImg.active) return;
              playSfx("sfx_key", 0.65, 1);
              playSfx("sfx_door", 0.52, 1.12);
              chestImg.setTexture(openTexKey);
              const openNaturalW = chestImg.width || 326;
              const openScale = chestDisplayW / openNaturalW;
              chestImg.setScale(openScale * 0.88, openScale * 1.24);
              chestImg.setPosition(chestCx, chestBottomY - 14);
              if (chestLabel?.active) {
                chestLabel.setText(openedLabelStr);
                this.tweens.add({
                  targets: chestLabel,
                  scaleX: { from: 1.18, to: 1 },
                  scaleY: { from: 1.18, to: 1 },
                  duration: 280,
                  ease: "Back.easeOut"
                });
              } else {
                this.onHudToast(openedLabelStr, "#ffe885");
              }
              const flashRing = this.add.graphics().setPosition(chestCx, chestMidY);
              flashRing.lineStyle(5, 16775372, 0.95);
              flashRing.strokeCircle(0, 0, chestTargetH * 0.35);
              flashRing.setBlendMode(import_phaser5.default.BlendModes.ADD);
              this.overlayContainer.add(flashRing);
              this.tweens.add({
                targets: flashRing,
                scaleX: 3.1,
                scaleY: 3.1,
                alpha: 0,
                duration: 540,
                ease: "Cubic.easeOut",
                onComplete: () => {
                  if (flashRing.active) flashRing.destroy();
                }
              });
              if (this.textures.exists("checkpoint_glow")) {
                const burstFlash = this.add.image(chestCx, chestMidY - chestTargetH * 0.08, "checkpoint_glow").setOrigin(0.5, 0.5).setDisplaySize(chestTargetH * 2.6, chestTargetH * 2.2).setTint(16776160).setAlpha(0.95).setBlendMode(import_phaser5.default.BlendModes.ADD);
                this.overlayContainer.add(burstFlash);
                this.tweens.add({
                  targets: burstFlash,
                  scaleX: burstFlash.scaleX * 1.45,
                  scaleY: burstFlash.scaleY * 1.45,
                  alpha: 0,
                  duration: 520,
                  ease: "Cubic.easeOut",
                  onComplete: () => {
                    if (burstFlash.active) burstFlash.destroy();
                  }
                });
              }
              const sparkKey = this.textures.exists("sparkle_px") ? "sparkle_px" : "selector_star_gold";
              const starKey = this.textures.exists("selector_star_gold") ? "selector_star_gold" : sparkKey;
              const sparkTints = [16776688, 16770155, 16762941, 16773798];
              for (let i = 0; i < 28; i++) {
                const useStar = i % 5 === 0;
                const px = chestCx + import_phaser5.default.Math.FloatBetween(-chestDisplayW * 0.28, chestDisplayW * 0.28);
                const py = chestMidY - import_phaser5.default.Math.FloatBetween(0, chestTargetH * 0.16);
                const pImg = this.add.image(px, py, useStar ? starKey : sparkKey).setOrigin(0.5, 0.5).setTint(sparkTints[i % sparkTints.length]).setBlendMode(useStar ? import_phaser5.default.BlendModes.NORMAL : import_phaser5.default.BlendModes.ADD);
                const startSize = useStar ? import_phaser5.default.Math.FloatBetween(11, 18) : import_phaser5.default.Math.FloatBetween(10, 22);
                pImg.setDisplaySize(startSize, startSize);
                this.overlayContainer.add(pImg);
                const angleRad = import_phaser5.default.Math.FloatBetween(-Math.PI * 0.92, -Math.PI * 0.08);
                const dist = import_phaser5.default.Math.FloatBetween(chestTargetH * 0.65, chestTargetH * 1.85);
                const targetX = px + Math.cos(angleRad) * dist;
                const targetY = py + Math.sin(angleRad) * dist - import_phaser5.default.Math.FloatBetween(6, 26);
                const dur = import_phaser5.default.Math.Between(620, 1180);
                const delay = import_phaser5.default.Math.Between(0, 140);
                this.tweens.add({
                  targets: pImg,
                  x: targetX,
                  y: targetY,
                  angle: import_phaser5.default.Math.Between(-160, 160),
                  alpha: { from: 1, to: 0 },
                  scaleX: pImg.scaleX * 0.22,
                  scaleY: pImg.scaleY * 0.22,
                  delay,
                  duration: dur,
                  ease: "Cubic.easeOut",
                  onComplete: () => {
                    if (pImg.active) pImg.destroy();
                  }
                });
              }
              this.tweens.add({
                targets: chestImg,
                y: chestBottomY,
                scaleX: openScale,
                scaleY: openScale,
                duration: 460,
                ease: "Bounce.easeOut"
              });
              this.tweens.add({
                targets: raysGfx,
                alpha: 0,
                scaleX: 0.72,
                scaleY: 0.72,
                duration: 950,
                ease: "Sine.easeInOut",
                onComplete: () => {
                  if (raysGfx.active) raysGfx.destroy();
                }
              });
              if (auraGlow?.active) {
                this.tweens.add({
                  targets: auraGlow,
                  alpha: 0.36,
                  duration: 750,
                  ease: "Sine.easeOut",
                  onComplete: () => {
                    if (!auraGlow?.active) return;
                    this.tweens.add({
                      targets: auraGlow,
                      alpha: { from: 0.26, to: 0.44 },
                      duration: 1500,
                      yoyo: true,
                      repeat: -1,
                      ease: "Sine.easeInOut"
                    });
                  }
                });
              }
            }
          });
        }
      });
    }
  };

  // src/main.ts
  var textProto = import_phaser6.default.GameObjects.Text.prototype;
  if (!textProto._crispPatched) {
    textProto._crispPatched = true;
    const origUpdateText = textProto.updateText;
    textProto.updateText = function() {
      fitReplacementFont(this);
      const targetRes = getTextResolution();
      if (this.style && this.style.resolution < targetRes) {
        this.style.resolution = targetRes;
      }
      const ctx = this.context;
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
      }
      const res = origUpdateText.call(this);
      if (this.texture) {
        this.texture.setFilter(import_phaser6.default.Textures.FilterMode.LINEAR);
      }
      return res;
    };
  }
  function enableTileSpriteHardwareRepeat(game) {
    const renderer = game.renderer;
    const nodes = renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser6.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser6.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  function measureViewport() {
    const container = document.getElementById("game-container");
    const cssW = Math.max(1, Math.round(container?.clientWidth || window.innerWidth || 1280));
    const cssH = Math.max(1, Math.round(container?.clientHeight || window.innerHeight || 720));
    const dpr = computeRenderDpr();
    return {
      cssW,
      cssH,
      dpr,
      backingW: Math.max(1, Math.round(cssW * dpr)),
      backingH: Math.max(1, Math.round(cssH * dpr))
    };
  }
  var phaserGame = null;
  var fontsReady = false;
  var lastBackingW = 0;
  var lastBackingH = 0;
  var lastCssW = 0;
  var lastCssH = 0;
  var lastDpr = 0;
  var orientationGate = document.getElementById("orientation-gate");
  var gameContainer = document.getElementById("game-container");
  var buildInfo = document.getElementById("build-info");
  if (buildInfo) {
    buildInfo.textContent = `Build ${"9"}`;
  }
  function isLandscape() {
    return window.innerWidth >= window.innerHeight;
  }
  function startGame() {
    const initial = measureViewport();
    setDisplayMetrics(initial.cssW, initial.cssH, initial.dpr);
    lastBackingW = initial.backingW;
    lastBackingH = initial.backingH;
    lastCssW = initial.cssW;
    lastCssH = initial.cssH;
    lastDpr = initial.dpr;
    const config = {
      type: import_phaser6.default.AUTO,
      parent: "game-container",
      width: initial.backingW,
      height: initial.backingH,
      backgroundColor: "#000000",
      pixelArt: false,
      antialias: true,
      antialiasGL: true,
      roundPixels: false,
      render: {
        antialias: true,
        antialiasGL: true,
        pixelArt: false,
        roundPixels: false,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scale: {
        mode: import_phaser6.default.Scale.NONE,
        autoCenter: import_phaser6.default.Scale.NO_CENTER,
        width: initial.backingW,
        height: initial.backingH,
        zoom: 1 / initial.dpr
      },
      callbacks: {
        postBoot: (game2) => {
          enableTileSpriteHardwareRepeat(game2);
          const ctx2d = game2.renderer?.gameContext;
          if (ctx2d) {
            ctx2d.imageSmoothingEnabled = true;
            ctx2d.imageSmoothingQuality = "high";
          }
          if (game2.canvas) {
            game2.canvas.style.imageRendering = "auto";
            game2.canvas.style.width = `${initial.cssW}px`;
            game2.canvas.style.height = `${initial.cssH}px`;
          }
          game2.textures.on(import_phaser6.default.Textures.Events.ADD, (key) => {
            if (key === "__DEFAULT" || key === "__MISSING" || key === "__WHITE") return;
            game2.textures.get(key)?.setFilter(import_phaser6.default.Textures.FilterMode.LINEAR);
          });
          game2.scale.updateBounds();
        }
      },
      input: {
        activePointers: 5
      },
      physics: {
        default: "arcade",
        arcade: {
          gravity: { x: 0, y: 1280 },
          debug: false
        }
      },
      scene: [BootScene, GameScene, HudScene]
    };
    const game = new import_phaser6.default.Game(config);
    window.__phaserGame = game;
    console.info(`[Blazzy Tales] Build ${"9"}`);
    return game;
  }
  function syncCanvasResolution() {
    if (!phaserGame?.isBooted || !phaserGame.scale) return;
    const m = measureViewport();
    if (m.backingW === lastBackingW && m.backingH === lastBackingH && m.cssW === lastCssW && m.cssH === lastCssH && m.dpr === lastDpr) {
      return;
    }
    lastBackingW = m.backingW;
    lastBackingH = m.backingH;
    lastCssW = m.cssW;
    lastCssH = m.cssH;
    lastDpr = m.dpr;
    setDisplayMetrics(m.cssW, m.cssH, m.dpr);
    phaserGame.scale.zoom = 1 / m.dpr;
    phaserGame.scale.resize(m.backingW, m.backingH);
    if (phaserGame.canvas) {
      phaserGame.canvas.style.width = `${m.cssW}px`;
      phaserGame.canvas.style.height = `${m.cssH}px`;
    }
    phaserGame.scale.updateBounds();
  }
  function applyOrientation() {
    const landscape = isLandscape();
    document.body.classList.toggle("portrait-blocked", !landscape);
    orientationGate?.setAttribute("aria-hidden", String(landscape));
    gameContainer?.setAttribute("aria-hidden", String(!landscape));
    if (!landscape) {
      phaserGame?.loop.sleep();
      phaserGame?.sound?.pauseAll();
      return;
    }
    if (!phaserGame) {
      if (!fontsReady) return;
      phaserGame = startGame();
      return;
    }
    phaserGame.loop.wake();
    phaserGame.sound?.resumeAll();
  }
  function handleViewportChange() {
    applyOrientation();
    if (isLandscape()) syncCanvasResolution();
  }
  window.addEventListener("resize", handleViewportChange);
  window.addEventListener("orientationchange", handleViewportChange);
  document.addEventListener("fullscreenchange", handleViewportChange);
  document.addEventListener("webkitfullscreenchange", handleViewportChange);
  if (typeof ResizeObserver !== "undefined") {
    const container = document.getElementById("game-container");
    if (container) {
      const ro = new ResizeObserver(() => handleViewportChange());
      ro.observe(container);
    }
  }
  void Promise.all([
    document.fonts.load("400 24px 'Baloo Cyrillic'", "Play \u0418\u0433\u0440\u0430\u0442\u044C"),
    document.fonts.load("700 24px 'Balsamiq Layout Reference'", "Play \u0418\u0433\u0440\u0430\u0442\u044C")
  ]).then(() => {
    fontsReady = true;
    applyOrientation();
  });
  window.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
  });
})();
