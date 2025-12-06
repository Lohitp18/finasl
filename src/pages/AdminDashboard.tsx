import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Building2, 
  Clock, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  CheckSquare,
  XSquare,
  BarChart3,
  Clock3,
  CheckCircle2,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import StatusBadge from '../components/StatusBadge';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AdminData {
  stats: {
    totalStudents: number;
    totalCompanies: number;
    pendingCompanies: number;
    approvedCompanies: number;
    rejectedCompanies: number;
  };
  pendingCompanies: Array<{
    _id: string;
    companyName: string;
    companySector: string;
    contactPerson: string;
    contactEmail: string;
    contactPhone?: string;
    createdAt: string;
    requirementsSubmitted?: boolean;
    requirementsSubmittedAt?: string;
    lastUpdated?: string;
    // Additional fields for expanded view
    vacancies?: any[];
    executives?: any[];
    accommodation?: any;
    transportation?: any;
    interviewProcess?: any;
    facilities?: any;
    aptitudeOnline?: any;
    writtenTest?: any;
  }>;
}

const AdminDashboard: React.FC = () => {
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'stats' | 'pending' | 'approved'>('stats');
  const [approvedCompanies, setApprovedCompanies] = useState<any[]>([]);
  const [rejectedCompanies, setRejectedCompanies] = useState<any[]>([]);
  const [expandedCompanies, setExpandedCompanies] = useState<Set<string>>(new Set());
  const [students, setStudents] = useState<any[]>([]);
  const [expandedStudents, setExpandedStudents] = useState<Set<string>>(new Set());
  const { token, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [searchPending, setSearchPending] = useState('');
  const [searchApproved, setSearchApproved] = useState('');
  const [searchRejected, setSearchRejected] = useState('');
  const [searchStudents, setSearchStudents] = useState('');

  const [selectedPending, setSelectedPending] = useState<Set<string>>(new Set());
  const [selectedApproved, setSelectedApproved] = useState<Set<string>>(new Set());
  const [selectedRejected, setSelectedRejected] = useState<Set<string>>(new Set());
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());

  const toggleSelect = (set: Set<string>, id: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    setter(next);
  };
  const selectAll = (items: any[], setter: (s: Set<string>) => void) => setter(new Set(items.map(i => i._id)));
  const clearAll = (setter: (s: Set<string>) => void) => setter(new Set());

  const filterBy = (items: any[], term: string) => {
    if (!term.trim()) return items;
    const t = term.toLowerCase();
    return items.filter((i) =>
      (i.companyName || i.fullName || '').toLowerCase().includes(t) ||
      (i.contactEmail || i.email || '').toLowerCase().includes(t) ||
      (i.companySector || '').toLowerCase().includes(t)
    );
  };

  const exportCompaniesToExcel = (list: any[], filename: string) => {
    // Company basic (only form fields)
    const companyRows = list.map((c) => ({
      Company: c.companyName || '',
      Sector: c.companySector || '',
      CompanyAddress: c.fullAddress || c.companyAddress?.street || '',
      ContactPerson: c.contactPerson || '',
      ContactEmail: c.contactEmail || '',
      ContactPhone: c.contactPhone || ''
    }));

    // Vacancies (only form fields)
    const vacanciesRows: any[] = [];
    const executivesRows: any[] = [];
    const interviewRows: any[] = [];
    const accommodationRows: any[] = [];
    const transportationRows: any[] = [];
    const facilitiesRows: any[] = [];
    const aptitudeRows: any[] = [];
    const writtenTestRows: any[] = [];

    // Consolidated sheet
    const allDataRows: any[] = [];

    list.forEach((c) => {
      (Array.isArray(c.vacancies) ? c.vacancies : []).forEach((v: any, idx: number) => {
        vacanciesRows.push({
          Company: c.companyName || '',
          Index: idx + 1,
          Designation: v?.designation || '',
          Qualification: v?.qualification || '',
          Course: v?.course || '',
          Stream: v?.stream || '',
          CTCFrom: v?.ctcFrom || '',
          CTCTo: v?.ctcTo || '',
          ExpFrom: v?.expFrom || '',
          ExpTo: v?.expTo || '',
          Percentage: v?.percentage || '',
          JobLocation: v?.jobLocation || '',
          Positions: Number(v?.vacancies) || 0
        });
      });

      (Array.isArray(c.executives) ? c.executives : []).forEach((e: any, idx: number) => {
        executivesRows.push({
          Company: c.companyName || '',
          Index: idx + 1,
          Name: e?.name || '',
          Designation: e?.designation || '',
          Email: e?.email || '',
          Mobile: e?.mobile || '',
          Gender: e?.gender || ''
        });
      });

      if (c?.interviewProcess) {
        interviewRows.push({
          Company: c.companyName || '',
          Round1: c.interviewProcess.round1 || '',
          Round2: c.interviewProcess.round2 || '',
          Round3: c.interviewProcess.round3 || ''
        });
      }

      if (c?.accommodation) {
        accommodationRows.push({
          Company: c.companyName || '',
          Male: c.accommodation.male || '',
          Female: c.accommodation.female || '',
          CheckIn: c.accommodation.checkIn || '',
          CheckOut: c.accommodation.checkOut || ''
        });
      }

      if (c?.transportation) {
        transportationRows.push({
          Company: c.companyName || '',
          From: c.transportation.from || '',
        To: c.transportation.to || '',
          PickupDate: c.transportation.pickupDate || '',
          PickupTime: c.transportation.pickupTime || ''
        });
      }

      if (c?.facilities) {
        facilitiesRows.push({
          Company: c.companyName || '',
          NoOfRooms: c.facilities.noOfRooms || '',
          NoOfPanels: c.facilities.noOfPanels || '',
          Notes: c.facilities.notes || ''
        });
      }

      if (c?.aptitudeOnline) {
        aptitudeRows.push({
          Company: c.companyName || '',
          OnlineExam: c.aptitudeOnline.onlineExam ? 'Yes' : 'No',
          AptitudeExam: c.aptitudeOnline.aptitudeExam ? 'Yes' : 'No',
          NoOfComputers: c.aptitudeOnline.noOfComputers || '',
          SystemReq: c.aptitudeOnline.systemReq || ''
        });
      }

      if (c?.writtenTest) {
        writtenTestRows.push({
          Company: c.companyName || '',
          HasWrittenTest: c.writtenTest.hasWrittenTest ? 'Yes' : 'No',
          SeatingCapacity: c.writtenTest.seatingCapacity || ''
        });
      }

      // Build consolidated row
      const consolidated = {
        Company: c.companyName || '',
        Sector: c.companySector || '',
        CompanyAddress: c.fullAddress || c.companyAddress?.street || '',
        ContactPerson: c.contactPerson || '',
        ContactEmail: c.contactEmail || '',
        ContactPhone: c.contactPhone || '',
        Vacancies: JSON.stringify((c.vacancies || []).map((v:any) => ({ designation: v?.designation||'', qualification: v?.qualification||'', course: v?.course||'', stream: v?.stream||'', ctcFrom: v?.ctcFrom||'', ctcTo: v?.ctcTo||'', expFrom: v?.expFrom||'', expTo: v?.expTo||'', percentage: v?.percentage||'', jobLocation: v?.jobLocation||'', positions: Number(v?.vacancies)||0 }))),
        Executives: JSON.stringify((c.executives || []).map((e:any) => ({ name: e?.name||'', designation: e?.designation||'', email: e?.email||'', mobile: e?.mobile||'', gender: e?.gender||'' }))),
        InterviewRound1: c.interviewProcess?.round1 || '',
        InterviewRound2: c.interviewProcess?.round2 || '',
        InterviewRound3: c.interviewProcess?.round3 || '',
        AccommodationMale: c.accommodation?.male || '',
        AccommodationFemale: c.accommodation?.female || '',
        AccommodationCheckIn: c.accommodation?.checkIn || '',
        AccommodationCheckOut: c.accommodation?.checkOut || '',
        TransportationFrom: c.transportation?.from || '',
        TransportationTo: c.transportation?.to || '',
        TransportationPickupDate: c.transportation?.pickupDate || '',
        TransportationPickupTime: c.transportation?.pickupTime || '',
        FacilitiesRooms: c.facilities?.noOfRooms || '',
        FacilitiesPanels: c.facilities?.noOfPanels || '',
        FacilitiesNotes: c.facilities?.notes || '',
        AptitudeOnlineExam: c.aptitudeOnline?.onlineExam ? 'Yes' : 'No',
        AptitudeAptitudeExam: c.aptitudeOnline?.aptitudeExam ? 'Yes' : 'No',
        AptitudeNoOfComputers: c.aptitudeOnline?.noOfComputers || '',
        AptitudeSystemReq: c.aptitudeOnline?.systemReq || '',
        WrittenHasTest: c.writtenTest?.hasWrittenTest ? 'Yes' : 'No',
        WrittenSeatingCapacity: c.writtenTest?.seatingCapacity || ''
      };
      allDataRows.push(consolidated);
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allDataRows), 'AllData');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(companyRows), 'Company');
    if (vacanciesRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(vacanciesRows), 'Vacancies');
    if (executivesRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(executivesRows), 'Executives');
    if (interviewRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(interviewRows), 'Interview');
    if (accommodationRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(accommodationRows), 'Accommodation');
    if (transportationRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(transportationRows), 'Transportation');
    if (facilitiesRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(facilitiesRows), 'Facilities');
    if (aptitudeRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(aptitudeRows), 'Aptitude');
    if (writtenTestRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(writtenTestRows), 'WrittenTest');

    XLSX.writeFile(wb, filename);
  };

  const exportStudentsToExcel = (list: any[], filename: string) => {
    const rows = list.map((s) => ({
      Name: s.fullName,
      Email: s.email,
      Mobile: s.mobile,
      State: s.state,
      District: s.district,
      Qualification: s.highestQualification,
      College: s.college,
      University: s.university,
      Address: s.permanentAddress,
      Code: s.uniqueCode,
      Attended: s.attended ? 'Yes' : 'No',
      Registered: s.createdAt ? new Date(s.createdAt).toLocaleString() : ''
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, filename);
  };

  const fetchCompaniesByStatus = async (status: 'pending' | 'approved' | 'rejected') => {
    const response = await axios.get(`/api/admin/companies?status=${status}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data?.companies || [];
  };

  const getCompaniesForExport = async (
    scope: 'pending' | 'approved' | 'rejected',
    fallbackList: any[],
    selectedSet: Set<string>
  ) => {
    let base = fallbackList;
    if (scope === 'pending') {
      try { base = await fetchCompaniesByStatus('pending'); } catch (e) { console.error('Fetch pending companies failed', e); }
    }
    const selectedIds = Array.from(selectedSet);
    return selectedIds.length ? base.filter((c:any) => selectedSet.has(c._id)) : base;
  };

  const exportCompaniesToPDF = (list: any[], filename: string) => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    list.forEach((c, idx) => {
      if (idx > 0) doc.addPage();
      doc.setFontSize(16);
      doc.text(c.companyName || 'Company', 40, 40);
      doc.setFontSize(11);
      const basic = [
        ['Sector', c.companySector || ''],
        ['Company Address', c.fullAddress || c.companyAddress?.street || ''],
        ['Contact Person', c.contactPerson || ''],
        ['Contact Email', c.contactEmail || ''],
        ['Contact Phone', c.contactPhone || '']
      ];
      autoTable(doc, { startY: 60, head: [['Field','Value']], body: basic, styles:{ fontSize: 9 } });
      // @ts-ignore
      let y = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 20 : 80;

      if (Array.isArray(c.vacancies) && c.vacancies.length) {
        const vac = c.vacancies.map((v:any) => [v.designation||'', v.qualification||'', v.course||'', v.stream||'', v.ctcFrom||'', v.ctcTo||'', v.expFrom||'', v.expTo||'', v.percentage||'', v.jobLocation||'', Number(v.vacancies)||0]);
        autoTable(doc, { startY: y, head: [['Designation','Qualification','Course','Stream','CTC From','CTC To','Exp From','Exp To','%','Location','Positions']], body: vac, styles:{ fontSize: 8 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (Array.isArray(c.executives) && c.executives.length) {
        const exec = c.executives.map((e:any) => [e.name||'', e.designation||'', e.email||'', e.mobile||'', e.gender||'']);
        autoTable(doc, { startY: y, head: [['Name','Designation','Email','Mobile','Gender']], body: exec, styles:{ fontSize: 8 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (c?.interviewProcess && Object.keys(c.interviewProcess).length) {
        const inter = [
          ['Round 1', c.interviewProcess.round1 || ''],
          ['Round 2', c.interviewProcess.round2 || ''],
          ['Round 3', c.interviewProcess.round3 || '']
        ];
        autoTable(doc, { startY: y, head: [['Interview','Detail']], body: inter, styles:{ fontSize: 9 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (c?.accommodation && Object.keys(c.accommodation).length) {
        const acc = [
          ['Male', c.accommodation.male || ''],
          ['Female', c.accommodation.female || ''],
          ['Check-in', c.accommodation.checkIn || ''],
          ['Check-out', c.accommodation.checkOut || '']
        ];
        autoTable(doc, { startY: y, head: [['Accommodation','Detail']], body: acc, styles:{ fontSize: 9 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (c?.transportation && Object.keys(c.transportation).length) {
        const tr = [
          ['From', c.transportation.from || ''],
          ['To', c.transportation.to || ''],
          ['Pickup Date', c.transportation.pickupDate || ''],
          ['Pickup Time', c.transportation.pickupTime || '']
        ];
        autoTable(doc, { startY: y, head: [['Transportation','Detail']], body: tr, styles:{ fontSize: 9 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (c?.facilities && Object.keys(c.facilities).length) {
        const fac = [
          ['Interview Rooms', c.facilities.noOfRooms || ''],
          ['Interview Panels', c.facilities.noOfPanels || ''],
          ['Notes', c.facilities.notes || '']
        ];
        autoTable(doc, { startY: y, head: [['Facilities','Detail']], body: fac, styles:{ fontSize: 9 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (c?.aptitudeOnline && Object.keys(c.aptitudeOnline).length) {
        const apt = [
          ['Online Exam', c.aptitudeOnline.onlineExam ? 'Yes' : 'No'],
          ['Aptitude Exam', c.aptitudeOnline.aptitudeExam ? 'Yes' : 'No'],
          ['No Of Computers', c.aptitudeOnline.noOfComputers || ''],
          ['System Requirements', c.aptitudeOnline.systemReq || '']
        ];
        autoTable(doc, { startY: y, head: [['Aptitude/Online','Detail']], body: apt, styles:{ fontSize: 9 } });
        // @ts-ignore
        y = (doc as any).lastAutoTable.finalY + 20;
      }

      if (c?.writtenTest && Object.keys(c.writtenTest).length) {
        const wt = [
          ['Has Written Test', c.writtenTest.hasWrittenTest ? 'Yes' : 'No'],
          ['Seating Capacity', c.writtenTest.seatingCapacity || '']
        ];
        autoTable(doc, { startY: y, head: [['Written Test','Detail']], body: wt, styles:{ fontSize: 9 } });
      }
    });
    doc.save(filename);
  };

  useEffect(() => {
    // Check if user is authenticated and is admin
    if (!isAuthenticated || !token || !['admin', 'super_admin', 'moderator'].includes(user?.role || '')) {
      navigate('/admin-login');
      return;
    }
    
    fetchAdminData();
    fetchApprovedCompanies();
    fetchRejectedCompanies();
    fetchStudents();
  }, [isAuthenticated, token, user, navigate]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdminData(response.data.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      if (error.response?.status === 401) {
        navigate('/admin-login');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedCompanies = async () => {
    try {
      const response = await axios.get('/api/admin/companies?status=approved', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApprovedCompanies(response.data.companies || []);
    } catch (error) {
      console.error('Error fetching approved companies:', error);
    }
  };

  const fetchRejectedCompanies = async () => {
    try {
      const response = await axios.get('/api/admin/companies?status=rejected', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRejectedCompanies(response.data.companies || []);
    } catch (error) {
      console.error('Error fetching rejected companies:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/api/admin/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const toggleExpanded = (companyId: string) => {
    const newExpanded = new Set(expandedCompanies);
    if (newExpanded.has(companyId)) {
      newExpanded.delete(companyId);
    } else {
      newExpanded.add(companyId);
    }
    setExpandedCompanies(newExpanded);
  };

  const toggleStudentExpanded = (studentId: string) => {
    const next = new Set(expandedStudents);
    if (next.has(studentId)) next.delete(studentId); else next.add(studentId);
    setExpandedStudents(next);
  };

  const renderExpandedDetails = (company: any) => {
    if (!expandedCompanies.has(company._id)) return null;

    const totalVacancyCount = Array.isArray(company.vacancies)
      ? company.vacancies.reduce((sum: number, v: any) => sum + (Number(v?.vacancies) || 0), 0)
      : 0;

    return (
      <div className="border-t border-gray-200 pt-4 mt-4">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Basic Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-semibold text-gray-900 mb-3">Basic Information</h5>
              <div className="space-y-2 text-sm">
                <div><span className="font-medium">Company Name:</span> {company.companyName}</div>
                <div><span className="font-medium">Sector:</span> {company.companySector || 'Not specified'}</div>
                <div><span className="font-medium">Contact Person:</span> {company.contactPerson || 'Not specified'}</div>
                <div><span className="font-medium">Contact Email:</span> {company.contactEmail}</div>
                <div><span className="font-medium">Contact Phone:</span> {company.contactPhone || 'Not specified'}</div>
                <div><span className="font-medium">Status:</span> <StatusBadge status={company.status || 'pending'} /></div>
                <div><span className="font-medium">Registration Date:</span> {new Date(company.createdAt).toLocaleDateString()}</div>
                {company.lastUpdated && (
                  <div><span className="font-medium">Last Updated:</span> {new Date(company.lastUpdated).toLocaleDateString()}</div>
                )}
              </div>
            </div>

            {/* Requirements Status */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-semibold text-gray-900 mb-3">Requirements Status</h5>
              <div className="space-y-2 text-sm">
                <div><span className="font-medium">Requirements Submitted:</span> {company.requirementsSubmitted ? 'Yes' : 'No'}</div>
                {company.requirementsSubmittedAt && (
                  <div><span className="font-medium">Submitted At:</span> {new Date(company.requirementsSubmittedAt).toLocaleString()}</div>
                )}
                <div><span className="font-medium">Total Positions:</span> {totalVacancyCount}</div>
                <div><span className="font-medium">Executives:</span> {company.executives?.length || 0}</div>
              </div>
            </div>
          </div>

          {/* Detailed Requirements */}
          {company.requirementsSubmitted && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-semibold text-gray-900 mb-3">Detailed Requirements</h5>
              
              {/* Vacancies */}
              {company.vacancies && company.vacancies.length > 0 && (
                <div className="mb-4">
                  <h6 className="font-medium text-gray-800 mb-2">Vacancies</h6>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {company.vacancies.map((vacancy: any, index: number) => (
                      <div key={index} className="bg-white p-3 rounded border">
                        <div className="text-sm">
                          <div><span className="font-medium">Designation:</span> {vacancy.designation || 'Not specified'}</div>
                          <div><span className="font-medium">Qualification:</span> {vacancy.qualification || 'Not specified'}</div>
                          <div><span className="font-medium">Course:</span> {vacancy.course || 'Not specified'}</div>
                          <div><span className="font-medium">Stream:</span> {vacancy.stream || 'Not specified'}</div>
                          <div><span className="font-medium">CTC Range:</span> {vacancy.ctcFrom || 'Not specified'} - {vacancy.ctcTo || 'Not specified'}</div>
                          <div><span className="font-medium">Experience:</span> {vacancy.expFrom || 'Not specified'} - {vacancy.expTo || 'Not specified'}</div>
                          <div><span className="font-medium">Job Location:</span> {vacancy.jobLocation || 'Not specified'}</div>
                          <div><span className="font-medium">Positions:</span> {Number(vacancy.vacancies) || 0}</div>
                          {vacancy.description && (
                            <div><span className="font-medium">Description:</span> {vacancy.description}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Executives */}
              {company.executives && company.executives.length > 0 && (
                <div className="mb-4">
                  <h6 className="font-medium text-gray-800 mb-2">Company Representatives</h6>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {company.executives.map((exec: any, index: number) => (
                      <div key={index} className="bg-white p-3 rounded border">
                        <div className="text-sm">
                          <div><span className="font-medium">Name:</span> {exec.name || 'Not specified'}</div>
                          <div><span className="font-medium">Designation:</span> {exec.designation || 'Not specified'}</div>
                          <div><span className="font-medium">Mobile:</span> {exec.mobile || 'Not specified'}</div>
                          <div><span className="font-medium">Email:</span> {exec.email || 'Not specified'}</div>
                          <div><span className="font-medium">Department:</span> {exec.department || 'Not specified'}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interview Process */}
              {company.interviewProcess && Object.keys(company.interviewProcess || {}).length > 0 && (
                <div className="mb-4">
                  <h6 className="font-medium text-gray-800 mb-2">Interview Process</h6>
                  <div className="bg-white p-3 rounded border">
                    <div className="text-sm">
                      <div><span className="font-medium">Round 1:</span> {company.interviewProcess.round1 || 'Not specified'}</div>
                      <div><span className="font-medium">Round 2:</span> {company.interviewProcess.round2 || 'Not specified'}</div>
                      <div><span className="font-medium">Round 3:</span> {company.interviewProcess.round3 || 'Not specified'}</div>
                      <div><span className="font-medium">Total Rounds:</span> {company.interviewProcess.totalRounds || 'Not specified'}</div>
                      <div><span className="font-medium">Duration:</span> {company.interviewProcess.duration || 'Not specified'}</div>
                      <div><span className="font-medium">Mode:</span> {company.interviewProcess.mode || 'Not specified'}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Accommodation & Transportation */}
              {(company.accommodation || company.transportation) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {company.accommodation && Object.keys(company.accommodation).length > 0 && (
                    <div>
                      <h6 className="font-medium text-gray-800 mb-2">Accommodation</h6>
                      <div className="bg-white p-3 rounded border text-sm">
                        <div><span className="font-medium">Male:</span> {company.accommodation.male || 'Not specified'}</div>
                        <div><span className="font-medium">Female:</span> {company.accommodation.female || 'Not specified'}</div>
                        <div><span className="font-medium">Check-in:</span> {company.accommodation.checkIn || 'Not specified'}</div>
                        <div><span className="font-medium">Check-out:</span> {company.accommodation.checkOut || 'Not specified'}</div>
                        <div><span className="font-medium">Cost per Day:</span> {company.accommodation.costPerDay || 'Not specified'}</div>
                      </div>
                    </div>
                  )}

                  {company.transportation && Object.keys(company.transportation).length > 0 && (
                    <div>
                      <h6 className="font-medium text-gray-800 mb-2">Transportation</h6>
                      <div className="bg-white p-3 rounded border text-sm">
                        <div><span className="font-medium">From:</span> {company.transportation.from || 'Not specified'}</div>
                        <div><span className="font-medium">To:</span> {company.transportation.to || 'Not specified'}</div>
                        <div><span className="font-medium">Pickup Date:</span> {company.transportation.pickupDate || 'Not specified'}</div>
                        <div><span className="font-medium">Pickup Time:</span> {company.transportation.pickupTime || 'Not specified'}</div>
                        <div><span className="font-medium">Mode:</span> {company.transportation.mode || 'Not specified'}</div>
                        <div><span className="font-medium">Cost Covered:</span> {company.transportation.costCovered || 'Not specified'}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleCompanyAction = async (companyId: string, action: 'approve' | 'reject', reason?: string) => {
    try {
      setActionLoading(companyId);
      const endpoint = action === 'approve' ? 
        `/api/admin/company/${companyId}/approve` : 
        `/api/admin/company/${companyId}/reject`;
      const payload = action === 'reject' ? { reason: reason?.trim() || 'Rejected by admin' } : {};
      await axios.put(endpoint, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAdminData();
      fetchApprovedCompanies();
      fetchRejectedCompanies(); // Refresh rejected companies after action
    } catch (error: any) {
      console.error(`Error ${action}ing company:`, error);
      if (error?.response?.status === 401) {
        navigate('/admin-login');
      }
    } finally {
      setActionLoading(null);
    }
  };

  // Show loading while checking authentication
  if (!isAuthenticated || !token || !['admin', 'super_admin', 'moderator'].includes(user?.role || '')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600">Loading admin data...</p>
          </div>
        </div>
      </div>
    );
  }

  const renderStatsTab = () => (
    <div className="space-y-6">
          {/* Stats Cards */}
      <div className="grid md:grid-cols-5 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <Users className="h-12 w-12 text-blue-600 bg-blue-100 p-3 rounded-xl" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{adminData?.stats.totalStudents || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <Building2 className="h-12 w-12 text-indigo-600 bg-indigo-100 p-3 rounded-xl" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Companies</p>
                  <p className="text-2xl font-bold text-gray-900">{adminData?.stats.totalCompanies || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <Clock className="h-12 w-12 text-yellow-600 bg-yellow-100 p-3 rounded-xl" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{adminData?.stats.pendingCompanies || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <CheckCircle className="h-12 w-12 text-green-600 bg-green-100 p-3 rounded-xl" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{adminData?.stats.approvedCompanies || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center">
                <XCircle className="h-12 w-12 text-red-600 bg-red-100 p-3 rounded-xl" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-gray-900">{adminData?.stats.rejectedCompanies || 0}</p>
                </div>
              </div>
            </div>
          </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Platform Overview</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-blue-50 rounded-xl p-4">
            <h4 className="font-medium text-blue-900 mb-2">Student Registrations</h4>
            <p className="text-2xl font-bold text-blue-600">{adminData?.stats.totalStudents || 0}</p>
            <p className="text-sm text-blue-600">Total registered students</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <h4 className="font-medium text-green-900 mb-2">Company Participation</h4>
            <p className="text-2xl font-bold text-green-600">{adminData?.stats.totalCompanies || 0}</p>
            <p className="text-sm text-green-600">Total registered companies</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPendingCompaniesTab = () => {
    const filtered = filterBy(adminData?.pendingCompanies || [], searchPending);
    const selectedArray = Array.from(selectedPending);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Pending Company Approvals</h3>
            <p className="text-gray-600">Review and approve pending company applications</p>
          </div>
          <div className="flex items-center gap-2">
            <input value={searchPending} onChange={(e)=>setSearchPending(e.target.value)} placeholder="Search company/email/sector" className="border rounded px-3 py-2 text-sm"/>
            <button onClick={()=>selectAll(filtered, setSelectedPending)} className="px-3 py-2 border rounded text-sm">Select All</button>
            <button onClick={()=>clearAll(setSelectedPending)} className="px-3 py-2 border rounded text-sm">Clear</button>
            <button onClick={async ()=>{
              const list = await getCompaniesForExport('pending', filtered, selectedPending);
              exportCompaniesToExcel(list, 'pending_companies.xlsx');
            }} className="px-3 py-2 bg-emerald-600 text-white rounded text-sm">Export Excel</button>
            <button onClick={async ()=>{
              const list = await getCompaniesForExport('pending', filtered, selectedPending);
              exportCompaniesToPDF(list, 'pending_companies.pdf');
            }} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm">Export PDF</button>
            <button onClick={fetchAdminData} className="px-3 py-2 bg-blue-600 text-white rounded text-sm flex items-center gap-1"><RefreshCw className="h-4 w-4"/>Refresh</button>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
            <div className="p-6">
              <div className="space-y-4">
                {filtered.map((company) => (
                  <div key={company._id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" checked={selectedPending.has(company._id)} onChange={()=>toggleSelect(selectedPending, company._id, setSelectedPending)} />
                <div>
                          <h4 className="font-semibold text-gray-900">{company.companyName}</h4>
                          <p className="text-sm text-gray-600">{company.companySector}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <span>Contact: {company.contactPerson}</span>
                            <span>Phone: {company.contactPhone || 'Not specified'}</span>
                            <span>Email: {company.contactEmail}</span>
                            <span>Registered: {new Date(company.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleExpanded(company._id)} className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors" title={expandedCompanies.has(company._id) ? "Collapse Details" : "Expand Details"}>
                          {expandedCompanies.has(company._id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        <button onClick={() => handleCompanyAction(company._id, 'approve')} disabled={actionLoading === company._id} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2">
                          {actionLoading === company._id ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckSquare className="h-4 w-4" />} Approve
                        </button>
                        <button onClick={() => handleCompanyAction(company._id, 'reject')} disabled={actionLoading === company._id} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
                          {actionLoading === company._id ? <RefreshCw className="h-4 w-4 animate-spin" /> : <XSquare className="h-4 w-4" />} Reject
                </button>
                      </div>
                    </div>
                    {renderExpandedDetails(company)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Pending Companies</h3>
            <p className="text-gray-600">All company applications have been processed!</p>
          </div>
        )}
      </div>
    );
  };

  const renderApprovedCompaniesTab = () => {
    const filtered = filterBy(approvedCompanies || [], searchApproved);
    const selectedArray = Array.from(selectedApproved);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Approved Companies</h3>
            <p className="text-gray-600">View all approved companies and their details</p>
          </div>
          <div className="flex items-center gap-2">
            <input value={searchApproved} onChange={(e)=>setSearchApproved(e.target.value)} placeholder="Search company/email/sector" className="border rounded px-3 py-2 text-sm"/>
            <button onClick={()=>selectAll(filtered, setSelectedApproved)} className="px-3 py-2 border rounded text-sm">Select All</button>
            <button onClick={()=>clearAll(setSelectedApproved)} className="px-3 py-2 border rounded text-sm">Clear</button>
            <button onClick={()=>exportCompaniesToExcel(selectedArray.length? filtered.filter(c=>selectedApproved.has(c._id)): filtered, 'approved_companies.xlsx')} className="px-3 py-2 bg-emerald-600 text-white rounded text-sm">Export Excel</button>
            <button onClick={()=>exportCompaniesToPDF(selectedArray.length? filtered.filter(c=>selectedApproved.has(c._id)): filtered, 'approved_companies.pdf')} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm">Export PDF</button>
            <button onClick={fetchApprovedCompanies} className="px-3 py-2 bg-blue-600 text-white rounded text-sm flex items-center gap-1"><RefreshCw className="h-4 w-4"/>Refresh</button>
              </div>
            </div>

        {filtered.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
            <div className="p-6">
                <div className="space-y-4">
                {filtered.map((company) => {
                  const totalVacancyCount = Array.isArray(company?.vacancies)
                    ? company.vacancies.reduce((sum: number, v: any) => sum + (Number(v?.vacancies) || 0), 0)
                    : 0;
                  return (
                    <div key={company._id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input type="checkbox" checked={selectedApproved.has(company._id)} onChange={()=>toggleSelect(selectedApproved, company._id, setSelectedApproved)} />
                            <div>
                            <h4 className="font-semibold text-gray-900">{company?.companyName || 'Unnamed Company'}</h4>
                            <p className="text-sm text-gray-600">{company?.companySector || 'Not specified'}</p>
                            <p className="text-sm text-green-600 font-medium">Total Positions: {totalVacancyCount}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleExpanded(company._id)} className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors" title={expandedCompanies.has(company._id) ? "Collapse Details" : "Expand Details"}>
                            {expandedCompanies.has(company._id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </button>
                          <StatusBadge status="approved" />
                        </div>
                      </div>
                      {renderExpandedDetails(company)}
                    </div>
                  );
                })}
              </div>
            </div>
                </div>
              ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
            <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Approved Companies</h3>
            <p className="text-gray-600">No companies have been approved yet.</p>
                </div>
              )}
            </div>
    );
  };

  const renderRejectedCompaniesTab = () => {
    const filtered = filterBy(rejectedCompanies || [], searchRejected);
    const selectedArray = Array.from(selectedRejected);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Rejected Companies</h3>
            <p className="text-gray-600">View all rejected companies and their details</p>
          </div>
          <div className="flex items-center gap-2">
            <input value={searchRejected} onChange={(e)=>setSearchRejected(e.target.value)} placeholder="Search company/email/sector" className="border rounded px-3 py-2 text-sm"/>
            <button onClick={()=>selectAll(filtered, setSelectedRejected)} className="px-3 py-2 border rounded text-sm">Select All</button>
            <button onClick={()=>clearAll(setSelectedRejected)} className="px-3 py-2 border rounded text-sm">Clear</button>
            <button onClick={()=>exportCompaniesToExcel(selectedArray.length? filtered.filter(c=>selectedRejected.has(c._id)): filtered, 'rejected_companies.xlsx')} className="px-3 py-2 bg-emerald-600 text-white rounded text-sm">Export Excel</button>
            <button onClick={()=>exportCompaniesToPDF(selectedArray.length? filtered.filter(c=>selectedRejected.has(c._id)): filtered, 'rejected_companies.pdf')} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm">Export PDF</button>
            <button onClick={fetchRejectedCompanies} className="px-3 py-2 bg-blue-600 text-white rounded text-sm flex items-center gap-1"><RefreshCw className="h-4 w-4"/>Refresh</button>
          </div>
              </div>
              
        {filtered.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
            <div className="p-6">
              <div className="space-y-4">
                {filtered.map((company) => (
                  <div key={company._id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" checked={selectedRejected.has(company._id)} onChange={()=>toggleSelect(selectedRejected, company._id, setSelectedRejected)} />
                        <div>
                          <h4 className="font-semibold text-gray-900">{company.companyName}</h4>
                          <p className="text-sm text-gray-600">{company.companySector}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleExpanded(company._id)} className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors" title={expandedCompanies.has(company._id) ? "Collapse Details" : "Expand Details"}>
                          {expandedCompanies.has(company._id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        <StatusBadge status="rejected" />
                      </div>
                    </div>
                    {renderExpandedDetails(company)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
            <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Rejected Companies</h3>
            <p className="text-gray-600">There are no rejected companies.</p>
          </div>
        )}
      </div>
    );
  };

  const renderStudentsTab = () => {
    const filtered = filterBy(students || [], searchStudents);
    const selectedArray = Array.from(selectedStudents);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Registered Students</h3>
            <p className="text-gray-600">View all registered students and details</p>
          </div>
          <div className="flex items-center gap-2">
            <input value={searchStudents} onChange={(e)=>setSearchStudents(e.target.value)} placeholder="Search name/email" className="border rounded px-3 py-2 text-sm"/>
            <button onClick={()=>selectAll(filtered, setSelectedStudents)} className="px-3 py-2 border rounded text-sm">Select All</button>
            <button onClick={()=>clearAll(setSelectedStudents)} className="px-3 py-2 border rounded text-sm">Clear</button>
            <button onClick={()=>exportStudentsToExcel(selectedArray.length? filtered.filter(s=>selectedStudents.has(s._id)): filtered, 'students.xlsx')} className="px-3 py-2 bg-emerald-600 text-white rounded text-sm">Export Excel</button>
            <button onClick={fetchStudents} className="px-3 py-2 bg-blue-600 text-white rounded text-sm flex items-center gap-1"><RefreshCw className="h-4 w-4"/>Refresh</button>
          </div>
              </div>
              
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div className="p-6">
            {filtered.length === 0 ? (
              <div className="text-center text-gray-500">No students registered yet.</div>
            ) : (
              <div className="space-y-3">
                {filtered.map((s) => (
                  <div key={s._id} className="border rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" checked={selectedStudents.has(s._id)} onChange={()=>toggleSelect(selectedStudents, s._id, setSelectedStudents)} />
                        <div>
                          <div className="font-semibold text-gray-900">{s.fullName || s.name || 'Unnamed'}</div>
                          <div className="text-sm text-gray-600">{s.email}</div>
                          <div className="text-xs text-gray-500 mt-1">Code: <span className="font-mono font-semibold">{s.uniqueCode || '-'}</span> · Attended: {s.attended ? 'Yes' : 'No'}</div>
                        </div>
                      </div>
                      <button onClick={() => toggleStudentExpanded(s._id)} className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg" title={expandedStudents.has(s._id) ? 'Collapse Details' : 'Expand Details'}>
                        {expandedStudents.has(s._id) ? <ChevronDown className="h-4 w-4"/> : <ChevronRight className="h-4 w-4"/>}
                      </button>
                    </div>
                    {expandedStudents.has(s._id) && (
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div><span className="font-medium">Mobile:</span> {s.mobile || '-'}</div>
                        <div><span className="font-medium">State:</span> {s.state || '-'}</div>
                        <div><span className="font-medium">District:</span> {s.district || '-'}</div>
                        <div><span className="font-medium">Qualification:</span> {s.highestQualification || '-'}</div>
                        <div><span className="font-medium">College:</span> {s.college || '-'}</div>
                        <div><span className="font-medium">University:</span> {s.university || '-'}</div>
                        <div className="md:col-span-2"><span className="font-medium">Address:</span> {s.permanentAddress || '-'}</div>
                        <div className="md:col-span-2"><span className="font-medium">Unique Code:</span> <span className="font-mono">{s.uniqueCode || '-'}</span></div>
                        <div className="md:col-span-2"><span className="font-medium">Attended:</span> {s.attended ? 'Yes' : 'No'}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-lg text-gray-600">Manage your Udyoga Mela platform</p>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-8">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6" aria-label="Tabs">
                <button
                  onClick={() => setActiveTab('stats')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'stats'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Statistics
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('pending')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'pending'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-5 w-5" />
                    Pending Companies
                    {adminData?.stats.pendingCompanies > 0 && (
                      <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded-full">
                        {adminData.stats.pendingCompanies}
                      </span>
                    )}
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('approved')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'approved'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    Approved Companies
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('rejected' as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    (activeTab as any) === 'rejected'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5" />
                    Rejected Companies
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('students' as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    (activeTab as any) === 'students'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Students
                  </div>
                </button>
              </nav>
            </div>
            <div className="p-6">
              {activeTab === 'stats' && renderStatsTab()}
              {activeTab === 'pending' && renderPendingCompaniesTab()}
              {activeTab === 'approved' && renderApprovedCompaniesTab()}
              {(activeTab as any) === 'rejected' && renderRejectedCompaniesTab()}
              {(activeTab as any) === 'students' && renderStudentsTab()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;