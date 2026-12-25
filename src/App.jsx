import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { RequireAuth, RequireCreator } from './components/guards.jsx';
import HomePage from './pages/HomePage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import StudioPage from './pages/StudioPage.jsx';
import CollectionPage from './pages/CollectionPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route element={<RequireAuth />}>
                    <Route path="collection" element={<CollectionPage />} />
                </Route>
                <Route path="users/:userId" element={<CollectionPage />} />
                <Route element={<RequireCreator />}>
                    <Route path="studio" element={<StudioPage />} />
                </Route>
            </Route>
        </Routes>
    );
}
