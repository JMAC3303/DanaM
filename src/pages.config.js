import AccountSettings from './pages/AccountSettings';
import AdminDashboard from './pages/AdminDashboard';
import Assessment from './pages/Assessment';
import CookiePolicy from './pages/CookiePolicy';
import Dashboard from './pages/Dashboard';
import GroupFacilitator from './pages/GroupFacilitator';
import GroupJoin from './pages/GroupJoin';
import GroupManagement from './pages/GroupManagement';
import Home from './pages/Home';
import PeerAssessment from './pages/PeerAssessment';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RefundPolicy from './pages/RefundPolicy';
import Results from './pages/Results';
import TermsOfService from './pages/TermsOfService';
import EncouragementEmails from './pages/EncouragementEmails';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AccountSettings": AccountSettings,
    "AdminDashboard": AdminDashboard,
    "Assessment": Assessment,
    "CookiePolicy": CookiePolicy,
    "Dashboard": Dashboard,
    "GroupFacilitator": GroupFacilitator,
    "GroupJoin": GroupJoin,
    "GroupManagement": GroupManagement,
    "Home": Home,
    "PeerAssessment": PeerAssessment,
    "PrivacyPolicy": PrivacyPolicy,
    "RefundPolicy": RefundPolicy,
    "Results": Results,
    "TermsOfService": TermsOfService,
    "EncouragementEmails": EncouragementEmails,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};