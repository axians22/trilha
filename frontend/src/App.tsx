import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './auth/AuthContext.tsx';
import { Spinner } from './components/ui/icons.tsx';
import { ConvitesPage } from './pages/ConvitesPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { InicioPage } from './pages/InicioPage.tsx';
import { PerfilPage } from './pages/PerfilPage.tsx';
import { RoteiroPage } from './pages/RoteiroPage.tsx';
import { TurmaPage } from './pages/TurmaPage.tsx';
import { HOME_PATH } from './lib/sign-in.ts';

// The 12 studies are most of the bundle: they load only when someone opens /aprender.
const EstudosPage = lazy(() => import('./pages/EstudosPage.tsx').then((m) => ({ default: m.EstudosPage })));
const EstudoPage = lazy(() => import('./pages/EstudoPage.tsx').then((m) => ({ default: m.EstudoPage })));

/** While the first GET /api/me is on its way: nothing that could flash and then move. */
function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <output className="flex items-center gap-2 text-slate-500">
        <Spinner size={20} />
        Carregando…
      </output>
    </div>
  );
}

/**
 * Routes. "/convites", "/turma" and "/roteiro" are for mentors; "/aprender" (the 12 Data Structures & Algorithms studies) and "/perfil" are for any signed-in person. "/" is for visitors (a signed-in person goes on to /inicio); "/inicio" is for the signed-in (without a
 * session, back to "/"). Anything else goes to "/".
 */
export function App() {
  const { me, loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={me ? <Navigate to={HOME_PATH} replace /> : <HomePage />} />
        <Route path={HOME_PATH} element={me ? <InicioPage me={me} /> : <Navigate to="/" replace />} />
        <Route path="/perfil" element={me ? <PerfilPage me={me} /> : <Navigate to="/" replace />} />
        <Route path="/convites" element={me?.role === 'mentor' ? <ConvitesPage /> : <Navigate to="/" replace />} />
        <Route path="/turma" element={me?.role === 'mentor' ? <TurmaPage /> : <Navigate to="/" replace />} />
        <Route path="/roteiro" element={me?.role === 'mentor' ? <RoteiroPage /> : <Navigate to="/" replace />} />
        <Route path="/aprender" element={me ? <EstudosPage /> : <Navigate to="/" replace />} />
        <Route path="/aprender/:slug" element={me ? <EstudoPage /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
