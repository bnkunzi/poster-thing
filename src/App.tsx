import React, { useState, useEffect } from 'react';
import { 
  Building, 
  HelpCircle, 
  ListFilter, 
  MessageSquare, 
  PlusCircle, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle,
  Send,
  User,
  HeartHandshake
} from 'lucide-react';
import ReportPoster, { CATEGORIES } from './components/ReportPoster';
import TrackingSection from './components/TrackingSection';
import SubmissionForm from './components/SubmissionForm';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import { Complaint, ComplaintCategory, ComplaintStatus, CmsPost } from './types';

const env = (import.meta as any).env ?? {};
const API_BASE = env.VITE_API_BASE_URL ?? '';
const ADMIN_PASSWORD = env.VITE_ADMIN_PASSWORD ?? 'mutadmin2026';

// Mock DB Initializer
const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: '1',
    category: 'academic',
    title: 'Exam Timetabling Conflict',
    description: 'The Department of Computer Science has scheduled the "Distributed Systems" exam at the exact same hour as the "Distributed Algorithms" electives exams on Monday of week 2.',
    isAnonymous: false,
    receiveFeedback: true,
    studentName: 'Dennis Mutunga',
    studentId: 'CT201-4402-2023',
    email: 'd.mutunga@student.mut.ac.ke',
    createdAt: '2026-06-12 09:15',
    referenceNumber: 'MUT-2026-A109',
    status: 'Resolved',
    urgency: 'high',
    updates: [
      {
        id: 'u11',
        date: '2026-06-12 11:30',
        message: 'Complaint logged. Forwarding to the Academic Dean and Department timetabling officer.',
        status: 'Pending',
      },
      {
        id: 'u12',
        date: '2026-06-13 14:00',
        message: 'Investigation initiated. We have confirmed the collision in classrooms allocation.',
        status: 'Under Investigation',
      },
      {
        id: 'u13',
        date: '2026-06-14 10:00',
        message: 'Timetabling resolved. Distributed Algorithms is rescheduled to Wednesday at 2:00 PM in Lecture Hall Block B.',
        status: 'Resolved',
      },
    ],
  },
  {
    id: '2',
    category: 'environmental',
    title: 'Hostel Block C Washroom Drainage Breakdown',
    description: 'The third floor boys washroom drainage in Hostel C is blocked, causing water overflows into the hallways on the east wing of the block.',
    isAnonymous: true,
    createdAt: '2026-06-14 16:45',
    referenceNumber: 'MUT-2026-C044',
    status: 'Under Investigation',
    urgency: 'high',
    updates: [
      {
        id: 'u21',
        date: '2026-06-14 17:30',
        message: 'Environmental and sanitation officer dispatched to survey Block C plumbing channels.',
        status: 'Pending',
      },
      {
        id: 'u22',
        date: '2026-06-15 08:30',
        message: 'Plumbing specialists requested. Replacement drain components ordered from central logistics.',
        status: 'Under Investigation',
      },
    ],
  },
  {
    id: '3',
    category: 'financial',
    title: 'HELB Disbursement Registration Delay',
    description: 'I applied and was successfully allocated bursary/HELB support. However, my MUT student portal invoice still reflects negative feedback and an outstanding balance, blocking exam card printouts.',
    isAnonymous: false,
    receiveFeedback: true,
    studentName: 'Mercy Cherotich',
    studentId: 'FI102-1205-2025',
    email: 'm.cherotich@student.mut.ac.ke',
    createdAt: '2026-06-16 11:02',
    referenceNumber: 'MUT-2026-B320',
    status: 'Pending',
    urgency: 'medium',
    updates: [
      {
        id: 'u31',
        date: '2026-06-16 11:30',
        message: 'Complaint queued. Academic finance manager notified for portal reconciliation.',
        status: 'Pending',
      },
    ],
  },
];

export default function App() {
  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem('mut_complaints_data');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });

  const [activeTab, setActiveTab] = useState<'poster' | 'all' | 'guide' | 'portal' | 'admin'>('poster');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('all');
  const [formCategory, setFormCategory] = useState<ComplaintCategory | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Custom dialog notifications
  const [notice, setNotice] = useState<{ type: 'success' | 'info'; title: string; body: string } | null>(null);

  // Quick Suggestion Box Input state (Footer interactive panel)
  const [suggestionInput, setSuggestionInput] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminError, setAdminError] = useState('');
  const [selectedAdminComplaintId, setSelectedAdminComplaintId] = useState<string | null>(null);
  const [adminResponseText, setAdminResponseText] = useState('');
  const [adminStatusSelection, setAdminStatusSelection] = useState<ComplaintStatus>('Under Investigation');
  const [cmsPosts, setCmsPosts] = useState<CmsPost[]>([
    {
      id: 'cms-1',
      title: 'Campus Feedback Roundtable',
      body: 'Weekly stakeholder roundtable set for Thursday, 2PM in Lecture Block A.',
      published: true,
      createdAt: '2026-06-17',
    },
    {
      id: 'cms-2',
      title: 'New Complaint Escalation Path',
      body: 'Students and staff can now escalate unresolved tickets through the Student/Staff Portal.',
      published: true,
      createdAt: '2026-06-19',
    },
  ]);
  const [portalLoginIdentifier, setPortalLoginIdentifier] = useState('');
  const [portalLoginRole, setPortalLoginRole] = useState<'student' | 'staff'>('student');
  const [portalLoginError, setPortalLoginError] = useState('');
  const [portalComplaints, setPortalComplaints] = useState<Complaint[] | null>(null);

  const fetchComplaints = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/complaints`);
      if (!response.ok) throw new Error('Failed to load complaints');
      const data = await response.json();
      setComplaints(data);
    } catch (error) {
      console.warn('Backend unavailable, using local data instead.', error);
    }
  };

  const sendComplaintToBackend = async (complaint: Complaint) => {
    const response = await fetch(`${API_BASE}/api/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(complaint),
    });

    if (!response.ok) {
      throw new Error('Failed to save complaint to backend');
    }

    return await response.json();
  };

  useEffect(() => {
    localStorage.setItem('mut_complaints_data', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Handle a new Complaint submission from form
  const handleAddComplaint = async (formData: Partial<Complaint>) => {
    const randomSerial = Math.floor(100 + Math.random() * 900);
    const categoryLetter = (formData.category || 's').charAt(0).toUpperCase();
    const referenceNumber = `MUT-2026-${categoryLetter}${randomSerial}`;

    const newTicket: Complaint = {
      id: Date.now().toString(),
      category: formData.category || 'suggestions',
      title: formData.title || 'Untitled Concern',
      description: formData.description || '',
      isAnonymous: formData.isAnonymous ?? true,
      receiveFeedback: formData.receiveFeedback ?? false,
      portalRole: formData.receiveFeedback && !formData.isAnonymous ? formData.portalRole : undefined,
      studentName: formData.studentName,
      studentId: formData.studentId,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      referenceNumber,
      status: 'Pending',
      urgency: formData.urgency || 'medium',
      updates: [
        {
          id: `upd-${Date.now()}`,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          message: 'Case successfully received. The Complaints Committee has queued this ticket for verification.',
          status: 'Pending',
        },
      ],
    };

    setComplaints((prev) => [newTicket, ...prev]);
    setShowSubmitModal(false);

    let notificationBody = `Your official MUT ticket has been registered under reference: ${referenceNumber}. Please write down or copy this reference code to track its status updates in the Tracker above.`;
    let notificationType: 'success' | 'info' = 'success';

    if (newTicket.receiveFeedback && !newTicket.isAnonymous) {
      notificationBody = `Your ticket is registered as ${referenceNumber}. You chose to receive feedback, so visit the Student/Staff Portal to log in and view progress updates.`;
    }

    try {
      await sendComplaintToBackend(newTicket);
    } catch (error) {
      console.error('SQLite backend save failed:', error);
      notificationType = 'info';
      notificationBody = `Your ticket is visible in the app but the backend was unavailable. Reference: ${referenceNumber}.`;
    }

    setNotice({
      type: notificationType,
      title: 'Ticket Logged Successfully!',
      body: notificationBody,
    });
  };

  const handleAdminLoginSubmit = (password: string) => {
    if (password.trim() === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      setAdminError('');
      setAdminPasswordInput('');
      setSelectedAdminComplaintId(null);
      return;
    }
    setAdminError('Incorrect admin password. Please check credentials and try again.');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setSelectedAdminComplaintId(null);
    setAdminResponseText('');
    setAdminStatusSelection('Under Investigation');
    setActiveTab('poster');
  };

  const handleAdminResponseSubmit = () => {
    if (!selectedAdminComplaintId || !adminResponseText.trim()) return;

    setComplaints((prev) => prev.map((complaint) => {
      if (complaint.id !== selectedAdminComplaintId) return complaint;

      const newUpdate = {
        id: `admin-${Date.now()}`,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        message: adminResponseText.trim(),
        status: adminStatusSelection,
      };

      return {
        ...complaint,
        status: adminStatusSelection,
        updates: [...complaint.updates, newUpdate],
      };
    }));

    setNotice({
      type: 'success',
      title: 'Admin Response Sent',
      body: 'Your update has been added to the complaint timeline and is now visible in the portal.',
    });

    setAdminResponseText('');
  };

  const handleAdminDeleteComplaint = (id: string) => {
    setComplaints((prev) => prev.filter((complaint) => complaint.id !== id));
    if (selectedAdminComplaintId === id) {
      setSelectedAdminComplaintId(null);
      setAdminResponseText('');
      setAdminStatusSelection('Under Investigation');
    }
    setNotice({
      type: 'info',
      title: 'Complaint Removed',
      body: `Complaint ${id} has been deleted from the dashboard.`,
    });
  };

  const handleAddCmsPost = () => {
    const nextPost: CmsPost = {
      id: `cms-${Date.now()}`,
      title: 'New announcement',
      body: 'Write the announcement content here, then toggle publish to make it live.',
      published: false,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCmsPosts((prev) => [nextPost, ...prev]);
  };

  const handleToggleCmsPublished = (id: string) => {
    setCmsPosts((prev) => prev.map((post) => post.id === id ? { ...post, published: !post.published } : post));
  };

  const handleDeleteCmsPost = (id: string) => {
    setCmsPosts((prev) => prev.filter((post) => post.id !== id));
    setNotice({
      type: 'info',
      title: 'Announcement Removed',
      body: 'The announcement was successfully deleted from the CMS list.',
    });
  };

  const handlePortalLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portalLoginIdentifier.trim()) {
      setPortalLoginError('Please enter your email or student/staff ID.');
      return;
    }

    const identifier = portalLoginIdentifier.trim().toLowerCase();
    const found = complaints.filter((c) =>
      c.receiveFeedback &&
      c.portalRole === portalLoginRole &&
      !c.isAnonymous &&
      ((c.email?.trim().toLowerCase() === identifier) || (c.studentId?.trim().toLowerCase() === identifier))
    );

    if (!found.length) {
      setPortalLoginError('No feedback-enabled complaints found for that login. Verify your details and try again.');
      setPortalComplaints(null);
      return;
    }

    setPortalComplaints(found);
    setPortalLoginError('');
  };

  // Quick anonymous feedback block handler
  const handleQuickSuggestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestionInput.trim()) return;

    const quickTicket: Complaint = {
      id: Date.now().toString(),
      category: 'suggestions',
      title: 'Quick Community Feedback / Suggestion',
      description: suggestionInput,
      isAnonymous: true,
      receiveFeedback: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      referenceNumber: `MUT-2026-S${Math.floor(100 + Math.random() * 900)}`,
      status: 'Pending',
      urgency: 'low',
      updates: [
        {
          id: `u-quick-${Date.now()}`,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          message: 'Quick feedback received. Thank you for contributing to Murang\'a University of Technology improvements!',
          status: 'Pending',
        },
      ],
    };

    setComplaints((prev) => [quickTicket, ...prev]);
    setSuggestionInput('');

    try {
      await sendComplaintToBackend(quickTicket);
      setNotice({
        type: 'success',
        title: 'Feedback Shared!',
        body: `Your quick anonymous suggestion has been logged as ${quickTicket.referenceNumber}. Our team processes these community suggestions weekly!`,
      });
    } catch (error) {
      console.error('SQLite backend save failed:', error);
      setNotice({
        type: 'info',
        title: 'Feedback stored locally',
        body: `Your suggestion is visible in the board, but the backend could not be reached. Reference: ${quickTicket.referenceNumber}.`,
      });
    }
  };

  const handleSuggestBoxTrigger = () => {
    setFormCategory('suggestions');
    setShowSubmitModal(true);
  };

  const selectCategoryForForm = (category: ComplaintCategory) => {
    setFormCategory(category);
    setShowSubmitModal(true);
  };

  // Filter complaints list
  const filteredComplaints = complaints.filter(c => {
    if (selectedFilterCategory === 'all') return true;
    return c.category === selectedFilterCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      
      {/* Top Navigation Hub */}
      <header className="sticky top-0 bg-white border-b border-mut-green-100 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-mut-green-700 rounded-lg flex items-center justify-center text-white font-bold p-1 animate-pulse">
              <Building className="w-5 h-5 text-mut-gold-400" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide leading-none block">
                Murang&apos;a University of Tech
              </span>
              <span className="text-sm font-black text-mut-green-900 font-sans tracking-tight">
                Your Voice Matters Portal
              </span>
            </div>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl text-xs gap-1 flex-wrap">
            <button
              onClick={() => setActiveTab('poster')}
              className={`px-4 py-1.5 rounded-lg font-black transition ${
                activeTab === 'poster' 
                  ? 'bg-mut-green-700 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-mut-green-700'
              }`}
            >
              Feedback Poster
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-lg font-black transition flex items-center gap-1.5 ${
                activeTab === 'all' 
                  ? 'bg-mut-green-700 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-mut-green-700'
              }`}
            >
              Public Logs
              <span className="bg-slate-200 text-slate-850 px-1.5 rounded text-[10px]">
                {complaints.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`px-4 py-1.5 rounded-lg font-black transition ${
                activeTab === 'guide' 
                  ? 'bg-mut-green-700 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-mut-green-700'
              }`}
            >
              Help &amp; FAQ
            </button>
            <button
              onClick={() => setActiveTab('portal')}
              className={`px-4 py-1.5 rounded-lg font-black transition ${
                activeTab === 'portal' 
                  ? 'bg-mut-green-700 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-mut-green-700 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              Student/Staff Portal
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-1.5 rounded-lg font-black transition ${
                activeTab === 'admin' 
                  ? 'bg-mut-green-700 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-mut-green-700 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              Admin Portal
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-6xl mx-auto px-4 py-6 w-full">

        {/* Global info alerts */}
        {notice && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 mb-6 max-w-4xl mx-auto flex items-start gap-4 animate-fade-in shadow-sm relative">
            <div className="bg-emerald-100 text-emerald-800 p-2 rounded-xl">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-extrabold text-emerald-950 mb-1 leading-snug">{notice.title}</h3>
              <p className="text-sm text-emerald-800 leading-relaxed font-medium">{notice.body}</p>
            </div>
            <button 
              onClick={() => setNotice(null)}
              className="text-xs text-emerald-700 hover:text-emerald-950 font-black uppercase tracking-wider underline border-none bg-transparent cursor-pointer ml-3 self-center"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. feedback Poster View */}
        {activeTab === 'poster' && (
          <div className="space-y-6">
            <div className="bg-slate-100 p-3 rounded-2xl max-w-4xl mx-auto text-center border border-slate-200/50">
              <p className="text-xs text-slate-500 font-medium">
                💡 <span className="font-bold text-slate-700">Interactive instructions:</span> Click any of the circles or categories below to launch the complaints form wrapper.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-4xl mx-auto shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-slate-500">Announcements</span>
                  <h3 className="mt-2 text-lg font-black text-slate-900">Latest portal updates</h3>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-slate-500">{cmsPosts.filter((post) => post.published).length} live</span>
              </div>
              <div className="space-y-3">
                {cmsPosts.filter((post) => post.published).map((post) => (
                  <div key={post.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <h4 className="font-bold text-slate-900">{post.title}</h4>
                      <span className="text-[10px] text-slate-500">{post.createdAt}</span>
                    </div>
                    <p className="text-sm text-slate-600">{post.body}</p>
                  </div>
                ))}
                {cmsPosts.filter((post) => post.published).length === 0 && (
                  <p className="text-sm text-slate-500">No announcements are published yet. Check back after the admin publishes content.</p>
                )}
              </div>
            </div>

            <ReportPoster 
              onSelectCategory={selectCategoryForForm} 
              onSubmitQuickSuggestion={handleSuggestBoxTrigger}
            />

            {/* Tracking System Integration */}
            <TrackingSection 
              complaints={complaints} 
              onSelectComplaint={(c) => {
                setActiveTab('all');
                setSelectedFilterCategory(c.category);
              }}
            />
          </div>
        )}

        {/* 2. Public Logs View */}
        {activeTab === 'all' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-slate-100 max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">
                  Public Feedback &amp; Suggestions Logs
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  View and track active complaints raised across MUT to measure transparency.
                </p>
              </div>

              {/* Categoric filter pill selectors */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] uppercase font-bold text-slate-400">Filter:</span>
                <select
                  value={selectedFilterCategory}
                  onChange={(e) => setSelectedFilterCategory(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="all">All Channels</option>
                  <option value="academic">Academic</option>
                  <option value="ict">ICT</option>
                  <option value="environmental">Environment</option>
                  <option value="financial">Financial</option>
                  <option value="safety">Safety</option>
                  <option value="suggestions">Suggestions</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              {filteredComplaints.map((item) => (
                <div key={item.id} className="border border-slate-100 hover:border-slate-200 rounded-2xl p-5 hover:bg-slate-50/50 transition">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-black text-[11px]">
                        {item.referenceNumber}
                      </span>
                      <span className="text-[10px] tracking-widest font-black uppercase text-red-700">
                        {item.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${
                        item.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' :
                        item.status === 'Under Investigation' ? 'bg-amber-100 text-amber-805' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {item.status}
                      </span>
                      <span className="text-slate-400 text-[10px]">{item.createdAt}</span>
                    </div>
                  </div>

                  <h3 className="text-md font-bold text-slate-800 mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">{item.description}</p>

                  <div className="bg-slate-50/50 rounded-xl p-3 text-xs border border-slate-100">
                    <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest block mb-1">
                      Latest Activity:
                    </span>
                    <p className="text-slate-700">
                      {item.updates[item.updates.length - 1]?.message || 'No updates logged.'}
                    </p>
                  </div>
                </div>
              ))}

              {filteredComplaints.length === 0 && (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <HelpCircle className="w-10 h-10 text-slate-350 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-500">No logs on this category yet.</p>
                  <p className="text-xs text-slate-400">Be the first to raise a ticket by clicking on the poster!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Help & Guide FAQ */}
        {activeTab === 'guide' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-slate-100 max-w-4xl mx-auto">
            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">
              Complaint Committee Guidelines &amp; FAQ
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Learn how Murang&apos;a University of Technology safeguards feedback channels with highest priority security rules.
            </p>

            <div className="space-y-6 text-sm text-slate-700">
              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-900">1. Who handles these complaints?</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  All submissions are forwarded to the specialized MUT Complaints Committee, consisting of student union delegates, administrative officers, representatives of physical departments, and non-partisan academic staff.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-900">2. Is it safe to include my real email or student ID?</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Absolutely. If you do not choose the &quot;Anonymous&quot; option, your identity is encrypted in transport and is only accessible by the chairman of the committee to prevent potential retribution during investigations.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-900">3. How long does an investigation take?</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Academic issues and Safety concerns are flagged immediately with high priority (usually reviewed within 24 to 48 hours). Environmental issues are dispatched weekly to campus logistics managers.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-900">4. Can I attach evidence logs?</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Yes, using our secure drag-and-drop file uploader, files representing timetable clashes, photo evidence of broken facilities, or email invoices can be safely submitted as attachments.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Interactive Quick Suggestion Panel / Drawer Footer */}
      <footer className="bg-slate-900 text-white mt-12 py-10 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pb-8 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-mut-gold-400" />
                <span className="text-xs font-black tracking-wider uppercase text-mut-gold-400 pr-2">
                  Fast Anonymous Suggestion Drawer
                </span>
              </div>
              <h3 className="text-lg font-bold">Have a quick suggestion for MUT?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Skip the entire verification form and log an instant anonymous community idea directly onto the central board. No emails required.
              </p>
            </div>

            <form onSubmit={handleQuickSuggestionSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Suggest campus Wi-Fi enhancements, safety patrols, lectures format..."
                value={suggestionInput}
                onChange={(e) => setSuggestionInput(e.target.value)}
                maxLength={200}
                className="bg-slate-800 text-white px-4 py-3 rounded-xl text-xs flex-1 outline-none border border-slate-700 focus:border-mut-gold-400 placeholder-slate-500"
              />
              <button 
                type="submit"
                className="bg-mut-green-700 hover:bg-mut-green-800 text-white font-bold text-xs uppercase px-5 rounded-xl flex items-center gap-1 cursor-pointer transition active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit</span>
              </button>
            </form>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-slate-500 text-xs">
            <p>&copy; 2026 Murang&apos;a University of Technology Complaints Committee. All rights secured.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-mut-green-400">Institutional Terms</a>
              <a href="#" className="hover:text-mut-green-400">Privacy Safeguards</a>
            </div>
          </div>
        </div>
      </footer>

        {activeTab === 'admin' && (
          isAdminLoggedIn ? (
            <AdminDashboard
              complaints={complaints}
              cmsPosts={cmsPosts}
              onLogout={handleAdminLogout}
              onUpdateComplaint={(complaint) => {
                setComplaints((prev) =>
                  prev.map((c) => (c.id === complaint.id ? complaint : c))
                );
              }}
              onDeleteComplaint={handleAdminDeleteComplaint}
              onAddCmsPost={handleAddCmsPost}
              onToggleCmsPublished={handleToggleCmsPublished}
              onDeleteCmsPost={handleDeleteCmsPost}
              onUpdateCmsPost={(post) => {
                setCmsPosts((prev) =>
                  prev.map((p) => (p.id === post.id ? post : p))
                );
              }}
            />
          ) : (
            <LoginPage
              onAdminLogin={handleAdminLoginSubmit}
              onError={setAdminError}
              error={adminError}
            />
          )
        )}

        {activeTab === 'portal' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-slate-100 max-w-4xl mx-auto mb-8">
            <div className="text-center mb-8">
              <span className="text-[10px] uppercase tracking-widest text-slate-500">Student / Staff Portal</span>
              <h2 className="mt-3 text-2xl font-black text-slate-900">Track your feedback and complaint history</h2>
              <p className="text-sm text-slate-500 mt-2">
                Log in with the same email or student/staff ID you used when accepting feedback on your ticket.
              </p>
            </div>
            <form onSubmit={handlePortalLoginSubmit} className="space-y-4 max-w-xl mx-auto">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-2">Role</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setPortalLoginRole('student')}
                    className={`rounded-3xl border px-4 py-3 text-sm font-black ${portalLoginRole === 'student' ? 'bg-mut-green-700 text-white border-mut-green-700' : 'bg-white text-slate-700 border-slate-200'}`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortalLoginRole('staff')}
                    className={`rounded-3xl border px-4 py-3 text-sm font-black ${portalLoginRole === 'staff' ? 'bg-mut-green-700 text-white border-mut-green-700' : 'bg-white text-slate-700 border-slate-200'}`}
                  >
                    Staff
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-2">Email or Student/Staff ID</label>
                <input
                  type="text"
                  value={portalLoginIdentifier}
                  onChange={(e) => setPortalLoginIdentifier(e.target.value)}
                  placeholder="e.g. student@mut.ac.ke or STU-1234"
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-mut-green-600 focus:ring-1 focus:ring-mut-green-500"
                />
              </div>
              {portalLoginError && <p className="text-xs text-rose-600">{portalLoginError}</p>}
              <button type="submit" className="w-full rounded-3xl bg-mut-green-700 px-5 py-3 text-white font-black hover:bg-mut-green-800">Sign in</button>
            </form>

            {portalComplaints && (
              <div className="mt-10 space-y-4">
                <h3 className="text-lg font-black text-slate-900">Your portal tickets</h3>
                {portalComplaints.length === 0 ? (
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-slate-500">No feedback-enabled tickets found for this login.</div>
                ) : (
                  <div className="space-y-4">
                    {portalComplaints.map((complaint) => (
                      <div key={complaint.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <div>
                            <h4 className="font-black text-slate-900">{complaint.title}</h4>
                            <p className="text-[10px] uppercase tracking-widest text-slate-500">{complaint.referenceNumber}</p>
                          </div>
                          <span className={`text-[10px] uppercase font-semibold px-3 py-1 rounded-full ${complaint.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : complaint.status === 'Under Investigation' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}`}> {complaint.status} </span>
                        </div>
                        <p className="text-sm text-slate-700 mb-4">{complaint.description}</p>
                        <div className="space-y-3">
                          {complaint.updates.map((upd) => (
                            <div key={upd.id} className="rounded-3xl border border-slate-200 bg-white p-4">
                              <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-widest text-slate-500 mb-2">
                                <span>{upd.date}</span>
                                <span>{upd.status}</span>
                              </div>
                              <p className="text-sm text-slate-700">{upd.message}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      {/* Submission Form Modal Container */}
      {showSubmitModal && (
        <SubmissionForm
          category={formCategory}
          onClose={() => {
            setShowSubmitModal(false);
            setFormCategory(null);
          }}
          onSubmit={handleAddComplaint}
        />
      )}
    </div>
  );
}
