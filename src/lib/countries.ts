export interface CountryDialOption {
  isoCode: string;
  name: string;
  dialCode: string;
  flag: string;
}

export const KONVA_COUNTRIES: CountryDialOption[] = [
  { isoCode: 'ZM', name: 'Zambia', dialCode: '+260', flag: 'ZM' },
  { isoCode: 'ZA', name: 'South Africa', dialCode: '+27', flag: 'ZA' },
  { isoCode: 'US', name: 'United States', dialCode: '+1', flag: 'US' },
  { isoCode: 'GB', name: 'United Kingdom', dialCode: '+44', flag: 'GB' },
  { isoCode: 'NG', name: 'Nigeria', dialCode: '+234', flag: 'NG' },
  { isoCode: 'IN', name: 'India', dialCode: '+91', flag: 'IN' },
  { isoCode: 'KE', name: 'Kenya', dialCode: '+254', flag: 'KE' },
  { isoCode: 'GH', name: 'Ghana', dialCode: '+233', flag: 'GH' },
  { isoCode: 'ZW', name: 'Zimbabwe', dialCode: '+263', flag: 'ZW' },
  { isoCode: 'BW', name: 'Botswana', dialCode: '+267', flag: 'BW' },
  { isoCode: 'MW', name: 'Malawi', dialCode: '+265', flag: 'MW' },
  { isoCode: 'TZ', name: 'Tanzania', dialCode: '+255', flag: 'TZ' },
  { isoCode: 'UG', name: 'Uganda', dialCode: '+256', flag: 'UG' },
  { isoCode: 'NA', name: 'Namibia', dialCode: '+264', flag: 'NA' },
  { isoCode: 'CA', name: 'Canada', dialCode: '+1', flag: 'CA' },
  { isoCode: 'AU', name: 'Australia', dialCode: '+61', flag: 'AU' },
  { isoCode: 'DE', name: 'Germany', dialCode: '+49', flag: 'DE' },
  { isoCode: 'FR', name: 'France', dialCode: '+33', flag: 'FR' },
  { isoCode: 'BR', name: 'Brazil', dialCode: '+55', flag: 'BR' },
  { isoCode: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: 'AE' },
];
