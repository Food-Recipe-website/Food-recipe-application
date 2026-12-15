import { useEffect, useState } from 'react'
import { Link, useLoaderData, useNavigate } from 'react-router-dom'
import { BsStopwatchFill } from "react-icons/bs";
import { FaHeart } from "react-icons/fa6";
import { FaEdit } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import axios from 'axios';

const categories = [
    { value: 'all', label: 'All' },
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'snacks', label: 'Snacks' },
    { value: 'dinner', label: 'Dinner' }
]

export default function RecipeItems() {
    const recipes = useLoaderData()
    const [allRecipes, setAllRecipes] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    let path = window.location.pathname === "/myRecipe" ? true : false
    let favItems = JSON.parse(localStorage.getItem("fav")) ?? []
    const [favoriteIds, setFavoriteIds] = useState(() => new Set(favItems.map(recipe => recipe._id)))
    const navigate=useNavigate()

    useEffect(() => {
        setAllRecipes(Array.isArray(recipes) ? recipes : [])
    }, [recipes])

    const normalizedQuery = searchQuery.trim().toLowerCase()
    const filteredRecipes = allRecipes.filter(item => {
        const matchesCategory = selectedCategory === 'all' || (item.category ?? 'dinner') === selectedCategory
        const searchableText = [
            item.title,
            item.instructions,
            ...(Array.isArray(item.ingredients) ? item.ingredients : [item.ingredients])
        ].filter(Boolean).join(' ').toLowerCase()

        return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery))
    })

    const onDelete = async (id) => {
        await axios.delete(`http://localhost:5000/recipe/${id}`)
            .then((res) => console.log(res))
        setAllRecipes(recipes => recipes.filter(recipe => recipe._id !== id))
        let filterItem = favItems.filter(recipe => recipe._id !== id)
        localStorage.setItem("fav", JSON.stringify(filterItem))
        setFavoriteIds(prev => {
            const next = new Set(prev)
            next.delete(id)
            return next
        })
    }

    const favRecipe = (item) => {
        let filterItem = favItems.filter(recipe => recipe._id !== item._id)
        favItems = favItems.filter(recipe => recipe._id === item._id).length === 0 ? [...favItems, item] : filterItem
        localStorage.setItem("fav", JSON.stringify(favItems))
        setFavoriteIds(prev => {
            const next = new Set(prev)
            if (next.has(item._id)) next.delete(item._id)
            else next.add(item._id)
            return next
        })
    }

    return (
        <>
            <div className="recipe-search">
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search recipes or ingredients"
                    aria-label="Search recipes or ingredients"
                />
                {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear recipe search">
                        Clear
                    </button>
                )}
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
                                <img src={`http://localhost:5000/images/${item.coverImage}`} width="120px" height="100px"></img>
                                <div className='card-body'>
                                    <div className='title'>{item.title}</div>
                                    <div className="category-badge">{categories.find(category => category.value === (item.category ?? 'dinner'))?.label ?? 'Dinner'}</div>
                                    <div className='icons'>
                                        <div className='timer'><BsStopwatchFill />{item.time}</div>
                                        {(!path) ? <FaHeart onClick={() => favRecipe(item)}
                                            style={{ color: favoriteIds.has(item._id) ? "red" : "" }} /> :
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
            </div> : <p className="empty-recipes">No recipes in this category yet.</p>}
        </>
    )
}
