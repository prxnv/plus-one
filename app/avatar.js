"use strict";
// Art is data. A layer is "<colour>[x][stroke width][/opacity] <shape>", layers joined by "|". x = mirror left/right.
// Shapes: M.. path, o x y r.. circles, e x y rx ry.. ellipses, * x y r.. stars, f x y r.. flowers.
const AV = (() => {
  const colors = ["#30303b", "#74472a", "#ecc05f", "#f1f3f9", "#9b9eab", "#e63e46", "#f58231", "#3cb45f", "#1fb3b0", "#3280f2", "#8b54e4", "#f274b2"];
  const skins = ["#fbdfcd", "#f3caa7", "#e4b086", "#cf935f", "#b17443", "#8f5a34", "#70452c", "#54331f"];
  const goblin = ["#96c75c", "#6fae4b", "#4f8f55", "#a0a04e", "#5aa593", "#7898b0", "#a48fc0", "#c98f5c"];
  const auras = { red: "#ff3b46", orange: "#ff8a26", yellow: "#ffd52e", lime: "#b4f22e", green: "#30d765", teal: "#1fd1ac", cyan: "#2fdcff", blue: "#3b82ff", violet: "#9a5cff", pink: "#ff6ac1", white: "#ffffff", ember: "#ff5a1f", rainbow: "#c77dff", void: "#5a24b8" };
  const RB = ["#ff4b55", "#ff9a2e", "#ffe14a", "#3ddc6b", "#2fc9ff", "#5b6bff", "#c25cff"];
  const grads = { rainbow: `conic-gradient(${RB},${RB[0]})`, ember: "conic-gradient(#ffb02e,#ff5a1f,#b3140c,#ff5a1f,#ffb02e,#ff5a1f,#b3140c,#ff5a1f,#ffb02e)", void: "conic-gradient(#0d0418,#6a2fd6,#160729,#3d1580,#0d0418,#6a2fd6,#160729,#3d1580,#0d0418)" };

  // hats: name, rarity, how hair is cut (1 = under the hat, 2 = only a mohawk or bun), centre y and zoom for the prize card, front, behind the head
  const dome = "c x M50 17C66 17 75 27 75 41L50 41";
  const hat = {
    cap: ["Cap", 1, 1, 32, 1.5, dome + "|d x1.1 M50 17C59 21 62 30 62 38|l o 50 16.5 2.4|d M24 41C32 33 68 33 76 41C81 47 77 51 72 49C60 43 40 43 28 49C23 51 19 47 24 41Z|l1.2/.7 M27 41.5C35 35.5 65 35.5 73 41.5"],
    backcap: ["Backwards cap", 1, 1, 32, 1.4, "c x M50 18C66 18 75 28 75 45L63 45C63 35 57 32 50 32|d x1.1 M50 18L50 31M54 18.5C62 22 67 30 68 43|l o 50 17.5 2.4|d x3.6 M50 42.5L62 44|D x1.4 M50 32C57 32 63 35 63 45", "d M72 34C82 34 90 39 92 45C86 48 78 48 72 47Z"],
    beanie: ["Beanie", 1, 1, 30, 1.55, "c x M50 14C65 13 74 24 74 37L50 37|d x1.3/.7 M50 14L50 34M57 15C62 21 64 28 64 34|l x M50 32C60 32 68 33 74 34C78 35 78 46 74 47C66 45 58 44.5 50 44.5|d x1.3/.6 M50 33L50 43.5M56.5 33.5L56.5 44M63 34L63 44.5M69.5 34.5L69.5 45.5"],
    bobble: ["Bobble hat", 1, 1, 27, 1.45, "l o 50 12 7 45.5 9.5 2.6 54.5 9.5 2.6 45 15 2.6 55 15 2.6 50 6.8 2.4|c x M50 18C66 18 74 27 74 38L50 38|w x2 M50 30.5L54.5 26L59 30.5L63.5 26L68 30.5L71 28|d x M50 33C60 33 68 34 74 35C78 36 78 46 74 47C66 45 58 44.5 50 44.5"],
    bucket: ["Bucket hat", 1, 1, 33, 1.45, "c x M50 18C60 18 66 19 68 22L73 37L50 37|d x M50 35C62 35 69 35 73 35C78 39 82 44 83 50C72 45 61 44 50 44|l x1/.8 M50 38.5C62 38.5 70 39 75.5 41.5M50 41.3C62 41.3 71 42 78.5 45|D xo 63 27 1.2 66 27.5 1.2"],
    cowboy: ["Cowboy hat", 1, 1, 30, 1.15, "c x M50 19C54 15 62 11 66 15C70 21 71 30 72 38L50 38|d x1.6/.6 M50 19C53 22 56 24 59 24|D x M50 32C60 32 66 31.5 71 31L72 38L50 38|d x M50 37C64 37 76 36 85 25C89 23 92 26 91 30C87 43 69 47.5 50 47.5|l x1.1/.6 M50 45C68 45 82 41 88 28|g o 50 35 2.2"],
    tophat: ["Top hat", 1, 1, 26, 1.4, "c x M50 7C58 7 66 7.5 70 9C67.5 18 67.5 28 69 37L50 37|l x M50 28C58 28 64 28 67.8 27.5L69 36L50 36|d x M50 34.5C62 34.5 71 34 77 32C83 32 83 38 78 41C69 44 60 44.5 50 44.5|l x1.1/.5 M50 42C62 42 72 41 79 36"],
    fedora: ["Fedora", 1, 1, 31, 1.25, "c x M50 21C54 17 62 15 66 19C69 26 70 33 71 38L50 38|d x1.5/.6 M50 21C53 25 56 26 58 26|l M65 36C64 26 70 16 79 12C82 21 78 31 70 37Z|d1/.7 M67 36C69 28 73 21 78 14|D x M50 31C60 31 65 31 70 31L71 38L50 38|d x M50 36C64 36 76 36 84 39C89 42 86 47 80 47C70 44 60 44 50 44|l x1/.6 M50 42C64 41.5 74 42 83 44"],
    beret: ["Beret", 1, 1, 27, 1.35, "d x M50 34C62 34 70 35 74 38L74 44C66 41 58 40.5 50 40.5|c M24 39C15 34 16 21 36 17C56 12 84 14 87 27C88 35 80 40 74 39C58 35 40 35 24 39Z|l1.8/.6 M27 29C31 23 38 21 46 20|d2.6 M52 15L54 10"],
    straw: ["Straw hat", 1, 1, 32, 1.15, "#edcd80 x M50 16C62 16 69 21 70 37L50 37|#c99f4a x1/.7 M50 20.5C58 20.5 63 22 66 24M50 25C60 25 65 26 68 28|c x M50 29C60 29 65 29.5 69.5 30.5L70.5 38L50 38|#e3bd66 x M50 36C66 36 82 37 91 42C94 46 88 49 81 48C70 45.5 60 45 50 45|#c99f4a x1/.7 M50 39.5C66 39.5 78 41 88 44M50 42.5C64 42.5 76 44 84 46"],
    sombrero: ["Sombrero", 3, 1, 29, 1.08, "c x M50 7C57 7 60 13 62 21C63 28 66 33 70 38L50 38|L x1.8 M50 29L54 25.5L58 29L62.5 25.5|d x M50 36C68 36 80 35 87 26C93 22 97 27 95.5 32C92 46 72 50 50 50|L x1.8 M50 47L55 43.5L60 46.5L65 42.5L70 45L75 40.5L80 42.5L84 36.5L89 36L91 30|g xo 67 37 1.6 58.5 38.5 1.6 50 39 1.6"],
    headband: ["Headband", 1, 0, 41, 1.8, "c x M50 34C60 34 68 36 73 40L73.5 48C68 44 60 41.8 50 41.8|w x2 M50 38C60 38 68 40 73.5 44"],
    bandana: ["Bandana", 1, 1, 36, 1.4, "d M72 39C80 35 89 38 92 46C85 48 78 48 73 45ZM72 42C80 47 83 54 82 61C75 58 71 51 71 45Z|c x M50 19C66 19 75 29 75 45C67 40.5 58 39.5 50 39.5|w xo 50 25 1.7 59 25 1.7 66 32 1.7 56 32 1.7 71 39 1.5 62 37 1.4 50 36 1.4|d x1.6 M50 38.8C58 38.8 67 40 74.5 44.3"],
    headphones: ["Headphones", 1, 0, 43, 1.25, "c x5 M50 18.5C68 18.5 77 31 77 47|l x1.4/.8 M50 17.8C61 17.8 69 22 73.5 30|c x M75 44C83 44 87 50 87 56.5C87 63 83 69 75 69Z|D x M69.5 46C73 44 76 46 76 49L76 64C76 67 73 69 69.5 67Z|l x2/.8 M82 51C83.4 54 83.4 59 82 62"],
    party: ["Party hat", 1, 2, 21, 1.8, "c M50 7L66 34C57 38.5 43 38.5 34 34Z|L M44.5 16.5L56.5 18L60.3 24.5L40 24Z|L M36.8 29.3L63.6 30L66 34C57 38.5 43 38.5 34 34Z|d2 M34 34C43 38.5 57 38.5 66 34|w o 50 8 4.4|#d5d5e0 o 51.5 9.2 1.6 48.6 6.8 1"],
    bday: ["Birthday hat", 0, 2, 22, 1.6, "#ff5fa8 M50 6L69 35C58 40 42 40 31 35Z|#ffd23f M45.9 13L56.1 16L59.5 21L42.5 18Z|#35c8f5 M39.8 22L62.2 25L65.6 30L36.4 27Z|#fff/.25 M50 6L40 38L31 35Z|#7c5cff o 31 35.5 3.8 43.6 38.6 3.8 56.4 38.6 3.8 69 35.5 3.8|#ffd23f o 37 37.5 3.8 50 39 3.8 63 37.5 3.8|#7c5cff o 46.5 9 3 53.5 9 3 50 5.8 3|#ffd23f o 47.2 6.3 2 52.8 6.3 2|#fff o 50 8.6 2.6|g * 76 17 4.2 24.5 21 3.2|#35c8f5 o 68 10.5 1.5 20 31 1.3|#ff5fa8 o 32 13 1.6 80 28 1.4"],
    chef: ["Chef hat", 2, 1, 26, 1.45, "w x M50 9C55 4 65 6 67 12C77 11 82 20 77 27C75 31 72 33 70 36L50 36|#cfd0dc x1.6 M50 31L50 20M60 31C60 26 61 22 63 19|c x M50 31C60 31 66 31.5 71 32.5L72 44C64 42 58 41.5 50 41.5|l x1.2/.7 M50 33.8C60 33.8 66 34.3 71 35.3"],
    hardhat: ["Hard hat", 1, 1, 31, 1.45, "c x M50 17C67 17 75 27 76 41L50 41|l x M50 13C54 13 56 14 56 17L57 38L50 38|d x1.8 M62.5 20C67 25 69 31 69.5 37|d x M50 38C62 38 73 39 81 43C84 47 81 49 77 48.5C68 45.5 60 45 50 45|l x1.1/.7 M50 41C62 41 71 42 79 45"],
    grad: ["Graduation cap", 2, 1, 29, 1.2, "d x M50 28C60 28 68 30 71 32L73 44C64 41 58 40.5 50 40.5|D M50 13L90 25.5L50 39L10 25.5Z|c M50 10L90 23L50 36L10 23Z|l1/.7 M14 22.6L50 11.3L86 22.6|g1.8 M50 23C60 22.5 70 24 80 27L80 40|g o 50 23 2.2 80 40 2.4|g M77.5 41L82.5 41L84.5 52L75.5 52Z"],
    propeller: ["Propeller hat", 3, 1, 26, 1.4, "c x M50 19C66 19 74 28 75 41L50 41|L x M50 19C57 23 59 32 59 41L50 41|d x M65 24C71 28 74 34 75 41L67.5 41C68.5 35 67.5 29 65 24Z|D2.4 M50 20L50 12|l M50 12C43 5 31 6 28 11C32 16 43 16 50 12Z|d M50 12C57 19 69 18 72 13C68 8 57 8 50 12Z|g o 50 12 2.8|d x M50 38C62 38 70 39 75 40.5C79 44 78 48 74 48C66 45 58 44 50 44"],
    catears: ["Cat ears", 2, 0, 25, 1.45, "d x3 M50 23.5C65 23.5 72 33 74 46|c x M54 25C57 16 65 9 73 7C78 14 78 26 74 38C70 31 63 26 54 25Z|#ffb3c4 x M61 23C64 18 68 14 71.5 12.5C74 18 74 25 72.5 30C69 26.5 66 24.5 61 23Z"],
    bunnyears: ["Bunny ears", 2, 0, 24, 1.5, "d x3 M50 23.5C65 23.5 72 33 74 46|c M54 26C52 14 56 4 64 4C72 6 71 20 65 30Z|#ffb3c4 M58 25C57 16 60 8.5 63.5 8.5C67.5 10 67 19 63 27Z|c M46 26C46 14 40 8 30 10C22 12 15 20 16 29C24 30 29 25 33 22C35 24 35 27 35 30Z|d1.6/.7 M33 22C36 19 37 16 36.5 13"],
    flowers: ["Flower crown", 2, 0, 34, 1.55, "#3f9d58 x2.6 M50 29C62 29 71 34 75 45|#5cc177 x M55 27L61 21L60 29ZM67 32L76 29L71 37ZM44 27L41 20L49 26Z|c f 26.5 42 5.4 73.5 42 5.4 37 32 6.4 63 32 6.4 50 28.5 7.4"],
    ushanka: ["Trapper hat", 2, 1, 40, 1.25, "c x M50 12C66 12 75 20 77 34L50 34|d x1.3/.7 M50 12L50 28|L x M50 25C57 23 60 26 64 25C69 24 73 27 77 29C84 31 89 37 87 43C90 48 88 53 86 56C87 62 83 69 77 70C71 70 69 65 70 60C68 55 69 50 70 46C65 43 62 46 58 44C55 43 53 45 50 44|c x1.4/.5 M55 31L57 35M64 32L66 36M75 38L77 42M79 48L81 52M75 57L77 61M81 60L80 64M61 38L63 41"],
    pirate: ["Pirate hat", 3, 1, 28, 1.15, "c x M50 9C62 10 75 20 90 38C93 44 89 49 83 47C72 42 62 41.5 50 41.5|L x1.8 M50 12C61 13 74 23 87.5 40|w x3 M50 31.5L59 36M50 31.5L59 27|w xo 60 25.8 1.9 61 28 1.9 61 35 1.9 60 37.2 1.9|w e 50 25 6.8 6.3|w M46 28L54 28L53.4 34L46.6 34Z|k xo 52.6 25.6 1.8|k M50 27.8L51.2 30L48.8 30Z"],
    wizard: ["Wizard hat", 3, 1, 26, 1.2, "c M27 39C35 31 38 20 43 11C47 4 60 4 67 13C60 11 57 14 59 19C62 27 66 33 73 39Z|d M55 7C61 7 65 10 67 13C60 11 57 14 59 19C62 27 66 33 73 39L62 39C57 29 52 17 55 7Z|D x M50 32C58 32 65 32.5 69 33L73 40L50 40|g M46.5 32.5h7v6.5h-7zM48.5 34.3v2.9h3v-2.9z|* 47 23 4.4 56.5 27.5 2.6|d x M50 36C67 36 82 37 91 42C93 47 86 49 78 48.5C68 46 60 45.5 50 45.5|l x1/.6 M50 39.5C66 39.5 78 41 88 44"],
    jester: ["Jester hat", 3, 1, 28, 1.15, "c M50 42L25 42C25 33 19 29 10 34C10 20 26 11 38 19C46 25 49 33 50 42Z|d M50 42L75 42C75 33 81 29 90 34C90 20 74 11 62 19C54 25 51 33 50 42Z|L M36 23C39 14 45 9 50 7C55 9 61 14 64 23C62 32 57 38 50 42C43 38 38 32 36 23Z|g o 10.5 35.5 3.8 89.5 35.5 3.8 50 7.5 3.8|D o 10.5 37 1 89.5 37 1 50 9 1|g x M50 37.5C60 37.5 69 38.5 75 41C78 44 77 48 74 48C66 45 58 44 50 44"],
    viking: ["Viking helmet", 4, 1, 32, 1.15, "c x M50 15C67 15 75 27 75 41L50 41|l x M50 13.5C53 13.5 54 15 54 17L54 37L50 37|d x M50 34C60 34 69 35 75 37L76 46C68 43 60 42 50 42|d M46.6 36L53.4 36L52 54L48 54Z|g xo 50 38 1.7 59 38.4 1.7 68 40 1.7", "#f3e8cf x M70 41C71 35 73 31 75 28C82 29 85 22 83 14C94 23 96 40 74 45Z|#cdb98d x1.4 M81 28L86 33M76 30L80 38"],
    horns: ["Little horns", 3, 0, 21, 1.6, "c x M57 28C57 23 60 21.5 63.5 21C70 20 74 15 72.5 6C81 14 81 28 70.5 35C67 31 62 28.5 57 28Z|d x1.6/.8 M65.5 20.8C69 22.5 71.5 25.5 73 29.5M70.5 17.5C73.5 18.5 76 20.5 77.4 23"],
    crown: ["Crown", 4, 2, 25.5, 1.6, "d M31 23L41 16L50 25L59 16L69 23L69 34L31 34Z|c x M50 11L58.5 24L73 13L73.5 38C65 41.5 58 42 50 42|d x M50 33.5C59 33.5 67 32.8 73.5 30L73.5 38C65 41.5 58 42 50 42|l x1.2 M50 33.5C59 33.5 67 32.8 73.5 30|w xo 73 12.5 2.7|w o 50 10.5 3|L o 50 37.8 2.6|w xo 59.5 37.2 1.8 67.5 35.3 1.6"],
    halo: ["Halo", 4, 0, 13, 2, "c 9/.22 M29 13C29 22 71 22 71 13|c 4 M29 13C29 22 71 22 71 13|L 1.5 M31 15.6C38 19.6 62 19.6 69 15.6", "c 9/.22 M29 13C29 5 71 5 71 13|d 4 M29 13C29 5 71 5 71 13"]
  };
  // glasses: name, rarity, art. Eyes sit at 41.3 and 58.7, y 54.5
  const arms = "|c2.2 M47.8 53.5Q50 51.8 52.2 53.5|c x2 M66.5 53L72 51.5", shine = "|w x1.8/.6 M55.5 57L59.5 51.5";
  const eye = {
    round: ["Round glasses", 1, "w/.14 xo 59 55 7.6|c x2.4 o 59 55 7.6" + arms],
    aviator: ["Aviators", 1, "c/.72 x M51.8 49.5C57 48 64 48 68.5 50C69 58 66 64.5 60.5 64.5C55 64.5 51.5 57 51.8 49.5Z|g x1.7 M51.8 49.5C57 48 64 48 68.5 50C69 58 66 64.5 60.5 64.5C55 64.5 51.5 57 51.8 49.5Z|g1.6 M48 49L52 49M48.3 53Q50 51.8 51.7 53|g x1.7 M68.5 51L72 51" + shine],
    classic: ["Classic shades", 1, "#17171d x M52 49.5L68 48.5C68.5 57 66 62 60 62C54 62 52 57 52 49.5Z|c x3 M52 49.5L68 48.5C68.5 57 66 62 60 62C54 62 52 57 52 49.5Z" + shine + arms],
    square: ["Square glasses", 1, "w/.14 x M51.7 48L68 48L68 61.5L51.7 61.5Z|c x2.6 M51.7 48L68 48L68 61.5L51.7 61.5Z" + arms],
    cateye: ["Cat-eye glasses", 1, "w/.14 x M51.8 51C56 48 63 49 71 45.5C70.5 57 67 62 60 62C54 62 51.8 57 51.8 51Z|c x2.4 M51.8 51C56 48 63 49 71 45.5C70.5 57 67 62 60 62C54 62 51.8 57 51.8 51Z|c x M51 51C56 46 64 47 75 41.5C74 49 72 53 69 54C67 51 58 49.5 51 53Z|l xo 71 46 1|c2.2 M48 53Q50 51 52 53"],
    heart: ["Heart shades", 2, "c x M60 65.5C48 58 49.5 46.5 55 46.5C58 46.5 60 49 60 51C60 49 62 46.5 65.5 46.5C71 46.5 72 58 60 65.5Z|d x1.6 M60 65.5C48 58 49.5 46.5 55 46.5C58 46.5 60 49 60 51C60 49 62 46.5 65.5 46.5C71 46.5 72 58 60 65.5Z|w x2/.7 M54 53L56.5 49.8|d x2 M69 52L72 51.5"],
    star: ["Star shades", 3, "c x* 60.3 55.5 11.5|w x2/.7 M56.5 57L60 52"],
    shield: ["Sport shield", 1, "c x M50 48C60 46.5 69 46.5 74 48.5C75 57 69 64 62 64C56 64 54.5 60 50 60|w/.35 M36 48L45 47.6L37.5 63C35 62.5 33 61.5 31.5 60ZM49 47.7L52 47.7L45.5 61.5L43 62.7Z|D x2.6 M50 48C60 46.5 69 46.5 74 48.5"],
    pixel: ["Pixel shades", 3, "c x M50 48L75 48L75 52L70 52L70 56L67 56L67 60L56 60L56 56L53 56L53 52L50 52|w M33 52h3v3h-3zM36 55h3v3h-3zM39 52h3v3h-3zM56 52h3v3h-3zM59 55h3v3h-3zM62 52h3v3h-3z"],
    threed: ["3D glasses", 2, "c x M50 47L73 47L72 63L55 63C53 63 52.5 58 50 58|#ff4256 M31.5 50.5L46.5 50.5L45 59.8L32 59.8Z|#25c4ef M53.5 50.5L68.5 50.5L68 59.8L55 59.8Z|w/.45 M35 50.5L39 50.5L35 59.8L32 59.8ZM57 50.5L61 50.5L57.5 59.8L55 59.8Z"],
    goggles: ["Goggles", 1, "D x5 M66 54L72.5 52|c xo 59.8 55 10|d4 M48 55L52 55|D xo 59.8 55 7.4|#7fdcf0 xo 59.8 55 6.2|w x2.2/.85 M56.5 56.5L60.5 51.5|w xo 62.8 57.5 1.1"],
    monocle: ["Monocle", 2, "c 1.4 M66 61C73 68 76 78 70 90|w/.4 o 59 55 8.6|c 2.8 o 59 55 8.6|w 1.8/.8 M55 57L59.5 51"],
    visor: ["Neon visor", 4, "#17171d x M50 47C62 47 70 47 75 45L75 60C68 63 60 62.5 50 62|c x7/.3 M50 54.5L70 54|c x3.6 M50 54.5L70.5 54|w x1.1/.9 M50 54.3L69 53.8"],
    tiny: ["Tiny shades", 4, "#17171d x e 58.5 57.5 5.8 4|c x2 e 58.5 57.5 5.8 4|c 1.8 M47.4 57Q50 55 52.6 57|c x1.5 M64.3 56.5L71.5 52|w x1.2/.6 M56.5 58.7L59 55.8"]
  };
  // hair: name, rarity, behind the head, front
  const cut = "c M27 53C24 31 34 21 51 21C68 21 76 32 73 53L70 47C69 42 67 39.5 64 37.5C55 41.5 44 41 36.5 37C32.5 40 31 44 30 53Z", slick = "c x M50 23C67 23 74 35 71.5 52C70 43 64 36 50 35";
  const hair = {
    none: [], short: ["", 0, "", cut + "|l2/.55 M37 28C43 24.5 51 24 57 25.5"],
    buzz: ["", 0, "", "c/.72 x M50 26.5C65 26.5 72 36 71.5 52L69 48C68 41 63 37 50 37"],
    side: ["", 0, "", "c M27 53C25 42 26 32 34 28C41 18 66 16 73 30C76 38 74 46 73 53L70 47C70 43 69 41 67 39C55 42 43 39 37.5 31.5C37 38 31 42 30 53Z|l1.8/.55 M42 27C50 22 61 23 67 30|d1.4/.7 M37.5 31.5C37 29 37 28 37.5 27"],
    curly: ["", 0, "d o 50 36 22", "c o 29 47 5 28.5 39 6 33 31 7 41 26 7.5 50 24 7.5 59 26 7.5 67 31 7 71.5 39 6 71 47 5 41 34 6 50 33 6.5 59 34 6|l1.5/.55 M38 26C40 23.5 43 23.5 45 25M53 24C55 22.5 58 23 59.5 25M31 33C32 31 34 30 36 31M65 32C67 31 69 32 70 34|d1.5/.6 M43 34C45 36.5 48 36 49 33.5M57 34C59 36 62 35 62.5 32.5"],
    messy: ["", 0, "", "c M27 54L23 44L27 42L23 33L31 31L31 22L40 24L46 16L53 22L62 17L65 24L74 25L72 33L78 38L73 43L75 48L72 54L69 45L64 39L62 45L55 38L50 45L44 37L40 44L36 39L31 45L30 54Z|l1.6/.55 M37 30C41 26.5 45 26 49 27M56 27C60 26.5 64 28 66 31"],
    bob: ["", 0, "d x M50 22C72 22 79 38 78 58C78 68 77 74 73 77L50 77", "c x M50 22C70 22 79 36 77 59C77 67 76 72 73 75C69 71 69 58 68 45C62 41 56 40 50 40|l x1.6/.5 M54 26C63 27 70 33 72 43|d1.2/.6 M44 30L43 39M55 30L56 39"],
    long: ["", 0, "d x M50 22C72 22 80 38 79 58C79 72 83 82 84 91C78 96 70 97 64 95L50 95", "c x M50 23C70 21 80 36 78 58C78 72 82 82 83 91C79 94 75 94 72 93C76 84 71 74 71 62C71 48 65 39 50 35|l x1.6/.5 M57 28C68 31 73 42 73.5 58"],
    pony: ["", 0, "c M58 27C74 11 94 27 91 52C90 64 86 72 77 78C78 66 74 52 64 37Z|d1.6/.7 M70 27C82 32 86 46 84 62", slick + "|l x1.5/.5 M53 28C62 29 67 34 69 41|d M61 24C66 23 71 27 71 32L66 33C64 29 62 28 61 24Z"],
    mohawk: ["Mohawk", 3, "", "c/.4 x M50 27C65 27 71.5 36 71 50L69 47C68 41 63 37.5 50 37.5|c M40 38C35 29 37 24 36 17L42 19L43 9L49 14L54 6L57 14L64 11L61 20L65 24C62 28 63 32 59 39C53 42 46 42 40 38Z|l1.8/.6 M47 34C44 28 46 23 46 19M54 34C56 28 54 21 54 15"],
    spikes: ["Spikes", 2, "", "c M28 54L18 47L25 41L12 33L24 29L18 17L33 20L36 8L46 17L55 5L60 17L74 11L72 23L86 22L77 33L88 41L76 43L81 51L71 54L69 44L62 38L58 45L51 37L45 44L41 37L33 43Z|l1.8/.55 M38 26L39 17M54 24L56 15M66 28L71 20M29 34L22 31"],
    afro: ["Afro", 1, "c o 50 38 29 29 52 13 71 52 13", "c x M50 21C68 21 76 34 73 54L70 47C68 40 62 37 50 37|d1.5/.55 M35 22C37 20 40 20 41 22M57 15C59 13.5 62 14 63 16M66 27C68 26 70 27 71 29M29 33C30 31 33 31 34 33M46 29C48 27 51 27.5 52 29.5|l1.8/.5 M29 24C34 16 42 12 50 11.5"],
    dreads: ["Dreads", 1, "d x M50 24L74 34L74 60L50 60|d x5.6 M73 40C78 54 76 68 78 80M68 40C71 56 70 70 71 86|c x5.6 M75 36C84 50 81 62 84 74", slick.replace("23C67 23 74", "21C69 21 76") + "|d x1.5/.7 M50 22L50 34M57 23C60 27 62 31 62.5 36M65 26C68 31 69.5 36 70 42|c x5 M70 36C75 46 73 58 75 70|g x5 M74.2 62L74.7 65"],
    manbun: ["Top bun", 1, "", "c o 50 16 9|d1.5/.7 M44 16C46 11 53 10 56 14M46 20C50 22 54 20 55 17|" + slick + "|d x1.2/.6 M54 26C62 27.5 67 32 69.5 39M50 26L50 33|D3 M45 24.5Q50 26.5 55 24.5"],
    wavy: ["Waves", 1, "d x M50 24L75 34L80 84L50 88", "c x M50 23C62 17 76 24 76 35C84 40 79 47 80 51C87 57 81 63 82 67C88 74 82 80 81 85C78 91 71 90 70 84C74 79 69 74 72 69C68 64 73 58 70 53C73 47 68 45 66 41C61 40 57 36 50 34.5|l x1.7/.55 M59 26C67 27 70 33 70 37M75 42C76 46 74 50 76 54M76 62C78 66 75 71 77 76"],
    mullet: ["Mullet", 3, "d x M50 40L67 50C71 58 74 70 83 80C78 81 77 85 77 88C72 85 69 87 67 91L50 88|l x1.8/.7 M71 66C73 72 75 76 79 79.5M67.5 72C68 78 69 82 71.5 85", "c x M50 20C68 17 76 29 73 47L70.5 51L69 46C66 45 66 41 65 39L60 43L57 38L53 43L50 38|l x1.6/.55 M53 25C60 23.5 67 28 69 34"],
    pigtails: ["Pigtails", 1, "c x M72 41C85 34 95 46 92 60C91 70 86 77 80 79C82 68 76 56 71 50Z|d x1.5/.6 M80 44C87 50 88 62 84 71", slick + "|d1.4/.7 M50 24L50 35|l x1.5/.5 M55 28C62 29.5 66 33 68.5 40|L x4.4 M73 41L74 48"],
    buns: ["Space buns", 2, "", "c xo 71 23 10.5|d x1.6/.7 M65 23C67 17 75 17 77 22M69 27C72 28 75 26 75 23|" + slick + "|d1.4/.7 M50 24L50 35|D x2.6 M61 27C64 31 67 33 71 33.5|c x M70 42C73 48 73 58 71 65C69 60 68 52 68 44Z"],
    flames: ["Flame hair", 4, "", "c M29 54C20 48 18 38 23 28C25 32 27 33 28 33C26 22 32 14 40 9C38 16 41 19 44 20C44 12 50 6 57 4C54 11 59 15 62 20C65 17 66 14 65 10C74 17 75 26 73 32C76 31 77 28 77 26C83 36 80 48 71 54C71 47 68 41 63 38C56 42 44 42 37 38C32 42 29 47 29 54Z|l M31 40C27 36 29 31 33 27C34 31 37 32 38 32C36 24 41 20 46 17C46 23 50 25 52 25C53 21 53 18 53 16C60 21 59 26 61 30C64 28 65 26 65 24C71 31 70 37 67 41C58 36 42 36 31 40Z|L M42 36C39 32 41 29 44 27C45 30 48 31 50 31C51 28 51 27 51 25C57 29 58 32 57 36C52 38 46 38 42 36Z"],
    bowl: ["Bowl cut", 1, "", "c x M50 19C72 19 79 34 77 51C76 54 73 54 71 51C70 48 69 46.5 67 46.5C61 47.5 56 47.5 50 47.5|l x2/.5 M50 24.5C61 24.5 68 29 71 37|d x1.2/.55 M57 38L58 46M65 37L67 45M50 38L50 46"],
    pomp: ["Pompadour", 3, "", "d x M50 26C67 26 74 35 72.5 54L69.5 48C68 40 62 36 50 36|c M29 39C19 31 23 13 44 10C66 6 83 15 79 29C77 38 68 41 58 40C46 39 38 36 29 39Z|l2/.6 M31 26C35 18 46 15 57 16M36 32C46 25 60 25 71 29"]
  };
  // beards: name, rarity, art, art drawn over the mouth
  const jaw = "M30 53C31 60 34 63 39 64C43 60 57 60 61 64C66 63 69 60 70 53C72 67 64 80 50 80C36 80 28 67 30 53Z";
  const tash = "M50 62.6C54 60.4 59 62 61 66.5C57 67.5 53 67 50 65", big = "c " + jaw + "|d1.4/.5 M37 71C41 75 45 77 50 77M63 71C61 73 59 75 57 76";
  const beard = {
    none: [], stubble: ["", 0, "c/.34 " + jaw],
    moustache: ["", 0, "", "c x " + tash],
    goatee: ["", 0, "c M41 70C40 64 43 62 45 62.5C48 61.5 52 61.5 55 62.5C57 62 60 64 59 70C59 77 55 81 50 81C45 81 41 77 41 70Z"],
    full: ["", 0, big],
    handlebar: ["Handlebar moustache", 2, "", "c x M50 62.4C55 59.5 60 64 64 65.5C68 66.5 70 63 67.5 61C73 59.5 75 66 70.5 69C64 72 55 69 50 65.5|l x1.1/.6 M53 63.8C57 63.8 61 67 65 67.8"],
    vandyke: ["Van Dyke", 1, "c x M50 74.5C54 74.5 56 73.5 57.5 72C57.5 79 54 86 50 91|l x1/.6 M52 77C52.5 80 51.5 84 50.5 87", "c x M50 62.8C54 60.8 58 63 63.5 60.5C62.5 66 56 67.5 50 65"],
    chops: ["Mutton chops", 1, "c x M69 47C73 52 72 63 67.5 70C65 74 60 74.5 58.5 71.5C57.5 68 61 63 64.5 61C67 58 68 53 69 47Z|d x1.2/.6 M69 57C69 62 67 66 63.5 69.5", "c x " + tash],
    wizbeard: ["Wizard beard", 3, "c M30 52C31 60 34 63 39 64C43 60 57 60 61 64C66 63 69 60 70 52C74 66 70 76 65 82C64 90 56 94 51 99C49 95 41 92 37 84C29 76 26 66 30 52Z|d1.5/.6 M41 76C43 82 46 86 49 90M58 76C58 82 55 87 52 91M35 68C35 73 37 76 39 79M65 67C66 72 64 76 62 79", "c x M50 62.4C56 60 62 64 66 71C59 72 53 69 50 65.6|l x1.1/.5 M53 64C57 64.5 60 66.5 62 69"],
    braided: ["Braided beard", 4, big + "|c o 50 82 4.6 50 88 4.1 50 93.5 3.4|c xo 60.5 78 3.6 61.5 83 3.2 61.5 87.5 2.6|d1.3/.7 M46.5 81.5L50 84.5L53.5 81.5M47 87.5L50 90L53 87.5|g3 M47.4 97L52.6 97|g x2.4 M59.5 90.5L63.5 90.5"],
    soul: ["Soul patch", 1, "c x M50 74.8C52.5 74.8 54 75.2 54.8 75.6C54.6 79 52.5 82 50 83.5"],
    walrus: ["Walrus moustache", 3, "", "c x M50 61.5C57 58.5 65 63 66.5 74C63 77 59.5 75.5 57.5 72.5C55 74 52 73.5 50 71|d x1.2/.6 M54 64C55 67 55 69 54.5 71M59 65C61 68 62 71 62.5 74|l x1.2/.5 M52 63C56 61.8 60 63.5 62.5 67"],
    pencil: ["Pencil moustache", 1, "", "c x1.9 M51.2 64.2C55 63.2 58 64.4 60.5 66.2"]
  };
  // characters: name, rarity, shoulders, head, bits hidden by any hat
  const eyes = "k xo 58.7 54.5 3.6|w o 42.4 53 1.2 59.8 53 1.2", blush = "|#ff5a6e/.19 xo 64.5 62.5 3.6";
  const torso = "x M50 83C59 83 64 85.5 71 88C81 91.5 86 97 88 106L50 106";
  const ch = {
    robot: ["Robot", 2, "#8793a8 " + torso + "|#5f6a7f x M50 78L57 78L58 86L50 86|#5f6a7f x1.4 M57 89C62 91 66 94 68 100|#ff5a5f o 50 94 2.6", "#6b768c x M68 46L75 48L75 62L68 64Z|c@#b8c3d6 x M50 29C61 29 66 29 69 32C72 36 72 68 69 73C66 77 60 77 50 77|#1d2433 x M50 43C60 43 63 43 65 45C67 48 67 66 65 69C62 71.5 58 71 50 71|#5cf0ff xo 58.7 54.5 4.3|w xo 60 53 1.3|#5cf0ff2.2 M44.5 63.5Q50 67.5 55.5 63.5|#7d899e xo 64 36.5 1.4", "#6b768c2.4 M50 29L50 20|#ff5a5f o 50 18 4|w/.6 o 48.7 16.7 1.2"],
    alien: ["Alien", 2, "#5a4b9c " + torso + "|#54a857 x M50 70L55.5 70L57 86C54 88 52 88 50 88|#8c7be0 x2.4 M50 88.5C54 88.5 57 87 59 85", "c@#7fd873 x M50 26C68 26 75 38 73 50C71 64 60 78 50 79|#17171d x M52.5 58C52 51 60 46.5 69 47.5C70 56 62 63.5 55 62.5C53.5 62 52.8 60 52.5 58Z|w x e 64.5 51.5 2.2 1.5|w/.6 xo 57 59 1|#3f8f49 xo 51.6 65.5 .8|#2f7a3d2.2 M45.5 70Q50 73.5 54.5 70|#fff/.2 e 41 34 7 4", "#54a857 x2.4 M58 29C59 21 63 17 68 15|#d8ff6b xo 68.5 14.5 3.6"],
    ninja: ["Ninja", 3, "#2f3140 " + torso + "|#454860 M36 84L52 98L48 104L30 90ZM64 84L48 98L52 104L70 90Z", "#c93340 M70 41C80 36 88 38 92 34C92 43 84 47 74 47ZM71 44C79 49 85 50 88 56C80 58 73 53 70 47Z|c@#3a3d50 x M50 27C66 27 73 38 72 52C71 68 62 79 50 79|S x M50 47.5C58 47.5 65 47 68.5 48C70.5 53 69 60 66 62C60 63.5 56 62 50 62|w x e 58.7 54.5 4.4 4.4|" + eyes + "|k x2.6 M53.5 49.5L64 47.5|#c93340 x M50 36.5C60 36.5 68 38 71.5 41L72 47.5C66 45 58 44 50 44|#e8ebf5 M42 37.2h16v6.4h-16z|#9aa0b8 xo 55.7 40.4 .9|#2a2c3a x1.4/.8 M50 68C57 68 64 67 69 64"],
    astronaut: ["Astronaut", 3, "#d3d8e6 " + torso + "|#a9b0c4 x M50 80C60 80 66 81 68 84C68 89 60 91 50 91|#ff7a3c M60 95h9v3h-9z|#3b82ff M31 94h9v5h-9z", "#b9bfd0 x M68 46C75 46 77 50 77 55C77 60 75 64 68 64Z|c@#f3f5fb x M50 27C67 27 74 38 74 53C74 69 65 81 50 81|#8b93a8 x M50 40C62 40 69 45 69 55C69 66 62 74 50 74|S x M50 42C61 42 66.5 47 66.5 55C66.5 65 60 71.5 50 71.5|w x e 58.7 54.5 4.2 4.6|" + eyes + blush + "|#7c27332 M45.5 64Q50 68.5 54.5 64|w/.3 M38 45C44 42 50 42 55 42.5L41 69C35 65 32.5 58 34 52Z|#ff7a3c x2.4 M50 33C57 33 62 34 65 37", ""],
    skeleton: ["Skeleton", 3, "#33343f " + torso + "|#dcdce6 M47 76h6v12h-6z|#dcdce6 x2.6 M50 90L66 89M50 96L70 96M50 85.5L50 102", "c@#f6f5ee x M50 27C66 27 73 37 72 50C71.5 57 68 60 66 64C65 68 65 71 63 73L50 73|#dcdad0 x M50 71L62 71C62 77 59 80 50 80|#26262f x e 59 54.5 6.6 7|#7ae7ff xo 59 55 2.3|w xo 60 54 .8|#26262f M50 60L53 65.5L47 65.5Z|#26262f x1.5 M50 71L62 71M50 68.5L50 76M55 68.5L55 75.5M59.5 68.5L59.5 74.5|#d2d0c5 x1.4 M66 41L64 44L67 46"],
    ghost: ["Ghost", 1, "", "c@#f4f5ff x M50 27C67 27 73 39 74 53C75 69 82 78 85 88C82 95 77 95 74 90C71 97 65 98 61 92C58 97 53 98 50 94|#c9cbe6/.7 M74 53C75 69 82 78 85 88C82 95 77 95 74 90C71 97 65 98 61 92C68 80 70 66 66 34C71 39 73.5 46 74 53Z|#26262f x e 58.7 54.5 4 5.4|w o 42.6 52.4 1.4 60 52.4 1.4|#26262f e 50 66.5 3.6 4.4|#ff7f95 e 50 69 2.2 1.6|#ff7f95/.45 x e 65 62.5 3.8 2.6"],
    panda: ["Panda", 1, "#30303b " + torso + "|#f7f7fb x M50 87C57 87 61 90 63 106L50 106", "#30303b xo 70 34 9|#5a5a68 xo 70 34 4.5|c@#f9f9fd x M50 28C66 28 74 39 74 53C74 69 64 79 50 79|#30303b x M54 52C56 47 62 46 66 50C70 55 69 62 65 63.5C59 64 52.5 59 54 52Z|w xo 59.3 54.8 3.9|k xo 59 55 2.9|w o 42 53.8 1 60 53.8 1|k x M50 62C54 62 55 63.5 54 65C53 67 51 67.8 50 67.8|k x1.7 M50 67L50 69.5C51 72 55 72.5 57 70" + blush.replace("64.5 62.5", "67.5 68")],
    dragon: ["Dragon", 4, "#2a9d78 " + torso + "|#ffd98a x M50 84C57 85 61 92 62 106L50 106|#d9a94c x1.4 M50 91L59 91M50 97L61.5 97", "#ff8a4c x M69 47C77 38 86 37 93 39C89 44 90 48 91 52C86 53 84 57 82 62C77 60 73 61 69 62Z|#d9622e x1.4 M72 53L87 43M72 57L85 53|c@#35b98d x M50 28C65 28 72 37 72 50C72 57 70 60 70 66C69 76 60 80 50 80|#1c7a5c x1.5/.6 M64 39C66 41 68 41 69.5 39.5M65 44C67 46 69 46 71 44.5|#ffd98a x M50 62C60 61 67 63 67 69C66 76 59 79 50 79|#fff3b0 x e 58.7 54 5.2 5.6|k x e 58.4 54.3 2.1 4.6|w o 41.4 52.3 1 59.4 52.3 1|#1c7a5c x2.8 M53 48.5L64.5 46|#a8702c x e 55.5 66 1.4 1.8|#8a3a2a x1.8 M50 73C56 73.5 60 72.5 63 70|w x M57 73.2L60.5 72.2L59.5 76Z", "#fff0cf x M57 31C58 22 63 14 72 11C69 18 72 24 68 34Z|#d9b97c x1.4 M60 25L68.5 27M63 19L69 20|#ff8a4c M46 30L50 18L54 30Z"]
  };
  // the three bodies: shoulders, ears, head, features, mouth, nose, brows
  const smile = "#7c2733 M43 67C47 68 53 68 57 67C56.6 72 53.5 74.4 50 74.4C46.5 74.4 43.4 72 43 67Z|w M44.3 67.4C48 68.2 52 68.2 55.7 67.4L55 69.7C52 70.4 48 70.4 45 69.7Z";
  const neck = "t x M50 68L57.5 68L58.5 84L60 87L50 92", whites = "w x e 58.7 54.5 4.5 4.8|";
  const body = {
    boy: [neck + "|#5d74a8 x M50 91C55 90.5 58 88 59 84.5C67 86 73 87.5 78 91C84 95 87 99 88 106L50 106|#465a87 x2.4 M50 91.5C55.5 91 58.5 88.5 59.5 84.5", "S xo 70 56 5|t xo 70.6 56.3 2.4", "S x M50 28.5C64 28.5 70.5 38 70.3 51C70 62 68 67 63.5 72C59 76.8 55 78.5 50 78.5", whites + eyes + blush, smile, "t2.2 M47.8 61.3Q50 63.6 52.2 61.3", "B x2.9 M54.2 46.8C57 45 61 45 64.2 47.2"],
    girl: ["t x M50 68L56 68L57 84L64 87.5L50 100|S x M50 84L57 85.5L66 88L58 97L50 99|#a06fb8 x M50 98C57 97 62 93 64.5 86.5C73 88 79 91 83 96C86 99 87 102 88 106L50 106|#7f5396 x2 M50 98C57 97 62 93 64.5 86.5", "S xo 69.4 56 4.4|t xo 70 56.3 2.1|g xo 70.3 62 1.5", "S x M50 28.5C63.5 28.5 69.8 38 69.8 50C69.8 63 61 78.5 50 78.5", whites + eyes + "|k x1.7 M53.8 52.4C55.5 49 61 48.3 63.6 52L66.8 50.2" + blush.replace(".19", ".27"), "#c23f57 M44.2 67C47 68 53 68 55.8 67C55 71.8 52.6 73.6 50 73.6C47.4 73.6 45 71.8 44.2 67Z|w M45.6 67.5C48.5 68.2 51.5 68.2 54.4 67.5L53.8 69.4C51 70 49 70 46.2 69.4Z", "t2 M48.3 61.5Q50 63.2 51.7 61.5", "B x2 M54.4 45.8C57.5 43.6 61.5 43.8 64.4 46.2"],
    vedant: ["t x M50 68L56 68L57 86L50 92|#8a6238 x M50 90C56 89 59 86.5 61 83.5C71 86 82 92 86 106L50 106|#5f8f3c x M50 95L55 88L61 97L66 86L73 97L76 88L85 100C79 92 70 85 60 82C57 86 54 88 50 88.5|#e8c65a o 50 93 2.3", "S x M67 46C75 40 84 37 95 33C95 46 86 60 69 64Z|t x M71 51C77 46 83 43 90 39.5C88 48 81 56 71 60Z|g x2/.95 M80.5 55.5C83 57.5 82.5 61 79.5 60.8", "S x M50 28.5C63 28.5 70 36 71.5 47C73.5 55 73 63 68 69C62.5 75.5 56 79.5 50 79.5", "#fff8d8 x e 59 54 5.7 6|k xo 58.2 54.6 3.9|w o 42.6 52.8 1.4 59.2 52.8 1.4|t xo 67.5 61 .8 65.5 59.6 .7" + blush.replace("64.5 62.5", "66.5 65"), "#4b1c2a M35.5 66.5C43 71 57 71 64.5 66.5C64 74.5 57.5 77.6 50 77.6C42.5 77.6 36 74.5 35.5 66.5Z|w M37.4 68.6C45 71.8 55 71.8 62.6 68.6C61.8 71.6 60.4 73.4 58.4 74.6L55.4 72.9L54.4 75.4C51.5 75.8 48 75.8 45.4 75.4C42.8 75 39 73.2 37.4 68.6Z|#4b1c2a.9 M44.2 71L44.6 75M50 71.5L50 75.6M55.4 71L55 74|t x1.7 M63 64.8C65 65.2 66.2 66.4 66 68.2", "t M46.6 51.5C48.4 49.6 51.6 49.6 53.4 51.5C54 55 59 57.6 59 63C59 68.2 54.8 70.8 50 70.8C45.2 70.8 41 68.2 41 63C41 57.6 46 55 46.6 51.5Z|n M47.6 52C49 50.6 51 50.6 52.4 52C53 56 57.6 58 57.6 62.6C57.6 67 54 69.2 50 69.2C46 69.2 42.4 67 42.4 62.6C42.4 58 47 56 47.6 52Z|w/.6 e 47 61 1.9 2.4|t1.3 M53 66.4C54.8 65.8 55.6 64.4 55.4 63", "B3 M53.5 45.2C57 42.4 62 41.8 66 44.2M46.5 47.4C43 44.8 38.5 44.4 34.5 46.4"]
  };

  let n = 0, U = "", defs = {};
  const own = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const q = rgb(b); return "#" + rgb(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const dk = (h, t) => mix(h, "#0a0618", t), lt = (h, t) => mix(h, "#ffffff", t);
  const r1 = v => +v.toFixed(1);
  const flip = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => r1(100 - x) + " " + y);
  const grad = h => { defs[h] = defs[h] || U + "g" + Object.keys(defs).length; return `url(#${defs[h]})`; };
  const star = (x, y, r) => { let s = ""; for (let i = 0; i < 10; i++) { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .52 : r; s += (i ? "L" : "M") + r1(x + q * Math.cos(a)) + " " + r1(y + q * Math.sin(a)); } return s + "Z"; };

  // draw layers with a palette
  function art(s, c, skin, brow) {
    if (!s) return "";
    const pal = { d: dk(c, .27), D: dk(c, .5), l: lt(c, .3), L: lt(c, .66), w: "#ffffff", k: "#1e1c26", g: "#ffc93d", t: skin && (goblin.includes(skin) ? mix(skin, "#123028", .32) : mix(skin, "#6b1a20", .24)), B: brow, n: skin && lt(skin, .2) };
    return s.split("|").map(y => {
      const m = /^(c@)?(#[\da-f]{6}|#[\da-f]{3}|[a-zA-Z]) ?(x?)([\d.]*)(?:\/([\d.]+))? ?(x?) ?([\s\S]*)$/.exec(y);
      if (!m) return "";
      const [, soft, key, x1, w, op, x2, b] = m, x = x1 || x2, h = key[0] === "#" ? key : key === "c" ? c : key === "S" ? skin : pal[key];
      const paint = !w && (soft || key === "c" || key === "S" || key === "n") ? grad(h) : h;
      const at = (w ? `fill="none" stroke="${paint}" stroke-width="${w}"` : `fill="${paint}"`) + (op ? ` opacity="${op}"` : "");
      if (b[0] === "M") return `<path d="${x ? b + flip(b) : b}" ${at}/>`;
      const v = b.slice(1).trim().split(" ").map(Number), step = b[0] === "e" ? 4 : 3;
      let o = "";
      for (let i = 0; i < v.length; i += step) for (const X of x && v[i] !== 50 ? [v[i], r1(100 - v[i])] : [v[i]]) {
        const Y = v[i + 1], r = v[i + 2];
        if (b[0] === "o") o += `<circle cx="${X}" cy="${Y}" r="${r}" ${at}/>`;
        else if (b[0] === "e") o += `<ellipse cx="${X}" cy="${Y}" rx="${r}" ry="${v[i + 3]}" ${at}/>`;
        else if (b[0] === "*") o += `<path d="${star(X, Y, r)}" ${at} stroke="${h}" stroke-width="${r1(r * .22)}"/>`;
        else for (let k = 0; k < 6; k++) o += k < 5 ? `<circle cx="${r1(X + r * .6 * Math.sin(k * 1.257))}" cy="${r1(Y - r * .6 * Math.cos(k * 1.257))}" r="${r1(r * .5)}" fill="${k % 2 ? c : lt(c, .16)}"/>` : `<circle cx="${X}" cy="${Y}" r="${r1(r * .36)}" fill="${pal.g}"/>`;
      }
      return o;
    }).join("");
  }
  const open = () => { U = "av" + (++n).toString(36); defs = {}; rim = ""; };
  let rim = "";
  const wrap = (s, extra) => {
    const g = Object.keys(defs).map(h => `<linearGradient id="${defs[h]}" x1=".3" y1="0" x2=".7" y2="1"><stop stop-color="${lt(h, .16)}"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${dk(h, .15)}"/></linearGradient>`).join("");
    return `<svg class="avs" viewBox="0 0 100 100" aria-hidden="true"${rim} stroke-linecap="round" stroke-linejoin="round"><defs>${g}${extra || ""}</defs>${s}</svg>`;
  };
  const zoom = (s, y, k, x) => `<g transform="translate(50 50) scale(${k}) translate(${-(x || 50)} ${-y})">${s}</g>`;
  const idx = (v, max, def) => { v = typeof v === "number" || typeof v === "string" && v !== "" ? +v : NaN; return v >= 0 && v <= max && v % 1 === 0 ? v : def; };
  // "id.colour" -> [definition, colour]
  const pick = (o, v, hc) => {
    const a = typeof v === "string" ? v.split(".") : [], id = a[0];
    return own(o, id) ? [o[id], colors[o[id][1] ? idx(a[1], 11, 0) : hc || 0]] : null;
  };

  function bust(L) {
    const b = own(body, L.b) ? L.b : "boy", B = body[b], skin = (b === "vedant" ? goblin : skins)[idx(L.s, 7, b === "vedant" ? 1 : 2)];
    const hc = idx(L.hc, 11, 0), H = pick(hat, L.hat), E = pick(eye, L.eye), C = own(ch, L.ch) ? ch[L.ch] : null;
    const h = pick(hair, L.h, hc) || [hair[{ girl: "long", vedant: "none" }[b] || "short"], colors[hc]], f = pick(beard, L.f, hc) || [[], colors[0]];
    const cover = H && (H[0][2] < 2 || h[0] === hair.mohawk || h[0] === hair.manbun) ? H[0][2] : 0, hatc = H && H[1];
    const clip = (s, i) => cover && s ? `<g clip-path="url(#${U}${i})">${s}</g>` : s;
    const low = "C82 37 92 42 100 52V100H0V52C8 42 18 37 28 36Z", mid = "M0 100V26H100V100Z";
    const cp = cover ? `<clipPath id="${U}c"><path d="${cover === 1 ? "M0 100V68C14 60 24 50 28 38H72C76 50 86 60 100 68V100Z" : mid}"/></clipPath><clipPath id="${U}b"><path d="${cover === 1 ? "M28 36H72" + low : mid}"/></clipPath>` : "";
    const hatBack = H ? art(H[0][6], hatc) : "", front = (E ? art(E[0][2], E[1]) : "") + (H ? art(H[0][5], hatc) : ""), p = (s, c) => art(s, c || skin, skin);
    if (C) return [hatBack + (H ? "" : p(C[4])) + p(C[2]) + p(C[3]) + front, cp];
    const brow = h[0] === hair.none ? "#3a2a26" : dk(h[1], .35);
    return [hatBack + clip(p(h[0][2], h[1]), "b") + p(B[0]) + p(B[1]) + p(B[2]) + p(B[3]) + art(B[6], skin, skin, brow)
      + p(f[0][2], f[1]) + p(B[4]) + p(B[5]) + (b === "vedant" && f[0][3] ? `<g transform="translate(-7 -6) scale(1.14)">${p(f[0][3], f[1])}</g>` : p(f[0][3], f[1])) + clip(p(h[0][3], h[1]), "c") + front, cp];
  }

  function svg(look) {
    open();
    const [s, cp] = bust(look && typeof look === "object" ? look : {});
    return wrap('<circle cx="50" cy="50" r="50" fill="#8c8c9c" opacity=".2"/>' + s, cp);
  }

  const kinds = { hat, eye, hair, beard, ch };
  const items = { hat: {}, eye: {}, hair: {}, beard: {}, ch: {}, aura: {}, fx: {}, pass: { pass: ["Golden Pass", 5] } };
  for (const k in kinds) for (const i in kinds[k]) if (kinds[k][i][1]) items[k][i] = kinds[k][i].slice(0, 2);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  Object.keys(auras).forEach((k, i) => items.aura[k] = [cap(k) + " aura", [1, 1, 1, 2, 1, 2, 2, 1, 1, 1, 2, 3, 4, 4][i]]);
  ["wave", "bounce", "pulse", "shine", "rainbow", "glitch", "float", "flicker"].forEach((k, i) => items.fx[k] = [cap(k) + " name", [1, 1, 1, 2, 4, 3, 1, 2][i]]);

  function item(kind, id, colour) {
    if (!own(items, kind) || !own(items[kind], id) && !(kind === "hat" && id === "bday")) return "";
    open();
    const c = colors[idx(colour, 11, 0)], T = own(kinds, kind) && kinds[kind][id], grey = "#c3c6d3";
    if (kind === "ch" || id === "chef" || id === "visor" || id === "white" || own(kinds, kind) && (c === colors[0] || c === colors[3])) rim = ' style="filter:drop-shadow(0 0 1px rgba(128,128,145,.9))"';
    if (kind === "hat") return wrap(zoom(art(T[6], c) + art(T[5], c), T[3], T[4], { backcap: 58, bandana: 58, beret: 52, bunnyears: 45 }[id]));
    if (kind === "eye") return wrap(zoom(art(T[2], c), ...(id === "monocle" ? [68, 1.9, 63] : [55, 1.95])));
    if (kind === "ch") return wrap(`<g clip-path="url(#${U}o)">${bust({ ch: id, s: 2 })[0]}</g>`, `<clipPath id="${U}o"><circle cx="50" cy="50" r="50"/></clipPath>`);
    if (kind === "hair" || kind === "beard") {
      const m = art((neck + "|" + body.boy[1] + "|" + body.boy[2]).replace(/t x/g, "d x"), grey, grey);
      return wrap(kind === "hair" ? zoom(art(T[2], c) + m + art(T[3], c), 47, 1.12) : zoom(m + art(T[2], c) + art(T[3], c), 62, 1.3));
    }
    if (kind === "fx") return wrap(`<text class="fxt" x="50" y="66" text-anchor="middle" font-size="50" font-weight="800" fill="currentColor">Aa</text>`);
    if (kind === "aura") {
      const a = auras[id], seg = { rainbow: RB, ember: ["#ffb02e", "#ff5a1f", "#d9260f", "#ff5a1f", "#ffb02e", "#ff5a1f", "#d9260f", "#ff5a1f"], void: ["#8f52ff", "#2a0f57", "#6a2fd6", "#1c0a3b", "#8f52ff", "#2a0f57", "#6a2fd6", "#1c0a3b"] }[id];
      const P = t => r1(50 + 33 * Math.sin(t)) + " " + r1(50 - 33 * Math.cos(t));
      let g = seg ? "" : `<circle cx="50" cy="50" r="33" stroke="${a}"/>`;
      for (let i = 0; seg && i < 56; i++) { const p = i / 56 * seg.length, q = Math.floor(p), t = i / 56 * 6.2832; g += `<path d="M${P(t)}A33 33 0 0 1 ${P(t + .125)}" stroke="${mix(seg[q], seg[(q + 1) % seg.length], p - q)}"/>`; }
      return wrap([[30, .05], [25, .06], [20.5, .08], [16.5, .1], [13, .14], [9.5, .22], [5.5, 1]].map(([w, o]) => `<use href="#${U}a" stroke-width="${w}" opacity="${o}"/>`).join("") + `<circle cx="50" cy="50" r="33" fill="none" stroke="#fff" stroke-width="1.4" opacity="${id === "void" ? .3 : .7}"/>`, `<g id="${U}a" fill="none" stroke-linecap="butt">${g}</g>`);
    }
    // the Golden Pass
    const rays = Array.from({ length: 12 }, (_, i) => `<path d="M50 50L46 20L54 20Z" transform="rotate(${i * 30} 50 50)"/>`).join("");
    const T0 = "M13 27H87Q92 27 92 32V41A9 9 0 0 0 92 59V68Q92 73 87 73H13Q8 73 8 68V59A9 9 0 0 0 8 41V32Q8 27 13 27Z";
    return wrap(`<g transform="rotate(-10 50 50)"><path d="${T0}" fill="#7a4a06" transform="translate(0 3)"/><path d="${T0}" fill="url(#${U}p)"/><g clip-path="url(#${U}t)"><g fill="#fff6cf" opacity=".28">${rays}</g><path d="M20 20L34 20L16 80L2 80ZM40 20L44 20L26 80L22 80Z" fill="#fff" opacity=".4"/></g><path d="M16 32H84V39A13 13 0 0 0 84 61V68H16V61A13 13 0 0 0 16 39Z" fill="none" stroke="#8f5a08" stroke-width="1.3" opacity=".75"/><circle cx="50" cy="50" r="15.5" fill="#a96c0c"/><circle cx="50" cy="49.2" r="14.6" fill="url(#${U}p)" stroke="#fff3bd" stroke-width="1.2"/><path d="${star(50, 49.6, 9)}" fill="#8f5a08" stroke="#8f5a08" stroke-width="2"/><path d="${star(50, 48.8, 8.4)}" fill="#fffbe6" stroke="#fffbe6" stroke-width="1.4"/><path d="${star(26, 50, 3.4) + star(74, 50, 3.4)}" fill="#8f5a08"/></g><path d="M80 14Q81 21 88 22Q81 23 80 30Q79 23 72 22Q79 21 80 14ZM18 70Q18.8 75 24 76Q18.8 77 18 82Q17.2 77 12 76Q17.2 75 18 70Z" fill="#fffbe6"/>`,
      `<linearGradient id="${U}p" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0a6"/><stop offset=".3" stop-color="#ffcf45"/><stop offset=".55" stop-color="#e79a17"/><stop offset=".75" stop-color="#ffdd6b"/><stop offset="1" stop-color="#c97d0c"/></linearGradient><clipPath id="${U}t"><path d="${T0}"/></clipPath>`);
  }

  const aura = id => own(auras, id) ? id === "rainbow" ? grads.rainbow : auras[id] : "";
  const auraVars = id => own(auras, id) ? `--au:${auras[id]};--ag:${own(grads, id) ? grads[id] : auras[id]}` : "";
  return { colors, skins, goblin, free: { hair: ["none", "short", "buzz", "side", "curly", "messy", "bob", "long", "pony"], beard: ["none", "stubble", "moustache", "goatee", "full"] }, items, svg, item, aura, auraVars };
})();
