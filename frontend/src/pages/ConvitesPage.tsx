import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Copy } from '../components/ui/icons.tsx';
import { Notice } from '../components/ui/Notice.tsx';
import { api, errorMessage } from '../lib/api.ts';
import { HOME_PATH } from '../lib/sign-in.ts';

interface Page {
  items: { email: string }[];
  total: number;
}

const PAGE_SIZE = 20;
const PANEL = 'rounded-xl border border-[var(--line)] bg-[var(--panel)] shadow-sm p-5 sm:p-7';

/** The message the mentor pastes into LinkedIn. */
const inviteMessage = (origin: string) =>
  `Você foi convidado para a Trilha, mentoria de entrevistas. Entre em ${origin} com a conta do e-mail que você me passou.`;

/** "/convites" (mentors): who may sign in. */
export function ConvitesPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const load = useCallback(
    () =>
      api<Page>('GET', `/invitations?page=${page}&pageSize=${PAGE_SIZE}`).then(
        (next) => {
          // The last item of the last page was removed: step back.
          if (next.items.length === 0 && page > 1) setPage(page - 1);
          else setData(next);
        },
        (err: unknown) => setError(errorMessage(err)),
      ),
    [page],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setError(null);
    setStatus('');
    try {
      setStatus(await action());
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const emails = text.split(/[\s,;]+/).filter(Boolean);
    if (emails.length === 0) return;
    void run(async () => {
      await api('POST', '/invitations', { emails });
      setText('');
      return 'Convite salvo. Copie a mensagem e envie no LinkedIn.';
    });
  }

  function remove(email: string) {
    if (!window.confirm(`Remover o acesso de ${email}?`)) return;
    void run(async () => {
      await api('DELETE', `/invitations/${encodeURIComponent(email)}`);
      return `O convite de ${email} foi removido.`;
    });
  }

  async function copy() {
    setError(null);
    try {
      await navigator.clipboard.writeText(inviteMessage(window.location.origin));
      setStatus('Mensagem copiada.');
    } catch {
      setError('Não foi possível copiar. Selecione o texto da mensagem e copie.');
    }
  }

  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  return (
    <Layout>
      <div className="mx-auto flex max-w-[720px] flex-col gap-5">
        <Link to={HOME_PATH} className="text-[var(--accent-ink)]">
          Voltar ao início
        </Link>
        <h1 className="m-0 text-[clamp(26px,4vw,34px)]">Convites</h1>
        {error && <Notice tone="warn">{error}</Notice>}
        <output className="text-[var(--ok-ink)]">{status}</output>

        <form onSubmit={add} className={`${PANEL} flex flex-col gap-3`}>
          <label htmlFor="emails" className="font-semibold">
            E-mails para convidar
          </label>
          <textarea
            id="emails"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Um ou vários, separados por vírgula ou linha"
            className="rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3 text-[var(--text)]"
          />
          <Button type="submit" disabled={busy}>
            Convidar
          </Button>
        </form>

        <section className={`${PANEL} flex flex-col gap-3`}>
          <h2 className="m-0 text-lg">Mensagem para o LinkedIn</h2>
          <p className="m-0 break-words text-[var(--text-soft)]">{inviteMessage(window.location.origin)}</p>
          <Button icon={<Copy size={16} />} onClick={() => void copy()}>
            Copiar mensagem
          </Button>
        </section>

        <section className={PANEL}>
          <h2 className="m-0 text-lg">Convidados{data ? ` (${data.total})` : ''}</h2>
          {data?.total === 0 && <p className="text-[var(--text-soft)]">Ninguém foi convidado ainda.</p>}
          <ul className="m-0 list-none p-0">
            {data?.items.map(({ email }) => (
              <li key={email} className="flex items-center justify-between gap-3 border-b border-[var(--line)] py-2">
                <span className="min-w-0 break-all">{email}</span>
                <Button size="sm" disabled={busy} aria-label={`Remover ${email}`} onClick={() => remove(email)}>
                  Remover
                </Button>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <nav aria-label="Páginas" className="mt-3 flex items-center justify-between gap-3">
              <Button size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Anterior
              </Button>
              <span>
                Página {page} de {pages}
              </span>
              <Button size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
                Próxima
              </Button>
            </nav>
          )}
        </section>
      </div>
    </Layout>
  );
}
