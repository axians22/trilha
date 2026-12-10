import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { HrGuide, ProfileGuide, StarGuide } from '../components/MentorGuides.tsx';
import { List, Section } from '../components/reading.tsx';
import { HOME_PATH } from '../lib/sign-in.ts';
import { PANEL } from '../lib/trail.ts';

function Topic({ title, steps, children }: { title: string; steps: string[]; children: ReactNode }) {
  return (
    <details className={`${PANEL} group`}>
      <summary className="cursor-pointer text-xl font-bold marker:text-slate-400 group-open:mb-1">{title}</summary>
      <Section title="Como conduzir" tone="pink">
        <List items={steps} />
      </Section>
      {children}
    </details>
  );
}

/** "/roteiro" (mentors): what to explain to the students, topic by topic. */
export function RoteiroPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <div className="space-y-3">
          <nav aria-label="Caminho" className="text-sm text-slate-500">
            <Link to={HOME_PATH} className="hover:underline">
              Voltar ao início
            </Link>
          </nav>
          <div>
            <h1 className="text-2xl font-bold">Roteiro do mentor</h1>
            <p className="mt-1 text-sm text-slate-500">O que explicar aos mentorados. Eles veem só o básico de cada tema.</p>
          </div>
        </div>
        <Topic
          title="Currículo e LinkedIn"
          steps={[
            'Abra o currículo e o LinkedIn do aluno lado a lado e pergunte que vaga e nível ele quer.',
            'Escolha três itens de experiência e reescreva um junto com ele, com resultado e número.',
            'Confira o título, o "About" e se datas e cargos batem.',
            'Feche com no máximo três mudanças e registre no retorno da etapa, em Turma.',
          ]}
        >
          <ProfileGuide />
        </Topic>
        <Topic
          title="Entrevista de RH"
          steps={[
            'Peça o "tell me about yourself" e ouça sem interromper.',
            'Pergunte por que quer sair e qual a pretensão salarial; corrija uma coisa de cada vez.',
            'Faça uma pergunta de Big O e peça o raciocínio em voz alta.',
            'Termine pedindo a pergunta que o aluno faria ao recrutador.',
          ]}
        >
          <HrGuide />
        </Topic>
        <Topic
          title="Histórias e comportamental"
          steps={[
            'Explique o modelo STAR+L com o exemplo.',
            'Ouça duas histórias, marcando 2 minutos em cada uma.',
            'Pergunte "o que você fez?" quando o aluno falar no "nós", e peça o número do resultado.',
            'Combine qual história ele vai regravar até o próximo encontro.',
          ]}
        >
          <StarGuide />
        </Topic>
      </div>
    </Layout>
  );
}
