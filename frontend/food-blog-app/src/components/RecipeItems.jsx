import { useEffect, useState } from 'react'
import { Link, useLoaderData, useNavigate } from 'react-router-dom'
import { BsStopwatchFill } from "react-icons/bs";
import { FaHeart } from "react-icons/fa6";
import { FaEdit, FaSearch } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import axios from 'axios';
import { API_BASE_URL, getImageUrl } from '../api'
import foodRecipe from '../assets/foodRecipe.png'

const categories = [
    { value: 'all', label: 'All' },
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'snacks', label: 'Snacks' },
    { value: 'dinner', label: 'Dinner' }
]
// Main component for displaying the recipe collection.
// Displays recipe cards, search functionality, category filters,
// favourites, and edit/delete options.
export default function RecipeItems() {
    const recipes = useLoaderData()
    const [allRecipes, setAllRecipes] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    let path = window.location.pathname === "/myRecipe" ? true : false
    let favItems = JSON.parse(localStorage.getItem("fav")) ?? []
    const [, setFavoriteRevision] = useState(0)
    const navigate=useNavigate()
// Updates the recipe list whenever the recipe data from the loader changes.
    useEffect(() => {
        setAllRecipes(Array.isArray(recipes) ? recipes : [])
    }, [recipes])

    const normalizedSearch = searchQuery.trim().toLowerCase()
    const filteredRecipes = allRecipes.filter(item => {
        const matchesCategory = selectedCategory === 'all' || (item.category ?? 'dinner') === selectedCategory
        const ingredients = Array.isArray(item.ingredients) ? item.ingredients.join(' ') : ''
        const searchableText = `${item.title ?? ''} ${ingredients}`.toLowerCase()
        return matchesCategory && searchableText.includes(normalizedSearch)
    })
// Deletes a selected recipe from the backend.
// Updates the displayed recipe list and removes the deleted recipe from favourites.
    const onDelete = async (id) => {
        await axios.delete(`${API_BASE_URL}/recipe/${id}`)
            .then((res) => console.log(res))
        setAllRecipes(recipes => recipes.filter(recipe => recipe._id !== id))
        let filterItem = favItems.filter(recipe => recipe._id !== id)
        localStorage.setItem("fav", JSON.stringify(filterItem))
    }
// Adds or removes a recipe from the user's favourites.
// Updates the favourites list stored in localStorage.
    const favRecipe = (item) => {
        let filterItem = favItems.filter(recipe => recipe._id !== item._id)
        favItems = favItems.filter(recipe => recipe._id === item._id).length === 0 ? [...favItems, item] : filterItem
        localStorage.setItem("fav", JSON.stringify(favItems))
        setFavoriteRevision(revision => revision + 1)
    }

    return (
        <>
            <div className="recipe-search-wrap">
                <div className="recipe-search-box">
                    <FaSearch aria-hidden="true" />
                    <input
                        type="search"
                        aria-label="Search recipes by name or ingredient"
                        placeholder="Search recipes or ingredients"
                        value={searchQuery}
                        onChange={event => setSearchQuery(event.target.value)}
                    />
                    {searchQuery && (
                        <button type="button" className="recipe-search-clear" onClick={() => setSearchQuery('')}>
                            Clear
                        </button>
                    )}
                </div>
            </div>
            <div className="recipe-filters" role="group" aria-label="Filter recipes by category">
                {categories.map(category => (
                    <button
                        key={category.value}
                        type="button"
                        aria-pressed={selectedCategory === category.value}
                        onClick={() => setSelectedCategory(category.value)}
                    >
                        {category.label}
                    </button>
                ))}
            </div>
            {filteredRecipes.length > 0 ? <div className='card-container'>
                {
                    filteredRecipes.map((item, index) => {
                        return (
                            <div key={item._id ?? index} className='card'onDoubleClick={()=>navigate(`/recipe/${item._id}`)}>
<img
    src={getImageUrl(item.coverImage)}
    width="120px"
    height="100px"
    alt={item.title}
    onError={(event) => {
        event.currentTarget.onerror = null
        event.currentTarget.src = foodRecipe
    }}
/>
                                <div className='card-body'>
                                    <div className='title'>{item.title}</div>
                                    <div className="category-badge">{categories.find(category => category.value === (item.category ?? 'dinner'))?.label ?? 'Dinner'}</div>
                                    <div className='icons'>
                                        <div className='timer'><BsStopwatchFill />{item.time}</div>
                                        {(!path) ? <FaHeart onClick={() => favRecipe(item)}
                                            style={{ color: (favItems.some(res => res._id === item._id)) ? "red" : "" }} /> :
                                            <div className='action'>
                                                <Link to={`/editRecipe/${item._id}`} className="editIcon"><FaEdit /></Link>
                                                <MdDelete onClick={() => onDelete(item._id)} className='deleteIcon' />
                                            </div>
                                        }
                                    </div>
                                </div>
                            </div>
                        )
                    })
                }
            </div> : <p className="empty-recipes">
                {normalizedSearch ? `No recipes found for “${searchQuery.trim()}”.` : "No recipes in this category yet."}
            </p>}
        </>
    )
}
