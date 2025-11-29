import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { useApplications } from '../contexts/ApplicationContext';
import { useJobs } from '../contexts/JobContext';
import { useUsers } from '../contexts/UserContext';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const EmployerApplicationsListPage: React.FC = () => {
  const { applications } = useApplications();
  const { jobs } = useJobs();
  const { users } = useUsers();
  const { user: currentUser } = useAuth(); // Assuming useAuth provides the logged-in user

  // Find jobs posted by the current employer
  const employerJobIds = jobs.filter(job => job.employerId === currentUser?.id).map(job => job.id);
  
  // Filter applications for those jobs
  const relevantApplications = applications.filter(app => employerJobIds.includes(app.jobId));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <Link to="/employer" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold mb-6">Job Applications</h1>
        <div className="space-y-4">
          {relevantApplications.length > 0 ? relevantApplications.map(app => {
            const job = jobs.find(j => j.id === app.jobId);
            const freelancer = users.find(u => u.id === app.freelancerId);
            if (!job || !freelancer) return null;
            return (
              <div key={app.id} className="card flex justify-between items-center transition-shadow hover:shadow-md">
                <div>
                  <h2 className="font-bold text-lg">{freelancer.fullName} <span className="font-normal text-gray-600">applied for</span> {job.title}</h2>
                  <p className={`text-sm font-bold capitalize ${app.status === 'pending' ? 'text-yellow-600' : app.status === 'accepted' ? 'text-green-600' : 'text-red-600'}`}>{app.status}</p>
                </div>
                <Link to={`/employer/application/${app.id}`} className="btn-primary">
                  View Application
                </Link>
              </div>
            );
          }) : (
            <div className="card text-center py-12">
                <p className="text-gray-500">You have no applications for your jobs yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerApplicationsListPage;