import BrandingPanel from "./_components/BrandingPanel";
import LoginForm from "./_components/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const errorParam = params?.error === "access_denied" ? "ACCESS_DENIED" : undefined;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Left: Branding (hidden on mobile) */}
      <BrandingPanel />

      {/* Right: Login Form */}
      <LoginForm initialError={errorParam} />
    </div>
  );
}
