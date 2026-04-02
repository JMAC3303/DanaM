import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Persist UTM params from the landing URL into sessionStorage
// so attribution survives any in-app redirect (e.g. login flow)
function captureUtmParams(search) {
  const params = new URLSearchParams(search);
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const found = utmKeys.filter(k => params.has(k));
  if (found.length > 0) {
    const stored = {};
    found.forEach(k => { stored[k] = params.get(k); });
    sessionStorage.setItem('utm_params', JSON.stringify(stored));
  }
}

// Merge stored UTM params back into a page path for GA4 reporting
function buildPagePath(pathname, search) {
  const params = new URLSearchParams(search);
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const hasUtm = utmKeys.some(k => params.has(k));

  if (!hasUtm) {
    // Re-attach stored UTMs so GA4 keeps attribution across the funnel
    const stored = sessionStorage.getItem('utm_params');
    if (stored) {
      const utms = JSON.parse(stored);
      Object.entries(utms).forEach(([k, v]) => params.set(k, v));
    }
  }

  const qs = params.toString();
  return pathname + (qs ? '?' + qs : '');
}

export default function GoogleAnalytics() {
  const location = useLocation();

  useEffect(() => {
    // On first load, capture any UTM params from the landing URL
    captureUtmParams(location.search);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (typeof window.gtag !== 'function') return;
    const page_path = buildPagePath(location.pathname, location.search);
    window.gtag('event', 'page_view', { page_path });
  }, [location]);

  return null;
}