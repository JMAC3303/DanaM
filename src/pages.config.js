/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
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
import PaymentCancel from './pages/PaymentCancel';
import PaymentSuccess from './pages/PaymentSuccess';
import PeerAssessment from './pages/PeerAssessment';
import Pricing from './pages/Pricing';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RefundPolicy from './pages/RefundPolicy';
import Results from './pages/Results';
import TermsOfService from './pages/TermsOfService';
import Support from './pages/Support';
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
    "PaymentCancel": PaymentCancel,
    "PaymentSuccess": PaymentSuccess,
    "PeerAssessment": PeerAssessment,
    "Pricing": Pricing,
    "PrivacyPolicy": PrivacyPolicy,
    "RefundPolicy": RefundPolicy,
    "Results": Results,
    "TermsOfService": TermsOfService,
    "Support": Support,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};