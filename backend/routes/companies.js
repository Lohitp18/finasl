import express from 'express';
import { Company } from '../models/Company.js';

const router = express.Router();

// 🎯 GET COMPANY BY EMAIL - For requirements form
router.get("/by-email", async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ 
        success: false,
        message: 'Email parameter is required' 
      });
    }

    const company = await Company.findOne({ contactEmail: email });
  
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.json({
      success: true,
      company: {
        _id: company._id,
        companyName: company.companyName,
        companySector: company.companySector,
        contactPerson: company.contactPerson,
        contactEmail: company.contactEmail,
        contactPhone: company.contactPhone,
        companyAddress: company.companyAddress,
        status: company.status,
        fullAddress: company.fullAddress
      }
    });
  } catch (error) {
    console.error('Get company by email error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch company',
      error: error.message 
    });
  }
});

// 🎯 SUBMIT COMPANY REQUIREMENTS - Simple form submission
router.post("/requirements", async (req, res) => {
  try {
    const requirementsData = req.body;

    // Basic validations
    const errors = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!requirementsData?.companyName || !String(requirementsData.companyName).trim()) {
      errors.push({ field: 'companyName', message: 'Company Name is required' });
    }
    if (!requirementsData?.contactEmail || !emailRegex.test(String(requirementsData.contactEmail))) {
      errors.push({ field: 'contactEmail', message: 'Valid Contact Email is required' });
    }
    if (Array.isArray(requirementsData?.vacancies)) {
      requirementsData.vacancies.forEach((v, idx) => {
        if (v?.vacancies !== undefined && v?.vacancies !== null && `${v.vacancies}`.trim() !== '' && isNaN(Number(v.vacancies))) {
          errors.push({ field: `vacancies.${idx}.vacancies`, message: 'Number of Vacancies must be a number' });
        }
      });
    }
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const mappedVacancies = Array.isArray(requirementsData.vacancies)
      ? requirementsData.vacancies.map((v) => {
          const rawCount = v?.vacancies;
          const numCount = (rawCount !== undefined && rawCount !== null && `${rawCount}`.trim() !== '' && !isNaN(Number(rawCount))) ? Number(rawCount) : undefined;
          return {
            qualification: v?.qualification || '',
            course: v?.course || '',
            stream: v?.stream || '',
            ctcFrom: v?.ctcFrom || '',
            ctcTo: v?.ctcTo || '',
            expFrom: v?.expFrom || '',
            expTo: v?.expTo || '',
            designation: v?.designation || '',
            percentage: v?.percentage || '',
            jobLocation: v?.jobLocation || '',
            vacancies: (numCount !== undefined && numCount >= 1) ? numCount : undefined,
            description: v?.description || '',
            skills: Array.isArray(v?.skills) ? v.skills : [],
            benefits: Array.isArray(v?.benefits) ? v.benefits : []
          };
        })
      : [];

    const mappedExecutives = Array.isArray(requirementsData.executives)
      ? requirementsData.executives.map((e) => {
          const gender = ['Male','Female','Other'].includes(e?.gender) ? e.gender : undefined;
          return {
            name: e?.name || '',
            designation: e?.designation || '',
            mobile: e?.mobile || '',
            email: e?.email || '',
            ...(gender ? { gender } : {}),
            department: e?.department || ''
          };
        })
      : [];

    const interviewProcess = requirementsData?.interviewProcess && typeof requirementsData.interviewProcess === 'object'
      ? {
          round1: requirementsData.interviewProcess.round1 || '',
          round2: requirementsData.interviewProcess.round2 || '',
          round3: requirementsData.interviewProcess.round3 || ''
        }
      : undefined;

    // Map address string to object shape if provided
    const mappedAddress = requirementsData.companyAddress
      ? (typeof requirementsData.companyAddress === 'string'
          ? { street: requirementsData.companyAddress, country: 'India' }
          : { ...requirementsData.companyAddress, country: requirementsData.companyAddress.country || 'India' }
        )
      : undefined;

    // Sanitize accommodation enums
    const validAcc = (val) => ['Yes','No','Limited'].includes(val);
    const mappedAccommodation = requirementsData?.accommodation && typeof requirementsData.accommodation === 'object'
      ? {
          ...(validAcc(requirementsData.accommodation.male) ? { male: requirementsData.accommodation.male } : {}),
          ...(validAcc(requirementsData.accommodation.female) ? { female: requirementsData.accommodation.female } : {}),
          ...(requirementsData.accommodation.checkIn ? { checkIn: requirementsData.accommodation.checkIn } : {}),
          ...(requirementsData.accommodation.checkOut ? { checkOut: requirementsData.accommodation.checkOut } : {}),
          ...(requirementsData.accommodation.costPerDay ? { costPerDay: requirementsData.accommodation.costPerDay } : {}),
          ...(Array.isArray(requirementsData.accommodation.facilities) ? { facilities: requirementsData.accommodation.facilities } : {})
        }
      : undefined;

    // Sanitize transportation enums
    const validMode = (m) => ['Bus','Train','Flight','Car','Other'].includes(m);
    const validCover = (c) => ['Full','Partial','None'].includes(c);
    const mappedTransportation = requirementsData?.transportation && typeof requirementsData.transportation === 'object'
      ? {
          ...(requirementsData.transportation.from ? { from: requirementsData.transportation.from } : {}),
          ...(requirementsData.transportation.to ? { to: requirementsData.transportation.to } : {}),
          ...(requirementsData.transportation.pickupDate ? { pickupDate: requirementsData.transportation.pickupDate } : {}),
          ...(requirementsData.transportation.pickupTime ? { pickupTime: requirementsData.transportation.pickupTime } : {}),
          ...(validMode(requirementsData.transportation.mode) ? { mode: requirementsData.transportation.mode } : {}),
          ...(validCover(requirementsData.transportation.costCovered) ? { costCovered: requirementsData.transportation.costCovered } : {})
        }
      : undefined;

    // Only persist sector if valid per schema enum
    const allowedSectors = [
      'IT/Software', 'Manufacturing', 'Healthcare', 'Finance', 'Education',
      'Retail', 'Automotive', 'Telecommunications', 'Energy', 'Consulting',
      'Media/Entertainment', 'Real Estate', 'Transportation', 'Other'
    ];
    const sectorValue = allowedSectors.includes(requirementsData.companySector)
      ? requirementsData.companySector
      : undefined;

    const companyData = {
      companyName: requirementsData.companyName,
      companySector: sectorValue,
      companyAddress: mappedAddress,
      contactPerson: requirementsData.contactPerson || undefined,
      contactEmail: requirementsData.contactEmail,
      contactPhone: requirementsData.contactPhone || undefined,
      vacancies: mappedVacancies,
      executives: mappedExecutives,
      ...(interviewProcess ? { interviewProcess } : {}),
      ...(mappedAccommodation ? { accommodation: mappedAccommodation } : {}),
      ...(mappedTransportation ? { transportation: mappedTransportation } : {}),
      ...(requirementsData.facilities ? { facilities: requirementsData.facilities } : {}),
      ...(requirementsData.aptitudeOnline ? { aptitudeOnline: requirementsData.aptitudeOnline } : {}),
      ...(requirementsData.writtenTest ? { writtenTest: requirementsData.writtenTest } : {}),
      status: 'pending',
      registrationDate: new Date(),
      lastUpdated: new Date(),
      requirementsSubmitted: true,
      requirementsSubmittedAt: new Date()
    };

    const company = await Company.create(companyData);

    res.json({
      success: true,
      message: 'Company requirements submitted successfully! Your application is pending approval.',
      company: {
        _id: company._id,
        companyName: company.companyName,
        status: company.status,
        requirementsSubmitted: company.requirementsSubmitted
      }
    });
  } catch (error) {
    console.error('Company requirements error:', error);
    const isValidation = error?.name === 'ValidationError';
    const details = isValidation ? Object.values(error.errors || {}).map((e) => ({
      field: e.path,
      message: e.message
    })) : undefined;
    res.status(isValidation ? 400 : 500).json({ 
      success: false,
      message: isValidation ? 'Validation failed' : 'Failed to submit requirements',
      errors: details,
      error: isValidation ? undefined : error.message 
    });
  }
});

// Get company by ID (public)
router.get("/:id", async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ 
        success: false,
        message: "Company not found" 
      });
    }

    // Only return approved companies publicly
    if (company.status !== 'approved') {
      return res.status(403).json({ 
        success: false,
        message: "Company information not available" 
      });
    }

    res.json({
      success: true,
      company: company
    });
  } catch (error) {
    console.error("Get company error:", error);
    res.status(500).json({ 
      success: false,
      message: "Failed to fetch company",
      error: error.message 
    });
  }
});

export default router;
