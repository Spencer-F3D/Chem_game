// Verified F4E Chemistry Dataset extracted from legacy _src/data.js
// Counts: 67 COMPOUNDS (23 ionic, 27 covalent, 17 metallic), 15 DOTCROSS, 14 GLOSSARY

export const GIANT_IDS = new Set(['diamond', 'graphite', 'sio2']);

export const COMPOUNDS = [
  {
    "id": "nacl",
    "f": "NaCl",
    "zh": "氯化鈉",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "struct": "lattice",
    "tier": 1,
    "ions": [
      [
        "Na",
        1
      ],
      [
        "Cl",
        -1
      ]
    ],
    "trap": {
      "step": 3,
      "name": {
        "en": "The formula looks like a molecule",
        "zh": "化學式好似一個分子"
      },
      "en": "NaCl is covalent because it is built from small molecules.",
      "zh": "NaCl 係共價鍵，因為佢由細小分子組成。",
      "why": {
        "en": "NaCl is not molecular — it is a giant ionic lattice of Na⁺ and Cl⁻ ions. The formula only shows the ratio 1:1, not a molecule.",
        "zh": "NaCl 唔係分子，而係 Na⁺ 同 Cl⁻ 組成嘅巨型離子晶格。化學式只表示 1:1 比例，唔係一個分子。"
      }
    }
  },
  {
    "id": "na2o",
    "f": "Na₂O",
    "zh": "氧化鈉",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "struct": "lattice",
    "tier": 1,
    "ions": [
      [
        "Na",
        1
      ],
      [
        "O",
        -2
      ]
    ]
  },
  {
    "id": "h2",
    "f": "H₂",
    "zh": "氫氣",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "pairs": {
      "sym": "H",
      "lone": 0,
      "bond": 1
    },
    "tier": 1,
    "trap": {
      "step": 3,
      "name": {
        "en": "Identical atoms must transfer electrons",
        "zh": "同款原子一定要轉移電子"
      },
      "en": "H₂ is ionic because each H atom transfers its electron, so both get a full shell.",
      "zh": "離子鍵 — 每粒 H 原子轉移電子，令兩粒都填滿殼層。",
      "why": {
        "en": "Two H atoms attract electrons equally, so neither can pull an electron off the other — there is no transfer and no ion forms. Each atom needs one more electron, so the pair is shared and both count the same two electrons. That is one covalent single bond.",
        "zh": "兩粒 H 原子對電子嘅吸引力一樣，冇一粒可以搶走對方嘅電子 — 所以冇轉移、亦冇離子形成。兩粒都只差一粒電子，於是共用一對，兩邊都同樣計到這兩粒電子。這就是一條共價單鍵。"
      }
    }
  },
  {
    "id": "fe",
    "f": "Fe",
    "zh": "鐵",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "struct": "metallic",
    "tier": 1,
    "trap": {
      "step": 3,
      "name": {
        "en": "A bond needs two different atoms",
        "zh": "成鍵要兩粒不同原子"
      },
      "en": "Iron cannot form a bond because a bond needs two different atoms.",
      "zh": "鐵是單一元素，所以唔會成鍵 — 鍵要兩粒不同原子先成。",
      "why": {
        "en": "Fe is one element, and it still bonds. Every iron atom loses its outer electrons, which become delocalised electrons spread over the whole piece of metal; what is left is a lattice of Fe²⁺/Fe³⁺ positive ions. The metallic bond is the electrostatic attraction between those positive ions and the delocalised electrons — so it needs only ONE kind of atom. Requiring two different atoms is the ionic picture, not the metallic one.",
        "zh": "Fe 係單一元素，但一樣會成鍵。每粒鐵原子失去最外層電子，這些電子成為離域電子（delocalised electrons），分佈在整塊金屬之中；剩下的是 Fe²⁺/Fe³⁺ 正離子晶格。金屬鍵就是這些正離子與離域電子之間的靜電吸引力 —— 所以只需要一種原子。要求兩種不同原子係離子鍵的想法，唔係金屬鍵。"
      }
    },
    "metalFig": {
      "label": "Fe²⁺/Fe³⁺",
      "charge": 2,
      "electrons": {
        "en": "Fe²⁺/Fe³⁺ — 2 or 3 delocalised electrons",
        "zh": "Fe²⁺/Fe³⁺ —— 2 或 3 粒離域電子"
      },
      "caption": {
        "en": "Positive metal ions sit in a sea of delocalised electrons. Iron is not a single-ion metal: an iron atom loses two electrons to become Fe²⁺, or one more to become Fe³⁺, so the lattice holds both kinds of positive iron ion in that sea.",
        "zh": "正金屬離子浸喺離域電子海之中。鐵唔係單一離子金屬：鐵原子失去 2 粒電子就變 Fe²⁺，再多失去 1 粒就變 Fe³⁺，所以晶格入面兩種正鐵離子都有。"
      }
    },
    "note": {
      "en": "A metal is a lattice of positive ions in a sea of delocalised electrons. Nothing in it is a shared pair, and no electron belongs to one atom — which is why the same picture works for iron, copper and every other metal.",
      "zh": "金屬就是正離子晶格浸在離域電子海之中。裏面沒有共用電子對，也沒有電子屬於某一粒原子 —— 所以同一幅圖適用於鐵、銅及所有其他金屬。"
    }
  },
  {
    "id": "o2",
    "f": "O₂",
    "zh": "氧氣",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "pairs": {
      "sym": "O",
      "lone": 2,
      "bond": 2
    },
    "tier": 2,
    "trap": {
      "step": 3,
      "name": {
        "en": "A double bond is two single bonds",
        "zh": "雙鍵等於兩條單鍵"
      },
      "en": "O₂ is covalent but the bond is two separate single bonds, because a double bond is simply two single bonds side by side.",
      "zh": "共價鍵 — 但係兩條分開嘅單鍵。",
      "why": {
        "en": "O=O is ONE double bond — a single region of shared electron density. A double bond is shorter and stronger than a single bond, not two weak bonds.",
        "zh": "O=O 係一條雙鍵，即一處共用電子密度。雙鍵比單鍵更短更強，唔係兩條弱單鍵。"
      }
    }
  },
  {
    "id": "na",
    "f": "Na",
    "zh": "鈉",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 1,
    "note": {
      "en": "Sodium loses its single outer electron, so the lattice is Na⁺ ions in a sea of delocalised electrons. The electrostatic attraction between the Na⁺ ions and those delocalised electrons is the metallic bond.",
      "zh": "鈉失去它唯一一粒外層電子，所以晶格是 Na⁺ 離子浸在離域電子海中。Na⁺ 離子與那些離域電子之間的靜電吸引力就是金屬鍵。"
    }
  },
  {
    "id": "mgo",
    "f": "MgO",
    "zh": "氧化鎂",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "struct": "lattice",
    "tier": 2,
    "ions": [
      [
        "Mg",
        2
      ],
      [
        "O",
        -2
      ]
    ],
    "trap": {
      "step": 3,
      "name": {
        "en": "Electron transfer is the whole of ionic bonding",
        "zh": "電子轉移就是離子鍵的全部"
      },
      "en": "Ionic bonding is only electron transfer, so once Mg²⁺ and O²⁻ have formed nothing else holds them together.",
      "zh": "離子鍵只是電子轉移，所以 Mg²⁺ 同 O²⁻ 形成之後，就冇其他力量拉住佢哋。",
      "why": {
        "en": "Electron transfer only MAKES the ions. The ionic bond itself is the electrostatic attraction between those oppositely charged ions, and it acts in every direction through the giant lattice. If the attraction were not there, the lattice would fall apart even though the ions still exist.",
        "zh": "電子轉移只是「造出」離子。離子鍵本身係相反電荷離子之間嘅靜電吸引力，而且在巨型晶格中向四方八面作用。若冇這股吸引力，即使離子仍然存在，晶格都會散。"
      },
      "correct": {
        "en": "MgO is a giant ionic lattice. Each Mg²⁺ is attracted to every O²⁻ around it, and the other way round; that electrostatic attraction is the ionic bond, not the transfer step.",
        "zh": "MgO 是巨型離子晶格。每個 Mg²⁺ 都被周圍所有 O²⁻ 吸引（反之亦然）；這股靜電吸引力才是離子鍵，不是轉移那一步。"
      }
    }
  },
  {
    "id": "mgcl2",
    "f": "MgCl₂",
    "zh": "氯化鎂",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "struct": "lattice",
    "tier": 2,
    "ions": [
      [
        "Mg",
        2
      ],
      [
        "Cl",
        -1
      ]
    ]
  },
  {
    "id": "cao",
    "f": "CaO",
    "zh": "氧化鈣",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "Ca",
        2
      ],
      [
        "O",
        -2
      ]
    ]
  },
  {
    "id": "h2o",
    "f": "H₂O",
    "zh": "水",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "O",
      "lone": 2,
      "bond": 2
    },
    "tier": 2,
    "trap": {
      "step": 4,
      "lone": 2,
      "bond": 4,
      "name": {
        "en": "Every bond is counted twice around the atom",
        "zh": "每條鍵在原子周圍計兩次"
      },
      "en": "Water has 2 lone pairs and 4 bond pairs because four shared pairs go around the O.",
      "zh": "2 對孤對、4 對鍵對 — O 周圍有 4 對共用電子。",
      "why": {
        "en": "A bond pair is shared, so it is counted ONCE around O even though there are two H atoms. H₂O has 2 single bonds, which is 2 bond pairs, plus 2 lone pairs on O. Around O: 2×2 + 2×2 = 8 electrons — a full octet.",
        "zh": "鍵對是共用的，所以即使有兩粒 H，O 周圍每對鍵對只計一次。H₂O 有 2 條單鍵，即 2 對鍵對，加上 O 上 2 對孤對。O 周圍：2×2 + 2×2 = 8 粒電子 — 完整八隅體。"
      }
    }
  },
  {
    "id": "co2",
    "f": "CO₂",
    "zh": "二氧化碳",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "C",
      "lone": 0,
      "bond": 4
    },
    "tier": 2,
    "trap": {
      "step": 2,
      "name": {
        "en": "Shared electrons are delocalised",
        "zh": "共用電子就係離域電子"
      },
      "en": "CO₂ conducts because its electrons are delocalised.",
      "zh": "電子離域，所以 CO₂ 導電。",
      "why": {
        "en": "Shared electrons in a covalent bond are localised between the two atoms. CO₂ has no free electrons and no ions, so it does NOT conduct.",
        "zh": "共價鍵嘅共用電子被局限喺兩粒原子之間。CO₂ 冇自由電子亦冇離子，所以唔導電。"
      }
    }
  },
  {
    "id": "ch4",
    "f": "CH₄",
    "zh": "甲烷",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "C",
      "lone": 0,
      "bond": 4
    },
    "tier": 2,
    "trap": {
      "step": 2,
      "name": {
        "en": "The atom that gains electrons becomes the negative ion",
        "zh": "得電子的原子變負離子"
      },
      "en": "CH₄ is ionic because each H gives its electron to C, so C gains four electrons and the atoms attract as ions.",
      "zh": "每粒 H 把電子交給 C，所以 C 得到四粒電子，原子之間以離子方式吸引。",
      "why": {
        "en": "Carbon has 4 outer electrons and needs 4 more; each hydrogen has 1 and needs 1 more. Both are short of a full shell, so neither can afford to lose one — they SHARE four pairs instead. Four covalent single bonds, no ions.",
        "zh": "碳有 4 粒最外層電子，差 4 粒才滿；每粒氫有 1 粒，差 1 粒才滿。兩邊都未夠，冇一邊可以失去電子 — 所以改為共用四對電子。係四條共價單鍵，冇離子。"
      }
    }
  },
  {
    "id": "cl2",
    "f": "Cl₂",
    "zh": "氯氣",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "Cl",
      "lone": 3,
      "bond": 1
    },
    "tier": 2
  },
  {
    "id": "hcl",
    "f": "HCl",
    "zh": "氯化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "Cl",
      "lone": 3,
      "bond": 1
    },
    "tier": 2,
    "trap": {
      "step": 3,
      "name": {
        "en": "The element on the left of the formula is the metal",
        "zh": "寫在左邊的元素就係金屬"
      },
      "en": "HCl is ionic because H is written on the left like a metal, so it transfers its electron to Cl.",
      "zh": "離子鍵 — H 寫在左邊好似金屬，所以把電子轉移給 Cl。",
      "why": {
        "en": "The order in the formula is only a convention, not a claim about ions. Cl pulls the shared pair harder, so the bond is polar, but the pair is still SHARED and no ion forms. Pure HCl is a molecular gas: low melting and boiling points, and it does NOT conduct when pure. It only conducts once dissolved in water, because it reacts with water to give H₃O⁺ and Cl⁻ — that is a chemical reaction with the solvent, not evidence that the original bond was ionic.",
        "zh": "化學式的書寫次序只是慣例，不代表離子。Cl 對共用電子對的吸引力較強，所以這條鍵有極性，但電子對仍然係共用，冇形成離子。純 HCl 是分子氣體：熔點沸點低，純淨時不導電。只有溶於水之後才導電，因為它與水反應生成 H₃O⁺ 和 Cl⁻ — 那是一次與溶劑的化學反應，不能證明原本的鍵是離子鍵。"
      }
    }
  },
  {
    "id": "cu",
    "f": "Cu",
    "zh": "銅",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "struct": "metallic",
    "tier": 2,
    "trap": {
      "step": 2,
      "name": {
        "en": "Metal electrons are transferred to another atom",
        "zh": "金屬電子轉移去另一粒原子"
      },
      "en": "Copper conducts because electrons are transferred from Cu atoms to other atoms.",
      "zh": "電子由 Cu 原子轉移去其他原子。",
      "why": {
        "en": "In metallic bonding the outer electrons are not transferred to another atom at all. They leave their own atom and become delocalised electrons: a sea of electrons spread over the whole lattice, which every positive metal ion is attracted to. Transfer would give fixed ions and no mobile charge — a metal would then not conduct, yet copper is one of the best conductors there is.",
        "zh": "金屬鍵入面，外層電子完全冇轉移去另一粒原子。它們離開自己那粒原子，成為離域電子：一片分佈在整個晶格上的電子海，每個正金屬離子都被它吸引。若真的轉移，就會形成固定離子而沒有可移動電荷 —— 金屬就不會導電，但銅是最好的導體之一。"
      }
    },
    "metalFig": {
      "label": "Cu⁺/Cu²⁺",
      "charge": 1,
      "electrons": {
        "en": "Cu⁺/Cu²⁺ — 1 or 2 delocalised electrons",
        "zh": "Cu⁺/Cu²⁺ —— 1 或 2 粒離域電子"
      },
      "caption": {
        "en": "Positive metal ions sit in a sea of delocalised electrons. Copper forms two common ions, Cu⁺ and Cu²⁺, so the lattice can hold either kind of positive copper ion in that sea.",
        "zh": "正金屬離子浸喺離域電子海之中。銅有兩種常見離子 Cu⁺ 同 Cu²⁺，所以晶格入面兩種正銅離子都有可能。"
      }
    },
    "note": {
      "en": "Delocalised electrons are free to move through the whole lattice, and that is exactly why a metal conducts — in the solid as well as when molten. The positive ions themselves stay in place.",
      "zh": "離域電子可以在整個晶格中自由移動，這正是金屬導電的原因 —— 固態時也導電，不只熔化後。正離子本身則留在原位。"
    }
  },
  {
    "id": "al",
    "f": "Al",
    "zh": "鋁",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "struct": "metallic",
    "tier": 2,
    "trap": {
      "step": 3,
      "name": {
        "en": "Metal atoms share electron pairs with each other",
        "zh": "金屬原子之間共用電子對"
      },
      "en": "Aluminium is held together by shared electron pairs, one pair between each pair of atoms, because that is how non-metals bond.",
      "zh": "鋁原子之間靠共用電子對結合，每兩粒原子之間有一對，因為非金屬就是這樣成鍵。",
      "why": {
        "en": "Metals do not form fixed shared pairs. Every aluminium atom releases its three outer electrons, and those electrons become delocalised: they belong to the whole lattice, not to one pair of atoms. The bond is the electrostatic attraction between the positive metal ions and this sea of delocalised electrons. Fixed pairs could not move, so a metal made of them would not conduct.",
        "zh": "金屬不會形成固定的共用電子對。每粒鋁原子放出三粒外層電子，這些電子離域，屬於整個晶格而不是某一對原子。金屬鍵是正金屬離子與這片離域電子海之間的靜電吸引力。固定電子對不能移動，所以由固定電子對組成的金屬不會導電。"
      },
      "correct": {
        "en": "Aluminium is a lattice of Al³⁺ ions in a sea of delocalised electrons. The attraction between the positive ions and the delocalised electrons is the metallic bond, and it acts in every direction.",
        "zh": "鋁是 Al³⁺ 離子浸在離域電子海中的晶格。正離子與離域電子之間的吸引力就是金屬鍵，並且向四方八面作用。"
      }
    },
    "note": {
      "en": "Three outer electrons per Al atom become delocalised electrons, leaving Al³⁺ ions. Because the attraction acts in every direction, layers of ions can slide past each other without the metal cracking — that is malleability, and it is the same delocalised electrons that carry the current.",
      "zh": "每粒 Al 原子有 3 粒外層電子離域成離域電子，剩下 Al³⁺ 離子。由於吸引力向四方八面作用，離子層可以互相滑動而金屬不會碎裂 —— 這就是延展性；而導電靠的也是同一批離域電子。"
    }
  },
  {
    "id": "zn",
    "f": "Zn",
    "zh": "鋅",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "struct": "metallic",
    "tier": 2,
    "note": {
      "en": "Each zinc atom loses 2 outer electrons, so the lattice is Zn²⁺ ions held by their attraction to the delocalised electrons around them. That is a metallic bond: no shared pairs, and no separate molecules.",
      "zh": "每粒鋅原子失去 2 粒外層電子，所以晶格是 Zn²⁺ 離子，靠與周圍離域電子之間的吸引力結合。這就是金屬鍵：沒有共用電子對，也沒有獨立分子。"
    }
  },
  {
    "id": "nh3",
    "f": "NH₃",
    "zh": "氨",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "N",
      "lone": 1,
      "bond": 3
    },
    "tier": 3,
    "trap": {
      "step": 4,
      "lone": 0,
      "bond": 3,
      "name": {
        "en": "A lone pair can be shared too",
        "zh": "孤對都可以共用"
      },
      "en": "NH₃ has no lone pair because the lone pair on N is shared with the three H atoms.",
      "zh": "N 上面嘅孤對電子同 3 個 H 共用。",
      "why": {
        "en": "A lone pair belongs to ONE atom only and is not shared. Only a bond pair is shared between two atoms. In NH₃, N has 3 bond pairs and 1 lone pair.",
        "zh": "孤對電子只屬於一粒原子，唔會共用。只有鍵對先係兩粒原子共用。NH₃ 入面 N 有 3 對鍵對同 1 對孤對。"
      }
    }
  },
  {
    "id": "bf3",
    "f": "BF₃",
    "zh": "三氟化硼",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "pairs": {
      "sym": "B",
      "lone": 0,
      "bond": 3
    },
    "tier": 3,
    "trap": {
      "step": 4,
      "lone": 1,
      "bond": 3,
      "name": {
        "en": "Every atom ends with a full octet",
        "zh": "每粒原子最後都有完整八隅體"
      },
      "en": "BF₃ is stable because B in BF₃ has a full octet and one lone pair.",
      "zh": "BF₃ 入面 B 有完整八隅體同一對孤對電子。",
      "why": {
        "en": "Boron has only 3 valence electrons. In BF₃ it forms 3 bond pairs (6 electrons) and has NO lone pair — it is electron-deficient.",
        "zh": "硼只有 3 粒價電子。BF₃ 入面 B 形成 3 對鍵對（6 粒電子），冇孤對電子，屬缺電子。"
      }
    }
  },
  {
    "id": "bcl3",
    "f": "BCl₃",
    "zh": "三氯化硼",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "pairs": {
      "sym": "B",
      "lone": 0,
      "bond": 3
    },
    "tier": 3
  },
  {
    "id": "so2",
    "f": "SO₂",
    "zh": "二氧化硫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "tier": 3,
    "pairs": {
      "sym": "S",
      "lone": 1,
      "bond": 4
    },
    "note": {
      "en": "This game draws SO₂ with two S=O double bonds and one lone pair on S, so there are 10 electrons around sulfur (an expanded octet). Some courses use the octet-respecting resonance representation instead — one S=O double bond, one S–O single bond, and the charges shown on the atoms. Both describe the same molecule; this drawing is used here because it keeps the electron count simple for a period-3 element.",
      "zh": "本遊戲畫嘅 SO₂ 係兩條 S=O 雙鍵加 S 上一對孤對，所以硫周圍有 10 粒電子（擴大八隅體）。有啲課程會改用符合八隅體嘅共振表示法 —— 一條 S=O 雙鍵、一條 S–O 單鍵，並喺原子上標明電荷。兩種畫法講嘅係同一個分子；遊戲採用呢一種，係因為第三周期元素咁樣計電子最簡單。"
    }
  },
  {
    "id": "ph3",
    "f": "PH₃",
    "zh": "磷化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "pairs": {
      "sym": "P",
      "lone": 1,
      "bond": 3
    },
    "tier": 3
  },
  {
    "id": "mg3n2",
    "f": "Mg₃N₂",
    "zh": "氮化鎂",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "struct": "lattice",
    "tier": 3,
    "ions": [
      [
        "Mg",
        2
      ],
      [
        "N",
        -3
      ]
    ]
  },
  {
    "id": "nh4cl",
    "f": "NH₄Cl",
    "zh": "氯化銨",
    "comp": 2,
    "ebeh": 1,
    "bond": 1,
    "tier": 3,
    "note": {
      "en": "Yes — NH₄Cl really is made of non-metal atoms only, and it really is an ionic compound: an ionic bond needs ions of opposite charge, not a metal. Inside the NH₄⁺ ion the N–H bonds are covalent, and the lattice is held together by the electrostatic attraction between NH₄⁺ and Cl⁻.",
      "zh": "係 —— NH₄Cl 確實全部都係非金屬原子，但佢確實係離子化合物：離子鍵要嘅係電荷相反嘅離子，唔一定要金屬。NH₄⁺ 離子內部嘅 N–H 鍵係共價鍵，晶格就靠 NH₄⁺ 同 Cl⁻ 之間嘅靜電吸引維繫。"
    },
    "stepExplain": {
      "1": {
        "en": "Non-metal atoms only — N, H and Cl are all non-metals — and NH₄Cl is still an ionic compound. Ionic bonding does not need a metal: it needs two kinds of ion with opposite charges, and here they are NH₄⁺ and Cl⁻. Inside NH₄⁺ the N–H bonds are covalent; the attraction between NH₄⁺ and Cl⁻ holds the giant lattice together.",
        "zh": "全部都係非金屬原子 —— N、H、Cl 都係非金屬 —— 但 NH₄Cl 仍然係離子化合物。離子鍵唔一定要有金屬參與：只要有電荷相反嘅兩種離子就可以，而呢度就係 NH₄⁺ 同 Cl⁻。NH₄⁺ 內部嘅 N–H 鍵係共價鍵；拉住整個巨型晶格嘅係 NH₄⁺ 同 Cl⁻ 之間嘅靜電吸引。"
      }
    },
    "ions": [
      [
        "NH4",
        1
      ],
      [
        "Cl",
        -1
      ]
    ]
  },
  {
    "id": "diamond",
    "f": "C (diamond)",
    "zh": "金剛石",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "giantcov",
    "pairs": {
      "sym": "C",
      "lone": 0,
      "bond": 4
    },
    "tier": 3,
    "note": {
      "en": "Giant covalent structure: each C atom shares 4 pairs with 4 neighbours — very high melting point, does not conduct.",
      "zh": "巨型共價結構：每粒 C 同 4 個鄰居共用 4 對電子 — 熔點極高、唔導電。"
    }
  },
  {
    "id": "sio2",
    "f": "SiO₂",
    "zh": "二氧化矽",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "giantcov",
    "pairs": {
      "sym": "Si",
      "lone": 0,
      "bond": 4
    },
    "tier": 3,
    "note": {
      "en": "Giant covalent network: each Si atom forms four single bonds to O atoms, and each O bridges two Si atoms. There are no separate SiO₂ molecules.",
      "zh": "巨型共價網絡：每個 Si 原子與四個 O 原子形成單鍵；每個 O 連接兩個 Si 原子。沒有獨立的 SiO₂ 分子。"
    }
  },
  {
    "id": "graphite",
    "f": "C (graphite)",
    "zh": "石墨",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "giantcov",
    "pairs": {
      "sym": "C",
      "lone": 0,
      "bond": 3
    },
    "tier": 3,
    "note": {
      "en": "Graphite has layers. Each carbon bonds to three neighbours. Delocalised electrons can move along the layers and carry charge.",
      "zh": "巨型共價但分層：每粒 C 同 3 個鄰居成鍵；第 4 粒電子喺同一層內離域 — 所以石墨導電。"
    }
  },
  {
    "id": "c60",
    "f": "C₆₀",
    "zh": "富勒烯",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "fullerene",
    "tier": 3,
    "note": {
      "en": "Simple molecular: each C₆₀ is a separate cage molecule, held to its neighbours only by weak forces — so it melts at a low temperature and dissolves in organic solvents. Nothing like diamond or graphite, where the covalent bonds run right through the whole solid.",
      "zh": "簡單分子：每個 C₆₀ 是一個獨立的籠狀分子，分子之間只靠微弱作用力 — 所以熔點低、可溶於有機溶劑。和金剛石、石墨完全不同：它們的共價鍵貫穿整塊固體。"
    }
  },
  {
    "id": "au",
    "f": "Au",
    "zh": "金",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "struct": "metallic",
    "tier": 3,
    "metalFig": {
      "label": "Au⁺/Au³⁺",
      "charge": 1,
      "electrons": {
        "en": "Au⁺/Au³⁺ — 1 or 3 delocalised electrons",
        "zh": "Au⁺/Au³⁺ —— 1 或 3 粒離域電子"
      },
      "caption": {
        "en": "Positive metal ions sit in a sea of delocalised electrons. Gold forms Au⁺ and Au³⁺, so the lattice can hold either kind of positive gold ion in that sea.",
        "zh": "正金屬離子浸喺離域電子海之中。金有 Au⁺ 同 Au³⁺ 兩種離子，所以晶格入面兩種正金離子都有可能。"
      }
    },
    "note": {
      "en": "Gold is a lattice of positive gold ions in a sea of delocalised electrons. The attraction between the ions and that sea is the metallic bond; because the sea is mobile, gold conducts, and because the attraction is not directional, the layers can slide — gold is malleable enough to be beaten into leaf.",
      "zh": "金是正金離子浸在離域電子海中的晶格。離子與這片電子海之間的吸引力就是金屬鍵；電子海可移動，所以金導電；吸引力沒有方向性，離子層可以滑動 —— 所以金有延展性，可以打成金箔。"
    }
  },
  {
    "id": "naf",
    "f": "NaF",
    "zh": "氟化鈉",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 1,
    "ions": [
      [
        "Na",
        1
      ],
      [
        "F",
        -1
      ]
    ]
  },
  {
    "id": "nabr",
    "f": "NaBr",
    "zh": "溴化鈉",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "Na",
        1
      ],
      [
        "Br",
        -1
      ]
    ]
  },
  {
    "id": "nai",
    "f": "NaI",
    "zh": "碘化鈉",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "Na",
        1
      ],
      [
        "I",
        -1
      ]
    ]
  },
  {
    "id": "na2s",
    "f": "Na₂S",
    "zh": "硫化鈉",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "Na",
        1
      ],
      [
        "S",
        -2
      ]
    ]
  },
  {
    "id": "kcl",
    "f": "KCl",
    "zh": "氯化鉀",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 1,
    "ions": [
      [
        "K",
        1
      ],
      [
        "Cl",
        -1
      ]
    ]
  },
  {
    "id": "kf",
    "f": "KF",
    "zh": "氟化鉀",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 1,
    "ions": [
      [
        "K",
        1
      ],
      [
        "F",
        -1
      ]
    ]
  },
  {
    "id": "kbr",
    "f": "KBr",
    "zh": "溴化鉀",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "K",
        1
      ],
      [
        "Br",
        -1
      ]
    ]
  },
  {
    "id": "ki",
    "f": "KI",
    "zh": "碘化鉀",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "K",
        1
      ],
      [
        "I",
        -1
      ]
    ]
  },
  {
    "id": "k2o",
    "f": "K₂O",
    "zh": "氧化鉀",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "K",
        1
      ],
      [
        "O",
        -2
      ]
    ],
    "trap": {
      "step": 3,
      "name": {
        "en": "Two elements in the formula means covalent",
        "zh": "化學式有兩種元素就係共價"
      },
      "en": "K₂O is covalent because its formula contains only two different elements.",
      "zh": "共價鍵 — 化學式只有兩種元素。",
      "why": {
        "en": "Counting how many kinds of element a formula contains cannot decide the bond type. K is a metal and O is a non-metal, so electrons are transferred to give 2 × K⁺ and O²⁻, and those ions attract throughout a giant lattice.",
        "zh": "數化學式有幾種元素唔可以決定鍵型。K 係金屬、O 係非金屬，電子會轉移成 2 × K⁺（兩個 K⁺）同 1 個 O²⁻，兩個種類嘅離子喺巨型晶格入面互相靜電吸引。"
      }
    }
  },
  {
    "id": "k2s",
    "f": "K₂S",
    "zh": "硫化鉀",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 3,
    "ions": [
      [
        "K",
        1
      ],
      [
        "S",
        -2
      ]
    ]
  },
  {
    "id": "mg",
    "f": "Mg",
    "zh": "鎂",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "struct": "metallic",
    "tier": 1,
    "trap": {
      "step": 2,
      "name": {
        "en": "Delocalised electrons are shared with one neighbour",
        "zh": "離域電子係同一個鄰居共用"
      },
      "en": "Magnesium is held together covalently because each atom shares its outer electrons with one neighbour.",
      "zh": "每粒原子同一個鄰居共用最外層電子，好似共價鍵。",
      "why": {
        "en": "In a metal every atom loses its outer electrons into ONE shared sea of delocalised electrons. No pair belongs to two particular atoms, so nothing is \"shared between two neighbours\" — that picture describes a covalent bond, and it would also leave no mobile charge to carry a current. In magnesium the lattice is Mg²⁺ ions in that sea, and the bond is the electrostatic attraction between them.",
        "zh": "金屬入面每粒原子都把最外層電子放進同一個離域電子海，冇一對電子專屬兩粒原子，所以唔係「同一個鄰居共用」— 嗰個講法係共價鍵，而且會令金屬冇可移動電荷去導電。鎂的晶格是 Mg²⁺ 離子浸在這片電子海之中，金屬鍵就是它們之間的靜電吸引力。"
      }
    },
    "note": {
      "en": "Magnesium loses 2 outer electrons per atom, so the lattice is Mg²⁺ ions in a sea of delocalised electrons. It conducts when solid, because those electrons are free to move.",
      "zh": "每粒鎂原子失去 2 粒外層電子，所以晶格是 Mg²⁺ 離子浸在離域電子海中。固態時已能導電，因為那些電子可以自由移動。"
    }
  },
  {
    "id": "mgs",
    "f": "MgS",
    "zh": "硫化鎂",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "Mg",
        2
      ],
      [
        "S",
        -2
      ]
    ],
    "note": {
      "en": "MgS is a giant ionic lattice: each Mg²⁺ is surrounded by S²⁻ and each S²⁻ by Mg²⁺. The formula gives the 1:1 ratio, not a molecule.",
      "zh": "MgS 係巨型離子晶格：每個 Mg²⁺ 周圍都係 S²⁻，反之亦然。化學式只表示 1:1 比例，唔係一個分子。"
    }
  },
  {
    "id": "cacl2",
    "f": "CaCl₂",
    "zh": "氯化鈣",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 2,
    "ions": [
      [
        "Ca",
        2
      ],
      [
        "Cl",
        -1
      ]
    ],
    "trap": {
      "step": 2,
      "name": {
        "en": "One non-metal atom can take several electrons",
        "zh": "一粒非金屬可以收幾粒電子"
      },
      "en": "CaCl₂ is ionic because Ca gives both of its outer electrons to one Cl, making Cl²⁻.",
      "zh": "Ca 把兩粒最外層電子全部給同一個 Cl，變成 Cl²⁻。",
      "why": {
        "en": "Chlorine needs only ONE more electron to complete its outer shell, so each Cl gains one electron and becomes Cl⁻. Two Cl⁻ balance one Ca²⁺, which is why the formula is CaCl₂.",
        "zh": "氯只要多 1 粒電子就填滿最外層，所以每個 Cl 只收 1 粒，變成 Cl⁻。要兩個 Cl⁻ 才平衡一個 Ca²⁺，所以化學式係 CaCl₂。"
      }
    }
  },
  {
    "id": "caf2",
    "f": "CaF₂",
    "zh": "氟化鈣",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 3,
    "ions": [
      [
        "Ca",
        2
      ],
      [
        "F",
        -1
      ]
    ]
  },
  {
    "id": "cabr2",
    "f": "CaBr₂",
    "zh": "溴化鈣",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 3,
    "ions": [
      [
        "Ca",
        2
      ],
      [
        "Br",
        -1
      ]
    ]
  },
  {
    "id": "cai2",
    "f": "CaI₂",
    "zh": "碘化鈣",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 3,
    "ions": [
      [
        "Ca",
        2
      ],
      [
        "I",
        -1
      ]
    ]
  },
  {
    "id": "cas",
    "f": "CaS",
    "zh": "硫化鈣",
    "comp": 1,
    "ebeh": 1,
    "bond": 1,
    "tier": 3,
    "ions": [
      [
        "Ca",
        2
      ],
      [
        "S",
        -2
      ]
    ]
  },
  {
    "id": "br2",
    "f": "Br₂",
    "zh": "溴",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 2,
    "pairs": {
      "sym": "Br",
      "lone": 3,
      "bond": 1
    }
  },
  {
    "id": "i2",
    "f": "I₂",
    "zh": "碘",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 2,
    "pairs": {
      "sym": "I",
      "lone": 3,
      "bond": 1
    }
  },
  {
    "id": "n2",
    "f": "N₂",
    "zh": "氮氣",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "struct": "simplemol",
    "tier": 3,
    "pairs": {
      "sym": "N",
      "lone": 1,
      "bond": 3
    },
    "trap": {
      "step": 4,
      "lone": 0,
      "bond": 3,
      "name": {
        "en": "A full shell means no lone pairs",
        "zh": "填滿殼層就等於冇孤對"
      },
      "en": "N₂ has no lone pairs because every outer electron is spent in the bonds.",
      "zh": "共價鍵 — 冇孤對，因為所有最外層電子都共用咗。",
      "why": {
        "en": "Each N starts with 5 outer electrons. Sharing three pairs completes the octet, which still leaves 1 lone pair on each N — not zero.",
        "zh": "每個 N 本身有 5 粒最外層電子。共用 3 對之後達到八隅體，每個 N 仍然剩 1 對孤對，唔係零。"
      }
    },
    "note": {
      "en": "N≡N is one triple bond: three shared pairs in the same region. It is shorter and much stronger than a single bond.",
      "zh": "N≡N 係一條三鍵：同一區域內共用 3 對電子。它比單鍵更短、強得多。"
    }
  },
  {
    "id": "c2h6",
    "f": "C₂H₆",
    "zh": "乙烷",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 3,
    "pairs": {
      "sym": "C",
      "lone": 0,
      "bond": 4
    },
    "note": {
      "en": "Each C forms 4 bond pairs: one to the other C and three to H atoms. No lone pairs on carbon.",
      "zh": "每個 C 都形成 4 對鍵對：一對連另一個 C，三對連 H。碳上面冇孤對。"
    }
  },
  {
    "id": "c2h4",
    "f": "C₂H₄",
    "zh": "乙烯",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 3,
    "pairs": {
      "sym": "C",
      "lone": 0,
      "bond": 4
    },
    "note": {
      "en": "Ethene has a C=C double bond. Each C still ends with 4 bond pairs and no lone pair.",
      "zh": "乙烯有一條 C=C 雙鍵。每個 C 最後仍然有 4 對鍵對、冇孤對。"
    }
  },
  {
    "id": "hf",
    "f": "HF",
    "zh": "氟化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 2,
    "pairs": {
      "sym": "F",
      "lone": 3,
      "bond": 1
    }
  },
  {
    "id": "hbr",
    "f": "HBr",
    "zh": "溴化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 2,
    "pairs": {
      "sym": "Br",
      "lone": 3,
      "bond": 1
    }
  },
  {
    "id": "hi",
    "f": "HI",
    "zh": "碘化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 3,
    "pairs": {
      "sym": "I",
      "lone": 3,
      "bond": 1
    }
  },
  {
    "id": "h2s",
    "f": "H₂S",
    "zh": "硫化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 2,
    "pairs": {
      "sym": "S",
      "lone": 2,
      "bond": 2
    }
  },
  {
    "id": "h2o2",
    "f": "H₂O₂",
    "zh": "過氧化氫",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 3,
    "pairs": {
      "sym": "O",
      "lone": 2,
      "bond": 2
    },
    "note": {
      "en": "Each O has 2 bond pairs (one to H, one to the other O) and 2 lone pairs. The O–O single bond is what makes H₂O₂ different from water.",
      "zh": "每個 O 有 2 對鍵對（一對連 H、一對連另一個 O）同 2 對孤對。正是這條 O–O 單鍵令 H₂O₂ 不同於水。"
    }
  },
  {
    "id": "bh3",
    "f": "BH₃",
    "zh": "硼烷",
    "comp": 2,
    "ebeh": 2,
    "bond": 2,
    "tier": 3,
    "pairs": {
      "sym": "B",
      "lone": 0,
      "bond": 3
    },
    "note": {
      "en": "Boron has only 3 outer electrons, so BH₃ has 3 bond pairs and a vacant orbital — like BF₃ it breaks the octet rule. Note: BH₃ does not exist as a monomer at room temperature; it dimerises to B₂H₆, and the monomer is used here only to show an electron-deficient molecule.",
      "zh": "硼只有 3 粒最外層電子，所以 BH₃ 只有 3 對鍵對同一個空軌道 — 同 BF₃ 一樣不守八隅體規則。注意：BH₃ 常溫下只以二聚體 B₂H₆ 存在，這裡用單體示範缺電子分子。"
    }
  },
  {
    "id": "k",
    "f": "K",
    "zh": "鉀",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 1,
    "note": {
      "en": "Potassium loses its single outer electron, so the lattice is K⁺ ions in a sea of delocalised electrons. The attraction between the K⁺ ions and that sea is the metallic bond — there are no shared pairs anywhere in a metal.",
      "zh": "鉀失去它唯一一粒外層電子，所以晶格是 K⁺ 離子浸在離域電子海中。K⁺ 離子與這片電子海之間的吸引力就是金屬鍵 —— 金屬裏完全沒有共用電子對。"
    }
  },
  {
    "id": "ca",
    "f": "Ca",
    "zh": "鈣",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 1,
    "note": {
      "en": "Calcium loses both outer electrons, so the lattice is Ca²⁺ ions in a sea of delocalised electrons. More electrons released per atom means a stronger attraction, which is why calcium melts at a higher temperature than potassium.",
      "zh": "鈣失去兩粒外層電子，所以晶格是 Ca²⁺ 離子浸在離域電子海中。每粒原子放出更多電子代表吸引力更強，所以鈣的熔點比鉀高。"
    }
  },
  {
    "id": "li",
    "f": "Li",
    "zh": "鋰",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 1,
    "note": {
      "en": "Lithium loses its single outer electron, so the lattice is Li⁺ ions in a sea of delocalised electrons. Those delocalised electrons are free to move, which is why lithium conducts in the solid state.",
      "zh": "鋰失去它唯一一粒外層電子，所以晶格是 Li⁺ 離子浸在離域電子海中。這些離域電子可以自由移動，所以鋰在固態時已能導電。"
    }
  },
  {
    "id": "be",
    "f": "Be",
    "zh": "鈹",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 2,
    "note": {
      "en": "Beryllium loses both outer electrons, so the lattice is Be²⁺ ions held by attraction to the delocalised electrons around them.",
      "zh": "鈹失去兩粒外層電子，所以晶格是 Be²⁺ 離子，靠與周圍離域電子之間的吸引力結合。"
    }
  },
  {
    "id": "sn",
    "f": "Sn",
    "zh": "錫",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 2,
    "note": {
      "en": "Tin is a metal: a lattice of positive tin ions in a sea of delocalised electrons. The attraction between them is the metallic bond.",
      "zh": "錫是金屬：正錫離子晶格浸在離域電子海中。它們之間的吸引力就是金屬鍵。"
    }
  },
  {
    "id": "pb",
    "f": "Pb",
    "zh": "鉛",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 2,
    "note": {
      "en": "Lead is a lattice of positive lead ions in a sea of delocalised electrons. Lead is soft and easily bent because layers of ions can slide without the attraction breaking.",
      "zh": "鉛是正鉛離子晶格浸在離域電子海中。鉛軟而容易彎曲，因為離子層可以滑動而吸引力不會斷。"
    }
  },
  {
    "id": "ag",
    "f": "Ag",
    "zh": "銀",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 2,
    "note": {
      "en": "Silver is a lattice of positive silver ions in a sea of delocalised electrons. Silver conducts best of all metals because those delocalised electrons move very freely.",
      "zh": "銀是正銀離子晶格浸在離域電子海中。銀是所有金屬中導電最好的，因為那些離域電子移動得非常自由。"
    }
  },
  {
    "id": "hg",
    "f": "Hg",
    "zh": "汞",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 3,
    "note": {
      "en": "Mercury is a metal even though it is liquid at room temperature: its atoms still release delocalised electrons, and the attraction between its positive ions and that sea is a metallic bond. It is simply a weak one, so the melting point is below room temperature.",
      "zh": "汞雖然在常溫是液體，但仍然是金屬：它的原子一樣放出離域電子，正離子與這片電子海之間的吸引力就是金屬鍵。只是這股吸引力較弱，所以熔點低於室溫。"
    }
  },
  {
    "id": "pt",
    "f": "Pt",
    "zh": "鉑",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 3,
    "metalFig": {
      "label": "Pt²⁺/Pt⁴⁺",
      "charge": 2,
      "electrons": {
        "en": "Pt²⁺/Pt⁴⁺ — 2 or 4 delocalised electrons",
        "zh": "Pt²⁺/Pt⁴⁺ —— 2 或 4 粒離域電子"
      },
      "caption": {
        "en": "Positive metal ions sit in a sea of delocalised electrons. Platinum forms Pt²⁺ and Pt⁴⁺, so the lattice can hold either kind of positive platinum ion in that sea.",
        "zh": "正金屬離子浸喺離域電子海之中。鉑有 Pt²⁺ 同 Pt⁴⁺ 兩種離子，所以晶格入面兩種正鉑離子都有可能。"
      }
    },
    "note": {
      "en": "Platinum is a lattice of positive platinum ions in a sea of delocalised electrons, and the attraction between them is the metallic bond. Its very high melting point reflects how strong that attraction is.",
      "zh": "鉑是正鉑離子晶格浸在離域電子海中，它們之間的吸引力就是金屬鍵。它的熔點極高，反映這股吸引力很強。"
    }
  },
  {
    "id": "mn",
    "f": "Mn",
    "zh": "錳",
    "comp": 3,
    "ebeh": 3,
    "bond": 3,
    "tier": 3,
    "metalFig": {
      "label": "Mn²⁺/Mn³⁺/Mn⁴⁺",
      "charge": 2,
      "electrons": {
        "en": "Mn²⁺/Mn³⁺/Mn⁴⁺ — 2, 3 or 4 delocalised electrons",
        "zh": "Mn²⁺/Mn³⁺/Mn⁴⁺ —— 2、3 或 4 粒離域電子"
      },
      "caption": {
        "en": "Positive metal ions sit in a sea of delocalised electrons. Manganese forms Mn²⁺, Mn³⁺ and Mn⁴⁺, so the lattice can hold several kinds of positive manganese ion in that sea.",
        "zh": "正金屬離子浸喺離域電子海之中。錳有 Mn²⁺、Mn³⁺ 同 Mn⁴⁺，所以晶格入面可以有好幾種正錳離子。"
      }
    },
    "note": {
      "en": "Manganese is a metal: its atoms release outer electrons that become delocalised, leaving a lattice of positive ions held by electrostatic attraction to that sea of delocalised electrons.",
      "zh": "錳是金屬：它的原子放出外層電子成為離域電子，剩下正離子晶格，靠與這片離域電子海之間的靜電吸引力結合。"
    }
  }
];

export const ELECTRON_BEHAVIOUR_OPTIONS = [
  {
    "v": 1,
    "en": "Electron transfer",
    "zh": "電子轉移 (electron transfer)"
  },
  {
    "v": 2,
    "en": "Electron sharing",
    "zh": "共用電子 (electron sharing)"
  },
  {
    "v": 3,
    "en": "Electron delocalisation",
    "zh": "電子離域 (electron delocalisation)"
  }
];

export const NH4CL_ELECTRON_BEHAVIOUR_OPTIONS = [
  {
    "v": 1,
    "en": "Attraction between NH₄⁺ and Cl⁻ ions",
    "zh": "NH₄⁺ 與 Cl⁻ 離子之間的吸引力 (ionic attraction)"
  },
  {
    "v": 2,
    "en": "Electron sharing",
    "zh": "共用電子 (electron sharing)"
  },
  {
    "v": 3,
    "en": "Electron delocalisation",
    "zh": "電子離域 (electron delocalisation)"
  }
];

export const DOTCROSS = [
  {
    "id": "dc-nacl",
    "compound": "NaCl",
    "type": "ionic",
    "tier": 1,
    "atoms": [
      {
        "sym": "Na",
        "x": 250,
        "y": 250,
        "r": 78,
        "charge": 1,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "Cl",
        "x": 540,
        "y": 250,
        "r": 78,
        "charge": -1,
        "lonePairs": 4,
        "bondPairs": 0
      }
    ],
    "bonds": [],
    "hint": {
      "en": "Na loses its 1 outer electron → Na⁺ (third shell now empty, so 2,8). Cl gains 1 → Cl⁻ with 8 outer electrons (4 lone pairs).",
      "zh": "Na 失去 1 粒最外層電子 → Na⁺（第三層清空，電子排布 2,8）。Cl 得到 1 粒 → Cl⁻，有 8 粒最外層電子（4 對孤對）。"
    }
  },
  {
    "id": "dc-mgo",
    "compound": "MgO",
    "type": "ionic",
    "tier": 2,
    "atoms": [
      {
        "sym": "Mg",
        "x": 250,
        "y": 250,
        "r": 78,
        "charge": 2,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "O",
        "x": 540,
        "y": 250,
        "r": 78,
        "charge": -2,
        "lonePairs": 4,
        "bondPairs": 0
      }
    ],
    "bonds": [],
    "hint": {
      "en": "Mg loses 2 outer electrons → Mg²⁺. O gains 2 → O²⁻ with 8 outer electrons.",
      "zh": "Mg 失去 2 粒最外層電子 → Mg²⁺。O 得到 2 粒 → O²⁻，有 8 粒最外層電子。"
    }
  },
  {
    "id": "dc-h2",
    "compound": "H₂",
    "type": "covalent",
    "tier": 1,
    "atoms": [
      {
        "sym": "H",
        "x": 300,
        "y": 250,
        "r": 64,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 480,
        "y": 250,
        "r": 64,
        "lonePairs": 0,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "Each H has 1 electron. They share one pair (1 dot + 1 cross) so each H has a full outer shell of 2.",
      "zh": "每粒 H 有 1 粒電子。佢哋共用一對（1 點 + 1 叉），令每粒 H 都有 2 粒電子嘅完整最外層。"
    }
  },
  {
    "id": "dc-cl2",
    "compound": "Cl₂",
    "type": "covalent",
    "tier": 2,
    "atoms": [
      {
        "sym": "Cl",
        "x": 250,
        "y": 250,
        "r": 78,
        "lonePairs": 3,
        "bondPairs": 1
      },
      {
        "sym": "Cl",
        "x": 540,
        "y": 250,
        "r": 78,
        "lonePairs": 3,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "Each Cl has 7 outer electrons: 3 lone pairs plus 1 shared pair. Total 8 around each Cl.",
      "zh": "每粒 Cl 有 7 粒最外層電子：3 對孤對加 1 對共用。每粒 Cl 周圍共 8 粒。"
    }
  },
  {
    "id": "dc-hcl",
    "compound": "HCl",
    "type": "covalent",
    "tier": 2,
    "atoms": [
      {
        "sym": "H",
        "x": 300,
        "y": 250,
        "r": 64,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "Cl",
        "x": 510,
        "y": 250,
        "r": 78,
        "lonePairs": 3,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "H shares its 1 electron; Cl shares 1 of its 7. Cl keeps 3 lone pairs.",
      "zh": "H 共用佢 1 粒電子；Cl 共用 7 粒中嘅 1 粒。Cl 保留 3 對孤對。"
    }
  },
  {
    "id": "dc-h2o",
    "compound": "H₂O",
    "type": "covalent",
    "tier": 2,
    "atoms": [
      {
        "sym": "O",
        "x": 400,
        "y": 220,
        "r": 76,
        "lonePairs": 2,
        "bondPairs": 2
      },
      {
        "sym": "H",
        "x": 230,
        "y": 340,
        "r": 58,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 570,
        "y": 340,
        "r": 58,
        "lonePairs": 0,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 2,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "O has 6 outer electrons: 2 lone pairs + 2 bond pairs (one to each H). Each H shares 1 pair.",
      "zh": "O 有 6 粒最外層電子：2 對孤對 + 2 對鍵對（各連一粒 H）。每粒 H 共用 1 對。"
    }
  },
  {
    "id": "dc-nh3",
    "compound": "NH₃",
    "type": "covalent",
    "tier": 3,
    "atoms": [
      {
        "sym": "N",
        "x": 400,
        "y": 210,
        "r": 76,
        "lonePairs": 1,
        "bondPairs": 3
      },
      {
        "sym": "H",
        "x": 220,
        "y": 330,
        "r": 56,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 580,
        "y": 330,
        "r": 56,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 400,
        "y": 400,
        "r": 56,
        "lonePairs": 0,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 2,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 3,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "N has 5 outer electrons: 3 bond pairs + 1 lone pair. Only the bond pairs are shared.",
      "zh": "N 有 5 粒最外層電子：3 對鍵對 + 1 對孤對。只有鍵對係共用。"
    }
  },
  {
    "id": "dc-ch4",
    "compound": "CH₄",
    "type": "covalent",
    "tier": 3,
    "atoms": [
      {
        "sym": "C",
        "x": 400,
        "y": 220,
        "r": 74,
        "lonePairs": 0,
        "bondPairs": 4
      },
      {
        "sym": "H",
        "x": 240,
        "y": 200,
        "r": 54,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 560,
        "y": 200,
        "r": 54,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 250,
        "y": 370,
        "r": 54,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 550,
        "y": 370,
        "r": 54,
        "lonePairs": 0,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 2,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 3,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 4,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "C has 4 outer electrons and forms 4 bond pairs with 4 H atoms — no lone pairs on C.",
      "zh": "C 有 4 粒最外層電子，同 4 粒 H 形成 4 對鍵對 — C 上面冇孤對。"
    }
  },
  {
    "id": "dc-na2o",
    "compound": "Na₂O",
    "type": "ionic",
    "tier": 2,
    "atoms": [
      {
        "sym": "Na",
        "x": 170,
        "y": 250,
        "r": 72,
        "charge": 1,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "Na",
        "x": 340,
        "y": 250,
        "r": 72,
        "charge": 1,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "O",
        "x": 610,
        "y": 250,
        "r": 80,
        "charge": -2,
        "lonePairs": 4,
        "bondPairs": 0
      }
    ],
    "bonds": [],
    "hint": {
      "en": "Two Na atoms each lose 1 electron, giving 2 × Na⁺. O gains those 2 electrons to become O²⁻, which leaves 4 lone pairs. 2 × (+1) + (−2) = 0.",
      "zh": "兩粒 Na 各失 1 粒電子，得 2 × Na⁺。O 得到這 2 粒電子變成 O²⁻，就剩下 4 對孤對。2 × (+1) + (−2) = 0。"
    }
  },
  {
    "id": "dc-cacl2",
    "compound": "CaCl₂",
    "type": "ionic",
    "tier": 2,
    "atoms": [
      {
        "sym": "Ca",
        "x": 400,
        "y": 250,
        "r": 82,
        "charge": 2,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "Cl",
        "x": 190,
        "y": 250,
        "r": 74,
        "charge": -1,
        "lonePairs": 4,
        "bondPairs": 0
      },
      {
        "sym": "Cl",
        "x": 620,
        "y": 250,
        "r": 74,
        "charge": -1,
        "lonePairs": 4,
        "bondPairs": 0
      }
    ],
    "bonds": [],
    "hint": {
      "en": "Ca loses 2 electrons and each Cl gains exactly 1, so you need 2 × Cl⁻ for one Ca²⁺. Every Cl⁻ still has 4 lone pairs.",
      "zh": "Ca 失 2 粒電子，每粒 Cl 只得 1 粒，所以一粒 Ca²⁺ 要配 2 × Cl⁻。每粒 Cl⁻ 仍然有 4 對孤對。"
    }
  },
  {
    "id": "dc-mg3n2",
    "compound": "Mg₃N₂",
    "type": "ionic",
    "tier": 3,
    "atoms": [
      {
        "sym": "Mg",
        "x": 100,
        "y": 250,
        "r": 66,
        "charge": 2,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "Mg",
        "x": 250,
        "y": 250,
        "r": 66,
        "charge": 2,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "Mg",
        "x": 400,
        "y": 250,
        "r": 66,
        "charge": 2,
        "lonePairs": 0,
        "bondPairs": 0
      },
      {
        "sym": "N",
        "x": 530,
        "y": 250,
        "r": 60,
        "charge": -3,
        "lonePairs": 4,
        "bondPairs": 0
      },
      {
        "sym": "N",
        "x": 790,
        "y": 250,
        "r": 60,
        "charge": -3,
        "lonePairs": 4,
        "bondPairs": 0
      }
    ],
    "bonds": [],
    "hint": {
      "en": "This is the hardest charge balance in the course: 3 × Mg²⁺ gives +6, so each N must be N³⁻ to reach −6. Nitrogen gains 3 electrons, so it keeps 4 lone pairs.",
      "zh": "這是課程裡最難的電荷平衡：3 × Mg²⁺ 共 +6，所以每粒 N 必須是 N³⁻ 才能達 −6。N 得 3 粒電子，保留 4 對孤對。"
    }
  },
  {
    "id": "dc-n2",
    "compound": "N₂",
    "type": "covalent",
    "tier": 3,
    "atoms": [
      {
        "sym": "N",
        "x": 300,
        "y": 250,
        "r": 78,
        "lonePairs": 1,
        "bondPairs": 3
      },
      {
        "sym": "N",
        "x": 520,
        "y": 250,
        "r": 78,
        "lonePairs": 1,
        "bondPairs": 3
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 3
      }
    ],
    "hint": {
      "en": "Each N has 5 outer electrons: 3 are shared to make a triple bond, the other 2 stay as one lone pair. Never forget the lone pair — N₂ has one on each atom.",
      "zh": "每粒 N 有 5 粒最外層電子：3 粒共用形成三鍵，剩下 2 粒成一對孤對。千萬別忘記孤對 — N₂ 兩粒 N 各有一對。"
    }
  },
  {
    "id": "dc-co2",
    "compound": "CO₂",
    "type": "covalent",
    "tier": 3,
    "atoms": [
      {
        "sym": "C",
        "x": 400,
        "y": 250,
        "r": 74,
        "lonePairs": 0,
        "bondPairs": 4
      },
      {
        "sym": "O",
        "x": 180,
        "y": 250,
        "r": 78,
        "lonePairs": 2,
        "bondPairs": 2
      },
      {
        "sym": "O",
        "x": 620,
        "y": 250,
        "r": 78,
        "lonePairs": 2,
        "bondPairs": 2
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 2
      },
      {
        "a": 0,
        "b": 2,
        "pairs": 2
      }
    ],
    "hint": {
      "en": "CO₂ is not two single bonds: each C=O is a double bond, so C shares 4 pairs in total. Each O also keeps 2 lone pairs.",
      "zh": "CO₂ 不是兩條單鍵：每個 C=O 都是雙鍵，所以 C 共共用 4 對。每粒 O 另外保留 2 對孤對。"
    }
  },
  {
    "id": "dc-c2h4",
    "compound": "C₂H₄",
    "type": "covalent",
    "tier": 3,
    "atoms": [
      {
        "sym": "C",
        "x": 330,
        "y": 250,
        "r": 72,
        "lonePairs": 0,
        "bondPairs": 4
      },
      {
        "sym": "C",
        "x": 490,
        "y": 250,
        "r": 72,
        "lonePairs": 0,
        "bondPairs": 4
      },
      {
        "sym": "H",
        "x": 200,
        "y": 150,
        "r": 50,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 200,
        "y": 350,
        "r": 50,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 620,
        "y": 150,
        "r": 50,
        "lonePairs": 0,
        "bondPairs": 1
      },
      {
        "sym": "H",
        "x": 620,
        "y": 350,
        "r": 50,
        "lonePairs": 0,
        "bondPairs": 1
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 2
      },
      {
        "a": 0,
        "b": 2,
        "pairs": 1
      },
      {
        "a": 0,
        "b": 3,
        "pairs": 1
      },
      {
        "a": 1,
        "b": 4,
        "pairs": 1
      },
      {
        "a": 1,
        "b": 5,
        "pairs": 1
      }
    ],
    "hint": {
      "en": "Ethene has a C=C double bond: 2 shared pairs between the two carbons. Each carbon also shares 1 pair with each of its 2 H atoms, so each C has 4 bond pairs and no lone pair.",
      "zh": "乙烯有 C=C 雙鍵：兩粒 C 之間共用 2 對。每粒 C 另外同它的 2 粒 H 各共用 1 對，所以每粒 C 都有 4 對鍵對、冇孤對。"
    }
  },
  {
    "id": "dc-so2",
    "compound": "SO₂",
    "type": "covalent",
    "tier": 3,
    "atoms": [
      {
        "sym": "S",
        "x": 400,
        "y": 230,
        "r": 80,
        "lonePairs": 1,
        "bondPairs": 4
      },
      {
        "sym": "O",
        "x": 200,
        "y": 330,
        "r": 78,
        "lonePairs": 2,
        "bondPairs": 2
      },
      {
        "sym": "O",
        "x": 600,
        "y": 330,
        "r": 78,
        "lonePairs": 2,
        "bondPairs": 2
      }
    ],
    "bonds": [
      {
        "a": 0,
        "b": 1,
        "pairs": 2
      },
      {
        "a": 0,
        "b": 2,
        "pairs": 2
      }
    ],
    "hint": {
      "en": "S has 6 outer electrons: 4 are shared in two S=O double bonds, leaving 1 lone pair on S. Each O keeps 2 lone pairs. This is the expanded-octet (10-electron) Lewis model - sulfur is a period-3 sulfur atom, so it can spread its outer electrons over more than eight - and it is the representation this game uses for SO₂; some courses draw the octet-respecting resonance representation instead — one S=O double bond and one S–O single bond with the charges shown — but both describe the same molecule.",
      "zh": "S 有 6 粒最外層電子：4 粒在兩條 S=O 雙鍵裡共用，S 上剩 1 對孤對。每粒 O 保留 2 對孤對。呢個係擴大八隅體（10 粒電子）嘅 Lewis 模型，亦係本遊戲畫 SO₂ 採用嘅表示法；有啲課程會改用符合八隅體嘅共振表示法 —— 一條 S=O 雙鍵加一條 S–O 單鍵並標明電荷 —— 但兩者講緊同一個分子。"
    }
  }
];

export const GLOSSARY = [
  {
    "id": "ionic",
    "en": "Ionic bond",
    "zh": "離子鍵",
    "def": {
      "en": "The electrostatic attraction between oppositely charged ions. It is usually formed by transfer of electrons from a metal to a non-metal, but not always: in NH₄Cl the bonds inside NH₄⁺ are covalent, and it is the attraction between NH₄⁺ and Cl⁻ ions that holds the lattice together.",
      "zh": "帶相反電荷離子之間的靜電吸引力。通常由金屬把電子轉移給非金屬而形成，但不一定：NH₄Cl 中 NH₄⁺ 內部是共價鍵，整個晶格靠 NH₄⁺ 與 Cl⁻ 離子之間的靜電吸引力綁住。"
    }
  },
  {
    "id": "covalent",
    "en": "Covalent bond",
    "zh": "共價鍵",
    "def": {
      "en": "A bond formed when two atoms share one or more pairs of electrons.",
      "zh": "兩粒原子共用一對或多對電子而形成的鍵。"
    }
  },
  {
    "id": "metallic",
    "en": "Metallic bond",
    "zh": "金屬鍵",
    "def": {
      "en": "The attraction between a lattice of positive metal ions and a sea of delocalised electrons.",
      "zh": "正金屬離子晶格與離域電子海之間的吸引力。"
    }
  },
  {
    "id": "delocalised",
    "en": "Delocalised electron",
    "zh": "離域電子",
    "def": {
      "en": "An electron that is not tied to one atom but can move through a structure — this is why metals conduct.",
      "zh": "不受單一原子束縛、可在結構中移動的電子 — 金屬之所以導電的原因。"
    }
  },
  {
    "id": "cation",
    "en": "Cation",
    "zh": "陽離子",
    "def": {
      "en": "A positively charged ion formed when an atom LOSES electrons, e.g. Na → Na⁺ + e⁻",
      "zh": "原子失去電子後形成的帶正電離子。例：Na → Na⁺ + e⁻"
    }
  },
  {
    "id": "anion",
    "en": "Anion",
    "zh": "陰離子",
    "def": {
      "en": "A negatively charged ion formed when an atom GAINS electrons, e.g. Cl + e⁻ → Cl⁻",
      "zh": "原子得到電子後形成的帶負電離子。例：Cl + e⁻ → Cl⁻"
    }
  },
  {
    "id": "lone",
    "en": "Lone pair",
    "zh": "孤對電子",
    "def": {
      "en": "A pair of outer-shell electrons that belongs to one atom only and is NOT shared in a bond.",
      "zh": "只屬於一粒原子、並無參與成鍵共用的最外層電子對。"
    }
  },
  {
    "id": "bondpair",
    "en": "Bond pair",
    "zh": "鍵對",
    "def": {
      "en": "A pair of electrons shared between two atoms, forming a covalent bond.",
      "zh": "兩粒原子之間共用、形成共價鍵的一對電子。"
    }
  },
  {
    "id": "octet",
    "en": "Octet rule",
    "zh": "八隅體規則",
    "def": {
      "en": "Atoms tend to gain, lose or share electrons to have 8 electrons in their outer shell (2 for hydrogen).",
      "zh": "原子傾向透過得失或共用電子，使最外層有 8 粒電子（氫為 2 粒）。"
    }
  },
  {
    "id": "electrostatic",
    "en": "Electrostatic attraction",
    "zh": "靜電吸引",
    "def": {
      "en": "The force of attraction between particles with opposite electrical charges.",
      "zh": "帶相反電荷粒子之間的吸引力。"
    }
  },
  {
    "id": "lattice",
    "en": "Giant ionic lattice",
    "zh": "巨型離子晶格",
    "def": {
      "en": "A huge 3-D arrangement of alternating positive and negative ions, e.g. in solid NaCl.",
      "zh": "正負離子交替排列而成的巨大三維結構，例如固態 NaCl。"
    }
  },
  {
    "id": "simplemol",
    "en": "Simple molecular",
    "zh": "簡單分子",
    "def": {
      "en": "A substance made of small, separate molecules. The weak forces holding it together act between the molecules, not inside them, so it has a low melting point.",
      "zh": "由小分子組成、分子間只有微弱作用力的物質 — 熔點低。"
    }
  },
  {
    "id": "giantcov",
    "en": "Giant covalent structure",
    "zh": "巨型共價結構",
    "def": {
      "en": "A huge 3-D network of atoms joined by covalent bonds, e.g. diamond — very high melting point.",
      "zh": "原子以共價鍵連成巨大三維網絡，例如鑽石 — 熔點極高。"
    }
  },
  {
    "id": "dotcross",
    "en": "Dot-and-cross diagram",
    "zh": "點叉圖",
    "def": {
      "en": "A diagram showing ONLY the outer-shell electrons of each atom, using dots for one atom and crosses for the other atom.",
      "zh": "只顯示每粒原子最外層電子的圖，用點代表一方原子、叉代表另一方。"
    }
  }
];
