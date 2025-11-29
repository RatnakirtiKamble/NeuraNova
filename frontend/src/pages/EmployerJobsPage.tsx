import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Users, DollarSign, Clock } from 'lucide-react';
import Header from '../components/Header';
import { useJobs } from '../contexts/JobContext';
import { useApplications } from '../contexts/ApplicationContext';
import { useAuth } from '../contexts/AuthContext';
import { type Job } from '../types';
import { formatDistanceToNow, formatShortDate } from '../data/dateUtils';
import JobTypeTag from '../components/JobTypeTag';
const EmployerJobsPage: React.FC = () => {
  // 1. Get all the live data from the contexts
  const { jobs } = useJobs();
  const { applications } = useApplications();
  const { user: currentUser } = useAuth();

  // 2. Filter jobs to show ONLY the ones posted by the current employer
  const employerJobs = jobs.filter(job => job.employerId === currentUser?.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/employer" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Dashboard
        </Link>
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Job Listings</h1>
            <p className="text-gray-600 mt-1">A complete list of all your active and completed jobs.</p>
          </div>
          <Link to="/post-job" className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            Post New Job
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="space-y-4">
            {employerJobs.length > 0 ? (
              // 3. Map over the filtered list of jobs
              employerJobs.map(job => {
                // For each job, calculate the applicant count from the live applications list
                const applicantCount = applications.filter(app => app.jobId === job.id).length;
                return <JobRow key={job.id} job={job} applicantCount={applicantCount} />;
              })
            ) : (
              <p className="text-center text-gray-500 py-8">You haven't posted any jobs yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// This reusable JobRow component ensures the display is consistent with your dashboard
const JobRow = ({ job, applicantCount }: { job: Job; applicantCount: number }) => (
  <div className="p-4 border border-gray-200 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4 hover:bg-gray-50 transition-colors">
    <div>
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-lg text-gray-900">{job.title}</h3>
          <JobTypeTag type={job.type} />
        </div>
      <div className="flex items-center flex-wrap gap-4 text-sm text-gray-500 mt-1">
        <span><Users size={16} className="inline mr-1" /> {applicantCount} applicants</span>
        <span><DollarSign size={16} className="inline mr-1" /> ${job.budget.toLocaleString()}</span>
        <span><Clock size={16} className="inline mr-1" /> Posted {job.postedDate}</span>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
          job.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
        {job.status}
      </span>
      <Link to={`/employer/jobs/${job.id}/applicants`} className="btn-secondary py-2 px-4 text-sm">        View Applicants
      </Link>
      <Link to={`/employer/job/${job.id}/manage`} className="btn-primary py-2 px-4 text-sm">
        Manage
      </Link>
    </div>
  </div>
);

export default EmployerJobsPage;