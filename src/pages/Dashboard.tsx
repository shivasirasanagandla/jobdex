import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell,
  Briefcase, 
  Check, 
  CheckCircle, 
  ChevronDown, 
  Clock, 
  Copy, 
  Edit, 
  ExternalLink, 
  FileText, 
  Filter, 
  LayoutDashboard, 
  Link as LinkIcon, 
  Loader2, 
  Mail, 
  MapPin, 
  MoreHorizontal, 
  Plus, 
  RefreshCw, 
  Search, 
  Share2, 
  ThumbsUp, 
  Trash2, 
  User, 
  X, 
  XCircle, 
  Zap 
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DashboardNav } from '@/components/dashboard/DashboardNav';

// Define types
interface Application {
  id: string;
  name: string;
  email: string;
  resumeUrl: string;
  appliedAt: string;
  atsScore: number;
  status: 'New' | 'Reviewed' | 'Interviewing' | 'Hired' | 'Rejected';
  skills: string[];
  experience: string;
  resumeFile?: {
    name: string;
    size: number;
    type: string;
    content: string;
  };
  matchResult?: {
    score: number;
    category: 'perfect' | 'best' | 'good' | 'needsReview';
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    explanation: string;
  };
}

interface JobMatch {
  perfect: Application[];
  best: Application[];
  good: Application[];
  needsReview: Application[];
  perfectCount: number;
  bestCount: number;
  goodCount: number;
  needsReviewCount: number;
}

interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  type: string;
  status: 'Active' | 'Draft' | 'Closed';
  postedAt: string;
  skills: string[];
  matches: JobMatch;
  link?: string;
}

const Dashboard = () => {
  // State for job postings and UI
  const [postedJobs, setPostedJobs] = useState<JobPosting[]>([]);
  const [showJobActions, setShowJobActions] = useState<string | null>(null);
  const [copiedJobId, setCopiedJobId] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [selectedMatchType, setSelectedMatchType] = useState<'perfect' | 'best' | 'good' | 'needsReview' | null>(null);
  const [isViewingApplications, setIsViewingApplications] = useState(false);
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [location, setLocation] = useState('');
  const [requirements, setRequirements] = useState<string[]>(['']);

  // Set black background for the dashboard and load posted jobs
  useEffect(() => {
    document.body.classList.add('bg-black');
    
    // Load posted jobs from localStorage
    try {
      const storedJobs = JSON.parse(localStorage.getItem('postedJobs') || '[]');
      if (storedJobs.length > 0) {
        setPostedJobs(storedJobs);
      }
    } catch (error) {
      console.error('Error loading posted jobs:', error);
    }
    
    return () => {
      document.body.classList.remove('bg-black');
    };
  }, []);
  
  // Generate a random job ID
  const generateJobId = () => {
    return 'job-' + Math.random().toString(36).substr(2, 9);
  };

  // Get real applications from localStorage or generate mock ones
  const getApplicationsForJob = (job: { id: string; skills: string[] }): Application[] => {
    // Try to get real applications from localStorage
    try {
      const storedApplications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
      const realApplications = storedApplications
        .filter((app: any) => app.jobId === job.id)
        .map((app: any) => ({
          id: `app-${app.submittedAt}`,
          name: app.candidateData.fullName,
          email: app.candidateData.email,
          resumeUrl: app.resumeFile ? `data:${app.resumeFile.type};base64,${app.resumeFile.content.split(',')[1]}` : 'No resume uploaded',
          appliedAt: app.submittedAt,
          atsScore: app.matchResult.score,
          status: 'New' as const,
          skills: job.skills.slice(0, Math.floor(Math.random() * job.skills.length) + 1),
          experience: app.candidateData.experience,
          matchResult: app.matchResult, // Store the full match result
          resumeFile: app.resumeFile // Store resume file info
        }));

      // If we have real applications, return them
      if (realApplications.length > 0) {
        return realApplications;
      }
    } catch (error) {
      console.error('Error loading applications:', error);
    }

    // Fallback to mock applications if no real ones exist
    const applications: Application[] = [];
    const firstNames = ['Alex', 'Taylor', 'Jordan', 'Casey', 'Riley', 'Morgan', 'Jamie', 'Quinn', 'Avery', 'Peyton'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    
    // Generate 5-10 random applications
    const numApplications = Math.floor(Math.random() * 6) + 5;
    
    for (let i = 0; i < numApplications; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const atsScore = Math.floor(Math.random() * 101); // Random score 0-100
      
      applications.push({
        id: `app-${Math.random().toString(36).substr(2, 9)}`,
        name: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
        resumeUrl: `https://example.com/resumes/${firstName.toLowerCase()}-${lastName.toLowerCase()}.pdf`,
        appliedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
        atsScore,
        status: ['New', 'Reviewed', 'Interviewing', 'Hired', 'Rejected'][Math.floor(Math.random() * 5)] as any,
        skills: job.skills
          .sort(() => 0.5 - Math.random())
          .slice(0, Math.floor(Math.random() * job.skills.length) + 1),
        experience: `${Math.floor(Math.random() * 5) + 1}+ years`
      });
    }
    
    return applications;
  };
  
  // Categorize applications by ATS score
  const categorizeApplications = (applications: Application[]): JobMatch => {
    const perfect = applications.filter(app => app.atsScore >= 90);
    const best = applications.filter(app => app.atsScore >= 75 && app.atsScore < 90);
    const good = applications.filter(app => app.atsScore >= 50 && app.atsScore < 75);
    const needsReview = applications.filter(app => app.atsScore < 50);
    
    return {
      perfect,
      best,
      good,
      needsReview,
      perfectCount: perfect.length,
      bestCount: best.length,
      goodCount: good.length,
      needsReviewCount: needsReview.length
    };
  };

  // Handle copying job link
  const handleCopyJobLink = (jobId: string) => {
    const job = postedJobs.find(job => job.id === jobId);
    if (job && job.link) {
      navigator.clipboard.writeText(job.link);
      setCopiedJobId(jobId);
      setTimeout(() => setCopiedJobId(null), 2000);
    }
  };

  // Handle sharing a job
  const handleShareJob = (job: JobPosting) => {
    if (job.link) {
      if (navigator.share) {
        navigator.share({
          title: job.title,
          text: `Check out this ${job.type} position at ${job.location}`,
          url: job.link,
        }).catch(console.error);
      } else {
        handleCopyJobLink(job.id);
      }
    }
  };

  // Handle editing a job
  const handleEditJob = (jobId: string) => {
    // In a real app, this would open the job form in edit mode
    toast.info(`Editing job ${jobId}`);
    setShowJobActions(null);
  };

  // Handle deleting a job
  const handleDeleteJob = (jobId: string) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      setPostedJobs(prevJobs => prevJobs.filter(job => job.id !== jobId));
      
      // Also remove from localStorage
      try {
        const storedJobs = JSON.parse(localStorage.getItem('postedJobs') || '[]');
        const updatedJobs = storedJobs.filter((job: JobPosting) => job.id !== jobId);
        localStorage.setItem('postedJobs', JSON.stringify(updatedJobs));
      } catch (error) {
        console.error('Error removing job from localStorage:', error);
      }
    }
  };

  // Handle viewing candidates for a job by match type
  const handleViewCandidates = (jobId: string, matchType: 'perfect' | 'best' | 'good' | 'needsReview') => {
    const job = postedJobs.find(job => job.id === jobId);
    if (job) {
      setSelectedJob(job);
      setSelectedMatchType(matchType);
      setIsViewingApplications(true);
    }
  };

  // Refresh applications data
  const refreshApplications = () => {
    // Reload posted jobs from localStorage to get updated data
    try {
      const storedJobs = JSON.parse(localStorage.getItem('postedJobs') || '[]');
      if (storedJobs.length > 0) {
        setPostedJobs(storedJobs);
      }
    } catch (error) {
      console.error('Error refreshing applications:', error);
    }
  };

  // Auto-refresh applications every 5 seconds
  useEffect(() => {
    const interval = setInterval(refreshApplications, 5000);
    return () => clearInterval(interval);
  }, []);

  // Application details modal
  const ApplicationModal = () => {
    if (!isViewingApplications || !selectedJob || !selectedMatchType) return null;

    // Generate mock applications when the modal opens
    const [applications, setApplications] = useState<Application[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
      if (selectedJob) {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
          const apps = getApplicationsForJob(selectedJob);
          const categorized = categorizeApplications(apps);
          setApplications(categorized[selectedMatchType]);
          setIsLoading(false);
        }, 500);
      }
    }, [selectedJob, selectedMatchType]);

    const matchInfo = {
      perfect: { title: 'Perfect Match', range: '90-100%', color: 'bg-green-500/10 text-green-400 border-green-500/20' },
      best: { title: 'Best Match', range: '75-89%', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
      good: { title: 'Good Match', range: '50-74%', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
      needsReview: { title: 'Needs Review', range: '0-49%', color: 'bg-red-500/10 text-red-400 border-red-500/20' }
    }[selectedMatchType];

    return (
      <Dialog open={isViewingApplications} onOpenChange={setIsViewingApplications}>
        <DialogContent className="max-w-4xl bg-gray-900 border-gray-800 text-white [&>button]:text-gray-300 [&>button>svg]:text-gray-300 [&>button:hover]:text-gray-300 [&>button:hover>svg]:text-gray-300 [&>button]:hover:bg-gray-800/70">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {selectedJob.title} - {matchInfo.title} ({applications.length})
            </DialogTitle>
            <p className="text-sm text-gray-400">
              ATS Score: {matchInfo.range}
            </p>
          </DialogHeader>
          
          <div className="mt-6 space-y-4 max-h-[60vh] overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No {matchInfo.title.toLowerCase()} applications found.
              </div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="border border-gray-800 rounded-lg p-4 hover:bg-gray-800/50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-white">{app.name}</h3>
                      <p className="text-sm text-gray-400">{app.email}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-800/50 text-gray-300">
                          {app.experience} experience
                        </span>
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-800/50 text-gray-300">
                          ATS: {app.atsScore}%
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          app.status === 'New' ? 'bg-blue-500/10 text-blue-400' :
                          app.status === 'Interviewing' ? 'bg-purple-500/10 text-purple-400' :
                          app.status === 'Hired' ? 'bg-green-500/10 text-green-400' :
                          app.status === 'Rejected' ? 'bg-red-500/10 text-red-400' :
                          'bg-yellow-500/10 text-yellow-400'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (app.resumeUrl && app.resumeUrl !== 'No resume uploaded') {
                          // Open resume in new tab
                          const newWindow = window.open();
                          if (newWindow) {
                            newWindow.document.write(`
                              <html>
                                <head><title>${app.resumeFile?.name || 'Resume'}</title></head>
                                <body style="margin:0; padding:20px; background:#1a1a1a; color:white;">
                                  <h2 style="color:#4f46e5; margin-bottom:20px;">${app.name} - Resume</h2>
                                  <iframe src="${app.resumeUrl}" width="100%" height="800px" style="border:none; border-radius:8px; background:white;"></iframe>
                                </body>
                              </html>
                            `);
                            newWindow.document.close();
                          }
                        } else {
                          toast.error('No resume available for this candidate');
                        }
                      }}
                      className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center cursor-pointer"
                    >
                      <FileText className="h-4 w-4 mr-1" /> View Resume
                    </button>
                  </div>
                  {app.skills.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-xs font-medium text-gray-400 mb-1">Skills:</h4>
                      <div className="flex flex-wrap gap-2">
                        {app.skills.map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-gray-800/70 text-gray-300">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button 
              variant="outline" 
              onClick={() => setIsViewingApplications(false)}
              className="text-gray-700 border-gray-600 hover:border-gray-400 hover:bg-transparent hover:text-gray-300 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-md"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  };
  
  const navigate = useNavigate();
  const [experienceLevel, setExperienceLevel] = useState('1-3 years');
  
  // Handle adding a new requirement
  const handleAddRequirement = () => {
    setRequirements([...requirements, '']);
  };

  // Handle removing a requirement
  const handleRemoveRequirement = (index: number) => {
    const newRequirements = [...requirements];
    newRequirements.splice(index, 1);
    setRequirements(newRequirements);
  };

  // Handle requirement change
  const handleRequirementChange = (index: number, value: string) => {
    const newRequirements = [...requirements];
    newRequirements[index] = value;
    setRequirements(newRequirements);
  };

  // Handle posting a new job
  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!jobTitle.trim() || !jobDescription.trim() || !location.trim()) {
      setFormError('Please fill in all required fields');
      return;
    }
    
    // Check if at least one non-empty requirement exists
    const validRequirements = requirements.filter(req => req.trim() !== '');
    if (validRequirements.length === 0) {
      setFormError('Please add at least one requirement');
      return;
    }
    
    setIsSubmitting(true);
    setFormError('');
    
    try {
      // In a real app, this would be an API call
      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create new job object
      const jobId = generateJobId();
      const newJob: JobPosting = {
        id: jobId,
        title: jobTitle,
        description: jobDescription,
        location,
        type: jobType,
        status: 'Active',
        postedAt: new Date().toISOString(),
        skills: validRequirements,
        matches: {
          perfect: [],
          best: [],
          good: [],
          needsReview: [],
          perfectCount: 0,
          bestCount: 0,
          goodCount: 0,
          needsReviewCount: 0
        },
        link: `${window.location.origin}/jobs/${jobId}`
      };
      
      // Add to posted jobs
      setPostedJobs(prevJobs => [newJob, ...prevJobs]);
      
      // Store job data in localStorage so it can be retrieved by the application page
      const existingJobs = JSON.parse(localStorage.getItem('postedJobs') || '[]');
      existingJobs.push(newJob);
      localStorage.setItem('postedJobs', JSON.stringify(existingJobs));
      
      // Show success message
      toast.success('Job posted successfully!', {
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      });
      
      // Reset form and close dialog
      setJobTitle('');
      setJobDescription('');
      setLocation('');
      setRequirements(['']);
      setJobType('Full-time');
      setIsPostJobOpen(false);
    } catch (error) {
      setFormError('Failed to post job. Please try again.');
      console.error('Error posting job:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Mock data
  const metrics = [
    { 
      title: 'Active Jobs', 
      value: '12', 
      icon: <Briefcase className="h-6 w-6" />,
      trend: 'up',
      change: '12%'
    },
    { 
      title: 'Total Applications', 
      value: '84', 
      icon: <LayoutDashboard className="h-6 w-6" />,
      trend: 'up',
      change: '24%'
    },
    { 
      title: 'New Candidates', 
      value: '15', 
      icon: <User className="h-6 w-6" />,
      trend: 'up',
      change: '8%'
    },
    { 
      title: 'Interviews', 
      value: '7', 
      icon: <Bell className="h-6 w-6" />,
      trend: 'down',
      change: '5%'
    },
  ];

  // Form validation and job posting functions are defined above

  return (
    <div className="min-h-screen bg-black text-white [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <DashboardNav />
      <main className="p-6 pt-24">
        {/* Application Modal */}
        <ApplicationModal />
        {/* Welcome Section */}
        <div className="group relative mb-8 overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-br from-gray-900/80 to-gray-900/40 p-0.5 backdrop-blur-sm transition-all duration-500 hover:shadow-[0_0_40px_-12px_rgba(99,102,241,0.3)]">
          {/* Animated gradient border */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/30 via-rose-500/30 to-violet-500/30 opacity-0 transition-all duration-700 group-hover:opacity-100">
            <div className="absolute inset-0 bg-[radial-gradient(60%_120%_at_50%_50%,rgba(99,102,241,0.1)_0%,transparent_100%)]" />
          </div>
          
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-gray-900/95 p-8 backdrop-blur-sm sm:flex-row sm:items-center transition-all duration-500 group-hover:bg-gray-900/90">
            <div className="relative z-10 mb-6 sm:mb-0">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-1 flex items-center space-x-2"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-gradient-to-r from-indigo-400 to-rose-400" />
                <span className="text-sm font-medium bg-gradient-to-r from-indigo-400 to-rose-400 bg-clip-text text-transparent">
                  Welcome to your dashboard
                </span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-3 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl"
              >
                Welcome back, <span className="whitespace-nowrap">Recruiter</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="max-w-2xl text-lg text-gray-400"
              >
                Here's what's happening with your job postings today. You have 
                <span className="mx-1 font-medium text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-rose-300">3 new applications</span> 
                and 
                <span className="mx-1 font-medium text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-violet-300">2 interviews</span> 
                scheduled.
              </motion.p>
              
              {/* Stats Grid */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3"
              >
                {[
                  { 
                    title: 'Active Jobs', 
                    value: '12', 
                    change: '↑ 12% from last month',
                    color: 'text-green-400',
                    icon: <Briefcase className="h-4 w-4 text-green-400" />
                  },
                  { 
                    title: 'New Candidates', 
                    value: '15', 
                    change: '↑ 8% from last week',
                    color: 'text-blue-400',
                    icon: <User className="h-4 w-4 text-blue-400" />
                  },
                  { 
                    title: 'Total Applications', 
                    value: '84', 
                    change: '↑ 24% from last month',
                    color: 'text-indigo-400',
                    icon: <LayoutDashboard className="h-4 w-4 text-indigo-400" />
                  }
                ].map((stat, index) => (
                  <motion.div 
                    key={index}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    className="group relative overflow-hidden rounded-xl border border-gray-800 bg-gray-900/50 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-gray-900/70 hover:shadow-lg"
                  >
                    <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-gradient-to-br from-indigo-500/10 to-rose-500/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="relative z-10">
                      <div className="mb-2 flex items-center space-x-2">
                        <div className="rounded-lg bg-gray-800/50 p-1.5">
                          {stat.icon}
                        </div>
                        <span className="text-sm text-gray-400">{stat.title}</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                      <p className={`text-xs ${stat.color} mt-1`}>{stat.change}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
            
            <Dialog open={isPostJobOpen} onOpenChange={setIsPostJobOpen}>
              <DialogTrigger asChild>
                <motion.div 
                  className="relative z-10 mt-6 sm:mt-0 cursor-pointer group"
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="relative h-full">
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500/30 via-rose-500/30 to-violet-500/30 opacity-70 blur-lg transition-all duration-500 group-hover:opacity-100"></div>
                    <div className="relative h-full bg-gradient-to-br from-gray-900 to-gray-800/80 backdrop-blur-sm p-6 rounded-2xl border border-gray-800 transition-all duration-300 group-hover:border-indigo-500/30 group-hover:shadow-[0_0_30px_-10px_rgba(99,102,241,0.3)]">
                      <div className="flex flex-col items-center justify-center h-full text-center p-4">
                        <div className="p-3 mb-4 rounded-full bg-gradient-to-r from-indigo-500/10 to-rose-500/10">
                          <Briefcase className="h-6 w-6 text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-1">Post a New Job</h3>
                        <p className="text-sm text-gray-400">Create and publish a new job listing</p>
                        <div className="mt-4 px-4 py-2 text-xs font-medium text-indigo-400 bg-indigo-500/10 rounded-full">
                          Get Started →
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[650px] h-[90vh] max-h-[800px] bg-gray-900/95 backdrop-blur-lg border border-gray-700/50 rounded-2xl overflow-hidden flex flex-col shadow-2xl shadow-indigo-500/10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-800/50 flex-shrink-0">
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-1"
                  >
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                      Post a New Job
                    </DialogTitle>
                    <p className="text-sm text-gray-400">Fill in the essential details to create your job posting</p>
                  </motion.div>
                </DialogHeader>
                <form onSubmit={handlePostJob} className="flex flex-col h-full overflow-hidden">
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {formError && (
                      <div className="bg-red-900/30 border border-red-800/50 text-red-300 text-sm p-3 rounded-md flex items-start">
                        <XCircle className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                        <span>{formError}</span>
                      </div>
                    )}
                    
                    {/* Job Title */}
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.1 }}
                      className="space-y-2"
                    >
                      <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-300">
                        Job Title <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="jobTitle"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="e.g. Senior Frontend Developer"
                        className="h-12 bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/50 rounded-xl transition-all duration-300 hover:border-gray-600/70"
                        required
                      />
                    </motion.div>
                    
                    {/* Job Type and Location */}
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.15 }}
                      className="grid grid-cols-2 gap-5"
                    >
                      <div className="space-y-2">
                        <label htmlFor="jobType" className="block text-sm font-medium text-gray-300">
                          Job Type <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id="jobType"
                            value={jobType}
                            onChange={(e) => setJobType(e.target.value)}
                            className="h-12 w-full appearance-none rounded-xl border border-gray-700/50 bg-gray-800/50 pl-4 pr-10 text-sm text-white transition-all duration-300 hover:border-gray-600/70 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                            required
                          >
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Contract">Contract</option>
                            <option value="Remote">Remote</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label htmlFor="location" className="block text-sm font-medium text-gray-300">
                          Location <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                          <Input
                            id="location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g. Remote, New York"
                            className="h-12 pl-10 bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/50 rounded-xl transition-all duration-300 hover:border-gray-600/70"
                            required
                          />
                        </div>
                      </div>
                    </motion.div>
                    
                    {/* Job Description */}
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-300">
                          Job Description <span className="text-red-500">*</span>
                        </label>
                        <span className="text-xs text-gray-500">{jobDescription.length}/2000</span>
                      </div>
                      <Textarea
                        id="jobDescription"
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value.slice(0, 2000))}
                        placeholder="Describe the role, responsibilities, requirements, and benefits..."
                        className="min-h-[140px] bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/50 rounded-xl transition-all duration-300 hover:border-gray-600/70"
                        required
                      />
                    </motion.div>
                    
                    {/* Key Requirements */}
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.25 }}
                      className="space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <label className="block text-sm font-medium text-gray-300">
                          Key Requirements <span className="text-red-500">*</span>
                        </label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAddRequirement}
                          className="text-xs h-8 bg-indigo-500/10 border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 hover:border-indigo-500/30 hover:text-white transition-all duration-300 flex items-center gap-1.5 px-3"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Requirement</span>
                        </Button>
                      </div>
                      <div className="space-y-2.5">
                        {requirements.map((req, index) => (
                          <motion.div 
                            key={index} 
                            className="flex space-x-2 group"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: index * 0.05 }}
                          >
                            <div className="flex-1 relative">
                              <div className="absolute left-3 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-indigo-400/80"></div>
                              <Input
                                value={req}
                                onChange={(e) => handleRequirementChange(index, e.target.value)}
                                placeholder={`Requirement ${index + 1}`}
                                className="pl-8 h-10 bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-500 focus:border-indigo-500 focus:ring-indigo-500/50 rounded-xl transition-all duration-300 hover:border-gray-600/70"
                                required={index === 0}
                              />
                              {index > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRequirement(index)}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400 p-1 rounded-full hover:bg-red-900/20 transition-colors duration-200"
                                  aria-label="Remove requirement"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                      {requirements.length === 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          Add at least one key requirement for this position
                        </p>
                      )}
                    </motion.div>
                  </div>
                  
                  <motion.div 
                    className="mt-auto pt-5 pb 2 px-6 border-t border-gray-800/50 flex justify-end space-x-3 flex-shrink-0"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 }}
                  >
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={() => setIsPostJobOpen(false)}
                      className="h-10 px-5 border-gray-700/50 bg-gray-800/30 hover:bg-gray-700/50 text-gray-300 hover:text-white transition-colors duration-200"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="h-10 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-300 flex items-center"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          <span>Posting Job...</span>
                        </>
                      ) : (
                        <>
                          <Briefcase className="mr-2 h-4 w-4" />
                          <span>Post Job</span>
                        </>
                      )}
                    </Button>
                  </motion.div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Job Postings Section */}
        <div className="space-y-6">
          <div className="group relative overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-br from-gray-900/80 to-gray-900/40 p-0.5 backdrop-blur-sm transition-all duration-500 hover:shadow-[0_0_40px_-12px_rgba(99,102,241,0.3)]">
            {/* Animated gradient border */}
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/30 via-rose-500/30 to-violet-500/30 opacity-0 transition-all duration-700 group-hover:opacity-100"></div>
            <div className="relative bg-gray-900/80 rounded-2xl p-6 transition-all duration-300">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                  Your Job Postings
                </h2>
                <Button
                  onClick={refreshApplications}
                  variant="outline"
                  size="sm"
                  className="bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700/50 hover:text-white"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Applications
                </Button>
              </div>
            </div>
          </div>
          
          <div id="job-postings-container" className="space-y-6">
            {postedJobs.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-2 border-dashed border-gray-800 rounded-2xl p-12 text-center hover:border-indigo-500/30 transition-all duration-300"
              >
                <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-indigo-900/30 to-rose-900/30 flex items-center justify-center mb-6">
                  <Briefcase className="h-12 w-12 text-indigo-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-300 mb-2">No active job postings</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Get started by posting your first job to find the perfect candidates for your team.
                </p>
                <Dialog open={isPostJobOpen} onOpenChange={setIsPostJobOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-700 hover:to-rose-700 transition-all duration-300">
                      Post Your First Job
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </motion.div>
            ) : (
              postedJobs.map((job, jobIndex) => (
                <motion.div 
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: jobIndex * 0.1 }}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-900/40 backdrop-blur-sm transition-all duration-300"
                  style={{
                    '--tw-border-opacity': '1',
                    '--tw-border-color': 'rgba(31, 41, 55, var(--tw-border-opacity))',
                    '--tw-ring-offset-shadow': 'var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color)',
                    '--tw-ring-shadow': 'var(--tw-ring-inset) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color)',
                    '--tw-ring-color': 'rgba(99, 102, 241, 0.3)',
                    '--tw-ring-offset-width': '0px',
                    '--tw-ring-offset-color': '#111827',
                    'boxShadow': 'var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000)',
                    'border': '1px solid var(--tw-border-color)'
                  } as React.CSSProperties}
                >
                  {/* Hover border effect */}
                  <div 
                    className="absolute inset-0 rounded-2xl transition-all duration-300 group-hover:border-2 group-hover:border-indigo-500/50 group-hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.2)]"
                    style={{
                      'pointerEvents': 'none',
                      'zIndex': '0',
                      'margin': '-1px',
                      'background': 'linear-gradient(90deg, rgba(99,102,241,0.1) 0%, rgba(79,70,229,0.1) 100%)',
                      'opacity': '0',
                      'transition': 'opacity 0.3s ease-in-out',
                      'borderRadius': 'calc(1rem - 1px)'
                    } as React.CSSProperties}
                  />
                  
                  <div className="relative p-6 z-10 bg-gray-900/50 rounded-2xl">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-xl font-semibold text-white">{job.title}</h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="text-sm text-gray-400">{job.location} • {job.type}</span>
                              <span className="hidden md:inline-block w-1 h-1 rounded-full bg-gray-600"></span>
                              <span className="text-sm text-gray-400">Posted {formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 text-xs rounded-full ${
                              job.status === 'Active' ? 'bg-green-900/30 text-green-400' : 'bg-gray-800/50 text-gray-400'
                            }`}>
                              {job.status}
                            </span>
                            <div className="relative">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-gray-400 hover:bg-gray-800/50 hover:text-white relative z-10"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowJobActions(job.id === showJobActions ? null : job.id);
                                }}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                              
                              {showJobActions === job.id && (
                                <motion.div 
                                  className="absolute right-0 top-8 z-50 w-48 rounded-lg bg-gray-900 border border-gray-800 shadow-lg overflow-hidden"
                                  onClick={(e) => e.stopPropagation()}
                                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                  transition={{ duration: 0.15, ease: "easeOut" }}
                                >
                                <button 
                                  className="w-full px-4 py-2.5 text-sm text-left text-gray-300 hover:bg-gray-800/50 flex items-center"
                                  onClick={() => handleCopyJobLink(job.id)}
                                >
                                  <LinkIcon className="h-4 w-4 mr-2" />
                                  Copy Job Link
                                </button>
                                <button 
                                  className="w-full px-4 py-2.5 text-sm text-left text-red-400 hover:bg-red-900/20 flex items-center"
                                  onClick={() => handleDeleteJob(job.id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete Job
                                </button>
                                </motion.div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        
                        <div className="mt-4 flex flex-wrap gap-2">
                          {job.skills.slice(0, 3).map((skill, i) => (
                            <span key={i} className="px-2.5 py-1 text-xs rounded-full bg-gray-800/50 text-gray-300">
                              {skill}
                            </span>
                          ))}
                          {job.skills.length > 3 && (
                            <span className="px-2.5 py-1 text-xs rounded-full bg-gray-800/50 text-gray-500">
                              +{job.skills.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
                        {(() => {
                          // Get real application counts for this job
                          const applications = getApplicationsForJob(job);
                          const categorized = categorizeApplications(applications);
                          
                          return [
                            { 
                              title: 'Perfect Match', 
                              range: '90-100%', 
                              count: categorized.perfectCount,
                              color: 'from-green-500/10 to-green-500/5',
                              border: 'border-green-500/20',
                              text: 'text-green-400',
                              icon: <Zap className="h-4 w-4 text-green-400" />,
                              type: 'perfect' as const
                            },
                            { 
                              title: 'Best Match', 
                              range: '75-89%', 
                              count: categorized.bestCount,
                              color: 'from-blue-500/10 to-blue-500/5',
                              border: 'border-blue-500/20',
                              text: 'text-blue-400',
                              icon: <ThumbsUp className="h-4 w-4 text-blue-400" />,
                              type: 'best' as const
                            },
                            { 
                              title: 'Good Match', 
                              range: '50-74%', 
                              count: categorized.goodCount,
                              color: 'from-yellow-500/10 to-yellow-500/5',
                              border: 'border-yellow-500/20',
                              text: 'text-yellow-400',
                              icon: <Check className="h-4 w-4 text-yellow-400" />,
                              type: 'good' as const
                            },
                            { 
                              title: 'Needs Review', 
                              range: '0-49%', 
                              count: categorized.needsReviewCount,
                              color: 'from-red-500/10 to-red-500/5',
                              border: 'border-red-500/20',
                              text: 'text-red-400',
                              icon: <Clock className="h-4 w-4 text-red-400" />,
                              type: 'needsReview' as const
                            }
                          ].map((category) => (
                          <div 
                            key={category.type} 
                            className={`relative p-4 rounded-xl border ${category.border} bg-gradient-to-br ${category.color} backdrop-blur-sm transition-all duration-300 hover:shadow-lg overflow-hidden cursor-pointer`}
                            onClick={() => handleViewCandidates(job.id, category.type)}
                          >
                            <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-gradient-to-br opacity-20 transition-opacity duration-500 group-hover:opacity-30" />
                            <div className="relative z-10">
                              <div className="flex items-center justify-between mb-2">
                                <span className={`text-xs font-medium ${category.text}`}>{category.title}</span>
                                <div className={`p-1 rounded-md ${category.border} ${category.color}`}>
                                  {category.icon}
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-white">{category.count}</div>
                              <div className="text-xs text-gray-400 mt-1">{category.range}</div>
                              <div className="mt-3">
                                <Button 
                                  variant="outline"
                                  size="sm" 
                                  className={`w-full h-8 text-xs ${category.text} ${category.border} bg-gray-900/30 hover:bg-gray-800/50 hover:${category.text} hover:opacity-80 transition-opacity`}
                                >
                                  View {category.title.toLowerCase()}
                                </Button>
                              </div>
                            </div>
                          </div>
                        ));
                        })()}
                      </div>
                    </div>
                    
                    {/* Job Link Section - Only shown after job is created */}
                    {job.link && (
                      <div className="mt-6 pt-4 border-t border-gray-800">
                        <p className="text-sm font-medium text-gray-400 mb-3">Job Application Link</p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="flex-1">
                            <div className="relative">
                              <input 
                                type="text" 
                                readOnly 
                                value={job.link} 
                                className="w-full px-3 py-2 pr-20 text-sm rounded-lg bg-gray-900/50 border border-gray-800 text-gray-300 truncate focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                              />
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleCopyJobLink(job.id)}
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-3 text-xs bg-gray-900/80 border-gray-700 text-gray-300 hover:bg-gray-800/70 hover:text-white transition-colors"
                              >
                                {copiedJobId === job.id ? 'Copied!' : 'Copy Link'}
                              </Button>
                            </div>
                          </div>
                          <Button 
                            variant="outline" 
                            className="shrink-0 h-10 px-4 text-xs bg-gray-900/80 border-gray-700 text-gray-300 hover:bg-gray-800/70 hover:text-white transition-colors"
                            onClick={() => handleShareJob(job)}
                          >
                            <Share2 className="h-3.5 w-3.5 mr-1.5" />
                            Share Job
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};



export default Dashboard;
