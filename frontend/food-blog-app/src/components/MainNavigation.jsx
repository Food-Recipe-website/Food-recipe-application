import { Outlet } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'
// Main layout component for the Food Blog website.
// Displays the Navbar at the top, renders the selected page using Outlet,
// and displays the Footer at the bottom.
export default function MainNavigation() {
  return (
   <div className="site-shell">
    <Navbar/>
    <Outlet/>
    <Footer/>
   </div>
  )
}
