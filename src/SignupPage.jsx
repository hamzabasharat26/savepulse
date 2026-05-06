import { useState } from 'react';
import { Icons } from './Icons';
import './SignupPage.css';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const STEPS = [
  { id: 'personal', title: 'Personal Info', subtitle: 'Tell us about yourself' },
  { id: 'medical', title: 'Medical Details', subtitle: 'Critical health information' },
  { id: 'emergency', title: 'Emergency Contacts', subtitle: 'Who should we call?' },
];

export default function SignupPage({ onComplete, onGoToLogin }) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    securityAnswer: '',
    bloodGroup: '',
    medicalNote: '',
    emergencyContacts: [
      { relation: '', name: '', phone: '', email: '' },
    ],
  });

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const setContact = (idx, key, val) => {
    setForm(f => {
      const contacts = [...f.emergencyContacts];
      contacts[idx] = { ...contacts[idx], [key]: val };
      return { ...f, emergencyContacts: contacts };
    });
    setErrors(e => ({ ...e, [`c${idx}_${key}`]: '' }));
  };

  const addContact = () => {
    if (form.emergencyContacts.length < 4) {
      setForm(f => ({
        ...f,
        emergencyContacts: [...f.emergencyContacts, { relation: '', name: '', phone: '', email: '' }],
      }));
    }
  };

  const removeContact = (idx) => {
    if (form.emergencyContacts.length > 1) {
      setForm(f => ({
        ...f,
        emergencyContacts: f.emergencyContacts.filter((_, i) => i !== idx),
      }));
    }
  };

  const validateStep = () => {
    const e = {};
    
    if (step === 0) {
      if (!form.name.trim()) e.name = 'Full name is required';
      if (!form.email.trim()) e.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
      if (!form.phone.trim()) e.phone = 'Phone number is required';
      if (!form.password) e.password = 'Password is required';
      else if (form.password.length < 6) e.password = 'Minimum 6 characters';
      if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
      if (!form.securityAnswer.trim()) e.securityAnswer = 'Security answer is required';
    }
    
    if (step === 1) {
      if (!form.bloodGroup) e.bloodGroup = 'Select your blood group';
    }
    
    if (step === 2) {
      form.emergencyContacts.forEach((c, i) => {
        if (!c.name.trim()) e[`c${i}_name`] = 'Contact name required';
        if (!c.phone.trim()) e[`c${i}_phone`] = 'Contact phone required';
        if (!c.relation.trim()) e[`c${i}_relation`] = 'Relation required';
      });
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < 2) {
      setStep(s => s + 1);
    } else {
      onComplete(form);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  return (
    <div className="signup">
      {/* Header */}
      <div className="signup-header">
        <div className="signup-header-bg" />
        <div className="signup-brand">
          <div className="signup-logo">
            {Icons.pulse(26)}
          </div>
          <div className="signup-brand-text">
            <h1>SafePulse</h1>
            <p>Your Emergency Lifeline</p>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="signup-progress">
        {STEPS.map((s, i) => (
          <div key={s.id} className={`progress-step ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <div className="progress-dot">
              {i < step ? Icons.check(12) : <span>{i + 1}</span>}
            </div>
            <span className="progress-label">{s.title}</span>
          </div>
        ))}
        <div className="progress-line">
          <div className="progress-fill" style={{ width: `${(step / 2) * 100}%` }} />
        </div>
      </div>

      {/* Step Header */}
      <div className="step-header">
        <h2>{STEPS[step].title}</h2>
        <p>{STEPS[step].subtitle}</p>
      </div>

      {/* Step Content */}
      <div className="step-content" key={step}>

        {/* ─── Step 0: Personal Info ─── */}
        {step === 0 && (
          <div className="form-fields sp-animate-up">
            <div className="field-group">
              <label className="field-label">
                {Icons.user(14)}
                <span>Full Name</span>
              </label>
              <input
                id="signup-name"
                type="text"
                className={`field-input ${errors.name ? 'error' : ''}`}
                placeholder="Enter your full name"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                autoComplete="name"
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="field-group">
              <label className="field-label">
                {Icons.mail(14)}
                <span>Email Address</span>
              </label>
              <input
                id="signup-email"
                type="email"
                className={`field-input ${errors.email ? 'error' : ''}`}
                placeholder="your.email@gmail.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                autoComplete="email"
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="field-group">
              <label className="field-label">
                {Icons.phone(14)}
                <span>Phone Number</span>
              </label>
              <input
                id="signup-phone"
                type="tel"
                className={`field-input ${errors.phone ? 'error' : ''}`}
                placeholder="+92 300 1234567"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                autoComplete="tel"
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className="field-group">
              <label className="field-label">
                {Icons.shield(14)}
                <span>Password</span>
              </label>
              <div className="field-input-wrap">
                <input
                  id="signup-password"
                  type={showPass ? 'text' : 'password'}
                  className={`field-input ${errors.password ? 'error' : ''}`}
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" className="field-eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? Icons.eyeOff(15) : Icons.eye(15)}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="field-group">
              <label className="field-label">
                {Icons.check(14)}
                <span>Confirm Password</span>
              </label>
              <input
                id="signup-confirm-password"
                type="password"
                className={`field-input ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={e => set('confirmPassword', e.target.value)}
                autoComplete="new-password"
              />
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>

            <div className="field-group">
              <label className="field-label">
                {Icons.shield(14)}
                <span>Security Question</span>
              </label>
              <div className="security-q-label">What is your birth city?</div>
              <input
                id="signup-security"
                type="text"
                className={`field-input ${errors.securityAnswer ? 'error' : ''}`}
                placeholder="Enter your birth city"
                value={form.securityAnswer}
                onChange={e => set('securityAnswer', e.target.value)}
                autoComplete="off"
              />
              {errors.securityAnswer && <span className="field-error">{errors.securityAnswer}</span>}
              <span className="field-hint">Used to reset your password if forgotten</span>
            </div>
          </div>
        )}

        {/* ─── Step 1: Medical Details ─── */}
        {step === 1 && (
          <div className="form-fields sp-animate-up">
            <div className="field-group">
              <label className="field-label">
                {Icons.droplet(14)}
                <span>Blood Group</span>
              </label>
              <div className="blood-grid">
                {BLOOD_GROUPS.map(bg => (
                  <button
                    key={bg}
                    type="button"
                    className={`blood-option ${form.bloodGroup === bg ? 'selected' : ''}`}
                    onClick={() => set('bloodGroup', bg)}
                  >
                    <span className="blood-icon">🩸</span>
                    <span className="blood-type">{bg}</span>
                  </button>
                ))}
              </div>
              {errors.bloodGroup && <span className="field-error">{errors.bloodGroup}</span>}
            </div>

            <div className="field-group">
              <label className="field-label">
                {Icons.clipboard(14)}
                <span>Medical Notes <span className="optional">(Optional)</span></span>
              </label>
              <textarea
                id="signup-medical"
                className="field-textarea"
                placeholder="Allergies, conditions, medications..."
                value={form.medicalNote}
                onChange={e => set('medicalNote', e.target.value)}
                rows={3}
              />
              <span className="field-hint">This info is shown to people who scan your code during emergencies</span>
            </div>
          </div>
        )}

        {/* ─── Step 2: Emergency Contacts ─── */}
        {step === 2 && (
          <div className="form-fields sp-animate-up">
            {form.emergencyContacts.map((contact, idx) => (
              <div className="contact-form-card" key={idx}>
                <div className="contact-form-header">
                  <span className="contact-number">Contact {idx + 1}</span>
                  {form.emergencyContacts.length > 1 && (
                    <button
                      type="button"
                      className="contact-remove"
                      onClick={() => removeContact(idx)}
                    >
                      {Icons.trash(14)}
                    </button>
                  )}
                </div>

                <div className="contact-form-fields">
                  <div className="field-row">
                    <div className="field-group field-half">
                      <label className="field-label-sm">Relation</label>
                      <select
                        className={`field-select ${errors[`c${idx}_relation`] ? 'error' : ''}`}
                        value={contact.relation}
                        onChange={e => setContact(idx, 'relation', e.target.value)}
                      >
                        <option value="">Select</option>
                        <option value="Mother">Mother</option>
                        <option value="Father">Father</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Guardian">Guardian</option>
                        <option value="Friend">Friend</option>
                        <option value="Doctor">Doctor</option>
                        <option value="Other">Other</option>
                      </select>
                      {errors[`c${idx}_relation`] && <span className="field-error">{errors[`c${idx}_relation`]}</span>}
                    </div>
                    <div className="field-group field-half">
                      <label className="field-label-sm">Name</label>
                      <input
                        type="text"
                        className={`field-input ${errors[`c${idx}_name`] ? 'error' : ''}`}
                        placeholder="Contact name"
                        value={contact.name}
                        onChange={e => setContact(idx, 'name', e.target.value)}
                      />
                      {errors[`c${idx}_name`] && <span className="field-error">{errors[`c${idx}_name`]}</span>}
                    </div>
                  </div>

                  <div className="field-group">
                    <label className="field-label-sm">Phone Number</label>
                    <input
                      type="tel"
                      className={`field-input ${errors[`c${idx}_phone`] ? 'error' : ''}`}
                      placeholder="+92 300 1234567"
                      value={contact.phone}
                      onChange={e => setContact(idx, 'phone', e.target.value)}
                    />
                    {errors[`c${idx}_phone`] && <span className="field-error">{errors[`c${idx}_phone`]}</span>}
                  </div>

                  <div className="field-group">
                    <label className="field-label-sm">Email <span className="optional">(Optional)</span></label>
                    <input
                      type="email"
                      className="field-input"
                      placeholder="contact@email.com"
                      value={contact.email}
                      onChange={e => setContact(idx, 'email', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}

            {form.emergencyContacts.length < 4 && (
              <button type="button" className="add-contact-btn" onClick={addContact}>
                {Icons.plus(16)}
                <span>Add Another Contact</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="step-actions">
        {step > 0 && (
          <button type="button" className="btn-back" onClick={handleBack}>
            {Icons.chevronLeft(16)}
            <span>Back</span>
          </button>
        )}
        <button
          type="button"
          className="btn-next"
          onClick={handleNext}
        >
          <span>{step === 2 ? 'Create My SafePulse ID' : 'Continue'}</span>
          {step < 2 ? Icons.chevronRight(16) : Icons.shieldCheck(16)}
        </button>
      </div>

      {/* Footer */}
      <div className="signup-footer">
        <p>Your data is stored securely on your device</p>
      </div>

      {onGoToLogin && (
        <div className="signup-login-link">
          Already have an account?{' '}
          <button onClick={onGoToLogin}>Login</button>
        </div>
      )}
    </div>
  );
}
