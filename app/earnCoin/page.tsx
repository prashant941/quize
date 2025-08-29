"use client";
import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

// Utility function to update coin balance
const updateCoinBalance = (amount: number): number => {
  if (typeof window === "undefined") return 0;
  const currentBalance = parseInt(localStorage.getItem("coinBalance") || "0");
  const newBalance = Math.max(0, currentBalance + amount);
  localStorage.setItem("coinBalance", newBalance.toString());
  return newBalance;
};

const EarnCoinContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const subcategory = searchParams.get("subcategory");
  const [rewardClaimed, setRewardClaimed] = useState(false);

  // Check if reward was already claimed for this session
  useEffect(() => {
    const rewardKey = `reward_claimed_${category}_${subcategory}`;
    const wasClaimed = localStorage.getItem(rewardKey) === "true";
    setRewardClaimed(wasClaimed);

    if (!wasClaimed) {
      updateCoinBalance(200);
      localStorage.setItem(rewardKey, "true");
    }
  }, [category, subcategory]);

  const handlePlayNow = () => {
    router.push("/start");
  };

  useEffect(() => {
    console.log("Category:", category);
    console.log("Subcategory:", subcategory);
  }, [category, subcategory]);
  return (
    <div className=" flex items-center justify-center">
      <div className="w-[400px] mx-auto p-4">
        <h1 className="text-2xl font-bold text-center">Quick Start!</h1>
        <p className="text-center text-[#4F5663] font-bold">
          Answer{" "}
          {subcategory ? subcategory.replace(/-/g, " ") : "general knowledge"}{" "}
          questions and win coins!
        </p>
        <div className="mt-12 relative bg-[#262A35] overflow-hidden w-full p-9 rounded-lg">
          {/* header */}

          {/* body */}
          <div className="flex w-full items-center justify-center relative py-4">
            <Image
              src="/earnCoinImage.avif"
              alt="Earn Coins"
              width={200}
              height={200}
              className="relative z-10"
            />
            <div className="absolute top-1/2 -translate-y-1/2 right-0 w-[200px] h-[200px] flex items-center justify-center">
              <Image
                src="/decorationRight.avif"
                alt=""
                width={200}
                height={200}
                className="w-auto h-full opacity-80 object-contain"
              />
            </div>
            <div className="absolute top-20 -translate-y-1/2  left-0 w-[200px] h-[200px] flex items-center justify-center">
              <Image
                src="/decorationLeft.avif"
                alt=""
                width={200}
                height={200}
                className="w-auto h-full opacity-80 object-contain"
              />
            </div>
          </div>
          <p className="text-center text-[22px] font-bold">
            {rewardClaimed
              ? "You already claimed your reward!"
              : "You have won 200 coins!"}
          </p>
          <p className="text-center text-[#4F5663] ">
            Check out more quizzes to test your skills and keep grabbing more
            coins!
          </p>
          <div className="flex w-full items-center justify-center mt-4">
            <button
              onClick={handlePlayNow}
              className="text-white px-24 py-2 rounded-[20px] font-bold bg-gradient-to-br from-white from-5% via-[#0062ff] to-[#3779FF] hover:from-10% hover:via-[#2a5fd6] hover:to-[#2a5fd6] transition-all duration-300 relative overflow-hidden cursor-pointer"
            >
              Play Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EarnCoinPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <EarnCoinContent />
    </Suspense>
  );
};

export default EarnCoinPage;
