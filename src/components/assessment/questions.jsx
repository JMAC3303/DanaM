// 72 questions covering 9 numbers, 4 dimensions each, 2 questions per dimension
export const QUESTIONS = [
  // Number 1 - The Reformer
  { number: 1, dimension: "Integrity Drive", text: "I feel internal pressure to act in ways that align with my values." },
  { number: 1, dimension: "Integrity Drive", text: "I am unsettled when standards are unclear or inconsistently applied." },
  { number: 1, dimension: "Improvement Orientation", text: "I naturally notice how systems or processes could work better." },
  { number: 1, dimension: "Improvement Orientation", text: "I feel responsible to correct things that are not functioning well." },
  { number: 1, dimension: "Moral Clarity", text: "I have a strong sense of right and wrong in most situations." },
  { number: 1, dimension: "Moral Clarity", text: "I believe doing things the right way is more important than doing them quickly." },
  { number: 1, dimension: "Self-Discipline", text: "I hold myself to high standards of behavior and performance." },
  { number: 1, dimension: "Self-Discipline", text: "I resist shortcuts that compromise quality or integrity." },

  // Number 2 - The Helper
  { number: 2, dimension: "Relational Attunement", text: "I can easily sense what others need, even when they don't say it." },
  { number: 2, dimension: "Relational Attunement", text: "I pay close attention to people's emotions and moods." },
  { number: 2, dimension: "Generosity of Heart", text: "I find joy in meeting the needs of others." },
  { number: 2, dimension: "Generosity of Heart", text: "Giving to others feels more natural to me than receiving." },
  { number: 2, dimension: "Connection Drive", text: "Building deep relationships is one of my highest priorities." },
  { number: 2, dimension: "Connection Drive", text: "I feel most alive when I'm helping someone I care about." },
  { number: 2, dimension: "Service Motivation", text: "I often put others' needs before my own without being asked." },
  { number: 2, dimension: "Service Motivation", text: "I feel fulfilled when I've made someone's day easier or brighter." },

  // Number 3 - The Achiever
  { number: 3, dimension: "Goal Orientation", text: "I am energized by setting and achieving ambitious goals." },
  { number: 3, dimension: "Goal Orientation", text: "I feel restless when I'm not making progress toward something meaningful." },
  { number: 3, dimension: "Adaptive Excellence", text: "I can quickly adjust my approach to succeed in different environments." },
  { number: 3, dimension: "Adaptive Excellence", text: "I am skilled at presenting myself effectively in various contexts." },
  { number: 3, dimension: "Results Focus", text: "I measure success by tangible outcomes and accomplishments." },
  { number: 3, dimension: "Results Focus", text: "I become impatient with inefficiency or lack of progress." },
  { number: 3, dimension: "Image Awareness", text: "I care about how others perceive my competence and success." },
  { number: 3, dimension: "Image Awareness", text: "I want my work to be recognized and valued by others." },

  // Number 4 - The Individualist
  { number: 4, dimension: "Depth Seeking", text: "I am drawn to exploring the deeper meaning behind experiences." },
  { number: 4, dimension: "Depth Seeking", text: "Surface-level conversations often feel unsatisfying to me." },
  { number: 4, dimension: "Authenticity Drive", text: "I value being true to my unique identity more than fitting in." },
  { number: 4, dimension: "Authenticity Drive", text: "I resist conforming to expectations that feel inauthentic to who I am." },
  { number: 4, dimension: "Emotional Intensity", text: "I experience emotions deeply and fully." },
  { number: 4, dimension: "Emotional Intensity", text: "My feelings strongly influence how I see the world around me." },
  { number: 4, dimension: "Creative Expression", text: "I feel compelled to express my inner world through creative outlets." },
  { number: 4, dimension: "Creative Expression", text: "I see beauty and meaning in things others might overlook." },

  // Number 5 - The Investigator
  { number: 5, dimension: "Knowledge Acquisition", text: "I have an intense desire to understand how things work." },
  { number: 5, dimension: "Knowledge Acquisition", text: "I prefer to thoroughly research before making decisions or taking action." },
  { number: 5, dimension: "Analytical Thinking", text: "I naturally break down complex problems into understandable parts." },
  { number: 5, dimension: "Analytical Thinking", text: "I value logic and reason over emotional appeals." },
  { number: 5, dimension: "Resource Conservation", text: "I am careful about how I spend my time, energy, and resources." },
  { number: 5, dimension: "Resource Conservation", text: "I need significant alone time to recharge and process information." },
  { number: 5, dimension: "Observational Detachment", text: "I tend to step back and observe situations rather than jumping in." },
  { number: 5, dimension: "Observational Detachment", text: "I can remain emotionally detached to maintain objectivity." },

  // Number 6 - The Loyalist
  { number: 6, dimension: "Security Orientation", text: "I think ahead to anticipate potential problems or risks." },
  { number: 6, dimension: "Security Orientation", text: "I feel most comfortable when I have a clear plan and backup options." },
  { number: 6, dimension: "Loyalty Commitment", text: "I am deeply committed to people and causes I believe in." },
  { number: 6, dimension: "Loyalty Commitment", text: "I value trustworthiness and reliability in myself and others." },
  { number: 6, dimension: "Vigilant Awareness", text: "I am alert to signs that something might go wrong." },
  { number: 6, dimension: "Vigilant Awareness", text: "I naturally scan my environment for potential threats or inconsistencies." },
  { number: 6, dimension: "Authority Relationship", text: "I have strong feelings about authority figures, whether trust or skepticism." },
  { number: 6, dimension: "Authority Relationship", text: "I question systems and leaders to ensure they are worthy of trust." },

  // Number 7 - The Enthusiast
  { number: 7, dimension: "Possibility Thinking", text: "I am energized by imagining exciting future possibilities." },
  { number: 7, dimension: "Possibility Thinking", text: "I see potential and opportunity where others might see limitations." },
  { number: 7, dimension: "Joy Pursuit", text: "I actively seek out experiences that bring happiness and pleasure." },
  { number: 7, dimension: "Joy Pursuit", text: "I believe life is meant to be enjoyed and celebrated." },
  { number: 7, dimension: "Spontaneous Energy", text: "I prefer to keep my options open rather than commit to rigid plans." },
  { number: 7, dimension: "Spontaneous Energy", text: "I thrive in dynamic environments with variety and stimulation." },
  { number: 7, dimension: "Reframe Optimism", text: "I tend to focus on the positive aspects of difficult situations." },
  { number: 7, dimension: "Reframe Optimism", text: "I can quickly shift from disappointment to seeing new opportunities." },

  // Number 8 - The Challenger
  { number: 8, dimension: "Strength Projection", text: "I present myself with confidence and assertiveness." },
  { number: 8, dimension: "Strength Projection", text: "I don't shy away from confrontation when it's necessary." },
  { number: 8, dimension: "Justice Drive", text: "I feel compelled to stand up for those who are being treated unfairly." },
  { number: 8, dimension: "Justice Drive", text: "I have little tolerance for injustice or abuse of power." },
  { number: 8, dimension: "Control Orientation", text: "I prefer to be in charge of situations rather than following others' lead." },
  { number: 8, dimension: "Control Orientation", text: "I trust my own judgment and capabilities more than most people's." },
  { number: 8, dimension: "Protective Intensity", text: "I will fiercely defend people I care about." },
  { number: 8, dimension: "Protective Intensity", text: "I use my strength to shield the vulnerable from harm." },

  // Number 9 - The Peacemaker
  { number: 9, dimension: "Harmony Seeking", text: "I work to create peaceful, comfortable environments for everyone." },
  { number: 9, dimension: "Harmony Seeking", text: "I become stressed when there is conflict or tension around me." },
  { number: 9, dimension: "Receptive Presence", text: "I am a good listener who makes others feel heard and valued." },
  { number: 9, dimension: "Receptive Presence", text: "People often come to me when they need a calm, non-judgmental presence." },
  { number: 9, dimension: "Merging Tendency", text: "I sometimes lose track of my own preferences while accommodating others." },
  { number: 9, dimension: "Merging Tendency", text: "I can see multiple perspectives so well that making decisions becomes difficult." },
  { number: 9, dimension: "Non-Anxious Endurance", text: "I remain grounded and steady under pressure." },
  { number: 9, dimension: "Non-Anxious Endurance", text: "I am patient during prolonged challenges or difficulties." }
];