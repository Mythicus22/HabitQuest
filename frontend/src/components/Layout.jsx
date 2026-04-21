import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = () => {
  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-8" style={{backgroundColor: 'rgba(246,244,230,0.2)'}}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
