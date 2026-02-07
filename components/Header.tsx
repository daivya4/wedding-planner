
import React from 'react';
import { CameraIcon, HomeIcon, UserCircleIcon, ArrowRightOnRectangleIcon } from './Icon';

interface HeaderProps {
  isGuestLoggedIn: boolean;
  onGuestLogout: () => void;
  onGuestLoginClick: () => void;
  isGoogleSignedIn: boolean;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  navigate: (page: 'home' | 'my-photos') => void;
  currentPage: 'home' | 'my-photos';
  isGoogleApiAvailable: boolean;
}

const NavLink: React.FC<{
  onClick: () => void;
  isActive: boolean;
  children: React.ReactNode;
}> = ({ onClick, isActive, children }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors duration-300 ${
      isActive
        ? 'bg-stone-800 text-stone-50'
        : 'text-stone-600 hover:bg-stone-200'
    }`}
  >
    {children}
  </button>
);

const Header: React.FC<HeaderProps> = ({ 
  isGuestLoggedIn, onGuestLogout, onGuestLoginClick, 
  isGoogleSignedIn, onGoogleSignIn, onGoogleSignOut,
  navigate, currentPage, isGoogleApiAvailable
}) => {
  return (
    <header className="sticky top-0 z-50 bg-stone-50/80 backdrop-blur-lg shadow-sm">
      <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-2xl font-semibold text-stone-800 cursor-pointer" onClick={() => navigate('home')}>
           <CameraIcon className="w-8 h-8 text-rose-400" />
           <h1 className="font-['Playfair_Display']">Ever After AI</h1>
        </div>
        <div className="flex items-center space-x-2">
           <NavLink onClick={() => navigate('home')} isActive={currentPage === 'home'}>
              <HomeIcon className="w-5 h-5"/>
              <span>Home</span>
           </NavLink>
           <NavLink onClick={() => navigate('my-photos')} isActive={currentPage === 'my-photos'}>
              <UserCircleIcon className="w-5 h-5" />
              <span>My Photos (Guest)</span>
           </NavLink>
           {isGoogleApiAvailable && (
            isGoogleSignedIn ? (
              <button onClick={onGoogleSignOut} className="px-4 py-2 rounded-full transition-colors duration-300 bg-green-100 text-green-800 text-sm font-semibold hover:bg-green-200">
                Google Connected
              </button>
            ) : (
              <button onClick={onGoogleSignIn} className="px-4 py-2 rounded-full transition-colors duration-300 bg-blue-500 text-white hover:bg-blue-600 font-semibold">
                Connect Google
              </button>
            )
           )}
          {isGuestLoggedIn ? (
            <button onClick={onGuestLogout} className="flex items-center space-x-2 px-4 py-2 rounded-full transition-colors duration-300 bg-rose-500 text-white hover:bg-rose-600">
              <ArrowRightOnRectangleIcon className="w-5 h-5"/>
              <span>Guest Logout</span>
            </button>
          ) : (
            <button onClick={onGuestLoginClick} className="flex items-center space-x-2 px-4 py-2 rounded-full transition-colors duration-300 bg-stone-800 text-white hover:bg-stone-900">
               <span>Guest Login</span>
            </button>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
