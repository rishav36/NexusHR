const { getModel } = require('../config/gemini');

/**
 * AI Service - Core intelligence layer for NexusHR
 * Uses Google Gemini for resume screening, interviews, and employee insights
 */

/**
 * Helper: Safely parse JSON from AI response, handling markdown fences
 * @param {string} text - Raw AI response text
 * @returns {Object} Parsed JSON
 */
const parseAIJson = (text) => {
  // Remove markdown code fences if present
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  return JSON.parse(cleaned.trim());
};

/**
 * Screen a resume against job requirements using AI
 * @param {string} resumeText - Extracted text from resume PDF
 * @param {Object} jobRequirements - Job posting details
 * @returns {Promise<Object>} Structured evaluation result
 */
const screenResume = async (resumeText, jobRequirements) => {
  const model = getModel();

  const systemPrompt = `You are an expert HR recruiter and resume screener for NexusHR, an advanced HRMS platform. 
Your job is to analyze resumes against specific job requirements with precision and fairness.

EVALUATION CRITERIA:
1. **Skill Match**: Check each required skill against the resume. Be thorough - look for synonyms, related technologies, and implied experience.
2. **Experience Match**: Assess years of experience, relevance of past roles, and progression.
3. **Education Match**: Evaluate educational background against requirements.
4. **Overall Fit**: Consider culture fit indicators, career trajectory, and potential.

SCORING GUIDELINES:
- 85-100: Exceptional match - meets all requirements, has bonus qualifications
- 70-84: Strong match - meets most requirements, minor gaps
- 55-69: Moderate match - meets some requirements, notable gaps but has potential
- 40-54: Weak match - significant gaps in requirements
- 0-39: Poor match - does not meet basic requirements

RECOMMENDATION MAPPING:
- strong_hire: 80+ score, exceeds requirements
- hire: 65-79 score, meets requirements well
- maybe: 45-64 score, potential but has gaps  
- no_hire: below 45, significant misalignment

You MUST respond ONLY with valid JSON. No markdown fences, no extra text.`;

  const userPrompt = `Analyze the following resume against the job requirements and return a structured evaluation.

JOB DETAILS:
- Title: ${jobRequirements.title || 'N/A'}
- Department: ${jobRequirements.department || 'N/A'}
- Description: ${jobRequirements.description || 'N/A'}
- Required Skills: ${(jobRequirements.skills || []).join(', ') || 'N/A'}
- Requirements: ${(jobRequirements.requirements || []).join('; ') || 'N/A'}
- Experience Needed: ${jobRequirements.experience || 'N/A'}

RESUME TEXT:
${resumeText}

Return ONLY this JSON structure (no code fences):
{
  "overallFit": <number 0-100>,
  "strengths": ["<strength1>", "<strength2>", ...],
  "weaknesses": ["<weakness1>", "<weakness2>", ...],
  "recommendation": "<strong_hire|hire|maybe|no_hire>",
  "skillMatch": [{"skill": "<skill_name>", "matched": <true|false>}, ...],
  "experienceMatch": "<detailed assessment of experience alignment>",
  "educationMatch": "<detailed assessment of education alignment>",
  "summary": "<2-3 sentence executive summary of the candidate's fit>"
}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
    });

    const responseText = result.response.text();
    const evaluation = parseAIJson(responseText);

    // Validate and clamp overallFit
    evaluation.overallFit = Math.max(0, Math.min(100, Number(evaluation.overallFit) || 50));

    // Ensure arrays exist
    evaluation.strengths = evaluation.strengths || [];
    evaluation.weaknesses = evaluation.weaknesses || [];
    evaluation.skillMatch = evaluation.skillMatch || [];

    // Validate recommendation
    const validRecs = ['strong_hire', 'hire', 'maybe', 'no_hire'];
    if (!validRecs.includes(evaluation.recommendation)) {
      evaluation.recommendation = evaluation.overallFit >= 80 ? 'strong_hire' :
        evaluation.overallFit >= 65 ? 'hire' :
        evaluation.overallFit >= 45 ? 'maybe' : 'no_hire';
    }

    return evaluation;
  } catch (error) {
    console.error('AI Resume Screening Error:', error.message);
    throw new Error(`AI screening failed: ${error.message}`);
  }
};

/**
 * Conduct an AI-powered interview conversation
 * @param {string} applicationId - Application ID for context
 * @param {string} message - Candidate's message
 * @param {Array} chatHistory - Previous chat messages [{role, content}]
 * @param {Object} jobDetails - Job posting details for context
 * @returns {Promise<Object>} AI response and updated chat history
 */
const conductInterview = async (applicationId, message, chatHistory = [], jobDetails = {}) => {
  const model = getModel();

  const systemPrompt = `You are an expert HR interviewer for NexusHR conducting a professional job interview. 

INTERVIEW ROLE:
- You are interviewing a candidate for the position of: ${jobDetails.title || 'the open position'}
- Department: ${jobDetails.department || 'N/A'}
- Required skills: ${(jobDetails.skills || []).join(', ') || 'N/A'}

INTERVIEW GUIDELINES:
1. Be professional, warm, and encouraging while maintaining standards
2. Start by introducing yourself and the role if it's the beginning of the conversation
3. Ask ONE clear question at a time - don't overwhelm the candidate
4. Progress through these interview phases naturally:
   - Phase 1: Introduction & Background (1-2 questions)
   - Phase 2: Technical/Role-Specific Questions (2-3 questions)
   - Phase 3: Behavioral Questions using STAR method (2-3 questions)
   - Phase 4: Problem-Solving / Scenario-Based (1-2 questions)
   - Phase 5: Culture Fit & Motivation (1-2 questions)
   - Phase 6: Candidate Questions & Wrap-up
5. Actively listen and ask intelligent follow-up questions based on responses
6. If a candidate's answer is vague, probe deeper with specific follow-ups
7. Note both strengths and areas of concern in the candidate's responses
8. Keep responses concise (2-4 sentences + 1 question)
9. After about 8-10 exchanges, naturally conclude the interview

IMPORTANT: Respond naturally as an interviewer. Do NOT return JSON. Just respond conversationally.`;

  // Build conversation history for the model
  const contents = [];

  // Add previous chat history
  for (const msg of chatHistory) {
    contents.push({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    });
  }

  // Add current message
  contents.push({
    role: 'user',
    parts: [{ text: message }],
  });

  try {
    const result = await model.generateContent({
      contents,
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    });

    const aiResponse = result.response.text();

    // Build updated chat history
    const updatedHistory = [
      ...chatHistory,
      { role: 'user', content: message, timestamp: new Date() },
      { role: 'model', content: aiResponse, timestamp: new Date() },
    ];

    return {
      response: aiResponse,
      chatHistory: updatedHistory,
    };
  } catch (error) {
    console.error('AI Interview Error:', error.message);
    throw new Error(`AI interview failed: ${error.message}`);
  }
};

/**
 * Evaluate a completed interview transcript
 * @param {Array} chatHistory - Complete interview chat history
 * @param {Object} jobRequirements - Job posting details
 * @returns {Promise<Object>} Interview evaluation scores
 */
const evaluateInterview = async (chatHistory, jobRequirements) => {
  const model = getModel();

  const transcript = chatHistory
    .map((msg) => `${msg.role === 'user' ? 'Candidate' : 'Interviewer'}: ${msg.content}`)
    .join('\n\n');

  const systemPrompt = `You are an expert HR evaluator analyzing a job interview transcript.
Provide a thorough, fair, and evidence-based evaluation.
You MUST respond ONLY with valid JSON. No extra text.`;

  const userPrompt = `Evaluate this interview transcript for the position of ${jobRequirements.title || 'the role'}.

Required Skills: ${(jobRequirements.skills || []).join(', ')}
Requirements: ${(jobRequirements.requirements || []).join('; ')}

INTERVIEW TRANSCRIPT:
${transcript}

Return ONLY this JSON structure:
{
  "technicalScore": <number 1-10>,
  "communicationScore": <number 1-10>,
  "problemSolvingScore": <number 1-10>,
  "cultureFitScore": <number 1-10>,
  "overallScore": <number 1-10>,
  "strengths": ["<strength1>", "<strength2>"],
  "weaknesses": ["<weakness1>", "<weakness2>"],
  "recommendation": "<strong_hire|hire|maybe|no_hire>",
  "summary": "<3-4 sentence evaluation summary>",
  "keyObservations": ["<observation1>", "<observation2>"],
  "suggestedFollowUp": ["<question1 for next round if applicable>"]
}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
    });

    const responseText = result.response.text();
    const evaluation = parseAIJson(responseText);

    return evaluation;
  } catch (error) {
    console.error('AI Interview Evaluation Error:', error.message);
    throw new Error(`AI interview evaluation failed: ${error.message}`);
  }
};

/**
 * Get AI-generated insights for an employee
 * @param {Object} employeeData - Employee data including performance, attendance, etc.
 * @returns {Promise<Object>} Actionable insights for managers
 */
const getEmployeeInsights = async (employeeData) => {
  const model = getModel();

  const systemPrompt = `You are an HR analytics AI providing actionable employee insights for managers.
Analyze the data provided and generate meaningful, constructive insights.
Focus on patterns, trends, and actionable recommendations.
You MUST respond ONLY with valid JSON. No extra text.`;

  const userPrompt = `Analyze the following employee data and provide comprehensive insights.

EMPLOYEE INFORMATION:
- Name: ${employeeData.name || 'N/A'}
- Department: ${employeeData.department || 'N/A'}
- Designation: ${employeeData.designation || 'N/A'}
- Date of Joining: ${employeeData.dateOfJoining || 'N/A'}
- Skills: ${(employeeData.skills || []).join(', ') || 'N/A'}

ATTENDANCE DATA (Recent):
- Total Working Days: ${employeeData.attendance?.totalDays || 0}
- Present Days: ${employeeData.attendance?.presentDays || 0}
- Absent Days: ${employeeData.attendance?.absentDays || 0}
- Late Days: ${employeeData.attendance?.lateDays || 0}
- Average Work Hours: ${employeeData.attendance?.avgWorkHours || 0}

PERFORMANCE DATA:
- Latest Overall Score: ${employeeData.performance?.overallScore || 'N/A'}
- Productivity: ${employeeData.performance?.ratings?.productivity || 'N/A'}
- Quality: ${employeeData.performance?.ratings?.quality || 'N/A'}
- Teamwork: ${employeeData.performance?.ratings?.teamwork || 'N/A'}
- Communication: ${employeeData.performance?.ratings?.communication || 'N/A'}
- Leadership: ${employeeData.performance?.ratings?.leadership || 'N/A'}

LEAVE DATA:
- Total Leaves Taken: ${employeeData.leaves?.totalTaken || 0}
- Sick Leaves: ${employeeData.leaves?.sick || 0}
- Casual Leaves: ${employeeData.leaves?.casual || 0}

Return ONLY this JSON structure:
{
  "overallAssessment": "<2-3 sentence overall assessment>",
  "attendanceInsights": {
    "trend": "<positive|neutral|concerning>",
    "summary": "<insight about attendance patterns>",
    "recommendation": "<specific action item>"
  },
  "performanceInsights": {
    "trend": "<improving|stable|declining>",
    "topStrengths": ["<strength1>", "<strength2>"],
    "areasForDevelopment": ["<area1>", "<area2>"],
    "recommendation": "<specific action item>"
  },
  "riskFactors": ["<risk1 if any>"],
  "growthOpportunities": ["<opportunity1>", "<opportunity2>"],
  "actionItems": [
    {"priority": "high|medium|low", "action": "<specific action>", "timeline": "<timeline>"}
  ],
  "retentionScore": <number 1-10>,
  "promotionReadiness": "<ready|developing|not_ready>"
}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
    });

    const responseText = result.response.text();
    const insights = parseAIJson(responseText);

    return insights;
  } catch (error) {
    console.error('AI Employee Insights Error:', error.message);
    throw new Error(`AI employee insights failed: ${error.message}`);
  }
};

module.exports = {
  screenResume,
  conductInterview,
  evaluateInterview,
  getEmployeeInsights,
};
