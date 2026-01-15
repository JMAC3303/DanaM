
// 72 questions covering 9 numbers, 4 dimensions each, 2 questions per dimension
export const QUESTIONS = [
  // Number 1 - The Reformer
  { number: 1, dimension: "Integrity Drive", text: "I have a strong internal compass that guides my actions." },
  { number: 1, dimension: "Integrity Drive", text: "I find myself unsettled when standards are unclear or inconsistently applied." },
  { number: 1, dimension: "Improvement Orientation", text: "I often spot ways to improve systems or processes." },
  { number: 1, dimension: "Improvement Orientation", text: "I feel compelled to step in and correct things that aren't working well." },
  { number: 1, dimension: "Moral Clarity", text: "I have a clear sense of right and wrong." },
  { number: 1, dimension: "Moral Clarity", text: "Doing things the right way matters more to me than speed." },
  { number: 1, dimension: "Self-Discipline", text: "I hold myself to high standards." },
  { number: 1, dimension: "Self-Discipline", text: "I am uncomfortable taking shortcuts that compromise quality or integrity." },

  // Number 2 - The Helper
  { number: 2, dimension: "Relational Attunement", text: "I can sense what people need before they say it." },
  { number: 2, dimension: "Relational Attunement", text: "I find myself naturally tuning in to people's emotions and moods." },
  { number: 2, dimension: "Generosity of Heart", text: "I feel most fulfilled when I'm meeting the needs of others." },
  { number: 2, dimension: "Generosity of Heart", text: "I'm more comfortable giving than receiving." },
  { number: 2, dimension: "Connection Drive", text: "Building relationships is one of my top priorities." },
  { number: 2, dimension: "Connection Drive", text: "I feel most energized when I'm helping someone I care about." },
  { number: 2, dimension: "Service Motivation", text: "I put others first without being asked." },
  { number: 2, dimension: "Service Motivation", text: "I experience deep satisfaction when I've made someone's day easier." },

  // Number 3 - The Achiever
  { number: 3, dimension: "Goal Orientation", text: "I thrive when I'm pursuing ambitious goals." },
  { number: 3, dimension: "Goal Orientation", text: "I become restless without clear progress toward something meaningful." },
  { number: 3, dimension: "Adaptive Excellence", text: "I'm skilled at adapting my approach to different situations." },
  { number: 3, dimension: "Adaptive Excellence", text: "I find myself naturally adjusting how I present myself in various contexts." },
  { number: 3, dimension: "Results Focus", text: "I focus on tangible outcomes and accomplishments." },
  { number: 3, dimension: "Results Focus", text: "I become frustrated when I encounter inefficiency or lack of progress." },
  { number: 3, dimension: "Image Awareness", text: "I am aware of how others perceive my competence and success." },
  { number: 3, dimension: "Image Awareness", text: "I value when my work is recognized and appreciated by others." },

  // Number 4 - The Individualist
  { number: 4, dimension: "Depth Seeking", text: "I am drawn to exploring the deeper meaning behind experiences." },
  { number: 4, dimension: "Depth Seeking", text: "I prefer meaningful conversations over small talk." },
  { number: 4, dimension: "Authenticity Drive", text: "I prioritize being true to myself over fitting in." },
  { number: 4, dimension: "Authenticity Drive", text: "I find myself resisting expectations that don't align with who I really am." },
  { number: 4, dimension: "Emotional Intensity", text: "I experience emotions more deeply than most." },
  { number: 4, dimension: "Emotional Intensity", text: "My feelings shape how I view the world around me." },
  { number: 4, dimension: "Creative Expression", text: "I feel compelled to express my inner world through creative means." },
  { number: 4, dimension: "Creative Expression", text: "I notice beauty and meaning in unexpected places." },

  // Number 5 - The Investigator
  { number: 5, dimension: "Knowledge Acquisition", text: "I have a deep curiosity about how things work." },
  { number: 5, dimension: "Knowledge Acquisition", text: "I prefer to research thoroughly before making decisions or taking action." },
  { number: 5, dimension: "Analytical Thinking", text: "I break down complex problems into understandable parts." },
  { number: 5, dimension: "Analytical Thinking", text: "Logic and reason guide me more than emotional appeals." },
  { number: 5, dimension: "Resource Conservation", text: "I'm thoughtful about how I use my time, energy, and resources." },
  { number: 5, dimension: "Resource Conservation", text: "I need significant alone time to recharge and process information." },
  { number: 5, dimension: "Observational Detachment", text: "I tend to observe situations before jumping in." },
  { number: 5, dimension: "Observational Detachment", text: "I maintain objectivity by staying emotionally detached." },

  // Number 6 - The Loyalist
  { number: 6, dimension: "Security Orientation", text: "I'm good at anticipating potential problems or risks." },
  { number: 6, dimension: "Security Orientation", text: "I feel most at ease when I have a clear plan and backup options." },
  { number: 6, dimension: "Loyalty Commitment", text: "I am deeply committed to people and causes I believe in." },
  { number: 6, dimension: "Loyalty Commitment", text: "I highly value trustworthiness and reliability in myself and others." },
  { number: 6, dimension: "Vigilant Awareness", text: "I am often alert to signs that something might go wrong." },
  { number: 6, dimension: "Vigilant Awareness", text: "I naturally scan my environment for potential issues." },
  { number: 6, dimension: "Authority Relationship", text: "I have strong reactions to authority figures, whether trusting or skeptical." },
  { number: 6, dimension: "Authority Relationship", text: "I tend to question systems and leaders to determine if they're trustworthy." },

  // Number 7 - The Enthusiast
  { number: 7, dimension: "Possibility Thinking", text: "I feel energized when imagining exciting future possibilities." },
  { number: 7, dimension: "Possibility Thinking", text: "I see opportunities where others might see limitations." },
  { number: 7, dimension: "Joy Pursuit", text: "I actively seek out joyful and pleasurable experiences." },
  { number: 7, dimension: "Joy Pursuit", text: "I genuinely believe life is meant to be enjoyed and celebrated." },
  { number: 7, dimension: "Spontaneous Energy", text: "I prefer keeping my options open rather than committing to rigid plans." },
  { number: 7, dimension: "Spontaneous Energy", text: "I thrive in environments that offer variety and stimulation." },
  { number: 7, dimension: "Reframe Optimism", text: "I focus on the positive aspects even in difficult situations." },
  { number: 7, dimension: "Reframe Optimism", text: "I find myself bouncing back from disappointment by seeing new opportunities." },

  // Number 8 - The Challenger
  { number: 8, dimension: "Strength Projection", text: "I am confident and assertive." },
  { number: 8, dimension: "Strength Projection", text: "I don't avoid confrontation when I believe it's necessary." },
  { number: 8, dimension: "Justice Drive", text: "I stand up for those being treated unfairly." },
  { number: 8, dimension: "Justice Drive", text: "I have little patience for injustice or abuse of power." },
  { number: 8, dimension: "Control Orientation", text: "I prefer being in charge of situations rather than following someone else's lead." },
  { number: 8, dimension: "Control Orientation", text: "I trust my own judgment more than most people's." },
  { number: 8, dimension: "Protective Intensity", text: "I fiercely defend those I care about." },
  { number: 8, dimension: "Protective Intensity", text: "I feel called to use my strength to protect vulnerable people." },

  // Number 9 - The Peacemaker
  { number: 9, dimension: "Harmony Seeking", text: "I work to create peaceful, comfortable environments." },
  { number: 9, dimension: "Harmony Seeking", text: "I become stressed when there's conflict or tension around me." },
  { number: 9, dimension: "Receptive Presence", text: "I am a good listener who makes others feel heard." },
  { number: 9, dimension: "Receptive Presence", text: "People come to me when they need a calm, non-judgmental presence." },
  { number: 9, dimension: "Merging Tendency", text: "I sometimes lose track of my own preferences while accommodating others." },
  { number: 9, dimension: "Merging Tendency", text: "I see so many perspectives that decisions become difficult." },
  { number: 9, dimension: "Non-Anxious Endurance", text: "I remain grounded and steady under pressure." },
  { number: 9, dimension: "Non-Anxious Endurance", text: "I'm patient even during prolonged challenges or difficulties." }
];
