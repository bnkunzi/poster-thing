import React, { useState, useRef } from 'react';
import { X, Upload, Check, AlertCircle, FileText, User, ShieldAlert, GraduationCap, Laptop, Trash2, DollarSign, ShieldCheck, HelpCircle } from 'lucide-react';
import { Complaint, ComplaintCategory } from '../types';

interface SubmissionFormProps {
  category: ComplaintCategory | null;
  onClose: () => void;
  onSubmit: (formData: Partial<Complaint>) => void;
}

export default function SubmissionForm({ category, onClose, onSubmit }: SubmissionFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [urgency, setUrgency] = useState<'low' | 'medium' | 'high'>('medium');
  const [receiveFeedback, setReceiveFeedback] = useState(false);
  const [portalRole, setPortalRole] = useState<'student' | 'staff'>('student');
  
  // File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Render icons matching selected category
  const renderCatHeader = () => {
    switch (category) {
      case 'academic': return <div className="flex items-center gap-2 text-rose-600 font-bold"><GraduationCap /> <span>Academic Issue Filing</span></div>;
      case 'ict': return <div className="flex items-center gap-2 text-blue-600 font-bold"><Laptop /> <span>ICT Related Issue Filing</span></div>;
      case 'environmental': return <div className="flex items-center gap-2 text-amber-600 font-bold"><Trash2 /> <span>Environmental Complaint Filing</span></div>;
      case 'financial': return <div className="flex items-center gap-2 text-emerald-600 font-bold"><DollarSign /> <span>Financial Claim Filing</span></div>;
      case 'safety': return <div className="flex items-center gap-2 text-indigo-600 font-bold"><ShieldCheck /> <span>Safety &amp; security Filing</span></div>;
      default: return <div className="flex items-center gap-2 text-purple-600 font-bold"><HelpCircle /> <span>General Suggestion Hub</span></div>;
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const filesList = Array.from(e.dataTransfer.files) as File[];
      addMockFiles(filesList);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const filesList = Array.from(e.target.files) as File[];
      addMockFiles(filesList);
    }
  };

  const addMockFiles = (filesList: File[]) => {
    const nextArr = filesList.map(f => ({
      name: f.name,
      size: (f.size / 1024).toFixed(1) + ' KB'
    }));
    setUploadedFiles(prev => [...prev, ...nextArr]);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill out the Title and Description fields.');
      return;
    }

    onSubmit({
      category: category || 'suggestions',
      title,
      description,
      isAnonymous,
      receiveFeedback,
      portalRole: receiveFeedback && !isAnonymous ? portalRole : undefined,
      studentName: isAnonymous ? undefined : studentName,
      studentId: isAnonymous ? undefined : studentId,
      email: isAnonymous ? undefined : email,
      phoneNumber: isAnonymous ? undefined : phoneNumber,
      urgency,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-100 my-8">
        
        {/* Form Header */}
        <div className="bg-slate-50 px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
              MURANG&apos;A UNIVERSITY CONCERNS DESK
            </span>
            <div className="mt-1">{renderCatHeader()}</div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/50 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="p-6 md:p-8 space-y-6">
          
          {/* Anonymity Selector Flag */}
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-start gap-4">
            <div className="bg-rose-100 p-2.5 rounded-xl text-rose-700 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-2">
              <h4 className="text-sm font-black text-rose-900 uppercase tracking-tight">
                Anonymity Guarantee
              </h4>
              <p className="text-xs text-rose-700 leading-normal">
                Choose whether you want to file confidentially. For anonymous cases, the Complaints Committee will NOT be able to view your registration details.
              </p>
              
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="anonymity"
                    checked={isAnonymous === true}
                    onChange={() => setIsAnonymous(true)}
                    className="text-red-700 focus:ring-red-600 h-4 w-4 border-slate-300"
                  />
                  <span className="text-xs font-semibold text-rose-900">File Anonymously (Secure)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="anonymity"
                    checked={isAnonymous === false}
                    onChange={() => setIsAnonymous(false)}
                    className="text-red-700 focus:ring-red-600 h-4 w-4 border-slate-300"
                  />
                  <span className="text-xs font-semibold text-slate-700">Include Identity details</span>
                </label>
              </div>
            </div>
          </div>

          {/* Title and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Concern Title
              </label>
              <input
                type="text"
                placeholder="Brief summary of the issue (e.g., Block C socket faults)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-red-600 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Urgency Rating
              </label>
              <select
                value={urgency}
                onChange={(e: any) => setUrgency(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-red-600 focus:bg-white transition"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Detailed Description &amp; Specifications
            </label>
            <textarea
              rows={4}
              placeholder="State exact timeline, units, block rooms, dates, or relevant student IDs. Give as much supportive info as possible."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-red-600 focus:bg-white transition resize-none leading-relaxed"
            ></textarea>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-700">
            <input
              id="receive-feedback"
              type="checkbox"
              checked={receiveFeedback}
              onChange={(e) => setReceiveFeedback(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-red-700 focus:ring-red-600"
            />
            <label htmlFor="receive-feedback" className="font-semibold">
              I want to receive progress feedback on my complaint.
            </label>
          </div>

          {receiveFeedback && isAnonymous && (
            <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4 text-xs text-amber-700">
              For feedback delivery through the Student/Staff Portal, please uncheck anonymous filing and provide contact details.
            </div>
          )}

          {receiveFeedback && !isAnonymous && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700">
              <div className="font-semibold text-slate-800 mb-2">Tell us your portal role</div>
              <div className="flex flex-wrap gap-3">
                <label className={`cursor-pointer rounded-2xl border px-4 py-2 text-xs font-semibold ${portalRole === 'student' ? 'bg-red-700 text-white border-red-700' : 'bg-white text-slate-700 border-slate-200'}`}>
                  <input
                    type="radio"
                    name="portalRole"
                    value="student"
                    checked={portalRole === 'student'}
                    onChange={() => setPortalRole('student')}
                    className="sr-only"
                  />
                  Student Portal
                </label>
                <label className={`cursor-pointer rounded-2xl border px-4 py-2 text-xs font-semibold ${portalRole === 'staff' ? 'bg-red-700 text-white border-red-700' : 'bg-white text-slate-700 border-slate-200'}`}>
                  <input
                    type="radio"
                    name="portalRole"
                    value="staff"
                    checked={portalRole === 'staff'}
                    onChange={() => setPortalRole('staff')}
                    className="sr-only"
                  />
                  Staff Portal
                </label>
              </div>
            </div>
          )}

          {/* Conditionally Render identity forms if not anonymous */}
          {!isAnonymous && (
            <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 md:p-6 space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
                <User className="w-4 h-4 text-slate-400" />
                <h5 className="text-xs font-black uppercase text-slate-700 tracking-wider">
                  Verified Contact Details
                </h5>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Student Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Kelvin Kimathi"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required={!isAnonymous}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Registration Code / Student ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SC201-1405-2024"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required={!isAnonymous}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. student@mut.ac.ke"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={!isAnonymous}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Phone Network Contact
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. +254 712 345 678"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Usability Pattern: Drag-and-Drop file attachments upload visualizer */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Supporting Documentation / Photos (Optional)
            </label>
            
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
                dragActive ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-red-400 bg-slate-50 hover:bg-slate-100/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              />
              <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2 group-hover:scale-110 transition" />
              <p className="text-xs font-bold text-slate-700">
                Drag files here or <span className="text-red-700 underline">browse computer</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Supports PDF, JPG, PNG, DOC up to 5MB
              </p>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Files Attached ({uploadedFiles.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {uploadedFiles.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 bg-slate-50 border border-slate-100 p-2 rounded-xl text-xs">
                      <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="truncate flex-1 font-medium">{f.name}</span>
                      <span className="text-[9px] text-slate-400">{f.size}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 font-bold text-slate-500 hover:text-slate-700 transition text-xs uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-red-800 hover:bg-red-700 active:scale-95 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition"
            >
              Log Secure Ticket &rarr;
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
