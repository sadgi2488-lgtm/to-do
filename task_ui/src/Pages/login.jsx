import { useState, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../API/apiClient";
import { AuthContext } from "../Context/authContext";
import AuthLayout from "./AuthLayout";

export default function Login() {
    const { login } = useContext(AuthContext);
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [formError, setFormError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await apiClient.post("/auth/login", { identifier, password });
            login(res.data.token);
        } catch {
            setFormError("Login failed. Please check your details and try again.");
        }
    };

    return (
        <AuthLayout>
            <div className="auth-form-wrap">
                <div className="form-heading">
                    <span className="eyebrow">WELCOME BACK</span>
                    <h2>Good to see you again.</h2>
                    <p>Sign in and get back to what matters.</p>
                </div>
                <form className="auth-form" onSubmit={handleSubmit}>
                    <label htmlFor="login-identifier">Email or username</label>
                    <input
                        id="login-identifier"
                        name="identifier"
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => {
                            setIdentifier(e.target.value);
                            setFormError("");
                        }}
                        placeholder="you@example.com"
                        required
                    />
                    <label htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setFormError("");
                        }}
                        placeholder="Enter your password"
                        required
                    />
                    {formError && (
                        <p className="form-message form-error" role="alert">
                            {formError}
                        </p>
                    )}
                    <button className="create-account-button" type="submit">
                        Sign in <span aria-hidden="true">→</span>
                    </button>
                    <p className="auth-switch">
                        New here? <Link to="/signup">Create an account</Link>
                    </p>
                </form>
            </div>
        </AuthLayout>
    );
}
