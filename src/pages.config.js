import Assessment from './pages/Assessment';
import Dashboard from './pages/Dashboard';
import GroupFacilitator from './pages/GroupFacilitator';
import GroupJoin from './pages/GroupJoin';
import GroupManagement from './pages/GroupManagement';
import Home from './pages/Home';
import PeerAssessment from './pages/PeerAssessment';
import Results from './pages/Results';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Assessment": Assessment,
    "Dashboard": Dashboard,
    "GroupFacilitator": GroupFacilitator,
    "GroupJoin": GroupJoin,
    "GroupManagement": GroupManagement,
    "Home": Home,
    "PeerAssessment": PeerAssessment,
    "Results": Results,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};