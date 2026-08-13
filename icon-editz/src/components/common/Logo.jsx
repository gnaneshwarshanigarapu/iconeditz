import React from 'react';
import { Link } from 'react-router-dom';

const Logo = ({ size = 'w-9 h-9', variant = 'light', showText = true, className = '' }) => {
  return (
    <Link to="/" className={`flex items-center gap-3 group ${className}`}>
      <div className="relative flex-shrink-0">
        <img
          src="/assets/logos/icon-editz.jpg"
          alt="Icon Editz Logo"
          className={`${size} rounded-full object-cover border border-[#242D28] group-hover:border-[#8B4DFF] transition-colors duration-300`}
        />
      </div>
      {showText && (
        <span className="font-bold text-base tracking-tight text-[#F5F5F7] whitespace-nowrap group-hover:text-[#8B4DFF] transition-colors duration-300">
          ICON EDITZ
        </span>
      )}
    </Link>
  );
};

export default Logo;
