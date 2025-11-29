import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { type Application, type Milestone } from '../types';
import { mockApplications } from '../data/mockData';
import { useJobs } from './JobContext';

// 1. DEFINE THE SHAPE OF ALL FUNCTIONS THE CONTEXT WILL PROVIDE
interface ApplicationContextType {
  applications: Application[];
  addApplication: (data: Omit<Application, 'id' | 'createdAt' | 'status' | 'milestones'>) => void;
  updateApplicationStatus: (applicationId: string, status: 'accepted' | 'rejected') => void;
  submitMilestone: (applicationId: string, milestoneId: string) => void;
  agentApproveMilestone: (applicationId: string, milestoneId: string) => void;
  employerApproveMilestone: (applicationId: string, milestoneId: string) => void;
  requestChanges: (applicationId: string, milestoneId: string, message: string) => void;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export const ApplicationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [applications, setApplications] = useState<Application[]>(mockApplications);
  const { jobs } = useJobs();

  // For a freelancer to submit a new application
  const addApplication = (applicationData: Omit<Application, 'id' | 'createdAt' | 'status' | 'milestones'>) => {
    const newApp: Application = {
      ...applicationData,
      id: `app-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
      milestones: [],
    };
    setApplications(prev => [...prev, newApp]);
  };

  // For an employer to accept or reject a proposal
  const updateApplicationStatus = (applicationId: string, status: 'accepted' | 'rejected') => {
    setApplications(prevApps => prevApps.map(app => {
      if (app.id === applicationId) {
        if (status === 'accepted') {
          const relatedJob = jobs.find(job => job.id === app.jobId);
          const initialMilestones = relatedJob ? relatedJob.milestones.map(m => ({ ...m, status: 'pending' as const })) : [];
          return { ...app, status: 'accepted', milestones: initialMilestones };
        }
        return { ...app, status: 'rejected', milestones: [] };
      }
      return app;
    }));
  };
  
  // 2. DEFINE THE LOGIC FOR ALL THE MISSING FUNCTIONS

  // Generic helper function to update a milestone's status
  const updateMilestone = (applicationId: string, milestoneId: string, newStatus: Milestone['status'], changesMessage?: string) => {
    setApplications(prevApps => prevApps.map(app => {
      if (app.id === applicationId) {
        const updatedMilestones = app.milestones.map(m => {
          if (m.id === milestoneId) {
            return { ...m, status: newStatus, changesRequired: changesMessage || m.changesRequired };
          }
          return m;
        });
        return { ...app, milestones: updatedMilestones };
      }
      return app;
    }));
  };

  const submitMilestone = (applicationId: string, milestoneId: string) => {
    updateMilestone(applicationId, milestoneId, 'submitted');
  };

  const agentApproveMilestone = (applicationId: string, milestoneId: string) => {
    updateMilestone(applicationId, milestoneId, 'agentApproved');
  };

  const employerApproveMilestone = (applicationId: string, milestoneId: string) => {
    updateMilestone(applicationId, milestoneId, 'paid');
  };

  const requestChanges = (applicationId: string, milestoneId: string, message: string) => {
    updateMilestone(applicationId, milestoneId, 'changes_required', message);
  };

  // 3. PROVIDE ALL THE NEW FUNCTIONS IN THE CONTEXT VALUE
  const contextValue = {
    applications,
    addApplication,
    updateApplicationStatus,
    submitMilestone,
    agentApproveMilestone,
    employerApproveMilestone,
    requestChanges
  };

  return (
    <ApplicationContext.Provider value={contextValue}>
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplications = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error('useApplications must be used within an ApplicationProvider');
  }
  return context;
};