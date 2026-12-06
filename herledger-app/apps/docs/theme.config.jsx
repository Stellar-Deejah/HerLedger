export default {
  logo: (
    <span style={{ fontWeight: 'bold', fontSize: '1.2em' }}>
      HerLedger
    </span>
  ),
  project: {
    link: 'https://github.com/Stellar-Deejah/HerLedger'
  },
  docsRepositoryBase: 'https://github.com/Stellar-Deejah/HerLedger/blob/main/herledger-app/apps/docs/pages',
  footer: {
    text: 'HerLedger © 2024-2025 • Built on Stellar Network',
  },
  search: {
    placeholder: 'Search documentation...',
  },
  navigation: {
    next: true,
    prev: true,
  },
  toc: {
    float: true,
  },
  head: (
    <>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta property="og:title" content="HerLedger Documentation" />
      <meta property="og:description" content="Documentation for HerLedger - Reputation & Credentials Platform on Stellar" />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  ),
};
