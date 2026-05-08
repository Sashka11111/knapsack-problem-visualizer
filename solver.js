class BruteForceSolver {
    constructor(W, weights, values) {
        this.W = W;
        this.weights = weights;
        this.values = values;
        this.n = weights.length;
        this.steps = [];
        this.generateSteps();
    }

    generateSteps() {
        let bestValue = 0;
        let bestWeight = 0;
        let bestItems = [];

        const totalCombinations = Math.pow(2, this.n);
        for (let i = 0; i < totalCombinations; i++) {
            let currentItems = [];
            let currentWeight = 0;
            let currentValue = 0;

            for (let j = 0; j < this.n; j++) {
                if ((i >> j) & 1) {
                    currentItems.push(j);
                    currentWeight += this.weights[j];
                    currentValue += this.values[j];
                }
            }

            const isValid = currentWeight <= this.W;
            let isNewBest = false;
            if (isValid && currentValue > bestValue) {
                bestValue = currentValue;
                bestWeight = currentWeight;
                bestItems = [...currentItems];
                isNewBest = true;
            }

            this.steps.push({
                idx: i,
                value: currentValue,
                weight: currentWeight,
                isValid: isValid,
                isNewBest: isNewBest,
                currentBestValue: bestValue,
                currentBestWeight: bestWeight,
                currentBestItems: [...bestItems],
                items: currentItems,
                cell: { i: 0, w: 0 } // dummy cell for UI consistency
            });
        }
    }
}

class DynamicProgrammingSolver {
    constructor(W, weights, values) {
        this.W = W;
        this.weights = weights;
        this.values = values;
        this.n = weights.length;
        this.steps = [];
        this.generateSteps();
    }

    generateSteps() {
        const n = this.n;
        const W = this.W;
        const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
        
        let bestValue = 0;
        let bestWeight = 0;
        let bestItems = [];

        for (let i = 1; i <= n; i++) {
            for (let w = 0; w <= W; w++) {
                if (this.weights[i - 1] <= w) {
                    const includeVal = this.values[i - 1] + dp[i - 1][w - this.weights[i - 1]];
                    const excludeVal = dp[i - 1][w];
                    dp[i][w] = Math.max(includeVal, excludeVal);
                } else {
                    dp[i][w] = dp[i - 1][w];
                }

                const currentItems = this.backtrack(dp, i, w);
                const currentWeight = currentItems.reduce((sum, idx) => sum + this.weights[idx], 0);
                const currentValue = dp[i][w];

                const isNewBest = currentValue > bestValue;
                if (isNewBest) {
                    bestValue = currentValue;
                    bestWeight = currentWeight;
                    bestItems = [...currentItems];
                }

                this.steps.push({
                    idx: (i - 1) * (W + 1) + w,
                    value: currentValue,
                    weight: currentWeight,
                    isValid: true,
                    isNewBest: isNewBest,
                    currentBestValue: bestValue,
                    currentBestWeight: bestWeight,
                    currentBestItems: [...bestItems],
                    items: currentItems,
                    totalSteps: n * (W + 1),
                    cell: { i, w }
                });
            }
        }
    }

    backtrack(dp, i, w) {
        const items = [];
        let currW = w;
        for (let j = i; j > 0; j--) {
            if (dp[j][currW] !== dp[j - 1][currW]) {
                items.push(j - 1);
                currW -= this.weights[j - 1];
            }
        }
        return items;
    }
}
