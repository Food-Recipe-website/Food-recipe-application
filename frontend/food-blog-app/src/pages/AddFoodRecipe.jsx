import axios from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../api'
import { createEmptyRecipeStep, formatRecipeInstructions, heatLevels } from '../utils/recipeSteps'
// Main Component for displaying the Add Food Recipe page.
// It manages recipe from data and handles recipe submission.
export default function AddFoodRecipe() {
    const [recipeData, setRecipeData] = useState({
        servings: 2,
        category: "dinner",
        steps: [createEmptyRecipeStep()]
    })
    const navigate = useNavigate()
// Handle changes in the recipe form fields.
// Updates the recipe data based on the input field name and value.
    const onHandleChange = (e) => {
        const { name, value, files } = e.target
        const val = name === "file"
            ? files[0]
            : name === "ingredients"
                ? value.split(",")
                : name === "servings"
                    ? Number(value)
                    : value

        setRecipeData(previous => ({ ...previous, [name]: val }))
    }
// Update a specificc cooking step.
// Takes the step index, field name, and new value as parameters.
    const updateStep = (index, field, value) => {
        setRecipeData(previous => ({
            ...previous,
            steps: previous.steps.map((step, stepIndex) =>
                stepIndex === index ? { ...step, [field]: value } : step
            )
        }))
    }
// Adds a new empty cooking step to the recipe.
    const addStep = () => {
        setRecipeData(previous => ({
            ...previous,
            steps: [...previous.steps, createEmptyRecipeStep()]
        }))
    }
// Removes a cooking step based on its index.
// Keeps the remaining cooking steps unchanged.
    const removeStep = (index) => {
        setRecipeData(previous => ({
            ...previous,
            steps: previous.steps.filter((_, stepIndex) => stepIndex !== index)
        }))
    }
// Handles the recipe form submission.
// Validates the recipe image, prepares the form data,
// sends the recipe details to the backend API,
// and navigates to the home page after successful submission.
    const onHandleSubmit = async (e) => {
        e.preventDefault()

        try {
            if (!recipeData.file) {
                alert("Please select a recipe image!")
                return
            }

            const steps = recipeData.steps.map(step => ({
                instruction: step.instruction.trim(),
                durationMinutes: Number(step.durationMinutes),
                heatLevel: step.heatLevel,
                ...(step.heatLevel === 'oven' ? { temperatureC: Number(step.temperatureC) } : {})
            }))
            const formData = new FormData()

            formData.append("title", recipeData.title || "")
            formData.append("time", recipeData.time || "")
            formData.append("servings", recipeData.servings)
            formData.append("category", recipeData.category)
            formData.append("ingredients", JSON.stringify(recipeData.ingredients || []))
            formData.append("steps", JSON.stringify(steps))
            formData.append("instructions", formatRecipeInstructions(steps))
            formData.append("file", recipeData.file)

            const response = await axios.post(
                `${API_BASE_URL}/recipe`,
                formData,
                {
                    headers: {
                        authorization: "bearer " + localStorage.getItem("token")
                    }
                }
            )

            console.log(response.data)
            alert("Recipe added successfully!")
            navigate("/")
        } catch (error) {
            console.error("Upload error:", error.response?.data || error.message)
            alert(error.response?.data?.message || error.message)
        }
    }

    return (
        <main className="recipe-form-container">
            <div className="recipe-editor-intro">
                <p className="recipe-editor-eyebrow">THE GOOD FOOD CLUB</p>
                <h1>Share a recipe</h1>
                <p>Add the details and cooking steps so everyone can make it with confidence.</p>
            </div>

            <form className="recipe-form" onSubmit={onHandleSubmit}>
                <section className="recipe-form-section">
                    <div className="recipe-form-section-heading">
                        <span className="recipe-form-section-number">01</span>
                        <div>
                            <h2>Recipe basics</h2>
                            <p>Start with the dish and a few details.</p>
                        </div>
                    </div>
                    <div className="recipe-form-grid">
                        <label className="recipe-input-field">
                            Recipe title
                            <input type="text" name="title" placeholder="e.g. Vegetable biryani" onChange={onHandleChange} required />
                        </label>
                        <label className="recipe-input-field">
                            Total time
                            <input type="text" name="time" placeholder="e.g. 35 minutes" onChange={onHandleChange} />
                        </label>
                        <label className="recipe-input-field">
                            Servings
                            <input type="number" min="1" step="1" name="servings" value={recipeData.servings} onChange={onHandleChange} required />
                        </label>
                        <label className="recipe-input-field">
                            Category
                            <select name="category" value={recipeData.category} onChange={onHandleChange}>
                                <option value="breakfast">Breakfast</option>
                                <option value="lunch">Lunch</option>
                                <option value="snacks">Snacks</option>
                                <option value="dinner">Dinner</option>
                            </select>
                        </label>
                    </div>
                    <label className="recipe-input-field recipe-ingredients-field">
                        Ingredients
                        <textarea
                            name="ingredients"
                            rows="4"
                            placeholder="Separate ingredients with commas, e.g. 2 cups rice, 1 onion, 1 tsp salt"
                            onChange={onHandleChange}
                            required
                        />
                    </label>
                </section>

                <fieldset className="recipe-steps-editor">
                    <legend><span className="recipe-form-section-number">02</span> Cooking steps</legend>
                    <p className="recipe-form-hint">For each step, describe the action and add its cooking time and heat level.</p>
                    {recipeData.steps.map((step, index) => (
                        <fieldset className="recipe-step-editor" key={index}>
                            <div className="recipe-step-editor-heading">
                                <span className="recipe-step-number-label">Step {index + 1}</span>
                                <button
                                    type="button"
                                    className="recipe-step-remove"
                                    onClick={() => removeStep(index)}
                                    disabled={recipeData.steps.length === 1}
                                >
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

                <section className="recipe-form-section recipe-image-section">
                    <div className="recipe-form-section-heading">
                        <span className="recipe-form-section-number">03</span>
                        <div>
                            <h2>Recipe photo</h2>
                            <p>Choose a clear photo of the finished dish.</p>
                        </div>
                    </div>
                    <label className="recipe-input-field">
                        Upload image
                        <input type="file" className="recipe-file-input" name="file" accept="image/*" onChange={onHandleChange} required />
                    </label>
                </section>

                <button type="submit" className="recipe-form-submit">Add Recipe</button>
            </form>
        </main>
    )
}
