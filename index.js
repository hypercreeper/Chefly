try {
// Ingredient search autocomplete functionality
const ingredients = [
    'Tomato', 'Onion', 'Garlic', 'Potato', 'Carrot', 'Bell Pepper', 'Broccoli', 
    'Spinach', 'Lettuce', 'Cucumber', 'Mushroom', 'Corn', 'Peas', 'Green Beans',
    'Zucchini', 'Eggplant', 'Cabbage', 'Cauliflower', 'Celery', 'Asparagus',
    'Chicken', 'Beef', 'Pork', 'Fish', 'Salmon', 'Shrimp', 'Turkey', 'Lamb',
    'Eggs', 'Milk', 'Cheese', 'Butter', 'Yogurt', 'Cream', 'Sour Cream',
    'Flour', 'Sugar', 'Salt', 'Pepper', 'Olive Oil', 'Vegetable Oil', 'Vinegar',
    'Rice', 'Pasta', 'Bread', 'Quinoa', 'Oats', 'Barley', 'Lentils', 'Beans',
    'Basil', 'Oregano', 'Thyme', 'Rosemary', 'Parsley', 'Cilantro', 'Ginger',
    'Lemon', 'Lime', 'Orange', 'Apple', 'Banana', 'Strawberry', 'Blueberry',
    'Avocado', 'Olive', 'Almond', 'Walnut', 'Peanut', 'Honey', 'Maple Syrup'
];

const searchField = document.getElementById('searchField');
const ingredientDropdown = document.getElementById('ingredientDropdown');
const ingredientChips = document.getElementById('ingredientChips');
const recipesGrid = document.querySelector('.recipesGrid');

// API Configuration - Replace with your Spoonacular API key
// Get a free API key at: https://spoonacular.com/food-api
// Note: Due to CORS restrictions, you may need to use a CORS proxy or backend server
const SPOONACULAR_API_KEY = '896887de8536440687c7e2601f9f9515'; // Replace with your API key
const SPOONACULAR_BASE_URL = 'https://api.spoonacular.com/recipes';
// Optional: Use a CORS proxy if needed (e.g., https://cors-anywhere.herokuapp.com/)
const USE_CORS_PROXY = false;
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';

// Get currently selected ingredients
function getSelectedIngredients() {
    const chips = ingredientChips.querySelectorAll('.chip');
    return Array.from(chips).map(chip => chip.textContent.trim());
}

// Add ingredient as chip
function addIngredientChip(ingredientName) {
    const selected = getSelectedIngredients();
    // Don't add if already selected
    if (selected.includes(ingredientName)) {
        return;
    }
    
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = ingredientName;
    chip.addEventListener('click', function() {
        chip.remove();
    });
    ingredientChips.appendChild(chip);
    
    // Clear search field
    searchField.value = '';
    hideDropdown();
}

// Show dropdown with filtered ingredients
function showDropdown(filteredIngredients) {
    ingredientDropdown.innerHTML = '';
    
    if (filteredIngredients.length === 0) {
        hideDropdown();
        return;
    }
    
    filteredIngredients.forEach(ingredient => {
        const item = document.createElement('div');
        item.className = 'ingredientDropdownItem';
        item.textContent = ingredient;
        item.addEventListener('click', function() {
            addIngredientChip(ingredient);
        });
        ingredientDropdown.appendChild(item);
    });
    
    // Position dropdown below the searchBar
    const searchBar = document.querySelector('.searchBar');
    const searchBarRect = searchBar.getBoundingClientRect();
    ingredientDropdown.style.top = (searchBarRect.bottom + 5) + 'px';
    ingredientDropdown.style.left = searchBarRect.left + 'px';
    ingredientDropdown.style.width = searchBarRect.width + 'px';
    
    ingredientDropdown.classList.add('show');
}

// Hide dropdown
function hideDropdown() {
    ingredientDropdown.classList.remove('show');
}

// Filter ingredients based on search input
function filterIngredients(searchTerm) {
    const selected = getSelectedIngredients();
    const term = searchTerm.toLowerCase().trim();
    
    if (term === '') {
        hideDropdown();
        return;
    }
    
    const filtered = ingredients.filter(ingredient => {
        const lowerIngredient = ingredient.toLowerCase();
        return lowerIngredient.includes(term) && !selected.includes(ingredient);
    });
    
    showDropdown(filtered);
}

// Event listeners
searchField.addEventListener('input', function(e) {
    filterIngredients(e.target.value);
});

searchField.addEventListener('focus', function(e) {
    if (e.target.value.trim() !== '') {
        filterIngredients(e.target.value);
    }
});

// Hide dropdown when clicking outside
document.addEventListener('click', function(e) {
    if (!searchField.contains(e.target) && !ingredientDropdown.contains(e.target)) {
        hideDropdown();
    }
});

// Reposition dropdown on scroll or resize
function repositionDropdown() {
    if (ingredientDropdown.classList.contains('show')) {
        const searchBar = document.querySelector('.searchBar');
        const searchBarRect = searchBar.getBoundingClientRect();
        ingredientDropdown.style.top = (searchBarRect.bottom + 5) + 'px';
        ingredientDropdown.style.left = searchBarRect.left + 'px';
        ingredientDropdown.style.width = searchBarRect.width + 'px';
    }
}

window.addEventListener('scroll', repositionDropdown);
window.addEventListener('resize', repositionDropdown);

// Search for recipes using ingredients
async function searchRecipes(ingredients) {
    if (ingredients.length === 0) {
        alert('Please add at least one ingredient to search for recipes.');
        return;
    }

    // Show loading state
    recipesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #555;">Searching for recipes...</div>';

    try {
        // Build ingredients query string
        const ingredientsString = ingredients.join(',+');
        
        // Use Spoonacular API - if no API key, use a mock response for demo
        let recipes = [];
        
        if (SPOONACULAR_API_KEY && SPOONACULAR_API_KEY !== 'YOUR_API_KEY_HERE') {
            let url = `${SPOONACULAR_BASE_URL}/findByIngredients?ingredients=${ingredientsString}&number=12&apiKey=${SPOONACULAR_API_KEY}`;
            
            // Add CORS proxy if needed
            if (USE_CORS_PROXY) {
                url = CORS_PROXY + url;
            }
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('API request failed');
            }
            
            recipes = await response.json();
        } else {
            // Fallback: Use a CORS proxy or mock data for demo
            // Note: For production, you'll need to add your API key
            console.warn('API key not set. Using demo mode. Add your Spoonacular API key to enable real recipe search.');
            recipes = getMockRecipes(ingredients);
        }

        displayRecipes(recipes);
    } catch (error) {
        console.error('Error fetching recipes:', error);
        recipesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #ff8a8a;">Error loading recipes. Please try again later.</div>';
    }
}

// Mock recipes for demo (when API key is not set)
function getMockRecipes(ingredients) {
    return [
        {
            id: 1,
            title: 'Tomato Pasta',
            image: 'https://via.placeholder.com/200',
            missedIngredientCount: 0,
            usedIngredientCount: ingredients.length,
            missedIngredients: [],
            usedIngredients: ingredients.map(ing => ({ name: ing }))
        },
        {
            id: 2,
            title: 'Fresh Salad Bowl',
            image: 'https://via.placeholder.com/200',
            missedIngredientCount: 1,
            usedIngredientCount: ingredients.length - 1,
            missedIngredients: [{ name: 'Lettuce' }],
            usedIngredients: ingredients.slice(0, -1).map(ing => ({ name: ing }))
        },
        {
            id: 3,
            title: 'Simple Stir Fry',
            image: 'https://via.placeholder.com/200',
            missedIngredientCount: 0,
            usedIngredientCount: ingredients.length,
            missedIngredients: [],
            usedIngredients: ingredients.map(ing => ({ name: ing }))
        }
    ];
}

// Display recipes in the grid
function displayRecipes(recipes) {
    recipesGrid.innerHTML = '';
    
    if (recipes.length === 0) {
        recipesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #555;">No recipes found. Try adding different ingredients!</div>';
        return;
    }

    recipes.forEach(recipe => {
        const recipeLink = document.createElement('a');
        recipeLink.href = 'recipe.html';
        recipeLink.className = 'hiddenLink';
        recipeLink.addEventListener('click', function(e) {
            // Store recipe ID in localStorage to pass to recipe page
            localStorage.setItem('selectedRecipeId', recipe.id);
            localStorage.setItem('selectedRecipeTitle', recipe.title);
        });

        const recipeItem = document.createElement('div');
        recipeItem.className = 'recipeItem';

        const recipeImage = document.createElement('img');
        recipeImage.className = 'recipeItem';
        recipeImage.src = recipe.image || 'https://via.placeholder.com/200';
        recipeImage.alt = recipe.title;
        recipeImage.onerror = function() {
            this.src = 'https://via.placeholder.com/200';
        };

        const recipeTitle = document.createElement('h2');
        recipeTitle.textContent = recipe.title;

        const recipeChips = document.createElement('div');
        recipeChips.className = 'chips recipeChips';
        
        // Add difficulty/time chips (mock data for demo)
        const difficultyChip = document.createElement('div');
        difficultyChip.className = 'chip recipeChip';
        difficultyChip.textContent = 'Easy';
        recipeChips.appendChild(difficultyChip);

        const timeChip = document.createElement('div');
        timeChip.className = 'chip recipeChip';
        timeChip.textContent = '30 Mins';
        recipeChips.appendChild(timeChip);

        // Add used ingredients count
        if (recipe.usedIngredientCount) {
            const usedChip = document.createElement('div');
            usedChip.className = 'chip recipeChip';
            usedChip.textContent = `${recipe.usedIngredientCount} Ingredients`;
            recipeChips.appendChild(usedChip);
        }

        recipeItem.appendChild(recipeImage);
        recipeItem.appendChild(recipeTitle);
        recipeItem.appendChild(recipeChips);

        recipeLink.appendChild(recipeItem);
        recipesGrid.appendChild(recipeLink);
    });
}

// Allow Enter key to search for recipes, or add first suggestion if dropdown is open
searchField.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        const firstItem = ingredientDropdown.querySelector('.ingredientDropdownItem');
        if (firstItem && ingredientDropdown.classList.contains('show')) {
            // If dropdown is open, add the first suggestion
            firstItem.click();
        } else {
            // Otherwise, search for recipes with current ingredients
            const ingredients = getSelectedIngredients();
            searchRecipes(ingredients);
        }
        e.preventDefault();
    } else if (e.key === 'Backspace' && searchField.value === '') {
        // Delete the last chip if input is empty
        const chips = ingredientChips.querySelectorAll('.chip');
        if (chips.length > 0) {
            chips[chips.length - 1].remove();
        }
        e.preventDefault();
    }
});

// Add click handlers to existing chips (like the "Tomato" chip)
document.addEventListener('DOMContentLoaded', function() {
    const existingChips = ingredientChips.querySelectorAll('.chip');
    existingChips.forEach(chip => {
        chip.addEventListener('click', function() {
            chip.remove();
        });
    });
});
}
catch(error) {
    console.error(error);
}
var prevVal = false;
const stickyElement = document.getElementsByClassName('header')[0];
const headerRoot = document.getElementsByClassName("headerRoot")[0];

function map(x, in_min, in_max, out_min, out_max) {
  return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
}
function formatDuration(timerDuration) {
  // Convert string to number of minutes
  const minutes = parseInt(timerDuration, 10);

  // Convert minutes to total seconds
  const totalSeconds = minutes * 60;

  // Calculate H, M, S
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  // Format with leading zeros
  const hh = String(hours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');

  return `${hh}:${mm}:${ss}`;
}
function checkScroll() {
    var scrollLevel = window.scrollY;
    // console.log(scrollLevel);
  if(scrollLevel < 27) {
    
    // stickyElement.style.backgroundColor = "red";
    var convert = map(scrollLevel, 25, 0, 0,25);
    console.log(convert);
    headerRoot.style.marginLeft = convert + "px";
    headerRoot.style.marginRight = convert + "px";
    headerRoot.style.borderRadius = convert + "px";
  }
  else {
    headerRoot.style.marginLeft = "0px";
    headerRoot.style.marginRight = "0px";
    headerRoot.style.borderRadius = "0px";

    // stickyElement.style.backgroundColor = "lime";
  }
}
checkScroll();
window.addEventListener('scroll', (ev) => {
    checkScroll();
});

var state = "stopped";
var timerDuration = "";
const directions = document.getElementById("directions");
const timerLabel = document.getElementsByClassName("timerDigital")[0];
const DF = directions.innerText.toLowerCase().trim();
function findTimer() {
    if(DF.includes("minutes")) {
        var intIndex = 0;
        var stopIndex = 0;
        for(var i = DF.indexOf("minutes")-8; i < DF.length; i++) {
            if(!isNaN(parseInt(DF.charAt(i)))) {
                intIndex = i;
                for(var j = i; j < DF.length; j++) {
                    if(isNaN(parseInt(DF.charAt(j)))) {
                        stopIndex = j;
                        break;
                    }
                }
                break;
            }
        }
        timerDuration = DF.substring(intIndex,stopIndex);
        timerLabel.innerText = formatDuration(timerDuration);
    }
}
findTimer();
const timerButtons = document.getElementsByClassName("timerButton");
function resetAll() {
    for(var i = 0; i < timerButtons.length; i++) {
        timerButtons[i].style.boxShadow = "";
        timerButtons[i].style.backgroundColor = "";
    }
}
for(var i = 0; i < timerButtons.length; i++) {
    timerButtons[i].addEventListener("click", function(e) {
        console.log(this);
        if(this.classList.contains("stop")) {
            state = "stopped";
            resetAll();
            // this.style.boxShadow = "0px 2px 10px 0px var(--shadow-color) inset";
        }
        else if(this.classList.contains("pause")) {
            state = "paused";
            resetAll();
            this.style.boxShadow = "0px 2px 10px 0px var(--shadow-color) inset";
            timerButtons[2].style.backgroundColor = "var(--green)";
            this.style.backgroundColor = "white";
        }
        else if(this.classList.contains("play")) {
            state = "running";
            resetAll();
            this.style.boxShadow = "0px 2px 10px 0px var(--shadow-color) inset";
            timerButtons[1].style.backgroundColor = "var(--yellow)";
            this.style.backgroundColor = "white";
        }
    })
}
function updateHands(hour, min, sec) {
    document.getElementsByClassName("hour")[0].style.transform = "rotate(" + map(hour, 0, 60, 360, 0) + "deg)";
    document.getElementsByClassName("minute")[0].style.transform = "rotate(" + map(min, 0, 60, 360, 0) + "deg)";
    document.getElementsByClassName("second")[0].style.transform = "rotate(" + map(sec, 0, 60, 360, 0) + "deg)";
}
var result = formatDuration(timerDuration);
setInterval(function() {
    var hour = parseInt(result.split(":")[0]);
    var min = parseInt(result.split(":")[1]);
    var sec = parseInt(result.split(":")[2]);
    var formattables = [hour<10?"0"+hour:hour, min<10?"0"+min:min, sec<10?"0"+sec:sec]
    if(state == "running") {
        if(hour > 0 && min == 0 && sec == 0) {
            console.log("Hour Decremented");
            hour--;
            min = 60;
            formattables = [hour<10?"0"+hour:hour, min<10?"0"+min:min, sec<10?"0"+sec:sec]
            result = formattables[0] + ":" + formattables[1] + ":" + formattables[2];
        }
        if(min > 0 && sec == 0) {
            console.log("Minute Decremented");
            min--;
            sec = 60;
            formattables = [hour<10?"0"+hour:hour, min<10?"0"+min:min, sec<10?"0"+sec:sec]
            result = formattables[0] + ":" + formattables[1] + ":" + formattables[2];
        }
        if(sec > 0) {
            console.log("Second Decremented");
            sec--;
            formattables = [hour<10?"0"+hour:hour, min<10?"0"+min:min, sec<10?"0"+sec:sec]
            result = formattables[0] + ":" + formattables[1] + ":" + formattables[2];
        }
        updateHands(hour, min, sec);
        timerLabel.innerText = result;
    }
}, 1000);
setInterval(function() {
    if(state == "stopped") {
        findTimer();
        result = formatDuration(timerDuration);
        updateHands(formatDuration(timerDuration).split(":")[0], formatDuration(timerDuration).split(":")[1], formatDuration(timerDuration).split(":")[2])
    }
},100);