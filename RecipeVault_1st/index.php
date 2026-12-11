<?php

// This performs the authentication check before serving the page.
// The original page continues unmodified below.

require("auth.php");

if (isset($_SESSION['email_address'])) {
    // Session is valid, serve the page.
//    echo "<h2>You are logged in.</h2>";
//    echo "<p>Your email address is: " . $_SESSION['email_address'] . "</p>";
//    echo "<p>Your uid is: " . $_SESSION['uid'] . "</p>";
} else {
    // Session is invalid, redirect to login page.
//    $url = parse_url(
    header("HTTP/1.1 302 Found");
    header("Location: login");
    // Avoids returning the full webpage.
    exit;
//    echo "<h2>You are not logged in.</h2>";
}

?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>RecipeVault</title>

    <link rel="stylesheet" href="resources/style.css" />
    <script type="module" src="js/main.js"></script>
</head>

<body>

    <!-- ==================================================
         HEADER AND NAVIGATION
    =================================================== -->

    <a href="#mainContent" class="skip-link">Skip to content</a>

    <header>
        <p class="site-name">RecipeVault</p>

        <nav aria-label="Main navigation">
            <button id="searchPageButton" type="button">
                Search Recipes
            </button>

            <button id="myRecipesButton" type="button">
                My Recipes
            </button>

            <button id="addRecipeButton" type="button">
                Add Recipe
            </button>
            <a href="logout">
                <div class="linkButton">Log out</div>
            </a>
        </nav>
    </header>

    <main id="mainContent">

        <h1 id="pageHeading" tabindex="-1">Search Recipes</h1>

        <p id="statusMessage" role="status" aria-live="polite"></p>

        <div id="sessionNotice" class="error-message" role="alert" hidden>
            <p>
                Your session has expired. Anything you typed is still on this page.
                <a href="login" target="_blank" rel="noopener">Log in again</a>
                (opens in a new tab), then reload this page, or retry your save if
                you were in the middle of editing.
            </p>
        </div>


        <!-- ==================================================
             SEARCH AND RECIPE LIST
        =================================================== -->

        <section id="recipeListSection">

            <div class="search-box">
                <form id="searchForm" novalidate>
                    <label for="searchInput">Recipe name or ingredient</label>

                    <div class="search-controls">
                        <input
                            id="searchInput"
                            type="search" maxlength="120"
                            placeholder="Try chicken, milk, or olive oil"
                            aria-describedby="searchHelp searchError"
                        >

                        <button id="basicSearchButton" type="submit">Search</button>

                        <button
                            id="showAllButton"
                            type="button"
                            class="secondary-button"
                        >
                            Show All
                        </button>
                    </div>

                    <p id="searchHelp" class="help-text">
                        Enter part of a recipe name or one ingredient (up to 120 characters).
                    </p>

                    <p id="searchError" class="error-message" role="alert"></p>
                </form>

                <button id="advancedSearchButton" type="button"
                    class="secondary-button" aria-expanded="false"
                    aria-controls="advancedSearchPanel">Advanced Search by Ingredients</button>

                <section id="advancedSearchPanel" hidden aria-labelledby="advancedSearchHeading">
                    <h2 id="advancedSearchHeading">Search by Ingredients</h2>
                    <form id="advancedSearchForm" novalidate>
                        <label for="advancedIngredients">Ingredients to include</label>
                        <textarea id="advancedIngredients" rows="3" maxlength="1000"
                            placeholder="chicken, lemon, olive oil"
                            aria-describedby="advancedSearchHelp advancedSearchError" required></textarea>
                        <p id="advancedSearchHelp" class="help-text">
                            Separate ingredients with commas or new lines. Recipes must contain
                            all ingredients. Matches ignore capitalization and allow partial names.
                            Enter up to 20 ingredients, each up to 60 characters (1,000 characters total).
                        </p>
                        <p id="advancedSearchError" class="error-message" role="alert"></p>
                        <div class="button-row">
                            <button id="searchIngredientsButton" type="submit">Search Ingredients</button>
                            <button id="clearAdvancedSearchButton" type="button"
                                class="secondary-button">Clear Search</button>
                        </div>
                    </form>
                </section>
            </div>

            <fieldset class="recipe-filters">
                <legend>Sort and filter recipes</legend>
                <div class="filter-controls">
                    <div>
                        <label for="recipeSort">Sort by</label>
                        <select id="recipeSort">
                            <option value="default">Default order</option>
                            <option value="title-asc">Recipe name: A–Z</option>
                            <option value="title-desc">Recipe name: Z–A</option>
                            <option value="servings-asc">Servings: low to high</option>
                            <option value="servings-desc">Servings: high to low</option>
                        </select>
                    </div>
                    <div>
                        <label for="visibilityFilter">Visibility</label>
                        <select id="visibilityFilter">
                            <option value="all">All available recipes</option>
                            <option value="public">Public recipes</option>
                            <option value="private">My private recipes</option>
                        </select>
                    </div>
                    <div>
                        <label for="servingsFilter">Serving size</label>
                        <select id="servingsFilter">
                            <option value="all">Any serving size</option>
                            <option value="1-2">1–2 servings</option>
                            <option value="3-4">3–4 servings</option>
                            <option value="5-plus">5 or more servings</option>
                        </select>
                    </div>
                    <button id="resetFiltersButton" type="button"
                        class="secondary-button">Reset Filters</button>
                </div>
                <p class="help-text">Reset Filters keeps your search. Show All clears your search and filters.</p>
            </fieldset>

            <h2 id="resultsHeading">Available Recipes</h2>
            <p id="recipeCount"></p>

            <div id="recipeCards" class="recipe-grid"></div>
        </section>


        <!-- ==================================================
             ADD AND EDIT FORM
        =================================================== -->

        <section id="recipeFormSection" hidden>

            <p>
                All fields are required. Enter ingredients and instructions
                on separate lines.
            </p>

            <form id="recipeForm" novalidate>

                <p
                    id="formError"
                    class="error-message"
                    role="alert"
                    tabindex="-1"
                ></p>

                <label for="recipeTitle">Recipe name</label>

                <input
                    id="recipeTitle"
                    type="text"
                    maxlength="120"
                    aria-describedby="formError"
                    required
                >

                <div class="form-row">
                    <div>
                        <label for="recipeServings">Servings</label>

                        <input
                            id="recipeServings"
                            type="number"
                            min="1"
                            max="1000"
                            step="1"
                            value="4"
                            aria-describedby="formError"
                            required
                        >
                    </div>

                    <div>
                        <label for="recipeVisibility">Visibility</label>

                        <select id="recipeVisibility">
                            <option value="private">Private</option>
                            <option value="public">Public</option>
                        </select>
                    </div>
                </div>

                <span id="ingredientsLabel" class="label">Ingredients</span>
                <div id="recipeIngredients" role="group" aria-labelledby="ingredientsLabel">
                    <div class="ingredient-row">
                        <input
                            class="ingredientAmount"
                            type="number"
                            min="1"
                            max="1000"
                            step="1"
                            value="1"
                            aria-describedby="formError"
                            required
                        >
                        <select class="ingredientUnit">
                                <option value=""></option>
                                <option value="cups">cups</option>
                                <option value="tablespoons">tablespoons</option>
                                <option value="teaspoons">teaspoons</option>
                                <option value="grams">grams</option>
                            </select>
                        <input
                            class="ingredientName"
                            type="text"
                            maxlength="60"
                            placeholder="olive oil"
                            aria-describedby="formError"
                            required
                        >
                    </div>
                </div>

                <button
                    class="addIngredient"
                    type="button"
                    id="addIngredientButton"
                >
                Add ingredient
                </button>

                <label for="recipeInstructions">Instructions</label>

                <textarea
                    id="recipeInstructions"
                    rows="6"
                    placeholder="Rinse the rice.&#10;Cook until tender."
                    aria-describedby="formError"
                    required
                ></textarea>

                <p id="revisionMessage" class="help-text"></p>

                <div class="button-row">
                    <button id="saveRecipeButton" type="submit">
                        Save Recipe
                    </button>

                    <button
                        id="cancelButton"
                        type="button"
                        class="secondary-button"
                    >
                        Cancel
                    </button>
                </div>

            </form>
        </section>


        <!-- ==================================================
             RECIPE DETAILS
        =================================================== -->

        <section id="recipeDetailsSection" hidden>

            <p id="recipeDetailsSummary"></p>
            <div id="servingControls">
                <h3>Yield: </h3>
                <button class="secondary-button" data-multiplier="0.25">1/4</button>
                <button class="secondary-button" data-multiplier="0.5">1/2</button>
                <button data-multiplier="1">1x</button>
                <button class="secondary-button" data-multiplier="2">2x</button>
                <button class="secondary-button" data-multiplier="4">4x</button>
            </div>

            <h2>Ingredients</h2>
            <p id="recipeDetailsIngredients" class="multiline-text"></p>

            <h2>Instructions</h2>
            <p id="recipeDetailsInstructions" class="multiline-text"></p>

            <div class="button-row">
                <button id="editRecipeButton" type="button">
                    Edit Recipe
                </button>

                <button
                    id="backButton"
                    type="button"
                    class="secondary-button"
                >
                    Back to Recipes
                </button>
            </div>

            <div id="revisionHistorySection" hidden>
                <h2>Previous Published Revisions</h2>

                <div id="revisionHistory"></div>
            </div>

        </section>

    </main>


    <!-- ==================================================
         FOOTER
    =================================================== -->

    <footer>
        <p>RecipeVault — Software Engineering Team Project</p>
    </footer>

</body>
</html>
