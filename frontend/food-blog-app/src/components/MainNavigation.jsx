import { Outlet } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'

export default function MainNavigation() {
  return (
   <div className="site-shell">
    <Navbar/>
    <Outlet/>
    <Footer/>
   </div>
  )
}
