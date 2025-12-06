import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logo from "../images/new (12).jpg";
import R from "../images/R.png"

const Header: React.FC = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'ಮುಖಪುಟ', path: '/' },
    { name: 'ಬಗ್ಗೆ', path: '/about' },
    { name: 'ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿ', path: '/student-registration' },
    { name: 'ಕಂಪನಿ ನೋಂದಣಿ', path: '/company-requirements' },
    { name: 'ಸಂಪರ್ಕಿಸಿ', path: '/contact' },
    // { name: 'ನಿರ್ವಾಹಕ', path: '/admin-dashboard' },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-50 w-full">

      {/* TOP ROW → LOGO + TITLE (CENTER) */}
      <div className="w-full px-4 sm:px-8 lg:px-14 py-3">
        <div className="flex items-center justify-center text-center gap-4">

          {/* Logo */}
          <img
            src={logo}
            alt="Logo"
            className="h-16 w-auto object-contain"
          />

          {/* Title */}
          <Link to="/" className="flex flex-col items-start sm:items-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              ಶಿಕಾರಿಪುರ ಉದ್ಯೋಗ ಮೇಳ 2026
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              ಸ್ವಾಮಿ ವಿವೇಕಾನಂದ ವಿದ್ಯಾ ಸಂಸ್ಥೆ ಮತ್ತು ಆಳ್ವಾಸ್ ಎಜುಕೇಶನ್ ಫೌಂಡೇಶನ್ ಸಹಯೋಗದಲ್ಲಿ
            </p>
          </Link>
           <img
            src={R}
            alt="Logo"
            className="h-16 w-auto object-contain"
          />

        </div>
      </div>

      {/* NAVIGATION BAR */}
      <div className="w-full border-t border-gray-100 px-4 sm:px-8 lg:px-14">
        <div className="flex justify-between items-center h-16">

          {/* DESKTOP NAV */}
          <nav className="hidden lg:flex items-center space-x-4 mx-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  px-5 py-2 rounded-xl text-base font-semibold transition-all duration-300
                  ${
                    location.pathname === item.path
                      ? 'text-white bg-gradient-to-r from-blue-600 to-blue-700 shadow-md'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }
                `}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden ml-auto p-3 rounded-xl hover:bg-gray-100 transition-all"
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 shadow-md">
          <nav className="flex flex-col space-y-1 px-6 py-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`
                  px-4 py-3 rounded-lg text-base font-semibold transition-all
                  ${
                    location.pathname === item.path
                      ? 'text-white bg-blue-600'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }
                `}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      )}

    </header>
  );
};

export default Header;
