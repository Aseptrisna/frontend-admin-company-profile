import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/common';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyEmail, resendVerification } = useAuth();
  
  const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'pending'>('pending');
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState('');
  
  const token = searchParams.get('token');
  const emailFromState = location.state?.email;

  useEffect(() => {
    if (token) {
      handleVerify(token);
    }
  }, [token]);

  const handleVerify = async (verificationToken: string) => {
    setStatus('verifying');
    try {
      await verifyEmail(verificationToken);
      setStatus('success');
      setMessage('Email verified successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 3000);
    } catch (error) {
      setStatus('error');
      setMessage('Verification failed. The link may be invalid or expired.');
    }
  };

  const handleResend = async () => {
    if (!emailFromState) {
      setMessage('Email address not found. Please try registering again.');
      return;
    }

    setIsResending(true);
    try {
      await resendVerification(emailFromState);
      setMessage('Verification email sent! Please check your inbox.');
    } catch (error) {
      setMessage('Failed to resend verification email. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary-600 mb-2">CompanyPro</h1>
          <p className="text-gray-600">Email Verification</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          {/* Verifying State */}
          {status === 'verifying' && (
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Email...</h2>
              <p className="text-gray-600">Please wait while we verify your email address.</p>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <Link to="/login">
                <Button variant="primary" className="w-full">
                  Go to Login
                </Button>
              </Link>
            </div>
          )}

          {/* Error State */}
          {status === 'error' && (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              {emailFromState && (
                <Button 
                  variant="primary" 
                  className="w-full mb-3" 
                  onClick={handleResend}
                  isLoading={isResending}
                  disabled={isResending}
                >
                  {isResending ? 'Resending...' : 'Resend Verification Email'}
                </Button>
              )}
              <Link to="/login">
                <Button variant="secondary" className="w-full">
                  Back to Login
                </Button>
              </Link>
            </div>
          )}

          {/* Pending State (no token) */}
          {status === 'pending' && !token && (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email</h2>
              <p className="text-gray-600 mb-6">
                We've sent a verification link to <strong>{emailFromState}</strong>. 
                Please check your inbox and click the link to verify your email address.
              </p>
              
              {message && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                  message.includes('sent') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}>
                  {message}
                </div>
              )}

              <div className="space-y-3">
                <Button 
                  variant="primary" 
                  className="w-full" 
                  onClick={handleResend}
                  isLoading={isResending}
                  disabled={isResending || !emailFromState}
                >
                  {isResending ? 'Resending...' : 'Resend Verification Email'}
                </Button>
                <Link to="/login">
                  <Button variant="secondary" className="w-full">
                    Back to Login
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Didn't receive the email? Check your spam folder or </p>
          <button 
            onClick={handleResend}
            disabled={isResending || !emailFromState}
            className="text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
          >
            resend verification email
          </button>
        </div>
      </div>
    </div>
  );
};
