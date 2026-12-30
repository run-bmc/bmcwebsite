/**
 * Every critter is drawn by hand on the same pixel grid as the redwood
 * background: one character here is one background pixel. "." is transparent.
 *
 * Most sprites are symmetrical, so only the right half is written out. Its first
 * column is the middle of the body and is not repeated when mirrored.
 */

type Palette = Record<string, string>;
type SpriteSource = { palette: Palette; mirrored: boolean; frames: Record<string, string[]> };

const MONARCH: Palette = {
  k: "#22121c",
  b: "#4a2a2c",
  r: "#c04a12",
  o: "#ee7a1a",
  O: "#ffb347",
  w: "#fff1d0",
};

const SWALLOWTAIL: Palette = {
  k: "#0c1c2c",
  b: "#2b4658",
  r: "#146070",
  o: "#25909a",
  O: "#6fd6c0",
  w: "#fff0c4",
  a: "#ff9a5c",
};

const BAT: Palette = {
  k: "#1c1226",
  f: "#7a4e5c",
  F: "#a8737a",
  p: "#eb9ea2",
  m: "#573a5c",
  M: "#7d5478",
  e: "#fff6d8",
};

const DRAGONFLY: Palette = {
  k: "#0e2a3c",
  t: "#1f8fb0",
  T: "#6fe3ea",
  e: "#ff8f6b",
  w: "#d8f6ff",
  W: "#93c8dc",
};

export const SPRITES = {
  monarch: {
    palette: MONARCH,
    mirrored: true,
    frames: {
      open: [
        "..k.....",
        ".k..kkk.",
        "k..kowwk",
        "b.kooOkk",
        "bkoOOowk",
        "bkooookk",
        "bkkrrok.",
        "bkookkk.",
        "bkoOokk.",
        "k.kookw.",
        "...kkk..",
      ],
      half: [
        "..k..",
        ".k.kk",
        "k.kwk",
        "bkoOk",
        "bkoOk",
        "bkook",
        "bkrkk",
        "bkok.",
        "bkOk.",
        "k.kk.",
        ".....",
      ],
      closed: [
        ".k.",
        ".k.",
        "kk.",
        "bk.",
        "bok",
        "bok",
        "bk.",
        "bok",
        "bk.",
        "k..",
        "...",
      ],
    },
  },
  swallowtail: {
    palette: SWALLOWTAIL,
    mirrored: true,
    frames: {
      open: [
        "..k......",
        ".k...kkkk",
        "k..kkrOwk",
        "b.krroOwk",
        "bkrooOwk.",
        "bkoooOwk.",
        "bkkrrkk..",
        "bkrookk..",
        "bkoOOwk..",
        "k.koawk..",
        "...kkkk..",
        "....k.k..",
        ".....k...",
      ],
      half: [
        "..k..",
        ".k.kk",
        "k.krw",
        "bkrOk",
        "bkoOk",
        "bkoOk",
        "bkrk.",
        "bkok.",
        "bkOwk",
        "k.kak",
        "...kk",
        "...k.",
        "...k.",
      ],
      closed: [
        ".k.",
        ".k.",
        "kk.",
        "bk.",
        "bok",
        "bok",
        "bk.",
        "bok",
        "bOk",
        "kk.",
        ".k.",
        ".k.",
        "...",
      ],
    },
  },
  bat: {
    palette: BAT,
    mirrored: true,
    frames: {
      up: [
        ".........kk.",
        "........kMk.",
        "..k....kMMk.",
        ".kpk..kMmMk.",
        "kFFk.kMmmMk.",
        "FFekkMmmMmk.",
        "FFFkMmmMmmk.",
        "pFkMmkmmkk..",
        "fFkkk.kk....",
        "ffk.........",
        "kfk.........",
        ".k..........",
        "............",
      ],
      mid: [
        "............",
        "............",
        "..k.........",
        ".kpk.kkkk...",
        "kFFkkMMMMkk.",
        "FFekMmmmMMMk",
        "FFFMmmmMmmmk",
        "pFkmmkmmmkmk",
        "fFkkk.kkk.kk",
        "ffk.........",
        "kfk.........",
        ".k..........",
        "............",
      ],
      down: [
        "............",
        "............",
        "..k.........",
        ".kpk........",
        "kFFkk.......",
        "FFekMkk.....",
        "FFFmmMMk....",
        "pFkmmmMMk...",
        "fFkmkmmMk...",
        "ffkk.kmmMk..",
        "kfk...kmMk..",
        ".k.....kmk..",
        "........k...",
      ],
      roost: [
        ".k..",
        "kfk.",
        "mMk.",
        "MmMk",
        "MmMk",
        "MmMk",
        "kMmk",
        "FFkk",
        "FFFk",
        "kpk.",
        ".k..",
      ],
      roostPeek: [
        ".k..",
        "kfk.",
        "mMk.",
        "MmMk",
        "MmMk",
        "MkMk",
        "kFkk",
        "FFFk",
        "FFek",
        "kpk.",
        ".k..",
      ],
    },
  },
  dragonfly: {
    palette: DRAGONFLY,
    mirrored: false,
    frames: {
      up: [
        "....ww..ww.....",
        "....wWw.wWw....",
        ".....wWwwWw.kk.",
        "......wWwWkktek",
        "kTkTkTktTttTttk",
        ".k.k.k.kkkkkkk.",
        "...............",
        "...............",
      ],
      down: [
        "...............",
        "...............",
        "............kk.",
        "..........kktek",
        "kTkTkTktTttTttk",
        ".k.k.kwWwWkkkk.",
        ".....wWwwWw....",
        "....www.ww.....",
      ],
    },
  },
} satisfies Record<string, SpriteSource>;

export type Species = keyof typeof SPRITES;
export type Sprite = { right: HTMLCanvasElement; left: HTMLCanvasElement; width: number; height: number };
export type SpriteSheet = Record<Species, Record<string, Sprite>>;

function paint(rows: string[], palette: Palette): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  const context = canvas.getContext("2d");

  rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      if (context && palette[key]) {
        context.fillStyle = palette[key];
        context.fillRect(x, y, 1, 1);
      }
    });
  });

  return canvas;
}

const reverse = (row: string) => [...row].reverse().join("");

export function buildSpriteSheet(): SpriteSheet {
  const sheet = {} as SpriteSheet;

  for (const [species, source] of Object.entries(SPRITES) as [Species, SpriteSource][]) {
    sheet[species] = {};

    for (const [name, half] of Object.entries(source.frames)) {
      const rows = source.mirrored ? half.map((row) => reverse(row.slice(1)) + row) : half;
      const right = paint(rows, source.palette);
      const left = source.mirrored ? right : paint(rows.map(reverse), source.palette);
      sheet[species][name] = { right, left, width: right.width, height: right.height };
    }
  }

  return sheet;
}
