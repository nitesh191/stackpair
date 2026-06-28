import { SignIn } from '@clerk/nextjs';
import '@/styles/auth.css';

export default function SignInPage() {
  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-glow auth-glow-1" />
        <div className="auth-glow auth-glow-2" />
      </div>
      <div className="auth-container">
        <div className="auth-header">
          <span className="auth-logo">⚡</span>
          <h1>Welcome back to <span className="gradient-text">StackPair</span></h1>
          <p>Sign in to continue discovering developers</p>
        </div>
        <SignIn
          fallbackRedirectUrl="/discover"
        />
      </div>
    </div>
  );
}
