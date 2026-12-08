/** What each stage asks for. Index = stage number; -1 is the résumé and LinkedIn stage. */
export const BRING: readonly string[][] = [
  [],
  ['Câmera e microfone funcionando', 'A vaga e o nível que você quer'],
  ['Os 3 problemas de hash feitos', 'Uma dúvida de padrão'],
  ['O caderno de padrões', 'O rascunho do "tell me about yourself"'],
  ['As 5 histórias escritas', 'Papel ou um quadro online'],
  ['Equipamento testado uma hora antes', 'Um editor de código com IA aberto'],
  ['O currículo atualizado', 'A vaga real que você escolheu'],
];

const PROFILE = ['Reescrever o currículo em inglês, com resultados e números', 'Atualizar o título, o "About" e as experiências do LinkedIn', 'Conferir que datas e cargos batem nos dois', 'Pedir a uma pessoa para ler o currículo e apontar o que não entendeu', 'Passar o currículo na revisão do Scallex e ajustar o que ela apontar'];

export const HOMEWORK: Readonly<Record<number, readonly string[]>> = {
  [-1]: PROFILE,
  0: ['Gravar e assistir o "tell me about yourself" (60 a 90 s), conferindo mãos, rosto e calma', 'Preparar o motivo de saída em três partes e a pergunta final', 'Pesquisar a faixa salarial da vaga, em dólar, como contractor e como funcionário', 'Inverter uma lista em voz alta, explicando o Big O'],
  1: ['Fazer os 3 problemas de hash, falando em voz alta', 'Escrever o rascunho do "tell me about yourself"', 'Ir no Scallex e escolher 3 vagas interessantes para você'],
  2: ['Fazer os problemas de dois ponteiros e janela deslizante', 'Criar o caderno de padrões', 'Gravar você resolvendo um problema e assistir'],
  3: ['Escrever as 5 histórias no modelo STAR+L (explicado acima)', 'Gravar o "tell me about yourself" em inglês', 'Fazer os problemas de busca binária'],
  4: ['Desenhar um feed de notícias seguindo os 7 passos', 'Fazer os problemas de BFS e DFS', 'Testar câmera, microfone e internet'],
  5: ['Rever a gravação do mock', 'Atualizar o currículo em inglês', 'Trazer uma vaga real que você quer'],
  6: ['Mandar as primeiras 5 candidaturas', 'Seguir a NeetCode 150 pelos mesmos padrões', 'Marcar um mock com outro aluno em duas semanas'],
};

export const QUIZ: readonly { question: string; options: string[]; answer: number }[] = [
  { question: 'Inverter uma lista de n itens trocando as pontas leva quanto tempo?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2 },
  { question: 'E quanto espaço extra essa versão com dois ponteiros usa?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 0 },
  { question: 'Procurar um valor numa lista desordenada leva?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 2 },
  { question: 'Busca binária numa lista ordenada leva?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 1 },
];
