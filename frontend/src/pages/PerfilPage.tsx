import { Link } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { Avatar } from '../components/ui/Avatar.tsx';
import { HOME_PATH, ROLE_LABEL } from '../lib/sign-in.ts';
import type { Me } from '../lib/types.ts';

/** "/perfil": who is signed in. The name and the photo come from the sign-in provider; they are changed there. */
export function PerfilPage({ me }: { me: Me }) {
  return (
    <Layout>
      <div className="mx-auto max-w-xl space-y-6">
        <nav aria-label="Caminho" className="text-sm text-slate-500">
          <Link to={HOME_PATH} className="hover:underline">
            Voltar ao início
          </Link>
        </nav>
        <section aria-labelledby="perfil" className="panel">
          <div className="flex items-center gap-4">
            <Avatar name={me.name} email={me.email} url={me.avatarUrl} size="lg" />
            <div className="min-w-0">
              <h1 id="perfil" className="m-0 text-2xl break-words">
                {me.name || me.email}
              </h1>
              <span className="mt-1.5 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">{ROLE_LABEL[me.role]}</span>
            </div>
          </div>
          <dl className="mt-6 grid gap-3 border-t border-slate-200 pt-4 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="font-medium text-slate-500">Nome</dt>
            <dd className="m-0 text-slate-900">{me.name || 'Não informado'}</dd>
            <dt className="font-medium text-slate-500">E-mail</dt>
            <dd className="m-0 break-all text-slate-900">{me.email}</dd>
            <dt className="font-medium text-slate-500">Papel</dt>
            <dd className="m-0 text-slate-900">{ROLE_LABEL[me.role]}</dd>
          </dl>
          <p className="mt-4 mb-0 text-xs text-slate-500">O nome e a foto vêm da conta que você usou para entrar; para mudar, altere lá.</p>
        </section>
      </div>
    </Layout>
  );
}
