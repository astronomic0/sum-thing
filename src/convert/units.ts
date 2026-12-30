// Every unit, and the maths between them.

export const CATEGORIES = ['Length', 'Weight', 'Temperature', 'Volume', 'Area', 'Speed', 'Time', 'Data', 'Currency'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Unit {
  id: string;
  name: string;
  category: Category;
  /** How many of the category's base unit one of these is. */
  size: number;
  /** Added before scaling, for temperatures. */
  offset: number;
  /** Ways of typing it, besides the id and name. */
  aliases: string[];
}

const make = (category: Category) => (id: string, name: string, size: number, aliases = '', offset = 0): Unit => ({
  id, name, category, size, offset, aliases: aliases ? aliases.split(',') : [],
});

const length = make('Length'); // metres
const weight = make('Weight'); // kilograms
const temperature = make('Temperature'); // kelvin
const volume = make('Volume'); // litres
const area = make('Area'); // square metres
const speed = make('Speed'); // metres a second
const time = make('Time'); // seconds
const data = make('Data'); // bytes

const INCH = 0.0254;
const FOOT = 0.3048;
const MILE = 1609.344;
const GALLON = 3.785411784;

const MEASURES: Unit[] = [
  length('mm', 'millimetres', 0.001, 'millimeter,millimeters,millimetre'),
  length('cm', 'centimetres', 0.01, 'centimeter,centimeters,centimetre'),
  length('m', 'metres', 1, 'meter,meters,metre'),
  length('km', 'kilometres', 1000, 'kilometer,kilometers,kilometre,kms'),
  length('in', 'inches', INCH, 'inch,"'),
  length('ft', 'feet', FOOT, "foot,'"),
  length('yd', 'yards', 0.9144, 'yard,yds'),
  length('mi', 'miles', MILE, 'mile'),
  length('nmi', 'nautical miles', 1852, 'nautical mile'),

  weight('mg', 'milligrams', 1e-6, 'milligram'),
  weight('g', 'grams', 0.001, 'gram'),
  weight('kg', 'kilograms', 1, 'kilogram,kgs,kilo,kilos'),
  weight('t', 'tonnes', 1000, 'tonne,metric ton,metric tons'),
  weight('oz', 'ounces', 0.028349523125, 'ounce'),
  weight('lb', 'pounds', 0.45359237, 'pound,lbs'),
  weight('st', 'stone', 6.35029318, 'stones'),
  weight('ton', 'US tons', 907.18474, 'US ton,tons'),

  temperature('°C', 'Celsius', 1, 'C,celsius,degC', 273.15),
  temperature('°F', 'Fahrenheit', 5 / 9, 'F,fahrenheit,degF', 459.67),
  temperature('K', 'Kelvin', 1, 'kelvin'),

  volume('mL', 'millilitres', 0.001, 'milliliter,milliliters,millilitre'),
  volume('L', 'litres', 1, 'liter,liters,litre'),
  volume('m³', 'cubic metres', 1000, 'm3,cubic meter,cubic meters,cubic metre'),
  volume('tsp', 'teaspoons', GALLON / 768, 'teaspoon'),
  volume('tbsp', 'tablespoons', GALLON / 256, 'tablespoon'),
  volume('fl oz', 'fluid ounces', GALLON / 128, 'floz,fluid ounce'),
  volume('cup', 'cups', GALLON / 16),
  volume('pt', 'pints', GALLON / 8, 'pint'),
  volume('qt', 'quarts', GALLON / 4, 'quart'),
  volume('gal', 'gallons', GALLON, 'gallon'),
  volume('imp gal', 'imperial gallons', 4.54609, 'imperial gallon'),

  area('cm²', 'square centimetres', 1e-4, 'cm2,sq cm'),
  area('m²', 'square metres', 1, 'm2,sq m,square meters'),
  area('km²', 'square kilometres', 1e6, 'km2,sq km,square kilometers'),
  area('in²', 'square inches', INCH ** 2, 'in2,sq in'),
  area('ft²', 'square feet', FOOT ** 2, 'ft2,sq ft,sqft,square foot'),
  area('yd²', 'square yards', 0.9144 ** 2, 'yd2,sq yd'),
  area('ac', 'acres', 4046.8564224, 'acre'),
  area('ha', 'hectares', 10000, 'hectare'),
  area('mi²', 'square miles', MILE ** 2, 'mi2,sq mi,square mile'),

  speed('m/s', 'metres a second', 1, 'mps'),
  speed('km/h', 'kilometres an hour', 1 / 3.6, 'kmh,kph'),
  speed('mph', 'miles an hour', MILE / 3600, 'mi/h'),
  speed('kn', 'knots', 1852 / 3600, 'knot,kt,kts'),
  speed('ft/s', 'feet a second', FOOT, 'fps'),

  time('ms', 'milliseconds', 0.001, 'millisecond'),
  time('s', 'seconds', 1, 'second,sec,secs'),
  time('min', 'minutes', 60, 'minute,mins'),
  time('h', 'hours', 3600, 'hour,hr,hrs'),
  time('d', 'days', 86400, 'day'),
  time('wk', 'weeks', 604800, 'week,wks'),
  // Averages over the calendar's 400-year cycle.
  time('mo', 'months', 2629746, 'month'),
  time('yr', 'years', 31556952, 'year,yrs,y'),

  data('bit', 'bits', 0.125),
  data('B', 'bytes', 1, 'byte'),
  data('kB', 'kilobytes', 1e3, 'kilobyte'),
  data('MB', 'megabytes', 1e6, 'megabyte'),
  data('GB', 'gigabytes', 1e9, 'gigabyte'),
  data('TB', 'terabytes', 1e12, 'terabyte'),
  data('KiB', 'kibibytes', 1024, 'kibibyte'),
  data('MiB', 'mebibytes', 1024 ** 2, 'mebibyte'),
  data('GiB', 'gibibytes', 1024 ** 3, 'gibibyte'),
  data('TiB', 'tebibytes', 1024 ** 4, 'tebibyte'),
  data('kbit', 'kilobits', 125, 'kilobit,kb'),
  data('Mbit', 'megabits', 125e3, 'megabit,Mb'),
  data('Gbit', 'gigabits', 125e6, 'gigabit,Gb'),
];

// What people call the common ones. "Pounds" stays a weight.
const MONEY: Record<string, string> = {
  USD: '$,dollar,dollars,US dollar,US dollars',
  EUR: '€,euro,euros',
  GBP: '£,pound sterling,sterling',
  JPY: '¥,yen',
  INR: '₹,rupee,rupees',
};

const names = new Intl.DisplayNames(['en'], { type: 'currency' });
// The size of a currency depends on the day's rates, so it is filled in later (see `priced`).
const CURRENCIES = Intl.supportedValuesOf('currency').map((code) => make('Currency')(code, names.of(code) ?? code, Number.NaN, MONEY[code] ?? ''));

export const UNITS: Unit[] = [...MEASURES, ...CURRENCIES];

/** A currency with its size set from its units to the dollar; other units as they are. */
export const priced = (u: Unit, perDollar: number | undefined): Unit => (u.category === 'Currency' ? { ...u, size: 1 / (perDollar ?? Number.NaN) } : u);

/** Money to the currency's own decimal places; small amounts keep enough digits to mean something. */
export function roundMoney(value: number, code: string): number {
  const places = new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits ?? 2;
  return Math.abs(value) < 1 ? Number(value.toPrecision(4)) : Number(value.toFixed(places));
}

export const unit = (id: string) => UNITS.find((u) => u.id === id);
export const unitsIn = (category: Category) => UNITS.filter((u) => u.category === category);

const spellings = (u: Unit) => [u.id, u.name, ...u.aliases];

/** Exact case first, so Mb is megabits; otherwise any case, where bytes win over bits. */
export function findUnit(text: string): Unit | undefined {
  const wanted = text.trim().replace(/\s+/g, ' ').replace(/^°\s*/, '°');
  const lower = wanted.toLowerCase();
  return UNITS.find((u) => spellings(u).includes(wanted)) ?? UNITS.find((u) => spellings(u).some((s) => s.toLowerCase() === lower));
}

export function convert(value: number, from: Unit, to: Unit): number {
  if (from === to) return value;
  const result = ((value + from.offset) * from.size) / to.size - to.offset;
  // Temperatures that should land on zero miss by a hair, as in 32 °F.
  if (to.category === 'Temperature' && Math.abs(result) < 1e-9) return 0;
  return result === 0 ? 0 : Number(result.toPrecision(12));
}
