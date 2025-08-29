"use client";
import React, { useState, useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";
import Image from "next/image";
import { useRouter } from "next/navigation";
import data from "../../data/data.json"

interface Subcategory {
  id: string;
  name: string;
  reward: number;
  fee: number;
  iconpath: string;
  questions: object[];
}

interface Category {
  id: string;
  name: string;
  iconpath: string;
  subcategories: Subcategory[];
}

// Utility functions for coin balance
const getCoinBalance = (): number => {
  if (typeof window === 'undefined') return 0;
  return parseInt(localStorage.getItem('coinBalance') || '0');
};

const updateCoinBalance = (amount: number): number => {
  if (typeof window === 'undefined') return 0;
  const newBalance = Math.max(0, amount);
  localStorage.setItem('coinBalance', newBalance.toString());
  return newBalance;
};

const Page = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [coinBalance, setCoinBalance] = useState<number>(200);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize coin balance from localStorage
    setCoinBalance(getCoinBalance());
  }, []);

  useEffect(() => {
    try {
      // Process the data to ensure all image paths are correct
      const processedData = data.map((category: Category) => ({
        ...category,
        iconpath: category.iconpath.startsWith('/') 
          ? category.iconpath 
          : `/${category.iconpath}`,
        subcategories: category.subcategories.map((subcat: Subcategory) => ({
          ...subcat,
          iconpath: subcat.iconpath?.startsWith('/')
            ? subcat.iconpath
            : `/${subcat.iconpath || 'images/default-icon.webp'}`
        }))
      }));
      
      setCategories(processedData);
      if (processedData.length > 0) {
        setSelectedCategory(processedData[0]);
      }
    } catch (error) {
      console.error('Error processing data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleBack = () => {
    if (window.history.length > 2) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
  };

  const handlePlayClick = (categoryId: string, subcategoryId: string, entryFee: number) => {
    const currentBalance = getCoinBalance();
    if (currentBalance >= entryFee) {
      const newBalance = currentBalance - entryFee;
      updateCoinBalance(newBalance);
      setCoinBalance(newBalance);
      router.push(`/quiz?category=${categoryId}&subcategory=${subcategoryId}`);
    } else {
      alert('Not enough coins to play this quiz!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading categories...</div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">No categories available</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-md mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity"
            onClick={handleBack}
          >
            <FaArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-[#2a291f] flex items-center gap-2 px-3 py-1 rounded-md">
              <Image
                src="/starCoin.avif"
                alt="Coins"
                width={24}
                height={24}
                className="w-6 h-6"
              />
              <span className="text-[#FDC700] font-bold">{coinBalance}</span>
            </div>
            <button className="p-1">
              <Image
                src="/freeCoins.avif"
                alt="Get Coins"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </button>
          </div>
        </div>
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Top Quiz Categories</h2>
          
          {/* Categories Horizontal Scroll */}
          <div className="relative">
            <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category)}
                  className={`flex-shrink-0 flex flex-col items-center p-3 rounded-xl transition-colors ${
                    selectedCategory?.id === category.id
                      ? 'bg-blue-600'
                      : 'bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  <div className="w-12 h-12 mb-2 flex items-center justify-center">
                    <Image
                      src={category.iconpath}
                      alt={category.name}
                      width={32}
                      height={32}
                      className="w-8 h-8 object-contain"
                    />
                  </div>
                  <span className="text-sm font-medium text-white">
                    {category.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Category Quizzes */}
          {selectedCategory && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">
                {selectedCategory.name} Quizzes
              </h3>
              <div className="space-y-3">
                {selectedCategory.subcategories.map((subcategory) => (
                  <div
                    key={subcategory.id}
                   
                    className="bg-gray-800 rounded-xl p-4 flex justify-between items-center hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                        <Image
                          src={subcategory.iconpath}
                          alt={subcategory.name}
                          width={24}
                          height={24}
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{subcategory.name}</h4>
                        
                        <div className="text-xs text-gray-400">
                        Entry: {subcategory.fee} coins
                      </div>
                      </div>
                      
                    </div>
                    <div className="text-right">
                      <div className="flex flex-col items-end">
                      <div className="text-xs text-gray-400 mb-1">Balance: {coinBalance} coins</div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayClick(selectedCategory.id, subcategory.id, subcategory.fee);
                        }}
                        disabled={coinBalance < subcategory.fee}
                        className={`text-white px-6 py-2 rounded-[20px] font-bold bg-gradient-to-br from-white from-5% via-[#0062ff] to-[#3779FF] hover:from-10% hover:via-[#2a5fd6] hover:to-[#2a5fd6] transition-all duration-300 relative overflow-hidden ${
                          coinBalance < subcategory.fee ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        Play
                      </button>
                    </div>
                    
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Page;
