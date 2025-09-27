# 🔐 OpenAI API Key Setup Guide

## ⚠️ Security Notice
The OpenAI API key has been removed from the repository for security reasons. You need to add your own API key to use the AI matching features.

## 🔑 How to Get Your OpenAI API Key

1. **Visit OpenAI Platform**: Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. **Sign up/Login**: Create an account or log in
3. **Create API Key**: Click "Create new secret key"
4. **Copy the Key**: Save it securely (you won't see it again)

## ⚙️ How to Set Up Your API Key

### Method 1: Create .env File (Recommended)
1. **Create `.env` file** in the project root directory
2. **Add your API key**:
   ```
   VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
   ```
3. **Save the file**

### Method 2: Set Environment Variable
```bash
# Windows (PowerShell)
$env:VITE_OPENAI_API_KEY="sk-your-actual-api-key-here"

# Windows (Command Prompt)
set VITE_OPENAI_API_KEY=sk-your-actual-api-key-here

# macOS/Linux
export VITE_OPENAI_API_KEY="sk-your-actual-api-key-here"
```

## 🧪 Test Your Setup

1. **Start the application**: `pnpm run dev`
2. **Post a job** with specific skills
3. **Apply with resume upload**
4. **Check browser console** for:
   - "Using OpenAI API key: sk-proj-..."
   - "Starting OpenAI analysis..."
   - "OpenAI response status: 200"

## 💰 Cost Information

- **Each application analysis**: ~500-1000 tokens
- **Estimated cost**: $0.01-0.03 per application
- **Free tier**: OpenAI provides $5 free credit for new accounts

## 🚨 Security Best Practices

1. **Never commit** your API key to version control
2. **Use environment variables** instead of hardcoding
3. **Rotate keys** regularly
4. **Monitor usage** in OpenAI dashboard

## 🔧 Troubleshooting

### "OpenAI API key not configured"
- Check that `.env` file exists in project root
- Verify the key format: `VITE_OPENAI_API_KEY=sk-...`
- Restart the development server after adding the key

### "OpenAI API error"
- Check your account has sufficient credits
- Verify the API key is valid
- Check browser console for detailed error messages

### Fallback Analysis
If the API fails, the system will use enhanced fallback analysis that still provides good results without requiring OpenAI.

## 📝 Example .env File

```bash
# OpenAI API Configuration
VITE_OPENAI_API_KEY=sk-proj-your-actual-key-here

# Optional: Supabase Configuration (if you want to add a backend later)
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Once you've added your API key, the AI-powered job matching will work perfectly! 🎉
