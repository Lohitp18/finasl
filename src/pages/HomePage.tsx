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

// Example images for hero/about
import hero1 from '../images/banner-4.jpg';
import hero2 from '../images/banner-4.jpg';
import about1 from '../images/banner-4.jpg';
import about2 from '../images/banner-4.jpg';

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
  const [sectorData, setSectorData] = useState<SectorData[]>([]);

  useEffect(() => {
    fetchApprovedCompanies();
    // Load sectorData if dynamic; else keep static
  }, []);

  const fetchApprovedCompanies = async () => {
    try {
      const response = await axios.get('http://20.40.60.26:3001/api/companies/approved');
      setApprovedCompanies(response.data);
    } catch (error) {
      console.error('Error fetching approved companies:', error);
    }
  };

  // Hero slider settings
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

  const sectorSliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 640, settings: { slidesToShow: 1 } },
    ],
  };

  // Qualification Section
  const colorCategories: { [key: string]: string } = {
    'SSLC': '#', 'PUC': '#', 'ITI': '#', 'Any Degree': '#', 'Any PG': '#',
    'BPHARM/MPHARMA': '#', 'BSC/MSC': '#', 'BCOM/BBM': '#', 'MCom/MBA': '#',
    'BE/B.TECH': '#', 'DIPLOMA': '#', 'MEDICAL/': '#'
  };

  const colorCategoriesStyling: { [key: string]: { color: string; textColor: string; kannada: string } } = {
    'SSLC': { color: 'from-red-500 to-red-700', textColor: 'text-white', kannada: 'ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ' },
    'PUC': { color: 'from-red-500 to-red-700', textColor: 'text-white', kannada: 'ಪಿಯುಸಿ' },
    'ITI': { color: 'from-yellow-400 to-orange-500', textColor: 'text-black', kannada: 'ಐಟಿಐ' },
    'DIPLOMA': { color: 'from-pink-400 to-pink-600', textColor: 'text-white', kannada: 'ಡಿಪ್ಲೊಮಾ' },
    'MEDICAL/': { color: 'from-gray-200 to-gray-400', textColor: 'text-black', kannada: 'Paramedicals/Nursing/ಹೆಲ್ತ್‌ಕೇರ್' },
    'BE/B.TECH': { color: 'from-blue-400 to-blue-600', textColor: 'text-white', kannada: 'ಬಿಇ / ಬಿ.ಟೆಕ್' },
    'Any Degree': { color: 'from-green-400 to-green-600', textColor: 'text-white', kannada: 'ಯಾವುದೇ ಪದವೀ' },
    'Any PG': { color: 'from-yellow-300 to-yellow-500', textColor: 'text-black', kannada: 'ಸ್ನಾತಕೋತ್ತರರು' },
  };

  const structuredSectors = [
    { name: 'Manufacturing', icon: Factory, color: 'bg-slate-600 hover:bg-slate-700' },
    { name: 'Logistics', icon: Truck, color: 'bg-gray-400 hover:bg-gray-500' },
    { name: 'IT&ITES', icon: Laptop, color: 'bg-gray-400 hover:bg-gray-500' },
    { name: 'Banking and Financial Services', icon: Landmark, color: 'bg-blue-500 hover:bg-blue-600' },
    { name: 'Healthcare', icon: Heart, color: 'bg-pink-500 hover:bg-pink-600' },
    { name: 'Pharmaceuticals', icon: Pill, color: 'bg-green-500 hover:bg-green-600' },
    { name: 'Media', icon: Tv, color: 'bg-red-500 hover:bg-red-600' },
    { name: 'Sales and Retail', icon: ShoppingBag, color: 'bg-yellow-500 hover:bg-yellow-600' },
    { name: 'Construction', icon: HardHat, color: 'bg-orange-500 hover:bg-orange-600' },
    { name: 'Hospitality', icon: Coffee, color: 'bg-gray-400 hover:bg-gray-500' },
    { name: 'Telecom', icon: PhoneIcon, color: 'bg-blue-600 hover:bg-blue-700' },
    { name: 'Education/NGO', icon: GraduationCap, color: 'bg-blue-500 hover:bg-blue-600' },
  ];

  const sectorUrlsMap: { [key: string]: string } = {
    'Manufacturing': '#', 'Logistics': '#', 'IT&ITES': '#',
    'Banking and Financial Services': '#', 'Healthcare': '#', 'Pharmaceuticals': '#',
    'Media': '#', 'Sales and Retail': '#', 'Construction': '#', 'Hospitality': '#',
    'Telecom': '#', 'Education/NGO': '#'
  };

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
     

      {/* Hero Image Slider */}
      <section className="w-full relative">
        <Slider {...heroSliderSettings}>
          {[event1, event2,event3,event4].map((img, idx) => (
            <div key={idx}>
              <div className="relative">
<img src={img} alt={`Slide ${idx}`} className="w-full h-[650px] object-cover rounded-b-3xl shadow-2xl"/>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-b-3xl"></div>
              </div>
            </div>
          ))}
        </Slider>
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">ಉದ್ಯೋಗ ಮೇಳ 2026</h1>
          <p className="text-xl text-white/90 drop-shadow-lg">Connecting Dreams to Opportunities</p>
        </div>
      </section>

      {/* About Section */}
     <section className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
  {/* Left Content */}
  <div>
    <h2 className="text-4xl font-bold font-serif mb-4">ಬಿ. ವೈ. ವಿಜಯೇಂದ್ರ – ಪರಿಚಯ</h2>
    <p className="text-gray-700 text-lg leading-relaxed mb-6">
     ಬಿ. ವೈ. ವಿಜಯೇಂದ್ರ ಅವರು ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಯುವ ರಾಜಕಾರಣಿಗಳಲ್ಲಿ ಒಬ್ಬರಾಗಿದ್ದು, ಶಿಕಾರಿಪುರ ವಿಧಾನಸಭಾ ಕ್ಷೇತ್ರದ ಶಾಸಕರಾಗಿದ್ದಾರೆ. ಸಂಘಟನಾ ನೈಪುಣ್ಯ, ಸಾರ್ವಜನಿಕ ಸೇವೆಯ ಒಲವು ಮತ್ತು ಜನಸಂಪರ್ಕದ ಸಾಮರ್ಥ್ಯದಿಂದಾಗಿ ಅವರು ರಾಜ್ಯದ ರಾಜಕೀಯ ಕ್ಷೇತ್ರದಲ್ಲಿ ವೇಗವಾಗಿ ಗಮನ ಸೆಳೆದಿದ್ದಾರೆ.

ಪ್ರಸ್ತುತ ಅವರು ಭಾರತೀಯ ಜನತಾ ಪಕ್ಷ ಕರ್ನಾಟಕ ರಾಜ್ಯಾಧ್ಯಕ್ಷರಾಗಿ ಸೇವೆ ಸಲ್ಲಿಸುತ್ತಿದ್ದು, ಪಕ್ಷವನ್ನು ಗ್ರಾಮದಿಂದ ನಗರವರೆಗಿನ ಎಲ್ಲಾ ಮಟ್ಟಗಳಲ್ಲಿ ಬಲಪಡಿಸುವ ಜವಾಬ್ದಾರಿಯನ್ನು ನಿಭಾಯಿಸುತ್ತಿದ್ದಾರೆ.
    </p>
   <Link
      to="/about"
      className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition"
    >
      Know More
    </Link>
  </div>

  {/* Right Image */}
  <div className="flex justify-center">
    <img
      src={img} // use only one image here
      alt="G. Shankar Sir"
      className="rounded-lg shadow-md object-contain w-full max-h-[500px]"
    />
  </div>
</section>


      {/* Qualification & Sector Sections */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 mt-20">
        {/* Qualification */}
        <section id="qualification" className="grid grid-cols-2 gap-4">
          <h3 className="text-xl font-serif font-bold col-span-2 text-center">Select your qualification/</h3>
          <p className="text-gray-600 col-span-2 text-center font-serif font-bold">ವಿದ್ಯಾರ್ಹತೆ ಆಯ್ಕೆ ಮಾಡಿ</p>
          {Object.entries(colorCategories).map(([label, url], idx) => (
            <button
              key={idx}
              onClick={() => window.open(url, "_self")}
              className={`w-full h-12 sm:h-14 px-4 rounded-full bg-gradient-to-r from-red-400 to-red-600 text-white font-bold hover:scale-105 transition`}
            >
              {label}
            </button>
          ))}
        </section>

        {/* Sector/Jobs */}
        <section id="jobs" className="flex flex-col items-center">
          <h3 className="text-xl font-serif font-bold mb-2 text-center">Select your sector/</h3>
          <p className="text-gray-600 mb-6 text-center font-serif font-bold">ನಿಮ್ಮ ವಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {Object.entries(sectorUrlsMap).map(([label, url], idx) => {
              const sectorInfo = structuredSectors.find(s => s.name === label);
              const IconComponent = sectorInfo?.icon;
              const color = sectorInfo?.color || 'bg-gray-500 hover:bg-gray-600';
              const textColor = 'text-white';
              return (
                <button
                  key={idx}
                  onClick={() => window.open(url, "_self")}
                  className={`flex items-center justify-center space-x-2 px-4 py-4 rounded-full ${color} ${textColor} hover:scale-105 transition`}
                >
                  {IconComponent && <IconComponent className="w-5 h-5"/>}
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      {/* Participating Companies */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="section-title">Participating Companies</h2>
          <p className="section-subtitle">Connect with leading companies across various sectors</p>
        </div>
        <Slider {...sectorSliderSettings}>
          {approvedCompanies.map((company) => (
            <div key={company._id} className="p-4">
              <div className="card-hover card p-6 min-h-[150px] flex flex-col justify-center items-center text-center">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{company.companyName}</h3>
                <p className="text-gray-600 text-sm mb-2">{company.jobRole}</p>
                <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  {company.vacancies} vacancies
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </section>

      
    </div>
  )
}

export default HomePage;
