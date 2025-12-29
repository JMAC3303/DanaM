import Assessment from './pages/Assessment';
import Home from './pages/Home';
import MyResults from './pages/MyResults';
import Results from './pages/Results';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Assessment": Assessment,
    "Home": Home,
    "MyResults": MyResults,
    "Results": Results,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};