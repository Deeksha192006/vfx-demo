import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { NotificationDrawer } from './components/NotificationDrawer';
import { TaskDetailModal } from './components/TaskDetailModal';
import { DashboardPage } from './pages/DashboardPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { MyTasksPage } from './pages/MyTasksPage';
import { SupervisorMonitoringPage } from './pages/SupervisorMonitoringPage';
import { RecurringSchedulesPage } from './pages/RecurringSchedulesPage';
import { CommunicationPage } from './pages/CommunicationPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ReportsPage } from './pages/ReportsPage';

function AppShell() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [targetChatId, setTargetChatId] = useState(null);

  const handleOpenChat = (chatId) => {
    setTargetChatId(chatId);
    setActiveTab('communication');
  };

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onOpenNotifications={() => setNotificationsOpen(true)}
    >
      {activeTab === 'dashboard' && (
        <DashboardPage onNavigate={setActiveTab} onSelectTask={setSelectedTaskId} />
      )}
      {activeTab === 'report' && (
        <ReportIssuePage onSelectTask={setSelectedTaskId} onNavigate={setActiveTab} />
      )}
      {activeTab === 'mytasks' && <MyTasksPage onSelectTask={setSelectedTaskId} />}
      {activeTab === 'monitoring' && (
        <SupervisorMonitoringPage onSelectTask={setSelectedTaskId} />
      )}
      {activeTab === 'schedules' && <RecurringSchedulesPage />}
      {activeTab === 'communication' && <CommunicationPage initialChatId={targetChatId} />}
      {activeTab === 'notifications' && (
        <NotificationsPage onSelectTask={setSelectedTaskId} onSelectChat={handleOpenChat} />
      )}
      {activeTab === 'reports' && <ReportsPage onSelectTask={setSelectedTaskId} />}

      <TaskDetailModal
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />

      <NotificationDrawer
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onSelectTask={setSelectedTaskId}
        onSelectChat={handleOpenChat}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
