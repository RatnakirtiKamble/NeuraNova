import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Briefcase } from 'lucide-react';
import Header from '../components/Header';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useApplications } from '../contexts/ApplicationContext';
import { type Job } from '../types';
import JobTypeTag from '../components/JobTypeTag';
import { formatDistanceToNow, formatShortDate } from '../data/dateUtils'; // Corrected Path

// ## THIS IS THE FINAL, CORRECTED JobCard COMPONENT ##
const JobCard: React.FC<{ job: Job }> = ({ job }) => {
  const formatCurrency = (amount: number) => {
    // This function adds the dollar sign automatically
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      {/* Top section with title and description */}
      <div className="space-y-2">
        <div className="flex items-center space-x-3">
          <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
          <JobTypeTag type={job.type} />
        </div>
        <p className="text-gray-600 line-clamp-2">{job.description}</p>
      </div>

      {/* Middle section with stats - new layout */}
      <div className="grid grid-cols-3 gap-4 text-gray-600 my-4 py-4 border-y">
        <div className="flex items-center">
          {/* FIX: Removed extra dollar sign icon */}
          <span className="font-semibold text-lg">{formatCurrency(job.budget)}</span>
        </div>
        <div className="flex items-center">
          <Clock className="h-5 w-5 mr-2 text-gray-400" />
          <div>
            <p className="text-sm font-medium">{formatDistanceToNow(job.postedDate)}</p>
            <p className="text-xs text-gray-400">{formatShortDate(job.postedDate)}</p>
          </div>
        </div>
        <div className="flex items-center">
          <Briefcase className="h-5 w-5 mr-2 text-gray-400" />
          <span className="text-sm font-medium">{job.milestones?.length || 0} milestones</span>
        </div>
      </div>

      {/* Bottom section with buttons */}
      <div className="flex justify-end items-center">
        <div className="flex space-x-3">
          <Link to={`/job/${job.id}`} state={{ job }} className="btn-secondary">View Details</Link>
          <Link to={`/job/${job.id}/apply`} state={{ job }} className="btn-primary">Apply Now</Link>
        </div>
      </div>
    </div>
  );
};

const FreelancerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { applications } = useApplications();
  // We'll fetch jobs from the backend instead of relying on JobContext
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const filteredAndSortedJobs = useMemo(() => {
    const appliedJobIds = new Set(applications.filter(app => app.freelancerId === user?.id).map(app => app.jobId));
    let filtered = jobs.filter(job => {
      if (job.status !== 'active' || appliedJobIds.has(job.id)) return false;
      const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || job.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = selectedType === 'all' || job.type === selectedType;
      return matchesSearch && matchesType;
    });
    filtered.sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime());
    return filtered;
  }, [jobs, applications, user, searchTerm, selectedType]);

  useEffect(() => {
    let mounted = true;

    const loadJobs = async () => {
      try {
        const res = await api.get('/job');
        // backend returns an array of JobResponse objects; map to frontend Job shape
        const fetched: Job[] = res.data.map((j: any) => ({
          id: j.id,
          employerId: j.employer_id || j.employerId || j.employer,
          title: j.objective || j.title || j.objective_text || 'Untitled',
          type: j.category || j.type || 'Other',
          description: j.description || j.details || '',
          budget: j.payout_amount ?? j.budget ?? 0,
          status: j.status === 'PENDING' ? 'active' : 'completed',
          postedDate: j.created_at || j.posted_date || new Date().toISOString(),
          timePeriod: undefined,
          milestones: j.milestones ?? []
        }));

        if (mounted) setJobs(fetched);
      } catch (err) {
        // keep existing jobs if fetch fails; console log for debugging
        // eslint-disable-next-line no-console
        console.error('Failed to load jobs', err);
      }
    };

    loadJobs();

    return () => { mounted = false; };
  }, []);

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Available Jobs</h1>
          <p className="text-gray-600">Find your next project...</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" /><input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10"/></div>
                </div>
                <div>
                    <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className="input-field">
                        <option value="all">All Types</option>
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
            </div>
        </div>
        <div className="space-y-6">
          {filteredAndSortedJobs.length > 0 ? (
            filteredAndSortedJobs.map((job) => <JobCard key={job.id} job={job} />)
          ) : (
            <div className="text-center py-12 card"><Briefcase className="mx-auto h-12 w-12 text-gray-400 mb-4" /><h3 className="text-lg font-medium">No Available Jobs</h3><p className="text-gray-500">No jobs match your criteria.</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreelancerDashboard;