// Tudo o que é pessoal no site mora aqui. Edite à vontade: o código lê este arquivo.
// Campos com null aparecem no site como "a preencher" (ou somem, quando indicado).

export const config = {
  nomes: { ela: 'Angela Beatriz', ele: 'Rodrigo Henrique' },

  // Início do namoro, com o fuso de Teresina (UTC-3). Não mude o formato.
  inicio: '2021-11-27T13:44:00-03:00',
  cidade: 'Teresina',

  // Música de fundo opcional: coloque o arquivo em public/ (ex.: public/musica.mp3).
  // Se o arquivo não existir, o botão de play some sozinho.
  musica: { arquivo: 'musica.mp3', titulo: null },

  // "Esse tempo todo daria para...": cada item divide o tempo juntos pela duração.
  // icone: lol, filme, musica, serie, coracao, respiracao, terra, lua, sol, estrela
  // texto: use {n} onde o número entra. segundos: null esconde o card até você preencher.
  equivalencias: [
    { nome: 'League of Legends', icone: 'lol', segundos: 30 * 60, texto: 'partidas de LoL, de uns 30 minutos cada' },
    { nome: 'Nosso filme', icone: 'filme', segundos: null, texto: 'vezes assistindo [NOSSO FILME]' },
    { nome: 'Nossa música', icone: 'musica', segundos: null, texto: 'vezes ouvindo [NOSSA MÚSICA] em loop' },
    { nome: 'Nossa série', icone: 'serie', segundos: null, texto: 'maratonas completas de [NOSSA SÉRIE]' },
    { nome: 'Batimentos', icone: 'coracao', segundos: 60 / 70, texto: 'vezes que meu coração bateu desde que você chegou' },
    { nome: 'Respirações', icone: 'respiracao', segundos: 60 / 16, texto: 'respirações, a 16 por minuto' },
    { nome: 'Volta ao Sol', icone: 'terra', segundos: 3600 / 107000, texto: 'km que a Terra andou ao redor do Sol com a gente' },
    { nome: 'Luas cheias', icone: 'lua', segundos: 29.53 * 86400, texto: 'luas cheias que vimos juntos' },
    { nome: 'Nasceres do sol', icone: 'sol', segundos: 86400, texto: 'vezes que o sol nasceu com a gente' },
  ],

  // Marcos em dias juntos.
  marcos: [1000, 1500, 2000, 2500],

  // Linha do tempo. data: 'AAAA-MM-DD' (ou null). foto: nome de um arquivo em src/fotos (opcional).
  // Mantenha em ordem de data; os itens sem data ficam no fim.
  linhaDoTempo: [
    { data: '2021-07-02', titulo: 'Primeira conversa', descricao: 'Às 21:43.', foto: null },
    { data: '2021-11-13', titulo: 'Primeiro encontro', descricao: 'Às 17:10, no Shopping Rio Poty.', foto: null },
    { data: '2021-11-27', titulo: 'Começamos a namorar', descricao: 'Às 13:44, em Teresina.', foto: null },
    { data: '2021-12-07', titulo: 'Primeiro beijo', descricao: 'Às 20:00, na sua casa.', foto: null },
    { data: '2024-11-22', titulo: 'Primeira viagem', descricao: 'Para Brasília, às 02:27 da madrugada.', foto: null },
  ],

  // "Nossos números": valor null aparece como "a preencher".
  numeros: [
    { rotulo: 'viagens feitas', valor: 2 },
    { rotulo: 'cidades visitadas', valor: 2 },
  ],

  // "Eu te amo porque...": cada motivo vira uma fatia da roleta. Dá para ter quantos quiser
  // (de 2 a uns 16 cabe bem no celular). Troque estes pelos seus.
  motivos: [
    'Seu sorriso deixa qualquer dia mais leve.',
    'Você me entende até quando eu não sei explicar.',
    'Com você, até ficar em casa sem fazer nada vira o melhor programa.',
    'Você acredita em mim nos dias em que eu duvido.',
    'Seu abraço é o meu lugar favorito no mundo.',
    'Você ri das minhas piadas, até das sem graça.',
    'Você cuida de quem ama com um carinho enorme.',
    'Faz cinco anos e eu ainda fico bobo quando você chega.',
    'Você me faz querer ser uma pessoa melhor todo dia.',
    'Seu jeito de falar comigo acalma qualquer coisa.',
    'Você é minha melhor amiga e o meu amor ao mesmo tempo.',
    'Todo plano de futuro que eu faço tem você nele.',
  ],

  // A carta de 5 anos. Cada string é um parágrafo.
  carta: {
    saudacao: 'Meu amor,',
    paragrafos: [
      'Eu sei que os nossos últimos dias foram muito difíceis. A gente ouviu muita coisa que não queria.',
      'Mas eu queria dizer que eu te amo muito. E que você é a mulher da minha vida. Eu nunca vou amar ninguém mais do que eu amo você.',
      'Eu quero passar o resto da nossa vida juntos.',
    ],
    assinatura: 'Do seu amor, Tucano',
  },

  // Galeria: as fotos ficam em src/fotos. A data vem daqui, da própria foto (EXIF)
  // ou do nome do arquivo (ex.: 2023-05-14-praia.jpg), nessa ordem.
  // Chave: nome do arquivo. Ex.: '2023-05-14-praia.jpg': { legenda: 'Praia do Coqueiro', data: '2023-05-14' }
  fotos: {},
};
