/*need to create a central, live list of users that both the
 SignupPage and LoginPage can share. The SignupPage will add a new user to this list, and the LoginPage will check against this live list.
 */
// frontend/src/contexts/UserContext.tsx (New File)

import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { type User } from '../types';
import { mockUsers } from '../data/mockData'; // We'll start with the initial mock users

interface UserContextType {
  users: User[];
  addUser: (newUser: User) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(mockUsers);

  // This function allows the SignupPage to add a new user to our live list
  const addUser = (newUser: User) => {
    setUsers(prevUsers => [...prevUsers, newUser]);
  };

  return (
    <UserContext.Provider value={{ users, addUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
};
