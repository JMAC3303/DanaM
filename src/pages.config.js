import AccountSettings from './pages/AccountSettings';
import AdminDashboard from './pages/AdminDashboard';
import Assessment from './pages/Assessment';
import CookiePolicy from './pages/CookiePolicy';
import Dashboard from './pages/Dashboard';
import EncouragementEmails from './pages/EncouragementEmails';
import GroupFacilitator from './pages/GroupFacilitator';
import GroupJoin from './pages/GroupJoin';
import GroupManagement from './pages/GroupManagement';
import Home from './pages/Home';
import PaymentCancel from './pages/PaymentCancel';
import PaymentSuccess from './pages/PaymentSuccess';
import PeerAssessment from './pages/PeerAssessment';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RefundPolicy from './pages/RefundPolicy';
import Results from './pages/Results';
import TermsOfService from './pages/TermsOfService';
import Pricing from './pages/Pricing';
import Checkout from './pages/Checkout';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AccountSettings": AccountSettings,
    "AdminDashboard": AdminDashboard,
    "Assessment": Assessment,
    "CookiePolicy": CookiePolicy,
    "Dashboard": Dashboard,
    "EncouragementEmails": EncouragementEmails,
    "GroupFacilitator": GroupFacilitator,
    "GroupJoin": GroupJoin,
    "GroupManagement": GroupManagement,
    "Home": Home,
    "PaymentCancel": PaymentCancel,
    "PaymentSuccess": PaymentSuccess,
    "PeerAssessment": PeerAssessment,
    "PrivacyPolicy": PrivacyPolicy,
    "RefundPolicy": RefundPolicy,
    "Results": Results,
    "TermsOfService": TermsOfService,
    "Pricing": Pricing,
    "Checkout": Checkout,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};