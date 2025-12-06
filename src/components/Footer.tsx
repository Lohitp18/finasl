import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Twitter, Mail, Phone, MapPin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100 pt-16 pb-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* About Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">U</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">ಉದ್ಯೋಗ ಮೇಳ</h3>
                <p className="text-blue-400 text-sm font-medium">2025</p>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed text-sm">
              ಅಲ್ವಾಸ್ ಪ್ರಗತಿ 2025 ವಿದ್ಯಾರ್ಥಿಗಳು ಹಾಗೂ ಉದ್ಯೋಗಾರ್ತಿಗಳನ್ನು ವಿವಿಧ ಕ್ಷೇತ್ರಗಳ ಪ್ರಮುಖ ಕಂಪನಿಗಳೊಂದಿಗೆ
              ಸಂಪರ್ಕಿಸುವ ವೇದಿಕೆಯಾಗಿದೆ. ಇತ್ತೀಚಿನ ಅಧಿಸೂಚನೆಗಳು ಮತ್ತು ಉದ್ಯೋಗಾವಕಾಶಗಳ ಕುರಿತು ನೇರ ನವೀಕರಣ ಪಡೆಯಿರಿ.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white mb-6">ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು</h3>
            <ul className="space-y-3">
              {[
                { name: 'ಮುಖಪುಟ', path: '/' },
                { name: 'ನಮ್ಮ ಬಗ್ಗೆ', path: '/about' },
                { name: 'ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿ', path: '/student-registration' },
                { name: 'ಕಂಪನಿ ನೋಂದಣಿ', path: '/company-requirements' },
                { name: 'ಸಂಪರ್ಕಿಸಿ', path: '/contact' }
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-300 hover:text-blue-400 transition-all duration-300 hover:translate-x-1 inline-block text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white mb-6">ಸಂಪರ್ಕ</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300 text-sm leading-relaxed">
                  ಅಲ್ವಾಸ್ ಎಜುಕೇಶನ್ ಫೌಂಡೇಶನ್, ಮೂಡಬಿದ್ರೆ, ಕರ್ನಾಟಕ
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-blue-400" />
                <a href="mailto:info@alvas.edu.in" className="text-gray-300 hover:text-blue-400 transition-colors duration-300 text-sm">
                  info@alvas.edu.in
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-blue-400" />
                <a href="tel:+911234567890" className="text-gray-300 hover:text-blue-400 transition-colors duration-300 text-sm">
                  +91 12345 67890
                </a>
              </div>
            </div>
          </div>

          {/* Social Media */}
         <div className="w-full h-72 rounded-xl overflow-hidden shadow-lg border border-gray-300">
  <iframe
    title="map"
    width="100%"
    height="100%"
    style={{ border: 0 }}
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.69776695524!2d75.006!3d13.066!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbf3f12fe1b0!2sAlva's%20College!5e0!3m2!1sen!2sin!4v000000"
  ></iframe>
</div>

        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 mt-16 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} ಅಲ್ವಾಸ್ ಪ್ರಗತಿ 2025. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.
          </p>
          <div className="flex justify-center space-x-6 mt-4 text-xs text-gray-500">
            <a href="#" className="hover:text-gray-300 transition-colors duration-300">ಗೌಪ್ಯತಾ ನೀತಿ</a>
            <a href="#" className="hover:text-gray-300 transition-colors duration-300">ಸೇವಾ ನಿಯಮಗಳು</a>
            <a href="#" className="hover:text-gray-300 transition-colors duration-300">ಕುಕೀ ನೀತಿ</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
