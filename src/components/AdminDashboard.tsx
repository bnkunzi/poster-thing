import React, { useState } from 'react';
import {
  LogOut,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  Edit2,
  CheckCircle,
  AlertCircle,
  Clock,
  MessageSquare,
  Settings,
  FileText,
} from 'lucide-react';
import { Complaint, ComplaintStatus, CmsPost } from '../types';

interface AdminDashboardProps {
  complaints: Complaint[];
  cmsPosts: CmsPost[];
  onLogout: () => void;
  onUpdateComplaint: (complaint: Complaint) => void;
  onDeleteComplaint: (id: string) => void;
  onAddCmsPost: () => void;
  onToggleCmsPublished: (id: string) => void;
  onDeleteCmsPost: (id: string) => void;
  onUpdateCmsPost: (post: CmsPost) => void;
}

export default function AdminDashboard({
  complaints,
  cmsPosts,
  onLogout,
  onUpdateComplaint,
  onDeleteComplaint,
  onAddCmsPost,
  onToggleCmsPublished,
  onDeleteCmsPost,
  onUpdateCmsPost,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'complaints' | 'cms'>('complaints');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [editingCmsId, setEditingCmsId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | ComplaintStatus>('all');

  // Get complaint statistics
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    investigating: complaints.filter(c => c.status === 'Under Investigation').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    high: complaints.filter(c => c.urgency === 'high').length,
  };

  const filteredComplaints = complaints.filter(c => 
    statusFilter === 'all' ? true : c.status === statusFilter
  );

  const getStatusColor = (status: ComplaintStatus) => {
    switch(status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Under Investigation': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Resolved': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusIcon = (status: ComplaintStatus) => {
    switch(status) {
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Under Investigation': return <AlertCircle className="w-4 h-4" />;
      case 'Resolved': return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch(urgency) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-orange-600 bg-orange-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-slate-600';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin Header */}
      <div className="sticky top-0 z-40 bg-white border-b-2 border-mut-green-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-mut-green-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-600">Manage complaints and announcements</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg p-4 border-l-4 border-mut-green-600 shadow-sm">
            <p className="text-sm text-slate-600 font-semibold">Total Complaints</p>
            <p className="text-3xl font-black text-mut-green-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border-l-4 border-yellow-500 shadow-sm">
            <p className="text-sm text-slate-600 font-semibold">Pending</p>
            <p className="text-3xl font-black text-yellow-600 mt-1">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500 shadow-sm">
            <p className="text-sm text-slate-600 font-semibold">Investigating</p>
            <p className="text-3xl font-black text-blue-600 mt-1">{stats.investigating}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border-l-4 border-green-500 shadow-sm">
            <p className="text-sm text-slate-600 font-semibold">Resolved</p>
            <p className="text-3xl font-black text-green-600 mt-1">{stats.resolved}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border-l-4 border-red-500 shadow-sm">
            <p className="text-sm text-slate-600 font-semibold">High Urgency</p>
            <p className="text-3xl font-black text-red-600 mt-1">{stats.high}</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-6 mb-6">
        <div className="flex gap-2 border-b-2 border-slate-200">
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-6 py-3 font-bold flex items-center gap-2 transition border-b-2 -mb-0.5 ${
              activeTab === 'complaints'
                ? 'text-mut-green-700 border-mut-green-600'
                : 'text-slate-600 border-transparent hover:text-mut-green-600'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            Complaints Management
          </button>
          <button
            onClick={() => setActiveTab('cms')}
            className={`px-6 py-3 font-bold flex items-center gap-2 transition border-b-2 -mb-0.5 ${
              activeTab === 'cms'
                ? 'text-mut-green-700 border-mut-green-600'
                : 'text-slate-600 border-transparent hover:text-mut-green-600'
            }`}
          >
            <FileText className="w-5 h-5" />
            Content Management
          </button>
        </div>
      </div>

      {/* Complaints Tab */}
      {activeTab === 'complaints' && (
        <div className="max-w-7xl mx-auto px-6 pb-8">
          {/* Filter Section */}
          <div className="mb-6 flex gap-3 flex-wrap">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                statusFilter === 'all'
                  ? 'bg-mut-green-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:border-mut-green-500'
              }`}
            >
              All ({complaints.length})
            </button>
            <button
              onClick={() => setStatusFilter('Pending')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                statusFilter === 'Pending'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:border-yellow-500'
              }`}
            >
              Pending ({stats.pending})
            </button>
            <button
              onClick={() => setStatusFilter('Under Investigation')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                statusFilter === 'Under Investigation'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:border-blue-500'
              }`}
            >
              Investigating ({stats.investigating})
            </button>
            <button
              onClick={() => setStatusFilter('Resolved')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                statusFilter === 'Resolved'
                  ? 'bg-green-500 text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:border-green-500'
              }`}
            >
              Resolved ({stats.resolved})
            </button>
          </div>

          {/* Complaints List */}
          <div className="space-y-4">
            {filteredComplaints.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center">
                <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-semibold">No complaints found</p>
                <p className="text-slate-500 text-sm">Try adjusting your filters</p>
              </div>
            ) : (
              filteredComplaints.map(complaint => (
                <div key={complaint.id} className="bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-md transition">
                  <div className="p-4">
                    {/* Complaint Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(complaint.status)} border flex items-center gap-1`}>
                            {getStatusIcon(complaint.status)}
                            {complaint.status}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getUrgencyColor(complaint.urgency)}`}>
                            {complaint.urgency} Priority
                          </span>
                          <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">
                            {complaint.referenceNumber}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">{complaint.title}</h3>
                        <p className="text-slate-600 text-sm mt-1">{complaint.description}</p>
                      </div>
                      <button
                        onClick={() => setSelectedComplaintId(selectedComplaintId === complaint.id ? null : complaint.id)}
                        className="ml-4 px-4 py-2 bg-mut-green-100 hover:bg-mut-green-200 text-mut-green-700 rounded-lg font-semibold transition flex-shrink-0"
                      >
                        {selectedComplaintId === complaint.id ? 'Close' : 'Manage'}
                      </button>
                    </div>

                    {/* Expandable Details */}
                    {selectedComplaintId === complaint.id && (
                      <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-slate-600 font-semibold">Category</p>
                            <p className="text-slate-900 capitalize">{complaint.category}</p>
                          </div>
                          <div>
                            <p className="text-slate-600 font-semibold">Submitted</p>
                            <p className="text-slate-900">{complaint.createdAt}</p>
                          </div>
                          {!complaint.isAnonymous && (
                            <>
                              <div>
                                <p className="text-slate-600 font-semibold">Submitter</p>
                                <p className="text-slate-900">{complaint.studentName}</p>
                              </div>
                              <div>
                                <p className="text-slate-600 font-semibold">ID/Email</p>
                                <p className="text-slate-900 text-xs">{complaint.studentId || complaint.email}</p>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Timeline */}
                        {complaint.updates.length > 0 && (
                          <div className="mt-4">
                            <p className="text-sm font-bold text-slate-900 mb-3">Timeline Updates</p>
                            <div className="space-y-2 bg-slate-50 rounded-lg p-3 border border-slate-200">
                              {complaint.updates.map((update, idx) => (
                                <div key={update.id} className="text-xs">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-slate-900">{update.date}</span>
                                    <span className={`px-2 py-0.5 rounded text-white text-[10px] font-bold ${
                                      update.status === 'Resolved' ? 'bg-green-600' :
                                      update.status === 'Under Investigation' ? 'bg-blue-600' :
                                      'bg-yellow-600'
                                    }`}>
                                      {update.status}
                                    </span>
                                  </div>
                                  <p className="text-slate-700">{update.message}</p>
                                  {idx < complaint.updates.length - 1 && <div className="mt-2 h-px bg-slate-300"></div>}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-4">
                          <button
                            onClick={() => onDeleteComplaint(complaint.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold transition"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* CMS Tab */}
      {activeTab === 'cms' && (
        <div className="max-w-7xl mx-auto px-6 pb-8">
          {/* Add New Post Button */}
          <button
            onClick={onAddCmsPost}
            className="mb-6 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-mut-green-600 to-mut-green-700 hover:from-mut-green-700 hover:to-mut-green-800 text-white rounded-lg font-bold transition shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Create Announcement
          </button>

          {/* CMS Posts List */}
          <div className="space-y-4">
            {cmsPosts.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-semibold">No announcements yet</p>
                <p className="text-slate-500 text-sm">Create one to get started</p>
              </div>
            ) : (
              cmsPosts.map(post => (
                <div key={post.id} className="bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-md transition">
                  {editingCmsId === post.id ? (
                    <div className="p-6 space-y-4">
                      <input
                        type="text"
                        value={post.title}
                        onChange={(e) => onUpdateCmsPost({ ...post, title: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-mut-green-300 rounded-lg font-bold text-lg focus:outline-none focus:border-mut-green-600"
                        placeholder="Announcement title"
                      />
                      <textarea
                        value={post.body}
                        onChange={(e) => onUpdateCmsPost({ ...post, body: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-mut-green-300 rounded-lg focus:outline-none focus:border-mut-green-600 resize-none"
                        rows={6}
                        placeholder="Announcement content"
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={() => setEditingCmsId(null)}
                          className="px-6 py-2 bg-mut-green-600 hover:bg-mut-green-700 text-white rounded-lg font-bold transition"
                        >
                          Done Editing
                        </button>
                        <button
                          onClick={() => {
                            onDeleteCmsPost(post.id);
                            setEditingCmsId(null);
                          }}
                          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{post.title}</h3>
                          <p className="text-xs text-slate-500 mt-1">Created: {post.createdAt}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onToggleCmsPublished(post.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                              post.published
                                ? 'bg-green-100 hover:bg-green-200 text-green-700'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {post.published ? (
                              <>
                                <Eye className="w-4 h-4" />
                                Published
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-4 h-4" />
                                Draft
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => setEditingCmsId(post.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-mut-green-100 hover:bg-mut-green-200 text-mut-green-700 rounded-lg font-semibold transition"
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </button>
                        </div>
                      </div>
                      <p className="text-slate-700 text-sm leading-relaxed">{post.body}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
