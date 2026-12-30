const DIAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function dadosEstruturados({ barbearia: b, servicos, duvidas }, imagem) {
  const loja = {
    '@type': 'BarberShop', '@id': `${b.url}/#barbearia`, name: `${b.nome} Barbearia`, url: `${b.url}/`, image: imagem, description: b.descricao, telephone: b.telefone, email: b.email,
    address: { '@type': 'PostalAddress', streetAddress: `${b.endereco.rua}, ${b.endereco.bairro}`, addressLocality: b.endereco.cidade, addressRegion: b.endereco.uf, postalCode: b.endereco.cep, addressCountry: 'BR' },
    openingHoursSpecification: b.horarios.filter((h) => h.abre).map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.dias.map((d) => DIAS[d]), opens: h.abre, closes: h.fecha })),
    paymentAccepted: b.pagamento.join(', '), currenciesAccepted: 'BRL', priceRange: `R$ ${Math.min(...servicos.map((s) => s.preco))} a R$ ${Math.max(...servicos.map((s) => s.preco))}`,
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Serviços', itemListElement: servicos.map((s) => ({ '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: s.preco, priceCurrency: 'BRL' }, itemOffered: { '@type': 'Service', name: s.nome, description: s.descricao } })) },
  };
  const faq = { '@type': 'FAQPage', mainEntity: duvidas.map((d) => ({ '@type': 'Question', name: d.p, acceptedAnswer: { '@type': 'Answer', text: d.r } })) };
  return { '@context': 'https://schema.org', '@graph': [loja, faq] };
}
