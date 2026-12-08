import type { ReactNode } from 'react';

/** The study text of the HR interview and of the STAR+L model, as written in the approved mockup. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-4 border-t border-[var(--line)] pt-4">
      <h3 className="m-0 mb-2 text-[17px]">{title}</h3>
      {children}
    </div>
  );
}

const Trap = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mt-3 rounded-r-[10px] border-l-[3px] border-[var(--accent)] bg-[var(--bg)] px-3.5 py-3 text-[15px]">
    <strong className="block">{title}</strong>
    {children}
  </div>
);

const List = ({ items }: { items: string[] }) => (
  <ul className="m-0 list-disc pl-5">
    {items.map((item) => (
      <li key={item} className="mb-1.5">
        {item}
      </li>
    ))}
  </ul>
);

const CODE = `def reverse(nums):
    left, right = 0, len(nums) - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1
    return nums

# Tempo O(n): cada item é trocado uma vez.
# Espaço O(1): só dois índices, a lista muda no lugar.
# nums[::-1] também funciona, mas cria uma cópia: espaço O(n).`;

const BIG_O = [
  ['O(1)', 'acessar um item pelo índice'],
  ['O(log n)', 'busca binária numa lista ordenada'],
  ['O(n)', 'percorrer, procurar ou inverter uma lista'],
  ['O(n log n)', 'ordenar com um bom algoritmo'],
  ['O(n²)', 'dois laços aninhados sobre a lista'],
];

export function HrReading() {
  return (
    <>
      <Section title="O recrutador é o porteiro, não quem decide">
        <p className="m-0">É a primeira conversa, de 20 a 30 minutos, quase sempre em inglês. O recrutador não avalia seu código a fundo: ele confere se você encaixa na vaga e no nível, se o salário cabe na faixa, se você quer mesmo a vaga e se o currículo está claro.</p>
        <Trap title="As duas formas mais comuns de cair aqui">Um motivo vago para sair do emprego atual e uma pretensão 30% ou mais acima da faixa da vaga.</Trap>
      </Section>
      <Section title="Confiança e postura">
        <p>O que mais pesa nesta conversa é como você conta a sua experiência. Confiança sem arrogância: os dois extremos eliminam.</p>
        <List
          items={[
            'Fale com frases afirmativas e no "eu": "eu liderei", "eu reduzi o tempo em 40%". Fuja de "acho que", "só ajudei", "foi mais o time".',
            'Mãos visíveis no enquadramento e gestos moderados acompanhando a fala. Nada de apontar o dedo ou gestos amplos.',
            'Não mexa no rosto, no cabelo ou em objetos enquanto responde: passa nervosismo e insegurança.',
            'Calma para contar a história: respire, faça uma pausa curta antes de responder e conte em ordem, começo, meio e fim.',
            'Nunca fale mal de chefe, colega ou empresa, nem em tom de brincadeira.',
            'Câmera na altura dos olhos, rosto bem iluminado, lugar quieto. Entre 5 minutos antes e não remarque.',
          ]}
        />
        <Trap title="Treine assim">Grave-se respondendo e assista sem som: você vê na hora as mãos sumindo, a mão no rosto e o olhar fugindo.</Trap>
      </Section>
      <Section title="Um motivo muito bom para sair">
        <p>Responda em três partes: o motivo em uma frase, um pouco de contexto e por que esta vaga é o próximo passo. Termine sempre falando da vaga, não do emprego atual.</p>
        <p lang="en" className="m-0 rounded-[10px] bg-[var(--bg)] p-3 text-[15px]">
          &quot;I&apos;ve grown a lot at my current company, where I led the migration of our payments system. Now I want to build a product used worldwide, in an English-speaking team, and this role is exactly that next step.&quot;
        </p>
        <Trap title="Evite">Reclamar do chefe ou da empresa, dizer que é só pelo dinheiro e o genérico &quot;não tenho espaço para crescer&quot;, sem dizer para onde quer crescer.</Trap>
      </Section>
      <Section title="Salário sem cair na armadilha">
        <List
          items={[
            'Antes de qualquer número, pergunte: "Is this a contractor or an employee role?". Como contractor você costuma receber como PJ e pagar os próprios impostos, e a conta muda.',
            'Peça a faixa primeiro: "What\'s the budgeted range for this role?". Se perguntarem a sua, diga que é negociável e devolva a pergunta.',
            'Se ele insistir, dê uma faixa em dólar que você pesquisou, dentro do que a vaga paga. Nunca diga o seu salário em reais.',
          ]}
        />
      </Section>
      <Section title="Perguntas que o RH costuma fazer">
        <List items={['Tell me about yourself.', 'Why are you looking to leave your current job?', 'Why this company, and why now?', 'What are your salary expectations?', 'When could you start? (o aviso prévio)', 'Are you comfortable working in our time zone?']} />
      </Section>
      <Section title="O RH agora também faz testes básicos de TI">
        <p>Muitas triagens incluem um teste curto antes de passar você para o time: uma pergunta de Big O, um problema rápido de lista ou string, ou um &quot;como você desenharia X?&quot;. O que derruba é resolver em silêncio e entregar a resposta sem explicar: fale o raciocínio em voz alta.</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10em),1fr))] gap-2">
          {BIG_O.map(([cost, what]) => (
            <div key={cost} className="rounded-[10px] bg-[var(--bg)] px-3 py-2.5 text-sm">
              <strong className="block font-display text-lg text-[var(--accent-ink)]">{cost}</strong>
              {what}
            </div>
          ))}
        </div>
        <p className="mb-2 mt-3">
          <strong>Inverter uma lista</strong>, com dois ponteiros que se encontram no meio:
        </p>
        <pre className="m-0 overflow-x-auto rounded-[10px] bg-[var(--text)] p-3.5 text-sm text-[var(--bg)]">{CODE}</pre>
      </Section>
      <Section title="Quando o RH é uma IA">
        <p className="m-0">A primeira etapa pode ser um chatbot com perguntas eliminatórias ou um entrevistador de IA por voz. Ali conta menos olhar para a câmera e mais ser específico: resposta vaga é marcada do mesmo jeito que um humano marcaria. Responda com nomes, números e exemplos.</p>
      </Section>
      <Section title="Termine com uma pergunta muito boa">
        <p>Nunca responda &quot;No, I think you&apos;ve covered everything&quot;. Ficar sem pergunta passa desinteresse. Leve três prontas e use a que fizer sentido:</p>
        <List items={['"Is there anything in my background that makes you hesitant about me for this role?"', '"What would make someone really successful here in the first 90 days?"', '"What are the next steps, and when can I expect to hear back?"']} />
        <p className="m-0 mt-2 text-[15px] text-[var(--text-soft)]">Deixe para depois perguntas sobre férias e benefícios, e não pergunte nada que está no site da empresa.</p>
      </Section>
      <Section title="Depois da conversa">
        <List items={['Mande um agradecimento curto por e-mail em até 24 horas.', 'Sem resposta em uma semana, mande um lembrete educado, uma vez só.', 'Recusa depois de uma boa conversa quase nunca é culpa sua: muitas vezes o gestor escolheu alguém mais adiantado no processo.']} />
      </Section>
    </>
  );
}

const STAR = [
  ['S', 'Situation (situação)', 'O contexto: onde, quando, qual era o problema. Uma ou duas frases.', 'Our payment system went down every Black Friday.'],
  ['T', 'Task (tarefa)', 'Qual era a sua responsabilidade naquilo.', 'I was responsible for fixing it before the next one.'],
  ['A', 'Action (ação)', 'O que você fez, passo a passo. É a maior parte da história, contada no "eu", não no "nós".', 'I measured where the bottleneck was, added a queue for the orders and ran weekly load tests.'],
  ['R', 'Result (resultado)', 'O que mudou, de preferência com número: tempo, dinheiro, erros, usuários.', 'The next Black Friday we had zero outages, with three times the orders.'],
  ['L', 'Learning (aprendizado)', 'O que aprendeu ou faria diferente hoje. Mostra maturidade e costuma ser a próxima pergunta.', 'I learned to measure before optimizing; now I start every project with the numbers.'],
];

export function StarReading() {
  return (
    <Section title="Como escrever as 5 histórias: o modelo STAR+L">
      <p className="text-[15px]">Na entrevista comportamental, as perguntas começam com &quot;Tell me about a time when...&quot; (Me conte uma vez em que...). Quem improvisa se perde; quem tem histórias prontas responde em 2 minutos, com começo, meio e fim. Cada história tem cinco partes:</p>
      <div className="grid gap-2">
        {STAR.map(([letter, name, what]) => (
          <div key={letter} className="grid grid-cols-[44px_1fr] gap-3 rounded-[10px] bg-[var(--bg)] px-3 py-2.5 text-[15px]">
            <strong className="text-center font-display text-2xl leading-none text-[var(--accent-ink)]">{letter}</strong>
            <span>
              <strong className="block">{name}</strong>
              {what}
            </span>
          </div>
        ))}
      </div>
      <Trap title="Exemplo">
        {STAR.map(([letter, , , example]) => (
          <p key={letter} className="m-0 mt-1" lang="en">
            <strong>{letter}:</strong> {example}
          </p>
        ))}
      </Trap>
      <p className="text-[15px]">
        <strong>Por que 5 histórias:</strong> a mesma história serve para várias perguntas. Escreva uma de cada tipo e você cobre quase tudo o que perguntam: um conflito, uma falha, uma liderança, um prazo apertado e um resultado de que se orgulha.
      </p>
      <p className="m-0 text-[15px] text-[var(--text-soft)]">Escreva em inglês, em tópicos, e treine em voz alta até caber em 2 minutos. No próximo encontro o mentor ouve duas delas.</p>
    </Section>
  );
}
