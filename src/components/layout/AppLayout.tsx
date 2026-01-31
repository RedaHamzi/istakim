import React, { ReactNode } from 'react';
import { BottomNavigation } from './BottomNavigation';
import { FloatingActionButton } from './FloatingActionButton';
import { NewCovenantModal } from '../covenant/NewCovenantModal';

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background pattern-islamic">
      <main className="pb-24 min-h-screen">
        {children}
      </main>
      <FloatingActionButton />
      <BottomNavigation />
      <NewCovenantModal />
    </div>
  );
};
