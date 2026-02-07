
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import MyPhotosPage from './pages/MyPhotosPage';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import { User } from './types';
import { initGoogleClient, signIn, signOut, listenToSignInStatus } from './services/googleApiService';

type Page = 'home' | 'my-photos';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isGuestLoggedIn, setIsGuestLoggedIn] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  
  const [isGoogleSignedIn, setIsGoogleSignedIn] = useState(false);
  const [isGoogleClientLoaded, setIsGoogleClientLoaded] = useState(false);
  const [isGoogleApiAvailable, setIsGoogleApiAvailable] = useState(false);

  useEffect(() => {
    initGoogleClient((success) => {
      if (success) {
        setIsGoogleApiAvailable(true);
        listenToSignInStatus(setIsGoogleSignedIn);
      } else {
        setIsGoogleApiAvailable(false);
      }
      setIsGoogleClientLoaded(true);
    });
  }, []);

  const handleGuestLogin = (user: User) => {
    setIsGuestLoggedIn(true);
    setCurrentUser(user);
    setIsLoginModalOpen(false);
    setCurrentPage('my-photos');
  };

  const handleGuestLogout = useCallback(() => {
    setIsGuestLoggedIn(false);
    setCurrentUser(null);
    setCurrentPage('home');
  }, []);
  
  const navigate = useCallback((page: Page) => {
    if (page === 'my-photos' && !isGuestLoggedIn) {
      setIsLoginModalOpen(true);
    } else {
      setCurrentPage(page);
    }
  }, [isGuestLoggedIn]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        isGuestLoggedIn={isGuestLoggedIn} 
        onGuestLogout={handleGuestLogout} 
        onGuestLoginClick={() => setIsLoginModalOpen(true)}
        isGoogleSignedIn={isGoogleSignedIn}
        onGoogleSignIn={signIn}
        onGoogleSignOut={signOut}
        navigate={navigate}
        currentPage={currentPage}
        isGoogleApiAvailable={isGoogleApiAvailable}
      />
      <main className="flex-grow">
        {currentPage === 'home' && <HomePage isGoogleSignedIn={isGoogleSignedIn} onGoogleSignIn={signIn} isGoogleApiAvailable={isGoogleApiAvailable} />}
        {currentPage === 'my-photos' && isGuestLoggedIn && <MyPhotosPage user={currentUser} isGoogleApiAvailable={isGoogleApiAvailable} />}
      </main>
      <Footer />
      {isLoginModalOpen && (
        <LoginModal 
          onClose={() => setIsLoginModalOpen(false)}
          onLogin={handleGuestLogin}
        />
      )}
    </div>
  );
};

export default App;
