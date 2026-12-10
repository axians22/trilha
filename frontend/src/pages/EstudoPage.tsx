import { useEffect } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { StudyVideo } from '../components/StudyVideo.tsx';
import { findStudy, type StudySection, VIDEOS } from '../estudos/catalogo.ts';
import { Section } from '../estudos/ui.jsx';
import { studyProgress, toggleTopic, topicKey, useDoneTopics } from '../lib/estudos-progresso.ts';

/**
 * "/aprender/:slug": um estudo, uma página por vez (a capa e depois cada tópico), com o índice, o vídeo e
 * anterior/próximo. O tópico fica na URL (`?topico=`) para o recarregar e o voltar do navegador funcionarem.
 * Estudo desconhecido volta para a lista; tópico desconhecido abre a capa.
 */
const label = (section: StudySection) => (section.cover ? 'Capa' : `${section.page}. ${section.title}`);

export function EstudoPage() {
  const { slug } = useParams();
  const study = findStudy(slug);
  const [searchParams, setSearchParams] = useSearchParams();
  const done = useDoneTopics();

  // Os links "#tópico" da capa (lista de tópicos) trocam de página em vez de rolar.
  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (study?.sections.some((section) => section.id === id)) {
        setSearchParams({ topico: id });
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [study, setSearchParams]);

  if (!study) return <Navigate to="/aprender" replace />;

  const sections = study.sections;
  const requested = searchParams.get('topico');
  const index = Math.max(0, sections.findIndex((section) => section.id === requested));
  const current = sections[index];
  const previous = sections[index - 1];
  const next = sections[index + 1];
  const pages = sections.filter((section) => !section.cover);
  const progress = studyProgress(study, done);
  const video = VIDEOS[study.slug];

  function open(id: string) {
    setSearchParams(id === sections[0].id ? {} : { topico: id });
    window.scrollTo({ top: 0 });
  }

  const { Content } = current;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <nav aria-label="Caminho" className="text-sm text-slate-500">
            <Link to="/aprender" className="hover:underline">
              Data Structures & Algorithms
            </Link>
          </nav>
          <h1 className="mt-1 text-2xl font-bold">{study.title}</h1>
        </div>

        <div className="space-y-1">
          <ProgressBar value={progress.percent} label={`Progresso em ${study.title}`} />
          <p className="text-xs text-slate-500">
            {progress.completed} de {progress.total} tópicos concluídos
          </p>
        </div>

        {video && <StudyVideo key={video.id} video={video} />}

        <nav className="panel" aria-label="Índice">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-500">Índice</h2>
            <label className="flex max-w-full min-w-0 items-center gap-2 text-sm text-slate-500">
              Tópico
              <select className="field w-auto max-w-72 min-w-0 py-1.5" value={current.id} onChange={(event) => open(event.target.value)}>
                {sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {label(section)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <ol className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
            {pages.map(({ id, page, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    open(id);
                  }}
                  className={`flex gap-2 hover:underline ${id === current.id ? 'font-semibold text-indigo-600' : ''}`}>
                  <span className="w-6 shrink-0 text-right text-slate-400">{page}.</span>
                  <span className="min-w-0 flex-1">{title}</span>
                  {done.has(topicKey(study.slug, id)) && (
                    <span className="text-emerald-600" aria-label="concluído">
                      ✓
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* O conteúdo do estudo é em inglês: o tradutor do navegador não mexe nele. */}
        <div key={current.id} lang="en" translate="no">
          {current.cover ? (
            <section id={current.id} className="panel">
              <Content />
            </section>
          ) : (
            <Section
              id={current.id}
              page={current.page}
              title={current.title}
              action={<DoneButton done={done.has(topicKey(study.slug, current.id))} onClick={() => toggleTopic(study.slug, current.id)} />}
            >
              <Content />
            </Section>
          )}
        </div>

        <p className="text-center text-sm text-slate-500">
          Página {index + 1} de {sections.length}
        </p>
        <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Tópico anterior e próximo">
          {previous ? (
            <button type="button" className="btn btn-ghost" onClick={() => open(previous.id)}>
              ← {label(previous)}
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" className="btn btn-primary" onClick={() => open(next.id)}>
              {label(next)} →
            </button>
          ) : (
            <Link to="/aprender" className="btn btn-primary">
              Voltar para os estudos
            </Link>
          )}
        </nav>
      </div>
    </Layout>
  );
}

function DoneButton({ done, onClick }: { done: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={onClick}
      className={`cursor-pointer rounded-md border px-2 py-0.5 text-xs font-medium ${
        done ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-300 text-slate-600 hover:bg-slate-100'
      }`}
    >
      {done ? '✓ Concluído' : 'Concluir'}
    </button>
  );
}
