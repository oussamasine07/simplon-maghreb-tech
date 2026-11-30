import { NavLink, Outlet, useMatch } from 'react-router';
import { useAuth } from '../auth/AuthContext';

function navClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'nav-link active' : 'nav-link';
}

export function Layout() {
  const { user, logout } = useAuth();
  // « Générer un brief » est sous /briefs : on évite de surligner aussi « Briefs ».
  const isGeneratePage = useMatch('/briefs/generate') !== null;

  return (
    <div className="app">
      <header className="header">
        <NavLink to="/documents" className="brand">
          BriefLab
        </NavLink>
        <nav className="nav">
          <NavLink to="/documents" className={navClass}>
            Documents
          </NavLink>
          <NavLink to="/briefs" className={({ isActive }) => navClass({ isActive: isActive && !isGeneratePage })}>
            Briefs
          </NavLink>
          <NavLink to="/competences" className={navClass}>
            Référentiel
          </NavLink>
          <NavLink to="/assistant" className={navClass}>
            Assistant référentiel
          </NavLink>
          <NavLink to="/briefs/generate" className={navClass}>
            Générer un brief
          </NavLink>
        </nav>
        <div className="user-menu">
          {user && <span className="user-name">{user.name}</span>}
          <button type="button" className="button button-secondary" onClick={logout}>
            Déconnexion
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
