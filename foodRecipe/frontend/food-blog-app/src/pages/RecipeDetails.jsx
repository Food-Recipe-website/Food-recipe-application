import React, { useEffect, useState } from 'react'
import profileImg from '../assets/profile.png'
import { useLoaderData } from 'react-router-dom'
import axios from 'axios'

const parseQuantity = (quantity) => {
    const [whole, denominator] = quantity.split('/')
    return denominator ? Number(whole) / Number(denominator) : Number(whole)
}

const formatQuantity = (quantity) => {
    const rounded = Math.round(quantity * 100) / 100
    const fractions = [[0.25, '1/4'], [0.33, '1/3'], [0.5, '1/2'], [0.67, '2/3'], [0.75, '3/4']]
    const fraction = fractions.find(([value]) => Math.abs(rounded - value) < 0.02)
    if (fraction) return fraction[1]
    return Number.isInteger(rounded) ? String(rounded) : String(rounded)
}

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

export default function RecipeDetails() {
    const recipe=useLoaderData()
    const baseServings = Number(recipe.servings) || 2
    const [servings, setServings] = useState(baseServings)
    const [reviews, setReviews] = useState(recipe.reviews ?? [])
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [reviewError, setReviewError] = useState('')
    const instructions = recipe.instructions.replace(/\s+(?:Serves \d+\.|Makes .*)$/i, '')

    useEffect(() => {
        setServings(baseServings)
        setReviews(recipe.reviews ?? [])
    }, [recipe._id, baseServings, recipe.reviews])

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'))
        if (!user) return
        const existingReview = (recipe.reviews ?? []).find(review => review.user === user._id)
        if (existingReview) {
            setRating(existingReview.rating)
            setComment(existingReview.comment ?? '')
        }
    }, [recipe._id, recipe.reviews])

    const averageRating = reviews.length
        ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
        : '0.0'

    const submitReview = async (event) => {
        event.preventDefault()
        const token = localStorage.getItem('token')
        if (!token) {
            setReviewError('Please login to add a review.')
            return
        }
        if (!rating) {
            setReviewError('Select a rating from 1 to 5.')
            return
        }

        try {
            const response = await axios.post(
                `http://localhost:5000/recipe/${recipe._id}/review`,
                { rating, comment },
                { headers: { authorization: `bearer ${token}` } }
            )
            setReviews(response.data.reviews ?? [])
            setReviewError('')
        } catch (error) {
            setReviewError(error.response?.data?.message ?? 'Unable to submit review.')
        }
    }

  return (
   <>
    <div className='outer-container'>
        <div className='profile'>
            <img src={profileImg} width="50px" height="50px"></img>
            <h5>{recipe.email}</h5>
        </div>
        <h3 className='title'>{recipe.title}</h3>
        <img src={`http://localhost:5000/images/${recipe.coverImage}`} width="220px" height="200px"></img>
        <div className='recipe-details'>
            <div className='ingredients'>
                <div className="serving-control">
                    <h4>Ingredients</h4>
                    <label htmlFor="servings">Servings</label>
                    <select id="servings" value={servings} onChange={e => setServings(Number(e.target.value))}>
                        {Array.from({ length: 12 }, (_, index) => index + 1).map(count => (
                            <option key={count} value={count}>{count}</option>
                        ))}
                    </select>
                    <span className="serving-note">Scaled for {servings} serving{servings === 1 ? '' : 's'}</span>
                </div>
                <ul>{recipe.ingredients.map((item, index) => (
                    <li key={`${recipe._id}-${index}`}>{scaleIngredient(item, servings / baseServings)}</li>
                ))}</ul>
            </div>
            <div className='instructions'><h4>Instructions</h4><span>{instructions}</span></div>
        </div>
        <section className="reviews-section" aria-label="Recipe ratings and reviews">
            <div className="reviews-summary">
                <h3>Ratings & Reviews</h3>
                <p><strong>{averageRating}</strong> / 5 ({reviews.length} review{reviews.length === 1 ? '' : 's'})</p>
            </div>
            <form className="review-form" onSubmit={submitReview}>
                <fieldset>
                    <legend>Your rating</legend>
                    {[1, 2, 3, 4, 5].map(star => (
                        <button
                            key={star}
                            type="button"
                            className={star <= rating ? 'star selected' : 'star'}
                            aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                            aria-pressed={star <= rating}
                            onClick={() => setRating(star)}
                        >
                            &#9733;
                        </button>
                    ))}
                </fieldset>
                <textarea
                    value={comment}
                    maxLength="500"
                    onChange={event => setComment(event.target.value)}
                    placeholder="Share your experience..."
                    aria-label="Review comment"
                />
                <button type="submit" className="review-submit">Submit review</button>
                {reviewError && <p className="review-error">{reviewError}</p>}
            </form>
            <div className="review-list">
                {reviews.length === 0 ? (
                    <p>No reviews yet. Be the first to review this recipe.</p>
                ) : reviews.map((review, index) => (
                    <article className="review-item" key={review._id ?? index}>
                        <div className="review-meta">
                            <strong>{review.email}</strong>
                            <span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                        </div>
                        {review.comment && <p>{review.comment}</p>}
                    </article>
                ))}
            </div>
        </section>
    </div>
   </>
  )
}
