import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './auth/AuthContext.tsx';
import { Spinner } from './components/ui/icons.tsx';
import { AlunoPage } from './pages/AlunoPage.tsx';
import { ConvitesPage } from './pages/ConvitesPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { InicioPage } from './pages/InicioPage.tsx';
import { TurmaPage } from './pages/TurmaPage.tsx';
import { HOME_PATH } from './lib/sign-in.ts';

/** While the first GET /api/me is on its way: nothing that could flash and then move. */
function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <output className="flex items-center gap-2 text-[var(--text-soft)]">
        <Spinner size={20} />
        Carregando…
      </output>
    </div>
  );
}

/**
 * Routes. "/convites" and "/turma" are for mentors. "/" is for visitors (a signed-in person goes on to /inicio); "/inicio" is for the signed-in (without a
 * session, back to "/"). Anything else goes to "/".
 */
export function App() {
  const { me, loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <Routes>
      <Route path="/" element={me ? <Navigate to={HOME_PATH} replace /> : <HomePage />} />
      <Route path={HOME_PATH} element={me ? <InicioPage me={me} /> : <Navigate to="/" replace />} />
      <Route path="/convites" element={me?.role === 'mentor' ? <ConvitesPage /> : <Navigate to="/" replace />} />
      <Route path="/turma" element={me?.role === 'mentor' ? <TurmaPage /> : <Navigate to="/" replace />} />
      <Route path="/turma/:id" element={me?.role === 'mentor' ? <AlunoPage /> : <Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
