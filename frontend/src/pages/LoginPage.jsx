import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { loginUser } from '../api/authService';

import Card, { CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Label from '../components/ui/Label';
import Icon from '../components/ui/Icon';
import { useToast } from '../components/ui/ToastProvider';

const LoginPage = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await loginUser(phoneNumber, password);
      login(data.user, data.token);

      if (data.user.role === 'Owner') {
        toast.success(`Welcome back, ${data.user.name || 'there'}.`);
        navigate('/owner-dashboard');
      } else if (data.user.role === 'Manager') {
        toast.success(`Welcome back, ${data.user.name || 'there'}.`);
        navigate('/manager-dashboard');
      } else if (data.user.role === 'Employee') {
        toast.success(`Welcome back, ${data.user.name || 'there'}.`);
        navigate('/employee-dashboard');
      } else {
        logout?.();
        toast.error('Account role is not recognized. Please contact support.');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please check credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Left hero panel — hidden on mobile */}
      <div className="hidden lg:flex relative w-1/2 bg-gradient-to-br from-brand-700 to-brand-900 text-white overflow-hidden">
        {/* Decorative leaf glyphs */}
        <div className="absolute -top-10 -left-10 opacity-10">
          <Icon name="leaf" className="h-64 w-64" strokeWidth={1.2} />
        </div>
        <div className="absolute -bottom-16 -right-12 opacity-10 rotate-45">
          <Icon name="leaf" className="h-80 w-80" strokeWidth={1.2} />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 backdrop-blur ring-1 ring-white/20">
              <Icon name="leaf" className="h-5 w-5" />
            </span>
            <span className="font-display font-bold text-xl tracking-tight">FEMS</span>
          </div>

          <div className="max-w-md">
            <h1 className="font-display text-4xl font-bold leading-tight">
              Manage your fields.
              <br />
              Empower your team.
            </h1>
            <p className="mt-4 text-brand-100/90 text-base leading-relaxed">
              The Farm Employee Management System for owners, managers, and field
              workers across Dera Haqbahu and Khuh Khan Muhammad.
            </p>
          </div>

          <p className="text-xs text-brand-200/70">
            &copy; {new Date().getFullYear()} FEMS &middot; Built for the field.
          </p>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile-only logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-card">
              <Icon name="leaf" className="h-4 w-4" />
            </span>
            <span className="font-display font-bold text-lg text-ink">FEMS</span>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold text-ink">Welcome back</h2>
            <p className="text-sm text-ink-muted mt-1">
              Sign in with your phone number to continue.
            </p>
          </div>

          <Card>
            <CardContent>
              {error && (
                <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <Label htmlFor="phone" required>
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="03XX-XXXXXXX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="password" required>
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={submitting}
                >
                  Sign In
                </Button>
              </form>
            </CardContent>
          </Card>

          <p className="text-xs text-ink-muted text-center mt-6">
            Need access? Ask your site manager to onboard you.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
