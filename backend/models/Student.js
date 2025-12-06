import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    // Personal Information
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    alternateMobile: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    permanentAddress: {
      type: String,
      required: true,
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
    },
    bloodGroup: {
      type: String,
      trim: true,
    },
    familyAnnualIncome: {
      type: Number,
      min: 0,
    },

    // Highest Education Info
    highestQualification: {
      type: String,
      required: true,
      trim: true,
    },
    college: {
      type: String,
      required: true,
      trim: true,
    },
    university: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },

    // Academic Records (multiple entries)
    academicRecords: [
      {
        qualification: { type: String, trim: true },
        course: { type: String, trim: true },
        specialization: { type: String, trim: true },
        stream: { type: String, trim: true },
        mode: { type: String, trim: true },
        year: { type: String, trim: true },
        percentage: { type: String, trim: true },
      },
    ],

    // Experience (multiple entries)
    experiences: [
      {
        company: { type: String, trim: true },
        designation: { type: String, trim: true },
        fromMonth: { type: String, trim: true },
        toMonth: { type: String, trim: true },
        description: { type: String, trim: true },
      },
    ],

    // Skills / Other Details
    skills: {
      type: [String],
      default: [],
    },
    higherStudies: {
      type: String,
      enum: ['Yes', 'No', ''],
      default: '',
    },
    workShift: {
      type: String,
      enum: ['Yes', 'No', ''],
      default: '',
    },
    license: {
      type: String,
      enum: ['Yes', 'No', ''],
      default: '',
    },

    resumeUrl: {
      type: String,
      default: null,
    },

    // Company Selection
    companySelected: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },

    // Attendance & Identification
    uniqueCode: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    attended: {
      type: Boolean,
      default: false
    },
  },
  {
    timestamps: true,
  }
);

// Auto populate company details
studentSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'companySelected',
    select: 'companyName jobRole',
  });
  next();
});

export const Student = mongoose.model('Student', studentSchema);
