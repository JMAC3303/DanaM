import Assessment from './pages/Assessment';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Results from './pages/Results';
import GroupManagement from './pages/GroupManagement';
import GroupJoin from './pages/GroupJoin';
import GroupFacilitator from './pages/GroupFacilitator';
import PeerAssessment from './pages/PeerAssessment';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Assessment": Assessment,
    "Dashboard": Dashboard,
    "Home": Home,
    "Results": Results,
    "GroupManagement": GroupManagement,
    "GroupJoin": GroupJoin,
    "GroupFacilitator": GroupFacilitator,
    "PeerAssessment": PeerAssessment,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};