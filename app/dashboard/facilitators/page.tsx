import { requireReviewerSession } from "@/lib/auth"
import { getFacilitators } from "@/actions/facilitators"
import FacilitatorsPageClient from "./_components/FacilitatorsPageClient"

export default async function FacilitatorsPage() {
  const session = await requireReviewerSession()
  
  const result = await getFacilitators()
  const facilitators = result.data ?? []
  
  return (
    <FacilitatorsPageClient
      initialFacilitators={facilitators}
      currentUserId={session.userId}
    />
  )
}
