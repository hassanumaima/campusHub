import { useSearchParams } from 'react-router-dom';

// The open tab lives in the URL (?tab=users), so refresh and the back button keep it.
// An unknown or missing value opens the first tab.
export default function useTab(tabs) {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get('tab');
  return tabs.some(({ id }) => id === requested) ? requested : tabs[0].id;
}
