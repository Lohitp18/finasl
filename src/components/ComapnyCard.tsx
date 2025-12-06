import React from 'react';
import { Building2, MapPin, Users, DollarSign, ArrowRight } from 'lucide-react';

interface Company {
  _id: string;
  companyName: string;
  sector: string;
  logoUrl?: string;
  address: string;
  vacancies: Array<{
    designation: string;
    jobLocation: string;
    ctcFrom: number;
    ctcTo: number;
  }>;
}

interface CompanyCardProps {
  company: Company;
  onClick?: () => void;
}

const CompanyCard: React.FC<CompanyCardProps> = ({ company, onClick }) => {
  return (
    <div 
      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 cursor-pointer border border-gray-100 hover:border-blue-200 hover:-translate-y-1"
      onClick={onClick}
    >
      <div className="flex items-start space-x-5">
        {/* Company Logo/Icon */}
        <div className="flex-shrink-0">
          {company.logoUrl ? (
            <div className="relative">
              <img 
                src={company.logoUrl} 
                alt={`${company.companyName} logo`}
                className="h-20 w-20 object-contain rounded-2xl border-2 border-gray-100 group-hover:border-blue-200 transition-colors duration-300"
              />
              <div className="absolute inset-0 bg-blue-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          ) : (
            <div className="h-20 w-20 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center border-2 border-gray-100 group-hover:border-blue-200 transition-colors duration-300">
              <Building2 className="h-10 w-10 text-blue-600" />
            </div>
          )}
        </div>
        
        {/* Company Details */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Company Name and Sector */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300 truncate">
              {company.companyName}
            </h3>
            <div className="flex items-center space-x-2 mt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                {company.sector}
              </span>
            </div>
          </div>
          
          {/* Location */}
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <span className="truncate">{company.address}</span>
          </div>
          
          {/* Vacancy Information */}
          {company.vacancies && company.vacancies.length > 0 && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors duration-300">
                <Users className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-xs text-gray-500 font-medium">Positions</p>
                  <p className="text-sm font-semibold text-gray-900">{company.vacancies.length}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors duration-300">
                <DollarSign className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-xs text-gray-500 font-medium">Salary Range</p>
                  <p className="text-sm font-semibold text-gray-900">
                    ₹{Math.min(...company.vacancies.map(v => v.ctcFrom))}L - ₹{Math.max(...company.vacancies.map(v => v.ctcTo))}L
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Arrow Indicator */}
        <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-600 transition-colors duration-300">
            <ArrowRight className="h-4 w-4 text-blue-600 group-hover:text-white transition-colors duration-300" />
          </div>
        </div>
      </div>
      
      {/* Hover Effect Border */}
      <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-blue-200 transition-colors duration-300 pointer-events-none"></div>
    </div>
  );
};

export default CompanyCard;