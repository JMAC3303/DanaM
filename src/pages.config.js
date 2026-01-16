import AccountSettings from './pages/AccountSettings';
import AdminDashboard from './pages/AdminDashboard';
import Assessment from './pages/Assessment';
import Checkout from './pages/Checkout';
import CookiePolicy from './pages/CookiePolicy';
import Dashboard from './pages/Dashboard';
import EncouragementEmails from './pages/EncouragementEmails';
import GroupFacilitator from './pages/GroupFacilitator';
import GroupJoin from './pages/GroupJoin';
import GroupManagement from './pages/GroupManagement';
import Home from './pages/Home';
import PaymentSuccess from './pages/PaymentSuccess';
import PeerAssessment from './pages/PeerAssessment';
import Pricing from './pages/Pricing';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RefundPolicy from './pages/RefundPolicy';
import Results from './pages/Results';
import TermsOfService from './pages/TermsOfService';
import PaymentCancel from './pages/PaymentCancel';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AccountSettings": AccountSettings,
    "AdminDashboard": AdminDashboard,
    "Assessment": Assessment,
    "Checkout": Checkout,
    "CookiePolicy": CookiePolicy,
    "Dashboard": Dashboard,
    "EncouragementEmails": EncouragementEmails,
    "GroupFacilitator": GroupFacilitator,
    "GroupJoin": GroupJoin,
    "GroupManagement": GroupManagement,
    "Home": Home,
    "PaymentSuccess": PaymentSuccess,
    "PeerAssessment": PeerAssessment,
    "Pricing": Pricing,
    "PrivacyPolicy": PrivacyPolicy,
    "RefundPolicy": RefundPolicy,
    "Results": Results,
    "TermsOfService": TermsOfService,
    "PaymentCancel": PaymentCancel,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};