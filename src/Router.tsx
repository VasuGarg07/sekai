import { Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import PrivateRoute from "./components/PrivateRoute";
import {
    AdvancedSearch,
    AnimeDetail,
    GenrePage,
    Homepage,
    LoginPage,
    PagedResults,
    Settings,
    Watchlist,
} from "./lazyPages";
import { PAGED_ROUTES } from "./pages/PagedResults/pagedRoutes";
import Layout from "./ui/Layout";
import LoadingState from "./ui/LoadingState";

const router = createBrowserRouter([
    {
        path: 'login',
        element: (
            <Suspense fallback={<LoadingState />}>
                <LoginPage />
            </Suspense>
        ),
    },
    {
        path: '/',
        element: <Layout />,
        children: [
            { index: true, element: <Homepage /> },
            { path: 'explore', element: <AdvancedSearch /> },
            { path: 'search', element: <AdvancedSearch /> },
            { path: 'anime/:id', element: <AnimeDetail /> },
            { path: 'genre/:genre', element: <GenrePage /> },
            ...PAGED_ROUTES.map(({ path, ...props }) => ({
                path,
                element: <PagedResults key={path} {...props} />,
            })),
            {
                element: <PrivateRoute />,
                children: [
                    { path: 'watchlist', element: <Watchlist /> },
                    { path: 'settings', element: <Settings /> },
                ],
            },
        ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
]);

export default router;
