import { SignUp } from '@clerk/nextjs';
import '@/styles/auth.css';

export default function SignUpPage() {
  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-glow auth-glow-1" />
        <div className="auth-glow auth-glow-2" />
      </div>
      <div className="auth-container">
        <div className="auth-header">
          <span className="auth-logo">⚡</span>
          <h1>Join <span className="gradient-text">StackPair</span></h1>
          <p>Create your account and start connecting with developers</p>
        </div>
        <SignUp
          fallbackRedirectUrl="/onboarding"
        />
      </div>
    </div>
  );
}
