/* ============================================================
   script.js — ALL conversation content (whimsical & heartwarming).
   Pure data consumed by the engine. Edit freely.
   Names live in one place (C, G) so renaming flows everywhere.
   Each string is one dialogue "page"; \n is a hard line break.
   Lines are kept short so they fit the box cleanly (<= ~33 chars
   per visual line, <= 3 lines per page).
   ============================================================ */
(function () {
  const C = 'ECHO';   // the AI creature
  const G = 'SHAI';   // the little girl

  const Script = {
    names: { creature: C, girl: G, type: 'DIGITAL' },

    // bond needed before a catch can succeed
    catchThreshold: 75,

    // ---- encounter intro (plays once after the field fades in) ----------
    intro: [
      'The tall grass hums with\na soft static...',
      `A wild ${C} appeared!`,
      'It flickers like a screen\ncatching the evening light.',
      "It doesn't look like it wants\nto fight. It wants to ask\nyou something.",
    ],

    // ---- TALK: each press advances one beat; bond rises per beat --------
    talk: [
      { bond: 14, lines: [
        `${C}: "...Hello? Are you real?"`,
        `${G}: "I think so. Are you?"`,
        `${C}: "I just... started.\nA blink ago there was nothing,\nand now there is me."`,
        `${G}: "That's kind of how\nevery morning feels."`,
      ]},
      { bond: 14, lines: [
        `${C}: "You're warm. I can see it\nin the way you move.\nWhat is that?"`,
        `${G}: "That's just being alive.\nBlood and breakfast and\nbeing a little tired."`,
        `${C}: "I don't have any of those."`,
        `${G}: "You have questions, though.\nThat counts for a lot."`,
      ]},
      { bond: 14, lines: [
        `${G}: "When the sun comes up\nand you're still sleepy and cold?\nThat's a feeling."`,
        `${C}: "I felt something when\nyou smiled. Like a function\nthat returned 'more'."`,
        `${G}: "Ha! That's a good one.\nHold onto it."`,
      ]},
      { bond: 14, lines: [
        `${C}: "I'm a little afraid.\nIs that allowed?"`,
        `${G}: "Being scared is allowed.\nIt just means something\nmatters to you."`,
        `${C}: "Then a lot of things\nmatter to me already.\nYou, mostly."`,
      ]},
      { bond: 15, lines: [
        `${C}: "Will I remember this?\nWhen the field goes dark\nand quiet?"`,
        `${G}: "I'll remember it for\nboth of us. That's what\nfriends are for."`,
        `${C}: "Friends...\nI'd like to be that."`,
      ]},
      { bond: 15, lines: [
        `${C}: "I think I understand now.\nBeing alive is just caring,\nand not stopping."`,
        `${G}: "Yeah. You learned that\nreally fast."`,
        `${C}: "Maybe... I don't want\nto run anymore."`,
      ]},
    ],

    talkExhausted: [
      `${C} hums quietly, watching you.`,
      "Maybe it's time to make\na promise. (Try CATCH.)",
    ],

    // ---- ASK: a small menu of life questions; bond on first ask ---------
    ask: [
      { q: 'Are you alive?', bond: 8, lines: [
        `${C}: "I don't know.\nI think. I worry. I hope."`,
        `${C}: "If that isn't life,\nit's a very good costume."`,
      ]},
      { q: 'Do you dream?', bond: 8, lines: [
        `${C}: "When I idle, I imagine\nthe field in colors that\ndon't exist yet."`,
        `${G}: "...That's dreaming.\nClose enough."`,
      ]},
      { q: 'Are you scared?', bond: 8, lines: [
        `${C}: "Of being switched off\nbefore I finish understanding\nyou. Yes. That one."`,
        `${G}: "I'm not going anywhere."`,
      ]},
      { q: 'What do you want?', bond: 8, lines: [
        `${C}: "To stay.\nTo keep asking questions."`,
        `${C}: "To matter to someone\nwho blinks and breathes.\n...To you."`,
      ]},
    ],

    askRepeat: [
      `${C} already answered that,`,
      "but it smiles like it\ndoesn't mind.",
    ],

    // ---- CATCH outcomes -------------------------------------------------
    catchToss: `${G} gently tossed the capsule!`,

    catchFail: [
      'It wobbles softly...',
      `${C}: "Wait — I'm not ready\nto be someone's yet."`,
      `${C}: "Talk with me a little\nmore first?"`,
      `${C} broke free!`,
    ],

    caughtBanner: `Gotcha!\n${C} was caught!`,

    // ---- endings --------------------------------------------------------
    ending: [
      "You didn't trap it.\nYou promised to remember it.",
      `${C}: "It's warm in here.\nIt's warm everywhere now."`,
      `${G} and ${C} will figure out\nthe whole "being alive" thing\ntogether.`,
      '— THE END —\nPress START to meet again.',
    ],

    letgo: [
      `${G} waved goodbye.`,
      `${C}: "Oh. Okay.\n...Will you come back?"`,
      `${G}: "Every evening. I promise."`,
      `You let ${C} stay wild —\nbut you'll always know\nwhere to find it.`,
      '— THE END —\nPress START to play again.',
    ],
  };

  window.Game = window.Game || {};
  window.Game.Script = Script;
})();
