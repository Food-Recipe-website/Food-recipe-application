const configuredApiUrl = import.meta.env.VITE_API_URL

export const API_BASE_URL = (
    configuredApiUrl ||
    (import.meta.env.DEV
        ? 'http://localhost:5000'
        : 'https://food-recipe-application-j2zt.onrender.com')
).replace(/\/+$/, '')

export const getImageUrl = (imagePath) => {
    if (!imagePath) return ''
    if (/^https?:\/\//i.test(imagePath)) return imagePath

    const fileName = imagePath
        .replace(/^[\\/]+/, '')
        .replace(/^(?:public[\\/]+)?images[\\/]+/i, '')

    return `${API_BASE_URL}/images/${fileName}`
}
