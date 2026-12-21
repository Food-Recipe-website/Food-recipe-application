import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import profileImg from '../assets/profile.png'
import { useLoaderData } from 'react-router-dom'
import { getImageUrl } from '../api'
import { API_BASE_URL } from '../api'
import { FaStar } from 'react-icons/fa6'
import { getEditableRecipeSteps, heatLevels } from '../utils/recipeSteps'
// Converts a fraction or whole-number quantity into a numeric value.
const parseQuantity = (quantity) => {
    const [whole, denominator] = quantity.split('/')
    return denominator ? Number(whole) / Number(denominator) : Number(whole)
}
// Formats numeric ingredient quantities into readable whole numbers or fractions.
const formatQuantity = (quantity) => {
    const rounded = Math.round(quantity * 100) / 100
    const fractions = [[0.25, '1/4'], [0.33, '1/3'], [0.5, '1/2'], [0.67, '2/3'], [0.75, '3/4']]
    const fraction = fractions.find(([value]) => Math.abs(rounded - value) < 0.02)
    if (fraction) return fraction[1]
    return Number.isInteger(rounded) ? String(rounded) : String(rounded)
}
// Adjusts ingredient quantities based on the selected number of servings.
// Also handles unit conversion formatting and singular/plural ingredient units.
const scaleIngredient = (ingredient, factor) => {
    const match = ingredient.match(/^(.*?)(\d+(?:\/\d+|\.\d+)?)\s+(.*)$/)
    if (!match) return ingredient

    const [, name, rawQuantity, rawUnit] = match
    const scaledQuantity = parseQuantity(rawQuantity) * factor
    const unit = rawUnit.replace(/\((\d+(?:\.\d+)?)\s*(g|kg|ml|l)\)/gi, (_, amount, measurement) =>
        `(${formatQuantity(Number(amount) * factor)} ${measurement})`)
    const unitForms = {
        cup: 'cups',
        clove: 'cloves',
        leaf: 'leaves',
        slice: 'slices',
        bun: 'buns',
        patty: 'patties',
        stalk: 'stalks',
        egg: 'eggs'
    }
    const pluralizedUnit = unit.replace(/^(cups?|cloves?|leaves?|slices?|buns?|patties?|stalks?|eggs?)\b/i, currentUnit => {
        const singular = Object.keys(unitForms).find(unitName => unitForms[unitName] === currentUnit.toLowerCase()) ?? currentUnit.toLowerCase().replace(/s$/, '')
        return scaledQuantity > 1.01 ? unitForms[singular] ?? currentUnit : singular
    })

    return `${name}${formatQuantity(scaledQuantity)} ${pluralizedUnit}`
}
// Main component for displaying complete recipe information.
// Manages ingredients, serving size, cooking instructions, ratings, and comments.
export default function RecipeDetails() {
    const recipe=useLoaderData()
    const baseServings = Number(recipe.servings) || 2
    const [servings, setServings] = useState(baseServings)
    const [comments, setComments] = useState(recipe.comments ?? [])
    const [averageRating, setAverageRating] = useState(recipe.averageRating ?? 0)
    const [ratingCount, setRatingCount] = useState(recipe.ratingCount ?? 0)
    const [userRating, setUserRating] = useState(null)
    const [hoverRating, setHoverRating] = useState(0)
    const [commentText, setCommentText] = useState('')
    const [commentSuccess, setCommentSuccess] = useState('')
    const [postedCommentId, setPostedCommentId] = useState(null)
    const [interactionError, setInteractionError] = useState('')
    const [isSubmittingComment, setIsSubmittingComment] = useState(false)
    const [isSavingRating, setIsSavingRating] = useState(false)
    const postedCommentRef = useRef(null)
    const token = localStorage.getItem('token')
    const instructions = String(recipe.instructions ?? '').replace(/\s+(?:Serves \d+\.|Makes .*)$/i, '')
    const hasDetailedSteps = Array.isArray(recipe.steps) && recipe.steps.length > 0
    const recipeSteps = hasDetailedSteps ? recipe.steps : getEditableRecipeSteps([], instructions)
// Updates the serving quantity whenever the displayed recipe changes.
    useEffect(() => {
        setServings(baseServings)
    }, [recipe._id, baseServings])
// Refreshes comments, ratings, and interaction states when recipe data changes.
    useEffect(() => {
        setComments(recipe.comments ?? [])
        setAverageRating(recipe.averageRating ?? 0)
        setRatingCount(recipe.ratingCount ?? 0)
        setUserRating(null)
        setCommentSuccess('')
        setPostedCommentId(null)
        setInteractionError('')
    }, [recipe])
// Automatically scrolls to the newly posted comment.
    useEffect(() => {
        if (postedCommentId) {
            postedCommentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
    }, [comments, postedCommentId])
// Fetches the logged-in user's existing rating for the current recipe.
// Displays an error if the rating cannot be loaded.
    useEffect(() => {
        if (!token) return undefined

        let isCurrent = true
        axios.get(`${API_BASE_URL}/recipe/${recipe._id}/my-rating`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(({ data }) => {
            if (isCurrent) setUserRating(data.rating)
        }).catch(error => {
            if (isCurrent) {
                setInteractionError(error.response?.data?.message || 'Unable to load your rating.')
            }
        })

        return () => {
            isCurrent = false
        }
    }, [recipe._id, token])
// Handles submitting a new comment for the recipe.
// Sends the comment to the backend and updates the comment list.
// Displays success or error messages based on the result.
    const submitComment = async (event) => {
        event.preventDefault()
        setInteractionError('')
        setCommentSuccess('')
        setIsSubmittingComment(true)

        try {
            const { data } = await axios.post(
                `${API_BASE_URL}/recipe/${recipe._id}/comments`,
                { text: commentText },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setComments(current => [data, ...current])
            setPostedCommentId(data._id)
            setCommentSuccess('Your comment was posted and is shown below.')
            setCommentText('')
        } catch (error) {
            setInteractionError(error.response?.data?.message || 'Unable to post comment.')
        } finally {
            setIsSubmittingComment(false)
        }
    }
// Handles submitting a star rating for the recipe.
// Updates the user's rating, average rating, and total rating count.
    const submitRating = async (value) => {
        setInteractionError('')
        setIsSavingRating(true)

        try {
            const { data } = await axios.post(
                `${API_BASE_URL}/recipe/${recipe._id}/ratings`,
                { value },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setUserRating(data.rating)
            setAverageRating(data.averageRating)
            setRatingCount(data.ratingCount)
        } catch (error) {
            setInteractionError(error.response?.data?.message || 'Unable to save rating.')
        } finally {
            setIsSavingRating(false)
        }
    }

  return (
    <main className='outer-container recipe-detail-page'>
        <div className='profile'>
            <img src={profileImg} width="50px" height="50px" alt="" />
            <h5>{recipe.email || 'Recipe author unavailable'}</h5>
        </div>
        <h1 className='title'>{recipe.title}</h1>
        <img className="recipe-cover-image" src={getImageUrl(recipe.coverImage)} alt={recipe.title} />
        <div className='recipe-details'>
            <section className='ingredients recipe-detail-panel'>
                <div className="serving-control">
                    <h4>Ingredients</h4>
                    <div className="serving-picker">
                        <label htmlFor="servings">Servings</label>
                        <select id="servings" value={servings} onChange={e => setServings(Number(e.target.value))}>
                            {Array.from({ length: 12 }, (_, index) => index + 1).map(count => (
                                <option key={count} value={count}>{count}</option>
                            ))}
                        </select>
                    </div>
                    <span className="serving-note">Scaled for {servings} serving{servings === 1 ? '' : 's'}</span>
                </div>
                <ul>{recipe.ingredients.map((item, index) => (
                    <li key={`${recipe._id}-${index}`}>{scaleIngredient(item, servings / baseServings)}</li>
                ))}</ul>
            </section>
            <section className='instructions recipe-detail-panel'>
                <h4>Step-by-step instructions</h4>
                {!hasDetailedSteps && (
                    <p className="recipe-steps-missing">
                        Detailed cooking times and heat levels have not been added to this recipe yet.
                    </p>
                )}
                <ol className="recipe-instruction-steps">
                    {recipeSteps.map((step, index) => {
                        const heatLabel = heatLevels.find(level => level.value === step.heatLevel)?.label
                        return (
                            <li key={`${recipe._id}-step-${index}`}>
                                <span className="recipe-instruction-number">{index + 1}</span>
                                <div className="recipe-instruction-content">
                                    {hasDetailedSteps && (
                                        <div className="recipe-step-details">
                                            <span>{step.durationMinutes} min</span>
                                            <span>{heatLabel}</span>
                                            {step.heatLevel === 'oven' && <span>{step.temperatureC}°C</span>}
                                        </div>
                                    )}
                                    <p>{step.instruction}</p>
                                </div>
                            </li>
                        )
                    })}
                </ol>
            </section>
        </div>
        <section className="recipe-interactions" aria-label="Recipe feedback">
            <div className="rating-section">
                <h4>Rate this recipe</h4>
                <div className="rating-summary">
                    <span>{Number(averageRating).toFixed(1)} / 5 ({ratingCount} ratings)</span>
                    <div className="rating-stars" role="group" aria-label="Rate recipe from 1 to 5 stars">
                        {[1, 2, 3, 4, 5].map(value => (
                            <button
                                key={value}
                                type="button"
                                className={value <= (hoverRating || userRating || 0) ? 'rating-star selected' : 'rating-star'}
                                aria-label={`Rate ${value} out of 5`}
                                aria-pressed={userRating === value}
                                disabled={!token || isSavingRating}
                                onMouseEnter={() => setHoverRating(value)}
                                onMouseLeave={() => setHoverRating(0)}
                                onFocus={() => setHoverRating(value)}
                                onBlur={() => setHoverRating(0)}
                                onClick={() => submitRating(value)}
                            >
                                <FaStar aria-hidden="true" />
                            </button>
                        ))}
                    </div>
                </div>
                {!token && <p className="interaction-hint">Log in to rate or comment.</p>}
                {token && userRating && <p className="interaction-hint">Your rating: {userRating} out of 5</p>}
            </div>

            <div className="comments-section">
                <h4>Comments ({comments.length})</h4>
                {token && (
                    <form className="comment-form" onSubmit={submitComment}>
                        <label htmlFor="recipe-comment">Share your thoughts</label>
                        <textarea
                            id="recipe-comment"
                            value={commentText}
                            onChange={event => setCommentText(event.target.value)}
                            maxLength={1000}
                            rows={3}
                            required
                        />
                        <div className="comment-form-footer">
                            <span>{commentText.length}/1000</span>
                            <button type="submit" disabled={isSubmittingComment || !commentText.trim()}>
                                {isSubmittingComment ? 'Posting…' : 'Post comment'}
                            </button>
                        </div>
                    </form>
                )}
                {interactionError && <p className="interaction-error" role="alert">{interactionError}</p>}
                {commentSuccess && <p className="comment-success" role="status">{commentSuccess}</p>}
                {comments.length ? (
                    <ul className="comment-list" aria-live="polite">
                        {comments.map(comment => (
                            <li
                                key={comment._id}
                                ref={comment._id === postedCommentId ? postedCommentRef : null}
                                className={comment._id === postedCommentId ? 'newly-posted-comment' : ''}
                            >
                                <div className="comment-header">
                                    <strong>{comment.authorEmail}</strong>
                                    <time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleString()}</time>
                                </div>
                                <p>{comment.text}</p>
                            </li>
                        ))}
                    </ul>
                ) : <p className="interaction-hint">No comments yet. Be the first to share your thoughts.</p>}
            </div>
        </section>
    </main>
  )
}
