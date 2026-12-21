import axios from 'axios'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { API_BASE_URL } from '../api'
import { createEmptyRecipeStep, formatRecipeInstructions, getEditableRecipeSteps, heatLevels } from '../utils/recipeSteps'
// Main component for editing an existing recipe.
// Manages recipe details, cooking steps, and form submission.
export default function EditRecipe() {
    const [recipeData, setRecipeData] = useState({
        title: "",
        time: "",
        ingredients: "",
        servings: 2,
        category: "dinner",
        steps: [createEmptyRecipeStep()]
    })
    const navigate = useNavigate()
    const{id}=useParams()
// Fetches the existing recipe details from the backend using its ID.
// Updates the form with the recipe data when the component loads.
    useEffect(()=>{
        const getData=async()=>{
            await axios.get(`${API_BASE_URL}/recipe/${id}`)
            .then(response=>{
                let res=response.data
                setRecipeData({
                    title:res.title,
                    ingredients:res.ingredients.join(", "),
                    time:res.time ?? "",
                    servings:res.servings ?? 2,
                    category:res.category ?? "dinner",
                    steps:getEditableRecipeSteps(res.steps, res.instructions)
                })
            })
        }
        getData()
    },[id])
// Handles changes in the recipe form fields.
// Updates the recipe data whenever the user modifies an input.
    const onHandleChange = (e) => {
        let val = (e.target.name === "file") ? e.target.files[0] : (e.target.name === "servings") ? Number(e.target.value) : e.target.value
        setRecipeData(pre => ({ ...pre, [e.target.name]: val }))
    }
// Updates a specific cooking step.
// Changes the selected field of the step at the given index.
    const updateStep = (index, field, value) => {
        setRecipeData(previous => ({
            ...previous,
            steps: previous.steps.map((step, stepIndex) =>
                stepIndex === index ? { ...step, [field]: value } : step
            )
        }))
    }
// Adds a new empty cooking step to the existing recipe.
    const addStep = () => {
        setRecipeData(previous => ({
            ...previous,
            steps: [...previous.steps, createEmptyRecipeStep()]
        }))
    }
// Removes a cooking step based on its index.
// Ensures the remaining steps are preserved.
    const removeStep = (index) => {
        setRecipeData(previous => ({
            ...previous,
            steps: previous.steps.filter((_, stepIndex) => stepIndex !== index)
        }))
    }
// Handles the updated recipe form submission.
// Prepares the recipe details and cooking steps,
// sends the updated data to the backend using a PUT request,
// and navigates to My Recipes after successful updating.
    const onHandleSubmit = async (e) => {
        e.preventDefault()

        try {
            const steps = recipeData.steps.map(step => ({
                instruction: step.instruction.trim(),
                durationMinutes: Number(step.durationMinutes),
                heatLevel: step.heatLevel,
                ...(step.heatLevel === 'oven' ? { temperatureC: Number(step.temperatureC) } : {})
            }))
            const formData = new FormData()
            formData.append("title", recipeData.title)
            formData.append("time", recipeData.time)
            formData.append("servings", recipeData.servings)
            formData.append("category", recipeData.category)
            const ingredients = Array.isArray(recipeData.ingredients)
                ? recipeData.ingredients
                : String(recipeData.ingredients).split(",").map(ingredient => ingredient.trim()).filter(Boolean)
            formData.append("ingredients", JSON.stringify(ingredients))
            formData.append("steps", JSON.stringify(steps))
            formData.append("instructions", formatRecipeInstructions(steps))
            if (recipeData.file) formData.append("file", recipeData.file)

            await axios.put(`${API_BASE_URL}/recipe/${id}`, formData, {
                headers: {
                    authorization: 'bearer ' + localStorage.getItem("token")
                }
            })
            navigate("/myRecipe")
        } catch (error) {
            alert(error.response?.data?.message || error.message)
        }
    }

    return (
            <div className='container recipe-form-container'>
                <form className='form recipe-form' onSubmit={onHandleSubmit}>
                    <div className='form-control'>
                        <label>Title</label>
                        <input type="text" className='input' name="title" onChange={onHandleChange} value={recipeData.title} required />
                    </div>
                    <div className='form-control'>
                        <label>Total time</label>
                        <input type="text" className='input' name="time" placeholder="e.g. 35 minutes" onChange={onHandleChange} value={recipeData.time} />
                    </div>
                    <div className='form-control'>
                        <label htmlFor="servings">Servings</label>
                        <input id="servings" type="number" min="1" step="1" className='input' name="servings" onChange={onHandleChange} value={recipeData.servings ?? 2} required></input>
                    </div>
                    <div className='form-control'>
                        <label htmlFor="category">Category</label>
                        <select id="category" className='input' name="category" value={recipeData.category} onChange={onHandleChange}>
                            <option value="breakfast">Breakfast</option>
                            <option value="lunch">Lunch</option>
                            <option value="snacks">Snacks</option>
                            <option value="dinner">Dinner</option>
                        </select>
                    </div>
                    <div className='form-control'>
                        <label>Ingredients</label>
                        <textarea className='input-textarea' name="ingredients" rows="5" onChange={onHandleChange} value={recipeData.ingredients} required />
                    </div>
                    <fieldset className="recipe-steps-editor">
                        <legend>Cooking steps</legend>
                        <p className="recipe-form-hint">Add what to do, how many minutes, and the heat for every step.</p>
                        {recipeData.steps.map((step, index) => (
                            <fieldset className="recipe-step-editor" key={index}>
                                <div className="recipe-step-editor-heading">
                                    <span className="recipe-step-number-label">Step {index + 1}</span>
                                    <button type="button" className="recipe-step-remove" onClick={() => removeStep(index)} disabled={recipeData.steps.length === 1}>
                                        Remove
                                    </button>
                                </div>
                                <label className="recipe-step-instruction">
                                    What to do
                                    <textarea
                                        rows="3"
                                        value={step.instruction}
                                        onChange={event => updateStep(index, 'instruction', event.target.value)}
                                        placeholder="Describe this cooking step"
                                        required
                                    />
                                </label>
                                <div className="recipe-step-meta">
                                    <label>
                                        Cook time (minutes)
                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={step.durationMinutes}
                                            onChange={event => updateStep(index, 'durationMinutes', event.target.value)}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Heat
                                        <select value={step.heatLevel} onChange={event => updateStep(index, 'heatLevel', event.target.value)} required>
                                            <option value="">Choose heat</option>
                                            {heatLevels.map(level => <option key={level.value} value={level.value}>{level.label}</option>)}
                                        </select>
                                    </label>
                                    {step.heatLevel === 'oven' && (
                                        <label>
                                            Oven temperature (°C)
                                            <input
                                                type="number"
                                                min="50"
                                                max="300"
                                                step="1"
                                                value={step.temperatureC}
                                                onChange={event => updateStep(index, 'temperatureC', event.target.value)}
                                                required
                                            />
                                        </label>
                                    )}
                                </div>
                            </fieldset>
                        ))}
                        <button type="button" className="recipe-step-add" onClick={addStep}>+ Add another step</button>
                    </fieldset>
                    <div className='form-control'>
                        <label>Replace recipe image (optional)</label>
                        <input type="file" className='input' name="file" accept="image/*" onChange={onHandleChange} />
                    </div>
                    <button type="submit" className="recipe-form-submit">Save Recipe</button>
                </form>
            </div>
    )
}
