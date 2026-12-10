import { useState } from 'react';
import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { MODULES, STUDIES, StudyIcon, type Study } from '../estudos/catalogo.ts';
import { groupProgress, nextTopic, studyProgress, useDoneTopics } from '../lib/estudos-progresso.ts';

/** Minúsculas e sem acento, para "árvore" achar "arvore" e "Heap" achar "heap". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** Um estudo aparece se o texto buscado estiver no título, na descrição ou no título de algum tópico. */
function matches(study: Study, query: string): boolean {
  if (!query) return true;
  return [study.title, study.description, ...study.sections.map((section) => section.title)].some((text) =>
    normalize(text).includes(query),
  );
}

/** "/aprender": os 12 estudos de Data Structures & Algorithms, em módulos, com o progresso de cada um. */
export function EstudosPage() {
  const done = useDoneTopics();
  const progress = groupProgress(STUDIES, done);
  const next = nextTopic(STUDIES, done);
  const [search, setSearch] = useState('');
  const query = normalize(search);
  const visible = MODULES.map((module, index) => ({
    module,
    index,
    studies: module.studies.filter((study) => matches(study, query)),
  })).filter((entry) => entry.studies.length > 0);
  const found = visible.reduce((total, entry) => total + entry.studies.length, 0);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold">Data Structures & Algorithms</h1>
              <p className="mt-1 text-sm text-slate-500">
                Os padrões das entrevistas técnicas, com animações, o código rodando linha a linha e laboratório. O
                conteúdo é em inglês, como nas entrevistas.
              </p>
            </div>
            {next && (
              <Link to={`/aprender/${next.study.slug}?topico=${next.section}`} className="btn btn-primary">
                {progress.completed ? 'Continuar' : 'Começar'}
              </Link>
            )}
          </div>
          <ProgressBar value={progress.percent} label="Progresso em Data Structures & Algorithms" />
          <p className="text-xs text-slate-500">
            {progress.completed} de {progress.total} tópicos concluídos ({progress.percent}%)
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="buscar-estudos" className="sr-only">
            Buscar estudos e tópicos
          </label>
          <input
            id="buscar-estudos"
            type="search"
            className="field"
            placeholder="Buscar estudos e tópicos, por exemplo: heap"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search.trim() && (
            <output className="block text-xs text-slate-500">
              {found === 0
                ? 'Nenhum estudo encontrado.'
                : `${found} ${found === 1 ? 'estudo encontrado' : 'estudos encontrados'}.`}
            </output>
          )}
        </div>

        <ol className="space-y-4">
          {visible.map(({ module, index, studies }) => {
            const moduleProgress = groupProgress(module.studies, done);
            return (
              <li key={module.id} className="panel overflow-hidden p-0">
                <div className="flex items-center gap-4 border-b border-slate-200 p-4">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">
                      <span className="text-slate-400">{index + 1}.</span> {module.title}
                    </h2>
                    <p className="text-sm text-slate-500">{module.description}</p>
                  </div>
                  <span className="shrink-0 text-sm font-medium text-slate-500">{moduleProgress.percent}%</span>
                </div>
                <ul className="space-y-1 p-2">
                  {studies.map((study) => (
                    <StudyRow key={study.slug} study={study} done={done} />
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
        {found === 0 && (
          <p className="text-sm text-slate-500">Tente outra palavra, ou limpe a busca para ver os 12 estudos.</p>
        )}
      </div>
    </Layout>
  );
}

function StudyRow({ study, done }: { study: Study; done: Set<string> }) {
  const progress = studyProgress(study, done);
  return (
    <li>
      <Link to={`/aprender/${study.slug}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-50">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 bg-white ${
            progress.complete ? 'border-emerald-500' : 'border-slate-300'
          }`}
        >
          {progress.complete ? (
            <span className="text-lg text-emerald-600">✓</span>
          ) : (
            <StudyIcon slug={study.slug} className="size-6" />
          )}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{study.title}</span>
          <span className="block text-sm text-slate-500">{study.description}</span>
          <span className="block text-xs text-slate-400">
            {progress.completed}/{progress.total} tópicos
          </span>
        </span>
      </Link>
    </li>
  );
}
