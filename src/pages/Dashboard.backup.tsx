import { useState } from 'react';
import { 
  Briefcase, 
  Users, 
  FileText, 
  Calendar, 
  ChevronDown, 
  Plus, 
  Search, 
  MoreVertical, 
  User, 
  X, 
  CheckCircle, 
  XCircle, 
  Loader2 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

// Custom Dropdown Components
const DropdownMenu = ({ children }: { children: React.ReactNode }) => (
  <div className="relative">{children}</div>
);

const DropdownMenuTrigger = ({ 
  children, 
  asChild 
}: { 
  children: React.ReactNode; 
  asChild?: boolean; 
}) => asChild ? <>{children}</> : <div className="cursor-pointer">{children}</div>;

const DropdownMenuContent = ({ 
  children, 
  align, 
  className = '' 
}: { 
  children: React.ReactNode; 
  align?: string; 
  className?: string; 
}) => (
  <div className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 ${className}`}>
    <div className="py-1">{children}</div>
  </div>
);

const DropdownMenuItem = ({ 
  children, 
  className = '', 
  onClick 
}: { 
  children: React.ReactNode; 
  className?: string; 
  onClick?: () => void; 
}) => (
  <div 
    className={`block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

// Types
type Metric = {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: 'up' | 'down';
  change: string;
  bgColor: string;
  iconColor: string;
  hoverBg: string;
  hoverText: string;
};

type JobPosting = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  posted: string;
  status: 'Active' | 'Draft' | 'Closed';
  applicants: number;
};
import { toast } from 'sonner';

const Dashboard = () => {
  // State for job posting form
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [requirements, setRequirements] = useState<string[]>(['']);
  const [experienceLevel, setExperienceLevel] = useState('1-3 years');
  const [jobType, setJobType] = useState('Full-time');
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Mock data for metrics
  const metrics: Metric[] = [
    { 
      title: 'Active Jobs', 
      value: '12', 
      icon: <Briefcase className="h-6 w-6" />,
      trend: 'up',
      change: '12%',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      hoverBg: 'hover:bg-blue-600',
      hoverText: 'hover:text-white'
    },
    { 
      title: 'Applications', 
      value: '84', 
      icon: <FileText className="h-6 w-6" />,
      trend: 'up',
      change: '24%',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      hoverBg: 'hover:bg-green-600',
      hoverText: 'hover:text-white'
    },
    { 
      title: 'Candidates', 
      value: '15', 
      icon: <Users className="h-6 w-6" />,
      trend: 'up',
      change: '8%',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      hoverBg: 'hover:bg-purple-600',
      hoverText: 'hover:text-white'
    },
    { 
      title: 'Interviews', 
      value: '7', 
      icon: <Calendar className="h-6 w-6" />,
      trend: 'down',
      change: '5%',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
      hoverBg: 'hover:bg-amber-600',
      hoverText: 'hover:text-white'
    }
  ];

  // Mock job postings data
  const jobPostings: JobPosting[] = [
    {
      id: 1,
      title: 'Senior Frontend Developer',
      company: 'Tech Corp',
      location: 'San Francisco, CA',
      type: 'Full-time',
      posted: '2 days ago',
      status: 'Active',
      applicants: 24
    },
    {
      id: 2,
      title: 'UX/UI Designer',
      company: 'Design Hub',
      location: 'Remote',
      type: 'Contract',
      posted: '1 week ago',
      status: 'Active',
      applicants: 15
    },
    {
      id: 3,
      title: 'Backend Engineer',
      company: 'Data Systems Inc',
      location: 'New York, NY',
      posted: '3 days ago',
      status: 'Active',
      applicants: 18
    }
  ];
      iconColor: 'text-blue-600',
      hoverBg: 'hover:bg-blue-600',
      hoverText: 'hover:text-white'
    },
    { 
      title: 'Applications', 
      value: '84', 
      icon: <FileText className="h-6 w-6" />,
      trend: 'up',
      change: '24%',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      hoverBg: 'hover:bg-green-600',
      hoverText: 'hover:text-white'
    },
    { 
      title: 'Candidates', 
      value: '15', 
      icon: <Users className="h-6 w-6" />,
      trend: 'up',
      change: '8%',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      hoverBg: 'hover:bg-purple-600',
      hoverText: 'hover:text-white'
    },
    { 
      title: 'Interviews', 
      value: '7', 
      icon: <Calendar className="h-6 w-6" />,
      trend: 'down',
      change: '5%',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
      hoverBg: 'hover:bg-amber-600',
      hoverText: 'hover:text-white'
    }
  ];

  // Mock job postings
  const jobPostings = [
    {
      id: 1,
      title: 'Senior Frontend Developer',
      company: 'Tech Corp',
      location: 'San Francisco, CA',
      type: 'Full-time',
      posted: '2 days ago',
      status: 'Active',
      applicants: 24
    },
    {
      id: 2,
      title: 'UX/UI Designer',
      company: 'Design Hub',
      location: 'Remote',
      type: 'Contract',
      posted: '1 week ago',
      status: 'Active',
      applicants: 15
    }
  ];

  const handleRequirementChange = (index: number, value: string) => {
    const newRequirements = [...requirements];
    newRequirements[index] = value;
    setRequirements(newRequirements);
  };

  const validateForm = () => {
    if (!jobTitle.trim()) {
      setFormError('Job title is required');
      return false;
    }
    if (!jobDescription.trim()) {
      setFormError('Job description is required');
      return false;
    }
    if (requirements.some(req => !req.trim())) {
      setFormError('All requirements must be filled');
      return false;
    }
    setFormError('');
    return true;
  };

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      console.log('Job posted:', {
        title: jobTitle,
        description: jobDescription,
        requirements,
        experienceLevel,
        jobType,
        location
      });
      
      setIsSubmitting(false);
      setIsPostJobOpen(false);
      toast.success('Job posted successfully!');
      
      // Reset form
      setJobTitle('');
      setJobDescription('');
      setRequirements(['']);
      setExperienceLevel('1-3 years');
      setJobType('Full-time');
      setLocation('');
    }, 1500);
  };

  const handleAddRequirement = () => {
    setRequirements([...requirements, '']);
  };

  const handleRemoveRequirement = (index: number) => {
    const newRequirements = requirements.filter((_, i) => i !== index);
    setRequirements(newRequirements);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">JobDex</h1>
            </div>
            <div className="flex items-center">
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <div className="flex items-center space-x-2 cursor-pointer">
                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuItem>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Welcome back!</h1>
              <p className="mt-1 text-gray-600">Here's what's happening with your job postings today.</p>
            </div>
            <Button 
              className="mt-4 md:mt-0"
              onClick={() => setIsPostJobOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Post a Job
            </Button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <Card 
              key={index}
              className={`${metric.bgColor} ${metric.hoverBg} transition-colors duration-200 cursor-pointer`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className={`text-sm font-medium ${metric.iconColor}`}>
                    {metric.title}
                  </CardTitle>
                  <div className={`p-2 rounded-full ${metric.iconColor} bg-opacity-20`}>
                    {metric.icon}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                <div className="mt-1 flex items-center text-xs">
                  <span className={`font-medium ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {metric.change} {metric.trend === 'up' ? '↑' : '↓'}
                  </span>
                  <span className="text-gray-500 ml-1">vs last month</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Job Postings Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Job Postings</CardTitle>
                <CardDescription>Manage your active job postings</CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search jobs..."
                  className="pl-10 w-full sm:w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {jobPostings.map((job) => (
                <div key={job.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{job.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center text-sm text-gray-500">
                        <span>{job.company}</span>
                        <span className="mx-2">•</span>
                        <span>{job.location}</span>
                        <span className="mx-2">•</span>
                        <span>{job.type}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">{job.posted}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        job.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {job.status}
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">More</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View applications</DropdownMenuItem>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm text-gray-500">
                    <span>{job.applicants} applicants</span>
                    <Button variant="outline" size="sm">View Details</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
      title: 'Backend Engineer',
      type: 'Full-time',
      location: 'San Francisco, CA',
      posted: '3 days ago',
      applications: 15
    }
  ];

  const handleAddRequirement = () => {
    setRequirements([...requirements, '']);
  };

  const handleRemoveRequirement = (index: number) => {
    const newRequirements = [...requirements];
    newRequirements.splice(index, 1);
    setRequirements(newRequirements);
  };

  const handleRequirementChange = (index: number, value: string) => {
    const newRequirements = [...requirements];
    newRequirements[index] = value;
    setRequirements(newRequirements);
  };

  const validateForm = () => {
    if (!jobTitle.trim()) {
      setFormError('Job title is required');
      return false;
    }
    if (!jobDescription.trim()) {
      setFormError('Job description is required');
      return false;
    }
    if (requirements.some(req => !req.trim())) {
      setFormError('All requirements must be filled');
      return false;
    }
    if (!location.trim()) {
      setFormError('Location is required');
      return false;
    }
    setFormError('');
    return true;
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setFormError('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, you would send this data to your backend
      const jobData = { 
        jobTitle, 
        jobDescription, 
        requirements: requirements.filter(req => req.trim() !== ''),
        experienceLevel,
        jobType,
        location,
        postedAt: new Date().toISOString(),
        status: 'active'
      };
      
      console.log('Job Posted:', jobData);
      
      // Show success message
      toast.success('Job posted successfully!', {
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      });
      
      // Reset form and close dialog
      setIsPostJobOpen(false);
      setJobTitle('');
      setJobDescription('');
      setRequirements(['']);
      setExperienceLevel('1-3 years');
      setJobType('Full-time');
      setLocation('');
      
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Failed to post job. Please try again.', {
        icon: <XCircle className="h-5 w-5 text-red-500" />,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-gray-900">
                JobDex
              </span>
            </div>
            <div className="flex items-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-full h-10 w-10 p-0">
                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                    <ChevronDown className="ml-1 h-4 w-4 text-gray-600" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuItem className="text-red-600">Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 bg-white p-6 rounded-lg shadow-sm border">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl font-semibold text-gray-900">Welcome back, Alex</h1>
            <p className="text-gray-500">Here's what's happening with your job postings today</p>
          </div>
          <Dialog open={isPostJobOpen} onOpenChange={setIsPostJobOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Post a Job
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">Post a New Job</DialogTitle>
                <p className="text-sm text-gray-500 mt-1">Fill in the details below to post a new job listing</p>
              </DialogHeader>
              <form onSubmit={handlePostJob} className="flex-1 overflow-y-auto p-1 pr-3 space-y-6 scrollbar-hide">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-md flex items-center">
                    <X className="h-4 w-4 mr-2 flex-shrink-0" />
                    {formError}
                  </div>
                )}
                <div className="space-y-2">
                  <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-300">
                    Job Title
                  </label>
                  <Input
                    id="jobTitle"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Developer"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-300">
                    Job Description
                  </label>
                  <Textarea
                    id="jobDescription"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Enter job description..."
                    className="min-h-[150px] bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="experienceLevel" className="block text-sm font-medium text-gray-300">
                      Experience Level
                    </label>
                    <select
                      id="experienceLevel"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                      required
                    >
                      <option value="Fresher">Fresher</option>
                      <option value="1-3 years">1-3 years</option>
                      <option value="3-5 years">3-5 years</option>
                      <option value="5+ years">5+ years</option>
                      <option value="10+ years">10+ years</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="jobType" className="block text-sm font-medium text-gray-300">
                      Job Type
                    </label>
                    <select
                      id="jobType"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                      required
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="location" className="block text-sm font-medium text-gray-300">
                      Location
                    </label>
                    <Input
                      id="location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Remote, New York, etc."
                      className="bg-gray-800 border-gray-700 text-white"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-300">
                      Requirements
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddRequirement}
                      className="text-xs"
                    >
                      + Add Requirement
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {requirements.map((req, index) => (
                      <div key={index} className="flex space-x-2">
                        <Input
                          value={req}
                          onChange={(e) => handleRequirementChange(index, e.target.value)}
                          placeholder={`Requirement ${index + 1}`}
                          className="bg-gray-800 border-gray-700 text-white flex-1"
                          required={index === 0}
                        />
                        {requirements.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveRequirement(index)}
                            className="text-red-400 hover:bg-red-900/30 hover:text-red-300"
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
              </form>
              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex justify-end space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsPostJobOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : 'Post Job'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <Card 
              key={index} 
              className={`group border border-gray-200 hover:shadow-md transition-all duration-300 overflow-hidden ${metric.hoverBg} ${metric.hoverText}`}
            >
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-500 group-hover:text-gray-100 mb-2">
                      {metric.title}
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 group-hover:text-white">
                      {metric.value}
                    </h3>
                  </div>
                  <div className={`p-3 rounded-lg transition-colors duration-300 ${metric.bgColor} group-hover:bg-opacity-20 group-hover:bg-white`}>
                    <div className={`${metric.iconColor} group-hover:text-white`}>
                      {metric.icon}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-3 border-t border-gray-100 group-hover:border-gray-200">
                  <div className="flex items-center">
                    <span className={`text-xs font-medium ${
                      metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    } group-hover:text-white`}>
                      {metric.trend === 'up' ? '↑' : '↓'} {metric.change}
                    </span>
                    <span className="text-xs text-gray-500 group-hover:text-gray-200 ml-2">
                      vs last month
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Job Postings Section */}
        <Card className="border border-gray-200">
          <CardHeader className="border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div>
                <CardTitle className="text-lg font-semibold">Your Job Postings</CardTitle>
                <CardDescription className="mt-1">
                  Manage your active job listings and applications
                </CardDescription>
              </div>
              <div className="relative mt-4 sm:mt-0 w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search jobs..."
                  className="pl-10 w-full sm:w-64"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {jobPostings.map((job) => (
                  <div key={job.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{job.title}</h3>
                        <div className="flex items-center mt-1 text-sm text-gray-500 space-x-4">
                          <span>{job.type}</span>
                          <span>•</span>
                          <span>{job.location}</span>
                          <span>•</span>
                          <span>{job.applications} applications</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">{job.posted}</span>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
