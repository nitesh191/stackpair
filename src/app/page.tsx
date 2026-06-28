import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import './page.css';

export default async function HomePage() {
  const { userId } = await auth();
  if (userId) redirect('/discover');

  return (
    <div className="landing">
      {/* Floating particles */}
      <div className="particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${3 + Math.random() * 4}s`,
          }} />
        ))}
      </div>

      {/* Nav */}
      <header className="landing-header">
        <div className="container landing-header-inner">
          <div className="navbar-brand">
            <span className="navbar-logo">⚡</span>
            <span className="navbar-title">Stack<span className="gradient-text">Pair</span></span>
          </div>
          <div className="landing-header-actions">
            <Link href="/sign-in" className="btn btn-ghost">Sign In</Link>
            <Link href="/sign-up" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-badge animate-fade-in-down">
            <span className="hero-badge-dot" />
            The dev network you&apos;ve been waiting for
          </div>
          <h1 className="hero-title animate-fade-in-up stagger-1">
            Find Your <span className="gradient-text">Dev Match</span>
          </h1>
          <p className="hero-subtitle animate-fade-in-up stagger-2">
            Swipe through developer profiles, connect with devs who share your stack,
            and build something amazing together.
          </p>
          <div className="hero-actions animate-fade-in-up stagger-3">
            <Link href="/sign-up" className="btn btn-primary btn-lg">
              Start Swiping ⚡
            </Link>
            <Link href="/sign-in" className="btn btn-secondary btn-lg">
              I have an account
            </Link>
          </div>

          {/* Floating cards preview */}
          <div className="hero-preview animate-fade-in-up stagger-4">
            <div className="preview-card preview-card-1">
              <div className="preview-avatar">👩‍💻</div>
              <div className="preview-name">Sarah Chen</div>
              <div className="preview-role">Full Stack Developer</div>
              <div className="preview-skills">
                <span className="skill-tag">React</span>
                <span className="skill-tag">Node.js</span>
                <span className="skill-tag">TypeScript</span>
              </div>
            </div>
            <div className="preview-card preview-card-2">
              <div className="preview-avatar">👨‍💻</div>
              <div className="preview-name">Alex Rivera</div>
              <div className="preview-role">ML Engineer</div>
              <div className="preview-skills">
                <span className="skill-tag">Python</span>
                <span className="skill-tag">PyTorch</span>
                <span className="skill-tag">TensorFlow</span>
              </div>
            </div>
            <div className="preview-card preview-card-3">
              <div className="preview-avatar">🧑‍💻</div>
              <div className="preview-name">Jordan Lee</div>
              <div className="preview-role">DevOps Engineer</div>
              <div className="preview-skills">
                <span className="skill-tag">Docker</span>
                <span className="skill-tag">K8s</span>
                <span className="skill-tag">AWS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card glass-card animate-fade-in-up stagger-1">
              <div className="stat-number gradient-text">10K+</div>
              <div className="stat-label">Developers</div>
            </div>
            <div className="stat-card glass-card animate-fade-in-up stagger-2">
              <div className="stat-number gradient-text">50+</div>
              <div className="stat-label">Tech Skills</div>
            </div>
            <div className="stat-card glass-card animate-fade-in-up stagger-3">
              <div className="stat-number gradient-text">5K+</div>
              <div className="stat-label">Connections Made</div>
            </div>
            <div className="stat-card glass-card animate-fade-in-up stagger-4">
              <div className="stat-number gradient-text">100+</div>
              <div className="stat-label">Projects Born</div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="container">
          <h2 className="section-title">
            How <span className="gradient-text">StackPair</span> Works
          </h2>
          <div className="steps-grid">
            <div className="step-card glass-card animate-fade-in-up stagger-1">
              <div className="step-number">01</div>
              <div className="step-icon">🚀</div>
              <h3>Create Your Profile</h3>
              <p>Showcase your tech stack, skills, and what you&apos;re looking for in a dev partner.</p>
            </div>
            <div className="step-card glass-card animate-fade-in-up stagger-2">
              <div className="step-number">02</div>
              <div className="step-icon">👆</div>
              <h3>Swipe & Discover</h3>
              <p>Browse developer cards. Swipe right to connect, left to pass. Simple as that.</p>
            </div>
            <div className="step-card glass-card animate-fade-in-up stagger-3">
              <div className="step-number">03</div>
              <div className="step-icon">🤝</div>
              <h3>Connect & Build</h3>
              <p>When they accept your request, you&apos;re connected. Start collaborating!</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card glass-card">
            <h2>Ready to find your <span className="gradient-text">stack mate</span>?</h2>
            <p>Join thousands of developers already connecting on StackPair.</p>
            <Link href="/sign-up" className="btn btn-primary btn-lg">
              Get Started — It&apos;s Free ⚡
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container landing-footer-inner">
          <div className="navbar-brand">
            <span className="navbar-logo">⚡</span>
            <span className="navbar-title">Stack<span className="gradient-text">Pair</span></span>
          </div>
          <p className="footer-text">© 2025 StackPair. Built with 💜 for developers.</p>
        </div>
      </footer>
    </div>
  );
}
