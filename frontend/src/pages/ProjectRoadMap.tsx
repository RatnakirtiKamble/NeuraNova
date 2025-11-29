import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, Loader2, Play, Code2, FileText, Check } from 'lucide-react';

interface Milestone {
  id: number;
  type: 'Code' | 'Design' | 'Review';
  amount: number;
  title: string;
  deadline: string;
  status: 'completed' | 'ready_to_validate' | 'validating' | 'pending';
}

const ProjectRoadmap: React.FC = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      id: 1,
      type: 'Code',
      amount: 50,
      title: 'Project Setup and API Design Documentation',
      deadline: '01/12/2025',
      status: 'completed'
    },
    {
      id: 2,
      type: 'Code',
      amount: 120,
      title: 'Backend Development: FastAPI Endpoints and JSON Storage',
      deadline: '05/12/2025',
      status: 'completed'
    },
    {
      id: 3,
      type: 'Code',
      amount: 120,
      title: 'Frontend Development: React Component Structure and Pages',
      deadline: '09/12/2025',
      status: 'completed'
    },
    {
      id: 4,
      type: 'Code',
      amount: 100,
      title: 'Frontend-Backend Integration and Order Flow Implementation',
      deadline: '12/12/2025',
      status: 'ready_to_validate'
    },
    {
      id: 5,
      type: 'Code',
      amount: 80,
      title: 'System Testing, Bug Fixing, and User Acceptance Review',
      deadline: '15/12/2025',
      status: 'pending'
    },
    {
      id: 6,
      type: 'Code',
      amount: 30,
      title: 'Final Code Review, Documentation Update, and Project Handover',
      deadline: '15/12/2025',
      status: 'pending'
    }
  ]);

  // State for the specific validation sub-steps
  const [validationSteps, setValidationSteps] = useState({
    stress: 'pending', // pending, loading, success
    api: 'pending',
    selenium: 'pending'
  });

  const handleValidate = () => {
    // 1. Start Validation
    setMilestones(prev => prev.map(m => m.id === 4 ? { ...m, status: 'validating' } : m));
    setValidationSteps({ stress: 'loading', api: 'loading', selenium: 'loading' });

    // 2. Simulate Stress Testing Success (after 1.5s)
    setTimeout(() => {
      setValidationSteps(prev => ({ ...prev, stress: 'success' }));
    }, 1500);

    // 3. Simulate API Testing Success (after 2.5s)
    setTimeout(() => {
      setValidationSteps(prev => ({ ...prev, api: 'success' }));
    }, 2500);

    // 4. Simulate Selenium Testing Success (after 3.5s)
    setTimeout(() => {
      setValidationSteps(prev => ({ ...prev, selenium: 'success' }));
    }, 3500);

    // 5. Complete the Milestone (after 4.5s)
    setTimeout(() => {
      setMilestones(prev => prev.map(m => m.id === 4 ? { ...m, status: 'completed' } : m));
    }, 4500);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full uppercase tracking-wide mb-2">
            Project Roadmap
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Objective: Build a simple order placing website
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Track progress, validate milestones, and manage payments.
          </p>
        </div>

        <div className="space-y-6">
          {milestones.map((milestone, index) => (
            <div 
              key={milestone.id} 
              className={`relative bg-white rounded-xl border transition-all duration-300 ${
                milestone.status === 'validating' ? 'shadow-lg border-blue-200 ring-2 ring-blue-50' : 'shadow-sm border-gray-200 hover:shadow-md'
              }`}
            >
              {/* Connector Line (except for last item) */}
              {index !== milestones.length - 1 && (
                <div className="absolute left-8 top-16 bottom-[-24px] w-0.5 bg-gray-100 -z-10" />
              )}

              <div className="p-6 flex items-start gap-4">
                {/* Status Icon */}
                <div className="flex-shrink-0 mt-1">
                  {milestone.status === 'completed' ? (
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                  ) : milestone.status === 'pending' ? (
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                      <Circle className="h-6 w-6" />
                    </div>
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 animate-pulse">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        milestone.type === 'Code' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-orange-50 text-orange-700 border-orange-200'
                      }`}>
                        {milestone.type}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">${milestone.amount}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-3.5 w-3.5 mr-1" />
                      Deadline: {milestone.deadline}
                    </div>
                  </div>

                  <h3 className={`text-lg font-medium ${milestone.status === 'completed' ? 'text-gray-900' : 'text-gray-800'}`}>
                    {milestone.title}
                  </h3>

                  {/* Action Area for Milestone 4 */}
                  {milestone.status === 'ready_to_validate' && (
                    <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                      <button
                        onClick={handleValidate}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                      >
                        <Play className="h-4 w-4 mr-2 fill-current" />
                        Validate Milestone
                      </button>
                    </div>
                  )}

                  {/* Validation Progress Area */}
                  {milestone.status === 'validating' && (
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
                      
                      {/* Stress Testing Box */}
                      <ValidationBox 
                        label="Stress Testing" 
                        status={validationSteps.stress as any} 
                      />

                      {/* API Endpoint Testing Box */}
                      <ValidationBox 
                        label="API Endpoints" 
                        status={validationSteps.api as any} 
                      />

                      {/* Selenium Testing Box */}
                      <ValidationBox 
                        label="Selenium Testing" 
                        status={validationSteps.selenium as any} 
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Sub-component for the validation boxes to keep main clear
const ValidationBox: React.FC<{ label: string; status: 'pending' | 'loading' | 'success' }> = ({ label, status }) => {
  return (
    <div className={`
      flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all duration-500
      ${status === 'success' 
        ? 'bg-green-50 border-green-200 text-green-700' 
        : 'bg-white border-blue-100 text-gray-600'
      }
    `}>
      <div className="mb-2">
        {status === 'success' ? (
          <Check className="h-6 w-6 text-green-600 animate-in zoom-in spin-in-180 duration-300" />
        ) : (
          <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
        )}
      </div>
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs mt-1 opacity-75">
        {status === 'success' ? 'Passed' : 'Running...'}
      </span>
    </div>
  );
};

export default ProjectRoadmap;