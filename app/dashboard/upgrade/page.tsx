import { requireReviewerSession } from "@/lib/auth"
import { getTrialOverview } from "@/actions/upgrade"
import UpgradePageClient from "./_components/UpgradePageClient"

export default async function UpgradePage() {
  await requireReviewerSession()
  
  const overviewResult = await getTrialOverview()
  const overview = overviewResult.data ?? {
    trialActive: [],
    trialExpired: [],
    premium: [],
    noTrial: [],
  }
  
  return <UpgradePageClient initialOverview={overview} />
}
