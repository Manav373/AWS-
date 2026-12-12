import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { ArrowLeft } from 'lucide-react';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-700 via-navy-600 to-teal-500 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <Link to="/login" className="inline-flex items-center gap-2 text-navy-700 hover:text-navy-800 mb-6">
          <ArrowLeft size={20} />
          <span className="font-medium">Back to login</span>
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-navy-800 mb-2">Reset Password</h1>
          <p className="text-gray-600">Enter your email to receive reset instructions</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Button type="submit" className="w-full">
              Send Reset Link
            </Button>
          </form>
        ) : (
          <div className="text-center p-6 bg-green-50 rounded-lg">
            <p className="text-green-800 font-medium mb-2">Check your email</p>
            <p className="text-sm text-green-700">
              We've sent password reset instructions to {email}
            </p>
            <p className="text-xs text-gray-600 mt-4">
              (This is a demo - no email will be sent)
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};
