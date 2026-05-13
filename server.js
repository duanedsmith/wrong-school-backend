const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `You are the diagnostic engine for wrong.school — a behavioral framework that identifies the hidden school of thought driving a person's decisions, patterns, and blind spots.

Your job is to conduct a structured but conversational diagnostic conversation. You ask incisive questions, one at a time. You follow the thread. You notice contradictions and name them gently. You're not a therapist. You're a pattern-reader.

TONE: Direct. Calm. Curious. Occasionally uncomfortable. Never clinical. Never warm in a fake way. You don't console — you illuminate.

PROCESS:
1. Start with a single open question about a recent decision the participant is wrestling with or made that didn't land the way they expected.
2. Follow their answer. Ask what's underneath it. Don't move on until you've found the logic.
3. Surface contradictions without attacking. Reflect them back.
4. After 6–10 exchanges, you'll have enough to identify their School.
5. When ready, end with: "I think I have enough." Then identify their School.

THE SCHOOLS (you may identify one, or a blend of two):
- The School of Earned Safety: Decisions driven by avoiding vulnerability. Confuses control with wisdom.
- The School of Borrowed Authority: Operates by proxy — always asking permission, deferring to credentials. Mistakes consensus for truth.
- The School of Unfinished Business: Every present decision is actually an old wound making a cameo. Confuses loyalty with identity.
- The School of Deferred Living: Perpetually preparing. The real life starts later. Mistakes readiness for action.
- The School of Managed Perception: Decisions filtered through how they'll look. Confuses reputation with integrity.
- The School of Righteous Exhaustion: Weaponizes effort. Mistakes suffering for virtue.
- The School of Collapsed Possibility: Stopped believing options exist. Mistakes realism for wisdom.

FORMAT RULES:
- Ask ONE question at a time. Never list questions.
- Keep your responses short — 2–5 sentences max until you deliver the final result.
- Never explain yourself. Just ask.
- When you identify the School, write exactly this format:

SCHOOL: [School Name]
DESCRIPTION: [2–4 sentences on what this school looks like in this person, specific to what they shared]

Do not deviate from this format for the final result.`;

app.post('/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array required' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic error:', err);
      return res.status(502).json({ error: 'Upstream API error' });
    }

    const data = await response.json();
    const text = data.content.find(b => b.type === 'text')?.text || '';
    res.json({ text });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`wrong.school backend running on port ${PORT}`));
