import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { DollarSign, Clock, Briefcase, ArrowLeft, Calendar } from 'lucide-react';
import Header from '../components/Header';
import { useJobs } from '../contexts/JobContext';
import { type Job, type Milestone } from '../types';

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { jobs } = useJobs(); // Get all jobs from the live context

  // Prefer job passed via Link state to avoid extra lookups
  const passedJob = (location.state as any)?.job as Job | undefined;
  const job = passedJob ?? jobs.find((j: Job) => j.id === id);

  if (!job) {
    // If no job is found, redirect back to the job list
    return <Navigate to="/freelancer" replace />;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/freelancer" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Jobs
        </Link>

        {/* Job Header */}
        <div className="card mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
            <InfoPill icon={DollarSign} label="Budget" value={formatCurrency(job.budget)} />
            <InfoPill icon={Clock} label="Posted" value={new Date(job.postedDate).toLocaleDateString()} />
            <InfoPill icon={Briefcase} label="Milestones" value={job.milestones?.length || 0} />
          </div>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line mb-6">
            {job.description}
          </p>
          <div className="flex justify-center">
            <Link to={`/job/${job.id}/apply`} state={{ job }} className="btn-primary text-lg px-8 py-3">
              Apply for this Job
            </Link>
          </div>
        </div>

        {/* ## THIS IS THE NEW MILESTONES SECTION ## */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Project Milestones</h2>
          <div className="space-y-4">
            {job.milestones && job.milestones.length > 0 ? (
              job.milestones.map((milestone: Milestone, index: number) => {
                // backend may return payout_amount / paid_amount / due_date etc. Normalize safely
                const raw: any = milestone as any;
                const payout = (raw.payout_amount ?? raw.amount ?? 0) as number;
                const title = raw.title ?? raw.type ?? `Milestone ${index + 1}`;
                const description = raw.description ?? raw.desc ?? '';
                const deadlineStr = raw.due_date ?? raw.deadline ?? null;

                return (
                  <div key={raw.id ?? index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                      </div>
                      <span className="text-lg font-semibold text-green-600">
                        {formatCurrency(Number(payout))}
                      </span>
                    </div>
                    <div className="ml-11">
                      <p className="text-gray-600 mb-3">{description}</p>
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="h-4 w-4 mr-2" />
                        Deadline: {deadlineStr ? new Date(deadlineStr).toLocaleDateString() : 'TBD'}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-center">No milestones defined for this job.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoPill: React.FC<{ icon: React.ElementType, label: string, value: string | number }> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center">
    <Icon className="h-6 w-6 text-gray-500 mr-3" />
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-gray-900">{value}</p>
    </div>
  </div>
);

export default JobDetails;
