import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Login from './Components/Auth/Login'
import Header from './Components/Home/Header'
import Dashboard from './Components/Dashboard/Dashboard'
import { Outlet } from 'react-router-dom'
import ProtectedRouter from './Components/Auth/ProtectedRouter'
import Sidebar from './Components/Dashboard/Sidebar'


function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState(null);

  const handleNewChat = () => {
    setActiveChatId(null);
  };

  return (
    <ProtectedRouter>
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden">
        <Header
          sidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <div className="flex flex-1 min-h-0 w-full overflow-hidden bg-[#F5F3FF] text-[#1E293B] font-sans">
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            activeChatId={activeChatId}
            onSelectChat={(id) => setActiveChatId(id)}
            onNewChat={handleNewChat}
          />

          <Outlet />
        </div>
      </div>
    </ProtectedRouter>
  );
}

export default App;


