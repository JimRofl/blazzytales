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
  var import_phaser4 = __toESM(require_phaser_global());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global());

  // src/i18n.ts
  var LEVEL_NAMES = {
    1: { en: "1-1 Quiet Glade", ru: "1-1 \u0422\u0438\u0445\u0430\u044F \u043F\u043E\u043B\u044F\u043D\u043A\u0430" },
    2: { en: "1-2 Mushroom Canopy", ru: "1-2 \u0413\u0440\u0438\u0431\u043D\u044B\u0435 \u043A\u0440\u043E\u043D\u044B" },
    3: { en: "1-3 Dragon Peak", ru: "1-3 \u0412\u0435\u0440\u0448\u0438\u043D\u0430 \u0434\u0440\u0430\u043A\u043E\u043D\u0430" },
    4: { en: "1-4 Twilight Thicket", ru: "1-4 \u0421\u0443\u043C\u0435\u0440\u0435\u0447\u043D\u0430\u044F \u0447\u0430\u0449\u0430" },
    5: { en: "1-5 Emerald Canyon", ru: "1-5 \u0418\u0437\u0443\u043C\u0440\u0443\u0434\u043D\u044B\u0439 \u043A\u0430\u043D\u044C\u043E\u043D" },
    6: { en: "1-6 Amber Grove", ru: "1-6 \u041E\u0433\u043D\u0435\u043D\u043D\u0430\u044F \u0440\u043E\u0449\u0430" },
    7: { en: "1-7 Misty Pass", ru: "1-7 \u0422\u0443\u043C\u0430\u043D\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u0430\u043B" },
    8: { en: "1-8 Castle Outskirts", ru: "1-8 \u041F\u0440\u0435\u0434\u043C\u0435\u0441\u0442\u044C\u0435 \u0437\u0430\u043C\u043A\u0430" },
    9: { en: "1-9 Fierce Guardian", ru: "1-9 \u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436" }
  };
  var EN = {
    gameTitle: "Dragon Leap",
    loadingForest: "Adventures are loading...",
    menuSettings: "Settings",
    menuStories: "Stories",
    menuCharacter: "Character",
    menuPlay: "Play",
    episodeHeader: "Episode 1: Dark Forest",
    settingsTitle: "Settings",
    settingsReset: "Reset",
    settingsUnlockAll: "Unlock All Levels",
    settingsLanguageBtn: "Language: EN",
    toastProgressReset: "Progress reset!",
    toastAllUnlocked: "All levels unlocked!",
    toastLanguageChanged: "Language: English",
    hudScore: (score) => `Score: ${score}`,
    hudKeyFound: "Key found! To the door!",
    hudKeyWithBoss: "Guardian has the key!",
    hudKeyNotFound: "Key not found",
    hudSoundOn: "SOUND: \u266A",
    hudSoundOff: "SOUND: \xD7",
    hudBack: "BACK",
    bossName: "Fierce Guardian",
    touchMove: "MOVE",
    touchFire: "FIRE",
    touchJump: "JUMP",
    modalPausedTitle: "PAUSED",
    modalPausedBody: "Taking a quick rest in the glade!",
    modalPausedBtn: "RESUME",
    modalClearTitle: "LEVEL CLEAR!",
    modalClearBody: (bonus, score, stars, total) => `Level bonus: +${bonus}
Score: ${score}   \u2022   Stars: ${stars}/${total}`,
    modalClearBtn: "NEXT",
    modalGameOverTitle: "GAME OVER",
    modalGameOverBody: (levelNum, score, highScore) => `All hearts lost!
Restarting Level ${levelNum}.
Score: ${score}   \u2022   Best: ${highScore}`,
    modalGameOverBtn: "RETRY",
    modalVictoryTitle: "VICTORY!",
    modalVictoryBody: (levelCount, score, stars, total, highScore) => `The Fierce Guardian is defeated!
All ${levelCount} levels completed!
Score: ${score}  \u2022  Stars: ${stars}/${total}  \u2022  Best: ${highScore}`,
    modalVictoryBtn: "PLAY AGAIN",
    modalToLevelsBtn: "LEVELS",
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
    gameTitle: "\u041F\u0440\u044B\u0433-\u0414\u0440\u0430\u043A\u043E\u0448\u0430",
    loadingForest: "\u041F\u0440\u0438\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u044E\u0442\u0441\u044F",
    menuSettings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    menuStories: "\u0418\u0441\u0442\u043E\u0440\u0438\u0438",
    menuCharacter: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436",
    menuPlay: "\u0418\u0433\u0440\u0430\u0442\u044C",
    episodeHeader: "\u042D\u043F\u0438\u0437\u043E\u0434 1: \u0422\u0451\u043C\u043D\u044B\u0439 \u043B\u0435\u0441",
    settingsTitle: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    settingsReset: "\u041E\u0431\u043D\u0443\u043B\u0435\u043D\u0438\u0435",
    settingsUnlockAll: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435 \u0443\u0440\u043E\u0432\u043D\u0438",
    settingsLanguageBtn: "\u042F\u0437\u044B\u043A: RU",
    toastProgressReset: "\u041F\u0440\u043E\u0433\u0440\u0435\u0441\u0441 \u0441\u0431\u0440\u043E\u0448\u0435\u043D!",
    toastAllUnlocked: "\u0412\u0441\u0435 \u0443\u0440\u043E\u0432\u043D\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044B!",
    toastLanguageChanged: "\u042F\u0437\u044B\u043A: \u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    hudScore: (score) => `\u041E\u0447\u043A\u0438: ${score}`,
    hudKeyFound: "\u041A\u043B\u044E\u0447 \u043D\u0430\u0439\u0434\u0435\u043D! \u041A \u0434\u0432\u0435\u0440\u0438!",
    hudKeyWithBoss: "\u041A\u043B\u044E\u0447 \u0443 \u0421\u0442\u0440\u0430\u0436\u0430!",
    hudKeyNotFound: "\u041A\u043B\u044E\u0447 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D",
    hudSoundOn: "\u0417\u0412\u0423\u041A: \u266A",
    hudSoundOff: "\u0417\u0412\u0423\u041A: \xD7",
    hudBack: "\u041D\u0410\u0417\u0410\u0414",
    bossName: "\u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436",
    touchMove: "\u0414\u0412\u0418\u0416\u0415\u041D\u0418\u0415",
    touchFire: "\u041E\u0413\u041E\u041D\u042C",
    touchJump: "\u041F\u0420\u042B\u0416\u041E\u041A",
    modalPausedTitle: "\u041F\u0410\u0423\u0417\u0410",
    modalPausedBody: "\u041F\u0435\u0440\u0435\u0434\u043E\u0445\u043D\u0451\u043C \u043D\u0430 \u043F\u043E\u043B\u044F\u043D\u043A\u0435!",
    modalPausedBtn: "\u041F\u0420\u041E\u0414\u041E\u041B\u0416\u0418\u0422\u042C",
    modalClearTitle: "\u0423\u0420\u041E\u0412\u0415\u041D\u042C \u041F\u0420\u041E\u0419\u0414\u0415\u041D!",
    modalClearBody: (bonus, score, stars, total) => `\u0411\u043E\u043D\u0443\u0441 \u0443\u0440\u043E\u0432\u043D\u044F: +${bonus}
\u041E\u0447\u043A\u0438: ${score}   \u2022   \u0417\u0432\u0451\u0437\u0434\u044B: ${stars}/${total}`,
    modalClearBtn: "\u0414\u0410\u041B\u0415\u0415",
    modalGameOverTitle: "\u041F\u041E\u0420\u0410\u0416\u0415\u041D\u0418\u0415",
    modalGameOverBody: (levelNum, score, highScore) => `\u0414\u0440\u0430\u043A\u043E\u0448\u0430 \u043F\u043E\u0442\u0435\u0440\u044F\u043B \u0432\u0441\u0435 \u0441\u0435\u0440\u0434\u0446\u0430!
\u041D\u0430\u0447\u0438\u043D\u0430\u0435\u043C \u0443\u0440\u043E\u0432\u0435\u043D\u044C ${levelNum} \u0437\u0430\u043D\u043E\u0432\u043E.
\u0421\u0447\u0451\u0442: ${score}   \u2022   \u0420\u0435\u043A\u043E\u0440\u0434: ${highScore}`,
    modalGameOverBtn: "\u0417\u0410\u041D\u041E\u0412\u041E",
    modalVictoryTitle: "\u041F\u041E\u0411\u0415\u0414\u0410!",
    modalVictoryBody: (levelCount, score, stars, total, highScore) => `\u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436 \u043F\u043E\u0432\u0435\u0440\u0436\u0435\u043D!
\u0414\u0440\u0430\u043A\u043E\u0448\u0430 \u043F\u0440\u043E\u0448\u0451\u043B \u0432\u0441\u0435 ${levelCount} \u0443\u0440\u043E\u0432\u043D\u0435\u0439!
\u041E\u0447\u043A\u0438: ${score}  \u2022  \u0417\u0432\u0451\u0437\u0434\u044B: ${stars}/${total}  \u2022  \u0420\u0435\u043A\u043E\u0440\u0434: ${highScore}`,
    modalVictoryBtn: "\u0418\u0413\u0420\u0410\u0422\u042C \u0421\u041D\u041E\u0412\u0410",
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
  function getLevelName(levelId, lang) {
    const entry = LEVEL_NAMES[levelId];
    if (!entry) return lang === "ru" ? `\u0423\u0440\u043E\u0432\u0435\u043D\u044C ${levelId}` : `Level ${levelId}`;
    return entry[lang];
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
  var HIGH_SCORE_KEY = "high_score";
  var MAX_LEVELS = 9;
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 3,
    highScore: 0,
    bestLevel: 1,
    unlockedLevel: 1,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
    muted: false,
    language: "en"
  };
  function sanitizeSaveData(raw, extraHigh = 0) {
    const src = raw && typeof raw === "object" ? raw : {};
    const highScore = Math.max(
      Number.isFinite(src.highScore) ? src.highScore : 0,
      Number.isFinite(extraHigh) ? extraHigh : 0
    );
    const rawUnlocked = Number.isFinite(src.unlockedLevel) ? src.unlockedLevel : Number.isFinite(src.bestLevel) ? src.bestLevel : 1;
    const unlockedLevel = Math.max(1, Math.min(MAX_LEVELS, Math.floor(rawUnlocked)));
    const bestLevel = Math.max(
      unlockedLevel,
      Number.isFinite(src.bestLevel) ? Math.min(MAX_LEVELS, Math.max(1, Math.floor(src.bestLevel))) : 1
    );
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
    const language = src.language === "ru" ? "ru" : "en";
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      highScore,
      bestLevel,
      unlockedLevel,
      completedLevels: Array.from(completedSet).sort((a, b) => a - b),
      levelStars,
      levelStarMasks,
      muted: Boolean(src.muted),
      language
    };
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
    return localSave?.language === "ru" ? "ru" : "en";
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    try {
      if (storage) {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 500));
        const [rawSave, rawHigh] = await Promise.race([
          Promise.all([storage.get(SAVE_KEY), storage.get(HIGH_SCORE_KEY, 0)]),
          timeout.then(() => [null, 0])
        ]);
        return sanitizeSaveData(rawSave, rawHigh ?? 0);
      }
    } catch {
    }
    const localSave = safeLocalGet(SAVE_KEY, {});
    const localHigh = safeLocalGet(HIGH_SCORE_KEY, 0);
    return sanitizeSaveData(localSave, localHigh);
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(SAVE_KEY, data).catch(() => {
      });
      void storage.set(HIGH_SCORE_KEY, data.highScore).catch(() => {
      });
    } else {
      safeLocalSet(SAVE_KEY, data);
      safeLocalSet(HIGH_SCORE_KEY, data.highScore);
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
          [SAVE_KEY]: save,
          [HIGH_SCORE_KEY]: save.highScore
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
      const vw = this.scale.width;
      const vh = this.scale.height;
      const barW = Math.min(320, vw - 60);
      const box = this.add.graphics();
      box.fillStyle(2308139, 0.9);
      box.fillRoundedRect(vw * 0.5 - barW * 0.5 - 8, vh * 0.5 - 24, barW + 16, 48, 10);
      box.lineStyle(2, 15254652, 1);
      box.strokeRoundedRect(vw * 0.5 - barW * 0.5 - 8, vh * 0.5 - 24, barW + 16, 48, 10);
      const fill = this.add.graphics();
      const initialLang = getInitialLanguage();
      const label = this.add.text(vw * 0.5, vh * 0.5 - 44, getTranslations(initialLang).loadingForest, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "20px",
        color: "#23382b",
        padding: { x: 6, y: 4 }
      }).setOrigin(0.5);
      this.loadingElements = [box, fill, label];
      this.savePromise = Promise.race([
        loadSaveData(),
        new Promise((resolve) => setTimeout(() => resolve(void 0), 150))
      ]);
      void this.savePromise.then((save) => {
        if (save && label.active && save.language !== initialLang) {
          label.setText(getTranslations(save.language).loadingForest);
        }
      });
      void document.fonts?.ready.then(() => {
        if (label.active) {
          label.updateText();
        }
      });
      this.load.on("progress", (val) => {
        fill.clear();
        fill.fillStyle(16767326, 1);
        fill.fillRoundedRect(vw * 0.5 - barW * 0.5, vh * 0.5 - 12, Math.max(8, barW * val), 24, 6);
      });
      this.load.image("title_bg", "assets/backgrounds/title_bg.jpg");
      this.load.image("selector_bg", "assets/backgrounds/selector_bg.jpg");
      this.load.image("forest_sky", "assets/backgrounds/forest_sky.png");
      this.load.image("forest_mid", "assets/backgrounds/forest_mid.png");
      this.load.image("bg_forest_green", "assets/backgrounds/bg_forest_green.jpg");
      this.load.image("bg_forest_waterfall", "assets/backgrounds/bg_forest_waterfall.jpg");
      this.load.image("bg_forest_autumn", "assets/backgrounds/bg_forest_autumn.jpg");
      this.load.image("bg_forest_twilight", "assets/backgrounds/bg_forest_twilight.jpg");
      this.load.image("bg_forest_storm", "assets/backgrounds/bg_forest_storm.jpg");
      this.load.image("btn_menu_settings", "assets/ui/btn_menu_settings.png");
      this.load.image("btn_menu_shop", "assets/ui/btn_menu_shop.png");
      this.load.image("btn_menu_map", "assets/ui/btn_menu_map.png");
      this.load.image("btn_menu_play", "assets/ui/btn_menu_play.png");
      this.load.image("btn_exit2", "assets/ui/btn_exit2.png");
      this.load.image("lvl_button_01", "assets/ui/lvl_button_01.png");
      this.load.image("lvl_button_02", "assets/ui/lvl_button_02.png");
      this.load.image("lvl_button_03", "assets/ui/lvl_button_03.png");
      this.load.image("lvl_button_lock", "assets/ui/lvl_button_lock.png");
      this.load.image("selector_guardian", "assets/ui/selector_guardian.png");
      this.load.image("dragon_boy_idle", "assets/sprites/dragon_boy_idle.png");
      this.load.image("dragon_boy_happy", "assets/sprites/dragon_boy_happy.png");
      this.load.image("dragon_boy_key_raise", "assets/sprites/dragon_boy_key_raise.png");
      this.load.image("hedgehog", "assets/sprites/hedgehog.png");
      this.load.image("bat", "assets/sprites/bat.png");
      this.load.image("boss_bull", "assets/sprites/boss_bull.png");
      this.load.image("checkpoint_pole", "assets/sprites/checkpoint_pole.png");
      this.load.image("checkpoint_flag", "assets/sprites/checkpoint_flag.png");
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
    }
    async create() {
      for (const key of [
        "dragon_boy_idle",
        "dragon_boy_happy",
        "dragon_boy_key_raise",
        "dragon_boy_run_sheet",
        "dragon_boy_jump_sheet",
        "dragon_boy_flame_sheet",
        "earth_block",
        "moving_platform",
        "bat",
        "bat_fly_anim",
        "boss_bull",
        "boss_bull_charge_anim",
        "boss_bull_angry_anim",
        "boss_bull_jump_ram_anim",
        "bg_forest_green",
        "bg_forest_waterfall",
        "bg_forest_autumn",
        "bg_forest_twilight",
        "bg_forest_storm",
        "title_bg",
        "selector_bg",
        "btn_menu_settings",
        "btn_menu_shop",
        "btn_menu_map",
        "btn_menu_play",
        "btn_exit2",
        "lvl_button_01",
        "lvl_button_02",
        "lvl_button_03",
        "lvl_button_lock",
        "selector_guardian"
      ]) {
        if (this.textures.exists(key)) {
          this.textures.get(key).setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
        }
      }
      this.createParticleTextures();
      this.createAnimations();
      try {
        await Promise.race([
          Promise.all([
            document.fonts.load("16px 'Tovari Sans'"),
            document.fonts.load("24px 'Tovari Sans'"),
            document.fonts.ready
          ]),
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
      const save = await (this.savePromise ?? Promise.race([
        loadSaveData(),
        new Promise((resolve) => setTimeout(() => resolve(void 0), 150))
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
    createParticleTextures() {
      if (!this.textures.exists("sparkle_px")) {
        const tex = this.textures.createCanvas("sparkle_px", 16, 16);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 16, 16);
          ctx.fillStyle = "#fff9c4";
          ctx.fillRect(6, 1, 4, 14);
          ctx.fillRect(1, 6, 14, 4);
          ctx.fillStyle = "#ffd54f";
          ctx.fillRect(4, 4, 8, 8);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(6, 6, 4, 4);
          tex.refresh();
        }
      }
      if (!this.textures.exists("dust_px")) {
        const tex = this.textures.createCanvas("dust_px", 12, 12);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 12, 12);
          ctx.fillStyle = "#f5f0dc";
          ctx.fillRect(2, 2, 8, 8);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(4, 4, 4, 4);
          tex.refresh();
        }
      }
      if (!this.textures.exists("warn_px")) {
        const tex = this.textures.createCanvas("warn_px", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 32, 32);
          ctx.fillStyle = "#5d241b";
          ctx.fillRect(10, 2, 12, 28);
          ctx.fillRect(6, 6, 20, 20);
          ctx.fillRect(2, 10, 28, 12);
          ctx.fillStyle = "#ff7058";
          ctx.fillRect(11, 4, 10, 24);
          ctx.fillRect(4, 11, 24, 10);
          ctx.fillRect(7, 7, 18, 18);
          ctx.fillStyle = "#fff8dc";
          ctx.fillRect(14, 7, 4, 11);
          ctx.fillRect(14, 21, 4, 4);
          tex.refresh();
        }
      }
      if (!this.textures.exists("flame_proj")) {
        const tex = this.textures.createCanvas("flame_proj", 40, 24);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 40, 24);
          ctx.fillStyle = "#ff3d1f";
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
          ctx.fillStyle = "#ff9224";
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
          tex.refresh();
        }
      }
      if (!this.textures.exists("ember_px")) {
        const tex = this.textures.createCanvas("ember_px", 12, 12);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 12, 12);
          ctx.fillStyle = "#ff8c24";
          ctx.fillRect(2, 2, 8, 8);
          ctx.fillStyle = "#fff5a8";
          ctx.fillRect(4, 4, 4, 4);
          tex.refresh();
        }
      }
      const drawPixelHeart = (key, fill, hi, outline) => {
        if (this.textures.exists(key)) return;
        const tex = this.textures.createCanvas(key, 16, 16);
        if (!tex) return;
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 16, 16);
        const rows = [
          "................",
          "..oooo....oooo..",
          ".oFFFFo..oFFFFo.",
          "oFFhhFFooFFFFFFo",
          "oFFhFFFFFFFFFFFo",
          "oFFFFFFFFFFFFFFo",
          "oFFFFFFFFFFFFFFo",
          ".oFFFFFFFFFFFFo.",
          "..oFFFFFFFFFFo..",
          "...oFFFFFFFFo...",
          "....oFFFFFFo....",
          ".....oFFFFo.....",
          "......oFFo......",
          ".......oo.......",
          "................",
          "................"
        ];
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const ch = rows[y][x];
            if (ch === ".") continue;
            ctx.fillStyle = ch === "o" ? outline : ch === "h" ? hi : fill;
            ctx.fillRect(x, y, 1, 1);
          }
        }
        tex.refresh();
      };
      drawPixelHeart("heart_full", "#ff4f70", "#ffd1dc", "#3a141d");
      drawPixelHeart("heart_empty", "#3d2d2b", "#523e3b", "#221513");
      const doorLeafSrc = this.textures.exists("door_leaf") ? this.textures.get("door_leaf").getSourceImage() : null;
      if (doorLeafSrc) {
        if (!this.textures.exists("door_leaf_left")) {
          const tex = this.textures.createCanvas("door_leaf_left", 256, 256);
          if (tex) {
            const ctx = tex.getContext();
            ctx.clearRect(0, 0, 256, 256);
            ctx.drawImage(doorLeafSrc, 0, 0, 128, 256, 0, 0, 128, 256);
            ctx.globalCompositeOperation = "source-atop";
            ctx.fillStyle = "rgba(72, 34, 14, 0.45)";
            ctx.fillRect(126, 0, 2, 256);
            ctx.globalCompositeOperation = "source-over";
            tex.refresh();
          }
        }
        if (!this.textures.exists("door_leaf_right")) {
          const tex = this.textures.createCanvas("door_leaf_right", 256, 256);
          if (tex) {
            const ctx = tex.getContext();
            ctx.clearRect(0, 0, 256, 256);
            ctx.drawImage(doorLeafSrc, 128, 0, 128, 256, 128, 0, 128, 256);
            ctx.globalCompositeOperation = "source-atop";
            ctx.fillStyle = "rgba(72, 34, 14, 0.45)";
            ctx.fillRect(128, 0, 2, 256);
            ctx.globalCompositeOperation = "source-over";
            tex.refresh();
          }
        }
      }
      const doorGlowSrc = this.textures.exists("door_glow") ? this.textures.get("door_glow").getSourceImage() : null;
      if (doorGlowSrc && !this.textures.exists("door_portal_glow")) {
        const tex = this.textures.createCanvas("door_portal_glow", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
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
        }
      }
      if (!this.textures.exists("door_threshold_aura")) {
        const tex = this.textures.createCanvas("door_threshold_aura", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 256, 256);
          const aura = ctx.createRadialGradient(128, 152, 12, 128, 152, 118);
          aura.addColorStop(0, "rgba(255, 244, 178, 0.62)");
          aura.addColorStop(0.45, "rgba(255, 214, 98, 0.26)");
          aura.addColorStop(1, "rgba(255, 195, 70, 0)");
          ctx.fillStyle = aura;
          ctx.fillRect(0, 0, 256, 256);
          tex.refresh();
        }
      }
      if (!this.textures.exists("unlock_ring_px")) {
        const tex = this.textures.createCanvas("unlock_ring_px", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 64, 64);
          ctx.strokeStyle = "rgba(255, 215, 64, 0.85)";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(32, 32, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#fffce0";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(32, 32, 24, 0, Math.PI * 2);
          ctx.stroke();
          tex.refresh();
        }
      }
      const drawUiStar = (key, fillTop, fillBottom, strokeCol, glossAlpha) => {
        if (this.textures.exists(key)) return;
        const size = 48;
        const tex = this.textures.createCanvas(key, size, size);
        if (!tex) return;
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, size, size);
        const cx = size * 0.5;
        const cy = size * 0.52;
        const outerR = 19;
        const innerR = 8.8;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const angle = -Math.PI / 2 + i * Math.PI / 5;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, cy - outerR, 0, cy + outerR);
        grad.addColorStop(0, fillTop);
        grad.addColorStop(1, fillBottom);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 3.2;
        ctx.lineJoin = "round";
        ctx.strokeStyle = strokeCol;
        ctx.stroke();
        if (glossAlpha > 0) {
          ctx.fillStyle = `rgba(255,255,255,${glossAlpha})`;
          ctx.beginPath();
          ctx.ellipse(cx - 3, cy - 6, 4.5, 2.5, -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        tex.refresh();
        tex.setFilter(import_phaser.default.Textures.FilterMode.LINEAR);
      };
      drawUiStar("ui_star_filled", "#fff078", "#f5a60a", "#7c4700", 0.65);
      drawUiStar("ui_star_empty", "#c8c4b4", "#9e9988", "#6b6554", 0.2);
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
          frameRate: 16,
          repeat: 0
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
  var import_phaser2 = __toESM(require_phaser_global());

  // src/audio.ts
  var AudioManager = class {
    constructor(scene, initialMuted = false) {
      this.currentBgmKey = "bgm_menu";
      this.bgmVolume = 0.34;
      this.muted = false;
      this.unlocked = false;
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        } else if (!this.bgm) {
          this.startCurrentBgm();
        }
        return;
      }
      this.unlocked = true;
      const ctx = this.scene.sound.context;
      if (ctx && ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
      this.startCurrentBgm();
    }
    startCurrentBgm() {
      if (!this.scene.cache.audio.exists(this.currentBgmKey)) return;
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
      this.bgm = this.scene.sound.add(this.currentBgmKey, { loop: true, volume: this.bgmVolume });
      if (!this.muted) {
        this.bgm.play();
      }
    }
    setBgmTrack(key, volume = 0.34) {
      this.bgmVolume = volume;
      if (this.currentBgmKey === key && this.bgm) {
        if ("setVolume" in this.bgm && typeof this.bgm.setVolume === "function") {
          this.bgm.setVolume(volume);
        }
        if (this.unlocked && !this.muted && !this.bgm.isPlaying) {
          this.bgm.play();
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
        this.startCurrentBgm();
      }
    }
    getCurrentBgmKey() {
      return this.currentBgmKey;
    }
    playSfx(key, volume = 0.65, rate = 1) {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume, rate });
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      this.scene.sound.mute = mute;
      if (!mute && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    destroy() {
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
    const s3Step = { x: 3860, y: 445, blocks: 1 };
    const s3Perch = { x: 3990, y: 355, blocks: 1 };
    return {
      id: 1,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 1: \u0422\u0438\u0445\u0430\u044F \u043F\u043E\u043B\u044F\u043D\u043A\u0430",
      subtitle: "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0443\u0442\u044C \u0441\u043B\u0435\u0432\u0430 \u043D\u0430\u043F\u0440\u0430\u0432\u043E: \u0441\u043E\u0431\u0435\u0440\u0438 \u043A\u043B\u044E\u0447 \u0438 \u043E\u0442\u043A\u0440\u043E\u0439 \u0434\u0432\u0435\u0440\u044C",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_forest_green" },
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
      background: { type: "image", key: "bg_forest_green" },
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
        { x: 575, y: 1430, endX: 840, endY: 1210, speed: 88 }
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
    const s3Step = { x: 450, y: 445, blocks: 1 };
    const s3Perch = { x: 595, y: 360, blocks: 1 };
    return {
      id: 3,
      name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 3: \u0412\u0435\u0440\u0448\u0438\u043D\u0430 \u0434\u0440\u0430\u043A\u043E\u043D\u0430",
      subtitle: "\u041F\u043E\u0445\u043E\u0434 \u0441\u043F\u0440\u0430\u0432\u0430 \u043D\u0430\u043B\u0435\u0432\u043E \u043F\u043E \u0433\u043E\u0440\u043D\u044B\u043C \u043E\u0441\u0442\u0440\u043E\u0432\u0430\u043C \u043D\u0430\u0434 \u0432\u043E\u0434\u043E\u043F\u0430\u0434\u043E\u043C!",
      worldWidth,
      worldHeight,
      background: { type: "image", key: "bg_forest_waterfall" },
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
        s3Step,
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
        rockAbove(450, s3Step.y, 2.95, 1.5, 330, 260)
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
      background: { type: "image", key: "bg_forest_waterfall" },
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
        s1Perch,
        s2Perch,
        s3Perch,
        s3Return
      ],
      movingPlatforms: [
        { x: 1080, y: 940, endX: 680, endY: 940, speed: 98 },
        { x: 680, y: 1990, endX: 1080, endY: 1990, speed: 104 }
      ],
      mushrooms: [
        { x: 575, y: p12.y, bounceVy: -855 },
        { x: 645, y: p14.y, bounceVy: -860 },
        { x: 455, y: ret1.y, bounceVy: -860 },
        { x: 230, y: s3Perch.y, bounceVy: -855 }
      ],
      hedgehogs: [
        hogOn(p1, 82),
        hogOn(p3, 86),
        hogOn(p5, 88),
        hogOn(p7, 90),
        hogOn(p10, 92),
        hogOn(p11, 84, 52, 28)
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
    const p24 = { x: 615, y: 515, blocks: 2 };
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
      background: { type: "image", key: "bg_forest_autumn" },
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
        { x: 250, y: 1390, endX: 250, endY: 1215, speed: 108 },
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
    const p5 = { x: 2370, y: 1610, blocks: 2 };
    const p6 = { x: 2780, y: 1620, blocks: 3 };
    const p7 = { x: 2740, y: 1435, blocks: 2 };
    const p8 = { x: 2720, y: 1180, blocks: 2 };
    const p9 = { x: 2440, y: 1100, blocks: 2 };
    const p10 = { x: 2620, y: 910, blocks: 2 };
    const p11 = { x: 2920, y: 825, blocks: 2 };
    const p12 = { x: 2780, y: 635, blocks: 2 };
    const pKey = { x: 2950, y: 550, blocks: 2 };
    const p14 = { x: 2560, y: 545, blocks: 3 };
    const p15 = { x: 1810, y: 515, blocks: 2 };
    const p16 = { x: 1530, y: 470, blocks: 1 };
    const p17 = { x: 1235, y: 535, blocks: 2 };
    const p18 = { x: 540, y: 505, blocks: 2 };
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
      background: { type: "image", key: "bg_forest_autumn" },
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
        { x: 1015, y: 535, endX: 745, endY: 505, speed: 124 }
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
        rockAbove(540, p18.y, 2.45, 1.5, 375, 310),
        rockAbove(1390, s3Step.y, 2.5, 1.5, 370, 240)
      ],
      stars: [
        { x: s1Perch.x, y: s1Perch.y - 52 },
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
    const p13 = { x: 500, y: 1300, blocks: 3 };
    const p14 = { x: 955, y: 1015, blocks: 2 };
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
      background: { type: "image", key: "bg_forest_twilight" },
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
        { x: 820, y: 3220, endX: 1120, endY: 3e3, speed: 116 },
        { x: 1090, y: 2690, endX: 740, endY: 2550, speed: 120 },
        { x: 715, y: 2245, endX: 1035, endY: 2030, speed: 124 },
        { x: 1085, y: 1720, endX: 735, endY: 1580, speed: 126 },
        { x: 745, y: 1280, endX: 745, endY: 1020, speed: 122 },
        { x: 1195, y: 745, endX: 1415, endY: 690, speed: 128 }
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
    const p27 = { x: 1700, y: 1465, blocks: 2 };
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
      background: { type: "image", key: "bg_forest_twilight" },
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
        { x: 3300, y: 1880, endX: 3300, endY: 1625, speed: 128 },
        { x: 2735, y: 1320, endX: 2735, endY: 1080, speed: 130 },
        { x: 2545, y: 725, endX: 2260, endY: 685, speed: 136 },
        { x: 1210, y: 560, endX: 945, endY: 520, speed: 138 },
        { x: 965, y: 1455, endX: 1245, endY: 1415, speed: 138 }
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
  var LEVEL_9_BOSS = {
    id: 9,
    name: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C 9: \u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436",
    subtitle: "\u041F\u0435\u0440\u0435\u043F\u0440\u044B\u0433\u043D\u0438 \u043D\u0430 \u0430\u0440\u0435\u043D\u0443, \u0443\u043A\u043B\u043E\u043D\u044F\u0439\u0441\u044F \u043E\u0442 \u0430\u0442\u0430\u043A \u0438 \u043E\u043F\u0430\u043B\u0438 \u0421\u0442\u0440\u0430\u0436\u0430 \u043F\u043B\u0430\u043C\u0435\u043D\u0435\u043C!",
    worldWidth: 1680,
    worldHeight: 900,
    background: {
      type: "image",
      key: "bg_forest_storm"
    },
    spawn: { x: 205, y: 720 },
    keyPos: { x: 1010, y: 685 },
    keyFromBoss: true,
    doorPos: { x: 1525, y: 740 },
    checkpoints: [],
    platforms: [
      // Starting platform right beside the boss arena (disappears once Drakosha jumps onto the arena)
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
      name: "\u0413\u0440\u043E\u0437\u043D\u044B\u0439 \u0421\u0442\u0440\u0430\u0436",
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
    LEVEL_9_BOSS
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
  var FLAME_BONUS_POINTS = 150;
  var HEDGEHOG_MAX_HP = 1;
  var BAT_MAX_HP = 2;
  var ENEMY_HP_BAR_W = 34;
  var ENEMY_HP_BAR_H = 4;
  var HEART_DROP_CHANCE = 0.25;
  var HEART_DROP_LIFETIME = 10;
  var HEART_DROP_BLINK_START = 8;
  var GameScene = class extends import_phaser2.default.Scene {
    constructor() {
      super({ key: "GameScene" });
      this.saveData = {
        ...DEFAULT_SAVE,
        completedLevels: [],
        levelStars: {},
        levelStarMasks: {}
      };
      // State
      this.screen = "title";
      this.levelIndex = 0;
      this.levelBuildId = 0;
      this.score = 0;
      this.levelStartScore = 0;
      this.lives = DEFAULT_MAX_LIVES;
      this.maxLives = DEFAULT_MAX_LIVES;
      this.flameStats = { ...DEFAULT_FLAME_STATS };
      this.hasKey = false;
      this.starsCollected = 0;
      this.starsTotal = 0;
      this.runStarMask = 0;
      this.enemiesDefeated = 0;
      this.celebrating = false;
      this.invulnTimer = 0;
      this.respawnTimer = 0;
      this.levelBonus = 0;
      this.baseZoom = 1.65;
      this.zoomPulseActive = false;
      this.activeCheckpoint = null;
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
      this.flameAnimTimer = 0;
      this.pendingFlameShot = false;
      this.pendingFlameDelay = 0;
      this.flameMouthEmberTimer = 0;
      this.airborneAnimGrace = 0;
      this.animTime = 0;
      this.idleBlinkTimer = 2.6;
      this.idleBlinkActive = 0;
      this.runStepDustTimer = 0;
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
      this.heartDrops = [];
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
        if (levelIndex + 1 > this.saveData.unlockedLevel) {
          return;
        }
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.selectLevel(levelIndex);
      };
      this.onUiNextLevel = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        this.advanceToNextLevel();
      };
      this.onUiRestartGame = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.55);
        if (this.screen === "gameover" || this.screen === "paused") {
          this.restartCurrentLevel();
        } else if (this.screen === "victory") {
          this.selectLevel(0);
        } else {
          this.startNewRun();
        }
      };
      this.onUiResume = () => {
        if (this.screen === "paused") {
          this.audio.playSfx("sfx_click", 0.5);
          this.setScreen("playing");
        }
      };
      this.onUiTogglePause = () => {
        this.togglePause();
      };
      this.onUiToggleMute = () => {
        this.toggleMute();
      };
      this.onUiUnlockAudio = () => {
        this.audio?.unlockAndStartBgm();
      };
      this.onUiFireFlame = () => {
        if (this.screen === "playing" && !this.celebrating && this.respawnTimer <= 0 && this.flameCooldown <= 0) {
          this.audio?.unlockAndStartBgm();
          this.fireFlame();
        }
      };
    }
    get t() {
      return getTranslations(this.saveData.language);
    }
    syncDocumentLanguage() {
      if (typeof document !== "undefined") {
        document.documentElement.lang = this.saveData.language;
        document.title = this.t.gameTitle;
      }
    }
    init(data) {
      if (data?.save) {
        this.saveData = {
          ...DEFAULT_SAVE,
          ...data.save,
          completedLevels: [...data.save.completedLevels ?? []],
          levelStars: { ...data.save.levelStars ?? {} },
          levelStarMasks: { ...data.save.levelStarMasks ?? {} },
          language: data.save.language === "ru" ? "ru" : "en"
        };
      }
      this.syncDocumentLanguage();
      this.screen = "title";
      this.levelIndex = 0;
      this.score = 0;
      this.levelStartScore = 0;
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
      this.pendingFlameShot = false;
      this.pendingFlameDelay = 0;
      this.flameMouthEmberTimer = 0;
      this.airborneAnimGrace = 0;
      this.animTime = 0;
      this.idleBlinkTimer = 2.6;
      this.idleBlinkActive = 0;
      this.runStepDustTimer = 0;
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
      this.heartDropGroup = void 0;
      this.heartDrops = [];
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
      this.audio = new AudioManager(this, this.saveData.muted);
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
        scale: { start: 0.45, end: 0.05 },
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
      this.heartDropGroup = void 0;
      this.heartDrops = [];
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
      this.bgImage = this.add.image(w * 0.5, h * 0.5, "bg_forest_green").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-20);
      this.bgSky = this.add.tileSprite(0, 0, w, h, "forest_sky").setOrigin(0, 0).setScrollFactor(0).setDepth(-20).setVisible(false);
      this.bgMid = this.add.tileSprite(0, 0, w, h, "forest_mid").setOrigin(0, 0).setScrollFactor(0).setDepth(-10).setVisible(false);
      this.bgOverlay = this.add.rectangle(w * 0.5, h * 0.5, w, h, 0, 0).setScrollFactor(0).setDepth(-5).setVisible(false);
      this.layoutParallax();
    }
    applyLevelBackground(level) {
      const bg = level.background;
      if (bg.type === "image") {
        if (this.bgImage) {
          this.bgImage.setTexture(bg.key);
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
      const zoom = Math.max(0.5, this.baseZoom);
      const visW = this.scale.width / zoom;
      const visH = this.scale.height / zoom;
      if (this.bgOverlay) {
        this.bgOverlay.setPosition(cam.width * 0.5, cam.height * 0.5);
        this.bgOverlay.setSize(visW + 60, visH + 60);
      }
      if (this.bgImage && this.bgImage.visible) {
        const texW = this.bgImage.width || 1376;
        const texH = this.bgImage.height || 768;
        const coverScale = Math.max(visW / texW, visH / texH) * 1.14;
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
    }
    setupInputs() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keys = {
        a: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
        w: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
        space: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
        f: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.F),
        x: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.X),
        shift: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SHIFT),
        p: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.P),
        esc: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ESC),
        r: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.R),
        m: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M)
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
    }
    bindUiEvents() {
      gameBus.on("ui:start", this.onUiStart);
      gameBus.on("ui:open-selector", this.onUiOpenSelector);
      gameBus.on("ui:open-settings", this.onUiOpenSettings);
      gameBus.on("ui:back-to-title", this.onUiBackToTitle);
      gameBus.on("ui:exit-to-selector", this.onUiExitToSelector);
      gameBus.on("ui:select-level", this.onUiSelectLevel);
      gameBus.on("ui:next-level", this.onUiNextLevel);
      gameBus.on("ui:restart-game", this.onUiRestartGame);
      gameBus.on("ui:resume", this.onUiResume);
      gameBus.on("ui:toggle-pause", this.onUiTogglePause);
      gameBus.on("ui:toggle-mute", this.onUiToggleMute);
      gameBus.on("ui:reset-progress", this.onUiResetProgress);
      gameBus.on("ui:unlock-all-levels", this.onUiUnlockAllLevels);
      gameBus.on("ui:toggle-language", this.onUiToggleLanguage);
      gameBus.on("ui:unlock-audio", this.onUiUnlockAudio);
      gameBus.on("ui:fire-flame", this.onUiFireFlame);
    }
    unbindUiEvents() {
      gameBus.off("ui:start", this.onUiStart);
      gameBus.off("ui:open-selector", this.onUiOpenSelector);
      gameBus.off("ui:open-settings", this.onUiOpenSettings);
      gameBus.off("ui:back-to-title", this.onUiBackToTitle);
      gameBus.off("ui:exit-to-selector", this.onUiExitToSelector);
      gameBus.off("ui:select-level", this.onUiSelectLevel);
      gameBus.off("ui:next-level", this.onUiNextLevel);
      gameBus.off("ui:restart-game", this.onUiRestartGame);
      gameBus.off("ui:resume", this.onUiResume);
      gameBus.off("ui:toggle-pause", this.onUiTogglePause);
      gameBus.off("ui:toggle-mute", this.onUiToggleMute);
      gameBus.off("ui:reset-progress", this.onUiResetProgress);
      gameBus.off("ui:unlock-all-levels", this.onUiUnlockAllLevels);
      gameBus.off("ui:toggle-language", this.onUiToggleLanguage);
      gameBus.off("ui:unlock-audio", this.onUiUnlockAudio);
      gameBus.off("ui:fire-flame", this.onUiFireFlame);
    }
    handleMenuConfirm() {
      if (this.screen === "title") {
        this.onUiOpenSelector();
      } else if (this.screen === "level_clear") {
        this.onUiNextLevel();
      } else if (this.screen === "gameover" || this.screen === "victory") {
        this.onUiRestartGame();
      } else if (this.screen === "paused") {
        this.onUiResume();
      }
    }
    syncBgmForScreen() {
      if (!this.audio) return;
      if (this.screen === "title" || this.screen === "selector" || this.screen === "settings") {
        this.audio.setBgmTrack("bgm_menu", 0.34);
        return;
      }
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      if (level.boss && this.boss?.engaged) {
        this.audio.setBgmTrack("bgm_boss", 0.42);
      } else {
        this.audio.setBgmTrack("bgm_forest", 0.34);
      }
    }
    setScreen(next) {
      this.screen = next;
      if (this.startHintText?.active) {
        this.startHintText.setVisible(next === "playing");
      }
      if (next === "playing") {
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
        this.audio.playSfx("sfx_click", 0.45);
        this.setScreen("paused");
      } else if (this.screen === "paused") {
        this.audio.playSfx("sfx_click", 0.45);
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
      this.setScreen("selector");
    }
    openSettings() {
      this.setScreen("settings");
    }
    resetProgress() {
      this.saveData = {
        ...DEFAULT_SAVE,
        completedLevels: [],
        levelStars: {},
        levelStarMasks: {},
        muted: this.saveData.muted,
        language: this.saveData.language
      };
      this.score = 0;
      this.levelStartScore = 0;
      this.starsCollected = 0;
      this.runStarMask = 0;
      persistSaveData(this.saveData);
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastProgressReset, "#ffb4a2");
    }
    unlockAllLevels() {
      this.saveData.unlockedLevel = LEVELS.length;
      this.saveData.bestLevel = LEVELS.length;
      persistSaveData(this.saveData);
      this.emitHudState();
      gameBus.emit("hud:toast", this.t.toastAllUnlocked, "#a8ffbe");
    }
    toggleLanguage() {
      this.saveData.language = this.saveData.language === "en" ? "ru" : "en";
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
      this.score = 0;
      this.levelStartScore = 0;
      this.lives = this.maxLives;
      this.hasKey = false;
      this.starsCollected = 0;
      this.runStarMask = 0;
      this.enemiesDefeated = 0;
      this.celebrating = false;
      this.activeCheckpoint = null;
      this.buildLevel(0);
      this.setScreen("selector");
    }
    startNewRun() {
      this.selectLevel(0);
    }
    selectLevel(idx) {
      const clamped = import_phaser2.default.Math.Clamp(idx, 0, LEVELS.length - 1);
      this.score = 0;
      this.levelStartScore = 0;
      this.lives = this.maxLives;
      this.enemiesDefeated = 0;
      this.levelIndex = clamped;
      this.buildLevel(clamped);
      this.setScreen("playing");
    }
    restartCurrentLevel() {
      this.score = this.levelStartScore;
      this.lives = this.maxLives;
      this.buildLevel(this.levelIndex);
      this.setScreen("playing");
    }
    completeCurrentLevel() {
      const levelNum = this.levelIndex + 1;
      if (!this.saveData.completedLevels.includes(levelNum)) {
        this.saveData.completedLevels = [...this.saveData.completedLevels, levelNum].sort((a, b) => a - b);
      }
      const key = String(levelNum);
      const prevMask = this.saveData.levelStarMasks[key] ?? 0;
      const mergedMask = (prevMask | this.runStarMask) & 7;
      this.runStarMask = mergedMask;
      this.starsCollected = countStarMaskBits(mergedMask);
      this.saveData.levelStarMasks = {
        ...this.saveData.levelStarMasks,
        [key]: mergedMask
      };
      this.saveData.levelStars = {
        ...this.saveData.levelStars,
        [key]: this.starsCollected
      };
      if (levelNum < LEVELS.length) {
        this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, levelNum + 1);
        this.saveData.bestLevel = Math.max(this.saveData.bestLevel, levelNum + 1);
      }
      persistSaveData(this.saveData);
    }
    advanceToNextLevel() {
      const nextIdx = this.levelIndex + 1;
      if (nextIdx >= LEVELS.length) {
        this.setScreen("victory");
        return;
      }
      this.levelIndex = nextIdx;
      this.levelStartScore = this.score;
      this.lives = this.maxLives;
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, this.levelIndex + 1);
      this.saveData.bestLevel = Math.max(this.saveData.bestLevel, this.levelIndex + 1);
      persistSaveData(this.saveData);
      this.buildLevel(this.levelIndex);
      this.setScreen("playing");
    }
    clearLevelObjects() {
      this.movingPlatforms = [];
      this.mushrooms = [];
      this.hedgehogs = [];
      this.bats = [];
      this.checkpoints = [];
      this.rockDroppers = [];
      this.heartDrops = [];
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
      if (this.platformGroup?.children) this.platformGroup.clear(true, true);
      if (this.rockGroup?.children) this.rockGroup.clear(true, true);
      if (this.starGroup?.children) this.starGroup.clear(true, true);
      if (this.flameGroup?.children) this.flameGroup.clear(true, true);
      if (this.heartDropGroup?.children) this.heartDropGroup.clear(true, true);
      if (this.levelGroup?.children) this.levelGroup.clear(true, true);
    }
    buildLevel(idx) {
      this.levelBuildId += 1;
      this.clearLevelObjects();
      const level = LEVELS[idx] ?? LEVELS[0];
      this.hasKey = false;
      const savedStarMask = (this.saveData.levelStarMasks[String(level.id)] ?? 0) & 7;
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
      this.flameAnimTimer = 0;
      this.pendingFlameShot = false;
      this.pendingFlameDelay = 0;
      this.flameMouthEmberTimer = 0;
      this.airborneAnimGrace = 0;
      this.idleBlinkTimer = 2.6;
      this.idleBlinkActive = 0;
      this.runStepDustTimer = 0;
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
      }
      this.updateCameraLayout();
      this.applyLevelBackground(level);
      const levelGroup = this.levelGroup ?? (this.levelGroup = this.add.group());
      const platformGroup = this.physics.add.staticGroup();
      const rockGroup = this.physics.add.group({ allowGravity: true, immovable: false });
      const starGroup = this.physics.add.group({ allowGravity: false, immovable: true });
      const flameGroup = this.physics.add.group({ allowGravity: false, immovable: false });
      const heartDropGroup = this.physics.add.group({ allowGravity: true, immovable: false });
      this.platformGroup = platformGroup;
      this.rockGroup = rockGroup;
      this.starGroup = starGroup;
      this.flameGroup = flameGroup;
      this.heartDropGroup = heartDropGroup;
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
      for (const cp of level.checkpoints) {
        const pole = this.add.image(cp.x, cp.y, "checkpoint_pole").setOrigin(0.5, 1).setScale(0.32).setDepth(6);
        const flag = this.add.image(cp.x + 2, cp.y - 22, "checkpoint_flag").setOrigin(0.05, 0.5).setScale(0.085, 0.12).setAlpha(0.78).setTint(12105912).setDepth(7);
        const zone = this.add.zone(cp.x, cp.y - 40, 44, 84);
        this.physics.add.existing(zone, true);
        levelGroup.add(pole);
        levelGroup.add(flag);
        levelGroup.add(zone);
        this.checkpoints.push({
          x: cp.x,
          y: cp.y,
          pole,
          flag,
          zone,
          activated: false
        });
      }
      const doorVisualY = level.doorPos.y + DOOR_GROUND_SINK;
      this.doorGlow = this.add.image(level.doorPos.x, doorVisualY, "door_portal_glow").setOrigin(0.5, 1).setScale(DOOR_SCALE).setDepth(5.5).setVisible(false);
      this.doorAura = this.add.image(level.doorPos.x, doorVisualY, "door_threshold_aura").setOrigin(0.5, 1).setScale(DOOR_SCALE * 1.18).setDepth(5.6).setBlendMode(import_phaser2.default.BlendModes.ADD).setVisible(false);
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
          const ghost = this.add.image(s.x, s.y, "berry_gem").setOrigin(0.5, 0.5).setScale(0.14).setAlpha(0.28).setTint(12110008).setDepth(7.5);
          levelGroup.add(ghost);
          return;
        }
        const star = this.physics.add.sprite(s.x, s.y, "berry_gem_anim", 0).setOrigin(0.5, 0.5).setScale(0.15).setDepth(8);
        starGroup.add(star);
        star.setData("starIndex", starIdx);
        const sBody = star.body;
        sBody.setAllowGravity(false);
        sBody.setImmovable(true);
        sBody.setSize(220, 220);
        sBody.setOffset(146, 146);
        sBody.updateFromGameObject();
        star.play("star_float");
        this.tweens.add({
          targets: star,
          y: s.y - 6,
          duration: 850 + Math.random() * 250,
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
        batSprite.play({ key: "bat_fly", startFrame: import_phaser2.default.Math.Between(0, 9) });
        levelGroup.add(batSprite);
        const barY = startY - 34;
        const hpBarBg = this.add.rectangle(b.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 1838863, 0.85).setOrigin(0.5, 0.5).setDepth(14);
        const hpBarFill = this.add.rectangle(b.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 15087929, 1).setOrigin(0, 0.5).setDepth(14.1);
        levelGroup.add(hpBarBg);
        levelGroup.add(hpBarFill);
        const midX = (b.minX + b.maxX) * 0.5;
        const halfSpan = Math.max(1, (b.maxX - b.minX) * 0.5);
        const initNorm = import_phaser2.default.Math.Clamp((b.x - midX) / halfSpan, -1, 1);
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
        const warnIcon = this.add.image(rd.x, rd.warnY, "warn_px").setScale(1.1).setAlpha(0).setDepth(15);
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
          fontFamily: "'Tovari Sans', sans-serif",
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
          fontFamily: "'Tovari Sans', sans-serif",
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
      for (const mp of this.movingPlatforms) {
        this.physics.add.collider(heartDropGroup, mp.sprite);
      }
      this.physics.add.overlap(this.player, heartDropGroup, (_p, heartObj) => {
        this.handleHeartDropPickup(heartObj);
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
      if (stationary) {
        this.keySprite = this.physics.add.sprite(x, y, "golden_key").setOrigin(0.5, 0.5).setScale(0.21).setDepth(8);
        const keyBody = this.keySprite.body;
        keyBody.setAllowGravity(false);
        keyBody.setImmovable(true);
        keyBody.moves = false;
        keyBody.setSize(90, 210);
        keyBody.setOffset(19, 23);
        keyBody.updateFromGameObject();
        keyBody.prev.copy(keyBody.position);
        keyBody.prevFrame.copy(keyBody.position);
      } else {
        this.keySprite = this.physics.add.sprite(x, y, "golden_key_anim", 0).setOrigin(0.5, 0.5).setScale(0.21).setDepth(8);
        const keyBody = this.keySprite.body;
        keyBody.setAllowGravity(false);
        keyBody.setImmovable(true);
        keyBody.moves = false;
        keyBody.setSize(150, 250);
        keyBody.setOffset(181, 131);
        keyBody.updateFromGameObject();
        keyBody.prev.copy(keyBody.position);
        keyBody.prevFrame.copy(keyBody.position);
        this.keySprite.play("key_float");
        this.tweens.add({
          targets: this.keySprite,
          y: y - 8,
          duration: 950,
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
      this.activeCheckpoint = { x: cp.x, y: cp.y };
      cp.flag.clearTint();
      cp.flag.setAlpha(1);
      this.tweens.killTweensOf(cp.flag);
      this.tweens.add({
        targets: cp.flag,
        y: cp.y - 65,
        scaleX: 0.17,
        scaleY: 0.16,
        duration: 420,
        ease: "Back.easeOut",
        onComplete: () => {
          if (cp.flag.active) {
            this.tweens.add({
              targets: cp.flag,
              angle: { from: -4, to: 5 },
              scaleX: { from: 0.17, to: 0.148 },
              duration: 620,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut"
            });
          }
        }
      });
      this.audio.playSfx("sfx_checkpoint", 0.72);
      this.spawnSparkleBurst(cp.x + 8, cp.y - 64, 18, [16766784, 11075518, 16777215]);
      this.spawnFloatingPopup(cp.x, cp.y - 90, this.t.popupSaved, "#a8ffbe");
      gameBus.emit("hud:toast", this.t.toastCheckpoint, "#a8ffbe");
      this.emitHudState();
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
      const vw = this.scale.width;
      const vh = this.scale.height;
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const isBossLevel = Boolean(level.boss);
      const refW = isBossLevel ? 871 : 765;
      const refH = isBossLevel ? 571 : 500;
      const minZoom = isBossLevel ? 0.81 : 0.92;
      const maxZoom = isBossLevel ? 1.49 : 1.68;
      const fitWorldZoom = Math.max(vw / level.worldWidth, vh / level.worldHeight);
      const targetZoom = import_phaser2.default.Math.Clamp(Math.min(vw / refW, vh / refH), minZoom, maxZoom);
      this.baseZoom = Math.max(targetZoom, fitWorldZoom);
      if (!this.zoomPulseActive) {
        this.cameras.main.setZoom(this.baseZoom);
      }
      this.layoutParallax();
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      if (this.screen === "title" || this.screen === "selector" || this.screen === "settings") {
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
        moveX = import_phaser2.default.Math.Clamp(moveX + touchInputState.moveX, -1, 1);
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
            moveX = import_phaser2.default.Math.Clamp(moveX + (axisX > 0 ? 1 : -1), -1, 1);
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
            h.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
            b.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
        const landedFromFall = !this.wasOnGround && (this.airborneAnimGrace > 0.08 || body.velocity.y > 140);
        this.airborneAnimGrace = 0;
        if (landedFromFall) {
          this.spawnDustBurst(this.player.x, this.player.y, 5);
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
      if (input.flameJustPressed && this.flameCooldown <= 0) {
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
            this.flameMouthEmberTimer = 0.055;
            this.spawnFlameBurst(this.player.x + this.facingDir * 24, this.player.y - 34, 3);
          }
        }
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
      boss.targetX = import_phaser2.default.Math.Clamp(this.player.x, boss.minX, boss.maxX);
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
          boss.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
          boss.sprite.setTint(ragePulse > 0.5 ? 16747122 : 16757398).setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
            boss.sprite.setTint(16759456).setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
          boss.sprite.x = import_phaser2.default.Math.Clamp(boss.sprite.x, boss.minX, boss.maxX);
          boss.vx = 0;
          boss.state = "recover";
          boss.stateTimer = 0.85;
          boss.sprite.setAngle(0);
          if (boss.hitFlashTimer <= 0) {
            boss.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
        boss.targetX = import_phaser2.default.Math.Clamp(this.player.x, boss.minX, boss.maxX);
        boss.targetY = this.player.y;
        boss.dir = boss.targetX >= boss.sprite.x ? 1 : -1;
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.setAngle(0);
        this.applyBossScale(1, 1);
        if (boss.hitFlashTimer <= 0) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
          boss.sprite.setTint(pulse > 0.5 ? 16742496 : 16755340).setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
        boss.targetX = import_phaser2.default.Math.Clamp(this.player.x, boss.minX, boss.maxX);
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
        boss.sprite.x = import_phaser2.default.Math.Clamp(boss.sprite.x + boss.vx * dt, boss.minX, boss.maxX);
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
          const apexY = isElevated ? import_phaser2.default.Math.Clamp(boss.targetY + 8, boss.groundY - 260, boss.groundY - 105) : boss.groundY - 115;
          const rise = Math.max(105, boss.groundY - apexY);
          boss.vy = -Math.sqrt(2 * BOSS_GRAVITY * rise);
          const tApex = -boss.vy / BOSS_GRAVITY;
          const tHit = isElevated ? tApex : tApex * 1.45;
          boss.vx = import_phaser2.default.Math.Clamp((boss.targetX - boss.sprite.x) / Math.max(0.24, tHit), -560, 560);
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
        boss.sprite.x = import_phaser2.default.Math.Clamp(boss.sprite.x + boss.vx * dt, boss.minX, boss.maxX);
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
            boss.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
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
      if (!boss.engaged) {
        flame.destroy();
        return;
      }
      const fx = flame.x;
      const fy = flame.y;
      flame.destroy();
      const dmg = this.flameStats.damage;
      boss.hp = Math.max(0, boss.hp - dmg);
      boss.hitFlashTimer = 0.14;
      boss.sprite.setTint(16765056).setTintMode(import_phaser2.default.TintModes.FILL);
      this.audio.playSfx("sfx_boss_hit", 0.72);
      this.spawnFlameBurst(fx, fy, 14);
      this.spawnFloatingPopup(boss.sprite.x, boss.sprite.y - 108, `-${dmg}`, "#ffdf78");
      this.emitHudState();
      if (boss.hp <= 0) {
        this.defeatBoss();
      }
    }
    defeatBoss() {
      const boss = this.boss;
      if (!boss) return;
      const bx = import_phaser2.default.Math.Clamp(boss.sprite.x, boss.minX + 20, boss.maxX - 45);
      const by = boss.sprite.y - 54;
      const keyY = boss.groundY - 40;
      boss.sprite.destroy();
      this.boss = void 0;
      this.enemiesDefeated += 1;
      this.score += 1e3;
      this.updateHighScore();
      this.audio.playSfx("sfx_enemy_poof", 0.85);
      this.cameras.main.shake(220, 0.01);
      this.spawnFlameBurst(bx, by, 28);
      this.spawnSparkleBurst(bx, by, 30, [16766784, 16775620, 16751164, 16777215]);
      this.spawnFloatingPopup(bx, by - 26, "+1000", "#ffe675");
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
        this.player.anims.timeScale = 1;
        if (this.player.texture.key !== "dragon_boy_flame_sheet") {
          this.player.play("dragon_boy_breath", true);
        }
        this.player.setAngle(0);
        this.applyDragonScale();
        return;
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
        const rate = import_phaser2.default.Math.Clamp(effectiveSpeed / MOVE_SPEED, 0.8, 1.35);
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
      } else if (this.landAnimTimer > 0) {
        this.landAnimTimer = Math.max(0, this.landAnimTimer - dt);
        this.player.anims.timeScale = 1;
        this.applyDragonScale();
      } else {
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
    fireFlame() {
      if (!this.flameGroup || !this.player?.active) return;
      this.flameCooldown = this.flameStats.cooldown;
      gameBus.emit("hud:cooldown", this.flameCooldown, this.flameStats.cooldown);
      this.flameAnimTimer = 0.3;
      this.pendingFlameShot = true;
      this.pendingFlameDelay = 0.055;
      this.flameMouthEmberTimer = 0;
      this.idleBlinkActive = 0;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.player.anims.timeScale = 1;
      this.player.play("dragon_boy_breath", true);
      this.applyDragonScale();
      this.syncDragonBody();
    }
    spawnFlameProjectile() {
      if (!this.flameGroup || !this.player?.active || this.celebrating) return;
      this.audio.playSfx("sfx_flame", 0.68);
      const dir = this.facingDir;
      const spawnX = this.player.x + dir * 28;
      const spawnY = this.player.y - 34;
      const flame = this.physics.add.sprite(spawnX, spawnY, "flame_proj").setOrigin(0.5, 0.5).setScale(1.18).setFlipX(this.facingDir < 0).setDepth(12);
      this.flameGroup.add(flame);
      const fBody = flame.body;
      fBody.setAllowGravity(false);
      fBody.setVelocityX(dir * this.flameStats.speed);
      fBody.setSize(30, 20);
      fBody.updateFromGameObject();
      flame.setData("spawnX", spawnX);
      flame.setData("maxRange", this.flameStats.range);
      flame.setData("emberTimer", 0);
      this.spawnFlameBurst(spawnX + dir * 4, spawnY, 9);
    }
    updateFlames(dt, worldWidth) {
      if (!this.flameGroup) return;
      for (const obj of [...this.flameGroup.getChildren()]) {
        const flame = obj;
        if (!flame.active) continue;
        const spawnX = flame.getData("spawnX") ?? flame.x;
        const maxRange = flame.getData("maxRange") ?? this.flameStats.range;
        const traveled = Math.abs(flame.x - spawnX);
        const pulse = 1.12 + 0.16 * Math.sin(this.animTime * 42);
        flame.setScale(pulse);
        let emberTimer = (flame.getData("emberTimer") ?? 0) - dt;
        if (emberTimer <= 0) {
          emberTimer = 0.045;
          this.spawnFlameBurst(flame.x, flame.y, 2);
        }
        flame.setData("emberTimer", emberTimer);
        if (traveled >= maxRange || flame.x < -60 || flame.x > worldWidth + 60) {
          flame.destroy();
        }
      }
    }
    handleFlameHitHedgehog(flame, h) {
      if (!flame.active || !h.sprite.active || this.celebrating) return;
      const hx = h.sprite.x;
      const hy = h.sprite.y - 18;
      const dmg = this.flameStats.damage;
      flame.destroy();
      h.hp = Math.max(0, h.hp - dmg);
      h.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (h.hp / h.maxHp));
      if (h.hp > 0) {
        h.hitFlashTimer = 0.12;
        h.sprite.setTint(16765056).setTintMode(import_phaser2.default.TintModes.FILL);
        this.audio.playSfx("sfx_boss_hit", 0.52, 1.25);
        this.spawnFlameBurst(hx, hy, 10);
        this.spawnFloatingPopup(hx, hy - 18, `-${dmg}`, "#ffdf78");
        return;
      }
      h.sprite.destroy();
      h.hpBarBg.destroy();
      h.hpBarFill.destroy();
      this.hedgehogs = this.hedgehogs.filter((item) => item !== h);
      this.enemiesDefeated += 1;
      this.score += FLAME_BONUS_POINTS;
      this.updateHighScore();
      this.audio.playSfx("sfx_enemy_poof", 0.72);
      this.spawnFlameBurst(hx, hy, 18);
      this.spawnSparkleBurst(hx, hy, 10, [16769126, 16751164, 16777215]);
      this.spawnFloatingPopup(hx, hy - 14, `+${FLAME_BONUS_POINTS}`, "#ffb347");
      this.maybeSpawnHeartDrop(hx, hy);
      this.emitHudState();
    }
    handleFlameHitBat(flame, b) {
      if (!flame.active || !b.sprite.active || this.celebrating) return;
      const bx = b.sprite.x;
      const by = b.sprite.y;
      const dmg = this.flameStats.damage;
      flame.destroy();
      b.hp = Math.max(0, b.hp - dmg);
      b.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (b.hp / b.maxHp));
      if (b.hp > 0) {
        b.hitFlashTimer = 0.12;
        b.sprite.setTint(16765056).setTintMode(import_phaser2.default.TintModes.FILL);
        this.audio.playSfx("sfx_boss_hit", 0.52, 1.25);
        this.spawnFlameBurst(bx, by, 10);
        this.spawnFloatingPopup(bx, by - 18, `-${dmg}`, "#ffdf78");
        return;
      }
      b.sprite.destroy();
      b.hpBarBg.destroy();
      b.hpBarFill.destroy();
      this.bats = this.bats.filter((item) => item !== b);
      this.enemiesDefeated += 1;
      this.score += FLAME_BONUS_POINTS;
      this.updateHighScore();
      this.audio.playSfx("sfx_enemy_poof", 0.72);
      this.spawnFlameBurst(bx, by, 18);
      this.spawnSparkleBurst(bx, by, 12, [16769126, 16751164, 16777215]);
      this.spawnFloatingPopup(bx, by - 14, `+${FLAME_BONUS_POINTS}`, "#ffb347");
      this.maybeSpawnHeartDrop(bx, by);
      this.emitHudState();
    }
    maybeSpawnHeartDrop(x, y) {
      if (Math.random() >= HEART_DROP_CHANCE) return;
      this.spawnHeartDrop(x, y);
    }
    spawnHeartDrop(x, y) {
      if (!this.heartDropGroup) return;
      const heart = this.physics.add.image(x, y - 6, "heart_full").setOrigin(0.5, 0.5).setScale(1.35).setDepth(11);
      this.heartDropGroup.add(heart);
      const body = heart.body;
      body.setAllowGravity(true);
      body.setBounce(0.25, 0.35);
      body.setDragX(160);
      body.setVelocity(import_phaser2.default.Math.Between(-55, 55), -230);
      body.setCollideWorldBounds(false);
      body.setSize(14, 14);
      body.setOffset(1, 1);
      body.updateFromGameObject();
      this.heartDrops.push({
        sprite: heart,
        age: 0,
        maxAge: HEART_DROP_LIFETIME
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
        if (hd.age >= HEART_DROP_BLINK_START) {
          hd.sprite.setAlpha(Math.sin(hd.age * 26) > 0 ? 1 : 0.22);
        } else {
          hd.sprite.setAlpha(1);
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
            const t = relVert > 1e-4 ? import_phaser2.default.Math.Clamp((prevMpTop - this.playerPrevBottom) / relVert, 0, 1) : 1;
            const pLeftAtT = import_phaser2.default.Math.Linear(this.playerPrevLeft, pBody.left, t);
            const pRightAtT = import_phaser2.default.Math.Linear(this.playerPrevRight, pBody.right, t);
            const mpLeftAtT = import_phaser2.default.Math.Linear(prevMpLeft, mpBody.left, t);
            const mpRightAtT = import_phaser2.default.Math.Linear(prevMpRight, mpBody.right, t);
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
          rd.warnIcon.setScale(1 + 0.16 * blink);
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
      body.setAngularVelocity(import_phaser2.default.Math.Between(-90, 90));
      body.setCircle(95, 33, 30);
      body.updateFromGameObject();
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
      const prevMask = this.saveData.levelStarMasks[String(levelNum)] ?? 0;
      const mergedMask = (prevMask | this.runStarMask | 1 << starIdx) & 7;
      this.runStarMask = mergedMask;
      this.starsCollected = countStarMaskBits(mergedMask);
      this.score += 100;
      this.updateHighScore();
      this.audio.playSfx("sfx_gem", 0.65);
      this.spawnSparkleBurst(sx, sy, 14, [16769126, 16775388, 11071686]);
      this.spawnFloatingPopup(sx, sy - 16, "+100", "#ffe675");
      this.emitHudState();
    }
    handleKeyPickup() {
      if (this.hasKey || !this.keySprite?.active || this.celebrating) return;
      const kx = this.keySprite.x;
      const ky = this.keySprite.y;
      this.keySprite.destroy();
      this.keySprite = void 0;
      const cam = this.cameras.main;
      const screenX = import_phaser2.default.Math.Clamp((kx - cam.worldView.x) * cam.zoom + cam.x, 20, this.scale.width - 20);
      const screenY = import_phaser2.default.Math.Clamp((ky - cam.worldView.y) * cam.zoom + cam.y, 20, this.scale.height - 20);
      this.hasKey = true;
      this.score += 250;
      this.updateHighScore();
      this.audio.playSfx("sfx_gem", 0.7);
      this.spawnSparkleBurst(kx, ky, 16, [16766784, 16775388, 16777215]);
      this.spawnFloatingPopup(kx, ky - 16, this.t.popupKeyFound, "#ffe875");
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
      this.levelBonus = 500 + this.lives * 100;
      this.score += this.levelBonus;
      this.updateHighScore();
      const spawnUnlockRing = (rx, ry, startScale, endScale) => {
        const ring = this.add.image(rx, ry, "unlock_ring_px").setOrigin(0.5, 0.5).setScale(startScale).setAlpha(0.95).setDepth(13);
        this.tweens.add({
          targets: ring,
          scale: endScale,
          alpha: 0,
          duration: 340,
          ease: "Cubic.easeOut",
          onComplete: () => ring.destroy()
        });
      };
      const setDoorLeafTint = (t) => {
        const r = Math.round(import_phaser2.default.Math.Linear(255, 156, t));
        const g = Math.round(import_phaser2.default.Math.Linear(255, 102, t));
        const b = Math.round(import_phaser2.default.Math.Linear(255, 61, t));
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
          this.doorExitHalo = this.add.image(keyStartX, keyStartY, "door_threshold_aura").setOrigin(0.5, 0.5).setScale(0.22).setAlpha(0.75).setBlendMode(import_phaser2.default.BlendModes.ADD).setDepth(11.8);
          this.doorExitProp?.destroy();
          this.doorExitProp = this.add.image(keyStartX, keyStartY, "golden_key").setOrigin(0.5, 0.5).setScale(0.13).setAngle(approachDir * -32).setDepth(12);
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
                        scale: { start: 0.75, end: 0.05 },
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
                              this.player.x = import_phaser2.default.Math.Linear(startX, doorX, u);
                              this.player.y = import_phaser2.default.Math.Linear(doorY, doorY - 6, u) - stepArc;
                              const propScale = baseScale * import_phaser2.default.Math.Linear(1, 0.72, u);
                              this.player.setScale(propScale, propScale);
                              const alphaU = import_phaser2.default.Math.Clamp((u - 0.18) / 0.82, 0, 1);
                              this.player.setAlpha(1 - alphaU * alphaU);
                              const warmG = Math.round(import_phaser2.default.Math.Linear(255, 240, u));
                              const warmB = Math.round(import_phaser2.default.Math.Linear(255, 168, u));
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
                                  if (this.levelIndex + 1 >= LEVELS.length) {
                                    this.setScreen("victory");
                                  } else {
                                    this.setScreen("level_clear");
                                  }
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
                                    const s = DOOR_SCALE * import_phaser2.default.Math.Linear(1, 0.13, closeState.t);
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
                          const s = DOOR_SCALE * import_phaser2.default.Math.Linear(1, 0.13, openState.t);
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
      this.player.setTint(16739179).setTintMode(import_phaser2.default.TintModes.FILL);
      this.time.delayedCall(150, () => {
        if (this.player?.active) {
          this.player.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
        }
      });
      this.emitHudState();
      if (this.lives <= 0) {
        this.lives = 0;
        this.updateHighScore();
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
        scale: { start: 1.15, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 450, max: 850 },
        tint: tints,
        emitting: false
      });
      emitter.setDepth(20);
      emitter.explode(count);
      this.time.delayedCall(950, () => emitter.destroy());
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
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "16px",
        color,
        stroke: "#2b1b12",
        strokeThickness: 4,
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
        const zoom = Math.max(0.5, this.baseZoom);
        const visW = cam.width / zoom;
        const visH = cam.height / zoom;
        const maxScrollX = Math.max(1, level.worldWidth - visW);
        const maxScrollY = Math.max(1, level.worldHeight - visH);
        const progX = import_phaser2.default.Math.Clamp(cam.worldView.x / maxScrollX, 0, 1);
        const progY = import_phaser2.default.Math.Clamp(cam.worldView.y / maxScrollY, 0, 1);
        const offsetX = import_phaser2.default.Math.Clamp((0.5 - progX) * 2 * this.bgAvailX, -this.bgAvailX, this.bgAvailX);
        const offsetY = import_phaser2.default.Math.Clamp((0.5 - progY) * 2 * this.bgAvailY, -this.bgAvailY, this.bgAvailY);
        this.bgImage.setPosition(cam.width * 0.5 + offsetX, cam.height * 0.5 + offsetY);
      }
      if (this.bgSky && this.bgSky.visible) {
        this.bgSky.tilePositionX = cam.worldView.x * 0.14;
      }
      if (this.bgMid && this.bgMid.visible) {
        this.bgMid.tilePositionX = cam.worldView.x * 0.32;
      }
    }
    updateHighScore() {
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
        persistSaveData(this.saveData);
      }
    }
    emitHudState() {
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const lang = this.saveData.language;
      const payload = {
        screen: this.screen,
        language: lang,
        score: this.score,
        highScore: this.saveData.highScore,
        lives: this.lives,
        maxLives: this.maxLives,
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        levelName: getLevelName(level.id, lang),
        hasKey: this.hasKey,
        starsCollected: this.starsCollected,
        starsTotal: this.starsTotal,
        muted: this.audio?.isMuted() ?? false,
        unlockedLevel: this.saveData.unlockedLevel,
        completedLevels: [...this.saveData.completedLevels],
        levelStars: { ...this.saveData.levelStars },
        levelStarMasks: { ...this.saveData.levelStarMasks },
        flameCooldown: this.flameCooldown,
        flameCooldownMax: this.flameStats.cooldown,
        levelBonus: this.levelBonus,
        bossName: level.boss ? this.t.bossName : void 0,
        bossHp: this.boss ? this.boss.hp : 0,
        bossMaxHp: level.boss?.maxHp ?? 0,
        checkpointsActivated: this.checkpoints.filter((c) => c.activated).length,
        checkpointsTotal: this.checkpoints.length
      };
      gameBus.emit("hud:update", payload);
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          const body = scene.player?.body;
          const bossRemaining = scene.boss && scene.boss.hp > 0 ? 1 : 0;
          return {
            screen: scene.screen === "level_clear" ? "playing" : scene.screen,
            rawScreen: scene.screen,
            language: scene.saveData.language,
            score: scene.score,
            highScore: scene.saveData.highScore,
            lives: scene.lives,
            maxLives: scene.maxLives,
            level: scene.levelIndex + 1,
            unlockedLevel: scene.saveData.unlockedLevel,
            hasKey: scene.hasKey,
            starsCollected: scene.starsCollected,
            starsTotal: scene.starsTotal,
            levelStars: { ...scene.saveData.levelStars },
            levelStarMasks: { ...scene.saveData.levelStarMasks },
            flameStats: { ...scene.flameStats },
            flameCooldown: Number(scene.flameCooldown.toFixed(2)),
            heartDropsActive: scene.heartDrops.filter((h) => h.sprite.active).length,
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
            cameraZoom: Number(scene.cameras.main.zoom.toFixed(3)),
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
          if (scene.screen === "paused") scene.setScreen("playing");
        },
        restart() {
          scene.startNewRun();
        },
        loadLevel(idx) {
          const clamped = import_phaser2.default.Math.Clamp(idx, 0, LEVELS.length - 1);
          scene.levelIndex = clamped;
          scene.levelStartScore = scene.score;
          scene.lives = scene.maxLives;
          scene.buildLevel(clamped);
          scene.setScreen("playing");
        },
        openSelector() {
          scene.openSelector();
        },
        openSettings() {
          scene.openSettings();
        }
      };
    }
  };

  // src/scenes/HudScene.ts
  var import_phaser3 = __toESM(require_phaser_global());
  var HudScene = class extends import_phaser3.default.Scene {
    constructor() {
      super({ key: "HudScene" });
      this.hudState = {
        screen: "title",
        language: "en",
        score: 0,
        highScore: 0,
        lives: 3,
        maxLives: 3,
        levelIndex: 0,
        levelCount: LEVELS.length,
        levelName: "1-1 Quiet Glade",
        hasKey: false,
        starsCollected: 0,
        starsTotal: 3,
        muted: false,
        unlockedLevel: 1,
        completedLevels: [],
        levelStars: {},
        levelStarMasks: {},
        flameCooldown: 0,
        flameCooldownMax: 3
      };
      this.touchModeActive = false;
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
      this.desktopFireRadius = 34;
      this.keyFlying = false;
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
        const vw = this.scale.width;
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
    }
    create() {
      this.keyFlying = false;
      this.flyingKeyImg = void 0;
      this.movePointerId = null;
      this.actionPointers.clear();
      resetTouchInput();
      this.touchModeActive = this.detectTouchDevice();
      this.hudContainer = this.add.container(0, 0).setDepth(100);
      this.touchContainer = this.add.container(0, 0).setDepth(120);
      this.overlayContainer = this.add.container(0, 0).setDepth(200);
      this.createTopHud();
      this.createDesktopFireButton();
      this.createTouchControls();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "18px",
        color: "#fff6d1",
        backgroundColor: "#2d2018",
        padding: { x: 14, y: 7 }
      }).setOrigin(0.5, 0).setAlpha(0).setDepth(260);
      gameBus.on("hud:update", this.onHudUpdate, this);
      gameBus.on("hud:toast", this.onHudToast, this);
      gameBus.on("hud:cooldown", this.onHudCooldown, this);
      gameBus.on("hud:key-fly", this.onKeyFly, this);
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.addEventListener("touchstart", this.onDomTouchStart, { passive: false });
        canvas.addEventListener("touchmove", this.onDomTouchMove, { passive: false });
        canvas.addEventListener("touchend", this.onDomTouchEnd, { passive: false });
        canvas.addEventListener("touchcancel", this.onDomTouchEnd, { passive: false });
      }
      this.input.on("gameout", this.clearAllTouchPointers, this);
      this.resizeHandler = () => this.relayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        gameBus.off("hud:update", this.onHudUpdate, this);
        gameBus.off("hud:toast", this.onHudToast, this);
        gameBus.off("hud:cooldown", this.onHudCooldown, this);
        gameBus.off("hud:key-fly", this.onKeyFly, this);
        if (canvas) {
          canvas.removeEventListener("touchstart", this.onDomTouchStart);
          canvas.removeEventListener("touchmove", this.onDomTouchMove);
          canvas.removeEventListener("touchend", this.onDomTouchEnd);
          canvas.removeEventListener("touchcancel", this.onDomTouchEnd);
        }
        this.input.off("gameout", this.clearAllTouchPointers, this);
        this.clearAllTouchPointers();
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.cancelFlyingKey();
        this.overlayContainer?.removeAll(true);
        this.touchContainer?.removeAll(true);
        this.hudContainer?.removeAll(true);
      });
      this.refreshHudValues();
      this.relayout();
      this.renderOverlay();
    }
    createTopHud() {
      this.leftPlate = this.add.graphics();
      this.heartIcon = this.add.image(0, 0, "heart_full").setOrigin(0.5, 0.5);
      this.livesText = this.add.text(0, 0, "3", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "17px",
        color: "#fff4cf"
      }).setOrigin(0, 0.5);
      this.starIcon = this.add.image(0, 0, "ui_star_filled").setOrigin(0.5, 0.5);
      this.starsText = this.add.text(0, 0, "0/3", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "17px",
        color: "#ffd95e"
      }).setOrigin(0, 0.5);
      this.keyBadgeIcon = this.add.image(0, 0, "golden_key").setOrigin(0.5, 0.5);
      this.centerPlate = this.add.graphics();
      this.levelText = this.add.text(0, 0, "1-1 Quiet Glade", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "17px",
        color: "#d9f7dc"
      }).setOrigin(0.5, 0.5);
      this.bossBarContainer = this.add.container(0, 0).setVisible(false);
      this.bossBarPlate = this.add.graphics();
      this.bossBarFill = this.add.graphics();
      this.bossNameText = this.add.text(0, 0, "Fierce Guardian", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "15px",
        color: "#ffe885"
      }).setOrigin(0, 0.5);
      this.bossHpText = this.add.text(0, 0, "10/10", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "15px",
        color: "#ffd1d1"
      }).setOrigin(1, 0.5);
      this.bossBarContainer.add([
        this.bossBarPlate,
        this.bossBarFill,
        this.bossNameText,
        this.bossHpText
      ]);
      this.muteBtn = this.makePillButton(106, 40, "SOUND", () => gameBus.emit("ui:toggle-mute"));
      this.muteLabel = this.muteBtn.getByName("label");
      this.backBtn = this.makePillButton(106, 40, "BACK", () => gameBus.emit("ui:exit-to-selector"));
      this.backLabel = this.backBtn.getByName("label");
      this.hudContainer.add([
        this.leftPlate,
        this.heartIcon,
        this.livesText,
        this.starIcon,
        this.starsText,
        this.keyBadgeIcon,
        this.centerPlate,
        this.levelText,
        this.bossBarContainer,
        this.muteBtn,
        this.backBtn
      ]);
    }
    createDesktopFireButton() {
      this.desktopFireContainer = this.add.container(0, 0).setVisible(false);
      this.desktopFireGfx = this.add.graphics();
      this.desktopFireLabel = this.add.text(0, 14, "[F]", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "12px",
        color: "#fff6e0",
        stroke: "#3a140c",
        strokeThickness: 3
      }).setOrigin(0.5);
      const hit = this.add.circle(0, 0, this.desktopFireRadius, 0, 0);
      this.desktopFireContainer.add([hit, this.desktopFireGfx, this.desktopFireLabel]);
      this.desktopFireContainer.setSize(this.desktopFireRadius * 2, this.desktopFireRadius * 2);
      this.desktopFireContainer.setInteractive({ useHandCursor: true });
      this.desktopFireContainer.on("pointerdown", () => {
        if (this.hudState.screen === "playing" && this.hudState.flameCooldown <= 0) {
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
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: w > 130 ? "19px" : "15px",
        color: "#fff9e6"
      }).setOrigin(0.5).setName("label");
      const hitRect = this.add.rectangle(0, 0, w, h, 0, 0);
      c.add([hitRect, bg, lbl]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => drawBg(import_phaser3.default.Display.Color.ValueToColor(fill).brighten(18).color));
      c.on("pointerout", () => drawBg(fill));
      c.on("pointerdown", () => onClick());
      return c;
    }
    detectTouchDevice() {
      if (typeof window === "undefined") return false;
      return "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0 || Boolean(window.matchMedia?.("(pointer: coarse)").matches);
    }
    createTouchControls() {
      this.touchZoneGfx = this.add.graphics();
      this.joyGfx = this.add.graphics();
      this.fireBtnGfx = this.add.graphics();
      this.jumpBtnGfx = this.add.graphics();
      this.joyHintLabel = this.add.text(0, 0, "\u0414\u0412\u0418\u0416\u0415\u041D\u0418\u0415", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "12px",
        color: "#ffe8a8",
        stroke: "#16241c",
        strokeThickness: 3,
        padding: { x: 4, y: 4 }
      }).setOrigin(0.5).setAlpha(0.75);
      this.fireBtnLabel = this.add.text(0, 0, "\u041E\u0413\u041E\u041D\u042C", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "14px",
        color: "#fff6e0",
        stroke: "#3a140c",
        strokeThickness: 4,
        padding: { x: 4, y: 4 }
      }).setOrigin(0.5);
      this.jumpBtnLabel = this.add.text(0, 0, "\u041F\u0420\u042B\u0416\u041E\u041A", {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: "14px",
        color: "#f2fff5",
        stroke: "#11291b",
        strokeThickness: 4,
        padding: { x: 4, y: 4 }
      }).setOrigin(0.5);
      this.touchContainer.add([
        this.touchZoneGfx,
        this.joyGfx,
        this.fireBtnGfx,
        this.jumpBtnGfx,
        this.joyHintLabel,
        this.fireBtnLabel,
        this.jumpBtnLabel
      ]);
      this.touchContainer.setVisible(false);
    }
    mapTouchCoords(touch) {
      const canvas = this.game.canvas;
      if (!canvas) return { x: touch.clientX, y: touch.clientY };
      const rect = canvas.getBoundingClientRect();
      const scaleX = this.scale.width / Math.max(1, rect.width);
      const scaleY = this.scale.height / Math.max(1, rect.height);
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
      }
      if (!state.hasKey || state.screen === "selector" || state.screen === "title" || prevLevel !== state.levelIndex) {
        this.cancelFlyingKey();
      }
      this.refreshHudValues(prevLives);
      this.relayout();
      if (prevScreen !== state.screen || state.screen !== "playing") {
        this.renderOverlay();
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
    syncKeyIconVisual() {
      if (!this.keyBadgeIcon?.active) return;
      if (this.hudState.hasKey && !this.keyFlying) {
        this.keyBadgeIcon.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        this.keyBadgeIcon.setAlpha(1);
      } else {
        this.keyBadgeIcon.setTint(0).setTintMode(import_phaser3.default.TintModes.FILL);
        this.keyBadgeIcon.setAlpha(0.72);
      }
    }
    onKeyFly(startX, startY) {
      this.cancelFlyingKey();
      this.keyFlying = true;
      this.syncKeyIconVisual();
      const targetX = this.keyBadgeIcon.x;
      const targetY = this.keyBadgeIcon.y;
      const targetScale = this.keyBadgeIcon.scaleX || 0.12;
      const flyKey = this.add.image(startX, startY, "golden_key").setOrigin(0.5, 0.5).setScale(0.24).setDepth(250);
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
            const baseScale = this.keyBadgeIcon.scaleX;
            this.tweens.add({
              targets: this.keyBadgeIcon,
              scaleX: baseScale * 1.38,
              scaleY: baseScale * 1.38,
              duration: 130,
              yoyo: true,
              ease: "Back.easeOut"
            });
          }
        }
      });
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
      if (prevLives !== void 0 && s.lives !== prevLives && this.heartIcon?.active) {
        this.tweens.killTweensOf(this.heartIcon);
        const baseScale = this.heartIcon.scaleX || 1.25;
        this.tweens.add({
          targets: this.heartIcon,
          scaleX: baseScale * 1.35,
          scaleY: baseScale * 1.35,
          duration: 120,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      }
      this.starsText.setText(`${s.starsCollected}/${s.starsTotal}`);
      this.levelText.setText(s.levelName);
      this.syncKeyIconVisual();
      this.muteLabel.setText(s.muted ? t.hudSoundOff : t.hudSoundOn);
      this.backLabel.setText(t.hudBack);
      this.joyHintLabel?.setText(t.touchMove);
      this.jumpBtnLabel?.setText(t.touchJump);
    }
    relayout() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const compact = vw < 840;
      const margin = compact ? 10 : 16;
      const t = getTranslations(this.hudState.language);
      const showHud = this.hudState.screen !== "title" && this.hudState.screen !== "selector" && this.hudState.screen !== "settings";
      this.hudContainer.setVisible(showHud);
      const lh = compact ? 38 : 42;
      const midY = margin + lh * 0.5;
      const fontSize = compact ? "15px" : "17px";
      this.livesText.setFontSize(fontSize);
      this.starsText.setFontSize(fontSize);
      const heartScale = compact ? 1.2 : 1.35;
      const starSize = compact ? 20 : 23;
      const keyScale = compact ? 0.1 : 0.115;
      const padX = compact ? 11 : 14;
      const iconGap = compact ? 5 : 6;
      const groupGap = compact ? 12 : 16;
      let cursorX = margin + padX;
      const heartW = 16 * heartScale;
      this.heartIcon.setScale(heartScale).setPosition(cursorX + heartW * 0.5, midY);
      cursorX += heartW + iconGap;
      this.livesText.setPosition(cursorX, midY);
      cursorX += Math.max(14, this.livesText.width) + groupGap;
      this.starIcon.setDisplaySize(starSize, starSize).setPosition(cursorX + starSize * 0.5, midY);
      cursorX += starSize + iconGap;
      this.starsText.setPosition(cursorX, midY);
      cursorX += Math.max(26, this.starsText.width) + groupGap;
      this.keyBadgeIcon.setScale(keyScale);
      const keyW = Math.max(16, this.keyBadgeIcon.displayWidth);
      this.keyBadgeIcon.setPosition(cursorX + keyW * 0.5, midY);
      cursorX += keyW + padX;
      const lw = Math.ceil(cursorX - margin);
      this.leftPlate.clear();
      this.leftPlate.fillStyle(2308139, 0.9);
      this.leftPlate.fillRoundedRect(margin, margin, lw, lh, 10);
      this.leftPlate.lineStyle(2, 15254652, 0.95);
      this.leftPlate.strokeRoundedRect(margin, margin, lw, lh, 10);
      const rightX = vw - margin;
      this.backBtn.setPosition(rightX - 53, margin + 20);
      this.muteBtn.setPosition(rightX - 53 - 114, margin + 20);
      this.levelText.setFontSize(compact ? "15px" : "17px");
      const centerW = Math.min(vw - 24, Math.max(compact ? 170 : 210, Math.ceil(this.levelText.width + 32)));
      const centerH = lh;
      const centerX = vw * 0.5;
      const leftEdge = margin + lw + 12;
      const rightEdge = vw - margin - 228 - 12;
      const maxHalf = Math.min(centerX - leftEdge, rightEdge - centerX);
      const centerY = maxHalf < centerW * 0.5 ? margin + lh + 8 : margin;
      this.centerPlate.clear();
      this.centerPlate.fillStyle(2308139, 0.9);
      this.centerPlate.fillRoundedRect(centerX - centerW * 0.5, centerY, centerW, centerH, 10);
      this.centerPlate.lineStyle(2, this.hudState.hasKey && !this.keyFlying ? 10219696 : 15254652, 0.95);
      this.centerPlate.strokeRoundedRect(centerX - centerW * 0.5, centerY, centerW, centerH, 10);
      this.levelText.setPosition(centerX, centerY + centerH * 0.5);
      const bossMax = this.hudState.bossMaxHp ?? 0;
      const bossHp = Math.max(0, this.hudState.bossHp ?? 0);
      const showBoss = showHud && bossMax > 0 && bossHp > 0;
      this.bossBarContainer.setVisible(showBoss);
      let toastY = showHud ? centerY + centerH + 10 : margin + 12;
      if (showBoss) {
        const bossW = Math.min(vw - 32, 340);
        const bossH = 42;
        const bossX = centerX - bossW * 0.5;
        const bossY = centerY + centerH + 8;
        this.bossBarPlate.clear();
        this.bossBarPlate.fillStyle(2757652, 0.92);
        this.bossBarPlate.fillRoundedRect(bossX, bossY, bossW, bossH, 9);
        this.bossBarPlate.lineStyle(2, 15912830, 0.95);
        this.bossBarPlate.strokeRoundedRect(bossX, bossY, bossW, bossH, 9);
        const barPad = 12;
        const innerW = bossW - barPad * 2;
        const barY = bossY + 25;
        const ratio = import_phaser3.default.Math.Clamp(bossHp / bossMax, 0, 1);
        this.bossBarFill.clear();
        this.bossBarFill.fillStyle(4922653, 1);
        this.bossBarFill.fillRoundedRect(bossX + barPad, barY, innerW, 9, 4);
        if (ratio > 0) {
          this.bossBarFill.fillStyle(16732754, 1);
          this.bossBarFill.fillRoundedRect(bossX + barPad, barY, Math.max(8, innerW * ratio), 9, 4);
          this.bossBarFill.fillStyle(16752256, 0.65);
          this.bossBarFill.fillRoundedRect(bossX + barPad + 2, barY + 1, Math.max(4, innerW * ratio - 4), 3, 2);
        }
        this.bossNameText.setFontSize(compact ? "13px" : "15px");
        this.bossNameText.setText(this.hudState.bossName ?? t.bossName);
        this.bossNameText.setPosition(bossX + barPad, bossY + 13);
        this.bossHpText.setFontSize(compact ? "13px" : "15px");
        this.bossHpText.setText(`${bossHp}/${bossMax}`);
        this.bossHpText.setPosition(bossX + bossW - barPad, bossY + 13);
        toastY = bossY + bossH + 8;
      }
      const showDesktopFire = this.hudState.screen === "playing" && !this.touchModeActive;
      this.desktopFireContainer.setVisible(showDesktopFire);
      if (showDesktopFire) {
        const dfMargin = compact ? 14 : 20;
        this.desktopFireContainer.setPosition(
          vw - dfMargin - this.desktopFireRadius,
          vh - dfMargin - this.desktopFireRadius
        );
        this.redrawDesktopFireButton();
      }
      this.toastText.setPosition(vw * 0.5, toastY);
      this.relayoutTouchControls();
      if (this.overlayContainer.list.length > 0) {
        this.renderOverlay();
      }
    }
    drawFireCircleButton(gfx, cx, cy, r, pressed, cooldownRem, cooldownMax) {
      gfx.clear();
      const onCooldown = cooldownRem > 1e-3 && cooldownMax > 0;
      if (onCooldown) {
        const progress = import_phaser3.default.Math.Clamp(1 - cooldownRem / cooldownMax, 0, 1);
        gfx.fillStyle(2890520, 0.78);
        gfx.fillCircle(cx, cy, r);
        if (progress > 5e-3) {
          const innerR = r - 2;
          if (progress >= 0.995) {
            gfx.fillStyle(13124898, 0.88);
            gfx.fillCircle(cx, cy, innerR);
          } else {
            const fillTopY = cy + innerR - 2 * innerR * progress;
            const dy = fillTopY - cy;
            const theta = Math.asin(import_phaser3.default.Math.Clamp(dy / innerR, -1, 1));
            const halfChord = Math.sqrt(Math.max(0, innerR * innerR - dy * dy));
            gfx.fillStyle(14240546, 0.88);
            gfx.beginPath();
            gfx.arc(cx, cy, innerR, theta, Math.PI - theta, false);
            gfx.closePath();
            gfx.fillPath();
            if (halfChord > 3) {
              gfx.lineStyle(2, 16769154, 0.95);
              gfx.lineBetween(cx - halfChord + 1, fillTopY, cx + halfChord - 1, fillTopY);
            }
          }
        }
        gfx.lineStyle(3, 9397852, 0.85);
        gfx.strokeCircle(cx, cy, r);
        const iconScale = r / 44;
        gfx.fillStyle(16766287, 0.5);
        gfx.fillTriangle(
          cx,
          cy - 22 * iconScale,
          cx - 11 * iconScale,
          cy - 2 * iconScale,
          cx + 11 * iconScale,
          cy - 2 * iconScale
        );
        gfx.fillCircle(cx, cy - 3 * iconScale, 9 * iconScale);
        gfx.fillStyle(16775388, 0.45);
        gfx.fillCircle(cx, cy - 2 * iconScale, 4.5 * iconScale);
      } else {
        const drawR = r * (pressed ? 0.94 : 1);
        gfx.fillStyle(pressed ? 13124898 : 8727320, pressed ? 0.92 : 0.78);
        gfx.fillCircle(cx, cy, drawR);
        gfx.lineStyle(3, pressed ? 16771228 : 16751194, 0.95);
        gfx.strokeCircle(cx, cy, drawR);
        const iconScale = drawR / 44;
        gfx.fillStyle(16766287, 0.95);
        gfx.fillTriangle(
          cx,
          cy - 24 * iconScale,
          cx - 12 * iconScale,
          cy - 2 * iconScale,
          cx + 12 * iconScale,
          cy - 2 * iconScale
        );
        gfx.fillCircle(cx, cy - 3 * iconScale, 10 * iconScale);
        gfx.fillStyle(16775388, 0.95);
        gfx.fillCircle(cx, cy - 2 * iconScale, 5 * iconScale);
      }
    }
    redrawDesktopFireButton() {
      if (!this.desktopFireContainer?.visible) return;
      const rem = this.hudState.flameCooldown;
      const max = this.hudState.flameCooldownMax;
      this.drawFireCircleButton(this.desktopFireGfx, 0, 0, this.desktopFireRadius, false, rem, max);
      if (rem > 1e-3) {
        this.desktopFireLabel.setText(`${rem.toFixed(1)}s`);
        this.desktopFireLabel.setColor("#ffd4b8");
      } else {
        this.desktopFireLabel.setText("[F]");
        this.desktopFireLabel.setColor("#fff6e0");
      }
    }
    relayoutTouchControls() {
      if (!this.touchContainer) return;
      const visible = this.touchModeActive && this.hudState.screen === "playing";
      this.touchContainer.setVisible(visible);
      if (!visible) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const compact = vw < 700 || vh < 480;
      const margin = compact ? 12 : 18;
      this.joyRadius = compact ? 52 : 62;
      this.knobRadius = compact ? 23 : 27;
      this.joyRestX = margin + this.joyRadius + 14;
      this.joyRestY = vh - margin - this.joyRadius - 12;
      const maxAvailRightH = Math.max(150, vh - 104 - margin);
      const jumpR = Math.min(compact ? 42 : 48, Math.max(32, Math.floor(maxAvailRightH * 0.21)));
      const fireR = Math.min(compact ? 38 : 44, Math.max(30, Math.floor(maxAvailRightH * 0.19)));
      const verticalGap = compact ? 16 : 22;
      const btnX = vw - margin - Math.max(fireR, jumpR) - 10;
      const jumpY = vh - margin - jumpR - 8;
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
        88,
        Math.min(Math.round(vh * 0.38), this.fireBtnCenter.y - fireR - 32)
      );
      this.joyHintLabel.setFontSize(compact ? "11px" : "12px");
      this.joyHintLabel.setPosition(
        this.joyRestX,
        Math.max(this.touchZoneTop + 14, this.joyRestY - this.joyRadius - 14)
      );
      this.fireBtnLabel.setFontSize(compact ? "12px" : "14px");
      this.fireBtnLabel.setPosition(this.fireBtnCenter.x, this.fireBtnCenter.y + 15);
      this.jumpBtnLabel.setFontSize(compact ? "12px" : "14px");
      this.jumpBtnLabel.setPosition(this.jumpBtnCenter.x, this.jumpBtnCenter.y + 16);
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
      const moveDir = touchInputState.moveX;
      this.joyGfx.clear();
      this.joyGfx.fillStyle(1583905, moveActive ? 0.62 : 0.4);
      this.joyGfx.fillCircle(jx, jy, this.joyRadius);
      this.joyGfx.lineStyle(3, 15912830, moveActive ? 0.92 : 0.55);
      this.joyGfx.strokeCircle(jx, jy, this.joyRadius);
      const chevOff = this.joyRadius - 14;
      const leftCol = moveDir < 0 ? 16771205 : 14019545;
      const rightCol = moveDir > 0 ? 16771205 : 14019545;
      this.joyGfx.lineStyle(3, leftCol, moveDir < 0 ? 1 : 0.55);
      this.joyGfx.beginPath();
      this.joyGfx.moveTo(jx - chevOff + 6, jy - 8);
      this.joyGfx.lineTo(jx - chevOff - 4, jy);
      this.joyGfx.lineTo(jx - chevOff + 6, jy + 8);
      this.joyGfx.strokePath();
      this.joyGfx.lineStyle(3, rightCol, moveDir > 0 ? 1 : 0.55);
      this.joyGfx.beginPath();
      this.joyGfx.moveTo(jx + chevOff - 6, jy - 8);
      this.joyGfx.lineTo(jx + chevOff + 4, jy);
      this.joyGfx.lineTo(jx + chevOff - 6, jy + 8);
      this.joyGfx.strokePath();
      this.joyGfx.fillStyle(moveActive ? 16771205 : 15912830, moveActive ? 0.92 : 0.65);
      this.joyGfx.fillCircle(kx, ky, this.knobRadius);
      this.joyGfx.lineStyle(2, 2759698, 0.85);
      this.joyGfx.strokeCircle(kx, ky, this.knobRadius);
      const fx = this.fireBtnCenter.x;
      const fy = this.fireBtnCenter.y;
      const rem = this.hudState.flameCooldown;
      const max = this.hudState.flameCooldownMax;
      this.drawFireCircleButton(this.fireBtnGfx, fx, fy, this.fireBtnCenter.r, firePressed, rem, max);
      if (rem > 1e-3) {
        this.fireBtnLabel.setText(`${rem.toFixed(1)}s`);
        this.fireBtnLabel.setColor("#ffd4b8");
      } else {
        const t = getTranslations(this.hudState.language);
        this.fireBtnLabel.setText(t.touchFire);
        this.fireBtnLabel.setColor("#fff6e0");
      }
      const jpx = this.jumpBtnCenter.x;
      const jpy = this.jumpBtnCenter.y;
      const jpr = this.jumpBtnCenter.r * (jumpPressed ? 0.94 : 1);
      this.jumpBtnGfx.clear();
      this.jumpBtnGfx.fillStyle(jumpPressed ? 3903317 : 2513977, jumpPressed ? 0.92 : 0.72);
      this.jumpBtnGfx.fillCircle(jpx, jpy, jpr);
      this.jumpBtnGfx.lineStyle(3, jumpPressed ? 16771228 : 10223544, 0.95);
      this.jumpBtnGfx.strokeCircle(jpx, jpy, jpr);
      this.jumpBtnGfx.fillStyle(16771205, 0.95);
      this.jumpBtnGfx.fillTriangle(jpx, jpy - 25, jpx - 14, jpy - 7, jpx + 14, jpy - 7);
      this.jumpBtnGfx.fillRect(jpx - 6, jpy - 8, 12, 12);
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
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: `${fontSize}px`,
        color: "#ffffff",
        stroke: "#1f2924",
        strokeThickness: 4,
        padding: { x: 4, y: 4 },
        shadow: {
          offsetX: 0,
          offsetY: 2,
          color: "rgba(0, 0, 0, 0.5)",
          blur: 3,
          stroke: true,
          fill: false
        }
      }).setOrigin(0.5).setName("label");
      const maxLblW = w - 28;
      if (lbl.width > maxLblW && lbl.width > 0) {
        lbl.setScale(maxLblW / lbl.width);
      }
      const hitRect = this.add.rectangle(0, 0, w, h, 0, 0);
      c.add([hitRect, bg, lbl]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => {
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1.04, scaleY: 1.04, duration: 90, ease: "Quad.easeOut" });
      });
      c.on("pointerout", () => {
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: "Quad.easeOut" });
      });
      c.on("pointerdown", () => {
        this.tweens.killTweensOf(c);
        c.setScale(0.94);
        onClick();
      });
      c.on("pointerup", () => {
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1.04, scaleY: 1.04, duration: 90, ease: "Back.easeOut" });
      });
      return c;
    }
    makeRoundBlueBackButton(vw, vh, compact, onClick) {
      const backMargin = compact ? 12 : 20;
      const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
      const backContainer = this.add.container(vw - backMargin - backSize * 0.5, backMargin + backSize * 0.5);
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
    renderOverlay() {
      this.overlayContainer.removeAll(true);
      const s = this.hudState;
      if (s.screen === "playing") return;
      const t = getTranslations(s.language);
      const vw = this.scale.width;
      const vh = this.scale.height;
      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const compact = vw < 640 || vh < 480;
      if (s.screen === "title") {
        const portrait = vw < vh;
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 530462, 1);
        const children = [baseBg];
        if (this.textures.exists("title_bg")) {
          const bgImg = this.add.image(cx, cy, "title_bg");
          const imgW = bgImg.width || 1376;
          const imgH = bgImg.height || 768;
          if (portrait) {
            const scale = Math.max(vw / imgW, vh * 0.55 / imgH);
            const dispW = imgW * scale;
            const dispH = imgH * scale;
            const desiredX = cx + (0.5 - 0.36) * dispW;
            const minX = vw - dispW * 0.5;
            const maxX = dispW * 0.5;
            const clampedX = import_phaser3.default.Math.Clamp(desiredX, minX, maxX);
            bgImg.setScale(scale).setPosition(clampedX, dispH * 0.5);
            children.push(bgImg);
            const fadeH = Math.round(vh * 0.14);
            const fadeTop = dispH - fadeH;
            const fadeGfx = this.add.graphics();
            const steps = 12;
            for (let i = 0; i < steps; i++) {
              const frac = (i + 1) / steps;
              const y0 = fadeTop + i / steps * fadeH;
              fadeGfx.fillStyle(530462, frac * frac);
              fadeGfx.fillRect(0, y0, vw, Math.ceil(fadeH / steps) + 1);
            }
            children.push(fadeGfx);
          } else {
            const scale = Math.max(vw / imgW, vh / imgH);
            bgImg.setScale(scale).setPosition(cx, cy);
            children.push(bgImg);
          }
        }
        if (portrait) {
          const panelW = Math.min(vw - 36, 360);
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
          const btnW = Math.min(panelW - 44, 240);
          const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor((panelH - 54) / 4));
          const adjW = Math.round(btnH * (431 / 160));
          const gap = Math.max(8, Math.floor((panelH - 24 - btnH * 4) / 3.4));
          const startY = panelTop + 16 + btnH * 0.5;
          const settingsBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.menuSettings, () => {
            gameBus.emit("ui:open-settings");
          });
          settingsBtn.setPosition(panelCx, startY);
          const storiesBtn = this.makeGlossyMenuButton("btn_menu_shop", adjW, btnH, t.menuStories, () => {
            this.playUiClickOnly();
          });
          storiesBtn.setPosition(panelCx, startY + (btnH + gap));
          const charBtn = this.makeGlossyMenuButton("btn_menu_map", adjW, btnH, t.menuCharacter, () => {
            this.playUiClickOnly();
          });
          charBtn.setPosition(panelCx, startY + 2 * (btnH + gap));
          const playBtn = this.makeGlossyMenuButton("btn_menu_play", adjW, btnH, t.menuPlay, () => {
            gameBus.emit("ui:open-selector");
          });
          playBtn.setPosition(panelCx, panelTop + panelH - 16 - btnH * 0.5);
          children.push(settingsBtn, storiesBtn, charBtn, playBtn);
        } else {
          const panelW = import_phaser3.default.Math.Clamp(Math.round(vw * 0.285), 210, 350);
          const rightMargin = Math.max(16, Math.round(vw * 0.058));
          const panelLeft = vw - rightMargin - panelW;
          const panelCx = panelLeft + panelW * 0.5;
          const panel = this.add.graphics();
          panel.fillStyle(15924218, 0.36);
          panel.fillRect(panelLeft, 0, panelW, vh);
          panel.lineStyle(1.5, 16777215, 0.32);
          panel.lineBetween(panelLeft, 0, panelLeft, vh);
          panel.lineBetween(panelLeft + panelW, 0, panelLeft + panelW, vh);
          children.push(panel);
          const btnW = Math.min(panelW - 36, 286);
          const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor(vh * 0.145));
          const adjW = Math.round(btnH * (431 / 160));
          const topPad = Math.max(24, Math.round(vh * 0.075));
          const gap = Math.max(12, Math.min(30, Math.round(vh * 0.036)));
          const settingsBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.menuSettings, () => {
            gameBus.emit("ui:open-settings");
          });
          settingsBtn.setPosition(panelCx, topPad + btnH * 0.5);
          const storiesBtn = this.makeGlossyMenuButton("btn_menu_shop", adjW, btnH, t.menuStories, () => {
            this.playUiClickOnly();
          });
          storiesBtn.setPosition(panelCx, topPad + btnH * 0.5 + (btnH + gap));
          const charBtn = this.makeGlossyMenuButton("btn_menu_map", adjW, btnH, t.menuCharacter, () => {
            this.playUiClickOnly();
          });
          charBtn.setPosition(panelCx, topPad + btnH * 0.5 + 2 * (btnH + gap));
          const playY = Math.max(
            topPad + btnH * 0.5 + 2 * (btnH + gap) + btnH + 22,
            vh - Math.max(26, Math.round(vh * 0.075)) - btnH * 0.5
          );
          const playBtn = this.makeGlossyMenuButton("btn_menu_play", adjW, btnH, t.menuPlay, () => {
            gameBus.emit("ui:open-selector");
          });
          playBtn.setPosition(panelCx, playY);
          children.push(settingsBtn, storiesBtn, charBtn, playBtn);
        }
        const verFontSize = compact ? 13 : 15;
        const versionLabel = this.add.text(compact ? 14 : 20, vh - (compact ? 8 : 14), "ver 0.25", {
          fontFamily: "'Tovari Sans', sans-serif",
          fontSize: `${verFontSize}px`,
          color: "#eef9f4",
          stroke: "#0b1e24",
          strokeThickness: 4,
          padding: { x: 4, y: 2 },
          shadow: {
            offsetX: 0,
            offsetY: 2,
            color: "rgba(0, 0, 0, 0.55)",
            blur: 3,
            stroke: true,
            fill: false
          }
        }).setOrigin(0, 1).setAlpha(0.92);
        children.push(versionLabel);
        this.overlayContainer.add(children);
        return;
      }
      if (s.screen === "settings") {
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 532518, 1);
        const children = [baseBg];
        if (this.textures.exists("selector_bg")) {
          const bgImg = this.add.image(cx, cy, "selector_bg");
          const imgW = bgImg.width || 1920;
          const imgH = bgImg.height || 1080;
          const scale = Math.max(vw / imgW, vh / imgH);
          bgImg.setScale(scale).setPosition(cx, cy);
          children.push(bgImg);
        }
        const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
          gameBus.emit("ui:back-to-title");
        });
        children.push(backContainer);
        const cardW2 = Math.min(vw - 32, compact ? 380 : 480);
        const cardH2 = Math.min(vh - 96, compact ? 350 : 410);
        const cardLeft = cx - cardW2 * 0.5;
        const cardTop2 = cy - cardH2 * 0.5;
        const cardGfx = this.add.graphics();
        cardGfx.fillStyle(15267571, 0.82);
        cardGfx.fillRoundedRect(cardLeft, cardTop2, cardW2, cardH2, 28);
        cardGfx.lineStyle(2, 16777215, 0.72);
        cardGfx.strokeRoundedRect(cardLeft, cardTop2, cardW2, cardH2, 28);
        const headerH = compact ? 46 : 56;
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
          fontFamily: "'Tovari Sans', sans-serif",
          fontSize: `${headerFontPx}px`,
          color: "#6b502a"
        }).setOrigin(0.5);
        children.push(headerTitle);
        const bodyTop = cardTop2 + headerH + 22;
        const bodyH = cardTop2 + cardH2 - 22 - bodyTop;
        const btnMaxW = Math.min(cardW2 - 56, 320);
        const btnH = Math.min(Math.round(btnMaxW * (160 / 431)), Math.floor((bodyH - 28) / 3));
        const adjW = Math.min(btnMaxW, Math.round(btnH * (431 / 160)) + 36);
        const gap = Math.max(12, Math.floor((bodyH - btnH * 3) / 2.6));
        const totalStackH = btnH * 3 + gap * 2;
        const firstY = bodyTop + (bodyH - totalStackH) * 0.5 + btnH * 0.5;
        const resetBtn = this.makeGlossyMenuButton("btn_menu_settings", adjW, btnH, t.settingsReset, () => {
          gameBus.emit("ui:reset-progress");
        });
        resetBtn.setPosition(cx, firstY);
        const unlockBtn = this.makeGlossyMenuButton("btn_menu_play", adjW, btnH, t.settingsUnlockAll, () => {
          gameBus.emit("ui:unlock-all-levels");
        });
        unlockBtn.setPosition(cx, firstY + btnH + gap);
        const langBtn = this.makeGlossyMenuButton("btn_menu_map", adjW, btnH, t.settingsLanguageBtn, () => {
          gameBus.emit("ui:toggle-language");
        });
        langBtn.setPosition(cx, firstY + 2 * (btnH + gap));
        children.push(resetBtn, unlockBtn, langBtn);
        this.overlayContainer.add(children);
        return;
      }
      if (s.screen === "selector") {
        const portrait = vw < vh * 0.92;
        const baseBg = this.add.rectangle(cx, cy, vw, vh, 532518, 1);
        const children = [baseBg];
        if (this.textures.exists("selector_bg")) {
          const bgImg = this.add.image(cx, cy, "selector_bg");
          const imgW = bgImg.width || 1920;
          const imgH = bgImg.height || 1080;
          const scale = Math.max(vw / imgW, vh / imgH);
          bgImg.setScale(scale).setPosition(cx, cy);
          children.push(bgImg);
        }
        if (this.textures.exists("selector_guardian")) {
          const guardImg = this.add.image(0, 0, "selector_guardian").setOrigin(0.5, 1);
          const gH = guardImg.height || 649;
          const targetH = portrait ? Math.min(vh * 0.22, vw * 0.34) : Math.min(vh * 0.48, vw * 0.29);
          const gScale = targetH / gH;
          const guardX = portrait ? vw * 0.8 : vw * 0.77;
          const guardY = portrait ? vh - 12 : vh * 0.895;
          guardImg.setScale(gScale).setPosition(guardX, guardY);
          this.tweens.add({
            targets: guardImg,
            scaleY: gScale * 1.022,
            scaleX: gScale * 0.988,
            duration: 1400,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
          });
          children.push(guardImg);
        }
        const backMargin = compact ? 12 : 20;
        const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
        const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
          gameBus.emit("ui:back-to-title");
        });
        children.push(backContainer);
        const cardW2 = portrait ? Math.min(vw - 28, 430) : Math.min(Math.round(vw * 0.45), Math.round(vh * 0.78), 520);
        const cardH2 = portrait ? Math.min(Math.round(vh * 0.61), 460) : Math.min(Math.round(vh * 0.8), 535);
        const cardCx = portrait ? vw * 0.5 : Math.max(cardW2 * 0.5 + 22, Math.round(vw * 0.355));
        const cardCy = portrait ? Math.max(cardH2 * 0.5 + backMargin + backSize + 8, vh * 0.43) : vh * 0.5;
        const cardLeft = cardCx - cardW2 * 0.5;
        const cardTop2 = cardCy - cardH2 * 0.5;
        const cardGfx = this.add.graphics();
        cardGfx.fillStyle(15267571, 0.78);
        cardGfx.fillRoundedRect(cardLeft, cardTop2, cardW2, cardH2, 28);
        cardGfx.lineStyle(2, 16777215, 0.65);
        cardGfx.strokeRoundedRect(cardLeft, cardTop2, cardW2, cardH2, 28);
        const headerH = compact ? 42 : 52;
        const headerW = Math.min(cardW2 - 40, Math.round(cardW2 * 0.82));
        cardGfx.fillStyle(16120826, 0.92);
        cardGfx.fillRoundedRect(cardCx - headerW * 0.5, cardTop2 + 2, headerW, headerH, {
          tl: 0,
          tr: 0,
          bl: 22,
          br: 22
        });
        children.push(cardGfx);
        const headerFontPx = compact ? 17 : Math.min(25, Math.max(17, Math.round(cardW2 * 0.048)));
        const headerTitle = this.add.text(cardCx, cardTop2 + 2 + headerH * 0.5, t.episodeHeader, {
          fontFamily: "'Tovari Sans', sans-serif",
          fontSize: `${headerFontPx}px`,
          color: "#6b502a"
        }).setOrigin(0.5);
        children.push(headerTitle);
        const gridTop = cardTop2 + headerH + 14;
        const gridBottom = cardTop2 + cardH2 - 16;
        const availW = cardW2 - 44;
        const availH = gridBottom - gridTop;
        const gapX = compact ? 10 : 18;
        const gapY = compact ? 10 : 14;
        const maxTileW = (availW - gapX * 2) / 3;
        const maxTileH = (availH - gapY * 2) / 3;
        const tileH = Math.floor(Math.min(maxTileH, maxTileW / (212 / 192)));
        const tileW = Math.round(tileH * (212 / 192));
        const totalGridW = tileW * 3 + gapX * 2;
        const totalGridH = tileH * 3 + gapY * 2;
        const startX = cardCx - totalGridW * 0.5 + tileW * 0.5;
        const startY = gridTop + (availH - totalGridH) * 0.5 + tileH * 0.5;
        for (let idx = 0; idx < LEVELS.length; idx++) {
          const levelNum = idx + 1;
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const tx = startX + col * (tileW + gapX);
          const ty = startY + row * (tileH + gapY);
          const isUnlocked = levelNum <= s.unlockedLevel;
          const isCompleted = s.completedLevels.includes(levelNum);
          const starsEarned = s.levelStars[String(levelNum)] ?? 0;
          const tile = this.add.container(tx, ty);
          if (!isUnlocked) {
            const bg = this.add.image(0, 0, "lvl_button_03").setDisplaySize(tileW, tileH);
            const lockH = Math.round(tileH * 0.46);
            const lockW = Math.round(lockH * (84 / 110));
            const lockIcon = this.add.image(0, 0, "lvl_button_lock").setDisplaySize(lockW, lockH);
            tile.add([bg, lockIcon]);
          } else {
            const texKey = isCompleted && starsEarned >= 3 ? "lvl_button_01" : "lvl_button_02";
            const bg = this.add.image(0, 0, texKey).setDisplaySize(tileW, tileH);
            const numFontPx = Math.max(20, Math.round(tileH * 0.38));
            const numText = this.add.text(0, -tileH * 0.14, `${levelNum}`, {
              fontFamily: "'Tovari Sans', sans-serif",
              fontSize: `${numFontPx}px`,
              color: "#5c4119"
            }).setOrigin(0.5);
            tile.add([bg, numText]);
            const starSize = Math.max(12, Math.round(tileH * 0.23));
            const starGap = Math.round(starSize * 1.06);
            const starY = tileH * 0.24;
            for (let st = 0; st < 3; st++) {
              const starTex = st < starsEarned ? "ui_star_filled" : "ui_star_empty";
              const starImg = this.add.image((st - 1) * starGap, starY, starTex).setDisplaySize(starSize, starSize);
              tile.add(starImg);
            }
            tile.setSize(tileW, tileH);
            tile.setInteractive({ useHandCursor: true });
            tile.on("pointerover", () => {
              this.tweens.killTweensOf(tile);
              this.tweens.add({ targets: tile, scaleX: 1.06, scaleY: 1.06, duration: 85, ease: "Quad.easeOut" });
            });
            tile.on("pointerout", () => {
              this.tweens.killTweensOf(tile);
              this.tweens.add({ targets: tile, scaleX: 1, scaleY: 1, duration: 85, ease: "Quad.easeOut" });
            });
            tile.on("pointerdown", () => {
              tile.setScale(0.94);
              gameBus.emit("ui:select-level", idx);
            });
          }
          children.push(tile);
        }
        this.overlayContainer.add(children);
        return;
      }
      const dim = this.add.rectangle(cx, cy, vw, vh, 1056021, 0.56).setInteractive();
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
      if (s.screen === "level_clear") {
        headingText = t.modalClearTitle;
        headingColor = "#a8ffbe";
        bodyText = t.modalClearBody(s.levelBonus ?? 500, s.score, s.starsCollected, s.starsTotal);
        btnLabel = t.modalClearBtn;
        btnAction = () => gameBus.emit("ui:next-level");
      } else if (s.screen === "gameover") {
        headingText = t.modalGameOverTitle;
        headingColor = "#ff9e9e";
        bodyText = t.modalGameOverBody(s.levelIndex + 1, s.score, s.highScore);
        btnLabel = t.modalGameOverBtn;
        btnAction = () => gameBus.emit("ui:restart-game");
      } else if (s.screen === "victory") {
        headingText = t.modalVictoryTitle;
        headingColor = "#ffe885";
        bodyText = t.modalVictoryBody(s.levelCount, s.score, s.starsCollected, s.starsTotal, s.highScore);
        btnLabel = t.modalVictoryBtn;
        btnAction = () => gameBus.emit("ui:restart-game");
      }
      const heading = this.add.text(cx, cardTop + (compact ? 36 : 44), headingText, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: headingColor,
        stroke: "#24160e",
        strokeThickness: 5,
        padding: { x: 4, y: 4 },
        align: "center"
      }).setOrigin(0.5);
      const body = this.add.text(cx, cardTop + (compact ? 104 : 120), bodyText, {
        fontFamily: "'Tovari Sans', sans-serif",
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
  };

  // src/main.ts
  var textProto = import_phaser4.default.GameObjects.Text.prototype;
  if (!textProto._crispPatched) {
    textProto._crispPatched = true;
    const origUpdateText = textProto.updateText;
    textProto.updateText = function() {
      if (this.style && this.style.resolution === 1) {
        this.style.resolution = 2;
      }
      const res = origUpdateText.call(this);
      if (this.texture) {
        this.texture.setFilter(import_phaser4.default.Textures.FilterMode.LINEAR);
      }
      return res;
    };
  }
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#a6e3d3",
    antialias: true,
    antialiasGL: true,
    pixelArt: false,
    roundPixels: false,
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.CENTER_BOTH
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
  var phaserGame = null;
  var orientationGate = document.getElementById("orientation-gate");
  var gameContainer = document.getElementById("game-container");
  var buildInfo = document.getElementById("build-info");
  if (buildInfo) {
    buildInfo.textContent = `Build ${"2"}`;
  }
  var isLandscape = () => window.innerWidth >= window.innerHeight;
  var startGame = () => {
    const game = new import_phaser4.default.Game({
      ...config,
      width: window.innerWidth,
      height: window.innerHeight
    });
    window.__phaserGame = game;
    console.info(`[Blazzy Tales] Build ${"2"}`);
    return game;
  };
  var applyOrientation = () => {
    const landscape = isLandscape();
    document.body.classList.toggle("portrait-blocked", !landscape);
    orientationGate?.setAttribute("aria-hidden", String(landscape));
    gameContainer?.setAttribute("aria-hidden", String(!landscape));
    if (!landscape) {
      phaserGame?.loop.sleep();
      phaserGame?.sound.pauseAll();
      return;
    }
    if (!phaserGame) {
      phaserGame = startGame();
      return;
    }
    phaserGame.scale.resize(window.innerWidth, window.innerHeight);
    phaserGame.loop.wake();
    phaserGame.sound.resumeAll();
  };
  window.addEventListener("orientationchange", applyOrientation);
  window.addEventListener("resize", applyOrientation);
  applyOrientation();
  window.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
  });
  var main_default = phaserGame;
})();
