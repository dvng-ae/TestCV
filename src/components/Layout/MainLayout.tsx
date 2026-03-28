import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface Props { children: React.ReactNode; }

export default function MainLayout({ children }: Props) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="app-layout">
      {isSidebarOpen && <Sidebar onClose={() => setIsSidebarOpen(false)} />}
      <div className="main-content">
        <Topbar onMenuClick={!isSidebarOpen ? () => setIsSidebarOpen(true) : undefined} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
