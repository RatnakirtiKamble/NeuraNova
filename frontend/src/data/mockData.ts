import { type Job, type User, type Application } from '../types';

// The user you will log in with to see the initial jobs
export const mockUsers: User[] = [
  { 
    id: 'user-e1', 
    fullName: 'Ratnakirti Kamble', // Or your company name
    email: 'hriddhisha03@gmail.com', // Log in with this email
    userType: 'employer', 
    age: 30, bio: 'The main employer account.', skills: ['Management'], walletId: '0xabc' 
  },
  { 
    id: 'user-f1', 
    fullName: 'Hriddhisha Halder', 
    email: 'freelancer@test.com', // A test freelancer account
    userType: 'freelancer', 
    age: 28, bio: 'A skilled developer.', skills: ['React'], walletId: '0x123' 
  },
];

// ## THIS IS THE FIX ##
// The 'type' properties now use the full strings that your JobTypeTag expects.
export const mockJobs: Job[] = [
  {
    id: '1',
    employerId: 'user-e1',
    title: 'React Frontend Developer',
    type: 'Software Development', // <-- CHANGED from 'software'
    description: 'Build a modern React application with a clean UI.',
    budget: 5000,
    status: 'active',
    postedDate: '2025-10-10', // Using a recent date for "time ago" to look good
    milestones: [
        { id: '1-1', title: 'Setup Project & Authentication', description: 'Initial project setup', amount: 1000, deadline: '2025-10-22', status: 'pending' },
        { id: '1-2', title: 'Build Dashboard UI', description: 'Create all dashboard components', amount: 2000, deadline: '2025-11-05', status: 'pending' },
    ]
  },
  {
    id: '2',
    employerId: 'user-e1',
    title: 'UI/UX Design for Mobile App',
    type: 'UI/UX Design', // <-- CHANGED from 'design'
    description: 'Design a complete UI/UX for a fitness tracking mobile app.',
    budget: 3000,
    status: 'active',
    postedDate: '2025-10-11',
    milestones: [
        { id: '2-1', title: 'Wireframes', description: 'Create low-fidelity wireframes', amount: 1500, deadline: '2025-10-25', status: 'pending' },
    ]
  },
];

// Initial mock applications (can be empty)
export const mockApplications: Application[] = [
    // We can start with one pending application for testing
    {
        id: 'app-1',
        jobId: '1',
        freelancerId: 'user-f1',
        proposedSolution: 'I have extensive experience with React and can deliver this project efficiently.',
        status: 'pending',
        createdAt: '2025-10-12',
        milestones: []
    }
];