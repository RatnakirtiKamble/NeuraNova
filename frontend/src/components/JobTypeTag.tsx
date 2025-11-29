import React from 'react';

// This function correctly finds the color based on keywords
const getTypeColor = (type: string): string => {
  if (!type) return 'bg-gray-100 text-gray-800';
  
  const lowerCaseType = type.toLowerCase();

  if (lowerCaseType.includes('software') || lowerCaseType.includes('develop')) {
    return 'bg-blue-100 text-blue-800';
  }
  if (lowerCaseType.includes('design')) {
    return 'bg-purple-100 text-purple-800';
  }
  if (lowerCaseType.includes('writing')) {
    return 'bg-green-100 text-green-800';
  }
  if (lowerCaseType.includes('market')) {
    return 'bg-pink-100 text-pink-800';
  }
  if (lowerCaseType.includes('data')) {
    return 'bg-indigo-100 text-indigo-800';
  }
  
  return 'bg-gray-100 text-gray-800';
};

interface JobTypeTagProps {
  type: string;
}

const JobTypeTag: React.FC<JobTypeTagProps> = ({ type }) => {
  return (
    // THE FIX: The `capitalize` class has been removed to show the full text.
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(type)}`}>
      {type}
    </span>
  );
};

export default JobTypeTag;