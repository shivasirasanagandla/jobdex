// Resume Parser Service
// Extracts text content and skills from resume files

interface ExtractedSkills {
  technicalSkills: string[];
  softSkills: string[];
  experience: string;
  education: string;
  rawText: string;
}

class ResumeParserService {
  // Common technical skills patterns
  private technicalSkillPatterns = {
    'React': ['react', 'reactjs', 'react.js', 'jsx'],
    'JavaScript': ['javascript', 'js', 'ecmascript', 'es6', 'es2015'],
    'TypeScript': ['typescript', 'ts'],
    'Node.js': ['node.js', 'nodejs', 'node'],
    'Python': ['python', 'py'],
    'Java': ['java'],
    'C++': ['c++', 'cpp'],
    'C#': ['c#', 'csharp'],
    'SQL': ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite'],
    'MongoDB': ['mongodb', 'mongo'],
    'AWS': ['aws', 'amazon web services'],
    'Docker': ['docker'],
    'Kubernetes': ['kubernetes', 'k8s'],
    'Git': ['git', 'github', 'gitlab'],
    'HTML': ['html', 'html5'],
    'CSS': ['css', 'css3'],
    'Bootstrap': ['bootstrap'],
    'Tailwind CSS': ['tailwind', 'tailwindcss'],
    'Vue.js': ['vue', 'vue.js', 'vuejs'],
    'Angular': ['angular'],
    'Express.js': ['express', 'express.js'],
    'Django': ['django'],
    'Flask': ['flask'],
    'Spring': ['spring', 'spring boot'],
    'GraphQL': ['graphql'],
    'REST API': ['rest', 'restful', 'api'],
    'Redux': ['redux'],
    'MobX': ['mobx'],
    'Webpack': ['webpack'],
    'Vite': ['vite'],
    'Next.js': ['next.js', 'nextjs'],
    'Nuxt.js': ['nuxt.js', 'nuxtjs'],
    'PHP': ['php'],
    'Ruby': ['ruby'],
    'Ruby on Rails': ['rails', 'ruby on rails'],
    'Laravel': ['laravel'],
    'Symfony': ['symfony'],
    'WordPress': ['wordpress'],
    'Shopify': ['shopify'],
    'Firebase': ['firebase'],
    'Supabase': ['supabase'],
    'PostgreSQL': ['postgresql', 'postgres'],
    'Redis': ['redis'],
    'Elasticsearch': ['elasticsearch'],
    'Apache': ['apache'],
    'Nginx': ['nginx'],
    'Linux': ['linux', 'ubuntu', 'centos'],
    'Windows': ['windows'],
    'macOS': ['macos', 'mac os'],
    'Jest': ['jest'],
    'Cypress': ['cypress'],
    'Selenium': ['selenium'],
    'Jenkins': ['jenkins'],
    'CI/CD': ['ci/cd', 'continuous integration', 'continuous deployment'],
    'Agile': ['agile', 'scrum', 'kanban'],
    'DevOps': ['devops'],
    'Microservices': ['microservices'],
    'Machine Learning': ['machine learning', 'ml', 'tensorflow', 'pytorch'],
    'Data Science': ['data science', 'pandas', 'numpy'],
    'Blockchain': ['blockchain', 'ethereum', 'solidity'],
    'Mobile Development': ['react native', 'flutter', 'ionic', 'xamarin'],
    'iOS': ['ios', 'swift', 'objective-c'],
    'Android': ['android', 'kotlin', 'java android'],
    'Unity': ['unity'],
    'Unreal Engine': ['unreal engine', 'unreal']
  };

  // Soft skills patterns
  private softSkillPatterns = [
    'leadership', 'teamwork', 'communication', 'problem solving', 'critical thinking',
    'time management', 'project management', 'collaboration', 'adaptability',
    'creativity', 'analytical thinking', 'attention to detail', 'customer service',
    'mentoring', 'training', 'presentation', 'negotiation', 'strategic planning'
  ];

  // Extract text from file (basic implementation)
  async extractTextFromFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const content = e.target?.result as string;
        
        if (file.type === 'application/pdf') {
          // For PDF files, we'll use a simple approach
          // In production, you'd use a proper PDF parsing library
          resolve(`PDF file: ${file.name} (${file.size} bytes)`);
        } else if (file.type.includes('text') || file.name.endsWith('.txt')) {
          resolve(content);
        } else if (file.type.includes('doc')) {
          // For Word documents, we'll use a simple approach
          // In production, you'd use a proper DOC parsing library
          resolve(`Word document: ${file.name} (${file.size} bytes)`);
        } else {
          resolve(`File: ${file.name} (${file.size} bytes)`);
        }
      };
      
      reader.onerror = reject;
      
      if (file.type === 'application/pdf') {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });
  }

  // Extract skills from text content
  extractSkills(text: string): ExtractedSkills {
    const lowerText = text.toLowerCase();
    
    // Extract technical skills
    const technicalSkills: string[] = [];
    Object.entries(this.technicalSkillPatterns).forEach(([skill, patterns]) => {
      const found = patterns.some(pattern => lowerText.includes(pattern));
      if (found && !technicalSkills.includes(skill)) {
        technicalSkills.push(skill);
      }
    });

    // Extract soft skills
    const softSkills: string[] = [];
    this.softSkillPatterns.forEach(skill => {
      if (lowerText.includes(skill.toLowerCase()) && !softSkills.includes(skill)) {
        softSkills.push(skill);
      }
    });

    // Extract experience information
    const experienceMatch = lowerText.match(/(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/);
    const experience = experienceMatch ? `${experienceMatch[1]} years` : 'Experience not specified';

    // Extract education information
    const educationKeywords = ['bachelor', 'master', 'phd', 'degree', 'university', 'college', 'diploma', 'certificate'];
    const hasEducation = educationKeywords.some(keyword => lowerText.includes(keyword));
    const education = hasEducation ? 'Education background found' : 'Education not specified';

    return {
      technicalSkills,
      softSkills,
      experience,
      education,
      rawText: text
    };
  }

  // Parse resume file and extract skills
  async parseResume(file: File): Promise<ExtractedSkills> {
    try {
      const text = await this.extractTextFromFile(file);
      return this.extractSkills(text);
    } catch (error) {
      console.error('Error parsing resume:', error);
      return {
        technicalSkills: [],
        softSkills: [],
        experience: 'Error parsing experience',
        education: 'Error parsing education',
        rawText: `Error parsing file: ${file.name}`
      };
    }
  }

  // Match resume skills with job requirements
  calculateSkillMatch(resumeSkills: string[], jobRequirements: string[]): {
    matchedSkills: string[];
    missingSkills: string[];
    matchPercentage: number;
  } {
    const jobSkillsLower = jobRequirements.map(skill => skill.toLowerCase());
    const resumeSkillsLower = resumeSkills.map(skill => skill.toLowerCase());
    
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    // Check for direct matches
    jobSkillsLower.forEach(jobSkill => {
      const found = resumeSkillsLower.find(resumeSkill => 
        resumeSkill.includes(jobSkill) || jobSkill.includes(resumeSkill)
      );
      
      if (found) {
        const originalSkill = resumeSkills.find(skill => 
          skill.toLowerCase() === found
        );
        if (originalSkill && !matchedSkills.includes(originalSkill)) {
          matchedSkills.push(originalSkill);
        }
      } else {
        const originalSkill = jobRequirements.find(skill => 
          skill.toLowerCase() === jobSkill
        );
        if (originalSkill && !missingSkills.includes(originalSkill)) {
          missingSkills.push(originalSkill);
        }
      }
    });

    const matchPercentage = jobRequirements.length > 0 
      ? Math.round((matchedSkills.length / jobRequirements.length) * 100)
      : 0;

    return {
      matchedSkills,
      missingSkills,
      matchPercentage
    };
  }
}

export default ResumeParserService;
export type { ExtractedSkills };
