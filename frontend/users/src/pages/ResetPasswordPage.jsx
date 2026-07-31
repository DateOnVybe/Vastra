import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetPassword } from "../store/slices/authSlice"; // adjust path to match your actual slice location

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8 || password.length > 16) {
      setError("Password must be between 8 and 16 characters.");
      return;
    }

    setSubmitting(true);
    const result = await dispatch(
      resetPassword({ token, password, confirmPassword })
    );
    setSubmitting(false);

    if (resetPassword.fulfilled.match(result)) {
      // User is auto-logged-in by the backend (sendToken is called on success)
      navigate("/"); // redirect to homepage after successful reset
    }
  };

  return (
    <section className="container-luxe py-16 md:py-24 max-w-md mx-auto">
      <div className="luxe-card p-6 md:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] gold-text">
            Vastramaya
          </p>
          <h1 className="font-display text-2xl md:text-3xl mt-2 text-black">
            Reset Your Password
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Enter a new password for your account.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
              New Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-input px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-background border border-input px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-primary-foreground px-8 py-3.5 text-xs font-semibold uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {submitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </section>
  );
}