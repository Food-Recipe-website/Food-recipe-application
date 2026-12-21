
import { useEffect, useState } from 'react'
import {
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset
} from 'firebase/auth'

import { auth } from '../firebase'

import { FaArrowLeft, FaLeaf } from 'react-icons/fa'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Footer from '../components/Footer'
// Main component for handling Forgot Password and Reset Password pages.
// Manages email input, password updates, validation, and status messages.
export default function PasswordReset() {
  const location = useLocation()
  const navigate = useNavigate()

  const isResetting = location.pathname === '/reset-password'

  const params = new URLSearchParams(location.search)
  const actionCode = params.get('oobCode') || ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isValidating, setIsValidating] = useState(isResetting)

// Verifies the password reset link received from Firebase.
// Checks whether the reset code is valid or expired.
  useEffect(() => {
    if (!isResetting) return

    const verifyLink = async () => {
      if (!actionCode) {
        setError('Password reset link is missing or invalid.')
        setIsValidating(false)
        return
      }

      try {
        await verifyPasswordResetCode(auth, actionCode)
      } catch (err) {
        console.error('Reset link verification error:', err)
        setError('This password reset link is invalid or expired.')
      } finally {
        setIsValidating(false)
      }
    }

    verifyLink()
  }, [isResetting, actionCode])

  // Handles the password reset form submission.
// Sends a password reset email when the user forgets their password.
// Updates the password when the user opens a valid reset link.
// Displays success or error messages based on the operation.
  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage('')
    setError('')

    if (isResetting && password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    if (isResetting && password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      if (isResetting) {
        await confirmPasswordReset(
          auth,
          actionCode,
          password
        )

        setMessage(
          'Your password has been updated successfully. You can now log in.'
        )

      } else {
        await sendPasswordResetEmail(
          auth,
          email.trim().toLowerCase()
        )

        setMessage(
          'Password reset email sent. Please check your inbox.'
        )
      }

    } catch (err) {
      console.error('Password reset error:', err)

      const errorMessages = {
        'auth/user-not-found': 'No account found with this email.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/expired-action-code': 'This reset link has expired. Request a new one.',
        'auth/invalid-action-code': 'This reset link is invalid or already used.',
        'auth/weak-password': 'Password must contain at least 8 characters.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.'
      }

      setError(
        errorMessages[err.code] ||
        err.message ||
        'We could not complete your request. Please try again.'
      )

    } finally {
      setIsSubmitting(false)
    }
  }
// Checks whether the password reset process is completed successfully.
  const resetComplete = isResetting && Boolean(message)

  return (
    <main className="auth-page">

      <div className="auth-header">
        <Link className="auth-brand" to="/" aria-label="Food Blog home">
          <span className="auth-brand-mark">
            <FaLeaf aria-hidden="true" />
          </span>
          <span>Food Blog</span>
        </Link>

        <Link className="auth-home-link" to="/login">
          <FaArrowLeft aria-hidden="true" />
          <span>Back to Log In</span>
        </Link>
      </div>

      <div className="auth-content auth-content-centered">

        <section className="auth-card">

          <p className="auth-eyebrow">ACCOUNT SECURITY</p>

          <h1>
            {isResetting
              ? 'Choose a new password'
              : 'Forgot your password?'}
          </h1>

          <p className="auth-description">
            {isResetting
              ? 'Create a new password with at least 8 characters.'
              : 'Enter your registered email address and we will send you a reset link.'}
          </p>

          {isResetting && isValidating ? (
            <p>Verifying your password reset link...</p>
          ) : resetComplete ? (
            <div className="auth-success" role="status">
              <p>{message}</p>

              <button
                type="button"
                className="auth-submit"
                onClick={() => navigate('/login', { replace: true })}
              >
                Back to Log In
              </button>
            </div>
          ) : (
            <>
              {isResetting && !actionCode ? (
                <div className="auth-error" role="alert">
                  {error || 'This reset link is missing.'}
                  {' '}
                  <Link to="/forgot-password">
                    Request a new one
                  </Link>
                </div>
              ) : (
                <form className="auth-form" onSubmit={handleSubmit}>

                  {isResetting ? (
                    <>
                      <label className="auth-field">
                        <span>New password</span>

                        <input
                          type="password"
                          name="password"
                          autoComplete="new-password"
                          placeholder="At least 8 characters"
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          minLength={8}
                          required
                        />
                      </label>

                      <label className="auth-field">
                        <span>Confirm new password</span>

                        <input
                          type="password"
                          name="confirmPassword"
                          autoComplete="new-password"
                          placeholder="Enter your password again"
                          value={confirmPassword}
                          onChange={(event) =>
                            setConfirmPassword(event.target.value)
                          }
                          minLength={8}
                          required
                        />
                      </label>
                    </>
                  ) : (
                    <label className="auth-field">
                      <span>Email address</span>

                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(event) =>
                          setEmail(event.target.value)
                        }
                        required
                      />
                    </label>
                  )}

                  {error && (
                    <p className="auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  {message && (
                    <p className="auth-success" role="status">
                      {message}
                    </p>
                  )}

                  <button
                    className="auth-submit"
                    type="submit"
                    disabled={isSubmitting || isValidating}
                  >
                    {isSubmitting
                      ? 'Please wait...'
                      : isResetting
                        ? 'Update Password'
                        : 'Send Reset Link'}
                  </button>

                </form>
              )}
            </>
          )}

          {!resetComplete && (
            <p className="auth-switch">
              Remembered your password?
              {' '}
              <Link to="/login">Log in</Link>
            </p>
          )}

        </section>
      </div>

      <Footer />

    </main>
  )
}
