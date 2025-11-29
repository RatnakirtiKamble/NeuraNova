import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import Header from '../components/Header';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

// This interface defines the state for a single milestone within the form
// JobCreate form fields
interface JobFormData {
  objective: string;
  description: string;
  category: string;
  payout_amount: string; // as string in form, convert to number when sending
  due_date: string; // yyyy-mm-dd
}

const PostJob: React.FC = () => {
  // navigate is not used; remove to avoid lint warnings
  const { user: currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [jobData, setJobData] = useState<JobFormData>({
    objective: '',
    description: '',
    category: 'Software Development',
    payout_amount: '',
    due_date: ''
  });

  const [createdJob, setCreatedJob] = useState<any | null>(null);
  const [status, setStatus] = useState<'idle' | 'generating' | 'posted'>('idle');

  // Handler for the main job info inputs
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setJobData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isFormValid = () => {
    return (
      jobData.objective.trim() &&
      jobData.description.trim() &&
      jobData.category.trim() &&
      !!jobData.payout_amount &&
      !!jobData.due_date
    );
  };

  // --- Final, Corrected handleSubmit function ---
  // using shared `api` instance imported at top

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('You must be logged in to post a job.');
      return;
    }
    if (!isFormValid()) {
      alert('Please fill out all required fields.');
      return;
    }

    setLoading(true);
    setStatus('generating');

    const payload = {
      objective: jobData.objective,
      description: jobData.description,
      payout_amount: parseFloat(jobData.payout_amount),
      category: jobData.category,
      due_date: jobData.due_date
      // employer_id is set on server from request.state.user
    };

    try {
      const res = await api.post('/job/create', payload);
      const created = res.data;
      // show generated milestones returned from backend
      setCreatedJob(created);
      setStatus('posted');
      // Optionally navigate or add to local context
      // navigate('/employer');
    } catch (err: any) {
      const msg = err?.response?.data || err?.message || 'Failed to create job';
      alert(JSON.stringify(msg));
      setStatus('idle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/employer" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Dashboard
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Post a New Job</h1>
          <p className="text-gray-600">Create a detailed job listing with milestones.</p>
        </div>
        {status === 'generating' ? (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Generating milestones</h2>
            <p className="text-gray-600">We're generating a milestone plan for your job. This usually takes a few seconds.</p>
          </div>
        ) : status === 'posted' && createdJob ? (
          <div className="space-y-8">
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Job posted</h2>
              <p className="text-gray-600 mb-4">Your job has been posted and milestones were generated.</p>
              <div className="space-y-2">
                <div><strong>Objective:</strong> {createdJob.objective}</div>
                <div><strong>Category:</strong> {createdJob.category}</div>
                <div><strong>Description:</strong> {createdJob.description}</div>
                <div><strong>Total Payout:</strong> ${createdJob.payout_amount}</div>
                <div><strong>Due Date:</strong> {createdJob.due_date}</div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Generated Milestones</h3>
              <div className="space-y-4">
                {createdJob.milestones && createdJob.milestones.length > 0 ? (
                  createdJob.milestones.map((m: any, idx: number) => (
                    <div key={m.id || idx} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <h4 className="text-lg font-medium text-gray-900">{m.description || m.title || `Milestone ${idx + 1}`}</h4>
                        <span className="text-sm text-gray-600">{m.due_date}</span>
                      </div>
                      <p className="text-gray-700 mt-2">{m.description}</p>
                      <div className="mt-3 flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-900">Amount: ${m.payout_amount ?? m.amount ?? 0}</span>
                        <span className="text-sm text-gray-600">Status: {m.status || 'pending'}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No milestones generated.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
          {/* Job Information Section */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Job Information</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="objective" className="block text-sm font-medium text-gray-700">Objective *</label>
                <input type="text" id="objective" name="objective" value={jobData.objective} onChange={handleInputChange} className="input-field mt-1" placeholder="e.g., Build a payments integration" required />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category *</label>
                <select id="category" name="category" value={jobData.category} onChange={handleInputChange} className="input-field mt-1" required >
                  <option value="Software Development">Software Development</option>
                  <option value="Web Design">Web Design</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Graphic Design">Graphic Design</option>
                  <option value="Content Writing">Content Writing</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Project Management">Project Management</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description *</label>
                <textarea id="description" name="description" rows={5} value={jobData.description} onChange={handleInputChange} className="input-field mt-1" placeholder="Describe the project, responsibilities, and requirements..." required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="payout_amount" className="block text-sm font-medium text-gray-700">Total Payout ($) *</label>
                  <input type="number" id="payout_amount" name="payout_amount" value={jobData.payout_amount} onChange={handleInputChange} className="input-field mt-1" min="0" step="0.01" required />
                </div>
                <div>
                  <label htmlFor="due_date" className="block text-sm font-medium text-gray-700">Due Date *</label>
                  <input type="date" id="due_date" name="due_date" value={jobData.due_date} onChange={handleInputChange} className="input-field mt-1" required />
                </div>
              </div>
            </div>
          </div>

          {/* Backend-generated milestones (shown after creation) */}
          {createdJob && (
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Generated Milestones</h2>
              <div className="space-y-4">
                {createdJob.milestones && createdJob.milestones.length > 0 ? (
                  createdJob.milestones.map((m: any, idx: number) => (
                    <div key={m.id || idx} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <h3 className="text-lg font-medium text-gray-900">{m.description || m.title || `Milestone ${idx + 1}`}</h3>
                        <span className="text-sm text-gray-600">{m.due_date}</span>
                      </div>
                      <p className="text-gray-700 mt-2">{m.description}</p>
                      <div className="mt-3 flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-900">Amount: ${m.payout_amount ?? m.amount ?? 0}</span>
                        <span className="text-sm text-gray-600">Status: {m.status || 'pending'}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No milestones generated.</p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-4">
            <Link to="/employer" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={loading || !isFormValid()} className="btn-primary disabled:opacity-50 flex items-center">
              {loading ? 'Posting...' : <><Save className="h-4 w-4 mr-2" /> Post Job</>}
            </button>
          </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PostJob;