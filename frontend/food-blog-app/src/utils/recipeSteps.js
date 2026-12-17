export const heatLevels = [
    { value: 'no-cook', label: 'No heat' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'oven', label: 'Oven' }
]

export const createEmptyRecipeStep = () => ({
    instruction: '',
    durationMinutes: '',
    heatLevel: '',
    temperatureC: ''
})

export const getEditableRecipeSteps = (steps, instructions) => {
    if (Array.isArray(steps) && steps.length) {
        return steps.map(step => ({
            instruction: step.instruction ?? '',
            durationMinutes: step.durationMinutes ?? '',
            heatLevel: step.heatLevel ?? '',
            temperatureC: step.temperatureC ?? ''
        }))
    }

    const legacySteps = String(instructions ?? '')
        .split(/\r?\n/)
        .map(line => line.replace(/^\s*(?:step\s*)?\d+[.)-]\s*/i, '').trim())
        .filter(Boolean)

    return legacySteps.length
        ? legacySteps.map(instruction => ({ ...createEmptyRecipeStep(), instruction }))
        : [createEmptyRecipeStep()]
}

export const formatRecipeInstructions = (steps) => steps
    .map((step, index) => `${index + 1}. ${step.instruction.trim()}`)
    .join('\n')
