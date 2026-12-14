import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
      } else {
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
      }

      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  const googleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-page">

      <div className="login-card">

        {/* ================= LEFT SIDE ================= */}
        <div className="login-form-section">

          <div className="login-form-content">

            <h1>
              {isRegister ? "Create Account" : "Log In"}
            </h1>

            <p className="login-subtitle">
              {isRegister
                ? "Create your RentEasy account"
                : "Welcome back to RentEasy"}
            </p>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <form onSubmit={submit}>

              {/* EMAIL */}
              <div className="login-input-group">
                <label>Email</label>

                <div className="login-input-wrapper">
                  <span>✉</span>

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="login-input-group">
                <label>Password</label>

                <div className="login-input-wrapper">
                  <span>🔒</span>

                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className="login-main-button"
              >
                {isRegister ? "Create Account" : "Log In"}
              </button>

            </form>

            {/* GOOGLE LOGIN */}
            <div className="login-divider">
              <span>or continue with</span>
            </div>

            <button
              type="button"
              className="google-login-button"
              onClick={googleSignIn}
            >
              <span className="google-icon">G</span>
              Continue with Google
            </button>

            {/* SWITCH LOGIN / REGISTER */}
            <div className="login-switch">

              {isRegister
                ? "Already have an account?"
                : "New here?"}

              <button
                type="button"
                onClick={() =>
                  setIsRegister(!isRegister)
                }
              >
                {isRegister
                  ? "Log In"
                  : "Create an account"}
              </button>

            </div>

          </div>

        </div>


        {/* ================= RIGHT SIDE ================= */}
        <div className="login-welcome-section">

          <div className="welcome-content">

            <div className="welcome-logo">
              🏠
            </div>

            <h2>Welcome to RentEasy</h2>

            <p>
              Find your perfect rental home,
              connect with trusted owners,
              and manage everything in one place.
            </p>

            <div className="welcome-features">

              <div>
                <span>✓</span>
                <p>Verified Properties</p>
              </div>

              <div>
                <span>✓</span>
                <p>Easy Viewing Requests</p>
              </div>

              <div>
                <span>✓</span>
                <p>Secure Lease Management</p>
              </div>

            </div>

            <div className="welcome-bottom">
              <span>🏡</span>
              <span>🏢</span>
              <span>🔑</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}