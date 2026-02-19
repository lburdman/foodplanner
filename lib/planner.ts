import prisma from '@/lib/prisma'
// import { Ingredient, Recipe, InventoryItem, UserProfile } from '@prisma/client'

// Types for Planner
export interface PlanOption {
    recipeId: string
    recipeName: string
    score: number
    reason: string[]
    nutrition: any
    missingIngredients: string[] // List of names
}

export interface DayPlan {
    date: Date
    lunch: PlanOption[] // [A, B, C, D]
    dinner: PlanOption[]
}

const CONSTANTS = {
    SCORE_EXPIRING_SOON: 50,
    SCORE_IN_INVENTORY: 10,
    SCORE_CUISINE_MATCH: 5,
    PENALTY_REPEAT: -20,
}

export class PlannerService {

    async generateWeeklyPlan(userId: string, startDate: Date) {
        // 1. Fetch Context
        const profile = await prisma.userProfile.findUnique({ where: { userId } })
        const inventory = await prisma.inventoryItem.findMany({
            where: { userId },
            include: { ingredient: true }
        })
        const recipes = await prisma.recipe.findMany()

        // 2. Pre-process Inventory (Map ingredientId -> Quantity/Expiry)
        // Simplify: just strict name matching or ID matching if seed is consistent. 
        // In seed, inventory links to ingredients. Recipes store ingredients as JSON.
        // We need to match recipe ingredient names/IDs to inventory ingredient IDs.

        // Create a map of Available Ingredient IDs
        const inventoryMap = new Map<string, any>()
        inventory.forEach((item: any) => inventoryMap.set(item.ingredientId, item))

        // 3. Score Recipes for EACH slot
        const planSlots = []

        let currentDate = new Date(startDate)
        // Used to track history for variety penalty within the week
        const usedRecipeIds = new Set<string>()

        for (let i = 0; i < 7; i++) {

            // Lunch
            const lunchOptions = this.rankRecipes(recipes, inventoryMap, profile, usedRecipeIds, "Lunch")
            // Dinner
            const dinnerOptions = this.rankRecipes(recipes, inventoryMap, profile, usedRecipeIds, "Dinner")

            planSlots.push({
                date: new Date(currentDate),
                lunch: lunchOptions,
                dinner: dinnerOptions
            })

            // Mark top 1 choice as "used" for variety penalty in next slots (heuristic)
            if (lunchOptions.length > 0) usedRecipeIds.add(lunchOptions[0].recipeId)
            if (dinnerOptions.length > 0) usedRecipeIds.add(dinnerOptions[0].recipeId)

            // Next day
            currentDate.setDate(currentDate.getDate() + 1)
        }

        // 4. Save to DB
        const plan = await prisma.mealPlan.create({
            data: {
                userId,
                startDate,
                endDate: new Date(currentDate) // Actually 7 days later
            }
        })

        for (const slot of planSlots) {
            // Save Lunch
            await this.saveSlot(plan.id, slot.date, 'LUNCH', slot.lunch)
            // Save Dinner
            await this.saveSlot(plan.id, slot.date, 'DINNER', slot.dinner)
        }

        return plan.id
    }

    private rankRecipes(
        allRecipes: any[],
        inventoryMap: Map<string, any>,
        profile: any,
        usedRecipeIds: Set<string>,
        mealType: string
    ): PlanOption[] {
        const scored = allRecipes.map((recipe: any) => {
            let score = 0
            const reasons: string[] = []
            const missing: string[] = []

            // Parse JSON fields
            let ingredients: any[] = []
            let tags: string[] = []
            try {
                ingredients = JSON.parse(recipe.ingredients as string)
                tags = JSON.parse(recipe.tags as string)
            } catch (e) {
                return null // Skip bad data
            }

            // Hard Filter: Meal Type check (heuristic: if tags contain "Breakfast" don't Serve for Dinner unless specifically allowed?)
            // For MVP, simplistic: if recipe tags has "Breakfast", only allow for LUNCH maybe? 
            // Let's just allow all for LUNCH/DINNER unless explicitly "Breakfast" only.
            if (tags.includes('Breakfast') && mealType === 'Dinner') return null

            // 1. Availability & Expiry
            let allIngredientsAvailable = true
            let hasExpiring = false

            for (const req of ingredients) {
                const invItem = inventoryMap.get(req.ingredientId)
                if (invItem) {
                    // Check quantity (simplistic check)
                    // if (invItem.quantity >= req.qty) ... for MVP just presence
                    score += CONSTANTS.SCORE_IN_INVENTORY

                    // Expiry Check (within 3 days)
                    if (invItem.expiryDate) {
                        const daysToExpiry = (invItem.expiryDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24)
                        if (daysToExpiry <= 3 && daysToExpiry >= 0) {
                            hasExpiring = true
                            score += CONSTANTS.SCORE_EXPIRING_SOON
                        }
                    }
                } else {
                    if (req.required) {
                        allIngredientsAvailable = false
                        missing.push(req.name)
                    }
                }
            }

            if (hasExpiring) reasons.push("Uses expiring ingredients")
            if (allIngredientsAvailable) {
                reasons.push("Fully available in inventory")
                score += 20 // Bonus for full match
            } else {
                // Penalty for missing ingredients? Or just lower score.
                // score -= (missing.length * 5)
            }

            // 2. Preferences
            if (profile) {
                let prefs: string[] = []
                let dislikes: string[] = []
                try {
                    prefs = JSON.parse(profile.cuisinePrefs)
                    dislikes = JSON.parse(profile.dislikes)
                } catch { }

                // Dislikes = Exclusion
                // Check recipe name or tags or ingredients
                // MVP: just check tags/name
                const combined = (recipe.name + ' ' + tags.join(' ')).toLowerCase()
                const isDisliked = dislikes.some(d => combined.includes(d.toLowerCase()))
                if (isDisliked) return null

                // Matches Prefs
                const matchesPref = prefs.some(p => tags.map(t => t.toLowerCase()).includes(p.toLowerCase()))
                if (matchesPref) {
                    score += CONSTANTS.SCORE_CUISINE_MATCH
                    reasons.push("Matches cuisine preference")
                }
            }

            // 3. Variety
            if (usedRecipeIds.has(recipe.id)) {
                score += CONSTANTS.PENALTY_REPEAT
            }

            return {
                recipeId: recipe.id,
                recipeName: recipe.name,
                score,
                reason: reasons,
                nutrition: JSON.parse(recipe.nutrition as string),
                missingIngredients: missing
            } as PlanOption
        }).filter(Boolean) as PlanOption[] // Remove nulls

        // Sort by Score Descending
        scored.sort((a, b) => b.score - a.score)

        // Return top 4 distinct ( Plan A, B, C, D )
        return scored.slice(0, 4)
    }

    async generateWeeklyPlanAI(userId: string, startDate: Date) {
        // 1. Fetch Context
        const profile = await prisma.userProfile.findUnique({ where: { userId } })
        const inventory = await prisma.inventoryItem.findMany({
            where: { userId },
            include: { ingredient: true }
        })
        const recipes = await prisma.recipe.findMany()

        // 2. Construct Prompt
        const inventoryList = inventory.map(i => `${i.ingredient.name} (${i.quantity} ${i.unit})`).join(', ')
        const recipeList = recipes.map(r => `${r.id}: ${r.name} (Tags: ${r.tags})`).join('\n')

        const prompt = `
            You are an expert meal planner. Generate a 7-day meal plan (Lunch and Dinner) for a user.
            
            User Profile:
            - Preferences: ${profile?.cuisinePrefs || 'None'}
            - Dislikes: ${profile?.dislikes || 'None'}
            - Allergies: ${profile?.allergies || 'None'}
            - Goals: ${profile?.goals || 'None'}
            - Dietary Restrictions: ${profile?.dietaryRestrictions || 'None'}

            Available Inventory:
            ${inventoryList}

            Available Recipes (ID: Name):
            ${recipeList}

            Rules:
            1. Prioritize using available inventory to reduce waste.
            2. Respect allergies and dislikes strictly.
            3. Provide variety.
            4. Output a JSON array of 7 objects (one for each day).
            5. Each day object must have "lunch" and "dinner" fields.
            6. Each meal field must be an ARRAY of 4 options (Plan A, B, C, D).
            7. Each option must be an object with: "recipeId" (from list above), "reason" (why you chose it).
            
            Example JSON Structure:
            [
              {
                "dayOffset": 0, // 0 for start date, 1 for next day...
                "lunch": [
                   { "recipeId": "uuid...", "reason": "Uses chicken from inventory" }, 
                   { "recipeId": "uuid...", "reason": "Healthy option" }, ...
                ],
                "dinner": [...]
              },
              ...
            ]
            
            Return ONLY valid JSON.
        `

        const { model } = require('@/lib/gemini') // Lazy import to avoid circular deps if any
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()
        const startIndex = text.indexOf('[')
        const endIndex = text.lastIndexOf(']')
        if (startIndex === -1 || endIndex === -1) {
            throw new Error("Invalid JSON response from AI")
        }
        const jsonStr = text.substring(startIndex, endIndex + 1)

        const aiPlan = JSON.parse(jsonStr)

        // 3. Save to DB
        const plan = await prisma.mealPlan.create({
            data: {
                userId,
                startDate,
                endDate: new Date(new Date(startDate).setDate(startDate.getDate() + 7))
            }
        })

        for (const day of aiPlan) {
            const date = new Date(startDate)
            date.setDate(date.getDate() + day.dayOffset)

            // Hydrate options with full details
            const hydrateConfig = (options: any[]) => {
                return options.map(opt => {
                    const r = recipes.find(rc => rc.id === opt.recipeId)
                    if (!r) return null
                    return {
                        recipeId: r.id,
                        recipeName: r.name,
                        score: 99, // AI Confidence
                        reason: [opt.reason],
                        nutrition: JSON.parse(r.nutrition as string),
                        missingIngredients: [] as string[] // AI assumed availability or we'd need to calc
                    }
                }).filter((item): item is PlanOption => item !== null)
            }

            await this.saveSlot(plan.id, date, 'LUNCH', hydrateConfig(day.lunch))
            await this.saveSlot(plan.id, date, 'DINNER', hydrateConfig(day.dinner))
        }

        return plan.id
    }

    private async saveSlot(planId: string, date: Date, type: string, options: PlanOption[]) {
        if (options.length === 0) return // No options found... handle gracefully?

        await prisma.mealSlot.create({
            data: {
                planId,
                date,
                mealType: type,
                planA: JSON.stringify(options[0] || {}), // Fallback empty if < 4 options
                planB: JSON.stringify(options[1] || {}),
                planC: JSON.stringify(options[2] || {}),
                planD: JSON.stringify(options[3] || {}),
                // Default select Plan A ? Or leave null. Plan A is "recommended"
                selectedPlan: null
            }
        })
    }
}

export const plannerService = new PlannerService()
