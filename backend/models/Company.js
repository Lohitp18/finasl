import mongoose from "mongoose";

const vacancySchema = new mongoose.Schema({
  qualification: { type: String, required: false },
  course: String,
  stream: String,
  ctcFrom: { type: String, required: false },
  ctcTo: { type: String, required: false },
  expFrom: String,
  expTo: String,
  designation: { type: String, required: false },
  percentage: String,
  jobLocation: { type: String, required: false },
  vacancies: { type: Number, required: false, min: 1 },
  description: String,
  skills: [String],
  benefits: [String]
}, { _id: false });

const executiveSchema = new mongoose.Schema({
  name: { type: String, required: false },
  designation: { type: String, required: false },
  mobile: { type: String, required: false },
  email: { type: String, required: false },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  department: String
}, { _id: false });

const accommodationSchema = new mongoose.Schema({
  male: { type: String, enum: ['Yes', 'No', 'Limited'] },
  female: { type: String, enum: ['Yes', 'No', 'Limited'] },
  checkIn: String,
  checkOut: String,
  costPerDay: String,
  facilities: [String]
}, { _id: false });

const transportationSchema = new mongoose.Schema({
  from: String,
  to: String,
  pickupDate: String,
  pickupTime: String,
  mode: { type: String, enum: ['Bus', 'Train', 'Flight', 'Car', 'Other'] },
  costCovered: { type: String, enum: ['Full', 'Partial', 'None'] }
}, { _id: false });

const interviewProcessSchema = new mongoose.Schema({
  round1: String,
  round2: String,
  round3: String,
  totalRounds: { type: Number, default: 1 },
  duration: String,
  mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'] }
}, { _id: false });

const aptitudeOnlineSchema = new mongoose.Schema({
  onlineExam: { type: Boolean, default: false },
  aptitudeExam: { type: Boolean, default: false },
  noOfComputers: String,
  systemReq: String,
  examDuration: String,
  examDate: String
}, { _id: false });

const writtenTestSchema = new mongoose.Schema({
  hasWrittenTest: { type: Boolean, default: false },
  seatingCapacity: String,
  duration: String,
  subjects: [String]
}, { _id: false });

const companySchema = new mongoose.Schema({
  // Basic Company Information
  companyName: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 100
  },
  companySector: { 
    type: String, 
    required: false,
    enum: [
      'IT/Software', 'Manufacturing', 'Healthcare', 'Finance', 'Education',
      'Retail', 'Automotive', 'Telecommunications', 'Energy', 'Consulting',
      'Media/Entertainment', 'Real Estate', 'Transportation', 'Other'
    ]
  },
  companyAddress: {
    street: String,
    city: { type: String, required: false },
    state: { type: String, required: false },
    pincode: { type: String, required: false },
    country: { type: String, default: 'India' }
  },
  companyWebsite: String,
  companySize: {
    type: String,
    enum: ['1-50', '51-200', '201-500', '501-1000', '1000+']
  },
  companyType: {
    type: String,
    enum: ['Startup', 'MNC', 'Government', 'Private Limited', 'Public Limited', 'Partnership', 'Other']
  },
  establishedYear: Number,

  // Contact Information
  contactPerson: { 
    type: String, 
    required: false,
    trim: true
  },
  contactEmail: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true
  },
  contactPhone: { 
    type: String, 
    required: false,
    trim: true
  },
  alternateContact: String,

  // Job Details
  jobRole: { type: String, required: false },
  vacancies: [vacancySchema],
  totalVacancies: { type: Number, default: 0 },
  
  // Company Representatives
  executives: [executiveSchema],
  hrContact: {
    name: String,
    email: String,
    phone: String
  },

  // Accommodation & Transportation
  accommodation: accommodationSchema,
  transportation: transportationSchema,

  // Interview Process
  interviewProcess: interviewProcessSchema,
  
  // Facilities & Benefits
  facilities: mongoose.Schema.Types.Mixed,
  benefits: [String],
  perks: [String],

  // Testing & Assessment
  aptitudeOnline: aptitudeOnlineSchema,
  writtenTest: writtenTestSchema,
  
  // Additional Requirements
  documentsRequired: [String],
  dressCode: String,
  workTimings: String,
  workDays: [String],

  // Approval & Status
  status: { 
    type: String, 
    enum: ["pending", "approved", "rejected"], 
    default: "pending" 
  },
  approvalDate: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  rejectionReason: String,
  rejectionDate: Date,
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },

  // Registration Details
  registrationDate: { type: Date, default: Date.now },
  lastUpdated: { type: Date, default: Date.now },
  
  // Requirements Submission
  requirementsSubmitted: { type: Boolean, default: false },
  requirementsSubmittedAt: Date,
  
  // Notes & Comments
  adminNotes: String,
  specialInstructions: String,

  // Verification
  isVerified: { type: Boolean, default: false },
  verificationDate: Date,
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }

}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full address
companySchema.virtual('fullAddress').get(function() {
  const addr = this.companyAddress;
  if (!addr) return '';
  return [addr.street, addr.city, addr.state, addr.pincode, addr.country]
    .filter(Boolean)
    .join(', ');
});

// Virtual for contact info
companySchema.virtual('primaryContact').get(function() {
  return {
    name: this.contactPerson,
    email: this.contactEmail,
    phone: this.contactPhone
  };
});

// Pre-save middleware to update total vacancies
companySchema.pre('save', function(next) {
  if (this.vacancies && this.vacancies.length > 0) {
    this.totalVacancies = this.vacancies.reduce((sum, vacancy) => sum + (vacancy.vacancies || 0), 0);
  }
  this.lastUpdated = new Date();
  next();
});

// Index for better query performance
companySchema.index({ companyName: 1, status: 1 });
companySchema.index({ contactEmail: 1 });
companySchema.index({ status: 1, createdAt: -1 });
companySchema.index({ companySector: 1, status: 1 });

export const Company = mongoose.model("Company", companySchema);
