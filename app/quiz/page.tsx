"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import dynamic from 'next/dynamic';

const Loading = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

const CountdownCircleTimer = dynamic(
  () => import("react-countdown-circle-timer").then((mod) => mod.CountdownCircleTimer),
  {
    loading: () => <div className="w-16 h-16 bg-gray-700 rounded-full" />,
    ssr: false,
  }
);

import data from "../../data/data.json";

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
}

function QuizPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [userAnswers, setUserAnswers] = useState<{ correct: boolean }[]>([]);
  const [showTimeoutPopup, setShowTimeoutPopup] = useState(false);

  const category = searchParams.get("category");
  const subcategory = searchParams.get("subcategory");
  const currentQuestion = questions[currentQuestionIndex];
  const questionDuration = 30;
  const handleTimeComplete = () => {
    setShowTimeoutPopup(true);
    setShowResult(true);
    // No need to return anything as we're not using the automatic repeat functionality
  };

  const renderTime = ({ remainingTime }: { remainingTime: number }) => {
    return (
      <div className="flex flex-col items-center">
        <div className="text-white text-2xl font-bold">{remainingTime}</div>
        <div className="text-xs text-gray-400">seconds</div>
      </div>
    );
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    if (!category || !subcategory) {
      router.push("/start");
      return;
    }

    try {
      const selectedCategory = data.find((cat) => cat.id === category);
      const selectedSubcategory = selectedCategory?.subcategories?.find(
        (sub) => sub.id === subcategory
      );

      if (selectedSubcategory?.questions?.length) {
        const shuffledQuestions = [...selectedSubcategory.questions]
          .sort(() => Math.random() - 0.5)
          .slice(0, 10);
        setQuestions(shuffledQuestions);
      } else throw new Error("No questions found for the selected subcategory");

      setLoading(false);
    } catch (error) {
      console.error("Error loading quiz:", error);
      router.push("/start");
    }
  }, [category, subcategory, router]);

  const handleOptionSelect = (option: string) => {
    if (showResult) return;

    const correct = option === currentQuestion.correctAnswer;
    setSelectedOption(option);
    setIsCorrect(correct);
    setShowResult(true);
    setScore((prev) => (correct ? prev + 50 : Math.max(0, prev - 50)));
    setUserAnswers((prev) => [...prev, { correct }]);

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedOption(null);
        setShowResult(false);
      } else {
        // Quiz completed logic here
      }
    }, 1500);
  };

  if (loading || !currentQuestion) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading quiz...</p>
        </div>
      </div>
    );
  }


  const getOptionStyle = (option: string) => {
    const baseClasses = "p-4 text-white rounded-lg transition-all duration-300";

    if (!showResult) return `${baseClasses} bg-[#1E2029] hover:bg-[#2A2D3A]`;
    if (option === currentQuestion.correctAnswer) {
      return `${baseClasses} bg-green-600 scale-110 ${
        selectedOption && !isCorrect ? "animate-shake" : ""
      }`;
    }
    if (option === selectedOption) return `${baseClasses} bg-red-600 animate-shake`;
    return `${baseClasses} bg-[#1E2029] opacity-50`;
  };

  return (
    <div className="flex items-center justify-center p-4">
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }
      `}</style>

      <div className="w-full max-w-md">
        {/* Score and Timer */}
        <div className="flex justify-between items-center mb-6">
          <div className="w-24 h-24 flex flex-col items-center justify-center p-2 text-sm bg-[#262A35] rounded-xl">
            <p className="text-center text-[#b6b6b6]">Your Score</p>
            <p className="text-center font-bold text-xl">{score}</p>
          </div>

          <div className="w-24 h-24 flex items-center justify-center">
            <CountdownCircleTimer
              isPlaying={true}
              duration={questionDuration}
              colors={["#0062ff", "#3779FF"]}
              colorsTime={[questionDuration, 0]}
              size={80}
              strokeWidth={6}
              onComplete={handleTimeComplete}
            >
              {renderTime}
            </CountdownCircleTimer>
          </div>
        </div>

        {/* Question */}
        <div className="relative bg-[#262A35] w-full p-6 rounded-2xl">
          <div className="mb-8">
            <h3 className="text-lg text-white font-medium mb-6 text-center">
              <div className="w-full flex flex-col items-center p-1 -mt-12 space-y-2">
                <div className="w-[130px] h-[40px] p-1 text-sm bg-[#262A35] rounded-[20px]">
                  <div className="w-full flex items-center justify-center font-bold h-full bg-[#181A20] rounded-[20px]">
                    <p>{currentQuestionIndex + 1}/{questions.length} Question</p>
                  </div>
                </div>
                <div className="flex justify-between space-x-8 w-full">
                  <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-xs font-bold">
                    {userAnswers.filter(a => a.correct).length}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-xs font-bold">
                    {userAnswers.filter(a => !a.correct).length}
                  </div>
                </div>
              </div>
              {currentQuestion.question}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-2 gap-4">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleOptionSelect(option)}
                  disabled={showResult || showTimeoutPopup}
                  className={`${getOptionStyle(option)} ${
                    !showResult ? "cursor-pointer hover:opacity-90" : "cursor-default"
                  }`}
                >
                  {String.fromCharCode(65 + index)}. {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Timeout Popup */}
      {showTimeoutPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#262A35] p-6 rounded-2xl max-w-sm w-full mx-4 text-center">
            <h3 className="text-xl font-bold text-white mb-2">Time&apos;s Up! ⏱️</h3>
            <p className="text-gray-300 mb-6">You&apos;ve run out of time for this question.</p>
          </div>
        </div>
      )}
    </div>
  );
}

const QuizPage = () => {
  return (
    <Suspense fallback={<Loading />}>
      <QuizPageContent />
    </Suspense>
  );
};

export default QuizPage;
