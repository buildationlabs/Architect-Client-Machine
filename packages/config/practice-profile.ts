import { loadClientDeployment, type SupportedClientId } from './loader';

export interface PracticeProfile {
  practiceName: string;
  shortName: string;
  ribaReg: string;
  address: string;
  phone: string;
  email: string;
  principalName: string;
}

/**
 * Resolves practice metadata cleanly from NEXT_PUBLIC_PRACTICE_* / PRACTICE_*
 * environment overrides with per-client config.json defaults as fallback.
 */
export function resolvePracticeProfile(clientId?: SupportedClientId | string | null): PracticeProfile {
  const { clientId: resolvedId, config } = loadClientDeployment(clientId);
  const env = typeof process !== 'undefined' ? process.env : ({} as Record<string, string | undefined>);

  const configAddress = [
    config.contact.address.street,
    config.contact.address.locality,
    config.contact.address.postcode,
  ]
    .filter(Boolean)
    .join(', ');

  const defaultPrincipal =
    resolvedId === 'demo-loft' ? 'Harrison Cole' : 'Julian Alder & Clara Vance';

  return {
    practiceName:
      env.NEXT_PUBLIC_PRACTICE_NAME?.trim() ||
      env.PRACTICE_NAME?.trim() ||
      config.brand.name,
    shortName:
      env.NEXT_PUBLIC_PRACTICE_SHORT_NAME?.trim() ||
      env.PRACTICE_SHORT_NAME?.trim() ||
      config.brand.shortName,
    ribaReg:
      env.NEXT_PUBLIC_PRACTICE_RIBA_REG?.trim() ||
      env.PRACTICE_RIBA_REG?.trim() ||
      config.brand.registrationBadge,
    address:
      env.NEXT_PUBLIC_PRACTICE_ADDRESS?.trim() ||
      env.PRACTICE_ADDRESS?.trim() ||
      configAddress,
    phone:
      env.NEXT_PUBLIC_PRACTICE_PHONE?.trim() ||
      env.PRACTICE_PHONE?.trim() ||
      config.contact.phone,
    email:
      env.NEXT_PUBLIC_PRACTICE_EMAIL?.trim() ||
      env.PRACTICE_EMAIL?.trim() ||
      config.contact.email,
    principalName:
      env.NEXT_PUBLIC_PRACTICE_PRINCIPAL?.trim() ||
      env.PRACTICE_PRINCIPAL?.trim() ||
      defaultPrincipal,
  };
}
