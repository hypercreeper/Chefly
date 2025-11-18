// Recipe page functionality
// API Configuration - should match index.js
const SPOONACULAR_API_KEY = '896887de8536440687c7e2601f9f9515';
const SPOONACULAR_BASE_URL = 'https://api.spoonacular.com/recipes';
const USE_CORS_PROXY = false;
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';

// Get recipe ID from localStorage
const recipeId = localStorage.getItem('selectedRecipeId');

if (recipeId) {
    loadRecipeDetails(recipeId);
} else {
    // No recipe selected, show default or error message
    console.warn('No recipe ID found. Please select a recipe from the home page.');
}

async function loadRecipeDetails(recipeId) {
    try {
        // Show loading state
        const ingredientsList = document.getElementById('ingredients');
        const directionsList = document.getElementById('directions');
        const recipeImage = document.querySelector('.recipeImage');
        
        ingredientsList.innerHTML = '<li>Loading ingredients...</li>';
        directionsList.innerHTML = '<li>Loading instructions...</li>';
        
        // Fetch recipe information
        let url = `${SPOONACULAR_BASE_URL}/${recipeId}/information?apiKey=${SPOONACULAR_API_KEY}`;
        
        if (USE_CORS_PROXY) {
            url = CORS_PROXY + url;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch recipe details');
        }
        
        const recipe = await response.json();
        
        // Update recipe image
        if (recipeImage && recipe.image) {
            recipeImage.src = recipe.image;
            recipeImage.alt = recipe.title || 'Recipe image';
            recipeImage.onerror = function() {
                this.src = 'https://via.placeholder.com/400';
            };
        }
        
        // Update ingredients list
        if (ingredientsList && recipe.extendedIngredients) {
            ingredientsList.innerHTML = '';
            recipe.extendedIngredients.forEach(ingredient => {
                const li = document.createElement('li');
                // Format ingredient with amount and unit
                let ingredientText = '';
                if (ingredient.amount) {
                    ingredientText += `${ingredient.amount} `;
                }
                if (ingredient.unit) {
                    ingredientText += `${ingredient.unit} `;
                }
                ingredientText += ingredient.name;
                li.textContent = ingredientText;
                ingredientsList.appendChild(li);
            });
        }
        
        // Update directions/instructions
        if (directionsList) {
            directionsList.innerHTML = '';
            
            if (recipe.analyzedInstructions && recipe.analyzedInstructions.length > 0) {
                // Use analyzed instructions (structured format)
                const steps = recipe.analyzedInstructions[0].steps;
                steps.forEach(step => {
                    const li = document.createElement('li');
                    li.textContent = step.step;
                    directionsList.appendChild(li);
                });
            } else if (recipe.instructions) {
                // Fallback: parse HTML instructions
                // Remove HTML tags and split by various delimiters
                let cleanInstructions = recipe.instructions
                    .replace(/<[^>]*>/g, '') // Remove HTML tags
                    .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
                    .trim();
                
                // Try to split by numbered steps (1., 2., etc.) or line breaks
                let instructions = [];
                if (cleanInstructions.match(/\d+\./)) {
                    // Split by numbered steps
                    instructions = cleanInstructions
                        .split(/\d+\.\s*/)
                        .filter(step => step.trim().length > 0);
                } else {
                    // Split by line breaks or periods followed by space
                    instructions = cleanInstructions
                        .split(/\n+|\.\s+(?=[A-Z])/)
                        .filter(step => step.trim().length > 0);
                }
                
                if (instructions.length === 0) {
                    // If no clear split, use the whole text as one instruction
                    instructions = [cleanInstructions];
                }
                
                instructions.forEach(instruction => {
                    const li = document.createElement('li');
                    li.textContent = instruction.trim();
                    directionsList.appendChild(li);
                });
            } else {
                // No instructions available
                const li = document.createElement('li');
                li.textContent = 'No instructions available for this recipe.';
                li.style.color = '#999';
                directionsList.appendChild(li);
            }
        }
        
        // Update page title if there's a title element
        const recipeTitle = localStorage.getItem('selectedRecipeTitle');
        if (recipeTitle) {
            document.title = recipeTitle + ' - Chefly';
        }
        
    } catch (error) {
        console.error('Error loading recipe details:', error);
        const ingredientsList = document.getElementById('ingredients');
        const directionsList = document.getElementById('directions');
        
        if (ingredientsList) {
            ingredientsList.innerHTML = '<li style="color: #ff8a8a;">Error loading ingredients. Please try again.</li>';
        }
        if (directionsList) {
            directionsList.innerHTML = '<li style="color: #ff8a8a;">Error loading instructions. Please try again.</li>';
        }
    }
}

