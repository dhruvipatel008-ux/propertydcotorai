import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ScanPage from './pages/ScanPage.jsx';
import InspectionPage from './pages/InspectionPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import EstimatorPage from './pages/EstimatorPage.jsx';
import AppraisalPage from './pages/AppraisalPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import PropertiesPage from './pages/PropertiesPage.jsx';
import BillingPage from './pages/BillingPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { useSupabase } from './hooks/useSupabase.js';
import { AppContext } from './hooks/AppContext.js';

function ProtectedRoute({ currentUser, children }) {
  const location = useLocation();
  if (!currentUser) {
    toast.error('Please sign in or create a demo account first.');
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default function App() {
  const dataLayer = useSupabase();
  const [currentUser, setCurrentUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [selectedInspectionId, setSelectedInspectionId] = useState(null);
  const [pricingPlans, setPricingPlans] = useState([]);
  const [appraisalResults, setAppraisalResults] = useState({});
  const [adminMetrics, setAdminMetrics] = useState({});
  const [accountTypes, setAccountTypes] = useState([]);
  const [navigation, setNavigation] = useState([]);
  const [loading, setLoading] = useState(true);

  const { getInitialState } = dataLayer;

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const state = await getInitialState();
        if (!active) return;
        setCurrentUser(state.currentUser);
        setProperties(Array.isArray(state.properties) ? state.properties : []);
        setInspections(Array.isArray(state.inspections) ? state.inspections : []);
        setSelectedInspectionId(state.selectedInspectionId);
        setPricingPlans(Array.isArray(state.pricingPlans) ? state.pricingPlans : []);
        setAppraisalResults(state.appraisalResults || {});
        setAdminMetrics(state.adminMetrics || {});
        setAccountTypes(Array.isArray(state.accountTypes) ? state.accountTypes : []);
        setNavigation(Array.isArray(state.navigation) ? state.navigation : []);
      } catch (error) {
        toast.error('Unable to load demo data: ' + error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [getInitialState]);

  const value = useMemo(() => ({
    dataLayer,
    currentUser,
    setCurrentUser,
    properties,
    setProperties,
    inspections,
    setInspections,
    selectedInspectionId,
    setSelectedInspectionId,
    pricingPlans,
    setPricingPlans,
    appraisalResults,
    setAppraisalResults,
    adminMetrics,
    accountTypes,
    navigation
  }), [dataLayer, currentUser, properties, inspections, selectedInspectionId, pricingPlans, appraisalResults, adminMetrics, accountTypes, navigation]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F6F9FB]">
        <div className="rounded-[2rem] border border-[#DDE8EC] bg-white p-8 text-center shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#DDE8EC] border-t-[#14B8A6]" />
          <p className="mt-4 font-heading text-xl font-extrabold text-[#0B1F3A]">Loading Property Doctor AI</p>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={value}>
      <Toaster position="top-right" toastOptions={{ duration: 3200, style: { borderRadius: '16px', border: '1px solid #DDE8EC', color: '#102033' } }} />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="/scan" element={<ProtectedRoute currentUser={currentUser}><ScanPage /></ProtectedRoute>} />
          <Route path="/inspection" element={<ProtectedRoute currentUser={currentUser}><InspectionPage /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute currentUser={currentUser}><ReportsPage /></ProtectedRoute>} />
          <Route path="/estimator" element={<ProtectedRoute currentUser={currentUser}><EstimatorPage /></ProtectedRoute>} />
          <Route path="/appraisal" element={<ProtectedRoute currentUser={currentUser}><AppraisalPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute currentUser={currentUser}><HistoryPage /></ProtectedRoute>} />
          <Route path="/properties" element={<ProtectedRoute currentUser={currentUser}><PropertiesPage /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute currentUser={currentUser}><BillingPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute currentUser={currentUser}><SettingsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppContext.Provider>
  );
}
