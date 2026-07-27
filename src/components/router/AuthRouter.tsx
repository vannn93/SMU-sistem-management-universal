import { useAppStore } from '../../stores/useAppStore';
import { LandingPage } from '../landing/LandingPage';
import { LoginPage } from '../auth/LoginPage';
import { ToastContainer } from '../common/ToastContainer';

export const AuthRouter = () => {
  const { currentView, setCurrentView, users, students, loginUser } = useAppStore();

  if (currentView === 'landing') {
    return (
      <>
        <ToastContainer />
        <LandingPage 
          onNavigateToLogin={() => setCurrentView('login')} 
          onGoToLogin={() => setCurrentView('login')} 
        />
      </>
    );
  }

  if (currentView === 'login') {
    return (
      <>
        <ToastContainer />
        <LoginPage
          users={users}
          students={students}
          onLoginSuccess={(user, tabs) => loginUser(user, tabs)}
          onBackToLanding={() => setCurrentView('landing')}
        />
      </>
    );
  }

  return null;
};
