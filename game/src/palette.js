// palette.js — the coherent autumn palette of Turkey's Great Escape.
// One job: the single source of truth for every colour in the game.
// render.js, hud.js, screens.js and feedback.js all read from here, so the
// palette can never drift between the title screen and the run.

export const AUTUMN_PALETTE = {
  skyFarmyardTop: '#f7b733',
  skyFarmyardBottom: '#fcdd8a',
  skyKitchenTop: '#e8853d',
  skyKitchenBottom: '#f6c453',
  groundFarmyard: '#8a5a2b',
  groundFarmyardDark: '#6e4520',
  groundKitchen: '#b4763b',
  groundKitchenDark: '#96602c',
  groundTop: '#c98f3d',
  turkeyBody: '#8b5a2b',
  turkeyBodyDark: '#6b4423',
  turkeyTail: '#c97b2d',
  turkeyTailTip: '#e8a94e',
  turkeyHead: '#d97b4f',
  turkeyBeak: '#e8a13c',
  turkeyWattle: '#c0392b',
  farmerShirt: '#3e6b34',
  farmerApron: '#e8e0c8',
  farmerHat: '#d9b64a',
  farmerSkin: '#e8b88a',
  farmerPants: '#4a3b2c',
  haystack: '#e8c33c',
  haystackDark: '#c9a227',
  cupboard: '#7a4a21',
  cupboardDark: '#5d3717',
  ovenBody: '#5b5b66',
  ovenDoor: '#2f2f38',
  ovenFire: '#ff7b24',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#3b2a1a',
  fenceWood: '#9c6b3c',
  cornYellow: '#f7d038',
  cornGreen: '#4e7a2e',
  gateGreen: '#2e7d32',
  hudPanel: 'rgba(43, 24, 8, 0.72)',
  hudText: '#fff3d6',
  hudAccent: '#ffd23f',
  dangerRed: '#d62828',
  panelCream: '#fff3d6',
  panelInk: '#2b1808',
  buttonGreen: '#2e7d32',
  buttonBrown: '#7a4a21',
};

export const ZONE_PALETTE = {
  FARMYARD: {
    skyTop: AUTUMN_PALETTE.skyFarmyardTop,
    skyBottom: AUTUMN_PALETTE.skyFarmyardBottom,
    ground: AUTUMN_PALETTE.groundFarmyard,
    groundDark: AUTUMN_PALETTE.groundFarmyardDark,
  },
  KITCHEN: {
    skyTop: AUTUMN_PALETTE.skyKitchenTop,
    skyBottom: AUTUMN_PALETTE.skyKitchenBottom,
    ground: AUTUMN_PALETTE.groundKitchen,
    groundDark: AUTUMN_PALETTE.groundKitchenDark,
  },
};
