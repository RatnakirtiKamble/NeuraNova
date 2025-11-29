/**
 * TypeScript Type Definitions
 * 
 * Defines the core data structures and interfaces used throughout
 * the SmartPayments frontend application.
 * 
 * Key Types:
 * - Milestone: Represents project milestones with payment tracking
 * - Job: Job postings with milestone-based structure
 * - User: User profiles for both freelancers and employers
 * - Application: Worker applications to jobs
 */

/**
 * Represents a project milestone with payment and status tracking.
 * 
 * @interface Milestone
 */
export interface Milestone {
  id: string;
  title: string;
  description: string;
  payout_amount: number;
  deadline: string;
  // This status covers the entire lifecycle of a milestone
  status: 'pending' | 'submitted' | 'agentApproved' | 'paid' | 'changes_required';
  changesRequired?: string; // Optional feedback from the employer
}

/**
 * Represents a job posting with milestone-based structure.
 * 
 * @interface Job
 */
export interface Job {
  id: string;
  employerId: string;
  title: string;
  type: string;
  description: string;
  budget: number;
  status: 'active' | 'completed';
  postedDate: string;
  timePeriod?: string;
  milestones: Milestone[]; // A job MUST have milestones
}

/**
 * Represents a user profile in the system.
 * 
 * @interface User
 */
export interface User {
  id: string;
  fullName: string;
  age: number;
  bio: string;
  skills: string[];
  email: string;
  userType: 'freelancer' | 'employer';
}

/**
 * Represents a worker's application to a job.
 * 
 * @interface Application
 */
export interface Application {
  id: string;
  jobId: string;
  freelancerId: string;
  proposedSolution: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  milestones: Milestone[]; // An accepted application will also track milestone progress
}
