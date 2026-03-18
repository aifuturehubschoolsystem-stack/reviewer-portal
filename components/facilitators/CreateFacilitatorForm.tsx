"use client"

import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { 
  UserPlus, 
  User, 
  Mail, 
  AtSign, 
  Lock, 
  Shield, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  XCircle,
  Loader2
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { createFacilitatorSchema } from "@/lib/validations"
import { 
  createFacilitatorAction, 
  checkUsernameAvailability, 
  checkEmailAvailability 
} from "@/actions/facilitators"
import type { CreateFacilitatorInput, FacilitatorMember } from "@/types"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"

interface CreateFacilitatorFormProps {
  onCreated: (member: FacilitatorMember) => void
}

type AvailabilityStatus = "idle" | "checking" | "available" | "taken" | "error"

export default function CreateFacilitatorForm({ onCreated }: CreateFacilitatorFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const [usernameStatus, setUsernameStatus] = useState<AvailabilityStatus>("idle")
  const [emailStatus, setEmailStatus] = useState<AvailabilityStatus>("idle")

  const form = useForm<CreateFacilitatorInput>({
    resolver: zodResolver(createFacilitatorSchema),
    defaultValues: {
      displayName: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
      role: "REVIEWER",
    },
    mode: "onChange"
  })

  const { watch, register, setValue, formState: { errors } } = form
  const usernameValue = watch("username")
  const emailValue = watch("email")
  const passwordValue = watch("password")
  const confirmPasswordValue = watch("confirmPassword")
  const roleValue = watch("role")

  // Availability Checkers
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!usernameValue || usernameValue.length < 3) {
        setUsernameStatus("idle")
        return
      }

      setUsernameStatus("checking")
      const result = await checkUsernameAvailability(usernameValue)
      if (result.success && result.data) {
        setUsernameStatus(result.data.available ? "available" : "taken")
      } else {
        setUsernameStatus("error")
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [usernameValue])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!emailValue || !emailValue.includes("@")) {
        setEmailStatus("idle")
        return
      }

      setEmailStatus("checking")
      const result = await checkEmailAvailability(emailValue)
      if (result.success && result.data) {
        setEmailStatus(result.data.available ? "available" : "taken")
      } else {
        setEmailStatus("error")
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [emailValue])

  // Password Strength Calculation
  const getPasswordStrength = (pw: string) => {
    if (!pw) return 0
    let score = 0
    if (pw.length >= 8) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^a-zA-Z0-9]/.test(pw)) score++
    if (pw.length >= 12) score++
    return score
  }

  const pwStrength = getPasswordStrength(passwordValue)
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"]
  const strengthColors = ["", "bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-emerald-500"]
  const strengthTextColors = ["", "text-rose-400", "text-orange-400", "text-amber-400", "text-emerald-400"]

  const onSubmit = async (data: CreateFacilitatorInput) => {
    if (usernameStatus === "taken" || emailStatus === "taken") {
      toast.error("Please fix validation errors before submitting")
      return
    }

    setIsSubmitting(true)
    const result = await createFacilitatorAction(data)

    if (!result.success) {
      setIsSubmitting(false)
      if (result.fieldErrors) {
        Object.entries(result.fieldErrors).forEach(([field, errors]) => {
          form.setError(field as keyof CreateFacilitatorInput, { message: errors[0] })
        })
      } else {
        toast.error(result.error || "Failed to create account")
      }
      return
    }

    setIsSubmitting(false)
    setIsSuccess(true)

    onCreated({
      id: result.data!.id,
      displayName: result.data!.displayName,
      username: data.username,
      email: data.email,
      role: data.role,
      avatarUrl: null,
      isPremium: false,
      createdAt: new Date(),
      reviewedTasksCount: 0,
    })

    setTimeout(() => {
      setIsSuccess(false)
      form.reset()
      setUsernameStatus("idle")
      setEmailStatus("idle")
    }, 1500)
  }

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur-sm">
      <div className="p-6 pb-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/10 border border-indigo-500/20 flex items-center justify-center">
            <UserPlus className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Create Portal Account</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Add a new reviewer or facilitator team.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 mt-5"></div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 pt-5 space-y-5">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Full Name</label>
          <div className="relative">
            <User className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors", errors.displayName ? "text-rose-400" : "text-muted-foreground/40")} />
            <input 
              {...register("displayName")}
              placeholder="John Doe"
              className={cn(
                "w-full pl-10 h-10 bg-white/[0.03] border rounded-xl text-sm transition-all focus:outline-none focus:ring-1",
                errors.displayName ? "border-rose-500/20 focus:ring-rose-500/20 focus:border-rose-500/40" : "border-white/10 focus:ring-indigo-500/20 focus:border-indigo-500/50"
              )}
            />
          </div>
          {errors.displayName && <p className="text-[10px] text-rose-400 ml-1">{errors.displayName.message}</p>}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Email Address</label>
          <div className="relative">
            <Mail className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors", errors.email ? "text-rose-400" : "text-muted-foreground/40")} />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
              {emailStatus === "checking" && <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />}
              {emailStatus === "available" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
              {emailStatus === "taken" && <XCircle className="w-4 h-4 text-rose-400" />}
            </div>
            <input 
              {...register("email")}
              placeholder="john@example.com"
              className={cn(
                "w-full pl-10 pr-10 h-10 bg-white/[0.03] border rounded-xl text-sm transition-all focus:outline-none focus:ring-1",
                errors.email ? "border-rose-500/20 focus:ring-rose-500/20 focus:border-rose-500/40" : "border-white/10 focus:ring-indigo-500/20 focus:border-indigo-500/50"
              )}
            />
          </div>
          {emailStatus === "available" && !errors.email && <p className="text-[10px] text-emerald-400 ml-1">✓ Email is available</p>}
          {emailStatus === "taken" && !errors.email && <p className="text-[10px] text-rose-400 ml-1">✗ Email already registered</p>}
          {errors.email && <p className="text-[10px] text-rose-400 ml-1">{errors.email.message}</p>}
        </div>

        {/* Username */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Username</label>
          <div className="relative">
            <AtSign className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors", errors.username ? "text-rose-400" : "text-muted-foreground/40")} />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
              {usernameStatus === "checking" && <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />}
              {usernameStatus === "available" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
              {usernameStatus === "taken" && <XCircle className="w-4 h-4 text-rose-400" />}
            </div>
            <input 
              {...register("username")}
              placeholder="johndoe"
              className={cn(
                "w-full pl-10 pr-10 h-10 bg-white/[0.03] border rounded-xl text-sm transition-all focus:outline-none focus:ring-1",
                errors.username ? "border-rose-500/20 focus:ring-rose-500/20 focus:border-rose-500/40" : "border-white/10 focus:ring-indigo-500/20 focus:border-indigo-500/50"
              )}
            />
          </div>
          <p className="text-[10px] text-muted-foreground/50 ml-1">Letters, numbers, and underscores only</p>
          {usernameStatus === "available" && !errors.username && <p className="text-[10px] text-emerald-400 ml-1">✓ Username is available</p>}
          {usernameStatus === "taken" && !errors.username && <p className="text-[10px] text-rose-400 ml-1">✗ Username already taken</p>}
          {errors.username && <p className="text-[10px] text-rose-400 ml-1">{errors.username.message}</p>}
        </div>

        {/* Role */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Role</label>
          <Select 
            value={roleValue} 
            onValueChange={(val) => setValue("role", val as any, { shouldValidate: true })}
          >
            <SelectTrigger className="h-10 rounded-xl bg-white/[0.03] border-white/10 focus:ring-indigo-500/20 focus:border-indigo-500/50">
              <SelectValue>
                <div className="flex items-center gap-2">
                  <Shield className={cn("w-3.5 h-3.5", roleValue === "FACILITATOR" ? "text-violet-400" : "text-indigo-400")} />
                  <span>{roleValue === "FACILITATOR" ? "Facilitator" : "Reviewer"}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-[#111118] border-white/10 rounded-xl">
              <SelectItem value="REVIEWER" className="focus:bg-white/5 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">Reviewer</span>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">Can review and approve submissions</span>
                </div>
              </SelectItem>
              <SelectItem value="FACILITATOR" className="focus:bg-white/5 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">Facilitator</span>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">Full access including managing accounts</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          {errors.role && <p className="text-[10px] text-rose-400 ml-1">{errors.role.message}</p>}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Password</label>
          <div className="relative">
            <Lock className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors", errors.password ? "text-rose-400" : "text-muted-foreground/40")} />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground/40 hover:text-muted-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <input 
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              className={cn(
                "w-full pl-10 pr-10 h-10 bg-white/[0.03] border rounded-xl text-sm transition-all focus:outline-none focus:ring-1",
                errors.password ? "border-rose-500/20 focus:ring-rose-500/20 focus:border-rose-500/40" : "border-white/10 focus:ring-indigo-500/20 focus:border-indigo-500/50"
              )}
            />
          </div>
          
          {/* Password Strength */}
          <AnimatePresence>
            {passwordValue.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2"
              >
                <div className="flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "h-1 flex-1 rounded-full transition-colors duration-500",
                          i <= pwStrength ? strengthColors[pwStrength] : "bg-white/10"
                        )} 
                      />
                    ))}
                  </div>
                  <span className={cn("text-[10px] font-medium min-w-[40px] text-right", strengthTextColors[pwStrength])}>
                    {strengthLabels[pwStrength]}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {errors.password && <p className="text-[10px] text-rose-400 ml-1">{errors.password.message}</p>}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground ml-1">Confirm Password</label>
          <div className="relative">
            <Lock className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors", errors.confirmPassword ? "text-rose-400" : "text-muted-foreground/40")} />
            <button 
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground/40 hover:text-muted-foreground"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <input 
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              className={cn(
                "w-full pl-10 pr-10 h-10 bg-white/[0.03] border rounded-xl text-sm transition-all focus:outline-none focus:ring-1",
                errors.confirmPassword ? "border-rose-500/20 focus:ring-rose-500/20 focus:border-rose-500/40" : "border-white/10 focus:ring-indigo-500/20 focus:border-indigo-500/50"
              )}
            />
          </div>
          {confirmPasswordValue.length > 0 && passwordValue === confirmPasswordValue && !errors.confirmPassword && (
            <p className="text-[10px] text-emerald-400 ml-1 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Passwords match
            </p>
          )}
          {errors.confirmPassword && <p className="text-[10px] text-rose-400 ml-1">{errors.confirmPassword.message}</p>}
        </div>

        {/* Submit */}
        <button 
          type="submit"
          disabled={isSubmitting || isSuccess}
          className={cn(
            "w-full h-11 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition-all duration-300 relative overflow-hidden",
            isSuccess 
              ? "bg-emerald-600 text-white" 
              : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_12px_rgba(79,70,229,0.3)] hover:scale-[1.01] active:scale-[0.99]"
          )}
        >
          <AnimatePresence mode="wait">
            {isSubmitting ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Account...</span>
              </motion.div>
            ) : isSuccess ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Account Created!</span>
              </motion.div>
            ) : (
              <motion.div 
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </form>
    </div>
  )
}
