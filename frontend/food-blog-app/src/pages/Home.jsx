import foodRecipe from '../assets/foodRecipe.png'
import RecipeItems from '../components/RecipeItems'
import { useNavigate } from 'react-router-dom'
import { FaArrowRight, FaLeaf } from 'react-icons/fa'
import { getImageUrl } from '../api'

const heroImage = getImageUrl('1721914556773-file.png')
// Main component for displaying the Food Blog homepage.
// Displays the hero section, featured image, and recipe collection.
export default function Home() {
    const navigate = useNavigate()
// Handles the Share a Recipe button click.
// Checks whether the user is logged in using the authentication token.
// Redirects logged-in users to the Add Recipe page
// and redirects users who are not logged in to the Login page.
    const addRecipe = () => {
        let token = localStorage.getItem("token")
        if (token)
            navigate("/addRecipe")
        else {
            navigate("/login")
        }
    }

    return (
        <div className="home-page">
            <section className='home home-hero'>
                <div className='left'>
                    <p className="home-eyebrow"><span className="home-sparkle">✧</span> THE GOOD FOOD CLUB</p>
                    <h1>Discover<br />Delicious<br />Recipes</h1>
                    <p className="home-description">Find your next favourite dish. Cook something good, then share it with the people you love.</p>
                    <div className="home-actions">
                        <a className="home-explore-link" href="#recipe-collection">
                            Explore Recipes <FaArrowRight aria-hidden="true" />
                        </a>
                    </div>
                </div>
                <div className='right'>
                    <img
                        src={heroImage}
                        alt="A bowl of freshly made idli sambar"
                        onError={(event) => {
                            event.currentTarget.onerror = null
                            event.currentTarget.src = foodRecipe
                        }}
                    />
                    <div className="home-image-badge">
                        <span>ON THE MENU</span>
                        <strong>Idli Sambar</strong>
                    </div>
                </div>
            </section>
            <section className="recipe home-recipe-section" id="recipe-collection">
                <div className="home-recipe-heading-top">
                    <div className="home-recipe-heading">
                        <p className="home-eyebrow"><FaLeaf aria-hidden="true" /> MADE FOR YOUR TABLE</p>
                        <h2>Find your next favourite</h2>
                        <p>Browse recipes by category and discover something delicious to make today.</p>
                    </div>
                    <button className="home-recipe-share" onClick={addRecipe}>Share a recipe</button>
                </div>
                <RecipeItems />
            </section>
        </div>
    )
}
