import React from 'react';
import { Link } from 'react-router-dom';
import profile from '../data/profile.json';

const Navbar = () => {

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-black text-white border-b border-zinc-800 backdrop-blur-sm bg-black/90">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo Area */}
        <Link to="/" className="text-lg sm:text-xl font-bold tracking-tighter hover:text-zinc-300 transition-colors">
          PORTFOLIO
        </Link>

        {/* Links */}
        <div className="flex items-center gap-3 sm:gap-8 text-xs sm:text-sm font-medium">
          <Link to="/" className="hover:text-zinc-300 transition-colors">作品</Link>
          <Link to="/gallery" className="hover:text-zinc-300 transition-colors">摄影</Link>
          <span className="hidden sm:inline text-zinc-600">/</span>
          <a href={`mailto:${profile.socialLinks.email}`} className="hover:text-zinc-300 transition-colors">联系</a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
