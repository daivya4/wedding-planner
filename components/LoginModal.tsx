
import React, { useState } from 'react';
import { User } from '../types';
import { XMarkIcon } from './Icon';

interface LoginModalProps {
  onClose: () => void;
  onLogin: (user: User) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ onClose, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === '') {
      setError('Please enter your name.');
      return;
    }
    // This is a simulated login. No password check.
    onLogin({ username: username.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative bg-white rounded-lg shadow-xl p-8 w-full max-w-md m-4" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-600">
          <XMarkIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold mb-2 text-center text-stone-800">Welcome Back!</h2>
        <p className="text-center text-stone-500 mb-6">Enter your name to find your photos.</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="username" className="block text-stone-700 text-sm font-bold mb-2">
              Your Name
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., Aunt Carol"
              className="shadow-sm appearance-none border rounded-lg w-full py-3 px-4 text-stone-700 leading-tight focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="block text-stone-700 text-sm font-bold mb-2">
              Wedding Code (Password)
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter the code from your invitation"
              className="shadow-sm appearance-none border rounded-lg w-full py-3 px-4 text-stone-700 mb-3 leading-tight focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>
           {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
          <div className="flex items-center justify-center">
            <button
              type="submit"
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 px-6 rounded-full focus:outline-none focus:shadow-outline transition-transform transform hover:scale-105"
            >
              Find My Photos
            </button>
          </div>
           <p className="text-center text-xs text-stone-400 mt-4">This is a demo. Any name and password will work.</p>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
