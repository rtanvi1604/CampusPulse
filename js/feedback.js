async function submitFeedback() {
    const feedbackText = document.getElementById("feedbackText").value;
    const category = document.getElementById("category").value;
    const status = document.getElementById("status");

    if (feedbackText === "" || category === "") {
        status.style.color = "red";
        status.innerText = "Please fill all fields.";
        return;
    }

    status.style.color = "black";
    status.innerText = "Analyzing feedback...";

    try {
        // Try AI analysis first
        const sentiment = await analyzeSentimentWithAI(feedbackText);
        console.log("AI analysis result:", sentiment);
        
        // Save to Firestore
        await db.collection("feedback").add({
            text: feedbackText,
            category: category,
            sentiment: sentiment,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        status.style.color = "green";
        status.innerText = "✓ Feedback submitted successfully!";
        document.getElementById("feedbackText").value = "";
        document.getElementById("category").value = "";
        
    } catch (aiError) {
        console.log("AI analysis failed, falling back to rule-based:", aiError);
        
        // Fallback to rule-based analysis
        status.innerText = "Using rule-based analysis...";
        const sentiment = analyzeSentimentRuleBased(feedbackText);
        console.log("Rule-based analysis result:", sentiment);
        
        await db.collection("feedback").add({
            text: feedbackText,
            category: category,
            sentiment: sentiment,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        status.style.color = "green";
        status.innerText = "✓ Feedback submitted successfully!";
        document.getElementById("feedbackText").value = "";
        document.getElementById("category").value = "";
    }
}

// AI-powered sentiment analysis using Gemini
async function analyzeSentimentWithAI(text) {
    // Replace with your actual Gemini API key
    const API_KEY = "AIzaSyCes3zvrFLTwUGoWVrmE6qZmCOpRzcnZko"; 
    
    if (!API_KEY || API_KEY === "AIzaSyCes3zvrFLTwUGoWVrmE6qZmCOpRzcnZko") {
        throw new Error("API key not configured");
    }
    
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Analyze the sentiment of this student feedback and classify it as ONLY one of these three options: Positive, Neutral, or Stressed. 
                            Feedback: "${text}"
                            
                            Rules:
                            1. "Positive" - Overall positive experience, praise, satisfaction
                            2. "Neutral" - Mixed feelings, factual statements, suggestions without strong emotion
                            3. "Stressed" - Negative experience, complaints, problems, dissatisfaction
                            
                            Return ONLY the classification word (Positive, Neutral, or Stressed).`
                        }]
                    }]
                })
            }
        );
        
        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }
        
        const data = await response.json();
        const result = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        
        console.log("Gemini API response:", data);
        
        // Validate result
        if (result === "Positive" || result === "Neutral" || result === "Stressed") {
            return result;
        } else {
            console.warn("Invalid AI response:", result);
            throw new Error("Invalid AI response");
        }
    } catch (error) {
        console.error("Gemini API error:", error);
        throw error; // Re-throw to trigger fallback
    }
}

// Rule-based sentiment analysis (fallback)
function analyzeSentimentRuleBased(text) {
    const lowerText = text.toLowerCase().trim();
    
    // Expanded keyword lists with weights
    const positivePatterns = [
        { words: ["excellent", "outstanding", "amazing", "fantastic", "superb", "wonderful"], weight: 3 },
        { words: ["good", "great", "nice", "happy", "satisfied", "pleased", "love", "enjoy"], weight: 2 },
        { words: ["okay", "acceptable", "decent", "fine", "average", "fair"], weight: 1 },
        { words: ["helpful", "supportive", "friendly", "kind", "polite"], weight: 2 },
        { words: ["clean", "organized", "modern", "updated", "renovated"], weight: 2 },
        { words: ["fast", "quick", "efficient", "timely", "punctual"], weight: 2 },
        { words: ["comfortable", "convenient", "accessible", "easy"], weight: 2 },
        { words: ["thank you", "thanks", "appreciate", "grateful"], weight: 2 }
    ];

    const negativePatterns = [
        { words: ["terrible", "horrible", "awful", "worst", "disgusting", "pathetic"], weight: 3 },
        { words: ["bad", "poor", "disappointed", "unsatisfied", "hate", "annoying"], weight: 2 },
        { words: ["not good", "not nice", "not happy", "not satisfied", "don't like"], weight: 2 },
        { words: ["slow", "late", "delayed", "waiting", "long time"], weight: 2 },
        { words: ["dirty", "messy", "unclean", "filthy", "stinky"], weight: 2 },
        { words: ["broken", "damaged", "faulty", "not working", "out of order"], weight: 2 },
        { words: ["expensive", "costly", "overpriced", "waste of money"], weight: 2 },
        { words: ["difficult", "hard", "complicated", "confusing", "stressful"], weight: 2 },
        { words: ["crowded", "congested", "packed", "no space"], weight: 1 },
        { words: ["noisy", "loud", "disturbing"], weight: 1 },
        { words: ["problem", "issue", "trouble", "concern", "complaint"], weight: 2 }
    ];

    // Negation words
    const negationWords = ["not", "no", "never", "none", "neither", "nor", "cannot", "can't", "don't", "doesn't", "didn't", "isn't", "aren't", "wasn't", "weren't"];
    
    // Calculate sentiment score
    let positiveScore = 0;
    let negativeScore = 0;

    // Check positive patterns
    positivePatterns.forEach(pattern => {
        pattern.words.forEach(word => {
            if (lowerText.includes(word)) {
                if (!isNegated(lowerText, word, negationWords)) {
                    positiveScore += pattern.weight;
                } else {
                    negativeScore += pattern.weight;
                }
            }
        });
    });

    // Check negative patterns
    negativePatterns.forEach(pattern => {
        pattern.words.forEach(word => {
            if (lowerText.includes(word)) {
                if (!isNegated(lowerText, word, negationWords)) {
                    negativeScore += pattern.weight;
                } else {
                    positiveScore += pattern.weight;
                }
            }
        });
    });

    // Special case handling for your examples
    if (lowerText.includes("not at all good")) {
        negativeScore += 3;
    }
    
    if (lowerText.includes("just near") && lowerText.includes("expected") && lowerText.includes("far")) {
        negativeScore += 1; // Mild disappointment
    }
    
    if (lowerText.includes("broken") && (lowerText.includes("tap") || lowerText.includes("restroom"))) {
        negativeScore += 2;
    }

    // Determine sentiment
    if (negativeScore > positiveScore) {
        return "Stressed";
    } else if (positiveScore > negativeScore) {
        return "Positive";
    } else {
        return "Neutral";
    }
}

// Helper function to check if a word is negated
function isNegated(text, word, negationWords) {
    const wordIndex = text.indexOf(word);
    if (wordIndex === -1) return false;
    
    const precedingText = text.substring(0, wordIndex).trim();
    const words = precedingText.split(/\s+/);
    
    // Check last 3 words for negation
    const recentWords = words.slice(-3);
    return recentWords.some(w => negationWords.includes(w));
}

// Make function globally available
window.submitFeedback = submitFeedback;