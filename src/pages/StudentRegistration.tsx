import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import axios from "axios";
import { CheckCircle, User, GraduationCap, Briefcase, FileText, ArrowRight } from "lucide-react";
import Select, { MultiValue } from "react-select";

/* -------------------- Interfaces -------------------- */
interface Company {
  _id: string;
  companyName: string;
  jobRole: string;
}

type QualificationKey =
  | "SSLC"
  | "PUC"
  | "ITI"
  | "Diploma"
  | "Degree"
  | "Post Graduation";

interface AcademicRecord {
  qualification: QualificationKey;
  notApplicable?: boolean;
  course?: string;
  otherCourse?: string;
  specialization?: string;
  otherSpecialization?: string;
  stream?: string;
  mode?: string;
  year?: string;
  percentage?: string;
}

interface Experience {
  company: string;
  designation: string;
  fromMonth: string;
  toMonth: string;
  description: string;
}

interface FormData {
  fullName: string;
  gender: string;
  mobile: string;
  state: string;
  district: string;
  altMobile?: string;
  bloodGroup?: string;
  email: string;
  dob: string;
  pincode: string;
  income?: string;
  address: string;

  highestQualification: string;
  college: string;
  university: string;
  location: string;
  academicRecords: AcademicRecord[];

  experiences: Experience[];

  higherStudies: string;
  workShift: string;
  license: string;

  companySelected?: string;
  resume?: FileList;

  preferredLocation?: { value: string; label: string }[];
  preferredLocationOther?: string;
}

/* -------------------- Constants -------------------- */
const QUALIFICATIONS: QualificationKey[] = [
  "SSLC",
  "PUC",
  "ITI",
  "Diploma",
  "Degree",
  "Post Graduation",
];

const PUC_STREAMS = ["Arts", "Commerce", "Science"];

const DEGREE_COURSES = [
  "ANM","BA","BBM","BCom","BE/BTech","BEd","BHMS","BHEd",
  "BPharm","BSc","BAMS","BBA","BCA","BDS","BHM","BHS",
  "BNYS","BPT","BSW","BVA","EEG","GNM","LLB","MBBS",
  "Microbiology","Others",
];

const PG_COURSES = [
  "DNB","MCh","MA","MCom","MDS","ME/MTech","MEd","MHRD","MPharm",
  "MS","MSW","MSc","MBA","MCA","MD","MHA","MHM","MPT","PGDDC","Others",
];

const specializationOptions: Record<string, string[]> = {
  BA: ["EHB","EHC","EJP","HBC","HEP","HES","HPS","HRD","KPS","PEPS","Others"],
  BBM: ["Finance","Human Resources","Marketing","Others"],
  "BE/BTech": [
    "Aeronautical Engineering","Automobile Engineering","Biomedical Engineering","Biotechnology",
    "Ceramics and Cement Technology","Chemical Engineering","Civil Engineering","Computer Engineering",
    "Computer Science and Engineering","Electrical and Electronics Engineering","Electronics and Communication Engineering",
    "Environmental Engineering","Food Technology","Industrial and Production Engineering","Industrial Engineering and Management",
    "Information Science and Engineering","Information Technology","Instrumentation Technology",
    "Manufacturing Science and Engineering","Marine Engineering","Mechanical Engineering","Mechatronics Engineering",
    "Medical Electronics","Mining Engineering","Polymer Science and Technology","Silk Technology",
    "Telecom Engineering","Textile Technology","Others"
  ],
  BSc: ["BCB","BCZ","Biomedical","BTCZ","CBZ","Chemical Engineering","FND","HS","MBB","MCZ","Nursing","PCM","PCMS","PME","PMS","Radiography","Others"],
  MA: ["Economics","English","Hindi","History","HRD","Kannada","Malayalam","Mass Communication and Journalism","Political Science","Sanskrit","Travel and Tourism","Urdu","Others"],
  "ME/MTech": ["Computer Integrated Manufacturing","Computer Science","Design Engineering","Energy Engineering","Manufacturing Engineering","Mechatronic","Nuclear Engineering","Productive Line Manufacturing","Robotics","Structural Engineering","Thermal Power Engineering","VLSI and Embedded Design","Others"],
  MPharm: ["Pharmaceutical Analysis","Pharmaceutical Chemistry","Pharmaceutics","Others"],
  MSW: ["CD","HRM","MP","Others"],
  MSc: ["Analytical Chemistry","Applied Botany","Applied Chemistry","Audiology","Biotech","Botany","Chemical Engineering","Computer Science","Electronics Media","Electronics","FST","General Chemistry","Mathematics","Microbiology","Organic Chemistry","Physics","Psychology","Statistics","Zoology","Others"],
  MBA: ["Finance and Marketing","Finance","Hospital Administration","HR","HE and Marketing","Marketing","Material Management","Operations","Others"]
};

const locationOptions = [
  { value: "Bangalore", label: "Bangalore" },
  { value: "Mangalore", label: "Mangalore" },
  { value: "Mumbai", label: "Mumbai" },
  { value: "Chennai", label: "Chennai" },
  { value: "Hyderabad", label: "Hyderabad" },
  { value: "Delhi", label: "Delhi" },
  { value: "Others", label: "Others" },
];

/* -------------------- Component -------------------- */
const StudentRegistration: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [submitErrors, setSubmitErrors] = useState<Array<{ field: string; message: string }>>([]);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    watch,
  } = useForm<FormData>({
    defaultValues: {
      academicRecords: QUALIFICATIONS.map((q) => ({
        qualification: q,
        notApplicable: false,
        course: "",
        otherCourse: "",
        specialization: "",
        otherSpecialization: "",
        stream: "",
        mode: "",
        year: "",
        percentage: "",
      })),
      experiences: [{ company: "", designation: "", fromMonth: "", toMonth: "", description: "" }],
      highestQualification: "",
      college: "",
      university: "",
      location: "",
      fullName: "",
      gender: "",
      mobile: "",
      state: "",
      district: "",
      email: "",
      dob: "",
      pincode: "",
      address: "",
      higherStudies: "",
      workShift: "",
      license: "",
      preferredLocation: [],
    },
  });

  const preferredLocations = watch("preferredLocation") || [];

  const { fields: experienceFields, append: addExperience } = useFieldArray({
    control,
    name: "experiences",
  });

    const normalizeCompanies = (data: any): Company[] => {
    if (Array.isArray(data)) return data as Company[];
    if (Array.isArray(data?.companies)) return data.companies as Company[];
    // Sometimes APIs wrap: {data:[...]} or {result:[...]}
    if (Array.isArray(data?.data)) return data.data as Company[];
    if (Array.isArray(data?.result)) return data.result as Company[];
    return [];
  };

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axios.get("/api/companies/approved");
        setCompanies(normalizeCompanies(response.data));
      } catch (error) {
        console.error("Error fetching companies:", error);
        setCompanies([]); // keep it an array to avoid .map crash
      }
    };
    fetchCompanies();
  }, []);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    try {
      const mergedLocations = (data.preferredLocation || []).map((l) => l.value);
      if (data.preferredLocationOther?.trim()) mergedLocations.push(data.preferredLocationOther.trim());

      const payload: any = {
        fullName: data.fullName,
        gender: data.gender,
        dob: data.dob,
        email: data.email,
        mobile: data.mobile,
        alternateMobile: data.altMobile || '',
        state: data.state,
        district: data.district,
        permanentAddress: data.address,
        pincode: data.pincode,
        bloodGroup: data.bloodGroup || '',
        familyAnnualIncome: data.income ? Number(data.income) : undefined,
        highestQualification: data.highestQualification,
        college: data.college,
        university: data.university,
        location: data.location,
        academicRecords: data.academicRecords || [],
        experiences: data.experiences || [],
        higherStudies: data.higherStudies || '',
        workShift: data.workShift || '',
        license: data.license || '',
        preferredLocation: mergedLocations,
        companySelected: data.companySelected || null
      };

      const resp = await axios.post('/api/students/register', payload, {
        headers: { 'Content-Type': 'application/json' }
      });

      const code = resp?.data?.student?.uniqueCode || resp?.data?.uniqueCode || '';
      setGeneratedCode(code);

      // Generate QR via a reliable endpoint
      if (code) {
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(`UDYOGAMELA:${code}`)}`;
        setQrDataUrl(qrUrl);
      } else {
        setQrDataUrl("");
      }

      setShowSuccess(true);
      setSubmitErrors([]);
      reset();
      // Do not redirect automatically
    } catch (error: any) {
      const errs = error?.response?.data?.errors;
      if (Array.isArray(errs) && errs.length) {
        setSubmitErrors(errs);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert(error?.response?.data?.message || 'Registration failed');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <div className="flex items-center justify-center min-h-screen -mt-16">
          <div className="form-container text-center max-w-md mx-4">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-white" />
            </div>
            <h2 className="form-title text-3xl">Registration Successful!</h2>
            <p className="form-subtitle">Your unique ID is shown below. Please save it.</p>
            <div className="mt-6 p-4 bg-white rounded-2xl border">
              <div className="text-sm text-gray-600">Your Unique Code</div>
              <div className="text-4xl font-extrabold tracking-widest text-gray-900 mt-1">{generatedCode || '----'}</div>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code" className="mx-auto mt-4 w-48 h-48" />
              ) : (
                <div className="mt-4 text-sm text-gray-500">QR will appear once the code is generated.</div>
              )}
            </div>
            <div className="mt-6 p-4 bg-green-50 rounded-2xl border border-green-200">
              <p className="text-sm text-green-700">You may take a screenshot of this page for your ID.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="form-container">
          <div className="form-header">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center">
                <User className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="form-title">Student Registration</h1>
            <p className="form-subtitle">Join Udyoga Mela 2025 and connect with top companies</p>
          </div>

          {submitErrors.length > 0 && (
            <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-800">
              <div className="font-semibold mb-2">Please fix the following:</div>
              <ul className="list-disc ml-5 space-y-1">
                {submitErrors.map((e, i) => (
                  <li key={i}><span className="font-medium">{e.field}</span>: {e.message}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-16">

            {/* ----- Personal Information ----- */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Personal Information</h2>
              </div>
              
              <div className="form-grid">
                <input {...register("fullName", { required: true })} placeholder="Full Name *" className="form-input" />
                <select {...register("gender", { required: true })} className="form-select">
                  <option value="">Select Gender *</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>

                <input {...register("mobile", { required: true })} placeholder="Mobile No *" className="form-input" />
                <input {...register("altMobile")} placeholder="Alternate Mobile" className="form-input" />

                <input {...register("email", { required: true })} placeholder="Email *" className="form-input" />
                <input {...register("dob", { required: true })} type="date" className="form-input" />

                <input {...register("state", { required: true })} placeholder="State *" className="form-input" />
                <input {...register("district", { required: true })} placeholder="District *" className="form-input" />

                <select {...register("bloodGroup")} className="form-select">
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
                <input {...register("pincode", { required: true })} placeholder="Pincode *" className="form-input" />

                <input {...register("income")} placeholder="Family Annual Income (in ₹)" className="form-input" />
                <textarea {...register("address", { required: true })} placeholder="Permanent Address *" className="form-textarea form-grid-full" />
              </div>
            </div>

            {/* ----- Educational Information ----- */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Educational Information</h2>
              </div>
              
              <div className="form-grid">
                <select {...register("highestQualification", { required: true })} className="form-select">
                  <option value="">Select Highest Qualification *</option>
                  {QUALIFICATIONS.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
                <input {...register("college", { required: true })} placeholder="College/Institute Name *" className="form-input" />

                <input {...register("university", { required: true })} placeholder="University/Board *" className="form-input" />
                <input {...register("location", { required: true })} placeholder="College Location *" className="form-input" />
              </div>
            </div>

            {/* ----- Academic Records ----- */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Academic Records</h2>
              </div>
              {QUALIFICATIONS.map((qualification, index) => {
                const na = watch(`academicRecords.${index}.notApplicable`);
                const selectedCourse = watch(`academicRecords.${index}.course`);
                const isDegree = qualification === "Degree";
                const isPG = qualification === "Post Graduation";
                const isPUC = qualification === "PUC";
                const isFreeText = ["SSLC", "ITI", "Diploma"].includes(qualification);

                return (
                  <div key={qualification} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 border p-4 rounded">
                    <h4 className="font-semibold col-span-1 sm:col-span-2">{qualification}</h4>
                    <input type="hidden" value={qualification} {...register(`academicRecords.${index}.qualification` as const)} />
                    <div className="col-span-1 sm:col-span-2 flex items-center gap-2">
                      <input type="checkbox" {...register(`academicRecords.${index}.notApplicable` as const)} id={`na-${qualification}`} />
                      <label htmlFor={`na-${qualification}`} className="text-sm">Not Applicable</label>
                    </div>
                    {!na && (
                      <>
                        {isPUC && (
                          <select {...register(`academicRecords.${index}.course` as const)} className="border p-2 rounded w-full">
                            <option value="">Select Stream</option>
                            {PUC_STREAMS.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        )}
                        {isDegree && (
                          <>
                            <select {...register(`academicRecords.${index}.course` as const)} className="border p-2 rounded w-full">
                              <option value="">Select Course</option>
                              {DEGREE_COURSES.map((c) => <option key={c}>{c}</option>)}
                            </select>
                            {selectedCourse === "Others" && <input {...register(`academicRecords.${index}.otherCourse` as const)} placeholder="Enter Course Name" className="border p-2 rounded w-full" />}
                          </>
                        )}
                        {isPG && (
                          <>
                            <select {...register(`academicRecords.${index}.course` as const)} className="border p-2 rounded w-full">
                              <option value="">Select PG Course</option>
                              {PG_COURSES.map((c) => <option key={c}>{c}</option>)}
                            </select>
                            {selectedCourse === "Others" && <input {...register(`academicRecords.${index}.otherCourse` as const)} placeholder="Enter PG Course" className="border p-2 rounded w-full" />}
                          </>
                        )}
                        {isFreeText && <input {...register(`academicRecords.${index}.course` as const)} placeholder="Course" className="border p-2 rounded w-full" />}

                        {selectedCourse && specializationOptions[selectedCourse] ? (
                          <>
                            <select {...register(`academicRecords.${index}.specialization` as const)} className="border p-2 rounded w-full">
                              <option value="">Select Specialization</option>
                              {specializationOptions[selectedCourse].map((sp) => <option key={sp}>{sp}</option>)}
                            </select>
                            {watch(`academicRecords.${index}.specialization`) === "Others" && <input {...register(`academicRecords.${index}.otherSpecialization` as const)} placeholder="Enter Specialization" className="border p-2 rounded w-full" />}
                          </>
                        ) : (
                          !isPUC && <input {...register(`academicRecords.${index}.specialization` as const)} placeholder="Specialization" className="border p-2 rounded w-full" />
                        )}

                        <input {...register(`academicRecords.${index}.mode` as const)} placeholder="Mode of Education" className="border p-2 rounded w-full" />
                        <input {...register(`academicRecords.${index}.year` as const)} placeholder="Year of Passing" className="border p-2 rounded w-full" />
                        <input {...register(`academicRecords.${index}.percentage` as const)} placeholder="Percentage" className="border p-2 rounded w-full" />
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ----- Experience ----- */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Experience</h2>
              </div>
              {experienceFields.map((field, index) => (
                <div key={field.id} className="card p-6 mb-6">
                  <h4 className="font-semibold text-lg mb-4 text-gray-900">Experience #{index + 1}</h4>
                  <div className="form-grid">
                    <input {...register(`experiences.${index}.company` as const)} placeholder="Company/Organization Name" className="form-input" />
                    <input {...register(`experiences.${index}.designation` as const)} placeholder="Job Title/Designation" className="form-input" />
                    <input {...register(`experiences.${index}.fromMonth` as const)} type="month" className="form-input" />
                    <input {...register(`experiences.${index}.toMonth` as const)} type="month" className="form-input" />
                    <textarea {...register(`experiences.${index}.description` as const)} placeholder="Describe your role, responsibilities, and achievements" className="form-textarea form-grid-full" />
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => addExperience({ company: "", designation: "", fromMonth: "", toMonth: "", description: "" })} className="btn-secondary">
                + Add Experience
              </button>
            </div>

            {/* ----- Higher Studies & Preferred Location ----- */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Higher Studies & Other Details</h2>
              </div>
                              <div className="form-grid">
                  <select {...register("higherStudies")} className="form-select">
                    <option value="">Interested in Higher Studies?</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>

                  <select {...register("workShift")} className="form-select">
                    <option value="">Ready to work in shift?</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>

                  <select {...register("license")} className="form-select">
                    <option value="">Have Driving License?</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>

                <div className="form-grid-full">
                  <label className="form-label">Preferred Location(s)</label>
                  <Controller
                    name="preferredLocation"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        options={locationOptions}
                        isMulti
                        placeholder="Select your preferred work locations..."
                        onChange={(vals: MultiValue<{ value: string; label: string }>) => field.onChange(vals)}
                        value={field.value}
                        className="form-input"
                      />
                    )}
                  />
                  {preferredLocations.some((loc) => loc.value === "Others") && (
                    <input type="text" placeholder="Specify other location" {...register("preferredLocationOther")} className="form-input mt-3" />
                  )}
                </div>
              </div>
            </div>

            {/* ----- Job Preference ----- */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Job Preference</h2>
              </div>
                              <select {...register("companySelected")} className="form-select mb-8">
                  <option value="">Preferred Company (Optional)</option>
                  {companies.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName} - {c.jobRole}
                    </option>
                  ))}
                </select>

                <div className="text-center mt-12">
                  <button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="btn-primary w-full max-w-md"
                    aria-label="Submit student registration form"
                    aria-describedby="submit-help"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="loading-spinner mr-3" aria-hidden="true"></div>
                        <span>Submitting Registration...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Registration</span>
                        {/* <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" /> */}
                      </>
                    )}
                  </button>
                  <p id="submit-help" className="text-sm text-gray-600 text-center mt-4 max-w-md mx-auto">
                    Please review all information before submitting. You can not edit details after submission.
                  </p>
                </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentRegistration;
