// ======================================================================
// TEST MODE. true = 10,000,000 coins that never run out. false = off: everybody has exactly the coins they had before.
export const TEST_MODE = true;
export const TEST_COINS = 10000000;
// ======================================================================
// The real coins stay in the save and are not touched: what we earn or spend in test mode is not counted. Things bought in test mode stay ours.
export function testCoins(life) {
  let real = Number.isFinite(life.coins) ? life.coins : 500;
  Object.defineProperty(life, 'realCoins', { enumerable: false, get: () => TEST_MODE ? real : life.coins });
  if (!TEST_MODE) return;
  Object.defineProperty(life, 'coins', { enumerable: true, configurable: true, get: () => TEST_COINS, set(v) { if (v < TEST_COINS / 2) real = v; } });   // a small number is a restored save, not a purchase
  Object.defineProperty(life, 'toJSON', { enumerable: false, value() { return { ...life, coins: real }; } });   // every save, on the phone and in the cloud, gets the real coins
}
