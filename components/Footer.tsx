
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-800 text-stone-200 mt-16">
      <div className="container mx-auto px-6 py-8 text-center">
        <p className="font-['Playfair_Display'] text-xl">&copy; {new Date().getFullYear()} Olivia & Liam's Wedding. All Rights Reserved.</p>
        <p className="mt-2 text-sm text-stone-400">Made with love and a little bit of AI magic.</p>
      </div>
    </footer>
  );
};

export default Footer;
