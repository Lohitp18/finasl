/* -------------------- Constants -------------------- */
const QUALIFICATIONS: string[] = [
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

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { Building2, Users, UserCheck, Calendar, MapPin, Car, FileText, Monitor, PenTool, ArrowRight } from "lucide-react";

type Vacancy = {
  qualification: string;
  qualificationOther?: string;
  course: string;
  courseOther?: string;
  stream: string;
  streamOther?: string;
  ctcFrom: string;
  ctcTo: string;
  expFrom: string;
  expTo: string;
  designation: string;
  percentage: string;
  jobLocation: string;
  vacancies: string;
};

type Executive = {
  name: string;
  designation: string;
  mobile: string;
  email: string;
  gender: string;
};

type FormData = {
  companyName: string;
  companySector: string;
  companyAddress: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  vacancies: Vacancy[];
  executives: Executive[];
  accommodation: {
    male: string;
    female: string;
    checkIn: string;
    checkOut: string;
  };
  transportation: {
    from: string;
    to: string;
    pickupDate: string;
    pickupTime: string;
  };
  interviewProcess: {
    round1: string;
    round2: string;
    round3: string;
  };
  facilities: any;
  aptitudeOnline: {
    onlineExam: boolean;
    aptitudeExam: boolean;
    noOfComputers: string;
    systemReq: string;
  };
  writtenTest: {
    hasWrittenTest: boolean;
    seatingCapacity: string;
  };
};

const CompanyRequirements: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrors, setSubmitErrors] = useState<Array<{ field: string; message: string }>>([]);
  
  const { register, control, handleSubmit, watch, setValue } = useForm<FormData>({
    defaultValues: {
      vacancies: [],
      executives: [],
      interviewProcess: { round1: "", round2: "", round3: "" },
    },
  });

  const { fields: vacancyFields, append: addVacancy, remove: removeVacancy } =
    useFieldArray({ control, name: "vacancies" });

  const { fields: executiveFields, append: addExecutive, remove: removeExecutive } =
    useFieldArray({ control, name: "executives" });

  // ✅ Submit company requirements
  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    const cleanedVacancies = data.vacancies.map((v) => ({
      ...v,
      qualification: v.qualification === "Others" ? v.qualificationOther || "" : v.qualification,
      course: v.course === "Others" ? v.courseOther || "" : v.course,
      stream: v.stream === "Others" ? v.streamOther || "" : v.stream,
    }));

    const finalData = { ...data, vacancies: cleanedVacancies };

    try {
      const response = await fetch("/api/companies/requirements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      });

      const result = await response.json();
      if (!response.ok) {
        if (Array.isArray(result?.errors) && result.errors.length) {
          setSubmitErrors(result.errors);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          alert(result.message || "Failed to submit company requirements");
        }
        return;
      }

      setSubmitErrors([]);

      const banner = document.createElement('div');
      banner.className = 'fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg z-50';
      banner.textContent = 'Company requirements submitted successfully! Redirecting to home...';
      document.body.appendChild(banner);

      setTimeout(() => {
        banner.remove();
        window.location.href = '/';
      }, 1800);
    } catch (error) {
      console.error("Error submitting form", error);
      alert("Error submitting form");
    } finally {
      setIsSubmitting(false);
    }
  };

  const interviewOptions = [
    "FACE TO FACE",
    "APTITUDE",
    "TECHNICAL",
    "GROUP DISCUSSION",
    "HR INTERVIEW",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="form-container">
          <div className="form-header">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-3xl flex items-center justify-center">
                <Building2 className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="form-title">Company Requirements</h1>
            <p className="form-subtitle">Submit your company details and job requirements for Udyoga Mela 2025</p>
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
            {/* Company Details */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Company Details</h2>
              </div>
              <div className="form-grid">
                <input {...register("companyName")} placeholder="Company Name" className="form-input"/>
                <input {...register("companySector")} placeholder="Company Sector" className="form-input"/>
                <textarea {...register("companyAddress")} placeholder="Company Address" className="form-textarea form-grid-full"/>
              </div>
            </div>

            {/* Contact Person */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Contact Person Details</h2>
              </div>
              <div className="form-grid">
                <input {...register("contactPerson")} placeholder="Contact Person Name" className="form-input"/>
                <input type="email" {...register("contactEmail")} placeholder="Email Address" className="form-input"/>
                <input {...register("contactPhone")} placeholder="Phone Number" className="form-input"/>
              </div>
            </div>

            {/* Vacancies */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Vacancy Details</h2>
              </div>
              {vacancyFields.map((field, index) => {
                const qualification = watch(`vacancies.${index}.qualification`);
                const course = watch(`vacancies.${index}.course`);
                const stream = watch(`vacancies.${index}.stream`);

                let courseOptions: string[] = [];
                if (qualification === "PUC") courseOptions = PUC_STREAMS;
                else if (qualification === "Degree") courseOptions = DEGREE_COURSES;
                else if (qualification === "Post Graduation") courseOptions = PG_COURSES;

                const specialization = specializationOptions[course] || [];

                return (
                  <div key={field.id} className="card p-6 mb-6">
                    <h4 className="font-semibold text-lg mb-4 text-gray-900">Vacancy #{index + 1}</h4>
                    <div className="form-grid">
                      {/* Qualification */}
                      <select {...register(`vacancies.${index}.qualification`)} className="form-select">
                        <option value="">Select Qualification</option>
                        {QUALIFICATIONS.map((q) => <option key={q} value={q}>{q}</option>)}
                        <option value="Others">Others</option>
                      </select>
                      {qualification === "Others" && (
                        <input {...register(`vacancies.${index}.qualificationOther`)} placeholder="Enter Qualification" className="form-input"/>
                      )}

                      {/* Course */}
                      <select {...register(`vacancies.${index}.course`)} className="form-select" disabled={!qualification}>
                        <option value="">Select Course</option>
                        {courseOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                        <option value="Others">Others</option>
                      </select>
                      {course === "Others" && (
                        <input {...register(`vacancies.${index}.courseOther`)} placeholder="Enter Course" className="form-input"/>
                      )}

                      {/* Specialization */}
                      <select {...register(`vacancies.${index}.stream`)} className="form-select" disabled={!course}>
                        <option value="">Select Specialization</option>
                        {specialization.map((s) => <option key={s} value={s}>{s}</option>)}
                        <option value="Others">Others</option>
                      </select>
                      {stream === "Others" && (
                        <input {...register(`vacancies.${index}.streamOther`)} placeholder="Enter Specialization" className="form-input"/>
                      )}

                      {/* CTC Range */}
                      <input {...register(`vacancies.${index}.ctcFrom`)} placeholder="CTC From (in LPA)" className="form-input"/>
                      <input {...register(`vacancies.${index}.ctcTo`)} placeholder="CTC To (in LPA)" className="form-input"/>

                      {/* Experience Range */}
                      <input {...register(`vacancies.${index}.expFrom`)} placeholder="Experience From (years)" className="form-input"/>
                      <input {...register(`vacancies.${index}.expTo`)} placeholder="Experience To (years)" className="form-input"/>

                      {/* Job Details */}
                      <input {...register(`vacancies.${index}.designation`)} placeholder="Job Designation" className="form-input"/>
                      <input {...register(`vacancies.${index}.percentage`)} placeholder="Required Percentage (%)" className="form-input"/>

                      {/* Location and Count */}
                      <input {...register(`vacancies.${index}.jobLocation`)} placeholder="Job Location" className="form-input"/>
                      <input {...register(`vacancies.${index}.vacancies`)} placeholder="Number of Vacancies" className="form-input"/>

                      {/* Remove Button */}
                      <div className="form-grid-full flex justify-end">
                        <button type="button" onClick={() => removeVacancy(index)} className="btn-secondary px-6 py-2">
                          Remove Vacancy
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button type="button" onClick={() => addVacancy({} as Vacancy)} className="btn-secondary">
                + Add Vacancy
              </button>
            </div>

            {/* Executives */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Executive Details</h2>
              </div>
              {executiveFields.map((field, index) => (
                <div key={field.id} className="card p-6 mb-6">
                  <h4 className="font-semibold text-lg mb-4 text-gray-900">Executive #{index + 1}</h4>
                  <div className="form-grid">
                    <input {...register(`executives.${index}.name`)} placeholder="Executive Name" className="form-input"/>
                    <input {...register(`executives.${index}.designation`)} placeholder="Designation" className="form-input"/>
                    <input {...register(`executives.${index}.mobile`)} placeholder="Mobile Number" className="form-input"/>
                    <input {...register(`executives.${index}.email`)} placeholder="Email Address" className="form-input"/>
                    <select {...register(`executives.${index}.gender`)} className="form-select">
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    <div className="form-grid-full flex justify-end">
                      <button type="button" onClick={() => removeExecutive(index)} className="btn-secondary px-6 py-2">
                        Remove Executive
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => addExecutive({} as Executive)} className="btn-secondary">
                + Add Executive
              </button>
            </div>

            {/* Accommodation */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Accommodation Details</h2>
              </div>
              <div className="form-grid">
                <input {...register("accommodation.male")} placeholder="Number of Male Candidates" className="form-input"/>
                <input {...register("accommodation.female")} placeholder="Number of Female Candidates" className="form-input"/>
                <input {...register("accommodation.checkIn")} type="date" className="form-input"/>
                <input {...register("accommodation.checkOut")} type="date" className="form-input"/>
              </div>
            </div>

            {/* Transportation */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center">
                  <Car className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Transportation Details</h2>
              </div>
              <div className="form-grid">
                <input {...register("transportation.from")} placeholder="Pickup Location" className="form-input"/>
                <input {...register("transportation.to")} placeholder="Drop Location" className="form-input"/>
                <input {...register("transportation.pickupDate")} type="date" className="form-input"/>
                <input {...register("transportation.pickupTime")} type="time" className="form-input"/>
              </div>
            </div>

            {/* Interview & Facilities */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Interview Process & Facilities</h2>
              </div>
              <div className="form-grid">
                <select {...register("interviewProcess.round1")} className="form-select">
                  <option value="">Select Round 1</option>
                  {interviewOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                <select {...register("interviewProcess.round2")} className="form-select">
                  <option value="">Select Round 2</option>
                  {interviewOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                <select {...register("interviewProcess.round3")} className="form-select">
                  <option value="">Select Round 3</option>
                  {interviewOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
              <div className="form-grid mt-6">
                <input type="number" {...register("facilities.noOfRooms")} placeholder="Number of Interview Rooms" className="form-input"/>
                <input type="number" {...register("facilities.noOfPanels")} placeholder="Number of Interview Panels" className="form-input"/>
              </div>
              <div className="mt-6">
                <textarea {...register("facilities.notes")} placeholder="Additional Notes (e.g., Interview setup details, special requirements)" className="form-textarea"/>
              </div>
            </div>

            {/* Aptitude / Online */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-2xl flex items-center justify-center">
                  <Monitor className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Aptitude / Online Testing</h2>
              </div>
              <div className="form-grid">
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" {...register("aptitudeOnline.onlineExam")} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                    <span className="font-medium text-gray-700">Online Exam</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" {...register("aptitudeOnline.aptitudeExam")} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                    <span className="font-medium text-gray-700">Aptitude Exam</span>
                  </label>
                </div>
                <input {...register("aptitudeOnline.noOfComputers")} placeholder="Number of Computers" className="form-input"/>
                <input {...register("aptitudeOnline.systemReq")} placeholder="System Requirements" className="form-input"/>
              </div>
            </div>

            {/* Written Test */}
            <div className="form-section">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center">
                  <PenTool className="h-5 w-5 text-white" />
                </div>
                <h2 className="form-section-title">Written Test</h2>
              </div>
              <div className="form-grid">
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" {...register("writtenTest.hasWrittenTest")} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                    <span className="font-medium text-gray-700">Written Test Required</span>
                  </label>
                </div>
                <input {...register("writtenTest.seatingCapacity")} placeholder="Seating Capacity for Written Test" className="form-input"/>
              </div>
            </div>

            {/* Submit */}
            <div className="text-center mt-12">
              <button 
                type="submit" 
                disabled={isSubmitting} 
                className="btn-primary w-full max-w-md"
                aria-label="Submit company requirements form"
                aria-describedby="submit-help"
              >
                {isSubmitting ? (
                  <>
                    <div className="loading-spinner mr-3" aria-hidden="true"></div>
                    <span>Submitting Requirements...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Requirements</span>
                    {/* <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" /> */}
                  </>
                )}
              </button>
              <p id="submit-help" className="text-sm text-gray-600 text-center mt-4 max-w-md mx-auto">
                Please review all information before submitting. You can not edit details after submission.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompanyRequirements;
