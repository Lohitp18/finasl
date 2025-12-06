/* -------------------- ಕನ್ನಡೀಕರಿಸಿದ HomePage.tsx -------------------- */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Slider from 'react-slick';
import axios from 'axios';

import Header from '../components/Header';

import img from '../images/new (7).jpg'
import event1 from '../images/new (1).jpg';
import event2 from '../images/new (21).jpg';
import event3 from '../images/new (6).jpg';
import event4 from '../images/new (5).jpg';

import {
  GraduationCap,
  Factory,
  Truck,
  Laptop,
  Landmark,
  Heart,
  Pill,
  Tv,
  ShoppingBag,
  HardHat,
  Coffee,
  PhoneIcon
} from 'lucide-react';

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

interface Company {
  _id: string;
  companyName: string;
  jobRole: string;
  vacancies: number;
  eligibility: string;
  salary: string;
  description: string;
}

interface SectorData {
  sector: string;
  highlights: string[];
  companies?: string[];
}

const HomePage: React.FC = () => {
  const [approvedCompanies, setApprovedCompanies] = useState<Company[]>([]);

  useEffect(() => {
    fetchApprovedCompanies();
  }, []);

  const fetchApprovedCompanies = async () => {
    try {
      const response = await axios.get('http://20.40.60.26:3001/api/companies/approved');
      setApprovedCompanies(response.data);
    } catch (error) {
      console.error('Error fetching approved companies:', error);
    }
  };

  const heroSliderSettings = {
    dots: true,
    infinite: true,
    autoplay: true,
    speed: 800,
    autoplaySpeed: 3000,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
  };

  const structuredSectors = [
    { name: 'ಉತ್ಪಾದನಾ ವಲಯ', icon: Factory, color: 'bg-slate-600 hover:bg-slate-700' },
    { name: 'ಲಾಜಿಕ್ಸ್ / ಸಾರಿಗೆ', icon: Truck, color: 'bg-gray-400 hover:bg-gray-500' },
    { name: 'ಐಟಿ / ಐಟಿಎಸ್', icon: Laptop, color: 'bg-gray-400 hover:bg-gray-500' },
    { name: 'ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಹಣಕಾಸು', icon: Landmark, color: 'bg-blue-500 hover:bg-blue-600' },
    { name: 'ಆರೋಗ್ಯ / ಹೆಲ್ತ್ ಕೇರ್', icon: Heart, color: 'bg-pink-500 hover:bg-pink-600' },
    { name: 'ಔಷಧಿ / ಫಾರ್ಮಾ', icon: Pill, color: 'bg-green-500 hover:bg-green-600' },
    { name: 'ಮಾಧ್ಯಮ / ಮೀಡಿಯಾ', icon: Tv, color: 'bg-red-500 hover:bg-red-600' },
    { name: 'ಮಾರಾಟ ಮತ್ತು ಚಿಲ್ಲರೆ', icon: ShoppingBag, color: 'bg-yellow-500 hover:bg-yellow-600' },
    { name: 'ನಿರ್ಮಾಣ / ಕನ್‌ಸ್ಟ್ರಕ್ಷನ್', icon: HardHat, color: 'bg-orange-500 hover:bg-orange-600' },
    { name: 'ಆತಿಥ್ಯ / ಹಾಸ್ಪಿಟಾಲಿಟಿ', icon: Coffee, color: 'bg-gray-400 hover:bg-gray-500' },
    { name: 'ದೂರಸಂಪರ್ಕ / ಟೆಲಿಕಾಂ', icon: PhoneIcon, color: 'bg-blue-600 hover:bg-blue-700' },
    { name: 'ಶಿಕ್ಷಣ / ಎನ್‌ಜಿಒ', icon: GraduationCap, color: 'bg-blue-500 hover:bg-blue-600' },
  ];

  const sectorUrlsMap: { [key: string]: string } = {
    'ಉತ್ಪಾದನಾ ವಲಯ': '#',
    'ಲಾಜಿಕ್ಸ್ / ಸಾರಿಗೆ': '#',
    'ಐಟಿ / ಐಟಿಎಸ್': '#',
    'ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಹಣಕಾಸು': '#',
    'ಆರೋಗ್ಯ / ಹೆಲ್ತ್ ಕೇರ್': '#',
    'ಔಷಧಿ / ಫಾರ್ಮಾ': '#',
    'ಮಾಧ್ಯಮ / ಮೀಡಿಯಾ': '#',
    'ಮಾರಾಟ ಮತ್ತು ಚಿಲ್ಲರೆ': '#',
    'ನಿರ್ಮಾಣ / ಕನ್‌ಸ್ಟ್ರಕ್ಷನ್': '#',
    'ಆತಿಥ್ಯ / ಹಾಸ್ಪಿಟಾಲಿಟಿ': '#',
    'ದೂರಸಂಪರ್ಕ / ಟೆಲಿಕಾಂ': '#',
    'ಶಿಕ್ಷಣ / ಎನ್‌ಜಿಒ': '#',
  };

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">

      {/* ---------------- Hero Slider ---------------- */}
      <section className="w-full relative">
        <Slider {...heroSliderSettings}>
          {[event1, event2, event3, event4].map((img, idx) => (
            <div key={idx}>
              <div className="relative">
                <img
                  src={img}
                  alt={`Slide ${idx}`}
                  className="w-full h-[650px] object-cover rounded-b-3xl shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </Slider>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
            ಉದ್ಯೋಗ ಮೇಳ 2026
          </h1>
          <p className="text-xl text-white/90 drop-shadow-lg">
            ನಿಮ್ಮ ಕನಸಿಗೆ – ನಮ್ಮ ಅವಕಾಶ!
          </p>
        </div>
      </section>

      {/* ---------------- About Section ---------------- */}
      <section className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-4xl font-bold font-serif mb-4">
            ಬಿ. ವೈ. ವಿಜಯೇಂದ್ರ – ಪರಿಚಯ
          </h2>

          <p className="text-gray-700 text-lg leading-relaxed mb-6">
            ಬಿ. ವೈ. ವಿಜಯೇಂದ್ರ ಅವರು ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಯುವ, ಚುರುಕು ರಾಜಕಾರಣಿಗಳಲ್ಲಿ ಒಬ್ಬರು.
            ಅವರು ಶಿಕಾರಿಪುರ ಕ್ಷೇತ್ರದ ಶಾಸಕರಾಗಿದ್ದು, ಜನಸೇವೆಯಲ್ಲಿ ಸದಾ ಮುಂಚೂಣಿಯಲ್ಲಿದ್ದಾರೆ.
            ಪ್ರಸ್ತುತ ಅವರು ಭಾರತೀಯ ಜನತಾ ಪಕ್ಷ ಕರ್ನಾಟಕದ ರಾಜ್ಯಾಧ್ಯಕ್ಷರಾಗಿ ಸೇವೆ ಸಲ್ಲಿಸುತ್ತಿದ್ದಾರೆ.
          </p>

          <Link
            to="/about"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition"
          >
            ಇನ್ನಷ್ಟು ನೋಡಿ
          </Link>
        </div>

        <div className="flex justify-center">
          <img
            src={img}
            alt="Leader"
            className="rounded-lg shadow-md object-contain w-full max-h-[500px]"
          />
        </div>
      </section>

      {/* ---------------- Qualification & Sectors ---------------- */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 mt-20">

        {/* Qualification */}
        <section id="qualification" className="grid grid-cols-2 gap-4">
          <h3 className="text-xl font-serif font-bold col-span-2 text-center">
            ವಿದ್ಯಾರ್ಹತೆ ಆಯ್ಕೆಮಾಡಿ
          </h3>

          {[
            'ಎಸ್‌ಎಸ್ಸೆಲ್ಸಿ',
            'ಪಿಯುಸಿ',
            'ಐಟಿಐ',
            'ಡಿಪ್ಲೊಮಾ',
            'ಯಾವುದೇ ಪದವಿ',
            'ಯಾವುದೇ ಸ್ನಾತಕೋತ್ತರ',
            'ಬಿಇ / ಬಿ.ಟೆಕ್',
            'ಪ್ಯಾರಾ ಮೆಡಿಕಲ್ / ನರ್ಸಿಂಗ್'
          ].map((label, idx) => (
            <button
              key={idx}
              className="w-full h-12 sm:h-14 px-4 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold hover:scale-105 transition"
            >
              {label}
            </button>
          ))}
        </section>

        {/* Sectors */}
        <section id="jobs" className="flex flex-col items-center">
          <h3 className="text-xl font-serif font-bold mb-2 text-center">
            ವಲಯ ಆಯ್ಕೆಮಾಡಿ
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {structuredSectors.map((sector, idx) => {
              const IconComponent = sector.icon;
              const url = sectorUrlsMap[sector.name];

              return (
                <button
                  key={idx}
                  onClick={() => window.open(url, "_self")}
                  className={`flex items-center justify-center space-x-2 px-4 py-4 rounded-full ${sector.color} text-white hover:scale-105 transition`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span>{sector.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* ---------------- Companies Section ---------------- */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">ಭಾಗವಹಿಸುವ ಕಂಪನಿಗಳು</h2>
          <p className="text-gray-600">ನಿಮ್ಮನ್ನು ಕಾಯುತ್ತಿರುವ ಶ್ರೇಷ್ಠ ಕಂಪನಿಗಳ ಪಟ್ಟಿ</p>
        </div>

        <Slider {...heroSliderSettings}>
          {approvedCompanies.map((company) => (
            <div key={company._id} className="p-4">
              <div className="card-hover card p-6 min-h-[150px] flex flex-col justify-center items-center text-center">
                <h3 className="font-bold text-lg text-gray-900 mb-2">
                  {company.companyName}
                </h3>

                <p className="text-gray-600 text-sm mb-2">
                  ಹುದ್ದೆ: {company.jobRole}
                </p>

                <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  {company.vacancies} ಖಾಲಿ ಹುದ್ದೆಗಳು
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </section>
    </div>
  );
};

export default HomePage;
