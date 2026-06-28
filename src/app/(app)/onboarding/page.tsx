'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { PROFESSIONS, SKILL_CATEGORIES, LOOKING_FOR_OPTIONS } from '@/lib/types';
import type { Skill } from '@/lib/types';
import './onboarding.css';

type Step = 1 | 2 | 3 | 4;

export default function OnboardingPage() {
  const { user } = useUser();
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);

  // Form state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [age, setAge] = useState('');
  const [bio, setBio] = useState('');
  const [profession, setProfession] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [lookingFor, setLookingFor] = useState('collaboration');
  const [experienceYears, setExperienceYears] = useState('');
  const [location, setLocation] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    const fetchSkills = async () => {
      const { data } = await supabase.from('skills').select('*').order('category');
      if (data) setAllSkills(data);
    };
    fetchSkills();
  }, []);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setUsername(user.username || '');
      if (user.imageUrl) setAvatarPreview(user.imageUrl);
    }
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId)
        ? prev.filter((id) => id !== skillId)
        : [...prev, skillId]
    );
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);

    try {
      let avatarUrl = avatarPreview;

      // Upload avatar if new file selected
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile, { upsert: true });

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);
          avatarUrl = urlData.publicUrl;
        }
      }

      // Create profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .upsert(
          {
            clerk_id: user.id,
            full_name: fullName,
            username: username || null,
            email: user.primaryEmailAddress?.emailAddress || null,
            avatar_url: avatarUrl,
            bio,
            age: age ? parseInt(age) : null,
            profession,
            experience_years: experienceYears ? parseInt(experienceYears) : 0,
            location: location || null,
            github_url: githubUrl || null,
            linkedin_url: linkedinUrl || null,
            portfolio_url: portfolioUrl || null,
            looking_for: lookingFor,
            is_onboarded: true,
          },
          { onConflict: 'clerk_id' }
        )
        .select()
        .single();

      if (profileError) throw profileError;

      // Save skills
      if (profile && selectedSkills.length > 0) {
        const skillEntries = selectedSkills.map((skillId) => ({
          profile_id: profile.id,
          skill_id: skillId,
        }));
        await supabase.from('profile_skills').upsert(skillEntries, {
          onConflict: 'profile_id,skill_id',
        });
      }

      router.push('/discover');
    } catch (error) {
      console.error('Onboarding error:', error);
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return fullName.trim().length > 0;
      case 2:
        return profession.length > 0;
      case 3:
        return selectedSkills.length >= 1;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const skillsByCategory = SKILL_CATEGORIES.map((cat) => ({
    ...cat,
    skills: allSkills.filter((s) => s.category === cat.key),
  }));

  return (
    <div className="onboarding">
      <div className="onboarding-bg">
        <div className="auth-glow auth-glow-1" />
        <div className="auth-glow auth-glow-2" />
      </div>

      <div className="onboarding-container">
        {/* Progress */}
        <div className="onboarding-progress">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`progress-step ${step >= s ? 'active' : ''} ${step === s ? 'current' : ''}`}
            >
              <div className="progress-dot">{step > s ? '✓' : s}</div>
              <span className="progress-label">
                {s === 1 && 'Profile'}
                {s === 2 && 'Profession'}
                {s === 3 && 'Skills'}
                {s === 4 && 'Finish'}
              </span>
            </div>
          ))}
          <div className="progress-line">
            <div className="progress-fill" style={{ width: `${((step - 1) / 3) * 100}%` }} />
          </div>
        </div>

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="onboarding-step animate-fade-in-up">
            <h2>Let&apos;s set up your profile</h2>
            <p className="step-desc">Tell us about yourself</p>

            <div className="avatar-upload" onClick={() => document.getElementById('avatar-input')?.click()}>
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="avatar-preview" />
              ) : (
                <div className="avatar-placeholder-upload">
                  <span>📸</span>
                  <span>Add Photo</span>
                </div>
              )}
              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                style={{ display: 'none' }}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="johndoe"
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="25"
                  min="18"
                  max="100"
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell other developers about yourself..."
                rows={3}
              />
            </div>
          </div>
        )}

        {/* Step 2: Profession */}
        {step === 2 && (
          <div className="onboarding-step animate-fade-in-up">
            <h2>What do you do?</h2>
            <p className="step-desc">Select your primary role</p>

            <div className="profession-grid">
              {PROFESSIONS.map((prof) => (
                <button
                  key={prof}
                  className={`profession-card ${profession === prof ? 'selected' : ''}`}
                  onClick={() => setProfession(prof)}
                >
                  <span className="profession-icon">
                    {prof.includes('Frontend') && '🎨'}
                    {prof.includes('Backend') && '⚙️'}
                    {prof.includes('Full Stack') && '🔮'}
                    {prof.includes('Mobile') && '📱'}
                    {prof.includes('DevOps') && '🐳'}
                    {prof.includes('Data') && '📊'}
                    {prof.includes('ML') && '🤖'}
                    {prof.includes('Cloud') && '☁️'}
                    {prof.includes('UI/UX') && '✨'}
                    {prof.includes('Security') && '🔒'}
                    {prof.includes('Blockchain') && '⛓️'}
                    {prof.includes('Game') && '🎮'}
                    {prof.includes('QA') && '✅'}
                    {prof.includes('SEO') && '🔍'}
                  </span>
                  <span className="profession-label">{prof}</span>
                </button>
              ))}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Years of Experience</label>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="3"
                  min="0"
                  max="50"
                />
              </div>
              <div className="form-group">
                <label>Looking For</label>
                <div className="looking-for-grid">
                  {LOOKING_FOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      className={`looking-for-card ${lookingFor === opt.value ? 'selected' : ''}`}
                      onClick={() => setLookingFor(opt.value)}
                    >
                      <span>{opt.label}</span>
                      <span className="looking-for-desc">{opt.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Skills */}
        {step === 3 && (
          <div className="onboarding-step animate-fade-in-up">
            <h2>Select your skills</h2>
            <p className="step-desc">
              Choose the technologies you work with ({selectedSkills.length} selected)
            </p>

            <div className="skills-categories">
              {skillsByCategory.map((cat) => (
                <div key={cat.key} className="skill-category">
                  <h4 className="skill-category-label" style={{ color: cat.color }}>
                    {cat.label}
                  </h4>
                  <div className="skill-tags">
                    {cat.skills.map((skill) => (
                      <button
                        key={skill.id}
                        className={`skill-tag clickable ${selectedSkills.includes(skill.id) ? 'selected' : ''}`}
                        onClick={() => toggleSkill(skill.id)}
                      >
                        <span>{skill.icon}</span>
                        <span>{skill.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Links & Finish */}
        {step === 4 && (
          <div className="onboarding-step animate-fade-in-up">
            <h2>Almost there! 🎉</h2>
            <p className="step-desc">Add your links (optional)</p>

            <div className="form-grid">
              <div className="form-group">
                <label>🔗 GitHub</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                />
              </div>
              <div className="form-group">
                <label>💼 LinkedIn</label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div className="form-group">
                <label>🌐 Portfolio</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yoursite.com"
                />
              </div>
            </div>

            <div className="onboarding-summary glass-card">
              <h4>Your Profile Summary</h4>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Name</span>
                  <span className="summary-value">{fullName}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Profession</span>
                  <span className="summary-value">{profession}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Skills</span>
                  <span className="summary-value">{selectedSkills.length} selected</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Looking For</span>
                  <span className="summary-value">{lookingFor}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="onboarding-nav">
          {step > 1 && (
            <button className="btn btn-secondary" onClick={() => setStep((s) => (s - 1) as Step)}>
              ← Back
            </button>
          )}
          <div style={{ flex: 1 }} />
          {step < 4 ? (
            <button
              className="btn btn-primary"
              onClick={() => setStep((s) => (s + 1) as Step)}
              disabled={!canProceed()}
            >
              Continue →
            </button>
          ) : (
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 20, height: 20 }} /> Saving...
                </>
              ) : (
                'Launch My Profile 🚀'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
