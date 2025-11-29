import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { type Job, type Application } from '../types';
import { mockJobs, mockApplications } from '../data/mockData';

interface JobContextType {
  jobs: Job[];
  applications: Application[];
  addJob: (job: Job) => void;
  // applyToJob: (application: Omit<Application, 'id'>) => void;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

export const JobProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [applications, setApplications] = useState<Application[]>(mockApplications);

  const addJob = (job: Job) => {
    setJobs(prevJobs => [job, ...prevJobs]);
  };

  return (
    <JobContext.Provider value={{ jobs, applications, addJob }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobs = (): JobContextType => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
};