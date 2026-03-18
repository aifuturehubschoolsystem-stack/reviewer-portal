import { notFound } from "next/navigation";
import { requireReviewerSession } from "@/lib/auth";
import { getStudentDetail } from "@/actions/review";
import StudentDetailClient from "./_components/StudentDetailClient";

interface PageProps {
  params: Promise<{ userId: string }>;
}

export default async function StudentDetailPage({ params }: PageProps) {
  const { userId } = await params;
  await requireReviewerSession();

  const result = await getStudentDetail(userId);

  if (!result.success || !result.data) {
    notFound();
  }

  return (
    <StudentDetailClient
      student={result.data.student}
      initialSubmissions={result.data.submissions}
      attendance={result.data.attendance}
    />
  );
}
