import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Briefcase, Clock, CheckCircle, DollarSign, Users, ExternalLink } from 'lucide-react';
import Header from '../components/Header';
import { useApplications } from '../contexts/ApplicationContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { type Job } from '../types';
import { formatDistanceToNow, formatShortDate  } from '../data/dateUtils';
import JobTypeTag from '../components/JobTypeTag';

const EmployerDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const { applications } = useApplications();
  const { user: currentUser } = useAuth(); // Gets the logged-in user from the auth context

  // fetch jobs from backend (api attaches Authorization header automatically)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.get('/job');
        if (!mounted) return;
        const backendJobs: any[] = res.data || [];
        const mapped: Job[] = backendJobs.map(b => ({
          id: String(b.id),
          employerId: String(b.employer_id ?? b.employerId ?? b.employerId),
          title: b.objective ?? b.title ?? 'Untitled',
          type: b.category ?? b.type ?? 'Other',
          description: b.description ?? '',
          budget: b.payout_amount ?? b.budget ?? 0,
          status: (b.status || 'OPEN').toLowerCase() === 'open' ? 'active' : 'completed',
          postedDate: b.due_date ?? new Date().toISOString(),
          milestones: b.milestones || []
        }));
        setJobs(mapped);
      } catch (err) {
        console.error('Failed to fetch jobs', err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const employerJobs = jobs.filter(job => String(job.employerId) === String(currentUser?.id));

  // Dynamic stats calculations
  const totalJobs = employerJobs.length;
  const activeJobs = employerJobs.filter(job => job.status === 'active').length;
  const completedJobs = employerJobs.filter(job => job.status === 'completed').length;
  const totalSpent = employerJobs.filter(job => job.status === 'completed').reduce((sum, job) => sum + job.budget, 0);
  const totalFreelancers = new Set(applications.filter(app => employerJobs.some(job => job.id === app.jobId)).map(app => app.freelancerId)).size;

  return (
    <div className="bg-gray-50 min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your jobs and track project progress</p>
          </div>
          <Link to="/post-job" className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            Post New Job
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-10">
          <StatCard icon={Briefcase} title="Total Jobs" value={totalJobs} />
          <StatCard icon={Clock} title="Active Jobs" value={activeJobs} />
          <StatCard icon={CheckCircle} title="Completed" value={completedJobs} />
          <StatCard icon={DollarSign} title="Total Spent" value={`$${totalSpent.toLocaleString()}`} />
          <StatCard icon={Users} title="Freelancers" value={totalFreelancers} />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Recent Jobs</h2>
            <Link to="/employer/jobs" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
              View All Jobs <ExternalLink size={16} />
            </Link>
          </div>
          <div className="space-y-4">
            {employerJobs.length > 0 ? (
                 employerJobs.slice(0, 3).map(job => {
                    const applicantCount = applications.filter(app => app.jobId === job.id).length;
                    return <JobRow key={job.id} job={job} applicantCount={applicantCount} />;
                })
            ) : (
                <p className="text-center text-gray-500 py-4">You haven't posted any jobs yet.</p>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <ActionCard 
            title="Post New Job"
            description="Create a new job listing with detailed milestones."
            buttonText="Get Started"
            linkTo="/post-job"
          />
          <ActionCard 
            title="Manage Applications"
            description="Review and manage incoming job applications."
            buttonText="View Applications"
            linkTo="/employer/applications"
          />
          <ActionCard 
            title="Analytics"
            description="Track performance and project metrics."
            buttonText="View Analytics"
            linkTo="/employer/analytics"
          />
        </div>
      </div>
    </div>
  );
};

// --- Helper Components ---

// ## THIS IS THE FIX ##
// The placeholder comment has been replaced with the full component code.
const StatCard = ({ icon: Icon, title, value }: { icon: React.ElementType, title: string, value: string | number }) => (
  <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
    <div className="bg-blue-100 text-blue-600 rounded-full p-3">
      <Icon size={24} />
    </div>
    <div>
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const JobRow = ({ job, applicantCount }: { job: Job; applicantCount: number }) => {
  const [showApplicants, setShowApplicants] = useState(false);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [applicants, setApplicants] = useState<any[] | null>(null);

  const fetchApplicants = async () => {
    if (showApplicants) {
      // toggle off
      setShowApplicants(false);
      return;
    }

    setLoadingApplicants(true);
    try {
      const res = await api.get(`/applications/applied/${job.id}`);
      setApplicants(res.data || []);
      setShowApplicants(true);
    } catch (err) {
      console.error('Failed to fetch applicants', err);
      setApplicants([]);
      setShowApplicants(true);
    } finally {
      setLoadingApplicants(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg hover:bg-gray-50">
      <div className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-bold text-lg text-gray-900">{job.title}</h3>
            <JobTypeTag type={job.type} />
          </div>
          <div className="flex items-center flex-wrap gap-6 text-sm text-gray-600 mt-2">
            <div className="flex items-center">
              <Users size={16} className="mr-1" /> {applicantCount} applicants
            </div>
            <div className="flex items-center">
              <DollarSign size={16} className="mr-1" />
              {job.budget.toLocaleString()}
            </div>
            <div className="flex items-center">
              <Clock size={16} className="mr-2 self-start mt-1" />
              <div>
                <p className="font-medium">Posted {formatDistanceToNow(job.postedDate)}</p>
                <p className="text-xs text-gray-400">{formatShortDate(job.postedDate)}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${job.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
            {job.status}
          </span>
          <Link
            to={`/employer/jobs/${job.id}/applicants`}
            state={{ job }}
            className="btn-secondary py-2 px-4 text-sm"
          >
            View Applicants
          </Link>
          {/* If you want a manage page for a specific application, you can link to /employer/application/:id */}
        </div>
      </div>

      {showApplicants && (
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          {loadingApplicants ? (
            <p className="text-gray-600">Loading applicants...</p>
          ) : applicants && applicants.length > 0 ? (
            <div className="space-y-3">
              {applicants.map((a) => (
                <div key={a.id} className="p-3 bg-white rounded-md border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">
                        Freelancer: {a.worker_name ?? a.worker_id ?? a.workerId ?? a.freelancer_id ?? a.freelancerId ?? 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-600">Proposed: {a.proposal ?? a.proposed_solution ?? a.proposedSolution ?? '—'}</p>
                    </div>
                    <div className="text-sm text-gray-500">Status: {a.status}</div>
                  </div>
                  <div className="mt-2 text-xs text-gray-400">Applied: {a.created_at ?? a.createdAt ?? a.createdAt}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No applicants yet.</p>
          )}
        </div>
      )}
    </div>
  );
};

const ActionCard = ({ title, description, buttonText, linkTo }: { title: string, description: string, buttonText: string, linkTo: string }) => (
  <div className="card text-center flex flex-col items-center">
    <h3 className="text-xl font-bold mb-2">{title}</h3>
    <p className="text-gray-600 mb-4 flex-grow">{description}</p>
    <Link to={linkTo} className="btn-primary w-full mt-auto">
      {buttonText}
    </Link>
  </div>
);

export default EmployerDashboard;