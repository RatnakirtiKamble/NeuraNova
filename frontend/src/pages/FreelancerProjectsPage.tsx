import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { useApplications } from '../contexts/ApplicationContext';
import { useJobs } from '../contexts/JobContext';
import { useAuth } from '../contexts/AuthContext';
import { type Milestone } from '../types';
import { Check, CheckCheck, Clock, AlertTriangle, Send } from 'lucide-react';

const FreelancerProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const { applications, submitMilestone, agentApproveMilestone, employerApproveMilestone, requestChanges } = useApplications();
  const { jobs } = useJobs();

  // Find only the applications that belong to the current user and have been accepted
  const acceptedProjects = applications.filter(app => app.freelancerId === user?.id && app.status === 'accepted');

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">My Active Projects</h1>
            <Link to="/freelancer" className="btn-secondary">
                Browse More Jobs
            </Link>
        </div>
        
        <div className="space-y-6">
          {acceptedProjects.length > 0 ? (
            acceptedProjects.map(app => {
              const job = jobs.find(j => j.id === app.jobId);
              if (!job) return null; // Safety check if job is not found
              return (
                <div key={app.id} className="card">
                  <h2 className="text-xl font-bold">{job.title}</h2>
                  <p className="text-gray-600 mb-4">You are working on this project. Track and submit your milestones below.</p>
                  
                  <div className="mt-4 pt-4 border-t space-y-3">
                    <h3 className="font-semibold text-lg">Milestone Progress:</h3>
                    {app.milestones.map((milestone, index) => (
                      <div key={milestone.id} className="border bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-start">
                            <div className="flex-grow">
                                <p className="font-semibold"><strong>{index + 1}.</strong> {milestone.title}</p>
                                {milestone.status === 'changes_required' && <p className="text-red-600 text-sm mt-1"><strong>Employer Feedback:</strong> {milestone.changesRequired}</p>}
                            </div>
                            <MilestoneStatusIcon status={milestone.status} />
                        </div>

                        <div className="flex justify-end mt-3 gap-2">
                            {(milestone.status === 'pending' || milestone.status === 'changes_required') && 
                                <button onClick={() => submitMilestone(app.id, milestone.id)} className="btn-primary py-1 px-3 text-sm flex items-center gap-1"><Send size={14}/> Submit Work</button>}

                            {/* --- SIMULATION BUTTONS --- */}
                            {milestone.status === 'submitted' &&
                                <button onClick={() => agentApproveMilestone(app.id, milestone.id)} className="btn-secondary py-1 px-3 text-sm">Simulate Agent Approval (✓)</button>}
                            
                            {milestone.status === 'agentApproved' &&
                                <>
                                    <button onClick={() => requestChanges(app.id, milestone.id, 'Please revise the color scheme.')} className="btn-secondary bg-yellow-400 py-1 px-3 text-sm">Simulate Employer Rejection</button>
                                    <button onClick={() => employerApproveMilestone(app.id, milestone.id)} className="btn-secondary bg-green-400 py-1 px-3 text-sm">Simulate Employer Approval (✓✓)</button>
                                </>
                            }
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="card text-center py-16">
                <h2 className="text-xl font-semibold mb-2">No Active Projects</h2>
                <p className="text-gray-500 mb-4">Your accepted jobs will appear here. Start by applying to a job!</p>
                <Link to="/freelancer" className="btn-primary">Find a Job</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper component for milestone status icon and text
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

export default FreelancerProjectsPage;