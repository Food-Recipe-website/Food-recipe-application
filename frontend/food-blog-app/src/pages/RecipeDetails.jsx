import React, { useEffect, useState } from 'react'
import profileImg from '../assets/profile.png'
import { useLoaderData } from 'react-router-dom'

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
    const instructions = recipe.instructions.replace(/\s+(?:Serves \d+\.|Makes .*)$/i, '')

    useEffect(() => {
        setServings(baseServings)
    }, [recipe._id, baseServings])

  return (
   <>
    <div className='outer-container'>
        <div className='profile'>
            <img src={profileImg} width="50px" height="50px"></img>
            <h5>{recipe.email}</h5>
        </div>
        <h3 className='title'>{recipe.title}</h3>
        <img src={`https://food-recipe-application-j2zt.onrender.com/images/${recipe.coverImage}`} width="220px" height="200px"></img>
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
    </div>
   </>
  )
}
