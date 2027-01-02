'use strict';
/**
 * Catálogo del Panteón según OdyleLab (https://odylelab.com/guides/es/pantheon/), extraído el 2026-01-02.
 *
 * - Pesos de CP por punto de stat divino y factor de escala por CP del personaje: modelo de OdyleLab.
 * - 111 decoraciones (4 colosos, 22 estatuas, 85 cuadros) con sus stats, fuente/tienda y precios de mercado
 *   (Aion2 Exchange vía OdyleLab: /api/market?sid=<servidor>&pantheon=1).
 * - decos: IDs de decoración del juego (Questlog / tablas del juego) para reconocer lo colocado en el Panteón.
 * - a73 (Wind Breeze Merchants): stats corregidos a Ilusión+Vida según las tablas del juego y el catálogo de la app.
 */
const DATA = {
  "source": "OdyleLab",
  "sourceUrl": "https://odylelab.com/",
  "guideUrl": "https://odylelab.com/guides/es/pantheon/",
  "marketUrl": "https://odylelab.com/api/market",
  "extractedAt": "2026-01-02",
  "capacity": {
    "colossus": 1,
    "statue": 4,
    "artwork": 12
  },
  "cpDivisor": 248663,
  "statMeta": [
    {
      "key": "destruction",
      "letter": "Z",
      "label": "Destrucción",
      "god": "Zikel",
      "weight": 70.1
    },
    {
      "key": "time",
      "letter": "T",
      "label": "Tiempo",
      "god": "Siel",
      "weight": 52
    },
    {
      "key": "wisdom",
      "letter": "W",
      "label": "Sabiduría",
      "god": "Lumiel",
      "weight": 52.5
    },
    {
      "key": "justice",
      "letter": "J",
      "label": "Justicia",
      "god": "Nezekan",
      "weight": 11
    },
    {
      "key": "freedom",
      "letter": "F",
      "label": "Libertad",
      "god": "Vaizel",
      "weight": 3.5
    },
    {
      "key": "death",
      "letter": "D",
      "label": "Muerte",
      "god": "Triniel",
      "weight": 8.5
    },
    {
      "key": "space",
      "letter": "S",
      "label": "Espacio",
      "god": "Israphel",
      "weight": 31
    },
    {
      "key": "illusion",
      "letter": "I",
      "label": "Ilusión",
      "god": "Kaisinel",
      "weight": 31.5
    },
    {
      "key": "life",
      "letter": "L",
      "label": "Vida",
      "god": "Yustiel",
      "weight": 5.25
    },
    {
      "key": "destiny",
      "letter": "M",
      "label": "Destino",
      "god": "Marchutan",
      "weight": 5.25
    }
  ],
  "items": [
    {
      "id": "c1",
      "name": "Zikel’s Apparition",
      "nameEs": "Coloso: Aparición de Zikel",
      "shortName": "Aparición de Zikel",
      "type": "colossus",
      "typeLabel": "Coloso",
      "points": 45,
      "stats": [
        [
          "justice",
          45
        ],
        [
          "time",
          45
        ],
        [
          "destruction",
          45
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 14000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        5010
      ]
    },
    {
      "id": "c2",
      "name": "Kaisinel’s Illusion",
      "nameEs": "Coloso: Ilusión de Kaisinel",
      "shortName": "Ilusión de Kaisinel",
      "type": "colossus",
      "typeLabel": "Coloso",
      "points": 45,
      "stats": [
        [
          "time",
          45
        ],
        [
          "destruction",
          45
        ],
        [
          "wisdom",
          45
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 19000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        5001
      ]
    },
    {
      "id": "s1",
      "name": "Transcendent Bakarma",
      "nameEs": "Escultura: Bakarma trascendido",
      "shortName": "Bakarma trascendido",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 12,
      "stats": [
        [
          "freedom",
          12
        ],
        [
          "death",
          12
        ],
        [
          "space",
          12
        ]
      ],
      "source": "Draupnir Conquest Clear IV",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1000
      ]
    },
    {
      "id": "s2",
      "name": "Kibelisk",
      "nameEs": "Kibelisk",
      "shortName": "Kibelisk",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "freedom",
          10
        ],
        [
          "space",
          10
        ]
      ],
      "source": "Verteron Binding Master",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1001,
        1020
      ]
    },
    {
      "id": "s3",
      "name": "Asahr’s Mirror",
      "nameEs": "Escultura: Espejo de Asahr",
      "shortName": "Espejo de Asahr",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "death",
          10
        ],
        [
          "space",
          10
        ]
      ],
      "source": "Ascension",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1023
      ]
    },
    {
      "id": "s4",
      "name": "Fortress Guardian Notun",
      "nameEs": "Escultura: Protector de la fortaleza Notun",
      "shortName": "Protector de la fortaleza Notun",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "death",
          10
        ],
        [
          "space",
          10
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 8000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1054
      ]
    },
    {
      "id": "s5",
      "name": "Gerod",
      "nameEs": "Escultura: Gerod",
      "shortName": "Gerod",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "freedom",
          10
        ],
        [
          "space",
          10
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 8000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1055
      ]
    },
    {
      "id": "s6",
      "name": "Gatekeeper Pinopi",
      "nameEs": "Escultura: Portero Pinopi",
      "shortName": "Portero Pinopi",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "death",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 5000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1031
      ]
    },
    {
      "id": "s7",
      "name": "Furious Feruk",
      "nameEs": "Escultura: Feruk frenético",
      "shortName": "Feruk frenético",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "death",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 5000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1034
      ]
    },
    {
      "id": "s8",
      "name": "Fafnir’s Poison Blood",
      "nameEs": "Escultura: Sangre venenosa de Fafnir",
      "shortName": "Sangre venenosa de Fafnir",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "death",
          8
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 5000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1028
      ]
    },
    {
      "id": "s9",
      "name": "Wraith Giselle",
      "nameEs": "Escultura: Espectro Giselle",
      "shortName": "Espectro Giselle",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Nightmare · S1",
      "shopPrice": 5000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1046
      ]
    },
    {
      "id": "s10",
      "name": "Enraged Reda",
      "nameEs": "Escultura: Reda iracunda",
      "shortName": "Reda iracunda",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "freedom",
          10
        ],
        [
          "space",
          10
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 13000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1056
      ]
    },
    {
      "id": "s11",
      "name": "Warden Santras",
      "nameEs": "Escultura: Alcaide Santras",
      "shortName": "Alcaide Santras",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "death",
          10
        ],
        [
          "space",
          10
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 13000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1057
      ]
    },
    {
      "id": "s12",
      "name": "Sharp Aulak",
      "nameEs": "Escultura: Aulak afilado",
      "shortName": "Aulak afilado",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 10000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1033
      ]
    },
    {
      "id": "s13",
      "name": "Soulreaper Rathman",
      "nameEs": "Escultura: Segador de almas Rathman",
      "shortName": "Segador de almas Rathman",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "death",
          8
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 10000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1025
      ]
    },
    {
      "id": "s14",
      "name": "Sealed Sura",
      "nameEs": "Escultura: Sura sellado",
      "shortName": "Sura sellado",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "death",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 10000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1027
      ]
    },
    {
      "id": "s15",
      "name": "Mutated Ulgorn",
      "nameEs": "Escultura: Ulgorn mutado",
      "shortName": "Ulgorn mutado",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "death",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Nightmare · S2",
      "shopPrice": 10000,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1035
      ]
    },
    {
      "id": "s16",
      "name": "Artifact of Eternity",
      "nameEs": "Escultura: Artefacto de eternidad",
      "shortName": "Artefacto de eternidad",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 10,
      "stats": [
        [
          "death",
          10
        ],
        [
          "freedom",
          10
        ]
      ],
      "source": "Statue · Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1021
      ]
    },
    {
      "id": "a1",
      "name": "Chaser Taulo",
      "nameEs": "Perseguidor Taulo",
      "shortName": "Perseguidor Taulo",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Forest of Exiles · Heroic",
      "shopPrice": null,
      "marketId": 514310103,
      "catalogId": 514310103,
      "decos": [
        103
      ]
    },
    {
      "id": "a2",
      "name": "Harvest Manager Moshav",
      "nameEs": "Administrador de cosecha Moshav",
      "shortName": "Administrador de cosecha Moshav",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Drana Processing Area · Heroic",
      "shopPrice": null,
      "marketId": 514310078,
      "catalogId": 514310078,
      "decos": [
        78
      ]
    },
    {
      "id": "a3",
      "name": "Scholar Aulla",
      "nameEs": "Erudito Aulla",
      "shortName": "Erudito Aulla",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Aullaeu Village · Heroic",
      "shopPrice": null,
      "marketId": 514310101,
      "catalogId": 514310101,
      "decos": [
        101
      ]
    },
    {
      "id": "a4",
      "name": "Fire Temple",
      "nameEs": "Templo de Fuego",
      "shortName": "Templo de Fuego",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Conquest · Normal / Hard",
      "shopPrice": null,
      "marketId": 514310035,
      "catalogId": 514310035,
      "decos": [
        35
      ]
    },
    {
      "id": "a5",
      "name": "Ferocious Horn Den",
      "nameEs": "Caverna del Cuerno Feroz",
      "shortName": "Caverna del Cuerno Feroz",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Conquest · Normal / Hard",
      "shopPrice": null,
      "marketId": 514310119,
      "catalogId": 514310119,
      "decos": [
        119
      ]
    },
    {
      "id": "a6",
      "name": "Urugugu",
      "nameEs": "Urugugu",
      "shortName": "Urugugu",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Conquest · Normal / Hard",
      "shopPrice": null,
      "marketId": 514310052,
      "catalogId": 514310052,
      "decos": [
        52
      ]
    },
    {
      "id": "a7",
      "name": "Ardus Shrine",
      "nameEs": "Obra maestra: Templo Divino de Ardus",
      "shortName": "Templo Divino de Ardus",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Shugo Festival",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 514310044,
      "decos": [
        44,
        187
      ]
    },
    {
      "id": "a8",
      "name": "Vakron Sky Island",
      "nameEs": "Isla Aérea de Vakron",
      "shortName": "Isla Aérea de Vakron",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Conquest · Normal / Hard",
      "shopPrice": null,
      "marketId": 514310118,
      "catalogId": 514310118,
      "decos": [
        118
      ]
    },
    {
      "id": "a9",
      "name": "Krao",
      "nameEs": "Krao",
      "shortName": "Krao",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Conquest · Normal / Hard",
      "shopPrice": null,
      "marketId": 514310120,
      "catalogId": 514310120,
      "decos": [
        120
      ]
    },
    {
      "id": "a10",
      "name": "Cantas Valley",
      "nameEs": "Obra maestra: Valle de Kantas",
      "shortName": "Valle de Kantas",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Shugo Festival",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 514310048,
      "decos": [
        48,
        177
      ]
    },
    {
      "id": "a11",
      "name": "Ellun River Midstream",
      "nameEs": "Obra maestra: Tramo Medio del Río Ellun",
      "shortName": "Tramo Medio del Río Ellun",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Shugo Festival",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 514310045,
      "decos": [
        45,
        181
      ]
    },
    {
      "id": "a12",
      "name": "Draupnir",
      "nameEs": "Draupnir",
      "shortName": "Draupnir",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Conquest · Normal / Hard",
      "shopPrice": null,
      "marketId": 514310054,
      "catalogId": 514310054,
      "decos": [
        54
      ]
    },
    {
      "id": "a13",
      "name": "Specter Archon Axios",
      "nameEs": "Akan de ánimas perdidas Axios",
      "shortName": "Akan de ánimas perdidas Axios",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310064,
      "catalogId": 514310064,
      "decos": [
        64
      ]
    },
    {
      "id": "a14",
      "name": "Addicted Hardirun",
      "nameEs": "Hardirun envenenado",
      "shortName": "Hardirun envenenado",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310065,
      "catalogId": 514310065,
      "decos": [
        65
      ]
    },
    {
      "id": "a15",
      "name": "Executioner Barthien",
      "nameEs": "Barthien verdugo",
      "shortName": "Barthien verdugo",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310066,
      "catalogId": 514310066,
      "decos": [
        66
      ]
    },
    {
      "id": "a16",
      "name": "Drakan Battalion Weapon Guruta",
      "nameEs": "Drakan artillería de destacamento Guruta",
      "shortName": "Drakan artillería de destacamento Guruta",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310067,
      "catalogId": 514310067,
      "decos": [
        67
      ]
    },
    {
      "id": "a17",
      "name": "Sentinel K'nash",
      "nameEs": "Celador K'nash",
      "shortName": "Celador K'nash",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310068,
      "catalogId": 514310068,
      "decos": [
        68
      ]
    },
    {
      "id": "a18",
      "name": "Veteran Shujakan",
      "nameEs": "Veterano Shujakan",
      "shortName": "Veterano Shujakan",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310069,
      "catalogId": 514310069,
      "decos": [
        69
      ]
    },
    {
      "id": "a19",
      "name": "Visionary Karuka",
      "nameEs": "Karuka visionario",
      "shortName": "Karuka visionario",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310070,
      "catalogId": 514310070,
      "decos": [
        70
      ]
    },
    {
      "id": "a20",
      "name": "Dark Shadow Vishwada",
      "nameEs": "Vishwada de oscuridad",
      "shortName": "Vishwada de oscuridad",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310071,
      "catalogId": 514310071,
      "decos": [
        71
      ]
    },
    {
      "id": "a21",
      "name": "Researcher Setram",
      "nameEs": "Investigador Setram",
      "shortName": "Investigador Setram",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310072,
      "catalogId": 514310072,
      "decos": [
        72
      ]
    },
    {
      "id": "a22",
      "name": "Sharp Shylak",
      "nameEs": "Shylak agudo",
      "shortName": "Shylak agudo",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310073,
      "catalogId": 514310073,
      "decos": [
        73
      ]
    },
    {
      "id": "a23",
      "name": "Black Tentacle Lawa",
      "nameEs": "Lawa del tentáculo negro",
      "shortName": "Lawa del tentáculo negro",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310074,
      "catalogId": 514310074,
      "decos": [
        74
      ]
    },
    {
      "id": "a24",
      "name": "Heretic Layla",
      "nameEs": "Apóstata Layla",
      "shortName": "Apóstata Layla",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310075,
      "catalogId": 514310075,
      "decos": [
        75
      ]
    },
    {
      "id": "a25",
      "name": "Divine Ansas",
      "nameEs": "Ansas divina",
      "shortName": "Ansas divina",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310077,
      "catalogId": 514310077,
      "decos": [
        77
      ]
    },
    {
      "id": "a26",
      "name": "Advisor Resana",
      "nameEs": "Consejero Resana",
      "shortName": "Consejero Resana",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310079,
      "catalogId": 514310079,
      "decos": [
        79
      ]
    },
    {
      "id": "a27",
      "name": "Phantasm Kasia",
      "nameEs": "Kasia de ensoñación",
      "shortName": "Kasia de ensoñación",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310080,
      "catalogId": 514310080,
      "decos": [
        80
      ]
    },
    {
      "id": "a28",
      "name": "Melted Danar",
      "nameEs": "Danar fundido",
      "shortName": "Danar fundido",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "destiny",
          2
        ],
        [
          "life",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310081,
      "catalogId": 514310081,
      "decos": [
        81
      ]
    },
    {
      "id": "a29",
      "name": "Black Warrior Aed",
      "nameEs": "Guerrero negro Aed",
      "shortName": "Guerrero negro Aed",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "wisdom",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310082,
      "catalogId": 514310082,
      "decos": [
        82
      ]
    },
    {
      "id": "a30",
      "name": "Faithful Rajit",
      "nameEs": "Rajit leal",
      "shortName": "Rajit leal",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "destiny",
          2
        ],
        [
          "life",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310083,
      "catalogId": 514310083,
      "decos": [
        83
      ]
    },
    {
      "id": "a31",
      "name": "Berserker Vargor",
      "nameEs": "Berserker Vargor",
      "shortName": "Berserker Vargor",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "wisdom",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310084,
      "catalogId": 514310084,
      "decos": [
        84
      ]
    },
    {
      "id": "a32",
      "name": "Predator Garsan",
      "nameEs": "Garsan depredador",
      "shortName": "Garsan depredador",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310085,
      "catalogId": 514310085,
      "decos": [
        85
      ]
    },
    {
      "id": "a33",
      "name": "Blood Warrior Lannar",
      "nameEs": "Guerrero sangriento Lannar",
      "shortName": "Guerrero sangriento Lannar",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "life",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310086,
      "catalogId": 514310086,
      "decos": [
        86
      ]
    },
    {
      "id": "a34",
      "name": "Deceiver Trid",
      "nameEs": "Impostora Trid",
      "shortName": "Impostora Trid",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310087,
      "catalogId": 514310087,
      "decos": [
        87
      ]
    },
    {
      "id": "a35",
      "name": "Blue Wave Kelpina",
      "nameEs": "Kelpina de onda azul",
      "shortName": "Kelpina de onda azul",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310088,
      "catalogId": 514310088,
      "decos": [
        88
      ]
    },
    {
      "id": "a36",
      "name": "High Overseer Nutah",
      "nameEs": "Nutah supervisor jefe",
      "shortName": "Nutah supervisor jefe",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "life",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310089,
      "catalogId": 514310089,
      "decos": [
        89
      ]
    },
    {
      "id": "a37",
      "name": "Special Operations Leader Linx",
      "nameEs": "Líder de operaciones especiales Linx",
      "shortName": "Líder de operaciones especiales Linx",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "life",
          3
        ],
        [
          "wisdom",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310090,
      "catalogId": 514310090,
      "decos": [
        90
      ]
    },
    {
      "id": "a38",
      "name": "Desecrator Newbold",
      "nameEs": "Profanador Newbold",
      "shortName": "Profanador Newbold",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310091,
      "catalogId": 514310091,
      "decos": [
        91
      ]
    },
    {
      "id": "a39",
      "name": "Kernon of the West",
      "nameEs": "Kernon del oeste",
      "shortName": "Kernon del oeste",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "destiny",
          2
        ],
        [
          "wisdom",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310092,
      "catalogId": 514310092,
      "decos": [
        92
      ]
    },
    {
      "id": "a40",
      "name": "Neikel of the East",
      "nameEs": "Neikel del este",
      "shortName": "Neikel del este",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "destiny",
          2
        ],
        [
          "illusion",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310093,
      "catalogId": 514310093,
      "decos": [
        93
      ]
    },
    {
      "id": "a41",
      "name": "Rotten Kutar",
      "nameEs": "Kutar podrido",
      "shortName": "Kutar podrido",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "destiny",
          2
        ],
        [
          "illusion",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310094,
      "catalogId": 514310094,
      "decos": [
        94
      ]
    },
    {
      "id": "a42",
      "name": "Blooming Korin",
      "nameEs": "Korin en flor",
      "shortName": "Korin en flor",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "life",
          2
        ],
        [
          "wisdom",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310095,
      "catalogId": 514310095,
      "decos": [
        95
      ]
    },
    {
      "id": "a43",
      "name": "Bodyguard Teegant",
      "nameEs": "Guardia Teegant",
      "shortName": "Guardia Teegant",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "life",
          2
        ],
        [
          "wisdom",
          2
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310096,
      "catalogId": 514310096,
      "decos": [
        96
      ]
    },
    {
      "id": "a44",
      "name": "Kusan the Mad Gladiator",
      "nameEs": "Gladiador frenético Kusan",
      "shortName": "Gladiador frenético Kusan",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "illusion",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310097,
      "catalogId": 514310097,
      "decos": [
        97
      ]
    },
    {
      "id": "a45",
      "name": "Ritualist Garshim",
      "nameEs": "Ritualista Garshim",
      "shortName": "Ritualista Garshim",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "illusion",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310098,
      "catalogId": 514310098,
      "decos": [
        98
      ]
    },
    {
      "id": "a46",
      "name": "Bloodfang Pnyn",
      "nameEs": "Pnyn de colmillo sangriento",
      "shortName": "Pnyn de colmillo sangriento",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310099,
      "catalogId": 514310099,
      "decos": [
        99
      ]
    },
    {
      "id": "a47",
      "name": "Furious Saursus",
      "nameEs": "Saursus iracunda",
      "shortName": "Saursus iracunda",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "destiny",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310100,
      "catalogId": 514310100,
      "decos": [
        100
      ]
    },
    {
      "id": "a48",
      "name": "Forest Warrior Aullamu",
      "nameEs": "Guerrero del bosque Aullamu",
      "shortName": "Guerrero del bosque Aullamu",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310102,
      "catalogId": 514310102,
      "decos": [
        102
      ]
    },
    {
      "id": "a49",
      "name": "Abyssal Ludra",
      "nameEs": "Ludra abismal",
      "shortName": "Ludra abismal",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "illusion",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310109,
      "catalogId": 514310109,
      "decos": [
        109
      ]
    },
    {
      "id": "a50",
      "name": "Immortal Gartua",
      "nameEs": "Gartua inmortal",
      "shortName": "Gartua inmortal",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "illusion",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ],
        [
          "destiny",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310110,
      "catalogId": 514310110,
      "decos": [
        110
      ]
    },
    {
      "id": "a51",
      "name": "Eternal Gartua",
      "nameEs": "Gartua de eternidad",
      "shortName": "Gartua de eternidad",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ],
        [
          "illusion",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310111,
      "catalogId": 514310111,
      "decos": [
        111
      ]
    },
    {
      "id": "a52",
      "name": "Argo, the Spirit King",
      "nameEs": "Rey Espíritu Agro",
      "shortName": "Rey Espíritu Agro",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310112,
      "catalogId": 514310112,
      "decos": [
        112
      ]
    },
    {
      "id": "a53",
      "name": "Soul Ruler Kashapa",
      "nameEs": "Gobernante de almas Kashapa",
      "shortName": "Gobernante de almas Kashapa",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310113,
      "catalogId": 514310113,
      "decos": [
        113
      ]
    },
    {
      "id": "a54",
      "name": "High Commander Lagta",
      "nameEs": "Comandante de Lagta",
      "shortName": "Comandante de Lagta",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310114,
      "catalogId": 514310114,
      "decos": [
        114
      ]
    },
    {
      "id": "a55",
      "name": "Guardian Lord Nahma",
      "nameEs": "Gran Vigía Nahma",
      "shortName": "Gran Vigía Nahma",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "illusion",
          5
        ],
        [
          "life",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310115,
      "catalogId": 514310115,
      "decos": [
        115
      ]
    },
    {
      "id": "a56",
      "name": "Silent Dartan",
      "nameEs": "Dartan del silencio",
      "shortName": "Dartan del silencio",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310116,
      "catalogId": 514310116,
      "decos": [
        116
      ]
    },
    {
      "id": "a57",
      "name": "Watcher Kaira",
      "nameEs": "Vigilante Kaira",
      "shortName": "Vigilante Kaira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310117,
      "catalogId": 514310117,
      "decos": [
        117
      ]
    },
    {
      "id": "a58",
      "name": "Centurion Demiros",
      "nameEs": "Centurión Demiros",
      "shortName": "Centurión Demiros",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "destiny",
          4
        ],
        [
          "illusion",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310121,
      "catalogId": 514310121,
      "decos": [
        76
      ]
    },
    {
      "id": "a59",
      "name": "Cradle of Nihility",
      "nameEs": "Cuna de la Nada",
      "shortName": "Cuna de la Nada",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310122,
      "catalogId": 514310122,
      "decos": [
        122
      ]
    },
    {
      "id": "a60",
      "name": "Wrathful Krao",
      "nameEs": "Krao de la ira",
      "shortName": "Krao de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "illusion",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310198,
      "catalogId": 514310198,
      "decos": [
        198
      ]
    },
    {
      "id": "a61",
      "name": "Wrathful Draupnir",
      "nameEs": "Draupnir de la ira",
      "shortName": "Draupnir de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "illusion",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310199,
      "catalogId": 514310199,
      "decos": [
        199
      ]
    },
    {
      "id": "a62",
      "name": "Wrathful Urugugu",
      "nameEs": "Urugugu de la ira",
      "shortName": "Urugugu de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310200,
      "catalogId": 514310200,
      "decos": [
        200
      ]
    },
    {
      "id": "a63",
      "name": "Wrathful Vakron Sky Island",
      "nameEs": "Isla Aérea de Vakron de la ira",
      "shortName": "Isla Aérea de Vakron de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "illusion",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310201,
      "catalogId": 514310201,
      "decos": [
        201
      ]
    },
    {
      "id": "a64",
      "name": "Wrathful Ferocious Horn Den",
      "nameEs": "Caverna del Cuerno Feroz de la ira",
      "shortName": "Caverna del Cuerno Feroz de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "illusion",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310202,
      "catalogId": 514310202,
      "decos": [
        202
      ]
    },
    {
      "id": "a65",
      "name": "Wrathful Fire Temple",
      "nameEs": "Templo de Fuego de la ira",
      "shortName": "Templo de Fuego de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "destiny",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310203,
      "catalogId": 514310203,
      "decos": [
        203
      ]
    },
    {
      "id": "c3",
      "name": "Guardian Lord Nahma",
      "nameEs": "Gran Vigía Nahma",
      "shortName": "Gran Vigía Nahma",
      "type": "colossus",
      "typeLabel": "Coloso",
      "points": 55,
      "stats": [
        [
          "destruction",
          55
        ],
        [
          "justice",
          55
        ],
        [
          "time",
          55
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514330003,
      "catalogId": 514330003,
      "decos": [
        5002
      ]
    },
    {
      "id": "a66",
      "name": "Wrathful Cradle of Nihility",
      "nameEs": "Cuna de la nada de la ira",
      "shortName": "Cuna de la nada de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ],
        [
          "destiny",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 503700137,
      "catalogId": 503700137,
      "decos": [
        204
      ]
    },
    {
      "id": "a67",
      "name": "Artisan Armorsmith",
      "nameEs": "Obra maestra: Artesano de armaduras",
      "shortName": "Artesano de armaduras",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "wisdom",
          2
        ],
        [
          "destiny",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310031,
      "decos": [
        31,
        32
      ]
    },
    {
      "id": "a68",
      "name": "Artisan Chef",
      "nameEs": "Obra maestra: Artesano de cocina",
      "shortName": "Artesano de cocina",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "life",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310014,
      "decos": [
        14,
        30
      ]
    },
    {
      "id": "a69",
      "name": "Shulak",
      "nameEs": "Obra maestra: Shulak",
      "shortName": "Shulak",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310011,
      "decos": [
        11
      ]
    },
    {
      "id": "a70",
      "name": "Dying Dramata's Nest",
      "nameEs": "Nido del Dramata Muerto",
      "shortName": "Nido del Dramata Muerto",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "illusion",
          4
        ],
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310053,
      "catalogId": 514310053,
      "decos": [
        53
      ]
    },
    {
      "id": "a71",
      "name": "Executor Tamasa",
      "nameEs": "Ejecutante Tamasa",
      "shortName": "Ejecutante Tamasa",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 4,
      "stats": [
        [
          "life",
          4
        ],
        [
          "wisdom",
          4
        ],
        [
          "destiny",
          4
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310125,
      "catalogId": 514310125,
      "decos": [
        143
      ]
    },
    {
      "id": "a72",
      "name": "Wrathful Dying Dramata's Nest",
      "nameEs": "Nido del Dramata Muerto de la ira",
      "shortName": "Nido del Dramata Muerto de la ira",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 5,
      "stats": [
        [
          "illusion",
          5
        ],
        [
          "life",
          5
        ],
        [
          "wisdom",
          5
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 503700138,
      "catalogId": 503700138,
      "decos": [
        205
      ]
    },
    {
      "id": "a73",
      "name": "Wind Breeze Merchants",
      "nameEs": "Obra maestra: Gremio de la Brisa",
      "shortName": "Gremio de la Brisa",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "life",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310009,
      "decos": [
        9
      ]
    },
    {
      "id": "a74",
      "name": "Artisan Essence Extractor",
      "nameEs": "Obra maestra: Artesano de extracción de esencia",
      "shortName": "Artesano de extracción de esencia",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "wisdom",
          2
        ],
        [
          "destiny",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310061,
      "decos": [
        61,
        62
      ]
    },
    {
      "id": "a75",
      "name": "Artisan Alchemist",
      "nameEs": "Obra maestra: Artesano de alquimia",
      "shortName": "Artesano de alquimia",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "wisdom",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310013,
      "decos": [
        13,
        60
      ]
    },
    {
      "id": "a76",
      "name": "Artisan Handicrafter",
      "nameEs": "Obra maestra: Artesano de orfebrería",
      "shortName": "Artesano de orfebrería",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "life",
          2
        ],
        [
          "destiny",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310012,
      "decos": [
        12,
        59
      ]
    },
    {
      "id": "a77",
      "name": "Artisan Blacksmith",
      "nameEs": "Obra maestra: Artesano de herrería",
      "shortName": "Artesano de herrería",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 2,
      "stats": [
        [
          "illusion",
          2
        ],
        [
          "destiny",
          2
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310057,
      "decos": [
        57,
        58
      ]
    },
    {
      "id": "a78",
      "name": "Teina's Portrait",
      "nameEs": "Obra maestra: Retrato de Teina",
      "shortName": "Retrato de Teina",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "life",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": 534310043,
      "decos": [
        43
      ]
    },
    {
      "id": "a79",
      "name": "Shugo Alchemist",
      "nameEs": "Shugo alquimista",
      "shortName": "Shugo alquimista",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310015,
      "catalogId": 514310015,
      "decos": [
        15,
        186
      ]
    },
    {
      "id": "a80",
      "name": "Dawn Legion Base",
      "nameEs": "Base de la Legión del Alba",
      "shortName": "Base de la Legión del Alba",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310046,
      "catalogId": 514310046,
      "decos": [
        46,
        184
      ]
    },
    {
      "id": "a81",
      "name": "Zumion Stone Gate",
      "nameEs": "Puerta de Piedra de Zumion",
      "shortName": "Puerta de Piedra de Zumion",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "life",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310001,
      "catalogId": 514310001,
      "decos": [
        1,
        183
      ]
    },
    {
      "id": "a82",
      "name": "Pilgrim's Ridge",
      "nameEs": "Cuesta del Peregrino",
      "shortName": "Cuesta del Peregrino",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310047,
      "catalogId": 514310047,
      "decos": [
        47,
        182
      ]
    },
    {
      "id": "a83",
      "name": "Tolbas Forest",
      "nameEs": "Bosque de Tolbas",
      "shortName": "Bosque de Tolbas",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310050,
      "catalogId": 514310050,
      "decos": [
        50,
        180
      ]
    },
    {
      "id": "a84",
      "name": "Verteron Fortress Ruins",
      "nameEs": "Ruinas de la Fortaleza de Verteron",
      "shortName": "Ruinas de la Fortaleza de Verteron",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "wisdom",
          3
        ],
        [
          "destiny",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310003,
      "catalogId": 514310003,
      "decos": [
        3,
        179
      ]
    },
    {
      "id": "a85",
      "name": "Ellun River Marsh",
      "nameEs": "Ciénaga del Río Ellun",
      "shortName": "Ciénaga del Río Ellun",
      "type": "artwork",
      "typeLabel": "Cuadro",
      "points": 3,
      "stats": [
        [
          "illusion",
          3
        ],
        [
          "life",
          3
        ]
      ],
      "source": "Aion2 Exchange",
      "shopPrice": null,
      "marketId": 514310049,
      "catalogId": 514310049,
      "decos": [
        49,
        178
      ]
    },
    {
      "id": "s17",
      "name": "Torn Forbidden Pages",
      "nameEs": "Escultura: Tomo prohibido rasgado",
      "shortName": "Tomo prohibido rasgado",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 6,
      "stats": [
        [
          "death",
          6
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1006
      ]
    },
    {
      "id": "s18",
      "name": "Selvis",
      "nameEs": "Escultura: Selvis",
      "shortName": "Selvis",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 6,
      "stats": [
        [
          "freedom",
          6
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1013
      ]
    },
    {
      "id": "s19",
      "name": "Teina",
      "nameEs": "Escultura: Teina",
      "shortName": "Teina",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "death",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1004
      ]
    },
    {
      "id": "s20",
      "name": "Dream Fragment",
      "nameEs": "Escultura: Fragmento onírico",
      "shortName": "Fragmento onírico",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "death",
          8
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1008
      ]
    },
    {
      "id": "s21",
      "name": "Sealing Wings",
      "nameEs": "Escultura: Alas del sello",
      "shortName": "Alas del sello",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1002
      ]
    },
    {
      "id": "s22",
      "name": "Mirror of Desire",
      "nameEs": "Escultura: Espejo de la ambición",
      "shortName": "Espejo de la ambición",
      "type": "statue",
      "typeLabel": "Escultura",
      "points": 8,
      "stats": [
        [
          "freedom",
          8
        ],
        [
          "space",
          8
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        1022
      ]
    },
    {
      "id": "c4",
      "name": "Incarnated Warding Feather",
      "nameEs": "Coloso: Pluma de amparo encarnada",
      "shortName": "Pluma de amparo encarnada",
      "type": "colossus",
      "typeLabel": "Coloso",
      "points": 35,
      "stats": [
        [
          "justice",
          35
        ],
        [
          "time",
          35
        ]
      ],
      "source": "Bound",
      "shopPrice": null,
      "marketId": null,
      "catalogId": null,
      "decos": [
        5015
      ]
    }
  ]
};

module.exports = DATA;
