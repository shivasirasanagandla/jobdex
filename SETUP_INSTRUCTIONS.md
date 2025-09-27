# JobDex - AI-Powered Job Matching Platform

## Overview

JobDex is a modern job posting and application platform with AI-powered resume matching. The system allows recruiters to post jobs and automatically analyzes candidate applications to provide match scores and categorization.

## Features Implemented

### ✅ Fixed Issues
1. **Job Application Links**: Fixed the broken job posting links - now properly routes to application pages
2. **Job Application Page**: Created a comprehensive application form with resume upload
3. **AI-Powered Matching**: Integrated OpenAI API for intelligent resume analysis
4. **Real-time Scoring**: Applications are categorized as Perfect Match, Best Match, Good Match, or Needs Review
5. **Dashboard Integration**: Real applications now appear in the recruiter dashboard

### 🚀 New Features
- **Resume Upload**: Support for PDF and Word document uploads
- **AI Analysis**: OpenAI GPT-4 powered resume analysis against job requirements
- **Match Scoring**: 0-100% scoring with detailed feedback
- **Application Storage**: Local storage of applications (ready for backend integration)
- **Responsive Design**: Mobile-friendly application forms
- **Real-time Feedback**: Immediate AI analysis results after application submission

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the project root:

```bash
# Copy the example file
cp .env.example .env
```

Add your OpenAI API key to `.env`:
```
VITE_OPENAI_API_KEY=your_actual_openai_api_key_here
```

**Get your OpenAI API key:**
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign up or log in to your account
3. Create a new API key
4. Copy the key and paste it in your `.env` file

### 2. Install Dependencies

```bash
# Using pnpm (recommended)
pnpm install

# Or using npm
npm install
```

### 3. Start Development Server

```bash
# Using pnpm
pnpm run dev

# Or using npm
npm run dev
```

The application will be available at `http://localhost:5173`

## How to Use

### For Recruiters (Dashboard)

1. **Sign In**: Use the sign-in page to access the dashboard
2. **Post a Job**: Click "Post a New Job" and fill out the form
3. **Get Application Link**: After posting, copy the generated job application link
4. **Share the Link**: Send the link to candidates
5. **View Applications**: Applications will automatically appear categorized by match quality

### For Candidates (Job Applications)

1. **Access Job Link**: Use the link shared by the recruiter
2. **Fill Application Form**: Complete all required fields
3. **Upload Resume**: Upload PDF or Word document
4. **Submit Application**: Get instant AI analysis of your match
5. **View Results**: See detailed feedback on strengths and areas for improvement

## Technical Architecture

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation
- **shadcn/ui** component library

### AI Integration
- **OpenAI GPT-4** for resume analysis
- **Custom prompt engineering** for job matching
- **Fallback analysis** when API is unavailable

### Data Flow
1. Recruiter posts job → Job ID generated → Application link created
2. Candidate applies → Resume analyzed by AI → Match score calculated
3. Application stored → Dashboard updated → Categorized by match quality

## File Structure

```
src/
├── pages/
│   ├── Dashboard.tsx          # Recruiter dashboard
│   ├── JobApplication.tsx     # Candidate application form
│   ├── Index.tsx             # Landing page
│   ├── SignIn.tsx            # Authentication
│   └── SignUp.tsx            # Registration
├── services/
│   └── jobMatchingService.ts # AI matching logic
├── components/
│   ├── ui/                   # shadcn/ui components
│   └── dashboard/            # Dashboard-specific components
└── App.tsx                   # Main app with routing
```

## API Integration

### OpenAI API Usage
The system uses OpenAI's GPT-4 model to:
- Analyze resume content against job requirements
- Calculate match scores (0-100%)
- Provide detailed feedback on strengths and weaknesses
- Suggest improvements for candidates

### Cost Considerations
- Each application analysis uses approximately 500-1000 tokens
- Estimated cost: $0.01-0.03 per application
- Consider implementing rate limiting for production use

## Future Enhancements

### Backend Integration
- Replace localStorage with real database
- Implement user authentication
- Add email notifications
- Store resume files securely

### Advanced Features
- Bulk resume analysis
- Custom matching criteria
- Interview scheduling
- Candidate communication tools
- Analytics and reporting

### Performance Optimizations
- Resume text extraction (PDF parsing)
- Caching of analysis results
- Background job processing
- Real-time updates

## Troubleshooting

### Common Issues

1. **OpenAI API Key Error**
   - Ensure your API key is correctly set in `.env`
   - Check that you have sufficient OpenAI credits
   - Verify the key has the correct permissions

2. **Application Links Not Working**
   - Clear browser cache
   - Ensure you're using the latest version
   - Check browser console for errors

3. **Resume Upload Issues**
   - Ensure file is PDF or Word document
   - Check file size is under 5MB
   - Try a different file format

### Development Tips

- Use browser dev tools to inspect API calls
- Check console for error messages
- Test with different resume formats
- Monitor OpenAI API usage in your dashboard

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the browser console for errors
3. Ensure all environment variables are set correctly
4. Verify OpenAI API key is valid and has credits

## License

This project is for demonstration purposes. Ensure you comply with OpenAI's usage policies when using their API.
