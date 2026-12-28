/**
 * Locations shown to customers. The only place to edit when a host is added or removed in the
 * panel: the page draws whatever is listed here, it does not read the panel by itself.
 * Last checked against the panel hosts on 2026-12-28.
 */
const COUNTRIES = [
  { code: 'DE', name: 'Германия' },
  { code: 'NL', name: 'Нидерланды' },
  { code: 'FI', name: 'Финляндия' },
  { code: 'SE', name: 'Швеция' },
  { code: 'US', name: 'США' },
] as const;

export interface LocationGroup {
  key: 'smart' | 'bypass' | 'ru';
  title: string;
  hint: string;
  chips: { key: string; name: string; countryCode: string | null }[];
}

const countryChips = (prefix: string) =>
  COUNTRIES.map(({ code, name }) => ({ key: `${prefix}:${code}`, name, countryCode: code }));

const SMART_SQUAD = 'b4528673-bac5-427f-b2e0-6b5e4cf22416';
const BYPASS_SQUAD = 'f1c6f786-0c75-4362-a285-47798e758541';
const RU_ACCESS_SQUAD = '3b54bbba-863e-495e-ab65-6b9b41adf860';

const GROUPS: Record<string, LocationGroup> = {
  [SMART_SQUAD]: {
    key: 'smart',
    title: 'SMART',
    hint: 'для Wi-Fi и ПК',
    chips: countryChips('smart'),
  },
  [BYPASS_SQUAD]: {
    key: 'bypass',
    title: 'Обход БС',
    hint: 'для мобильного интернета, расходует LTE-пакет. В приложении два набора: «Почти все операторы» и «Универсальный»',
    chips: countryChips('bypass'),
  },
  [RU_ACCESS_SQUAD]: {
    key: 'ru',
    title: 'Доступ из-за границы',
    hint: 'российские сервисы, когда вы за рубежом',
    chips: [{ key: 'ru:RU', name: 'Россия', countryCode: 'RU' }],
  },
};

/**
 * Groups for the squads of a subscription, always in the same order. An unknown squad is skipped,
 * not printed: its internal name must never reach a customer.
 */
export function locationGroups(servers: { uuid: string }[]): LocationGroup[] {
  const present = new Set(servers.map((server) => server.uuid.toLowerCase()));
  return Object.entries(GROUPS)
    .filter(([uuid]) => present.has(uuid))
    .map(([, group]) => group);
}
