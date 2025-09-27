import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import JobMatchingService, { type JobRequirement, type ResumeData, type MatchResult } from '@/services/jobMatchingService';
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Calendar,
  CheckCircle,
  X,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Define types
interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  type: string;
  status: 'Active' | 'Draft' | 'Closed';
  postedAt: string;
  skills: string[];
  company?: string;
}

interface ApplicationData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  coverLetter: string;
  resume: File | null;
  linkedInUrl: string;
  portfolioUrl: string;
}

const JobApplication = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<JobPosting | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resumePreview, setResumePreview] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [showMatchResult, setShowMatchResult] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<ApplicationData>({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    experience: '',
    coverLetter: '',
    resume: null,
    linkedInUrl: '',
    portfolioUrl: ''
  });

  // Form validation errors
  const [errors, setErrors] = useState<Partial<ApplicationData>>({});

  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Set background
  useEffect(() => {
    document.body.classList.add('bg-black');
    return () => {
      document.body.classList.remove('bg-black');
    };
  }, []);

  // Fetch actual job data from localStorage
  useEffect(() => {
    const fetchJob = async () => {
      setIsLoading(true);
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Get the actual job data from localStorage
        const postedJobs = JSON.parse(localStorage.getItem('postedJobs') || '[]');
        const actualJob = postedJobs.find((job: JobPosting) => job.id === jobId);
        
        if (actualJob) {
          // Found the actual job posted by recruiter
          setJob(actualJob);
        } else {
          // Job not found - might be deleted or invalid ID
          toast.error('Job not found or no longer available');
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching job:', error);
        toast.error('Error loading job details');
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    if (jobId) {
      fetchJob();
    }
  }, [jobId, navigate]);

  // Handle form input changes
  const handleInputChange = (field: keyof ApplicationData, value: string | File) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  // Handle resume upload
  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.includes('doc')) {
        toast.error('Please upload a PDF or Word document');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('File size must be less than 5MB');
        return;
      }
      
      handleInputChange('resume', file);
      setResumePreview(file.name);
    }
  };

  // Remove resume
  const handleRemoveResume = () => {
    handleInputChange('resume', null);
    setResumePreview(null);
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Partial<ApplicationData> = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.experience.trim()) newErrors.experience = 'Experience level is required';
    if (!formData.coverLetter.trim()) newErrors.coverLetter = 'Cover letter is required';
    if (!formData.resume) newErrors.resume = 'Resume is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission with AI matching
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (!job) {
      toast.error('Job information not available');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Get OpenAI API key from environment or user input
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
      
      if (!apiKey) {
        toast.error('OpenAI API key not configured. Please add VITE_OPENAI_API_KEY to your environment variables.');
        setIsSubmitting(false);
        return;
      }

      console.log('Using OpenAI API key:', apiKey.substring(0, 20) + '...');

      const matchingService = new JobMatchingService(apiKey);
      
      // Prepare job requirements
      const jobRequirements: JobRequirement = {
        title: job.title,
        description: job.description,
        skills: job.skills,
        experience: '3+ years', // Default, could be extracted from job description
        location: job.location,
        type: job.type
      };

      // Prepare resume data
      let resumeContent = '';
      if (formData.resume) {
        resumeContent = await matchingService.extractResumeText(formData.resume);
      }

      const resumeData: ResumeData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        experience: formData.experience,
        coverLetter: formData.coverLetter,
        linkedInUrl: formData.linkedInUrl,
        portfolioUrl: formData.portfolioUrl,
        resumeContent
      };

      // Perform AI matching analysis
      toast.info('Analyzing your application with AI...', {
        icon: <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />,
      });

      const matchResult = await matchingService.analyzeResumeWithParsing(jobRequirements, resumeData, formData.resume || undefined);
      setMatchResult(matchResult);
      
      // Show match result
      setShowMatchResult(true);
      
      // Store application data (in a real app, this would be saved to a database)
      const applicationData = {
        jobId: job.id,
        jobTitle: job.title,
        candidateData: resumeData,
        matchResult,
        submittedAt: new Date().toISOString(),
        resumeFile: formData.resume ? {
          name: formData.resume.name,
          size: formData.resume.size,
          type: formData.resume.type,
          content: await fileToBase64(formData.resume) // Convert file to base64 for storage
        } : null
      };
      
      // Store in localStorage for demo purposes
      const existingApplications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
      existingApplications.push(applicationData);
      localStorage.setItem('jobApplications', JSON.stringify(existingApplications));
      
      toast.success('Application submitted successfully!', {
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      });
      
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400 mx-auto mb-4" />
          <p className="text-gray-400">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Job Not Found</h2>
          <p className="text-gray-400 mb-6">The job you're looking for doesn't exist or may have been removed.</p>
          <Button onClick={() => navigate('/')} className="bg-indigo-600 hover:bg-indigo-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  // Match Result Modal
  const MatchResultModal = () => {
    if (!showMatchResult || !matchResult) return null;

    const getCategoryColor = (category: string) => {
      switch (category) {
        case 'perfect': return 'text-green-400 bg-green-500/10 border-green-500/20';
        case 'best': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
        case 'good': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
        case 'needsReview': return 'text-red-400 bg-red-500/10 border-red-500/20';
        default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
      }
    };

    const getCategoryTitle = (category: string) => {
      switch (category) {
        case 'perfect': return 'Perfect Match';
        case 'best': return 'Best Match';
        case 'good': return 'Good Match';
        case 'needsReview': return 'Needs Review';
        default: return 'Unknown';
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gray-900 border border-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Application Analysis Results</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMatchResult(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Score and Category */}
            <div className="mb-6">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${getCategoryColor(matchResult.category)}`}>
                <span className="font-semibold">{getCategoryTitle(matchResult.category)}</span>
                <span className="text-2xl font-bold">{matchResult.score}%</span>
              </div>
            </div>

            {/* Explanation */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-2">Analysis Summary</h3>
              <p className="text-gray-300 leading-relaxed">{matchResult.explanation}</p>
            </div>

            {/* Strengths */}
            {matchResult.strengths.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-green-400 mb-3">Strengths</h3>
                <ul className="space-y-2">
                  {matchResult.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Weaknesses */}
            {matchResult.weaknesses.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-red-400 mb-3">Areas for Improvement</h3>
                <ul className="space-y-2">
                  {matchResult.weaknesses.map((weakness, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Extracted Skills */}
            {matchResult.extractedSkills && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-purple-400 mb-3">Skills Extracted from Resume</h3>
                <div className="space-y-3">
                  {matchResult.extractedSkills.technicalSkills.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-300 mb-2">Technical Skills:</h4>
                      <div className="flex flex-wrap gap-2">
                        {matchResult.extractedSkills.technicalSkills.map((skill, index) => (
                          <span key={index} className="px-2 py-1 text-xs rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {matchResult.skillMatch && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-300 mb-2">Skill Match Analysis:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-green-400 mb-1">Matched Skills ({matchResult.skillMatch.matchPercentage}%):</p>
                          <div className="flex flex-wrap gap-1">
                            {matchResult.skillMatch.matchedSkills.map((skill, index) => (
                              <span key={index} className="px-1.5 py-0.5 text-xs rounded bg-green-500/10 text-green-300">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-red-400 mb-1">Missing Skills:</p>
                          <div className="flex flex-wrap gap-1">
                            {matchResult.skillMatch.missingSkills.map((skill, index) => (
                              <span key={index} className="px-1.5 py-0.5 text-xs rounded bg-red-500/10 text-red-300">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {matchResult.suggestions.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-blue-400 mb-3">Suggestions</h3>
                <ul className="space-y-2">
                  {matchResult.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-400 mt-1">•</span>
                      <span className="text-gray-300">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-800">
              <Button
                onClick={() => setShowMatchResult(false)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                Continue
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowMatchResult(false);
                  navigate('/');
                }}
                className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Return Home
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Match Result Modal */}
      <MatchResultModal />
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-white mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                </div>
                <div className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  {job.type}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Posted {new Date(job.postedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill, index) => (
                <span key={index} className="px-3 py-1 text-xs rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Job Description */}
          <div className="lg:col-span-1">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 whitespace-pre-line leading-relaxed">
                    {job.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-2">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Apply for this Position</CardTitle>
                <p className="text-gray-400">Fill out the form below to submit your application</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <User className="h-5 w-5 text-indigo-400" />
                      Personal Information
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={formData.fullName}
                          onChange={(e) => handleInputChange('fullName', e.target.value)}
                          placeholder="Enter your full name"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                        />
                        {errors.fullName && <p className="text-red-400 text-sm mt-1">{errors.fullName}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Email <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          placeholder="your.email@example.com"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                        />
                        {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Phone Number <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          placeholder="+1 (555) 123-4567"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                        />
                        {errors.phone && <p className="text-red-400 text-sm mt-1">{errors.phone}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Location <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={formData.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          placeholder="City, State/Country"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                        />
                        {errors.location && <p className="text-red-400 text-sm mt-1">{errors.location}</p>}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Years of Experience <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.experience}
                        onChange={(e) => handleInputChange('experience', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-700 bg-gray-800/50 text-white focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="">Select experience level</option>
                        <option value="0-1">0-1 years</option>
                        <option value="1-3">1-3 years</option>
                        <option value="3-5">3-5 years</option>
                        <option value="5-7">5-7 years</option>
                        <option value="7-10">7-10 years</option>
                        <option value="10+">10+ years</option>
                      </select>
                      {errors.experience && <p className="text-red-400 text-sm mt-1">{errors.experience}</p>}
                    </div>
                  </div>

                  {/* Resume Upload */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <FileText className="h-5 w-5 text-indigo-400" />
                      Resume Upload
                    </h3>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Upload Resume <span className="text-red-500">*</span>
                      </label>
                      
                      {!resumePreview ? (
                        <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-400 mb-2">Click to upload or drag and drop</p>
                          <p className="text-sm text-gray-500">PDF or Word document (max 5MB)</p>
                          <input
                            type="file"
                            onChange={handleResumeUpload}
                            accept=".pdf,.doc,.docx"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-indigo-400" />
                            <span className="text-white">{resumePreview}</span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveResume}
                            className="text-gray-400 hover:text-red-400"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      {errors.resume && <p className="text-red-400 text-sm mt-1">{errors.resume}</p>}
                    </div>
                  </div>

                  {/* Additional Links */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <Mail className="h-5 w-5 text-indigo-400" />
                      Additional Information
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          LinkedIn Profile
                        </label>
                        <Input
                          type="url"
                          value={formData.linkedInUrl}
                          onChange={(e) => handleInputChange('linkedInUrl', e.target.value)}
                          placeholder="https://linkedin.com/in/yourprofile"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Portfolio/Website
                        </label>
                        <Input
                          type="url"
                          value={formData.portfolioUrl}
                          onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                          placeholder="https://yourportfolio.com"
                          className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Cover Letter */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <FileText className="h-5 w-5 text-indigo-400" />
                      Cover Letter
                    </h3>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Cover Letter <span className="text-red-500">*</span>
                      </label>
                      <Textarea
                        value={formData.coverLetter}
                        onChange={(e) => handleInputChange('coverLetter', e.target.value)}
                        placeholder="Tell us why you're interested in this position and what makes you a great fit..."
                        rows={6}
                        className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-indigo-500"
                      />
                      {errors.coverLetter && <p className="text-red-400 text-sm mt-1">{errors.coverLetter}</p>}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-6">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 text-lg font-semibold"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Submitting Application...
                        </>
                      ) : (
                        'Submit Application'
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobApplication;
