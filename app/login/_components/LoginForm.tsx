"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldAlert,
  CheckCircle,
} from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { loginReviewerAction } from "@/actions/auth";

interface LoginFormProps {
  initialError?: string;
}

export default function LoginForm({ initialError }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isAccessDenied, setIsAccessDenied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shouldShake, setShouldShake] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Handle URL error param
  useEffect(() => {
    if (initialError === "ACCESS_DENIED") {
      setIsAccessDenied(true);
    }
  }, [initialError]);

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setServerError(null);
    setIsAccessDenied(false);

    const result = await loginReviewerAction(data);

    if (!result.success) {
      setIsLoading(false);

      if (result.error === "ACCESS_DENIED") {
        setIsAccessDenied(true);
      } else if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages && messages.length > 0) {
            setError(field as keyof LoginInput, { message: messages[0] });
          }
        }
      } else {
        setServerError(result.error ?? "Something went wrong");
      }

      // Shake animation
      setShouldShake(true);
      setTimeout(() => setShouldShake(false), 500);
      return;
    }

    // Success
    setIsLoading(false);
    setIsSuccess(true);
    setTimeout(() => router.push("/dashboard"), 800);
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 sm:px-8">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center lg:justify-start"
        >
          <span className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3 py-1 text-indigo-400 text-xs font-medium">
            🔐 Secure Reviewer Access
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-4 text-3xl font-bold text-foreground text-center lg:text-left"
        >
          Welcome back
        </motion.h2>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-2 text-muted-foreground text-sm leading-relaxed max-w-xs text-center lg:text-left"
        >
          Sign in to your reviewer account to manage student progress.
        </motion.p>

        {/* Form */}
        <motion.div
          className="mt-8"
          animate={shouldShake ? { x: [0, -8, 8, -8, 8, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground/80 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground peer-focus:text-indigo-400 transition-colors pointer-events-none" />
                <input
                  {...register("email")}
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`peer w-full h-11 pl-10 pr-4 bg-slate-900 border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 outline-none transition-colors duration-200 ${
                    errors.email
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-700 focus:border-indigo-500"
                  }`}
                />
              </div>
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-1 text-red-400 text-xs mt-1"
                    role="alert"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.email.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground/80 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  {...register("password")}
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`peer w-full h-11 pl-10 pr-11 bg-slate-900 border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 outline-none transition-colors duration-200 ${
                    errors.password
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-700 focus:border-indigo-500"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-1 text-red-400 text-xs mt-1"
                    role="alert"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.password.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Server error / Access denied */}
            <AnimatePresence>
              {serverError && !isAccessDenied && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start gap-2"
                  role="alert"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                  <p className="text-red-400 text-sm">{serverError}</p>
                </motion.div>
              )}

              {isAccessDenied && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3"
                  role="alert"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-[18px] h-[18px] text-amber-400 shrink-0" />
                    <span className="text-amber-400 font-medium text-sm">
                      Access Restricted
                    </span>
                  </div>
                  <p className="text-amber-300/80 text-xs mt-1 leading-relaxed">
                    This portal is for reviewers and facilitators only. Student
                    accounts cannot access this area.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit button */}
            <motion.button
              type="submit"
              disabled={isLoading || isSuccess}
              aria-busy={isLoading}
              className={`group relative w-full h-11 mt-6 rounded-lg text-sm font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 ${
                isSuccess
                  ? "bg-emerald-600"
                  : isLoading
                    ? "bg-indigo-600/80 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.01] active:scale-[0.99]"
              }`}
              whileTap={!isLoading && !isSuccess ? { scale: 0.99 } : undefined}
            >
              {isSuccess ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Redirecting...
                </>
              ) : isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to Portal
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-muted-foreground/60 text-xs text-center"
        >
          Reviewer accounts are created by facilitators only.
        </motion.p>
      </motion.div>
    </div>
  );
}
