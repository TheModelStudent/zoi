/* ===========================================================
   Zoi — activity records (slim).
   The XP/levels/achievements/quests layer was removed in the
   v4 cinema redesign. This module keeps the persisted data
   shape (`Store.data.game.focus`) that the Focus timer and
   cloud sync rely on, and no-op hooks for legacy call sites.
   =========================================================== */
const Game = {
  node(){
    const d = Store.data;
    if (!d.game) d.game = { seenLevel: 0, unlocked: {}, focus: {} };
    if (!d.game.focus) d.game.focus = {};
    return d.game;
  },

  // called after every render / focus completion — nothing to show anymore
  sync(){}
};
window.Game = Game;
