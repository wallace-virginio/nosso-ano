// Conteúdo de apoio: roteiros que detalham cada hábito e sugestões prontas.
// Nada pessoal entra aqui. O que é do casal fica nos dados privados.
import { data } from './util.js';

const LIVROS = [['Mateus',28],['Marcos',16],['Lucas',24],['João',21],['Atos',28],['Romanos',16],['1 Coríntios',16],['2 Coríntios',13],['Gálatas',6],['Efésios',6],['Filipenses',4],['Colossenses',4],['1 Tessalonicenses',5],['2 Tessalonicenses',3],['1 Timóteo',6],['2 Timóteo',4],['Tito',3],['Filemom',1],['Hebreus',13],['Tiago',5],['1 Pedro',5],['2 Pedro',3],['1 João',5],['2 João',1],['3 João',1],['Judas',1],['Apocalipse',22]];

/** Capítulo número n (de 1 a 260) do Novo Testamento, na ordem da Bíblia. */
export function capitulo(n) {
  for (const [livro, qtd] of LIVROS) { if (n <= qtd) return livro + ' ' + n; n -= qtd; }
  return null;
}

const JEJUM = ['Daniel 1','Daniel 2','Daniel 3','Daniel 4','Daniel 5','Daniel 6','Daniel 7','Daniel 8','Daniel 9','Daniel 10','Daniel 11','Daniel 12','Mateus 6','Isaías 58','Salmo 63','Joel 2','Neemias 1','Efésios 6','Filipenses 4','Salmo 23','Salmo 103'];

const PERGUNTAS = [
  'O que esse texto mostra sobre quem Deus é?', 'Pelo que cada um é grato nesta semana?', 'O que está pesado e o outro pode ajudar a carregar?', 'Que atitude do texto dá para praticar até o próximo encontro?',
  'Tem algo que precisamos perdoar ou pedir perdão?', 'Por quem de fora vamos orar juntos hoje?', 'Como foi nosso jeito de falar um com o outro nesta semana?', 'Que pedido antigo já foi respondido?',
  'Onde precisamos de mais paciência?', 'Como podemos servir melhor na igreja sem nos sobrecarregar?', 'Que decisão precisamos entregar a Deus?', 'O que queremos lembrar deste mês?'
];

// Tema do mês e um passo por semana, para estudo de 1 hora.
const ECONOMIA = [
  ['Orçamento da casa', 'Liste tudo o que entra e o que sai em um mês comum.', 'Separe os gastos em moradia, transporte, comida e resto.', 'Escolha um limite para os gastos avulsos.', 'Compare o planejado com o que aconteceu de verdade.'],
  ['Gastos fixos e variáveis', 'Marque quais contas são fixas e quais mudam.', 'Ligue ou pesquise para renegociar uma conta fixa.', 'Veja qual gasto variável mais cresceu.', 'Ajuste o limite de avulsos com o que aprendeu.'],
  ['Juros e financiamento', 'Entenda juros simples e compostos com um exemplo seu.', 'Leia o contrato do financiamento: taxa, prazo e saldo.', 'Aprenda a diferença entre as tabelas SAC e Price.', 'Pergunte ao banco quanto muda ao amortizar uma parte.'],
  ['Correção de parcelas', 'Descubra qual índice corrige a entrada do imóvel.', 'Entenda o que é o INCC e onde ver o valor do mês.', 'Simule a parcela com um aumento de 5% no ano.', 'Anote o que precisa sobrar para esse reajuste.'],
  ['Reserva de emergência', 'Calcule quanto custa um mês da casa.', 'Compare onde guardar: rendimento, prazo e segurança.', 'Entenda o que o FGC cobre e o que não cobre.', 'Defina em que situação a reserva pode ser usada.'],
  ['Renda extra e décimo terceiro', 'Decida a divisão antes de o dinheiro cair.', 'Separe dízimo, reserva, viagem e contas.', 'Veja quais descontos vêm no décimo terceiro e nas férias.', 'Confira se a divisão foi cumprida.'],
  ['Inflação e Selic', 'Entenda o que o IPCA mede.', 'Veja como a Selic mexe com dívidas e aplicações.', 'Compare o preço da sua compra do mês com o de janeiro.', 'Revise as metas do primeiro semestre.'],
  ['Renda fixa', 'Conheça Tesouro Selic, prefixado e IPCA+.', 'Compare CDB, LCI e poupança: prazo e imposto.', 'Aprenda a calcular o rendimento depois do imposto.', 'Explique para alguém, com suas palavras, o que aprendeu.'],
  ['Fundos imobiliários', 'Entenda o que é um FII e de onde vem o rendimento.', 'Conheça os tipos: tijolo, papel e fundo de fundos.', 'Liste os riscos: vacância, preço da cota e juros.', 'Leia um relatório mensal de um fundo, só para estudar.'],
  ['Planejamento do próximo ano', 'Some o que foi gasto em cada área até aqui.', 'Liste gastos que já têm data no ano que vem.', 'Rascunhe o orçamento do próximo ano.', 'Mostre o rascunho e ajustem juntos.'],
  ['Consumo por impulso', 'Espere 24 horas antes de cada compra não planejada.', 'Faça a lista do que realmente precisa ser comprado.', 'Pesquise o preço antes das promoções.', 'Conte quantas compras você deixou de fazer.'],
  ['Fechamento do ano', 'Compare janeiro com dezembro.', 'Escreva os três maiores acertos com dinheiro.', 'Escreva o que faria diferente.', 'Escolham as metas do próximo ano.']
];

const ESTUDO = {
  1: ['Planejar a semana', ['Veja as aulas e os prazos da semana', 'Separe um horário por dia', 'Comece pela matéria mais difícil']],
  2: ['Aula nova', ['Assista à aula sem o celular por perto', 'Anote com suas palavras', 'Marque o que ficou em dúvida']],
  3: ['Exercícios', ['Refaça as anotações de ontem em 5 linhas', 'Resolva as questões da unidade', 'Confira os erros']],
  4: ['Aula nova', ['Assista à próxima aula', 'Ligue o tema a um exemplo de empresa', 'Anote uma pergunta para o tutor']],
  5: ['Revisão da semana', ['Explique a matéria em voz alta', 'Entregue o que tem prazo', 'Anote o que falta para segunda']]
};

const semanaDoMes = d => Math.min(4, Math.ceil(data(d).getDate() / 7));
const diasEntre = (a, b) => Math.round((data(b) - data(a)) / 864e5);

/**
 * Detalha um hábito para um dia: um resumo curto e os passos.
 * jaFeito é quanto a meta somou antes do dia; ajuda a achar o próximo capítulo.
 */
export function guia(meta, dia, jaFeito) {
  const d = data(dia), g = meta.guia;
  if (g === 'nt') {
    const c = capitulo(jaFeito + 1), resto = [2, 3].map(n => capitulo(jaFeito + n)).filter(Boolean);
    return c ? { resumo: 'Hoje: ' + c, passos: ['Leiam ' + c + ' em voz alta, revezando', 'Cada um diz o que mais chamou atenção', 'Se der tempo, adiantem ' + resto.join(' e ')].slice(0, resto.length ? 3 : 2) } : { resumo: 'Leitura completa', passos: [] };
  }
  if (g === 'jejum') {
    const n = diasEntre(meta.from, dia) + 1;
    return { resumo: `Dia ${n} de ${JEJUM.length}: ${JEJUM[n - 1] || ''}`, passos: ['Leiam ' + (JEJUM[n - 1] || 'um salmo'), 'Orem pelo motivo que escolheram', 'Anotem no diário o que Deus falou'] };
  }
  if (g === 'devocional') {
    const p = PERGUNTAS[Math.floor(diasEntre('2027-01-01', dia) / 3.5 + 1200) % PERGUNTAS.length];
    return { resumo: p, passos: ['5 min: leiam o capítulo do dia', '5 min: conversem sobre "' + p + '"', '5 min: orem um pelo outro'] };
  }
  if (g === 'economia') {
    const t = ECONOMIA[d.getMonth()], s = semanaDoMes(dia);
    return { resumo: `${t[0]}, semana ${s}`, passos: ['20 min: leia ou veja uma aula sobre ' + t[0].toLowerCase(), '30 min: ' + t[s], '10 min: anote no diário o que vai mudar na casa'] };
  }
  if (g === 'estudo') {
    const e = ESTUDO[d.getDay()];
    return e ? { resumo: e[0], passos: e[1] } : { resumo: 'Revisão leve', passos: ['Releia suas anotações por 20 minutos'] };
  }
  return { resumo: '', passos: [] };
}

// Exemplos que aparecem dentro dos campos vazios; mudam a cada dia.
export const EXEMPLOS = {
  dia: ['Dentista às 15h', 'Academia 19h às 20h', 'Ligar para a família', 'Mercado às 18h30', 'Buscar encomenda', 'Reunião 9h às 10h', 'Lavar o carro'],
  mes: ['Trocar o óleo', 'Marcar exame', 'Comprar presente', 'Organizar o armário', 'Visitar os amigos'],
  ano: ['Ler 12 livros', 'Correr 5 km', 'Fazer um curso', 'Conhecer uma praia nova', 'Juntar para a viagem'],
  foco: ['Resolver o mais urgente', 'Cuidar da saúde', 'Um tempo a dois']
};
export const exemplo = (tipo, dia) => 'Ex.: ' + EXEMPLOS[tipo][Number(dia.slice(8, 10) || dia.slice(5, 7) || 0) % EXEMPLOS[tipo].length];

// Lista inicial de "Preparar o dia". Cada pessoa pode mudar a sua.
export const PREPARO = {
  pessoa: ['Separar roupa e bolsa', 'Deixar a comida pronta', 'Conferir o horário da condução', 'Carregar o celular'],
  casal: ['Combinar os horários', 'Decidir o jantar', 'Ver quem resolve o que está pendente']
};

// [título, detalhe, 'dia' ou 'mes']
export const SUGESTOES = {
  'Fé': [
    ['Ler um salmo ao acordar', 'Antes de abrir o celular', 'dia'], ['Orar por uma pessoa', 'Mande mensagem avisando que orou', 'dia'], ['Ouvir uma pregação', 'No trajeto ou arrumando a casa', 'dia'],
    ['Visitar ou ligar para alguém da igreja', 'Alguém que sumiu ou está doente', 'mes'], ['Decorar um versículo', 'Escreva onde você vê todo dia', 'mes']],
  'Saúde': [
    ['Caminhar 30 minutos', 'No seu ritmo, sem precisar correr', 'dia'], ['Beber água ao longo do dia', 'Deixe a garrafa à vista', 'dia'], ['Dormir no horário', 'Celular longe da cama 30 minutos antes', 'dia'],
    ['Treinar', 'Separe a roupa na noite anterior', 'dia'], ['Marcar uma consulta ou exame em atraso', 'Dentista também conta', 'mes']],
  'Dinheiro': [
    ['Levar comida de casa', 'Prepare na noite anterior', 'dia'], ['Dia sem gasto avulso', 'Só o que já estava planejado', 'dia'], ['Conferir o saldo', 'Dois minutos, à noite', 'dia'],
    ['Cancelar uma assinatura sem uso', 'Veja a fatura e o extrato', 'mes'], ['Vender algo parado em casa', 'O valor vai para a reserva', 'mes'], ['Pesquisar preço de uma conta fixa', 'Internet, celular ou seguro', 'mes']],
  'Estudo': [
    ['Ler 10 páginas', 'Qualquer livro que te faça bem', 'dia'], ['Revisar as anotações de ontem', '10 minutos', 'dia'], ['Estudar 25 minutos sem interrupção', 'Celular em outro cômodo', 'dia'],
    ['Terminar um livro', 'Escolha no primeiro dia do mês', 'mes'], ['Fazer um curso gratuito', 'Com certificado para o currículo', 'mes']],
  'Casa': [
    ['Arrumar a casa por 15 minutos', 'Com uma música do começo ao fim', 'dia'], ['Deixar a roupa de amanhã pronta', 'E a bolsa também', 'dia'], ['Cuidar dos bichos', 'Água, comida e areia', 'dia'],
    ['Faxina de um cômodo', 'Um por mês, com calma', 'mes'], ['Doar o que não usa mais', 'Uma sacola já basta', 'mes']],
  'Nós dois': [
    ['Jantar sem celular', 'Os dois aparelhos em outro cômodo', 'dia'], ['Perguntar como foi o dia', 'E ouvir até o fim', 'dia'], ['Deixar um bilhete', 'Curto, em um lugar inesperado', 'dia'],
    ['Cozinhar uma receita nova juntos', 'Um escolhe, o outro compra', 'mes'], ['Rever fotos antigas', 'Escolham uma para imprimir', 'mes'], ['Convidar um casal para comer em casa', 'Cada casal leva um prato', 'mes']]
};
