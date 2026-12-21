import { Link } from 'react-router-dom'
import { FaLeaf } from 'react-icons/fa'
// Reusable footer component for the Food Blog website.
// Displays the website logo, navigation links, copyright information,
// and a short message about sharing food.
export default function Footer() {
  return (
    <footer className="auth-footer site-footer">
      <div className="auth-footer-main">
        <Link className="auth-footer-brand" to="/">
          <span className="auth-footer-mark"><FaLeaf aria-hidden="true" /></span>
          <span>Food Blog</span>
        </Link>
        <nav aria-label="Footer navigation">
          <Link to="/">Explore</Link>
          <Link to={localStorage.getItem('token') ? '/myRecipe' : '/login'}>My Recipes</Link>
          <Link to={localStorage.getItem('token') ? '/favRecipe' : '/login'}>Favourites</Link>
        </nav>
      </div>
      <div className="auth-footer-bottom">
        <span>© 2026 Food Blog</span>
        <span>Good food is meant to be shared.</span>
      </div>
    </footer>
  )
}
