import { useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { API_BASE_URL } from '../api'
// Component for handling user Login and Signup.
// Manages email, password, authentication status, and error messages.
export default function InputForm({setIsOpen}) {
   const [email,setEmail]=useState("")
   const [password,setPassword]=useState("")
   const [isSignUp,setIsSignUp]=useState(false) 
   const [error,setError]=useState("")
// Handles the Login or Signup form submission.
// Sends the user's email and password to the backend API.
// Stores the authentication token and user details after success.
// Closes the authentication form after successful login or signup.
  const handleOnSubmit=async(e)=>{
    e.preventDefault()
    let endpoint=(isSignUp) ? "signUp" : "login"
    await axios.post(`${API_BASE_URL}/${endpoint}`,{email,password})
    .then((res)=>{
        localStorage.setItem("token",res.data.token)
        localStorage.setItem("user",JSON.stringify(res.data.user))
        setIsOpen()
    })
    .catch(data=>setError(data.response?.data?.error))
  }

  return (
    <>
        <form className='form' onSubmit={handleOnSubmit}>
            <div className='form-control'>
                <label>Email</label>
                <input type="email" className='input' onChange={(e)=>setEmail(e.target.value)} required></input>
            </div>
            <div className='form-control'>
                <label>Password</label>
                <input type="password" className='input' onChange={(e)=>setPassword(e.target.value)} required></input>
            </div>
            <button type='submit'>{(isSignUp) ? "Sign Up": "Login"}</button><br></br>
          { (error!="") && <h6 className='error'>{error}</h6>}<br></br>
            <p onClick={()=>setIsSignUp(pre=>!pre)}>{(isSignUp) ? "Already have an account": "Create new account"}</p>
        </form>
    </>
  )
}
// Validates the props passed to the InputForm component.
// Ensures setIsOpen is provided as a function.
InputForm.propTypes = {
  setIsOpen: PropTypes.func.isRequired
}
