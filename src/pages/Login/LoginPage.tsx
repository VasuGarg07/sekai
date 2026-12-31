import { useState } from "react";
import { Link, Navigate, useLocation, type Location } from "react-router";
import { useAppDispatch, useAppSelector } from "../../store/reduxHooks";
import { loginWithGoogle, loginWithGitHub } from "../../store/slices/authSlice";
import EmailForm, { type EmailMode } from "./EmailForm";
import PosterWall from "./PosterWall";

export default function LoginPage() {
    const dispatch = useAppDispatch();
    const { user, loading, error } = useAppSelector((state) => state.auth);
    const location = useLocation();
    const [mode, setMode] = useState<EmailMode>("signin");

    if (user) {
        const from = (location.state as { from?: Location } | null)?.from;
        return <Navigate to={from ? `${from.pathname}${from.search}` : "/"} replace />;
    }

    return (
        <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-black px-4 py-10">
            <PosterWall />

            <div className="relative w-full max-w-[27.5rem] rounded-3xl bg-[#141414d9] px-5 py-6 shadow-[inset_0_1px_#ffffff3d,0_40px_90px_#000] backdrop-blur-xl sm:p-8">
                <Link to="/" aria-label="Sekai home" className="mx-auto block w-fit rounded-lg">
                    <img src="/logo_white.png" alt="" className="size-14 object-contain" />
                </Link>

                <EmailForm mode={mode} onModeChange={setMode}>
                    {mode !== "reset" && (
                        <>
                            <button
                                type="button"
                                onClick={() => dispatch(loginWithGoogle())}
                                disabled={loading}
                                className="btn mb-3 min-h-12 w-full bg-white text-zinc-900 hover:bg-zinc-200"
                            >
                                <img src="/icons/google.svg" alt="" className="size-5" />
                                Continue with Google
                            </button>

                            <button
                                type="button"
                                onClick={() => dispatch(loginWithGitHub())}
                                disabled={loading}
                                className="btn btn-secondary min-h-12 w-full"
                            >
                                <img src="/icons/github.svg" alt="" className="size-5" />
                                Continue with GitHub
                            </button>

                            <div className="my-4 flex items-center gap-3 text-zinc-300" aria-hidden="true">
                                <span className="h-px flex-1 bg-white/20" />
                                or
                                <span className="h-px flex-1 bg-white/20" />
                            </div>
                        </>
                    )}
                </EmailForm>

                {error && mode !== "reset" && (
                    <p role="alert" className="mt-3 text-center font-semibold text-red-300">{error}</p>
                )}

                <p className="mt-5 text-center text-sm text-zinc-400">
                    © {new Date().getFullYear()} Sekai. All rights reserved.
                </p>
            </div>
        </main>
    );
}
