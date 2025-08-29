"use client"
import React, { useState } from "react";
import { useRouter } from "next/navigation";
const Page = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [, setIsAnimating] = useState(false);

  const router = useRouter();

  const data = [{
    question: "Which is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    answer: "Pacific Ocean"
  },
  {
    question: "What is the capital of Australia?",
    options: ["Sydney", "Melbourne", "Canberra", "Perth"],
    answer: "Canberra"
  },
];
  
  const handleAnswer = (selectedOption: string) => {
    if (showFeedback) return; // Prevent multiple clicks
    
    const correct = selectedOption === data[currentQuestionIndex].answer;
    setSelectedAnswer(selectedOption);
    setIsCorrect(correct);
    setShowFeedback(true);
    setIsAnimating(true);

    // Move to next question after delay
    setTimeout(() => {
      setIsAnimating(false);
      if (currentQuestionIndex < data.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      } else {
        // Redirect to earnCoin page after last question
        router.push('/earnCoin');
      }
    }, 1000);
  };

  const getButtonClass = (option: string) => {
    const classes = [
      "w-[150px]",
      "h-[50px]",
      "rounded-[20px]",
      "font-bold",
      "transition-all",
      "duration-300"
    ];
    
    if (!showFeedback) {
      classes.push(
        "bg-[#181A20]",
        "hover:scale-110",
        "hover:bg-[#34364A]",
        "hover:text-white"
      );
    } else if (option === data[currentQuestionIndex].answer) {
      // Only shake correct answer if a wrong answer was selected
      if (selectedAnswer && !isCorrect) {
        classes.push("bg-green-600", "scale-110", "correct-shake");
      } else {
        classes.push("bg-green-600", "scale-110");
      }
    } else if (option === selectedAnswer && !isCorrect) {
      // Shake wrong answer when selected
      classes.push("bg-red-600", "button-shake");
    } else {
      classes.push("bg-[#181A20]", "opacity-50");
    }
    
    return classes.join(' ');
  };

  return (
    <div className=" flex items-center justify-center">
      <div className="w-[400px] mx-auto p-4">
        <h1 className="text-2xl font-bold text-center">Quick Start!</h1>
        <p className="text-center text-[#4F5663] font-bold">
          Answer {data.length} questions and win upto {data.length * 100} coins.
        </p>
        <div className="mt-12 relative bg-[#262A35] w-full p-4 rounded-lg">
          {/* header */}
          <div className="w-full h-[35px] flex items-center justify-center">
            <div className="w-[130px] h-[40px] p-1 bg-[#262A35] rounded-[20px] -mt-16">
              <div className="w-full flex items-center justify-center font-bold h-full bg-[#181A20] rounded-[20px]">
                <p>{currentQuestionIndex + 1}/{data.length} Question</p>
              </div>
            </div>
          </div>
          {/* body */}
          <p className="text-center font-bold text-lg my-4">{data[currentQuestionIndex].question}</p>
          <div className="grid grid-cols-2 gap-4 mt-4 mx-auto w-[320px]">
            {data[currentQuestionIndex].options.slice(0, 2).map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className={getButtonClass(option)}
                disabled={showFeedback}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4 mx-auto w-[320px] mb-4">
            {data[currentQuestionIndex].options.slice(2).map((option, index) => (
              <button
                key={index + 2}
                onClick={() => handleAnswer(option)}
                className={getButtonClass(option)}
                disabled={showFeedback}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
{
  /* <div className='absolute rounded-[20px] -top-4 left- w-[120px] h-[40px] bg-[#262A35] p-1'>
          <div className='w-full h-full bg-[#181A20] rounded-[20px]'></div>
        </div> */
}
