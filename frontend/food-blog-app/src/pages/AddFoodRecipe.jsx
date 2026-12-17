import axios from 'axios'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../api'

export default function AddFoodRecipe() {
    const [recipeData, setRecipeData] = useState({ servings: 2, category: "dinner" })
    const navigate = useNavigate()
    const onHandleChange = (e) => {
    const { name, value, files } = e.target;

    let val;

    if (name === "file") {
        val = files[0];
        console.log("Selected file:", val);
    } else if (name === "ingredients") {
        val = value.split(",");
    } else if (name === "servings") {
        val = Number(value);
    } else {
        val = value;
    }

    setRecipeData(pre => ({
        ...pre,
        [name]: val
    }));
};
const onHandleSubmit = async (e) => {
    e.preventDefault();

    try {
        if (!recipeData.file) {
            alert("Please select a recipe image!");
            return;
        }

        const formData = new FormData();

        formData.append("title", recipeData.title || "");
        formData.append("time", recipeData.time || "");
        formData.append("servings", recipeData.servings);
        formData.append("category", recipeData.category);
        formData.append("ingredients", JSON.stringify(recipeData.ingredients || []));
        formData.append("instructions", recipeData.instructions || "");
        formData.append("file", recipeData.file);

        console.log("Selected image:", formData.get("file"));

        const response = await axios.post(
            `${API_BASE_URL}/recipe`,
            formData,
            {
                headers: {
                    authorization: "bearer " + localStorage.getItem("token")
                }
            }
        );

        console.log(response.data);
        alert("Recipe added successfully!");
        navigate("/");

    } catch (error) {
        console.error("Upload error:", error.response?.data || error.message);
        alert(error.response?.data?.message || error.message);
    }
};
    return (
        <>
            <div className='container'>
                <form className='form' onSubmit={onHandleSubmit}>
                    <div className='form-control'>
                        <label>Title</label>
                        <input type="text" className='input' name="title" onChange={onHandleChange}></input>
                    </div>
                    <div className='form-control'>
                        <label>Time</label>
                        <input type="text" className='input' name="time" onChange={onHandleChange}></input>
                    </div>
                    <div className='form-control'>
                        <label htmlFor="servings">Servings</label>
                        <input id="servings" type="number" min="1" step="1" className='input' name="servings" value={recipeData.servings} onChange={onHandleChange} required></input>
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
                        <textarea type="text" className='input-textarea' name="ingredients" rows="5" onChange={onHandleChange}></textarea>
                    </div>
                    <div className='form-control'>
                        <label>Instructions</label>
                        <textarea type="text" className='input-textarea' name="instructions" rows="5" onChange={onHandleChange}></textarea>
                    </div>
                   <div className='form-control'>
    <label>Recipe Image</label>
    <input
        type="file"
        className="input"
        name="file"
        accept="image/*"
        onChange={onHandleChange}
        required
    />
</div>
                    <button type="submit">Add Recipe</button>
                </form>
            </div>
        </>
    )
}
