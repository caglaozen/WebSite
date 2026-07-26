import { MenuSection, validateMenu } from '../model/Menu';

/**
 * The EMBER menu. Naming follows the Istanbul smash-burger convention: English item
 * names, Turkish ingredient descriptions, TL prices. Editing the menu = editing this
 * file only; the overlay renders whatever is here.
 */
export const MENU: MenuSection[] = [
  {
    id: 'burgers',
    title: 'Burgers',
    items: [
      {
        id: 'ember-single',
        name: 'EMBER SINGLE',
        description: '120g dana smash köfte, cheddar, kornişon turşu, ember sos, brioche ekmek',
        priceTl: 320,
      },
      {
        id: 'ember-double',
        name: 'EMBER DOUBLE',
        description: '2×120g dana smash köfte, çift cheddar, kornişon turşu, ember sos',
        priceTl: 420,
        isSignature: true,
      },
      {
        id: 'triple-threat',
        name: 'TRIPLE THREAT',
        description: '3×120g dana smash köfte, üç kat cheddar, karamelize soğan',
        priceTl: 520,
      },
      {
        id: 'truffle-ember',
        name: 'TRUFFLE EMBER',
        description: '2×120g dana smash köfte, trüf mayonez, kuş üzümlü karamelize soğan',
        priceTl: 470,
      },
      {
        id: 'hot-charcoal',
        name: 'HOT CHARCOAL',
        description: '2×120g dana smash köfte, jalapeño, isli acı sos, göbek marul',
        priceTl: 450,
      },
    ],
  },
  {
    id: 'sides',
    title: 'Sides',
    items: [
      {
        id: 'smash-fries',
        name: 'SMASH FRIES',
        description: 'Çıtır parmak patates, deniz tuzu',
        priceTl: 140,
      },
      {
        id: 'loaded-fries',
        name: 'LOADED FRIES',
        description: 'Cheddar sos, jalapeño, isli sos, çıtır soğan',
        priceTl: 230,
      },
      {
        id: 'onion-rings',
        name: 'ONION RINGS',
        description: 'Pale ale hamurlu soğan halkası, ranch sos',
        priceTl: 170,
      },
    ],
  },
  {
    id: 'sauces',
    title: 'Sauces',
    items: [
      { id: 'ember-sauce', name: 'EMBER SAUCE', description: 'İmza sosumuz — isli, hafif acı', priceTl: 40 },
      { id: 'truffle-mayo', name: 'TRUFFLE MAYO', description: 'Trüf yağlı mayonez', priceTl: 45 },
      { id: 'smoked-ketchup', name: 'SMOKED KETCHUP', description: 'Odun isinde dinlendirilmiş ketçap', priceTl: 35 },
      { id: 'garlic-ranch', name: 'GARLIC RANCH', description: 'Sarımsaklı ranch', priceTl: 40 },
    ],
  },
  {
    id: 'drinks',
    title: 'Drinks',
    items: [
      { id: 'ayran', name: 'AYRAN', description: 'Yayık ayranı', priceTl: 60 },
      { id: 'lemonade', name: 'HOMEMADE LEMONADE', description: 'Günlük ev limonatası, nane', priceTl: 95 },
      { id: 'cola', name: 'COLA', description: 'Kutu, soğuk', priceTl: 80 },
      { id: 'sparkling', name: 'SPARKLING WATER', description: 'Doğal maden suyu', priceTl: 55 },
    ],
  },
];

validateMenu(MENU);
