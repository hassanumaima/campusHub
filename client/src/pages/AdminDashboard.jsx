import AdminOverview from '../components/AdminOverview.jsx';
import CreateOrganizerForm from '../components/CreateOrganizerForm.jsx';
import PendingEvents from '../components/PendingEvents.jsx';
import SocietiesPanel from '../components/SocietiesPanel.jsx';
import Tabs from '../components/Tabs.jsx';
import UsersPanel from '../components/UsersPanel.jsx';
import useTab from '../hooks/useTab.js';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'societies', label: 'Societies' },
  { id: 'users', label: 'Users' },
  { id: 'create-organizer', label: 'Create organizer' },
];

export default function AdminDashboard() {
  const tab = useTab(tabs);

  return (
    <>
      <h1 className="page-title">Admin dashboard</h1>
      <Tabs tabs={tabs} active={tab} label="Dashboard sections" />

      {tab === 'overview' && <AdminOverview />}
      {tab === 'approvals' && <PendingEvents />}
      {tab === 'societies' && <SocietiesPanel />}
      {tab === 'users' && <UsersPanel />}
      {tab === 'create-organizer' && <CreateOrganizerForm />}
    </>
  );
}
