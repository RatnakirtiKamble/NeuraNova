import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { useApplications } from '../contexts/ApplicationContext';
import { useJobs } from '../contexts/JobContext';
import { useAuth } from '../contexts/AuthContext';
import { type Milestone } from '../types';
import { Check, CheckCheck, Clock, AlertTriangle, Send } from 'lucide-react';
import { useEffect } from 'react';
import api from '../lib/api';

// --- Child Component for Accepted Projects ---
// We pass all the functions it needs as props
const AcceptedProjectsList: React.FC<{
  projects: any[];
  jobs: any[];
  submitMilestone: (appId: string, milestoneId: string) => void;
  agentApproveMilestone: (appId: string, milestoneId: string) => void;
  employerApproveMilestone: (appId: string, milestoneId: string) => void;
  requestChanges: (appId: string, milestoneId: string, msg: string) => void;
}> = ({ projects, jobs, submitMilestone, agentApproveMilestone, employerApproveMilestone, requestChanges }) => {
    // THIS COMPONENT NO LONGER CALLS useApplications()
    // It uses the functions passed down from its parent.

  if (projects.length === 0) {
    return <div className="card text-center py-12"><p>Your accepted projects will appear here.</p></div>
  }

  return (
    <>
      {projects.map(app => {
        // normalize job id
        const appJobId = app.job_id ?? app.jobId ?? (app.job && app.job.id) ?? app.job_id;
        const title = app.objective ?? app.title ?? 'Untitled Project';
        const payout = app.payout_amount ?? app.payout ?? 0;
        const description = app.description ?? '';
        const dueDate = app.due_date ?? app.job_due_date ?? null;
        const contractAddr = app.contract_address ?? app.contractAddress ?? null;
        const milestones = app.milestones ?? [];

        return (
          <div key={`${app.id}-${appJobId ?? 'nojob'}`} className="card bg-white p-5 border border-gray-200">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{title}</h2>
                <p className="text-sm text-gray-500 mt-1">{description}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-700">
                  <div className="px-3 py-1 bg-gray-100 rounded">Budget: ${Number(payout).toLocaleString()}</div>
                  {dueDate && <div className="px-3 py-1 bg-gray-100 rounded">Due: {new Date(dueDate).toLocaleDateString()}</div>}
                  {contractAddr && <div className="px-3 py-1 bg-green-50 text-green-700 rounded font-mono">Contract: {contractAddr}</div>}
                </div>
                {app.proposal && <p className="mt-4 text-gray-800"><strong>Proposal:</strong> {app.proposal}</p>}
              </div>
              <div className="shrink-0">
                <Link to={`/project-tracker`} state={{ application: app }} className="btn-primary py-2 px-4">Get Started</Link>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold mb-2">Milestones</h3>
              {milestones.length === 0 ? (
                <div className="p-3 bg-gray-50 rounded">No milestones available.</div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {milestones.map((m: any, idx: number) => (
                    <div key={m.id ?? idx} className="border rounded p-3 flex justify-between items-start">
                      <div>
                        <p className="font-medium">{idx + 1}. {m.description ?? m.title ?? 'Milestone'}</p>
                        <p className="text-sm text-gray-500">Due: {m.due_date ? new Date(m.due_date).toLocaleDateString() : '—'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${Number(m.payout_amount ?? m.payout ?? 0).toLocaleString()}</p>
                        <p className="text-sm text-gray-500">Status: {String(m.status ?? m.state ?? 'Pending')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

// --- Child Component for Applied Jobs ---
const AppliedJobsList: React.FC<{ applications: any[], jobs: any[] }> = ({ applications, jobs }) => {
    if (applications.length === 0) {
        return <div className="card text-center py-12"><p>You haven't applied to any jobs yet. Your pending and rejected applications will appear here.</p></div>
    }

    return (
        <>
            {applications.map(app => {
                // normalize job id and status fields
                const appJobId = app.job_id;
                const job = jobs.find(j => String(j.id) === String(appJobId));
                const title = job?.title ?? app.job_title ?? app.objective ?? app.title ?? 'Untitled Job';
                const created = app.createdAt ?? app.created_at ?? app.created_at_iso ?? null;
                const appliedOn = created ? new Date(created).toLocaleDateString() : 'Unknown';
                const statusStr = String(app.status ?? app.state ?? 'pending');
                return (
                    <div key={`${app.id}-${appJobId ?? 'nojob'}`} className="card bg-white p-4 border border-gray-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <h2 className="text-xl font-semibold">{title}</h2>
                            <p className={`font-bold capitalize ${statusStr.toLowerCase() === 'pending' ? 'text-yellow-600' : 'text-red-600'}`}>Status: {statusStr}</p>
                            <p className="text-sm text-gray-500 mt-2">Applied on: {appliedOn}</p>
                            {app.proposal && <p className="text-sm text-gray-700 mt-2">Proposal: {app.proposal.substring(0, 140)}{app.proposal.length > 140 ? '...' : ''}</p>}
                          </div>
                          <div className="mt-2">
                            <Link to={`/jobs/${job?.id ?? appJobId}`} className="btn-primary py-1 px-3 text-sm">Get Started</Link>
                          </div>
                        </div>
                    </div>
                );
            })}
        </>
    );
};

// --- Helper Component for Status Icons ---
const MilestoneStatusIcon: React.FC<{ status: Milestone['status'] }> = ({ status }) => {
    const statusMap = {
        'submitted': { text: 'Agent Review', icon: Clock, color: 'text-gray-500' },
        'agentApproved': { text: 'Employer Review', icon: Check, color: 'text-blue-600' },
        'paid': { text: 'Completed & Paid', icon: CheckCheck, color: 'text-green-600 font-bold' },
        'changes_required': { text: 'Changes Required', icon: AlertTriangle, color: 'text-red-600' },
        'pending': { text: 'Ready to Start', icon: Clock, color: 'text-gray-400' }
    };
    const current = statusMap[status] || statusMap.pending;
    const Icon = current.icon;
    return (
        <div className={`flex items-center gap-1 text-sm ${current.color}`}>
            <Icon size={14}/> {current.text}
        </div>
    );
};

// --- MAIN PARENT COMPONENT ---
const ApplicationDashboard: React.FC = () => {
  const { user } = useAuth();
  // ## THIS IS THE FIX ##
  // 1. Get ALL functions from useApplications() here in the PARENT component
  const { applications, submitMilestone, agentApproveMilestone, employerApproveMilestone, requestChanges } = useApplications();
  const { jobs } = useJobs();
  const [activeTab, setActiveTab] = useState<'accepted' | 'applied'>('accepted');
    const [workerApplications, setWorkerApplications] = useState<any[]>([]);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const res = await api.get('/applications/worker/me');
                if (!mounted) return;
                setWorkerApplications(res.data || []);
            } catch (err) {
                // fallback to context applications
                if (!mounted) return;
                setWorkerApplications(applications.filter(a => a.freelancerId === user?.id));
            }
        };
        load();
        return () => { mounted = false; };
    }, [applications, user]);

    const freelancerApplications = workerApplications.length > 0 ? workerApplications : applications.filter(app => app.freelancerId === user?.id);
    const acceptedProjects = freelancerApplications.filter(app => String(app.status).toLowerCase() === 'accepted');
    const appliedJobs = freelancerApplications.filter(app => String(app.status).toLowerCase() !== 'accepted');

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6">My Work</h1>
        
        {/* Tab Navigation */}
        <div className="mb-6 border-b">
          <button onClick={() => setActiveTab('accepted')} className={`px-4 py-2 text-lg font-semibold ${activeTab === 'accepted' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>
            Accepted Projects ({acceptedProjects.length})
          </button>
          <button onClick={() => setActiveTab('applied')} className={`px-4 py-2 text-lg font-semibold ${activeTab === 'applied' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>
            Applied Jobs ({appliedJobs.length})
          </button>
        </div>
        
        <div className="space-y-6">
          {activeTab === 'accepted' && (
            // 2. Pass the functions down as props to the child component
            <AcceptedProjectsList 
                projects={acceptedProjects} 
                jobs={jobs}
                submitMilestone={submitMilestone}
                agentApproveMilestone={agentApproveMilestone}
                employerApproveMilestone={employerApproveMilestone}
                requestChanges={requestChanges}
            />
          )}
          {activeTab === 'applied' && <AppliedJobsList applications={appliedJobs} jobs={jobs} />}
        </div>
      </div>
    </div>
  );
};

export default ApplicationDashboard;