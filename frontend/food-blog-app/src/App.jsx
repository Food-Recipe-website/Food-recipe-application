import './App.css'
import {createBrowserRouter,RouterProvider} from "react-router-dom"
import Home from './pages/Home'
import MainNavigation from './components/MainNavigation'
import axios from 'axios'
import  AddFoodRecipe  from './pages/AddFoodRecipe'
import EditRecipe from './pages/EditRecipe'
import RecipeDetails from './pages/RecipeDetails'
import AuthPage from './pages/AuthPage'
import PasswordReset from './pages/PasswordReset'
import { API_BASE_URL } from './api'


const getAllRecipes=async()=>{
  let allRecipes=[]
  await axios.get(`${API_BASE_URL}/recipe`).then(res=>{
    allRecipes=res.data
  })
  return allRecipes
}

const getMyRecipes=async()=>{
  let user=JSON.parse(localStorage.getItem("user"))
  let allRecipes=await getAllRecipes()
  return allRecipes.filter(item=>item.createdBy===user._id)
}

const getFavRecipes=async()=>{
  const favorites=JSON.parse(localStorage.getItem("fav")) ?? []
  if(!favorites.length) return []

  const allRecipes=await getAllRecipes()
  return favorites
    .map(favorite=>allRecipes.find(recipe=>recipe._id===favorite._id))
    .filter(Boolean)
}


const getRecipe = async ({ params }) => {
  const { data } = await axios.get(`${API_BASE_URL}/recipe/${params.id}`)
  return data
};


const router=createBrowserRouter([
  {path:"/login",element:<AuthPage/>},
  {path:"/signup",element:<AuthPage/>},
  {path:"/forgot-password",element:<PasswordReset/>},
  {path:"/reset-password",element:<PasswordReset/>},
  {path:"/",element:<MainNavigation/>,children:[
    {path:"/",element:<Home/>,loader:getAllRecipes},
    {path:"/myRecipe",element:<Home/>,loader:getMyRecipes},
    {path:"/favRecipe",element:<Home/>,loader:getFavRecipes},
    {path:"/addRecipe",element:<AddFoodRecipe/>},
    {path:"/editRecipe/:id",element:<EditRecipe/>},
    {path:"/recipe/:id",element:<RecipeDetails/>,loader:getRecipe}
  ]}
 
])

export default function App() {
  return (
   <>
   <RouterProvider router={router}></RouterProvider>
   </>
  )
}
