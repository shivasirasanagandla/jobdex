// Job Matching Service using OpenAI API
// This service handles resume analysis and job matching

import ResumeParserService, { type ExtractedSkills } from './resumeParser';

interface JobRequirement {
  title: string;
  description: string;
  skills: string[];
  experience: string;
  location: string;
  type: string;
}

interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  coverLetter: string;
  linkedInUrl?: string;
  portfolioUrl?: string;
  resumeContent?: string; // Extracted text from resume file
}

interface MatchResult {
  score: number; // 0-100
  category: 'perfect' | 'best' | 'good' | 'needsReview';
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  explanation: string;
  extractedSkills?: ExtractedSkills;
  skillMatch?: {
    matchedSkills: string[];
    missingSkills: string[];
    matchPercentage: number;
  };
}

class JobMatchingService {
  private apiKey: string;
  private baseUrl = 'https://api.openai.com/v1';
  private resumeParser: ResumeParserService;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.resumeParser = new ResumeParserService();
  }

  // Analyze resume against job requirements with resume parsing
  async analyzeResumeWithParsing(jobRequirements: JobRequirement, resumeData: ResumeData, resumeFile?: File): Promise<MatchResult> {
    // Parse resume file if provided
    let extractedSkills: ExtractedSkills | null = null;
    let skillMatch: any = null;
    
    if (resumeFile) {
      console.log('Parsing resume file...');
      extractedSkills = await this.resumeParser.parseResume(resumeFile);
      console.log('Extracted skills:', extractedSkills.technicalSkills);
      
      // Calculate skill match
      skillMatch = this.resumeParser.calculateSkillMatch(
        extractedSkills.technicalSkills,
        jobRequirements.skills
      );
      console.log('Skill match:', skillMatch);
    }

    // Update resume data with extracted content
    const enhancedResumeData = {
      ...resumeData,
      resumeContent: extractedSkills ? extractedSkills.rawText : resumeData.resumeContent
    };

    // Perform AI analysis
    try {
      const result = await this.analyzeResume(jobRequirements, enhancedResumeData);
      
      // Add extracted skills and skill match to result
      return {
        ...result,
        extractedSkills,
        skillMatch
      };
    } catch (error) {
      console.error('AI analysis failed, using fallback with extracted skills');
      const fallbackResult = this.fallbackAnalysis(jobRequirements, enhancedResumeData, extractedSkills);
      
      return {
        ...fallbackResult,
        extractedSkills,
        skillMatch
      };
    }
  }

  // Analyze resume against job requirements using OpenAI
  async analyzeResume(jobRequirements: JobRequirement, resumeData: ResumeData): Promise<MatchResult> {
    try {
      console.log('Starting OpenAI analysis...');
      const prompt = this.buildAnalysisPrompt(jobRequirements, resumeData);
      console.log('Prompt created, calling OpenAI API...');
      
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are an expert recruiter and HR professional. Analyze job applications and provide detailed matching scores and feedback.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 1000
        })
      });

      console.log('OpenAI response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('OpenAI API error response:', errorText);
        throw new Error(`OpenAI API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('OpenAI response data:', data);
      
      const analysis = data.choices[0]?.message?.content;

      if (!analysis) {
        throw new Error('No analysis received from OpenAI');
      }

      console.log('OpenAI analysis received:', analysis);
      const result = this.parseAnalysisResult(analysis);
      console.log('Parsed result:', result);
      return result;
    } catch (error) {
      console.error('Error analyzing resume with OpenAI:', error);
      console.log('Falling back to enhanced analysis...');
      // Fallback to enhanced matching if API fails
      return this.fallbackAnalysis(jobRequirements, resumeData);
    }
  }

  private buildAnalysisPrompt(jobRequirements: JobRequirement, resumeData: ResumeData): string {
    return `
Please analyze this job application and provide a detailed matching assessment.

JOB REQUIREMENTS:
Title: ${jobRequirements.title}
Description: ${jobRequirements.description}
Required Skills: ${jobRequirements.skills.join(', ')}
Experience Level: ${jobRequirements.experience}
Location: ${jobRequirements.location}
Job Type: ${jobRequirements.type}

CANDIDATE INFORMATION:
Name: ${resumeData.fullName}
Email: ${resumeData.email}
Location: ${resumeData.location}
Experience: ${resumeData.experience}
Cover Letter: ${resumeData.coverLetter}
LinkedIn: ${resumeData.linkedInUrl || 'Not provided'}
Portfolio: ${resumeData.portfolioUrl || 'Not provided'}
Resume Content: ${resumeData.resumeContent || 'Not provided'}

Please provide your analysis in the following JSON format:
{
  "score": 85,
  "category": "best",
  "strengths": ["Strong React experience", "Good communication skills"],
  "weaknesses": ["Limited backend experience", "No testing experience"],
  "suggestions": ["Consider adding testing skills", "Learn backend technologies"],
  "explanation": "Detailed explanation of the match..."
}

Scoring Guidelines:
- 90-100: Perfect Match - Candidate exceeds all requirements
- 75-89: Best Match - Candidate meets most requirements with some strengths
- 50-74: Good Match - Candidate meets basic requirements with some gaps
- 0-49: Needs Review - Candidate has significant gaps or doesn't meet basic requirements

Categories:
- perfect: 90-100% match
- best: 75-89% match  
- good: 50-74% match
- needsReview: 0-49% match
`;
  }

  private parseAnalysisResult(analysis: string): MatchResult {
    try {
      // Try to extract JSON from the response
      const jsonMatch = analysis.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          score: parsed.score || 0,
          category: parsed.category || 'needsReview',
          strengths: parsed.strengths || [],
          weaknesses: parsed.weaknesses || [],
          suggestions: parsed.suggestions || [],
          explanation: parsed.explanation || 'Analysis completed'
        };
      }
    } catch (error) {
      console.error('Error parsing analysis result:', error);
    }

    // Fallback if JSON parsing fails
    return {
      score: 50,
      category: 'good',
      strengths: ['Application submitted'],
      weaknesses: ['Unable to analyze automatically'],
      suggestions: ['Manual review recommended'],
      explanation: 'Analysis could not be completed automatically'
    };
  }

  private fallbackAnalysis(jobRequirements: JobRequirement, resumeData: ResumeData, extractedSkills?: ExtractedSkills): MatchResult {
    // Enhanced keyword matching as fallback
    const jobSkills = jobRequirements.skills.map(skill => skill.toLowerCase());
    const coverLetter = resumeData.coverLetter.toLowerCase();
    const experience = resumeData.experience.toLowerCase();
    const jobTitle = jobRequirements.title.toLowerCase();
    const jobDescription = jobRequirements.description.toLowerCase();
    
    let score = 40; // Higher base score
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const suggestions: string[] = [];

    // Use extracted skills if available, otherwise fall back to text matching
    let matchedSkills: string[] = [];
    
    if (extractedSkills && extractedSkills.technicalSkills.length > 0) {
      // Use parsed resume skills
      const resumeSkillsLower = extractedSkills.technicalSkills.map(skill => skill.toLowerCase());
      matchedSkills = jobSkills.filter(jobSkill => 
        resumeSkillsLower.some(resumeSkill => 
          resumeSkill.includes(jobSkill) || jobSkill.includes(resumeSkill)
        )
      );
      
      if (matchedSkills.length > 0) {
        strengths.push(`Resume skills match: ${matchedSkills.join(', ')}`);
      }
      
      if (extractedSkills.technicalSkills.length > 0) {
        strengths.push(`Resume contains technical skills: ${extractedSkills.technicalSkills.join(', ')}`);
      }
    } else {
      // Fallback to text matching
      matchedSkills = jobSkills.filter(skill => {
        const skillLower = skill.toLowerCase();
        return coverLetter.includes(skillLower) || 
               experience.includes(skillLower) ||
               resumeData.experience.toLowerCase().includes(skillLower);
      });
    }

    // Also check for related terms
    const relatedTerms = {
      'react': ['reactjs', 'react.js', 'frontend', 'javascript'],
      'javascript': ['js', 'frontend', 'web development'],
      'typescript': ['ts', 'javascript'],
      'node.js': ['nodejs', 'node', 'backend'],
      'python': ['py', 'backend', 'data science'],
      'java': ['spring', 'backend'],
      'sql': ['database', 'mysql', 'postgresql']
    };

    const additionalMatches = jobSkills.filter(skill => {
      const skillLower = skill.toLowerCase();
      const related = relatedTerms[skillLower as keyof typeof relatedTerms] || [];
      return related.some(term => 
        coverLetter.includes(term) || 
        experience.includes(term) ||
        jobDescription.includes(term)
      );
    });

    const totalMatches = matchedSkills.length + additionalMatches.length;
    score += totalMatches * 15; // Higher weight for skills

    if (matchedSkills.length > 0) {
      strengths.push(`Direct skill matches: ${matchedSkills.join(', ')}`);
    }
    if (additionalMatches.length > 0) {
      strengths.push(`Related skills: ${additionalMatches.join(', ')}`);
    }
    
    if (totalMatches === 0) {
      weaknesses.push('No required skills mentioned in cover letter or experience');
      suggestions.push('Highlight relevant skills in your cover letter and experience section');
    }

    // Experience level check - more sophisticated
    const experienceYears = parseInt(experience.match(/\d+/)?.[0] || '0');
    const requiredYears = parseInt(jobDescription.match(/(\d+)\+?\s*years?/)?.[1] || '3');
    
    if (experienceYears >= requiredYears) {
      score += 20;
      strengths.push(`Experience level (${experienceYears} years) meets requirements`);
    } else if (experienceYears > 0) {
      score += 10;
      weaknesses.push(`Experience level (${experienceYears} years) below ideal requirements`);
      suggestions.push('Consider highlighting transferable skills and learning ability');
    }

    // Location check - more flexible
    const candidateLocation = resumeData.location.toLowerCase();
    const jobLocation = jobRequirements.location.toLowerCase();
    
    if (jobLocation.includes('remote') || 
        candidateLocation.includes(jobLocation.split(',')[0]) ||
        jobLocation.includes('anywhere')) {
      score += 15;
      strengths.push('Location is compatible with job requirements');
    } else {
      score -= 5;
      weaknesses.push('Location may not align with job requirements');
      suggestions.push('Consider if you are willing to relocate or work remotely');
    }

    // Cover letter quality check
    if (coverLetter.length > 100) {
      score += 10;
      strengths.push('Detailed cover letter provided');
    } else {
      weaknesses.push('Cover letter could be more detailed');
      suggestions.push('Provide more details about your relevant experience');
    }

    // Determine category
    let category: 'perfect' | 'best' | 'good' | 'needsReview';
    if (score >= 90) category = 'perfect';
    else if (score >= 75) category = 'best';
    else if (score >= 50) category = 'good';
    else category = 'needsReview';

    return {
      score: Math.max(0, Math.min(100, score)),
      category,
      strengths,
      weaknesses,
      suggestions,
      explanation: `Enhanced analysis completed with ${totalMatches} skill matches. Score based on skills alignment, experience level, location compatibility, and application quality.`
    };
  }

  // Extract text content from resume file (basic implementation)
  async extractResumeText(file: File): Promise<string> {
    // This is a simplified implementation
    // In a real application, you would use a PDF parsing library or OCR
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        // For now, return the filename as content
        // In production, you'd parse the actual file content
        resolve(`Resume file: ${file.name} (${file.size} bytes)`);
      };
      reader.readAsText(file);
    });
  }
}

export default JobMatchingService;
export type { JobRequirement, ResumeData, MatchResult };
