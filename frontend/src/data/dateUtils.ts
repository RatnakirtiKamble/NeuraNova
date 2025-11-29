// frontend/src/data/dateUtils.ts

// The "time ago" function
export const formatDistanceToNow = (dateString: string): string => {
    if (!dateString) return 'just now';
    
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
    if (seconds < 5) return 'just now';
    if (seconds < 60) return `${seconds} seconds ago`;
  
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  
    const days = Math.floor(hours / 24);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  };
  
  // ## THIS IS THE MISSING FUNCTION ##
  // The function for the simple date (e.g., 12/10/2025)
  export const formatShortDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // 'en-GB' format gives DD/MM/YYYY
    return date.toLocaleDateString('en-GB'); 
  };