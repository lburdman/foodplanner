import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
    try {
        console.log('Seeding database via API...')

        // Clean up existing data
        await prisma.mealLog.deleteMany()
        await prisma.mealSlot.deleteMany()
        await prisma.mealPlan.deleteMany()
        await prisma.inventoryItem.deleteMany()
        await prisma.userProfile.deleteMany()
        await prisma.user.deleteMany()
        await prisma.recipe.deleteMany()
        await prisma.ingredient.deleteMany()

        // 1. Create Ingredients
        const ingredientsData = [
            { name: 'Chicken Breast', category: 'Meat', synonyms: JSON.stringify(['Chicken', 'Chicken Fillet']) },
            { name: 'Rice', category: 'Grains', synonyms: JSON.stringify(['White Rice', 'Basmati Rice']) },
            { name: 'Broccoli', category: 'Produce', synonyms: JSON.stringify(['Broccolli']) },
            { name: 'Pasta', category: 'Grains', synonyms: JSON.stringify(['Spaghetti', 'Penne']) },
            { name: 'Tomato Sauce', category: 'Pantry', synonyms: JSON.stringify(['Marinara']) },
            { name: 'Ground Beef', category: 'Meat', synonyms: JSON.stringify(['Minced Meat']) },
            { name: 'Lettuce', category: 'Produce', synonyms: JSON.stringify(['Salad Greens']) },
            { name: 'Tomato', category: 'Produce', synonyms: JSON.stringify(['Tomatoes']) },
            { name: 'Cucumber', category: 'Produce', synonyms: JSON.stringify([]) },
            { name: 'Olive Oil', category: 'Pantry', synonyms: JSON.stringify([]) },
            { name: 'Egg', category: 'Dairy', synonyms: JSON.stringify(['Eggs']) },
            { name: 'Milk', category: 'Dairy', synonyms: JSON.stringify([]) },
            { name: 'Carrot', category: 'Produce', synonyms: JSON.stringify(['Carrots']) },
            { name: 'Onion', category: 'Produce', synonyms: JSON.stringify(['Onions']) },
            { name: 'Garlic', category: 'Produce', synonyms: JSON.stringify([]) },
            { name: 'Cheese', category: 'Dairy', synonyms: JSON.stringify(['Cheddar', 'Mozzarella']) },
            { name: 'Bread', category: 'Bakery', synonyms: JSON.stringify(['Toast']) },
            { name: 'Potato', category: 'Produce', synonyms: JSON.stringify(['Potatoes']) },
            { name: 'Salmon', category: 'Fish', synonyms: JSON.stringify(['Salmon Fillet']) },
            { name: 'Lemon', category: 'Produce', synonyms: JSON.stringify([]) },
        ]

        const ingredients: any[] = []
        for (const ing of ingredientsData) {
            const created = await prisma.ingredient.create({ data: ing })
            ingredients.push(created)
        }

        // Helper to find ingredient ID by name
        const getIngId = (name: string) => ingredients.find(i => i.name === name)?.id || ''

        // 2. Create Recipes
        const recipesData = [
            {
                name: 'Grilled Chicken with Rice & Broccoli',
                description: 'A healthy and simple meal perfect for dinner.',
                instructions: 'Grill chicken. Cook rice. Steam broccoli.',
                prepTime: 30,
                servings: 2,
                tags: JSON.stringify(['High Protein', 'Healthy', 'Dinner']),
                nutrition: JSON.stringify({ kcal: 450, protein: 40, carbs: 45, fat: 10, source: 'Internal' }),
                ingredients: JSON.stringify([
                    { ingredientId: getIngId('Chicken Breast'), name: 'Chicken Breast', qty: 200, unit: 'g', required: true },
                    { ingredientId: getIngId('Rice'), name: 'Rice', qty: 150, unit: 'g', required: true },
                    { ingredientId: getIngId('Broccoli'), name: 'Broccoli', qty: 100, unit: 'g', required: true },
                    { ingredientId: getIngId('Olive Oil'), name: 'Olive Oil', qty: 1, unit: 'tbsp', required: true }
                ])
            },
            {
                name: 'Spaghetti Bolognese',
                description: 'Classic Italian pasta dish with meat sauce.',
                instructions: 'Cook pasta. Brown beef with onions and garlic. Add tomato sauce and simmer.',
                prepTime: 40,
                servings: 4,
                tags: JSON.stringify(['Italian', 'Comfort Food', 'Dinner']),
                nutrition: JSON.stringify({ kcal: 600, protein: 25, carbs: 80, fat: 20, source: 'Internal' }),
                ingredients: JSON.stringify([
                    { ingredientId: getIngId('Pasta'), name: 'Pasta', qty: 400, unit: 'g', required: true },
                    { ingredientId: getIngId('Ground Beef'), name: 'Ground Beef', qty: 300, unit: 'g', required: true },
                    { ingredientId: getIngId('Tomato Sauce'), name: 'Tomato Sauce', qty: 1, unit: 'jar', required: true },
                    { ingredientId: getIngId('Onion'), name: 'Onion', qty: 1, unit: 'pc', required: true },
                    { ingredientId: getIngId('Garlic'), name: 'Garlic', qty: 2, unit: 'clove', required: true }
                ])
            },
            {
                name: 'Fresh Garden Salad',
                description: 'Light and refreshing salad.',
                instructions: 'Chop lettuce, tomatoes, cucumber. Toss with dressing.',
                prepTime: 10,
                servings: 1,
                tags: JSON.stringify(['Low Calorie', 'Vegetarian', 'Lunch', 'Quick']),
                nutrition: JSON.stringify({ kcal: 150, protein: 2, carbs: 10, fat: 10, source: 'Internal' }),
                ingredients: JSON.stringify([
                    { ingredientId: getIngId('Lettuce'), name: 'Lettuce', qty: 50, unit: 'g', required: true },
                    { ingredientId: getIngId('Tomato'), name: 'Tomato', qty: 1, unit: 'pc', required: true },
                    { ingredientId: getIngId('Cucumber'), name: 'Cucumber', qty: 0.5, unit: 'pc', required: true },
                    { ingredientId: getIngId('Olive Oil'), name: 'Olive Oil', qty: 1, unit: 'tbsp', required: true }
                ])
            },
            {
                name: 'Scrambled Eggs on Toast',
                description: 'Quick breakfast or light dinner.',
                instructions: 'Beat eggs with milk. Scramble in pan. Serve on toast.',
                prepTime: 10,
                servings: 1,
                tags: JSON.stringify(['Breakfast', 'Quick', 'Protein']),
                nutrition: JSON.stringify({ kcal: 350, protein: 18, carbs: 25, fat: 20, source: 'Internal' }),
                ingredients: JSON.stringify([
                    { ingredientId: getIngId('Egg'), name: 'Egg', qty: 2, unit: 'pc', required: true },
                    { ingredientId: getIngId('Milk'), name: 'Milk', qty: 20, unit: 'ml', required: false },
                    { ingredientId: getIngId('Bread'), name: 'Bread', qty: 2, unit: 'slice', required: true },
                    { ingredientId: getIngId('Olive Oil'), name: 'Olive Oil', qty: 1, unit: 'tsp', required: true }
                ])
            },
            {
                name: 'Baked Salmon with Asparagus',
                description: 'Healthy fatty fish dinner.',
                instructions: 'Bake salmon with lemon and asparagus.',
                prepTime: 25,
                servings: 2,
                tags: JSON.stringify(['Fish', 'Healthy', 'Dinner', 'Low Carb']),
                nutrition: JSON.stringify({ kcal: 400, protein: 35, carbs: 5, fat: 25, source: 'Internal' }),
                ingredients: JSON.stringify([
                    { ingredientId: getIngId('Salmon'), name: 'Salmon', qty: 300, unit: 'g', required: true },
                    { ingredientId: getIngId('Lemon'), name: 'Lemon', qty: 1, unit: 'pc', required: true },
                    { ingredientId: getIngId('Olive Oil'), name: 'Olive Oil', qty: 1, unit: 'tbsp', required: true }
                ])
            }
        ]

        for (const recipe of recipesData) {
            await prisma.recipe.create({ data: recipe })
        }

        // 3. Create Demo User
        const password = await bcrypt.hash('password123', 10)
        const user = await prisma.user.create({
            data: {
                email: 'demo@example.com',
                password: password,
                name: 'Demo User',
                profile: {
                    create: {
                        cuisinePrefs: JSON.stringify(['Italian', 'American']),
                        dislikes: JSON.stringify(['Cilantro']),
                        allergies: JSON.stringify([]),
                        goals: JSON.stringify({ type: 'maintain', proteinTarget: 100 }),
                        dietaryRestrictions: JSON.stringify([])
                    }
                },
                inventory: {
                    create: [
                        { ingredientId: getIngId('Chicken Breast'), quantity: 500, unit: 'g' },
                        { ingredientId: getIngId('Rice'), quantity: 1000, unit: 'g' },
                        { ingredientId: getIngId('Pasta'), quantity: 500, unit: 'g' },
                        { ingredientId: getIngId('Tomato Sauce'), quantity: 2, unit: 'jar' },
                        { ingredientId: getIngId('Egg'), quantity: 6, unit: 'pc' }
                    ]
                }
            }
        })

        return NextResponse.json({ success: true, message: 'Database seeded!', user: user.email })
    } catch (e: any) {
        console.error(e)
        return NextResponse.json({ success: false, error: e.message }, { status: 500 })
    }
}
