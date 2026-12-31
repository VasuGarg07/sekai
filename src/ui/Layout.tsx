import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Footer from '../components/Footer';
import Header from '../components/Header';
import MainNav from '../components/MainNav';
import { useCursorLight } from '../hooks/useCursorLight';
import LoadingState from './LoadingState';

export default function Layout() {
    const { pathname } = useLocation();
    useCursorLight();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="page-light flex min-h-screen flex-col pb-16 md:pb-0">
            <Header />
            <main className="flex-1 overflow-x-clip pb-16">
                <Suspense fallback={<LoadingState />}>
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
            <MainNav className="fixed inset-x-0 bottom-0 z-40 justify-around bg-neutral-900/95 px-2 py-1.5 shadow-[inset_0_1px_#ffffff2b] md:hidden" />
        </div>
    );
}
