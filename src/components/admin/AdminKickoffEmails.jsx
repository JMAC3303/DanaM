import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, Plus, Edit2, Trash2, Send, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { CALLING_DATA } from '@/components/assessment/callingData';


const KICKOFF_EMAIL_TEMPLATES = {
  1: {
    premium: {
      subject: "Welcome back! Your Divine Design as 1 - Restore Right",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Restore Right</strong></p>

<p>God has given you a deep sense of integrity and passion for excellence. As a Premium member, you now have the resources to live out this calling fully:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly biblical reflections on integrity, stewardship, and resting in God's grace</li>
  <li><strong>Personalized Insights Report</strong> - Deep understanding of your strengths in leadership and where grace is needed</li>
  <li><strong>Assessment Retakes</strong> - Track your spiritual growth every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive devotionals and guides for leading with both excellence and compassion</li>
  <li><strong>Group & Peer Tools</strong> - Build communities around shared values of integrity and stewardship</li>
</ul>

<p>Your encouragement emails begin this week. Week 1 awaits you—designed to deepen your understanding of your unique calling.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 1 - Restore Right – Lead with Integrity",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Restore Right</strong></p>

<p>God has wired you with a passion for excellence and deep integrity. You see what could be better, and you have the courage to make it right. This is a powerful calling that reflects God's own character of justice and holiness.</p>

<p><strong>The beautiful truth:</strong> Your calling isn't about perfection—it's about stewarding excellence for God's glory while extending grace to yourself and others.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical guidance on balancing excellence with grace</li>
  <li><strong>Complete Insights Report</strong> - Strengths you're built with and growth edges God wants to develop</li>
  <li><strong>Retake Anytime</strong> - Track your spiritual maturity every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive content on leadership, integrity, and resting in Christ's perfection</li>
  <li><strong>Group & Peer Tools</strong> - Build teams and communities around shared values</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll have a year of personalized encouragement to help you lead with both excellence and compassion.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  2: {
    premium: {
      subject: "Welcome back! Your Divine Design as 2 - Give Care",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Give Care</strong></p>

<p>Your compassionate heart is a gift. As a Premium member, you have tools to live out your calling while protecting your own soul:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly reminders that you matter, that receiving is as important as giving, and that your worth isn't in what you do</li>
  <li><strong>Personalized Insights Report</strong> - Understand your God-given empathy and how to serve without depleting yourself</li>
  <li><strong>Assessment Retakes</strong> - Watch how your calling grows and changes every 6 months</li>
  <li><strong>Premium Resources</strong> - Guides on healthy boundaries, sustainable service, and receiving grace</li>
  <li><strong>Group & Peer Tools</strong> - Connect with others who share your heart for caring</li>
</ul>

<p>Week 1 of your encouragement series is waiting—a message about your infinite worth in Christ, not in what you do.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 2 - Give Care – Love Others Well",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Give Care</strong></p>

<p>You have been given a compassionate heart that mirrors the love of Jesus. You naturally sense what others need and generously give of yourself. This is a sacred calling.</p>

<p><strong>The beautiful truth:</strong> The world needs your care, and you need rest too. Your worth isn't in what you do for others—it's in being loved by God, just as you are.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on serving others while caring for your own soul</li>
  <li><strong>Complete Insights Report</strong> - Your strengths in empathy and guidance on healthy boundaries</li>
  <li><strong>Retake Anytime</strong> - See how your calling deepens every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive content on sustainable service, receiving grace, and mentorship</li>
  <li><strong>Group & Peer Tools</strong> - Build communities of mutual care and support</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement reminding you that you are deeply loved and that rest is not selfish—it's spiritual.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  3: {
    premium: {
      subject: "Welcome back! Your Divine Design as 3 - Multiply Fruit",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Multiply Fruit</strong></p>

<p>You have been given vision, drive, and the ability to turn dreams into reality. As a Premium member, discover how to lead with purpose while resting in God's sufficiency:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly guidance on ambition rooted in God's glory, not personal validation</li>
  <li><strong>Personalized Insights Report</strong> - Understand your strengths as a leader and where to practice surrender</li>
  <li><strong>Assessment Retakes</strong> - Track your spiritual growth and the fruit you're producing every 6 months</li>
  <li><strong>Premium Resources</strong> - Resources on Sabbath rest, healthy ambition, and building God-honoring organizations</li>
  <li><strong>Group & Peer Tools</strong> - Lead and mentor others in their own callings</li>
</ul>

<p>Week 1 awaits—a powerful message about fruitfulness that flows from abiding in Christ, not striving.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 3 - Multiply Fruit – Lead with Purpose",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Multiply Fruit</strong></p>

<p>God has wired you with vision, energy, and the natural ability to inspire and mobilize others. You see what's possible and have the drive to make it happen. This is a leadership calling with significant impact.</p>

<p><strong>The beautiful truth:</strong> Your greatest productivity comes not from striving, but from resting in God's strength and trusting His timeline.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on purpose-driven leadership and Sabbath rest</li>
  <li><strong>Complete Insights Report</strong> - Your leadership strengths and where grace is needed</li>
  <li><strong>Retake Anytime</strong> - See your growth as a leader every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on visionary leadership, team building, and building for God's kingdom</li>
  <li><strong>Group & Peer Tools</strong> - Mentor and multiply your influence through others</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement to help you lead well—with vision, integrity, and rest.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  4: {
    premium: {
      subject: "Welcome back! Your Divine Design as 4 - Reveal Meaning",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Reveal Meaning</strong></p>

<p>You have been given sensitivity, creativity, and the ability to help others see the beauty and depth in life. As a Premium member, explore your unique calling:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly reflections celebrating your unique perspective and rooting you in God's love for you</li>
  <li><strong>Personalized Insights Report</strong> - Understanding your creative gifts and how to steward them for His glory</li>
  <li><strong>Assessment Retakes</strong> - Watch your calling evolve as you grow spiritually every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive content on creative expression, emotional health, and community</li>
  <li><strong>Group & Peer Tools</strong> - Connect with others who understand your depth and creativity</li>
</ul>

<p>Week 1 is ready for you—a powerful message about your unique beauty and irreplaceable place in God's story.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 4 - Reveal Meaning – Bring Beauty to the World",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Reveal Meaning</strong></p>

<p>You have been given a sensitive soul, creative heart, and the rare ability to help others see beauty, depth, and truth. You bring authenticity to a world of surfaces. This is a sacred calling.</p>

<p><strong>The beautiful truth:</strong> Your uniqueness isn't a burden—it's a gift. God made you different on purpose, and your perspective is exactly what the world needs.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical guidance celebrating your unique perspective and emotional depth</li>
  <li><strong>Complete Insights Report</strong> - Your creative strengths and how to steward them authentically</li>
  <li><strong>Retake Anytime</strong> - Watch your calling deepen every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive content on creative expression, emotional health, and finding your tribe</li>
  <li><strong>Group & Peer Tools</strong> - Build communities around shared values of authenticity and beauty</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement affirming that your depth is a gift and your voice matters.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  5: {
    premium: {
      subject: "Welcome back! Your Divine Design as 5 - Steward Wisdom",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Steward Wisdom</strong></p>

<p>You have been given a keen mind and the responsibility to understand and share truth. As a Premium member, explore how to use your wisdom for God's kingdom:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly reminders that knowledge is meant to be shared, not hoarded, and that relationship is as important as understanding</li>
  <li><strong>Personalized Insights Report</strong> - Your intellectual strengths and how to balance thinking with engaging relationally</li>
  <li><strong>Assessment Retakes</strong> - See your spiritual maturity and impact every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on teaching, mentoring, and applying wisdom in community</li>
  <li><strong>Group & Peer Tools</strong> - Share your knowledge and mentor others in their callings</li>
</ul>

<p>Week 1 awaits—a message about the joy of sharing wisdom and the power of connection alongside intellect.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 5 - Steward Wisdom – Share Your Understanding",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Steward Wisdom</strong></p>

<p>God has given you a brilliant mind, the ability to understand complex truths, and a responsibility to use that wisdom for His purposes. Your gift of understanding is meant to be shared—and to point others to Christ.</p>

<p><strong>The beautiful truth:</strong> Your greatest impact comes when you share what you know in the context of genuine relationships, not from a distance.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on teaching, mentoring, and connecting truth to hearts</li>
  <li><strong>Complete Insights Report</strong> - Your intellectual strengths and how to build relational bridges alongside them</li>
  <li><strong>Retake Anytime</strong> - Track your spiritual growth every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive content on teaching, discipleship, and translating knowledge into impact</li>
  <li><strong>Group & Peer Tools</strong> - Mentor and guide others in discovering their own callings</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement helping you share your wisdom with impact and authenticity.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  6: {
    premium: {
      subject: "Welcome back! Your Divine Design as 6 - Guard Trust",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Guard Trust</strong></p>

<p>You have been given a vigilant heart and the ability to create safe environments where people can thrive. As a Premium member, deepen your calling with confidence:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly biblical guidance on distinguishing between wisdom and anxiety, preparedness and control</li>
  <li><strong>Personalized Insights Report</strong> - Your strengths in loyalty and foresight, and where to deepen your faith</li>
  <li><strong>Assessment Retakes</strong> - Watch your spiritual growth and the trust you build every 6 months</li>
  <li><strong>Premium Resources</strong> - Guides on security, healthy boundaries, and resting in God's faithfulness</li>
  <li><strong>Group & Peer Tools</strong> - Build and strengthen communities of trust and accountability</li>
</ul>

<p>Week 1 is ready—a powerful message about faith in the face of uncertainty and trusting God when you can't control everything.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 6 - Guard Trust – Create Safe Spaces",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Guard Trust</strong></p>

<p>You have been given a faithful, anticipatory heart. You see risks before others do and naturally protect those you care about. You create safe environments where people can belong. This is a powerful calling.</p>

<p><strong>The beautiful truth:</strong> Your vigilance is a gift, and your faith can grow even stronger by learning to trust God with what you can't control.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on faithfulness, foresight, and trusting God's character</li>
  <li><strong>Complete Insights Report</strong> - Your strengths as a protector and where grace can deepen your faith</li>
  <li><strong>Retake Anytime</strong> - See your spiritual growth every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on building cultures of trust, healthy preparation, and faith</li>
  <li><strong>Group & Peer Tools</strong> - Lead and protect communities that thrive in safety and trust</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement strengthening both your vigilance and your faith.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  7: {
    premium: {
      subject: "Welcome back! Your Divine Design as 7 - Bring Hope",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Bring Hope</strong></p>

<p>You have been given joy, energy, and an inspiring spirit that lifts others' eyes toward possibility. As a Premium member, explore how to sustain this beautiful calling:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly guidance on bringing hope that's rooted in faith, not just positivity, and learning to sit with difficulty</li>
  <li><strong>Personalized Insights Report</strong> - Your strengths in optimism and how to develop depth and follow-through</li>
  <li><strong>Assessment Retakes</strong> - Watch how your calling deepens every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive content on authentic hope, emotional engagement, and sustainable joy</li>
  <li><strong>Group & Peer Tools</strong> - Inspire and lead others in finding hope even in hard seasons</li>
</ul>

<p>Week 1 awaits—a powerful message about hope that doesn't avoid suffering but trusts God through it.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 7 - Bring Hope – Inspire Others Daily",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Bring Hope</strong></p>

<p>You have been given joy, energy, and the rare gift of helping others see possibility even in darkness. Your optimistic spirit is contagious, and people are drawn to your light. This is a beautiful, powerful calling.</p>

<p><strong>The beautiful truth:</strong> The world needs your hope, and true hope becomes even more powerful when you learn to sit with sadness too.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on authentic hope, joy, and meeting people in their pain</li>
  <li><strong>Complete Insights Report</strong> - Your inspiring strengths and how to develop lasting impact through depth</li>
  <li><strong>Retake Anytime</strong> - See your spiritual growth every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on sustainable joy, emotional engagement, and authentic encouragement</li>
  <li><strong>Group & Peer Tools</strong> - Build communities of hope and authentic connection</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement to deepen your hope and learn to impact others through both celebration and compassion.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  8: {
    premium: {
      subject: "Welcome back! Your Divine Design as 8 - Protect Truth",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Protect Truth</strong></p>

<p>You have been given strength, courage, and the ability to stand up for what is right. As a Premium member, discover how to lead with both power and gentleness:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly guidance on using strength to serve, not dominate, and leading with meekness</li>
  <li><strong>Personalized Insights Report</strong> - Your leadership strengths and where vulnerability becomes your greatest power</li>
  <li><strong>Assessment Retakes</strong> - Track your growth as a leader and advocate every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on just leadership, courage grounded in faith, and building others up</li>
  <li><strong>Group & Peer Tools</strong> - Lead and protect communities with compassion and strength</li>
</ul>

<p>Week 1 is ready—a powerful message about strength that serves, not dominates.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 8 - Protect Truth – Lead with Strength",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Protect Truth</strong></p>

<p>God has given you strength, courage, and a deep sense of justice. You naturally defend the vulnerable and challenge what is wrong. You have the confidence to lead and the power to make a difference. This is a significant calling.</p>

<p><strong>The beautiful truth:</strong> Your greatest strength is shown not in domination, but in using your power to lift others up and point toward God's justice.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on courageous leadership, justice, and meekness</li>
  <li><strong>Complete Insights Report</strong> - Your leadership strengths and where vulnerability strengthens your impact</li>
  <li><strong>Retake Anytime</strong> - Watch your growth as a leader every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on just leadership, advocacy, and building others up</li>
  <li><strong>Group & Peer Tools</strong> - Lead communities with both strength and compassion</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement to help you lead boldly while growing in gentleness and humility.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  },
  9: {
    premium: {
      subject: "Welcome back! Your Divine Design as 9 - Weave Peace",
      body: `<p>Dear {{name}},</p>

<p>Welcome back to Calling Navigator! Your latest assessment confirms your primary calling:</p>

<p><strong>Called to Weave Peace</strong></p>

<p>You have been given a calming presence and the rare ability to see all sides and bring people together. As a Premium member, explore how to deepen your peacekeeping calling:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Weekly guidance on finding your voice, standing for truth, and bringing peace without compromising what matters</li>
  <li><strong>Personalized Insights Report</strong> - Your strengths as a peacemaker and where you're called to speak up</li>
  <li><strong>Assessment Retakes</strong> - Watch your growth in confidence and impact every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on reconciliation, courageous peacemaking, and holy conflict</li>
  <li><strong>Group & Peer Tools</strong> - Lead communities toward unity and authentic peace</li>
</ul>

<p>Week 1 awaits—a powerful message about finding your voice and the peace that comes from speaking truth.</p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    },
    non_premium: {
      subject: "Your Calling Discovered: 9 - Weave Peace – Build Unity",
      body: `<p>Dear {{name}},</p>

<p>Congratulations! Your Divine Design Assessment reveals:</p>

<p><strong>You are Called to Weave Peace</strong></p>

<p>You have been given a calm spirit, the ability to see multiple perspectives, and a gift for bringing people together. You create environments where people feel heard and valued. This is a sacred calling.</p>

<p><strong>The beautiful truth:</strong> Your gift of peace doesn't mean avoiding conflict—it means leading with truth and compassion, even when it's difficult.</p>

<p><strong>Ready to deepen this calling?</strong></p>

<p>Upgrade to Premium and unlock:</p>

<ul>
  <li><strong>52-Week Encouragement Series</strong> - Biblical wisdom on peacemaking, speaking truth, and courageous reconciliation</li>
  <li><strong>Complete Insights Report</strong> - Your strengths as a unifier and where you're called to find your voice</li>
  <li><strong>Retake Anytime</strong> - Watch your growth and impact every 6 months</li>
  <li><strong>Premium Resources</strong> - Exclusive guides on mediation, reconciliation, and leading with both peace and conviction</li>
  <li><strong>Group & Peer Tools</strong> - Build communities grounded in unity, truth, and authentic connection</li>
</ul>

<p><strong>For just $9.99/month</strong>, you'll receive a year of encouragement strengthening your voice and deepening your impact as a peacemaker.</p>

<p><a href="{{app_url}}/Pricing" style="background-color: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Upgrade to Premium</a></p>

<p>Grace & Peace,<br>The Calling Navigator Team</p>`
    }
  }
};

export default function AdminKickoffEmails() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [selectedCalling, setSelectedCalling] = useState('1');
  const [selectedType, setSelectedType] = useState('premium');
  const [formData, setFormData] = useState({ subject: '', body: '', is_active: true });
  const [showDeleteDialog, setShowDeleteDialog] = useState(null);
  const [showPreview, setShowPreview] = useState(null);

  const { data: kickoffEmails, isLoading } = useQuery({
    queryKey: ['kickoff-emails'],
    queryFn: async () => {
      const emails = await base44.entities.KickoffEmail.list('-calling_number', 50);
      return emails || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.KickoffEmail.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['kickoff-emails']);
      setFormData({ subject: '', body: '', is_active: true });
      toast.success('Kickoff email created successfully');
    },
    onError: () => toast.error('Failed to create kickoff email')
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.KickoffEmail.update(editingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['kickoff-emails']);
      setEditingId(null);
      setFormData({ subject: '', body: '', is_active: true });
      toast.success('Kickoff email updated successfully');
    },
    onError: () => toast.error('Failed to update kickoff email')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.KickoffEmail.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['kickoff-emails']);
      setShowDeleteDialog(null);
      toast.success('Kickoff email deleted successfully');
    },
    onError: () => toast.error('Failed to delete kickoff email')
  });

  const testEmailMutation = useMutation({
    mutationFn: async () => {
      const result = await base44.functions.invoke('sendTestKickoffEmail', {
        subject: formData.subject,
        body: formData.body
      });
      return result;
    },
    onSuccess: () => {
      toast.success('Test email sent to your inbox');
    },
    onError: () => toast.error('Failed to send test email')
  });

  const handleLoadTemplate = () => {
    const template = KICKOFF_EMAIL_TEMPLATES[parseInt(selectedCalling)]?.[selectedType];
    if (template) {
      setFormData({
        subject: template.subject,
        body: template.body,
        is_active: true
      });
      toast.success('Template loaded - customize as needed');
    }
  };

  const handleSave = () => {
    const data = {
      calling_number: parseInt(selectedCalling),
      recipient_type: selectedType,
      subject: formData.subject,
      body: formData.body,
      is_active: formData.is_active
    };

    if (editingId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (email) => {
    setEditingId(email.id);
    setSelectedCalling(email.calling_number.toString());
    setSelectedType(email.recipient_type);
    setFormData({ subject: email.subject, body: email.body, is_active: email.is_active });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ subject: '', body: '', is_active: true });
    setSelectedCalling('1');
    setSelectedType('premium');
  };

  const existingEmail = kickoffEmails?.find(e => e.calling_number === parseInt(selectedCalling) && e.recipient_type === selectedType);

  if (isLoading) return <div className="flex justify-center items-center py-8"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Kickoff Emails</h2>
        <p className="text-gray-600">Automatic emails sent when users complete an assessment based on their primary calling.</p>
      </div>

      {/* Editor */}
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Kickoff Email' : 'Create Kickoff Email'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Calling Number</Label>
              <Select value={selectedCalling} onValueChange={setSelectedCalling} disabled={!!editingId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CALLING_DATA).map(([num, data]) => (
                    <SelectItem key={num} value={num}>{num} - {data.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Recipient Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType} disabled={!!editingId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="premium">Premium Subscriber</SelectItem>
                  <SelectItem value="non_premium">Non-Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {!editingId && !existingEmail && (
            <Button onClick={handleLoadTemplate} variant="outline" className="w-full">
              Load Template
            </Button>
          )}

          <div>
            <Label>Subject</Label>
            <Input
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="Email subject line"
            />
          </div>

          <div>
            <Label>Body (HTML/Markdown)</Label>
            <Textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              placeholder="Email body content"
              className="min-h-64 font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="is_active" className="mb-0">Active</Label>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
              {createMutation.isPending || updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save
            </Button>
            {editingId && <Button onClick={handleCancel} variant="outline">Cancel</Button>}
            <Button onClick={() => setShowPreview(formData)} variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={() => testEmailMutation.mutate()} disabled={testEmailMutation.isPending || !formData.subject || !formData.body} variant="outline" className="text-green-600 hover:text-green-700">
              {testEmailMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Send Test
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      <div className="space-y-6">
        {['premium', 'non_premium'].map((type) => {
          const typeEmails = kickoffEmails?.filter(e => e.recipient_type === type) || [];
          return (
            <div key={type}>
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                {type === 'premium' ? 'Premium Subscriber Emails' : 'Non-Member Emails'}
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {typeEmails.length === 0 ? (
                  <p className="text-gray-500 text-sm py-4">No emails configured</p>
                ) : (
                  typeEmails.map((email) => (
                    <Card key={email.id} className={!email.is_active ? 'opacity-50' : ''}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
                                {email.calling_number} - {CALLING_DATA[email.calling_number].label}
                              </span>
                            </div>
                            <h4 className="font-semibold text-gray-800">{email.subject}</h4>
                            <p className="text-sm text-gray-600 mt-1">{email.body.substring(0, 100)}...</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="icon" variant="outline" onClick={() => handleEdit(email)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="outline" onClick={() => setShowDeleteDialog(email.id)} className="text-red-600 hover:text-red-700">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog !== null} onOpenChange={() => setShowDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Kickoff Email</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(showDeleteDialog)} className="bg-red-600 hover:bg-red-700">
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-96 overflow-y-auto">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-800">Subject:</h4>
                <p className="text-gray-700">{showPreview.subject}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Body:</h4>
                <div className="bg-gray-50 rounded p-4 max-w-none" style={{ lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: showPreview.body.replace(/<p>/g, '<p style="margin: 12px 0;">').replace(/<h[1-6]>/g, (match) => `${match.slice(0, -1)} style="margin: 16px 0 8px; font-weight: 600;">`) }} />
              </div>
              <Button onClick={() => setShowPreview(null)} className="w-full">Close</Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}