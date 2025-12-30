import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { QUESTIONS } from '@/components/assessment/questions';

export default function Assessment() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [assessmentId, setAssessmentId] = useState(null);

  // Load or create assessment
  const { data: existingAssessment, isLoading: loadingAssessment } = useQuery({
    queryKey: ['current-assessment'],
    queryFn: async () => {
      const assessments = await base44.entities.Assessment.filter({ status: 'in_progress' }, '-created_date', 1);
      return assessments[0] || null;
    }
  });

  useEffect(() => {
    if (existingAssessment) {
      setAssessmentId(existingAssessment.id);
      setCurrentIndex(existingAssessment.current_question || 0);
      
      // Rebuild responses object from array
      const responsesObj = {};
      (existingAssessment.responses || []).forEach(r => {
        responsesObj[r.question_id] = r.score;
      });
      setResponses(responsesObj);
    }
  }, [existingAssessment]);

  // Create new assessment
  const createAssessmentMutation = useMutation({
    mutationFn: () => base44.entities.Assessment.create({
      status: 'in_progress',
      current_question: 0,
      responses: []
    }),
    onSuccess: (data) => {
      setAssessmentId(data.id);
      queryClient.invalidateQueries(['current-assessment']);
    }
  });

  // Update assessment
  const updateAssessmentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Assessment.update(id, data),
  });

  // Initialize assessment if needed
  useEffect(() => {
    if (!loadingAssessment && !existingAssessment && !assessmentId) {
      createAssessmentMutation.mutate();
    }
  }, [loadingAssessment, existingAssessment, assessmentId]);

  const currentQuestion = QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;
  const currentResponse = responses[currentIndex];

  const handleResponseChange = (value) => {
    setResponses(prev => ({
      ...prev,
      [currentIndex]: parseInt(value)
    }));
  };

  const handleNext = async () => {
    if (!assessmentId || currentResponse === undefined) return;

    // Save current progress
    const responsesArray = Object.entries(responses).map(([qId, score]) => ({
      question_id: parseInt(qId),
      score
    }));

    await updateAssessmentMutation.mutateAsync({
      id: assessmentId,
      data: {
        current_question: currentIndex + 1,
        responses: responsesArray
      }
    });

    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Complete assessment and calculate results
      await completeAssessment(responsesArray);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const completeAssessment = async (responsesArray) => {
    // Calculate scores for each number
    const numberScores = {};
    
    for (let num = 1; num <= 9; num++) {
      const questionsForNumber = QUESTIONS
        .map((q, idx) => ({ ...q, idx }))
        .filter(q => q.number === num);
      
      let totalScore = 0;
      questionsForNumber.forEach(q => {
        const response = responsesArray.find(r => r.question_id === q.idx);
        if (response) {
          totalScore += response.score;
        }
      });
      
      numberScores[num] = totalScore;
    }

    // Get top 3
    const sorted = Object.entries(numberScores)
      .sort(([, a], [, b]) => b - a)
      .map(([num]) => parseInt(num));
    
    const topThree = sorted.slice(0, 3);
    
    // Calculate confidence
    const diff = numberScores[topThree[0]] - numberScores[topThree[1]];
    let confidence = 'low';
    if (diff >= 4) confidence = 'high';
    else if (diff >= 2) confidence = 'moderate';

    const results = {
      number_scores: numberScores,
      top_three: topThree,
      confidence
    };

    await updateAssessmentMutation.mutateAsync({
      id: assessmentId,
      data: {
        status: 'completed',
        results,
        completed_at: new Date().toISOString()
      }
    });

    navigate(createPageUrl('Results'));
  };

  if (loadingAssessment || !assessmentId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1e3a5f]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-8 px-4 relative overflow-hidden">
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cross-pattern-assessment" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 0 L20 40 M0 20 L40 20" stroke="#2A5A8A" strokeWidth="0.5" fill="none"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cross-pattern-assessment)" />
        </svg>
      </div>

      <div className="max-w-3xl mx-auto relative">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">
              Question {currentIndex + 1} of {QUESTIONS.length}
            </span>
            <span className="text-sm font-medium text-gray-600">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="shadow-xl border-2 bg-white/95 backdrop-blur">
          <CardContent className="p-8 md:p-12">
            <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 text-center mb-12 leading-relaxed">
              {currentQuestion.text}
            </h2>

            <RadioGroup 
              key={currentIndex}
              value={currentResponse?.toString()} 
              onValueChange={handleResponseChange}
              className="space-y-4"
            >
              {[
                { value: '1', label: 'Strongly Disagree' },
                { value: '2', label: 'Disagree' },
                { value: '3', label: 'Neutral' },
                { value: '4', label: 'Agree' },
                { value: '5', label: 'Strongly Agree' }
              ].map((option) => (
                <Label
                  key={option.value}
                  htmlFor={option.value}
                  className="flex items-center space-x-4 p-4 rounded-lg border-2 cursor-pointer transition-all hover:bg-sky-50 hover:border-sky-300"
                  style={{
                    borderColor: currentResponse?.toString() === option.value ? '#4A90E2' : '#E5E7EB',
                    backgroundColor: currentResponse?.toString() === option.value ? '#F0F9FF' : 'transparent'
                  }}
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <span className="text-lg font-medium text-gray-700 flex-1">
                    {option.label}
                  </span>
                </Label>
              ))}
            </RadioGroup>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-12 gap-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentIndex === 0}
                className="px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>

              <Button
                onClick={handleNext}
                disabled={currentResponse === undefined || updateAssessmentMutation.isPending}
                className="bg-[#1e3a5f] hover:bg-[#2a4c6f] px-8 border border-[#5fb3d6]"
              >
                {updateAssessmentMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {currentIndex === QUESTIONS.length - 1 ? 'Complete' : 'Next'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}