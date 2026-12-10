import { themeConfig } from "@/config/themes";

type Theme = keyof typeof themeConfig.themes;
type Edition = {
  title: string;
  caption: string;
  author: string;
  file: string;
  license: string;
  focus: string;
};

const cc = (path: string) => `https://creativecommons.org/licenses/${path}/`;

export const editions = {
  tails: {
    title: "At the workbench",
    caption: "In the Fantasy of Flight restoration shop",
    author: "Eric Friedebach",
    file: "Kermit Weeks, Fantasy of Flight aircraft resoration shop.jpg",
    license: cc("by/2.0"),
    focus: "50% 49%",
  },
  gta6: {
    title: "Ocean Drive after dark",
    caption: "Ocean Drive, Miami Beach",
    author: "Gzzz",
    file: "Ocean Drive by night 1.jpg",
    license: cc("by-sa/4.0"),
    focus: "51% 56%",
  },
  spring: {
    title: "The windows are open",
    caption: "Cherry blossoms in Prospect Park",
    author: "Marcheeza",
    file: "April Blossoms - Japanese cherry tree in Prospect Park.jpg",
    license: cc("by-sa/4.0"),
    focus: "48% 49%",
  },
  summer: {
    title: "Out by the water",
    caption: "Along the Bohuslän coast",
    author: "Elesse75",
    file: "Bohuskusten.jpg",
    license: cc("by-sa/4.0"),
    focus: "50% 51%",
  },
  autumn: {
    title: "The long way home",
    caption: "A forest road in autumn",
    author: "Nenad Stojković",
    file: "Forest road in fall.jpg",
    license: cc("by/2.0"),
    focus: "50% 51%",
  },
  winter: {
    title: "Before the sun goes",
    caption: "Evening light over a snowy Finnish forest",
    author: "yrjö jyske",
    file: "The colors of the evening from snowy forest - Finland.jpg",
    license: cc("by/4.0"),
    focus: "50% 52%",
  },
  valentine: {
    title: "A little affection",
    caption: "A Valentine card from the Wellcome Collection",
    author: "Wellcome Library, London",
    file: "Valentines Card Wellcome L0043882.jpg",
    license: cc("by/4.0"),
    focus: "50% 50%",
  },
  "lunar-new-year": {
    title: "Under the lanterns",
    caption: "Lanterns in Chinatown, Singapore",
    author: "Fortresseconomist",
    file: "Lanterns in Chinatown, Singapore.jpg",
    license: cc("by-sa/4.0"),
    focus: "50% 30%",
  },
  easter: {
    title: "Made by hand",
    caption: "Traditional Ukrainian pysanky",
    author: "Texasfolklife",
    file: "Pysanky Eggs.jpg",
    license: cc("by-sa/4.0"),
    focus: "50% 49%",
  },
  halloween: {
    title: "After the lights go out",
    caption: "A lit jack-o’-lantern",
    author: "F0i",
    file: "Jack-o'-lantern 2.jpg",
    license: cc("by/4.0"),
    focus: "50% 51%",
  },
  hanukkah: {
    title: "By candlelight",
    caption: "Hanukkah candles",
    author: "Lance Cpl. Michael Thorn",
    file: "Hanukkah candles.jpg",
    license: "https://commons.wikimedia.org/wiki/Template:PD-USGov-Military",
    focus: "50% 44%",
  },
  christmas: {
    title: "A light in the window",
    caption: "A chalet lit for Christmas in Strasbourg",
    author: "Tristan Schmurr",
    file: "Santa's chalet is lit up like a Christmas tree!.jpg",
    license: cc("by/2.0"),
    focus: "50% 49%",
  },
  "new-year": {
    title: "The turn of the year",
    caption: "New Year’s Eve over Sydney Harbour",
    author: "Rob Chandler",
    file: "New Year's Eve on Sydney Harbour.jpg",
    license: cc("by-sa/2.0"),
    focus: "51% 54%",
  },
  diwali: {
    title: "A small flame",
    caption: "A Diwali oil lamp",
    author: "Arne Hückelheim",
    file: "DiwaliOilLamp.JPG",
    license: cc("by-sa/3.0"),
    focus: "50% 51%",
  },
  "eid-al-fitr": {
    title: "Set a place",
    caption: "Ketupat palas wrapped in woven palm leaves",
    author: "Afazman",
    file: "Ketupat Palas 1.jpg",
    license: cc("by-sa/4.0"),
    focus: "50% 50%",
  },
  "eid-al-adha": {
    title: "In good company",
    caption: "Eid al-Adha prayers at Eyüp Sultan Mosque",
    author: "Reza Zanganeh / Mehr News Agency",
    file: "Muslims perform the Eid Al-Adha prayer at Eyup Sultan Mosque 2019-08-11 21.jpg",
    license: cc("by/4.0"),
    focus: "50% 50%",
  },
} as const satisfies Record<Theme, Edition>;

export const editionEntries = Object.entries(editions);
export const editionSource = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;
export const editionLicenseLabel = (license: string) => {
  const match = license.match(/\/licenses\/(by(?:-sa)?)\/([\d.]+)/);
  return match ? `CC ${match[1].toUpperCase()} ${match[2]}` : "Public domain";
};
