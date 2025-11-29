import { useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useJobs } from '../contexts/JobContext';
import { useApplications } from '../contexts/ApplicationContext';
import api from '../lib/api';
import { ArrowLeft, Send } from 'lucide-react';
import Header from '../components/Header';

const ApplicationForm: React.FC = () => {
  const { id: jobId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { jobs } = useJobs();
  const { user } = useAuth();
  const { addApplication } = useApplications();

  // Prefer job passed via Link state (from JobDetails or Dashboard)
  const passedJob = (location.state as any)?.job;
  const job = passedJob ?? jobs.find(j => j.id === jobId);

  const [submitting, setSubmitting] = useState(false);
  const [proposedSolution, setProposedSolution] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job || !user) {
      alert("Error: You must be logged in as a freelancer to apply.");
      return;
    }
    setSubmitting(true);

    try {
      const payload = {
        job_id: Number(job.id),
        proposal: proposedSolution,
      };

      const res = await api.post('/applications/apply', payload);

      // Optionally add to local application context if backend returns created application
      if (res?.data) {
        addApplication({
          jobId: String(res.data.job_id),
          freelancerId: String(res.data.worker_id ?? user.id),
          proposedSolution: res.data.proposal ?? proposedSolution,
        });
      }

      setSubmitting(false);
      alert('Application submitted successfully!');
      navigate('/freelancer'); // Go back to the job board
    } catch (err: any) {
      setSubmitting(false);
      // eslint-disable-next-line no-console
      console.error('Application submit failed', err);
      alert(err?.response?.data?.detail || 'Failed to submit application');
    }
  };

  if (!job) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
          <Link to="/freelancer" className="btn-primary">Back to Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to={`/job/${job.id}`} state={{ job }} className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Job Details
        </Link>

        <div className="card mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Apply for: {job.title}</h1>
          <div className="flex items-center space-x-6 text-sm text-gray-500">
            {/* ## FIX 1: USE THE CORRECT PROPERTY NAMES ## */}
            <span>💰 ${job.budget.toLocaleString()}</span>
            {job.timePeriod && <span>⏰ {job.timePeriod}</span>}
            <span>📋 {job.milestones?.length || 0} milestones</span>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Application</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="proposedSolution" className="block text-sm font-medium text-gray-700 mb-2">
                Proposed Solution *
              </label>
              <textarea
                id="proposedSolution"
                name="proposedSolution"
                rows={12}
                required
                value={proposedSolution}
                onChange={(e) => setProposedSolution(e.target.value)}
                className="input-field"
                placeholder="Describe your approach to this project..."
              />
            </div>
            
            <div className="border-t pt-6">
                <div className="flex items-start space-x-3">
                    <input type="checkbox" id="terms" required className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                    <label htmlFor="terms" className="text-sm text-gray-600">
                        I have read the job description and agree to the platform's terms.
                    </label>
                </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Link to={`/job/${job.id}`} state={{ job }} className="btn-secondary">Cancel</Link>
              <button
                type="submit"
                disabled={submitting || proposedSolution.length < 50}
                className="btn-primary disabled:opacity-50 flex items-center"
              >
                {submitting ? 'Submitting...' : <><Send className="h-4 w-4 mr-2" /> Submit</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplicationForm;