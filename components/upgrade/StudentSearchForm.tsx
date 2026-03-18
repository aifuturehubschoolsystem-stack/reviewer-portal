"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Crown, Mail, Search, AlertCircle, X, Loader2 } from "lucide-react"
import { findStudentByEmail } from "@/actions/upgrade"
import type { StudentWithStats } from "@/types"

interface StudentSearchFormProps {
  onStudentFound: (student: StudentWithStats) => void
  onClear: () => void
}

export default function StudentSearchForm({ 
  onStudentFound, 
  onClear 
}: StudentSearchFormProps) {
  const [email, setEmail] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  async function handleSearch() {
    if (!email.trim() || isSearching) return
    setIsSearching(true)
    setError(null)
    setFieldError(null)
    setHasSearched(true)
    
    try {
      const result = await findStudentByEmail(email)
      setIsSearching(false)
      
      if (!result.success) {
        if (result.fieldErrors?.email) {
          setFieldError(result.fieldErrors.email[0])
        } else {
          setError(result.error || "Student not found")
        }
        onClear()
        return
      }
      
      onStudentFound(result.data!)
    } catch (err) {
      setIsSearching(false)
      setError("An unexpected error occurred. Please try again.")
      onClear()
    }
  }

  const handleClear = () => {
    setEmail("")
    setError(null)
    setFieldError(null)
    setHasSearched(false)
    onClear()
  }

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 h-fit backdrop-blur-xl">
      <div className="mb-4 w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/15 to-amber-500/5 border border-amber-500/20 flex items-center justify-center">
        <Crown className="w-5 h-5 text-amber-400" />
      </div>
      
      <h2 className="text-lg font-semibold text-foreground">Upgrade to Premium</h2>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
        Find a student by their email address and grant them full premium access to the program.
      </p>

      <div className="border-t border-white/5 my-5" />

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
              Student Email
            </label>
            {email.length > 0 && !isSearching && (
              <button 
                onClick={handleClear}
                className="text-[10px] text-muted-foreground/50 hover:text-muted-foreground transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          
          <div className="relative">
            <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200 ${
              fieldError ? 'text-rose-400' : 'text-muted-foreground/50'
            }`} />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                const val = e.target.value
                setEmail(val)
                setFieldError(null)
                setError(null)
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="student@example.com"
              className={`w-full pl-10 h-11 bg-white/[0.03] border rounded-xl text-sm text-foreground transition-all duration-200 focus:outline-none placeholder:text-muted-foreground/40 ${
                fieldError 
                  ? 'border-rose-500/40' 
                  : 'border-white/10 focus:border-amber-500/40'
              }`}
              autoComplete="off"
            />
          </div>

          <AnimatePresence>
            {fieldError && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-1.5 mt-1.5 text-rose-400 text-xs">
                  <AlertCircle className="w-3 h-3" />
                  <span>{fieldError}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={handleSearch}
          disabled={isSearching}
          className={`w-full h-11 rounded-xl flex items-center justify-center gap-2 transition-all duration-150 ${
            !email.trim() 
              ? 'bg-white/5 text-muted-foreground cursor-default'
              : isSearching
                ? 'bg-amber-500/70 cursor-not-allowed text-white'
                : 'bg-amber-500/90 hover:bg-amber-500 text-white font-semibold hover:scale-[1.01] active:scale-[0.99]'
          }`}
        >
          {isSearching ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Searching...</span>
            </>
          ) : !email.trim() ? (
            <>
              <Search className="w-4 h-4" />
              <span>Enter email to search</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Find Student</span>
            </>
          )}
        </button>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-rose-500/5 border border-rose-500/15 rounded-xl p-4 mt-4 flex items-start gap-3"
            >
              <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-rose-400 text-sm font-medium">Not Found</p>
                <p className="text-rose-300/80 text-xs mt-1 leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6">
        <div className="text-xs font-medium text-muted-foreground/60 uppercase tracking-wider mb-3">
          How it works
        </div>
        <div className="space-y-3">
          {[
            "Search for the student using their registered email address",
            "Review their trial status and submission progress",
            "Click Upgrade to grant immediate premium access"
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-amber-500/15 border border-amber-500/20 flex items-center justify-center shrink-0">
                <span className="text-amber-400 text-[10px] font-bold">{i + 1}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
