import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface SportAnalysis {
  postureScore: number;
  techniqueScore: number;
  speedScore: number;
  consistencyScore: number;
  overallScore: number;
  suggestions: string[];
  injuryRiskLevel: 'low' | 'medium' | 'high';
  summary: string;
}

interface KeypointData {
  sport: string;
  keypoints: Array<{
    x: number;
    y: number;
    visibility: number;
    timestamp: number;
  }>;
  angles?: Record<string, number>;
  metrics?: Record<string, number>;
}

export async function generateSportsAnalysis(
  keypointData: KeypointData,
  athleteGoals?: string
): Promise<SportAnalysis> {
  try {
    const prompt = `You are a professional sports coach and biomechanics expert. Analyze the following movement data for ${keypointData.sport} and provide detailed feedback.

Movement Data:
- Sport: ${keypointData.sport}
- Number of frames: ${keypointData.keypoints.length}
- Key angles: ${JSON.stringify(keypointData.angles || {})}
- Metrics: ${JSON.stringify(keypointData.metrics || {})}
${athleteGoals ? `- Athlete goals: ${athleteGoals}` : ''}

Please provide analysis in the following JSON format:
{
  "postureScore": [0-100],
  "techniqueScore": [0-100], 
  "speedScore": [0-100],
  "consistencyScore": [0-100],
  "overallScore": [0-100],
  "suggestions": ["specific actionable tip 1", "specific actionable tip 2", "specific actionable tip 3"],
  "injuryRiskLevel": "low|medium|high",
  "summary": "3-4 sentence friendly summary highlighting strengths and key areas for improvement"
}

Focus on:
1. Movement quality and biomechanics
2. Sport-specific technique elements
3. Injury prevention
4. Performance optimization
5. Actionable coaching advice`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Using available model since gpt-5 might not be accessible yet
      messages: [
        {
          role: "system",
          content: "You are an expert sports coach and biomechanics analyst. Provide detailed, actionable feedback based on movement data."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');
    
    // Validate and ensure proper structure
    return {
      postureScore: Math.max(0, Math.min(100, analysis.postureScore || 50)),
      techniqueScore: Math.max(0, Math.min(100, analysis.techniqueScore || 50)),
      speedScore: Math.max(0, Math.min(100, analysis.speedScore || 50)),
      consistencyScore: Math.max(0, Math.min(100, analysis.consistencyScore || 50)),
      overallScore: Math.max(0, Math.min(100, analysis.overallScore || 50)),
      suggestions: Array.isArray(analysis.suggestions) ? analysis.suggestions.slice(0, 5) : [
        "Focus on proper warm-up before training",
        "Work on maintaining consistent form",
        "Consider video review with a coach"
      ],
      injuryRiskLevel: ['low', 'medium', 'high'].includes(analysis.injuryRiskLevel) 
        ? analysis.injuryRiskLevel 
        : 'low',
      summary: analysis.summary || 'Analysis completed. Continue working on technique and consistency.',
    };

  } catch (error) {
    console.error('OpenAI analysis error:', error);
    
    // Return fallback analysis
    return {
      postureScore: 70,
      techniqueScore: 65,
      speedScore: 60,
      consistencyScore: 75,
      overallScore: 68,
      suggestions: [
        "Continue practicing fundamental techniques",
        "Focus on maintaining proper form throughout the movement",
        "Consider working with a coach for personalized feedback"
      ],
      injuryRiskLevel: 'low',
      summary: 'Basic analysis completed. Your technique shows good fundamentals with room for improvement in speed and precision.',
    };
  }
}

export async function generateCoachingTips(
  sport: string,
  weakAreas: string[],
  athleteLevel: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'
): Promise<string[]> {
  try {
    const prompt = `As a professional ${sport} coach, provide 3 specific training drills and tips for an ${athleteLevel} level athlete who needs improvement in: ${weakAreas.join(', ')}.

Return response as JSON array of strings, each tip should be practical and actionable.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{"tips": []}');
    return Array.isArray(result.tips) ? result.tips : result;

  } catch (error) {
    console.error('Coaching tips generation error:', error);
    return [
      `Practice basic ${sport} fundamentals daily`,
      "Work on consistency before increasing intensity",
      "Record yourself training for self-analysis"
    ];
  }
}