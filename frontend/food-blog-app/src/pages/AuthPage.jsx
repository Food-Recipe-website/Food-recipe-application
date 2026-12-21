
import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  FaArrowLeft,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
  FaLeaf
} from 'react-icons/fa'
import { API_BASE_URL, getImageUrl } from '../api'
import Footer from '../components/Footer'

// Firebase imports
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../firebase'

const heroImage = getImageUrl('1721914556773-file.png')
// Main authentication component for Login and Signup pages.
// Manages user input, authentication states, and page navigation.
export default function AuthPage() {
  const location = useLocation()
  const isSignup = location.pathname === '/signup'
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  useEffect(() => {
    setError('')
    setName('')
    setEmail('')
    setPassword('')
    setShowPassword(false)
  }, [location.pathname])

  // Handles normal Email and Password login or signup.
// Validates the password, sends user details to the backend,
// stores the authentication token and user information,
// and redirects the user to the Home page after success.
  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (isSignup && password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      const endpoint = isSignup ? 'signUp' : 'login'

      const payload = isSignup
        ? {
            name: name.trim(),
            email: email.trim(),
            password
          }
        : {
            email: email.trim(),
            password
          }

      const { data } = await axios.post(
        `${API_BASE_URL}/${endpoint}`,
        payload
      )

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      navigate('/', { replace: true })

    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
        requestError.response?.data?.message ||
        'We could not complete your request. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handles Google Sign-In using Firebase Authentication.
// Opens the Google account popup, retrieves the Firebase ID token,
// sends the token to the backend for verification,
// stores the JWT token and user details,
// and redirects the user to the Home page after success.
const handleGoogleLogin = async () => {
  const handleGoogleLogin = async () => {
    setError('')
    setIsGoogleLoading(true)

    try {
      // Open Google account selection popup
      const result = await signInWithPopup(auth, googleProvider)

      // Get Firebase ID token
      const idToken = await result.user.getIdToken()

      // Verify token through backend
      const { data } = await axios.post(
        `${API_BASE_URL}/google-login`,
        { idToken }
      )

      // Save JWT and user details
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      // Navigate to Home
      navigate('/', { replace: true })

    } catch (requestError) {
      console.error('Google login error:', requestError)

      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Google Sign-In failed. Please try again.'
      )
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <main className="auth-page">

      <div className="auth-header">
        <Link className="auth-brand" to="/" aria-label="Food Blog home">
          <span className="auth-brand-mark">
            <FaLeaf aria-hidden="true" />
          </span>
          <span>Food Blog</span>
        </Link>

        <Link className="auth-home-link" to="/">
          <FaArrowLeft aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="auth-content">

        <div className="auth-image-panel">
          <img
            src={heroImage}
            alt="A freshly prepared recipe ready to share"
          />

          <div className="auth-image-caption">
            <span>THE GOOD FOOD CLUB</span>
            <p>Good food is for sharing.</p>
          </div>
        </div>

        <div className="auth-card">

          <p className="auth-eyebrow">JOIN THE COMMUNITY</p>

          <h1>
            {isSignup ? 'Create an account' : 'Welcome back'}
          </h1>

          <p className="auth-description">
            {isSignup
              ? 'Save favourites and share your own recipes.'
              : 'Log in to find and share your favourite recipes.'}
          </p>

          {/* Email and Password Form */}
          <form className="auth-form" onSubmit={handleSubmit}>

            {isSignup && (
              <label className="auth-field">
                <span>Full name</span>

                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Jamie Chen"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  required
                />
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>

              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className="auth-field">
              <span>Password</span>

              <span className="auth-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={
                    isSignup ? 'new-password' : 'current-password'
                  }
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={isSignup ? 8 : undefined}
                  required
                />

                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() =>
                    setShowPassword((visible) => !visible)
                  }
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword
                    ? <FaEyeSlash aria-hidden="true" />
                    : <FaEye aria-hidden="true" />}
                </button>
              </span>
            </label>

            {!isSignup && (
              <div className="auth-forgot-wrap">
                <Link to="/forgot-password">Forgot password?</Link>
              </div>
            )}

            {isSignup && (
              <p className="auth-password-hint">
                Use 8 or more characters.
              </p>
            )}

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
            >
              <span>
                {isSubmitting
                  ? 'Please wait…'
                  : isSignup
                    ? 'Sign Up'
                    : 'Log In'}
              </span>

              {!isSubmitting && (
                <FaArrowRight aria-hidden="true" />
              )}
            </button>

          </form>

          {/* Divider */}
          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* Google Sign-In Button */}
          <button
            type="button"
            className="auth-google-button"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isSubmitting}
            aria-busy={isGoogleLoading}
          >
            {isGoogleLoading
              ? <span className="auth-google-spinner" aria-hidden="true" />
              : (
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt=""
                />
              )}

            <span>
              {isGoogleLoading
                ? 'Connecting to Google...'
                : 'Continue with Google'}
            </span>
          </button>

          {/* Login / Signup Navigation */}
          <p className="auth-switch">
            {isSignup
              ? 'Already registered?'
              : "Don't have an account?"}{' '}

            <Link to={isSignup ? '/login' : '/signup'}>
              {isSignup ? 'Log In' : 'Sign Up'}
            </Link>
          </p>

        </div>
      </div>

      <Footer />

    </main>
  )
}
