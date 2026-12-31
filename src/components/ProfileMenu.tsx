import { Bookmark, LogOut, Settings } from "../ui/svgIcons";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDismiss } from "../hooks/useDismiss";
import { userDisplayName } from "../shared/utilities";
import { useAppDispatch, useAppSelector } from "../store/reduxHooks";
import { logout } from "../store/slices/authSlice";
import { toastService } from "../ui/toastService";

const itemClass = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-semibold hover:bg-white/12";

const ProfileMenu = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const user = useAppSelector(state => state.auth.user);
    const [open, setOpen] = useState(false);
    const [failedPhotoURL, setFailedPhotoURL] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    useDismiss(menuRef, () => setOpen(false), open);

    if (!user) return null;
    const name = userDisplayName(user);

    const handleLogout = async () => {
        setOpen(false);
        try {
            await dispatch(logout()).unwrap();
            toastService.success("Logged out.");
            navigate("/");
        } catch {
            toastService.error("Couldn't log out. Please try again.");
        }
    };

    return (
        <div className="relative shrink-0" ref={menuRef}>
            <button
                type="button"
                onClick={() => setOpen(prev => !prev)}
                aria-expanded={open}
                aria-label="Profile menu"
                className="avatar size-11 text-lg transition active:scale-95"
            >
                {user.photoURL && failedPhotoURL !== user.photoURL
                    ? <img src={user.photoURL} alt="" className="size-full object-cover" onError={() => setFailedPhotoURL(user.photoURL)} />
                    : name[0].toUpperCase()}
            </button>

            {open && (
                <div className="open-in glass absolute right-0 mt-3 w-64 origin-top-right p-2">
                    <p className="px-3 py-2.5 text-sm wrap-anywhere text-neutral-300">
                        <strong className="block text-base text-white">{name}</strong>
                        {user.email}
                    </p>
                    <Link to="/watchlist" viewTransition onClick={() => setOpen(false)} className={itemClass}><Bookmark className="size-4.5" />My watchlist</Link>
                    <Link to="/settings" viewTransition onClick={() => setOpen(false)} className={itemClass}><Settings className="size-4.5" />Settings</Link>
                    <button type="button" onClick={handleLogout} className={itemClass}><LogOut className="size-4.5" />Sign out</button>
                </div>
            )}
        </div>
    );
};

export default ProfileMenu;
