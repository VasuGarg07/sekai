import { LogOut, MailWarning } from "../../ui/svgIcons";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import PasswordField from "../../components/PasswordField";
import { resendVerification, setPassword } from "../../shared/auth";
import type { SekaiUser } from "../../shared/interfaces";
import { isStrongPassword } from "../../shared/passwordRules";
import { userDisplayName } from "../../shared/utilities";
import { useAppDispatch, useAppSelector } from "../../store/reduxHooks";
import { logout, reloadUser } from "../../store/slices/authSlice";
import { toastService } from "../../ui/toastService";

const PROVIDER_LABELS: Record<string, string> = {
    "google.com": "Google",
    "github.com": "GitHub",
    "password": "Email and password",
};

export const AccountSettings = () => {
    const user = useAppSelector(state => state.auth.user);
    const dispatch = useAppDispatch();

    const hasPassword = !!user?.providers.includes("password");
    const needsVerification = hasPassword && !user?.emailVerified;

    useEffect(() => {
        if (needsVerification) dispatch(reloadUser());
    }, [needsVerification, dispatch]);

    if (!user) return null;

    return (
        <>
            <AccountCard user={user} />
            {needsVerification && <VerifyEmailNote />}
            {!hasPassword && user.email && <SetPasswordForm email={user.email} />}
        </>
    );
};

function AccountCard({ user }: { user: SekaiUser }) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [failedPhotoURL, setFailedPhotoURL] = useState<string | null>(null);

    const name = userDisplayName(user);
    const methods = user.providers.map(p => PROVIDER_LABELS[p] ?? p).join(", ");

    const handleLogout = async () => {
        try {
            await dispatch(logout()).unwrap();
            toastService.success("Logged out.");
            navigate("/");
        } catch {
            toastService.error("Couldn't log out. Please try again.");
        }
    };

    return (
        <section className="glass md:col-span-2">
            <div data-light className="lit flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl p-5 sm:flex-nowrap sm:p-6">
                <span className="avatar size-16 shrink-0 text-3xl" aria-hidden="true">
                    {user.photoURL && failedPhotoURL !== user.photoURL
                        ? <img src={user.photoURL} alt="" className="size-full object-cover" onError={() => setFailedPhotoURL(user.photoURL)} />
                        : name[0].toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-bold wrap-anywhere">{name}</h2>
                    <p className="text-zinc-300 wrap-anywhere">{user.email ?? "Email not available"}</p>
                    <p className="text-zinc-300">Sign-in methods: {methods || "None"}</p>
                </div>
                <button type="button" onClick={handleLogout} className="btn btn-secondary w-full sm:w-auto">
                    <LogOut className="size-4.5" aria-hidden="true" />
                    Sign out
                </button>
            </div>
        </section>
    );
}

function VerifyEmailNote() {
    const dispatch = useAppDispatch();
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [checking, setChecking] = useState(false);

    const handleResend = async () => {
        setSending(true);
        const result = await resendVerification();
        setSending(false);
        if (result.success) {
            setSent(true);
            toastService.success("Verification email sent. Check your spam folder too.");
        } else {
            toastService.error(result.message);
        }
    };

    const handleCheck = async () => {
        setChecking(true);
        try {
            const user = await dispatch(reloadUser()).unwrap();
            if (user?.emailVerified) toastService.success("Email verified. Thanks!");
            else toastService.info("Not verified yet. Open the link in the email, then try again.");
        } catch {
            toastService.error("Couldn't check right now. Please try again.");
        } finally {
            setChecking(false);
        }
    };

    return (
        <section className="flex gap-4 rounded-2xl bg-linear-120 from-[#6b4e00] to-[#1d1705] p-5 shadow-xl sm:p-6 md:col-span-2">
            <MailWarning className="mt-0.5 size-7 shrink-0 text-yellow-300" aria-hidden="true" />
            <div>
                <h2 className="text-xl font-bold">Verify your email</h2>
                <p className="mt-1 text-zinc-200">
                    We sent you a link when you signed up. Verifying makes sure you can reset your password if you ever forget it.
                    It's optional, and everything works without it.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={handleResend} disabled={sending || sent} className="btn btn-secondary">
                        {sending ? "Sending..." : sent ? "Email sent" : "Resend email"}
                    </button>
                    <button type="button" onClick={handleCheck} disabled={checking} className="btn btn-secondary">
                        {checking ? "Checking..." : "I've verified it"}
                    </button>
                </div>
            </div>
        </section>
    );
}

function SetPasswordForm({ email }: { email: string }) {
    const dispatch = useAppDispatch();
    const [password, setPasswordValue] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!isStrongPassword(password) || saving) return;

        setSaving(true);
        const result = await setPassword(password);
        setSaving(false);

        if (result.success) {
            toastService.success("Password set. You can now also sign in with your email.");
            setPasswordValue("");
            dispatch(reloadUser());
        } else {
            toastService.error(result.message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="glass space-y-4 p-5 sm:p-6 md:col-span-2" noValidate>
            <div>
                <h2 className="text-xl font-bold">Set a password</h2>
                <p className="mt-1 text-zinc-300 wrap-anywhere">
                    Add a password to also sign in with <span className="text-white">{email}</span>, for example in the mobile app.
                </p>
            </div>

            <input type="email" value={email} autoComplete="username" readOnly hidden />
            <PasswordField value={password} onChange={setPasswordValue} label="New password" autoComplete="new-password" showRules />

            <button type="submit" disabled={!isStrongPassword(password) || saving} className="btn btn-primary">
                {saving ? "Saving..." : "Set password"}
            </button>
        </form>
    );
}
