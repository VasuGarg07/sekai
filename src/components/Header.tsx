import { LogIn, Search } from "../ui/svgIcons";
import { useState } from 'react';
import { Link } from 'react-router';
import { useAppSelector } from '../store/reduxHooks';
import MainNav from './MainNav';
import ProfileMenu from './ProfileMenu';
import SearchBar from './SearchBar';
import Logo from '/logo_white.png';

const Header = () => {
    const user = useAppSelector(state => state.auth.user);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    return (
        <header className="edge header-fade sticky top-0 isolate z-50 flex h-16 items-center gap-3 lg:gap-6">
            <Link to="/" viewTransition className="flex shrink-0 items-center gap-2 text-xl font-extrabold">
                <img src={Logo} alt="" className="size-9 object-contain" />
                Sekai
            </Link>

            <MainNav className="hidden md:flex" />

            <SearchBar
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                className={`${isSearchOpen ? "absolute inset-x-0 top-full bg-black px-4 pb-3" : "hidden"} md:relative md:inset-auto md:ml-auto md:block md:w-60 md:bg-transparent md:p-0 lg:w-84`}
            />

            <button
                type="button"
                onClick={() => setIsSearchOpen(open => !open)}
                aria-label="Search"
                aria-expanded={isSearchOpen}
                className="ml-auto grid size-11 place-items-center rounded-lg md:hidden"
            >
                <Search className="size-6" />
            </button>

            {user ? <ProfileMenu /> : (
                <Link to="/login" className="flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-white/15 px-4 font-semibold hover:bg-white/25"><LogIn className="size-4.5" aria-hidden="true" />Log in</Link>
            )}
        </header>
    );
};

export default Header;
