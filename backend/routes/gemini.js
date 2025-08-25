const express = require('express');
const router = express.Router();
require('dotenv').config();

// Gemini API proxy route
router.post('/chat', async (req, res) => {
  try {
    const { contents } = req.body;
    
    if (!contents || !Array.isArray(contents)) {
      return res.status(400).json({ error: 'Invalid request format' });
    }

    // Check if we have an API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ 
        error: 'Gemini API key not configured',
        fallback: true 
      });
    }

    // Format the request for Gemini API
    const geminiRequest = {
      contents: contents,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        }
      ]
    };

    // Make request to Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(geminiRequest),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      // Handle specific error cases
      if (response.status === 429) {
        return res.status(429).json({ 
          error: 'API quota exceeded. Please try again later.',
          fallback: true,
          retryAfter: response.headers.get('Retry-After') || 60
        });
      }
      
      if (data.error?.message?.includes('quota')) {
        return res.status(429).json({ 
          error: 'API quota exceeded. Please try again later.',
          fallback: true 
        });
      }

      throw new Error(data.error?.message || 'Gemini API error');
    }

    // Extract the response text
    const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!responseText) {
      throw new Error('No response text received from Gemini API');
    }

    res.json({
      candidates: [{
        content: {
          parts: [{ text: responseText }]
        }
      }]
    });

  } catch (error) {
    console.error('Gemini API Error:', error);
    
    // Return a fallback response
    res.status(500).json({ 
      error: error.message || 'Internal server error',
      fallback: true 
    });
  }
});

module.exports = router;
