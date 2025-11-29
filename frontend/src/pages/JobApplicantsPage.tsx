import React from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { useApplications } from '../contexts/ApplicationContext';
import { useJobs } from '../contexts/JobContext';
import { useUsers } from '../contexts/UserContext';
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { ArrowLeft } from 'lucide-react';

const JobApplicantsPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>(); // Get the job ID from the URL
  const location = useLocation();
  const { applications } = useApplications();
  const { jobs } = useJobs();
  const { users } = useUsers();

  const [jobApplications, setJobApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Prefer job passed via Link state, then fallback to jobs context
  const stateJob = (location.state as any)?.job;
  const jobFromContext = jobs.find(j => j.id === jobId);
  const job = stateJob ?? jobFromContext;

  useEffect(() => {
    if (!jobId) return;
    let mounted = true;
    setLoading(true);
    api.get(`/applications/applied/${jobId}`).then(res => {
      if (!mounted) return;
      setJobApplications(res.data || []);
    }).catch(err => {
      // fallback to context applications if API fails
      const fromContext = applications.filter(app => app.jobId === jobId);
      if (mounted) setJobApplications(fromContext);
      // eslint-disable-next-line no-console
      console.error('Failed to fetch applicants', err);
    }).finally(()=>{
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, [jobId, applications]);

  if (!job) {
    return <Navigate to="/employer" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <Link to="/employer" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold mb-2">Applicants for: {job.title}</h1>
        <p className="text-gray-600 mb-6">Review the candidates who have applied for this job.</p>
        
        <div className="space-y-4">
          {loading ? (
            <div className="card text-center py-12"><p className="text-gray-600">Loading applicants...</p></div>
          ) : jobApplications.length > 0 ? (
            jobApplications.map(app => {
              // API returns worker_name and proposal fields; normalize
              const workerName = app.worker_name ?? app.workerId ?? app.worker_id ?? app.freelancerId ?? 'Unknown';
              const status = app.status ?? 'pending';
              return (
                <div key={app.id} className="card flex justify-between items-center">
                  <div>
                    <h2 className="font-bold text-lg">{workerName}</h2>
                    <p className={`text-sm font-bold capitalize ${status === 'pending' ? 'text-yellow-600' : 'text-gray-500'}`}>{status}</p>
                    <p className="text-sm text-gray-600 mt-1">Proposed: {app.proposal ?? app.proposed_solution ?? app.proposedSolution ?? '—'}</p>
                  </div>
                  <Link to={`/employer/application/${app.id}`} state={{ application: app }} className="btn-primary">
                    View Application
                  </Link>
                </div>
              );
            })
          ) : (
            <div className="card text-center py-12">
              <p className="text-gray-500">There are no applicants for this job yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobApplicantsPage;