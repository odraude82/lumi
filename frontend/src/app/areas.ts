export interface Area {
  slug: string;
  titulo: string;
  descricao: string;
  icone: string;
  cor: string;
}

export const AREAS: Area[] = [
  {
    slug: 'energia-de-hoje',
    titulo: 'Energia de hoje',
    descricao: 'Descubra como o Brasil fez energia!',
    icone: '⚡',
    cor: '#FFB703',
  },
  {
    slug: 'aprenda-brincando',
    titulo: 'Aprenda brincando',
    descricao: 'Jogos com sol, vento e água.',
    icone: '🎮',
    cor: '#FB8500',
  },
  {
    slug: 'minhas-conquistas',
    titulo: 'Minhas conquistas',
    descricao: 'Medalhas, pontos e amigos.',
    icone: '🏅',
    cor: '#8E7DBE',
  },
  {
    slug: 'explorando-o-brasil',
    titulo: 'Explorando o Brasil',
    descricao: 'Onde ficam as usinas?',
    icone: '🗺️',
    cor: '#2A9D8F',
  },
  {
    slug: 'curiosidades',
    titulo: 'Curiosidades',
    descricao: 'Histórias de ciência e energia.',
    icone: '💡',
    cor: '#219EBC',
  },
];
