// Retrieves the backend API URL from the environment variables.
const configuredApiUrl = import.meta.env.VITE_API_URL
// Defines the base URL for backend API requests.
// Uses the configured environment URL when available.
// Otherwise, selects the local development server or deployed backend URL.
// Removes trailing slashes from the URL.
export const API_BASE_URL = (
    configuredApiUrl ||
    (import.meta.env.DEV
        ? 'http://localhost:5000'
        : 'https://food-recipe-application-j2zt.onrender.com')
).replace(/\/+$/, '')
// Generates the complete URL for displaying recipe images.
// Returns an empty string when no image path is provided.
// Keeps existing HTTP or HTTPS URLs unchanged.
// Converts local image paths into backend image URLs.
export const getImageUrl = (imagePath) => {
    if (!imagePath) return ''
    if (/^https?:\/\//i.test(imagePath)) return imagePath

    const fileName = imagePath
        .replace(/^[\\/]+/, '')
        .replace(/^(?:public[\\/]+)?images[\\/]+/i, '')

    return `${API_BASE_URL}/images/${fileName}`
}
