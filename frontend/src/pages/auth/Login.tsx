import { useAuth } from "@/context/AuthContext";
import axios from "axios";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loginImg from "@/assets/loginImg.png";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      await login({
        email,
        password,
      });

      navigate("/");
    } catch (err: unknown) {
      console.error("Login error:", err);

      if (axios.isAxiosError(err)) {
        const responseData = err.response?.data as
          | {
              message?: string;
              detail?: {
                message?: string;
              };
            }
          | undefined;

        const message =
          responseData?.detail?.message ||
          responseData?.message ||
          err.message ||
          "Something went wrong. Please try again.";

        setError(message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="grid min-h-[90vh] lg:grid-cols-2 py-10 px-4 sm:px-8 max-w-7xl mx-auto">
      {/* Left: form */}
      <div className="flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="mb-2 text-center text-3xl font-bold">Welcome Back</h1>

          <p className="mb-8 text-center text-gray-500">
            Login to your WatchNext account
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e?.target.value)}
                placeholder="Enter your email"
                required
                className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={isLoading}
                className="w-full rounded-lg border px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            <div className="min-h-5">
              {error && (
                <p role="alert" className="text-sm text-red-500">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-white transition hover:bg-primary-90 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span>Logging in...</span>
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-primary">
              Register
            </Link>
          </p>
        </div>
      </div>

      {/* Right: image */}
      <div className="hidden items-center justify-center p-8 lg:flex">
        <img src={loginImg} alt="" className="h-auto w-full max-w-md" />
      </div>
    </div>
  );
};

export default Login;
