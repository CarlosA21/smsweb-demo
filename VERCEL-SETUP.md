# Vercel Deployment Setup

## Environment Variables (Optional)

If you need Google Contacts integration, configure these in Vercel:

1. Go to your project in Vercel Dashboard
2. Navigate to Settings > Environment Variables
3. Add the following variables:

```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_API_KEY=your_google_api_key
```

## Demo Mode

This project includes a demo mode that doesn't require any backend or API keys.

To deploy in demo mode:
- No additional configuration needed
- Demo credentials are built-in
- All functionality works offline with mock data

## Build Settings

Framework Preset: Angular
Build Command: `npm run build`
Output Directory: `dist/smsweb`
Install Command: `npm install`
