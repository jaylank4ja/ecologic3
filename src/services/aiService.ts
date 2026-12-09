
let aiInstance: any = null;

async function getAI() {
  if (!aiInstance) {
    const apiKey = (process.env as any).GEMINI_API_KEY;
    
    if (!apiKey || apiKey === 'undefined' || apiKey === 'null' || apiKey === '') {
      console.warn("GEMINI_API_KEY is not defined. AI features will use fallback data.");
      return null;
    }

    try {
      const { GoogleGenAI } = await import("@google/genai");
      aiInstance = new GoogleGenAI({ apiKey });
    } catch (error) {
      console.error("Failed to initialize GoogleGenAI:", error);
      return null;
    }
  }
  return aiInstance;
}

export async function generateBrandedQuote(proposal: any, retreat: any) {
  const ai = await getAI();
  if (!ai) {
    return getFallbackData(proposal);
  }

  const { Type } = await import("@google/genai");
  
  const prompt = `
    Generate a professional, high-end branded quote for a retreat catering service.
    
    Retreat Details:
    - Title: ${retreat.title}
    - Location: ${retreat.location}
    - Dates: ${retreat.dates}
    
    Chef Proposal Details:
    - Chef Name: ${proposal.chefName}
    - Menu Description: ${proposal.menuDescription}
    - Quote Amount: £${proposal.priceQuote}
    - Status: ${proposal.status}

    The goal is to provide a "Branded Experience" where the organiser can see how this menu fits their retreat identity.
    Provide a "Branding Theme" suggestion and a polished menu summary.
    Return JSON format.
  `;

  try {
    const model = ai.getGenerativeModel({
      model: "gemini-3-flash-preview",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quoteSummary: { type: Type.STRING },
            suggestedBrandingTheme: { 
              type: Type.OBJECT,
              properties: {
                primaryColor: { type: Type.STRING, description: "hex code e.g. #2D5A27" },
                secondaryColor: { type: Type.STRING, description: "hex code e.g. #F5A623" },
                vibe: { type: Type.STRING, description: "e.g. Minimalist, Rustic, Luxury, Coastal" }
              }
            },
            menuHighlights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dishName: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            },
            marketingCopy: { type: Type.STRING, description: "A few sentences describing why this is the perfect match for the retreat." }
          },
          required: ["quoteSummary", "suggestedBrandingTheme", "menuHighlights", "marketingCopy"]
        }
      }
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    if (!text) throw new Error("No response text from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating quote:", error);
    return getFallbackData(proposal);
  }
}

function getFallbackData(proposal: any) {
  return {
    quoteSummary: `Bespoke culinary experience by ${proposal.chefName}`,
    suggestedBrandingTheme: {
      primaryColor: "#2D5A27",
      secondaryColor: "#E2F0D9",
      vibe: "Natural Wellness"
    },
    menuHighlights: [
      { dishName: "Signature Welcome Meal", description: "Seasonal ingredients from local vendors." },
      { dishName: "Wellness Breakfast", description: "Energizing superfood bowls." }
    ],
    marketingCopy: "This menu perfectly aligns with your vision for a restorative experience."
  };
}
