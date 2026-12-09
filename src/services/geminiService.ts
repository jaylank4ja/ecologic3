let aiInstance: any = null;

async function getAI() {
  if (!aiInstance) {
    const apiKey = (process.env as any).GEMINI_API_KEY;
    
    if (!apiKey || apiKey === 'undefined' || apiKey === 'null' || apiKey === '') {
      console.warn("GEMINI_API_KEY is not defined. AI features will be disabled.");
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

export async function generateFeedbackSummary(feedbacks: any[]) {
  const ai = await getAI();
  if (!ai) {
    return "AI Features are currently unavailable. Please check your configuration.";
  }

  try {
    const feedbackList = feedbacks.map(f => `- [Rating: ${f.rating}/5] ${f.comment}`).join('\n');
    
    const prompt = `
      As an expert CAFM & Energy Management consultant, analyze the following site inspection notes and generate a concise report summary.
      
      Inspection Data:
      ${feedbackList}
      
      The report should include:
      1. Executive Summary (2-3 sentences)
      2. Key Operational Strengths (bullet points)
      3. Priority Maintenance & Energy Actions (bullet points)
      4. Overall Estate Health (One word summary)
      
      Format the response in clear Markdown.
    `;

    const model = ai.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate summary. Please check your connection or reach out to support.";
  }
}

export async function chatWithConcierge(message: string, history: { role: 'user' | 'model', content: string }[]) {
  const ai = await getAI();
  if (!ai) {
    return "Demo Operations Assistant is running offline. Use the CAFM Dashboard to log/assign jobs or switch to the EMS Suite for sub-metering and utility bill audits.";
  }

  try {
    const model = ai.getGenerativeModel({ 
      model: "gemini-3-flash-preview",
      systemInstruction: `You are the VerdantOps Operations Guide, a helpful assistant for a CAFM (Computer-Aided Facility Management) and EMS (Energy Management System) platform. 
      Your tone is professional, concise, and technical. 
      You help facilities directors and building engineers log reactive/PPM work orders, track SLA compliance, inspect environmental IAQ telemetry, audit utility bills, and manage sub-metering.`
    });

    const chat = model.startChat({
      history: history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }]
      })),
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Assistant Chat Error:", error);
    return "I'm having trouble connecting right now. You can continue logging jobs, tracking sensors, and auditing bills directly in the CAFM & EMS workspaces.";
  }
}
