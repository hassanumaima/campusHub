import OrganizerEvents from '../components/OrganizerEvents.jsx';
import OrganizerOverview from '../components/OrganizerOverview.jsx';
import Tabs from '../components/Tabs.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useTab from '../hooks/useTab.js';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'events', label: 'My events' },
];

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const tab = useTab(tabs);

  return (
    <>
      <h1 className="page-title">Organizer dashboard</h1>
      <p className="mt-1 break-words text-slate-600">{user.society?.name}</p>
      <Tabs tabs={tabs} active={tab} label="Dashboard sections" />

      {tab === 'overview' && <OrganizerOverview />}
      {tab === 'events' && <OrganizerEvents />}
    </>
  );
}
