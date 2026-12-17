import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FaLeaf, FaRegUser } from 'react-icons/fa'

export default function Navbar() {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem("token")))
  const handleAuthAction = () => {
    if(isLoggedIn){
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      setIsLoggedIn(false)
      navigate("/")
    }
    else{
      navigate("/login")
    }
  }

  return (
    <>
        <header className="site-header">
            <Link to="/" className="site-brand" aria-label="Food Blog home">
                <span className="site-brand-mark"><FaLeaf aria-hidden="true" /></span>
                <span>Food Blog</span>
            </Link>
            <nav className="site-nav" aria-label="Main navigation">
                <ul>
                    <li><NavLink to="/">Home</NavLink></li>
                    <li><NavLink to={isLoggedIn ? "/myRecipe" : "/login"}>My Recipes</NavLink></li>
                    <li><NavLink to={isLoggedIn ? "/favRecipe" : "/login"}>Favourites</NavLink></li>
                </ul>
            </nav>
            <button type="button" className='login' onClick={handleAuthAction}>
                {!isLoggedIn && <FaRegUser aria-hidden="true" />}
                {isLoggedIn ? "Log out" : "Log in"}
            </button>
        </header>
    </>
  )
}
