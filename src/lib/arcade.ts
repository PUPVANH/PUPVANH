// arcade.ts — hulpcode voor arcade.pupvanh.com
// Op het echte adres staat de arcade op "/" en een spel op "/sloth".
// In een preview of lokaal is er geen subdomein: daar staat alles onder "/arcade".
const basis = process.env.VERCEL_ENV === 'production' ? '' : '/arcade';

export const arcadeLink = (link: string) =>
  link.startsWith('http') ? link : (basis + link).replace(/(.)\/$/, '$1');
