/* =========================================================
   Scoops & Smiles — Gameplay Configuration & Asset Manifest
   ========================================================= */

window.GAME_CONFIG = {
  levelSettings: {
    // maxOrdersForThreeStars = number of customer requests (orders) in the level.
    // loseOnAngryCustomer    = true -> a customer whose patience runs out ends the level (Game Over).
    1: {
      levelId: 1,
      levelTitle: "Level 1",
      levelDurationSeconds: 180,     // 3 minutes
      customerPatienceSeconds: 60,   // 60 seconds per customer
      starThresholds: [2, 4, 5],
      maxOrdersForThreeStars: 5,     // 5 requests
      loseOnAngryCustomer: true
    },
    2: {
      levelId: 2,
      levelTitle: "Level 2",
      levelDurationSeconds: 240,     // 4 minutes
      customerPatienceSeconds: 48,   // 48 seconds per customer
      starThresholds: [3, 6, 8],
      maxOrdersForThreeStars: 8,     // 8 requests
      loseOnAngryCustomer: true
    },
    3: {
      levelId: 3,
      levelTitle: "Level 3",
      levelDurationSeconds: 300,     // 5 minutes
      customerPatienceSeconds: 40,   // 40 seconds per customer
      starThresholds: [4, 8, 12],
      maxOrdersForThreeStars: 12,    // 12 requests
      loseOnAngryCustomer: true
    }
  },

  moodThresholds: {
    happyMin: 0.66,  // 100% - 66% -> Happy
    midMin: 0.33     // 66% - 33%  -> Waiting / Mid; <33% -> Angry
  },

  bases: [
    {
      id: "regular_cone",
      label: "Cone",
      img: "assets/game/base_regular_cone.webp",
      swirlOffsetY: -44,
      swirlScale: 1.06
    },
    {
      id: "choco_cone",
      label: "Choco Cone",
      img: "assets/game/base_choco_cone.webp",
      swirlOffsetY: -46,
      swirlScale: 1.04
    },
    {
      id: "curly_cup",
      label: "Curly Cup",
      img: "assets/game/base_curly_cup.webp",
      swirlOffsetY: -36,
      swirlScale: 1.02
    }
  ],

  flavors: [
    {
      id: "chocolate",
      label: "Chocolate",
      btnImg: "assets/game/btn_chocolate.webp",
      pourImg: "assets/game/pour_chocolate.webp",
      unlocked: true,
      swirls: {
        none: "assets/game/swirl_chocolate.webp",
        marshmallow: "assets/game/swirl_chocolate_marshmallow.webp",
        choco_chips: "assets/game/swirl_chocolate_choco_chips.webp",
        sprinkles: "assets/game/swirl_chocolate_sprinkles.webp"
      }
    },
    {
      id: "vanilla",
      label: "Vanilla",
      btnImg: "assets/game/btn_vanilla.webp",
      pourImg: "assets/game/pour_vanilla.webp",
      unlocked: true,
      swirls: {
        none: "assets/game/swirl_vanilla.webp",
        marshmallow: "assets/game/swirl_vanilla_marshmallow.webp",
        choco_chips: "assets/game/swirl_vanilla_choco_chips.webp",
        sprinkles: "assets/game/swirl_vanilla_sprinkles.webp"
      }
    },
    {
      id: "mango",
      label: "Mango",
      btnImg: "assets/game/btn_mango.webp",
      pourImg: "assets/game/pour_mango.webp",
      unlocked: true,
      swirls: {
        none: "assets/game/swirl_mango.webp",
        marshmallow: "assets/game/swirl_mango_marshmallow.webp",
        choco_chips: "assets/game/swirl_mango_choco_chips.webp",
        sprinkles: "assets/game/swirl_mango_sprinkles.webp"
      }
    }
  ],

  toppings: [
    {
      id: "marshmallow",
      label: "Marshmallow",
      bowlImg: "assets/game/bowl_marshmallow.webp",
      dragImg: "assets/game/drag_marshmallow.webp",
      unlocked: true
    },
    {
      id: "choco_chips",
      label: "Chocolate Chips",
      bowlImg: "assets/game/bowl_choco_chips.webp",
      dragImg: "assets/game/drag_choco_chips.webp",
      unlocked: true
    },
    {
      id: "sprinkles",
      label: "Sprinkles",
      bowlImg: "assets/game/bowl_sprinkles.webp",
      dragImg: "assets/game/drag_sprinkles.webp",
      unlockLevel: 2   // available from Level 2 onward (Levels 2 and 3)
    }
  ],

  customers: [
    {
      id: "girl_glasses",
      name: "Layla",
      sprites: {
        happy: "assets/game/cust_girl_glasses_happy.webp",
        mid: "assets/game/cust_girl_glasses_mid.webp",
        angry: "assets/game/cust_girl_glasses_angry.webp"
      }
    },
    {
      id: "boy_hoodie",
      name: "Youssef",
      sprites: {
        happy: "assets/game/cust_boy_hoodie_happy.webp",
        mid: "assets/game/cust_boy_hoodie_mid.webp",
        angry: "assets/game/cust_boy_hoodie_angry.webp"
      }
    },
    {
      id: "girl_headphones",
      name: "Mariam",
      sprites: {
        happy: "assets/game/cust_girl_headphones_happy.webp",
        mid: "assets/game/cust_girl_headphones_mid.webp",
        angry: "assets/game/cust_girl_headphones_angry.webp"
      }
    }
  ],

  ui: {
    bgShop: "assets/game/bg_shop.webp",
    machinePanel: "assets/game/machine_panel_blank.webp",
    btnBack: "assets/game/btn_back.webp",
    hudTimer: "assets/game/hud_timer.webp",
    starFilled: "assets/game/star_filled.webp",
    starEmpty: "assets/game/star_empty.webp",
    trashBin: "assets/game/trash_bin.webp",
    speechBubble: "assets/game/speech_bubble.webp",
    patienceFrame: "assets/game/patience_frame.webp",
    hearts: {
      happy: "assets/game/heart_happy.webp",
      mid: "assets/game/heart_mid.webp",
      angry: "assets/game/heart_angry.webp"
    }
  }
};
