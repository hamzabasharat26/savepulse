import { useState } from 'react';
import { Icons } from './Icons';
import { loginUser, verifySecurityAnswer, resetPassword } from './db';
import './AuthPage.css';

export default function AuthPage({ onLogin, onGoToSignup }) {
  const [mode, setMode] = useState('welcome'); // welcome | login | forgot | reset-done
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [forgotForm, setForgotForm] = useState({ email: '', answer: '', newPassword: '', confirmPassword: '' });
  const [forgotStep, setForgotStep] = useState(0); // 0=email, 1=security, 2=new password
  const [showPass, setShowPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ─── Login ────
  const handleLogin = () => {
    setError('');
    if (!loginForm.email.trim()) { setError('Please enter your email'); return; }
    if (!loginForm.password) { setError('Please enter your password'); return; }

    setLoading(true);
    setTimeout(() => {
      const result = loginUser(loginForm.email, loginForm.password);
      setLoading(false);
      if (result.success) {
        onLogin();
      } else {
        setError(result.error);
      }
    }, 400);
  };

  // ─── Forgot Password Steps ────
  const handleForgotNext = () => {
    setError('');

    if (forgotStep === 0) {
      if (!forgotForm.email.trim()) { setError('Please enter your email'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotForm.email)) { setError('Enter a valid email'); return; }
      setForgotStep(1);
    }
    else if (forgotStep === 1) {
      if (!forgotForm.answer.trim()) { setError('Please answer the security question'); return; }
      setLoading(true);
      setTimeout(() => {
        const result = verifySecurityAnswer(forgotForm.email, forgotForm.answer);
        setLoading(false);
        if (result.success) {
          setForgotStep(2);
        } else {
          setError(result.error);
        }
      }, 400);
    }
    else if (forgotStep === 2) {
      if (!forgotForm.newPassword) { setError('Please enter a new password'); return; }
      if (forgotForm.newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
      if (forgotForm.newPassword !== forgotForm.confirmPassword) { setError('Passwords do not match'); return; }
      
      setLoading(true);
      setTimeout(() => {
        const result = resetPassword(forgotForm.email, forgotForm.newPassword);
        setLoading(false);
        if (result.success) {
          setMode('reset-done');
        } else {
          setError(result.error);
        }
      }, 400);
    }
  };

  const goBack = () => {
    setError('');
    if (mode === 'login' || mode === 'forgot' || mode === 'reset-done') {
      setMode('welcome');
      setLoginForm({ email: '', password: '' });
      setForgotForm({ email: '', answer: '', newPassword: '', confirmPassword: '' });
      setForgotStep(0);
      setShowPass(false);
      setShowNewPass(false);
    }
  };

  // ═══ WELCOME SCREEN ═══
  if (mode === 'welcome') {
    return (
      <div className="auth-page">
        <div className="auth-hero">
          <div className="auth-hero-bg" />
          <div className="auth-logo-wrap sp-animate-up">
            <div className="auth-logo">{Icons.pulse(36)}</div>
            <div className="auth-logo-rings">
              <div className="auth-ring auth-ring-1" />
              <div className="auth-ring auth-ring-2" />
              <div className="auth-ring auth-ring-3" />
            </div>
          </div>
          <h1 className="auth-title sp-animate-up" style={{ animationDelay: '.08s' }}>SafePulse</h1>
          <p className="auth-tagline sp-animate-up" style={{ animationDelay: '.15s' }}>Your Emergency Lifeline</p>
          <p className="auth-desc sp-animate-up" style={{ animationDelay: '.22s' }}>
            Every second counts in an emergency. SafePulse gives you a personal emergency ID that anyone can scan to reach your family instantly.
          </p>
        </div>

        <div className="auth-actions sp-animate-up" style={{ animationDelay: '.3s' }}>
          <button className="auth-btn-primary" onClick={() => onGoToSignup()}>
            {Icons.userPlus(18)}
            <span>Create New Account</span>
          </button>
          <button className="auth-btn-secondary" onClick={() => setMode('login')}>
            {Icons.user(18)}
            <span>Already have an account? Login</span>
          </button>
        </div>

        <div className="auth-footer sp-animate-up" style={{ animationDelay: '.4s' }}>
          <div className="auth-features">
            <div className="auth-feature">
              <div className="auth-feature-icon">{Icons.barcode(16)}</div>
              <span>Unique Barcode</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">{Icons.shield(16)}</div>
              <span>Privacy First</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">{Icons.pin(16)}</div>
              <span>GPS Sharing</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══ RESET DONE ═══
  if (mode === 'reset-done') {
    return (
      <div className="auth-page">
        <div className="auth-form-wrap">
          <div className="auth-form-header">
            <div className="auth-success-icon sp-animate-up">{Icons.check(32)}</div>
            <h2 className="sp-animate-up" style={{ animationDelay: '.1s' }}>Password Reset!</h2>
            <p className="sp-animate-up" style={{ animationDelay: '.18s' }}>Your password has been changed successfully. You can now login with your new password.</p>
          </div>
          <button className="auth-btn-primary sp-animate-up" style={{ animationDelay: '.25s' }} onClick={() => { setMode('login'); setLoginForm({ email: forgotForm.email, password: '' }); }}>
            {Icons.user(18)}
            <span>Go to Login</span>
          </button>
        </div>
      </div>
    );
  }

  // ═══ LOGIN SCREEN ═══
  if (mode === 'login') {
    return (
      <div className="auth-page">
        <div className="auth-form-wrap">
          <button className="auth-back-btn" onClick={goBack}>
            {Icons.chevronLeft(18)}
            <span>Back</span>
          </button>

          <div className="auth-form-header">
            <div className="auth-form-logo">{Icons.pulse(22)}</div>
            <h2>Welcome Back</h2>
            <p>Login to your SafePulse account</p>
          </div>

          {error && (
            <div className="auth-error sp-animate-in">
              {Icons.alert(14)}
              <span>{error}</span>
            </div>
          )}

          <div className="auth-fields sp-animate-up">
            <div className="auth-field">
              <label>{Icons.mail(14)} <span>Email Address</span></label>
              <input
                id="login-email"
                type="email"
                placeholder="your.email@gmail.com"
                value={loginForm.email}
                onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label>{Icons.shield(14)} <span>Password</span></label>
              <div className="auth-input-wrap">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={loginForm.password}
                  onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  autoComplete="current-password"
                />
                <button className="auth-eye-btn" onClick={() => setShowPass(!showPass)} type="button">
                  {showPass ? Icons.eyeOff(16) : Icons.eye(16)}
                </button>
              </div>
            </div>
          </div>

          <button className="auth-forgot-link" onClick={() => { setMode('forgot'); setError(''); }}>
            Forgot your password?
          </button>

          <button className="auth-btn-primary" onClick={handleLogin} disabled={loading}>
            {loading ? <span className="auth-spinner" /> : Icons.chevronRight(18)}
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>

          <div className="auth-switch">
            Don't have an account?{' '}
            <button onClick={() => onGoToSignup()}>Sign Up</button>
          </div>
        </div>
      </div>
    );
  }

  // ═══ FORGOT PASSWORD ═══
  if (mode === 'forgot') {
    return (
      <div className="auth-page">
        <div className="auth-form-wrap">
          <button className="auth-back-btn" onClick={() => { if (forgotStep > 0) { setForgotStep(s => s - 1); setError(''); } else goBack(); }}>
            {Icons.chevronLeft(18)}
            <span>Back</span>
          </button>

          <div className="auth-form-header">
            <div className="auth-form-logo">{Icons.shield(22)}</div>
            <h2>{forgotStep === 0 ? 'Reset Password' : forgotStep === 1 ? 'Security Question' : 'New Password'}</h2>
            <p>
              {forgotStep === 0 && 'Enter the email you used to sign up'}
              {forgotStep === 1 && 'Answer your security question to verify identity'}
              {forgotStep === 2 && 'Create a new password for your account'}
            </p>
          </div>

          {/* Progress dots */}
          <div className="forgot-progress">
            {[0, 1, 2].map(i => (
              <div key={i} className={`forgot-dot ${i <= forgotStep ? 'active' : ''} ${i < forgotStep ? 'done' : ''}`} />
            ))}
          </div>

          {error && (
            <div className="auth-error sp-animate-in">
              {Icons.alert(14)}
              <span>{error}</span>
            </div>
          )}

          <div className="auth-fields sp-animate-up" key={forgotStep}>
            {forgotStep === 0 && (
              <div className="auth-field">
                <label>{Icons.mail(14)} <span>Email Address</span></label>
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="your.email@gmail.com"
                  value={forgotForm.email}
                  onChange={e => setForgotForm(f => ({ ...f, email: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleForgotNext()}
                  autoComplete="email"
                />
              </div>
            )}

            {forgotStep === 1 && (
              <div className="auth-field">
                <label>{Icons.shield(14)} <span>What is your birth city?</span></label>
                <input
                  id="forgot-answer"
                  type="text"
                  placeholder="Enter your answer"
                  value={forgotForm.answer}
                  onChange={e => setForgotForm(f => ({ ...f, answer: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleForgotNext()}
                  autoComplete="off"
                />
                <span className="auth-hint">This is the answer you provided during sign up</span>
              </div>
            )}

            {forgotStep === 2 && (
              <>
                <div className="auth-field">
                  <label>{Icons.shield(14)} <span>New Password</span></label>
                  <div className="auth-input-wrap">
                    <input
                      id="forgot-new-pass"
                      type={showNewPass ? 'text' : 'password'}
                      placeholder="Min 6 characters"
                      value={forgotForm.newPassword}
                      onChange={e => setForgotForm(f => ({ ...f, newPassword: e.target.value }))}
                      autoComplete="new-password"
                    />
                    <button className="auth-eye-btn" onClick={() => setShowNewPass(!showNewPass)} type="button">
                      {showNewPass ? Icons.eyeOff(16) : Icons.eye(16)}
                    </button>
                  </div>
                </div>
                <div className="auth-field">
                  <label>{Icons.check(14)} <span>Confirm Password</span></label>
                  <input
                    id="forgot-confirm-pass"
                    type="password"
                    placeholder="Re-enter password"
                    value={forgotForm.confirmPassword}
                    onChange={e => setForgotForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleForgotNext()}
                    autoComplete="new-password"
                  />
                </div>
              </>
            )}
          </div>

          <button className="auth-btn-primary" onClick={handleForgotNext} disabled={loading}>
            {loading ? <span className="auth-spinner" /> : Icons.chevronRight(18)}
            <span>{loading ? 'Verifying...' : forgotStep === 2 ? 'Reset Password' : 'Continue'}</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
