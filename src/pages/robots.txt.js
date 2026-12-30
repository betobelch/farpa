import b from '../dados/barbearia.json';
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${b.url}/sitemap-index.xml\n`);
