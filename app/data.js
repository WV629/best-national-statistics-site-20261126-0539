// data.js — the atlas itself: every country, every indicator, and the
// helpers the views use to read them. All figures are the 2024 values
// from data-a/b/c.js unless a view asks for a series year.
import { COUNTRIES_A } from './data-a.js';
import { COUNTRIES_B } from './data-b.js';
import { COUNTRIES_C } from './data-c.js';

export const COUNTRIES = [...COUNTRIES_A, ...COUNTRIES_B, ...COUNTRIES_C];
export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
export const LATEST_YEAR = 2024;

export const REGIONS = [
  'North America', 'South America', 'Western Europe', 'Northern Europe',
  'Southern Europe', 'Central Europe', 'East Asia', 'South Asia',
  'Southeast Asia', 'Western Asia', 'North Africa', 'West Africa', 'East Africa', 'Oceania',
];

// One entry per indicator the atlas tracks. `key` is the field on a country
// record; `series` names the 2015–2024 series when one exists; `format`
// picks how values print; `higher` says whether a bigger number is better
// (used only for the "leaders" lists, never for ranking a country).
export const INDICATORS = [
  { key: 'pop', label: 'Population', unit: 'million people', short: 'Population', format: 'millions', series: 'popSeries', higher: null, about: 'People living in the country at mid-year, UN World Population Prospects 2024.' },
  { key: 'gdp', label: 'Gross domestic product', unit: 'US$ billion', short: 'GDP', format: 'billions', series: null, higher: null, about: 'The market value of all goods and services produced in a year, in current US dollars. IMF World Economic Outlook, October 2025.' },
  { key: 'gdppc', label: 'GDP per capita', unit: 'US$', short: 'GDP per capita', format: 'dollars', series: 'gdppcSeries', higher: true, about: 'GDP divided by population — the roughest single measure of average income. IMF World Economic Outlook, October 2025.' },
  { key: 'life', label: 'Life expectancy at birth', unit: 'years', short: 'Life expectancy', format: 'years', series: 'lifeSeries', higher: true, about: 'How long a newborn would live if today’s death rates held for their whole life. World Bank / UN World Population Prospects 2024.' },
  { key: 'unemp', label: 'Unemployment rate', unit: '% of labour force', short: 'Unemployment', format: 'percent', series: 'unempSeries', higher: false, about: 'Share of the labour force without work but available for and seeking it. ILO modelled estimates, 2024. Nigeria’s series breaks in 2023: its statistics office changed method.' },
  { key: 'infl', label: 'Inflation (consumer prices)', unit: '% per year', short: 'Inflation', format: 'percent', series: null, higher: false, about: 'Annual change in consumer prices. IMF World Economic Outlook, October 2025.' },
  { key: 'co2', label: 'CO2 emissions per capita', unit: 'tonnes per person', short: 'CO2 per capita', format: 'tonnes', series: null, higher: false, about: 'Carbon dioxide from burning fossil fuels and making cement, per person. Global Carbon Budget / Our World in Data, 2023.' },
  { key: 'internet', label: 'People using the internet', unit: '% of population', short: 'Internet users', format: 'percent', series: null, higher: true, about: 'Share of people who used the internet in the last three months. ITU / World Bank, 2023–24.' },
  { key: 'medianAge', label: 'Median age', unit: 'years', short: 'Median age', format: 'years', series: null, higher: null, about: 'The age that splits the population in half — half older, half younger. UN World Population Prospects 2024.' },
  { key: 'urban', label: 'Urban population', unit: '% of population', short: 'Urban share', format: 'percent', series: null, higher: null, about: 'Share of people living in urban areas, as each country defines them. UN World Urbanization Prospects.' },
  { key: 'fertility', label: 'Fertility rate', unit: 'children per woman', short: 'Fertility', format: 'decimal', series: null, higher: null, about: 'Children the average woman would have over her lifetime at today’s birth rates. UN World Population Prospects 2024.' },
  { key: 'hdi', label: 'Human Development Index', unit: '0–1 scale', short: 'HDI', format: 'hdi', series: null, higher: true, about: 'UNDP’s composite of health, schooling and income. Human Development Report 2023/24.' },
];

export function countryByCode(code) {
  return COUNTRIES.find((c) => c.code === code) || null;
}

export function indicatorByKey(key) {
  return INDICATORS.find((i) => i.key === key) || INDICATORS[0];
}

export function countriesByRegion(region) {
  return COUNTRIES.filter((c) => c.region === region);
}

export function rankOf(code, key) {
  const sorted = [...COUNTRIES].sort((a, b) => b[key] - a[key]);
  return sorted.findIndex((c) => c.code === code) + 1;
}

export function leaders(key, n = 5, lowest = false) {
  const sorted = [...COUNTRIES].sort((a, b) => (lowest ? a[key] - b[key] : b[key] - a[key]));
  return sorted.slice(0, n);
}

export function worldTotal(key) {
  return COUNTRIES.reduce((sum, c) => sum + (c[key] || 0), 0);
}

export function fmt(value, format) {
  if (value == null || Number.isNaN(value)) return '—';
  switch (format) {
    case 'millions': return `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}m`;
    case 'billions': return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}bn`;
    case 'dollars': return `$${Math.round(value).toLocaleString('en-US')}`;
    case 'years': return `${value.toFixed(1)} yrs`;
    case 'percent': return `${value.toFixed(1)}%`;
    case 'tonnes': return `${value.toFixed(1)} t`;
    case 'decimal': return value.toFixed(1);
    case 'hdi': return value.toFixed(3);
    default: return String(value);
  }
}

export function fmtFull(value, format) {
  if (value == null || Number.isNaN(value)) return '—';
  switch (format) {
    case 'millions': return `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })} million`;
    case 'billions': return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })} billion`;
    case 'dollars': return `$${Math.round(value).toLocaleString('en-US')}`;
    case 'years': return `${value.toFixed(1)} years`;
    case 'percent': return `${value.toFixed(1)}%`;
    case 'tonnes': return `${value.toFixed(1)} tonnes`;
    case 'decimal': return value.toFixed(1);
    case 'hdi': return value.toFixed(3);
    default: return String(value);
  }
}

// Change between the first and last year of a series, in percent.
export function seriesChange(series) {
  if (!series || series.length < 2) return null;
  const first = series[0];
  const last = series[series.length - 1];
  if (!first) return null;
  return ((last - first) / first) * 100;
}
