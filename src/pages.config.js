import Assessment from './pages/Assessment';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Results from './pages/Results';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Assessment": Assessment,
    "Dashboard": Dashboard,
    "Home": Home,
    "Results": Results,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};