document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('diet-form');
    const inputSection = document.getElementById('input-section');
    const resultSection = document.getElementById('result-section');
    const calorieResult = document.getElementById('calorie-result');
    const waterResult = document.getElementById('water-result');
    const weightLossResult = document.getElementById('weight-loss-result');
    const planDisplay = document.getElementById('plan-display');
    const regenerateBtn = document.getElementById('regenerate-btn');

    let currentUserData = null;

    // --- Data ---
    const keralaMeals = {
        breakfast: [
            { name: 'Puttu & Kadala Curry', calories: 350, protein: 'High' },
            { name: 'Appam & Egg Roast', calories: 320, protein: 'Medium' },
            { name: 'Idiyappam & Vegetable Stew', calories: 280, protein: 'Low' },
            { name: 'Dosa (2) & Sambar', calories: 300, protein: 'Medium' },
            { name: 'Idli (3) & Chutney', calories: 250, protein: 'Low' },
            { name: 'Upma with Banana', calories: 300, protein: 'Low' },
            { name: 'Oats Kanji with Payar', calories: 280, protein: 'High' },
            { name: 'Wheat Dosa (2) & Chutney', calories: 260, protein: 'Medium' }
        ],
        lunch: [
            { name: 'Rice (1 cup), Fish Curry, Thoran', calories: 450, protein: 'High', type: 'non-veg' },
            { name: 'Rice (1 cup), Chicken Curry, Salad', calories: 500, protein: 'High', type: 'non-veg' },
            { name: 'Rice (1 cup), Sambar, Avial', calories: 400, protein: 'Medium', type: 'veg' },
            { name: 'Rice (1 cup), Pulissery, Mezhukkupuratti', calories: 420, protein: 'Low', type: 'veg' },
            { name: 'Biryani (Small portion, Chicken)', calories: 550, protein: 'High', type: 'non-veg' },
            { name: 'Rice (1 cup), Parippu Curry, Pappadam', calories: 450, protein: 'Medium', type: 'veg' }
        ],
        dinner: [
            { name: 'Chapati (2) & Vegetable Kurma', calories: 300, protein: 'Medium' },
            { name: 'Chapati (2) & Chicken Roast (Dry)', calories: 350, protein: 'High', type: 'non-veg' },
            { name: 'Wheat Dosa (2) & Onion Chutney', calories: 260, protein: 'Low' },
            { name: 'Kanji & Payar (Light)', calories: 250, protein: 'Medium' },
            { name: 'Salad with Boiled Egg/Chickpeas', calories: 200, protein: 'High' },
            { name: 'Grilled Fish & Steamed Veggies', calories: 300, protein: 'High', type: 'non-veg' }
        ],
        snacks: [
            { name: 'Tea/Coffee (No Sugar)', calories: 40 },
            { name: 'Fruit Salad', calories: 100 },
            { name: 'Buttermilk (Sambharam)', calories: 50 },
            { name: 'Nuts (Handful)', calories: 150 }
        ]
    };

    // --- Logic ---

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const age = parseInt(document.getElementById('age').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);
        const gender = document.getElementById('gender').value;
        const activity = parseFloat(document.getElementById('activity').value);
        const goalSpeed = parseFloat(document.getElementById('goal').value); // 0.5, 1.0, 1.5
        const preference = document.getElementById('preference').value;

        currentUserData = { age, weight, height, gender, activity, goalSpeed, preference };

        generatePlan(currentUserData);

        // UI Transition
        inputSection.style.display = 'none';
        resultSection.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    regenerateBtn.addEventListener('click', () => {
        if (currentUserData) {
            generatePlan(currentUserData);
        }
    });

    function calculateCalories(data) {
        // Mifflin-St Jeor Equation
        let bmr;
        if (data.gender === 'male') {
            bmr = (10 * data.weight) + (6.25 * data.height) - (5 * data.age) + 5;
        } else {
            bmr = (10 * data.weight) + (6.25 * data.height) - (5 * data.age) - 161;
        }

        const tdee = bmr * data.activity;

        // Deficit: 1kg fat approx 7700 kcal. 
        // 0.5kg/week = 3850 kcal deficit/week = 550 kcal/day
        // Goal speed values map to: 0.5 -> 250 deficit, 1.0 -> 500 deficit, 1.5 -> 750 deficit
        // Let's adjust logic:
        // goalSpeed 0.5 (Slow) -> 0.25kg/week -> ~275 kcal deficit
        // goalSpeed 1.0 (Std) -> 0.5kg/week -> ~550 kcal deficit
        // goalSpeed 1.5 (Fast) -> 0.75kg/week -> ~825 kcal deficit

        let deficit = 0;
        let weightLossLabel = "";

        if (data.goalSpeed === 0.5) {
            deficit = 275;
            weightLossLabel = "~0.25";
        } else if (data.goalSpeed === 1.0) {
            deficit = 550;
            weightLossLabel = "~0.5";
        } else {
            deficit = 825;
            weightLossLabel = "~0.75";
        }

        let targetCalories = Math.round(tdee - deficit);

        // Safety floor
        if (data.gender === 'male' && targetCalories < 1500) targetCalories = 1500;
        if (data.gender === 'female' && targetCalories < 1200) targetCalories = 1200;

        return { targetCalories, weightLossLabel };
    }

    function calculateWater(weight) {
        // Approx 35ml per kg
        return (weight * 0.035).toFixed(1);
    }

    function getRandomItem(array, preference, type = null) {
        // Filter by preference if needed (veg/non-veg)
        // Note: 'veg' preference should exclude 'non-veg' items.
        // 'non-veg' preference includes everything.

        let filtered = array;
        if (preference === 'veg') {
            filtered = array.filter(item => item.type !== 'non-veg');
        }

        // If type is specified (e.g. snack vs meal), no change needed as arrays are separated
        const randomIndex = Math.floor(Math.random() * filtered.length);
        return filtered[randomIndex];
    }

    function generatePlan(data) {
        const { targetCalories, weightLossLabel } = calculateCalories(data);
        const waterIntake = calculateWater(data.weight);

        calorieResult.textContent = targetCalories;
        waterResult.textContent = waterIntake;
        weightLossResult.textContent = weightLossLabel;

        // Generate 7 days
        let planHTML = '';
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

        days.forEach(day => {
            const breakfast = getRandomItem(keralaMeals.breakfast, data.preference);
            const lunch = getRandomItem(keralaMeals.lunch, data.preference);
            const dinner = getRandomItem(keralaMeals.dinner, data.preference);
            const snack = getRandomItem(keralaMeals.snacks, data.preference);

            planHTML += `
                <div class="day-card">
                    <div class="day-title">${day}</div>
                    <div class="meal-row">
                        <span class="meal-name">Breakfast</span>
                        <span class="meal-desc">${breakfast.name}</span>
                    </div>
                    <div class="meal-row">
                        <span class="meal-name">Lunch</span>
                        <span class="meal-desc">${lunch.name}</span>
                    </div>
                    <div class="meal-row">
                        <span class="meal-name">Evening Snack</span>
                        <span class="meal-desc">${snack.name}</span>
                    </div>
                    <div class="meal-row">
                        <span class="meal-name">Dinner</span>
                        <span class="meal-desc">${dinner.name}</span>
                    </div>
                </div>
            `;
        });

        planDisplay.innerHTML = planHTML;
    }
});
