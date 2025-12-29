import Home from './pages/Home';
import Assessment from './pages/Assessment';
import Results from './pages/Results';
import MyResults from './pages/MyResults';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Assessment": Assessment,
    "Results": Results,
    "MyResults": MyResults,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};