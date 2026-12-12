import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { User, ArrowLeft, Check, X } from 'lucide-react';

export const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    userType: 'patient' as 'patient' | 'staff'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const getPasswordStrengthLabel = (strength: number) => {
    if (strength === 0) return { label: '', color: '' };
    if (strength <= 2) return { label: 'Weak', color: 'text-red-600' };
    if (strength <= 3) return { label: 'Medium', color: 'text-yellow-600' };
    if (strength <= 4) return { label: 'Strong', color: 'text-green-600' };
    return { label: 'Very Strong', color: 'text-green-700' };
  };

  const passwordRequirements = [
    { test: (p: string) => p.length >= 8, label: 'At least 8 characters' },
    { test: (p: string) => /[a-z]/.test(p), label: 'Contains lowercase letter' },
    { test: (p: string) => /[A-Z]/.test(p), label: 'Contains uppercase letter' },
    { test: (p: string) => /[0-9]/.test(p), label: 'Contains number' },
    { test: (p: string) => /[^A-Za-z0-9]/.test(p), label: 'Contains special character (!@#$%^&*)' },
  ];

  const validatePassword = (password: string): string | null => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[a-z]/.test(password)) return 'Password must contain lowercase letter';
    if (!/[A-Z]/.test(password)) return 'Password must contain uppercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain number';
    if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain special character';
    return null;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Simulate registration
    setSuccess(true);
    
    // Auto-login after 2 seconds
    setTimeout(async () => {
      await login(formData.email, formData.password);
      navigate(formData.userType === 'staff' ? '/staff/dashboard' : '/patient/dashboard');
    }, 2000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-700 via-navy-600 to-teal-500 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-navy-800 mb-2">Registration Successful!</h2>
            <p className="text-gray-600 mb-4">
              Welcome, {formData.name}! Your account has been created.
            </p>
            <p className="text-sm text-gray-500">
              Redirecting you to the {formData.userType} portal...
            </p>
            <div className="mt-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy-700 mx-auto"></div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-700 via-navy-600 to-teal-500 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <Link to="/login" className="inline-flex items-center gap-2 text-navy-700 hover:text-navy-800 mb-6">
          <ArrowLeft size={20} />
          <span className="font-medium">Back to login</span>
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-navy-800 mb-2">Create Account</h1>
          <p className="text-gray-600">Join our clinic management system</p>
        </div>

        {/* User Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            I am registering as:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, userType: 'patient' }))}
              className={`p-4 border-2 rounded-lg transition-all ${
                formData.userType === 'patient'
                  ? 'border-navy-700 bg-navy-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <User className={`mx-auto mb-2 ${formData.userType === 'patient' ? 'text-navy-700' : 'text-gray-500'}`} size={24} />
              <span className={`font-medium ${formData.userType === 'patient' ? 'text-navy-700' : 'text-gray-700'}`}>
                Patient
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, userType: 'staff' }))}
              className={`p-4 border-2 rounded-lg transition-all ${
                formData.userType === 'staff'
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <User className={`mx-auto mb-2 ${formData.userType === 'staff' ? 'text-teal-600' : 'text-gray-500'}`} size={24} />
              <span className={`font-medium ${formData.userType === 'staff' ? 'text-teal-700' : 'text-gray-700'}`}>
                Staff
              </span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            name="name"
            type="text"
            placeholder="John Doe"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="email@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <Input
            label="Phone Number"
            name="phone"
            type="tel"
            placeholder="(555) 123-4567"
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            value={formData.password}
            onChange={handleChange}
            onFocus={() => setShowPasswordRequirements(true)}
            error={errors.password}
          />

          {showPasswordRequirements && formData.password && (
            <div className="mt-2 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Password Strength:</span>
                <span className={`text-sm font-semibold ${getPasswordStrengthLabel(getPasswordStrength(formData.password)).color}`}>
                  {getPasswordStrengthLabel(getPasswordStrength(formData.password)).label}
                </span>
              </div>
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      i < getPasswordStrength(formData.password)
                        ? getPasswordStrength(formData.password) <= 2 ? 'bg-red-500' :
                          getPasswordStrength(formData.password) <= 3 ? 'bg-yellow-500' : 'bg-green-500'
                        : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
              <div className="space-y-1">
                {passwordRequirements.map((req, idx) => {
                  const passed = req.test(formData.password);
                  return (
                    <div key={idx} className="flex items-center gap-2 text-xs">
                      {passed ? (
                        <Check size={14} className="text-green-600" />
                      ) : (
                        <X size={14} className="text-gray-400" />
                      )}
                      <span className={passed ? 'text-green-700' : 'text-gray-600'}>
                        {req.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />

          <div className="pt-2">
            <Button type="submit" className="w-full">
              Create Account
            </Button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-navy-700 hover:text-navy-800 font-medium">
              Sign in
            </Link>
          </p>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-800">
            <strong>Demo Note:</strong> This is a demonstration. No real account will be created. 
            All data is stored locally in your browser.
          </p>
        </div>
      </Card>
    </div>
  );
};
