// A function (not a constant) so each call returns fresh objects
// and the author ID doesn't have to be a global.
export function makeSampleRecipes(authorId) {
    return [
        {
        id: 1, 
        authorId, 
        title: "Lemon Chicken",
        servings: 4,
        visibility: "public",
        ingredients: [
            { name: "chicken breasts", count: 2, unit: null },
            { name: "lemon", count: 1, unit: null },
            { name: "olive oil", count: 1, unit: "tbsp" },
        ],
        instructions: 
            "Heat the olive oil in a pan.\n" +
            "Cook the chicken thoroughly.\n" +
            "Add lemon juice before serving.",
        revision: 1, 
        availRevisions: { 
            pub: [1],
            priv: null 
        }, 
        history: new Map(),
        },

        {
            id: 2,
            authorId: authorId + 1,
            title: "Tomato Basil Pasta",
            servings: 2,
            visibility: "public",
            ingredients: [
                { name: "pasta", count: 200, unit: "g" },
                { name: "tomatoes", count: 1, unit: null },
                { name: "basil leaves", count: 6, unit: null }
            ],
            instructions:
                "Boil the pasta.\n" +
                "Cook the tomatoes in a separate pan.\n" +
                "Combine the pasta, tomatoes, and basil.",
            revision: 1,
            availRevisions: {
                pub: [1],
                priv: null
            },
            history: new Map()
        },

        {
            id: 3,
            authorId,
            title: "Weekend Pancakes",
            servings: 4,
            visibility: "private",
            ingredients: [
                { name: "flour", count: 1, unit: "cup" },
                { name: "milk", count: 1, unit: "cup" },
                { name: "egg", count: 1, unit: null }
            ],
            instructions:
                "Mix the ingredients.\n" +
                "Pour small portions onto a warm skillet.\n" +
                "Cook both sides until done.",
            revision: 1,
            availRevisions: {
                pub: null,
                priv: [1]
            },
            history: new Map()
        },

        {
            id: 4,
            authorId,
            title: "Lentil Stew",
            servings: 4,
            visibility: "private",
            ingredients: [
                { name: "lentils", count: 2, unit: "cup" },
                { name: "vegetable stock", count: 2, unit: "cup" },
                { name: "tomato paste", count: 1, unit: "tbsp" }
            ],
            instructions:
                "Brown tomato paste in a pot.\n" +
                "Add remaining ingredients.\n" +
                "Let simmer for 30 minutes.",
            revision: 1,
            availRevisions: {
                pub: null,
                priv: [1]
            },
            history: new Map()
        }
    ];
}