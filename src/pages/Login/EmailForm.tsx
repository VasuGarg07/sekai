import { Mail, MailCheck, UserRound } from "../../ui/svgIcons";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import PasswordField from "../../components/PasswordField";
import { sendPasswordReset } from "../../shared/auth";
import { isStrongPassword } from "../../shared/passwordRules";
import { useAppDispatch, useAppSelector } from "../../store/reduxHooks";
import { clearAuthError, loginWithEmail, signUpWithEmail } from "../../store/slices/authSlice";
import { fieldIconClass, inputClass, labelClass } from "../../ui/formClasses";
import { toastService } from "../../ui/toastService";

export type EmailMode = "signin" | "signup" | "reset";

interface EmailFormProps {
    mode: EmailMode;
    onModeChange: (mode: EmailMode) => void;
    children: ReactNode;
}

const HEADINGS: Record<EmailMode, string> = {
    signin: "Log in to Sekai",
    signup: "Create your account",
    reset: "Reset your password",
};

const SUBMIT_LABELS: Record<EmailMode, { idle: string; busy: string }> = {
    signin: { idle: "Sign in", busy: "Signing in..." },
    signup: { idle: "Create account", busy: "Creating account..." },
    reset: { idle: "Send reset link", busy: "Sending..." },
};

const linkButtonClass = "min-h-11 font-semibold text-white underline-offset-4 hover:underline";
const headingClass = "mt-3 mb-5 text-center text-3xl font-extrabold";

export default function EmailForm({ mode, onModeChange, children }: EmailFormProps) {
    const dispatch = useAppDispatch();
    const loading = useAppSelector(state => state.auth.loading);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [resetState, setResetState] = useState<"idle" | "sending" | "sent">("idle");
    const [resetError, setResetError] = useState<string | null>(null);

    const nameId = useId();
    const emailId = useId();

    const busy = loading || resetState === "sending";
    const canSubmit =
        mode === "signup" ? !!name.trim() && !!email.trim() && isStrongPassword(password)
            : mode === "signin" ? !!email.trim() && !!password
                : !!email.trim();

    const switchTo = (next: EmailMode) => {
        dispatch(clearAuthError());
        setPassword("");
        setResetState("idle");
        setResetError(null);
        onModeChange(next);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!canSubmit || busy) return;

        if (mode === "signin") {
            dispatch(loginWithEmail({ email, password }));
        } else if (mode === "signup") {
            dispatch(signUpWithEmail({ name, email, password }))
                .unwrap()
                .then(() => toastService.success("Account created. We've emailed you a link to verify your address."))
                .catch(() => undefined);
        } else {
            setResetState("sending");
            setResetError(null);
            const result = await sendPasswordReset(email);
            if (result.success) {
                setResetState("sent");
            } else {
                setResetState("idle");
                setResetError(result.message);
            }
        }
    };

    if (mode === "reset" && resetState === "sent") {
        return (
            <div className="text-center">
                <h1 className={headingClass}>Check your email</h1>
                <MailCheck className="mx-auto mb-3 size-10 text-accent-400" aria-hidden="true" />
                <p className="text-zinc-200 wrap-anywhere">
                    If an account exists for <span className="font-semibold text-white">{email.trim()}</span>, we've sent it a link to reset the password.
                </p>
                <p className="mt-2 text-zinc-300">It can take a minute to arrive. Check your spam folder too.</p>
                <button type="button" onClick={() => switchTo("signin")} className={`${linkButtonClass} mt-3`}>
                    Back to sign in
                </button>
            </div>
        );
    }

    return (
        <>
            <h1 className={headingClass}>{HEADINGS[mode]}</h1>
            {children}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === "reset" && (
                    <p className="text-center text-zinc-300">
                        Enter the email you signed up with and we'll send you a link to choose a new password.
                    </p>
                )}

                {mode === "signup" && (
                    <div>
                        <label htmlFor={nameId} className={labelClass}>Name</label>
                        <div className="relative">
                            <UserRound className={fieldIconClass} aria-hidden="true" />
                            <input
                                id={nameId}
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                maxLength={50}
                                required
                                className={inputClass}
                            />
                        </div>
                    </div>
                )}

                <div>
                    <label htmlFor={emailId} className={labelClass}>Email</label>
                    <div className="relative">
                        <Mail className={fieldIconClass} aria-hidden="true" />
                        <input
                            id={emailId}
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                            className={inputClass}
                        />
                    </div>
                </div>

                {mode !== "reset" && (
                    <PasswordField
                        value={password}
                        onChange={setPassword}
                        autoComplete={mode === "signup" ? "new-password" : "current-password"}
                        showRules={mode === "signup"}
                    />
                )}

                {mode === "signin" && (
                    <div className="-my-2 flex justify-end">
                        <button type="button" onClick={() => switchTo("reset")} className={`${linkButtonClass} text-[0.9375rem]`}>
                            Forgot password?
                        </button>
                    </div>
                )}

                {resetError && <p role="alert" className="text-center font-semibold text-red-300">{resetError}</p>}

                <button type="submit" disabled={!canSubmit || busy} className="btn btn-primary min-h-12 w-full">
                    {busy ? SUBMIT_LABELS[mode].busy : SUBMIT_LABELS[mode].idle}
                </button>

                <p className="text-center text-zinc-300">
                    {mode === "signin" && (
                        <>New here? <button type="button" onClick={() => switchTo("signup")} className={linkButtonClass}>Create an account</button></>
                    )}
                    {mode === "signup" && (
                        <>Already have an account? <button type="button" onClick={() => switchTo("signin")} className={linkButtonClass}>Sign in</button></>
                    )}
                    {mode === "reset" && (
                        <button type="button" onClick={() => switchTo("signin")} className={linkButtonClass}>Back to sign in</button>
                    )}
                </p>
            </form>
        </>
    );
}
