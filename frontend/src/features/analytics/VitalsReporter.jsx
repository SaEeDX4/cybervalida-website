import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { startVitalsCollection } from './vitals.js';

/**
 * The Web-Vitals companion to the pageview beacon (Phase 4 Step 0.3):
 * one collector per page, reporting rating buckets when the page is
 * hidden. Renders nothing; mounted beside AnalyticsBeacon in AppRouter.
 */
export function VitalsReporter() {
  const { pathname } = useLocation();

  useEffect(() => startVitalsCollection({ pathname }), [pathname]);

  return null;
}

export default VitalsReporter;
