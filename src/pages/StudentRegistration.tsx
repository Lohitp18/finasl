import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import axios from "axios";
import { CheckCircle, User, GraduationCap, Briefcase, FileText } from "lucide-react";
import Select, { MultiValue } from "react-select";

/* -------------------- Interfaces -------------------- */
interface Company {
  _id: string;
  companyName: string;
  jobRole: string;
}

type QualificationKey = "SSLC" | "PUC" | "ITI" | "Diploma" | "Degree" | "Post Graduation";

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
const QUALIFICATIONS: QualificationKey[] = ["SSLC", "PUC", "ITI", "Diploma", "Degree", "Post Graduation"];
const locationOptions = [
  { value: "Bangalore", label: "ಬೆಂಗಳೂರು / Bangalore" },
  { value: "Mangalore", label: "ಮಂಗಳೂರು / Mangalore" },
  { value: "Mumbai", label: "ಮುಂಬೈ / Mumbai" },
  { value: "Chennai", label: "ಚೆನ್ನೈ / Chennai" },
  { value: "Hyderabad", label: "ಹೈದರಾಬಾದ್ / Hyderabad" },
  { value: "Delhi", label: "ದೆಹಲಿ / Delhi" },
  { value: "Others", label: "ಇತರ / Others" },
];

/* -------------------- Component -------------------- */
const StudentRegistration: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, reset, control, watch } = useForm<FormData>({
    defaultValues: {
      academicRecords: QUALIFICATIONS.map((q) => ({ qualification: q, notApplicable: false })),
      experiences: [{ company: "", designation: "", fromMonth: "", toMonth: "", description: "" }],
      preferredLocation: []
    }
  });

  const preferredLocations = watch("preferredLocation") || [];
  const { fields: experienceFields, append: addExperience } = useFieldArray({ control, name: "experiences" });

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axios.get("/api/companies/approved");
        setCompanies(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        setCompanies([]);
      }
    };
    fetchCompanies();
  }, []);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const mergedLocations = (data.preferredLocation || []).map((l) => l.value);
      if (data.preferredLocationOther?.trim()) mergedLocations.push(data.preferredLocationOther.trim());
      const payload: any = { ...data, preferredLocation: mergedLocations };
      const resp = await axios.post('/api/students/register', payload);
      const code = resp?.data?.student?.uniqueCode || '';
      setGeneratedCode(code);
      setQrDataUrl(code ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=UDYOGAMELA:${code}` : '');
      setShowSuccess(true);
      reset();
    } catch (error) {
      alert("ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ / Registration failed");
    } finally { setIsSubmitting(false); }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <div className="bg-white p-8 rounded-xl shadow max-w-md text-center">
          <CheckCircle className="mx-auto text-green-600 w-16 h-16 mb-4" />
          <h2 className="text-2xl font-bold mb-2">ನೋಂದಣಿ ಯಶಸ್ವಿ! / Registration Successful!</h2>
          <p className="mb-4">ನಿಮ್ಮ ವಿಶಿಷ್ಟ ID / Your unique ID:</p>
          <div className="text-xl font-bold mb-4">{generatedCode || '----'}</div>
          {qrDataUrl && <img src={qrDataUrl} className="mx-auto" alt="QR Code" />}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-xl shadow space-y-12">
        <h1 className="text-3xl font-bold text-center mb-6">ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿ / Student Registration</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">

          {/* Personal Info */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ / Personal Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input {...register("fullName")} placeholder="ಪೂರ್ಣ ಹೆಸರು / Full Name *" className="border p-2 rounded w-full" />
              <select {...register("gender")} className="border p-2 rounded w-full">
                <option value="">ಲಿಂಗ ಆಯ್ಕೆ / Select Gender *</option>
                <option value="Male">ಗಂಡು / Male</option>
                <option value="Female">ಮಹಿಳೆ / Female</option>
                <option value="Other">ಇತರೆ / Other</option>
              </select>
              <input {...register("mobile")} placeholder="ಮೊಬೈಲ್ / Mobile *" className="border p-2 rounded w-full" />
              <input {...register("altMobile")} placeholder="ಪರ್ಯಾಯ ಮೊಬೈಲ್ / Alternate Mobile" className="border p-2 rounded w-full" />
              <input {...register("email")} placeholder="ಇಮೇಲ್ / Email *" className="border p-2 rounded w-full" />
              <input {...register("dob")} type="date" className="border p-2 rounded w-full" />
              <input {...register("state")} placeholder="ರಾಜ್ಯ / State *" className="border p-2 rounded w-full" />
              <input {...register("district")} placeholder="ಜಿಲ್ಲೆ / District *" className="border p-2 rounded w-full" />
              <select {...register("bloodGroup")} className="border p-2 rounded w-full">
                <option value="">ರಕ್ತ ಗುಂಪು ಆಯ್ಕೆ / Select Blood Group</option>
                {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(bg => <option key={bg}>{bg}</option>)}
              </select>
              <input {...register("pincode")} placeholder="ಪಿನ್‌ಕೋಡ್ / Pincode *" className="border p-2 rounded w-full" />
              <input {...register("income")} placeholder="ಕುಟುಂಬ ವಾರ್ಷಿಕ ಆದಾಯ / Family Annual Income" className="border p-2 rounded w-full" />
              <textarea {...register("address")} placeholder="ವಿಳಾಸ / Address *" className="border p-2 rounded w-full col-span-1 sm:col-span-2" />
            </div>
          </section>

          {/* Educational Info */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">ಶೈಕ್ಷಣಿಕ ಮಾಹಿತಿ / Educational Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select {...register("highestQualification")} className="border p-2 rounded w-full">
                <option value="">ಉನ್ನತ ಯೋಗ್ಯತೆ / Highest Qualification *</option>
                {QUALIFICATIONS.map(q => <option key={q}>{q} / {q}</option>)}
              </select>
              <input {...register("college")} placeholder="ಕಾಲೇಜು / College *" className="border p-2 rounded w-full" />
              <input {...register("university")} placeholder="ವಿಶ್ವವಿದ್ಯಾಲಯ / University *" className="border p-2 rounded w-full" />
              <input {...register("location")} placeholder="ಸ್ಥಳ / Location *" className="border p-2 rounded w-full" />
            </div>
          </section>

          {/* Academic Records */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">ಶೈಕ್ಷಣಿಕ ದಾಖಲೆಗಳು / Academic Records</h2>
            {QUALIFICATIONS.map((qualification, index) => (
              <div key={index} className="border p-4 rounded space-y-2">
                <h4 className="font-semibold">{qualification} / {qualification}</h4>
                <input type="hidden" value={qualification} {...register(`academicRecords.${index}.qualification` as const)} />
                <div className="flex items-center gap-2">
                  <input type="checkbox" {...register(`academicRecords.${index}.notApplicable` as const)} />
                  <label>ಅನ್ವಯಿಸುವುದಿಲ್ಲ / Not Applicable</label>
                </div>
                {!watch(`academicRecords.${index}.notApplicable`) && (
                  <>
                    <input {...register(`academicRecords.${index}.course` as const)} placeholder="ಕೋರ್ಸ್ / Course" className="border p-2 rounded w-full" />
                    <input {...register(`academicRecords.${index}.specialization` as const)} placeholder="ವಿಶೇಷತೆ / Specialization" className="border p-2 rounded w-full" />
                    <input {...register(`academicRecords.${index}.year` as const)} placeholder="ಪಾಸಿಂಗ್ ವರ್ಷ / Year of Passing" className="border p-2 rounded w-full" />
                    <input {...register(`academicRecords.${index}.percentage` as const)} placeholder="ಶೇಕಡಾವಾರು / Percentage" className="border p-2 rounded w-full" />
                  </>
                )}
              </div>
            ))}
          </section>

          {/* Experience */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">ಅನುಭವ / Experience</h2>
            {experienceFields.map((field, index) => (
              <div key={field.id} className="border p-4 rounded space-y-2">
                <h4 className="font-semibold">ಅನುಭವ #{index + 1} / Experience #{index + 1}</h4>
                <input {...register(`experiences.${index}.company` as const)} placeholder="ಸಂಸ್ಥೆ / Company" className="border p-2 rounded w-full" />
                <input {...register(`experiences.${index}.designation` as const)} placeholder="ಹುದ್ದೆ / Designation" className="border p-2 rounded w-full" />
                <input {...register(`experiences.${index}.fromMonth` as const)} type="month" className="border p-2 rounded w-full" />
                <input {...register(`experiences.${index}.toMonth` as const)} type="month" className="border p-2 rounded w-full" />
                <textarea {...register(`experiences.${index}.description` as const)} placeholder="ವಿವರಣೆ / Description" className="border p-2 rounded w-full" />
              </div>
            ))}
            <button type="button" onClick={() => addExperience({ company: "", designation: "", fromMonth: "", toMonth: "", description: "" })} className="bg-blue-500 text-white px-4 py-2 rounded">
              + ಅನುಭವ ಸೇರಿಸಿ / Add Experience
            </button>
          </section>

          {/* Higher Studies & Job Preference */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">ಮೇಲಿನ ಅಧ್ಯಯನ & ಉದ್ಯೋಗ ಆಯ್ಕೆ / Higher Studies & Job Preference</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select {...register("higherStudies")} className="border p-2 rounded w-full">
                <option value="">ಮೇಲಿನ ಅಧ್ಯಯನ ಆಸಕ್ತಿ ಹೊಂದಿದ್ದೀರಾ? / Interested in Higher Studies?</option>
                <option value="Yes">ಹೌದು / Yes</option>
                <option value="No">ಇಲ್ಲ / No</option>
              </select>

              <select {...register("workShift")} className="border p-2 rounded w-full">
                <option value="">ಶಿಫ್ಟ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡಲು ಸಿದ್ಧವೇ? / Ready to work in shifts?</option>
                <option value="Yes">ಹೌದು / Yes</option>
                <option value="No">ಇಲ್ಲ / No</option>
              </select>

              <select {...register("license")} className="border p-2 rounded w-full">
                <option value="">ಚಾಲನಾ ಪರವಾನಗಿ ಇದೆಯೆ? / Have Driving License?</option>
                <option value="Yes">ಹೌದು / Yes</option>
                <option value="No">ಇಲ್ಲ / No</option>
              </select>

              <div className="col-span-1 sm:col-span-2">
                <label className="block mb-2">ಆರಂಭಿಕ ಸ್ಥಾನಗಳು / Preferred Locations</label>
                <Controller
                  name="preferredLocation"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={locationOptions}
                      isMulti
                      placeholder="ಆಯ್ಕೆಮಾಡಿ / Select locations"
                      onChange={(vals: MultiValue<{ value: string; label: string }>) => field.onChange(vals)}
                      value={field.value}
                      className="border p-1 rounded w-full"
                    />
                  )}
                />
                {preferredLocations.some((loc) => loc.value === "Others") && (
                  <input {...register("preferredLocationOther")} placeholder="ಇತರ ಸ್ಥಳ ನಮೂದಿಸಿ / Specify other location" className="border p-2 rounded w-full mt-2" />
                )}
              </div>
            </div>
          </section>

          {/* Job Preference */}
          <section>
            <label className="block mb-2">ಆಯ್ಕೆದ ಕಂಪನಿ / Preferred Company</label>
            <select {...register("companySelected")} className="border p-2 rounded w-full">
              <option value="">ಆಯ್ಕೆ / Select (Optional)</option>
              {companies.map(c => <option key={c._id} value={c._id}>{c.companyName} - {c.jobRole}</option>)}
            </select>
          </section>

          {/* Submit Button */}
          <div className="text-center mt-6">
            <button type="submit" disabled={isSubmitting} className="bg-green-600 text-white px-6 py-3 rounded w-full max-w-md">
              {isSubmitting ? "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ... / Submitting..." : "ನೋಂದಣಿ ಸಲ್ಲಿಸಿ / Submit Registration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentRegistration;
