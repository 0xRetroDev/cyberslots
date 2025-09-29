"use client"

import React, { useState, useEffect, useRef } from 'react';
import { ethers } from 'ethers';
import { BITE } from '@skalenetwork/bite';
import { GiOpenTreasureChest } from "react-icons/gi";
import { 
  Wallet, Zap, Trophy, Clock, DollarSign, Gamepad2, Shield, Star, Crown, Gem, TrendingUp, 
  Medal, Award, Target, Users, BarChart3, Flame, Sparkles
} from 'lucide-react';
import LeaderboardModal from './LeaderboardModal';
import AchievementsModal from './AchievementsModal';

const CONTRACT_ADDRESS = "0x5E3214CaAcA95Fd86b42a904F1E7624117F4921E";
const SKALE_RPC_URL = "https://testnet-rpc.fair.cloud";

const SLOT_MACHINE_ABI = [
  "function spin() external returns (uint8[3] memory symbols, uint256 payout, uint256 pointsEarned, bool isWin)",
  "function initializePlayer() external",
  "function getPlayerInfo(address) external view returns (uint256 credits, bool initialized, uint256 totalSpins, uint256 totalWins, uint256 score, uint256 bestWin, uint256 winStreak, uint256 maxWinStreak, uint256 jackpotWins)",
  "function getPlayerHistory(address) external view returns (tuple(uint8[3] symbols, uint256 payout, uint256 timestamp, uint256 pointsEarned, bool isWin)[])",
  "function getLeaderboard(uint256 limit) external view returns (tuple(address playerAddress, uint256 score, uint256 totalSpins, uint256 totalWins, uint256 bestWin, uint256 maxWinStreak, uint256 jackpotWins)[])",
  "function getPlayerRank(address playerAddress) external view returns (uint256 rank)",
  "function getPlayerAchievements(address playerAddress) external view returns (string[] memory unlockedAchievements)",
  "function getSymbolName(uint8) external pure returns (string memory)",
  "function getStats() external view returns (uint256, uint256, uint256, uint256, uint256)",
  "function getAllAchievements() external view returns (string[] memory)",
  "event SpinCompleted(address indexed player, uint8[3] symbols, uint256 payout, uint256 creditsRemaining, uint256 pointsEarned, bool isWin)",
  "event AchievementUnlocked(address indexed player, string achievement, uint256 bonusPoints)",
  "event ScoreUpdated(address indexed player, uint256 newScore, uint256 pointsEarned)"
];

const SYMBOLS = [
  { symbol: '🍒', color: 'text-red-400', name: 'Cherry', glow: 'shadow-red-500/50' },
  { symbol: '🍋', color: 'text-yellow-400', name: 'Lemon', glow: 'shadow-yellow-500/50' },
  { symbol: '🍊', color: 'text-orange-400', name: 'Orange', glow: 'shadow-orange-500/50' },
  { symbol: '🍇', color: 'text-purple-400', name: 'Grapes', glow: 'shadow-purple-500/50' },
  { symbol: '🔔', color: 'text-yellow-300', name: 'Bell', glow: 'shadow-yellow-500/50' },
  { symbol: '💰', color: 'text-green-400', name: 'Money', glow: 'shadow-green-500/50' },
  { symbol: '💎', color: 'text-blue-400', name: 'Diamond', glow: 'shadow-blue-500/50' },
  { symbol: '⭐', color: 'text-cyan-300', name: 'Star', glow: 'shadow-cyan-500/50' }
];

const ACHIEVEMENT_DATA = {
  "First Win": { icon: Target, color: "text-green-400", description: "Win your first spin!" },
  "Big Spender": { icon: DollarSign, color: "text-blue-400", description: "Complete 100 spins" },
  "Lucky Streak": { icon: Flame, color: "text-orange-400", description: "Win 5 spins in a row" },
  "High Roller": { icon: Crown, color: "text-purple-400", description: "Complete 500 spins" },
  "Jackpot Hunter": { icon: Trophy, color: "text-yellow-400", description: "Hit 3 jackpots" },
  "Diamond Collector": { icon: Gem, color: "text-cyan-400", description: "Collect diamonds" },
  "Star Chaser": { icon: Star, color: "text-yellow-300", description: "Chase the stars" },
  "Millionaire": { icon: TrendingUp, color: "text-green-500", description: "Earn 10,000 credits" },
  "Veteran": { icon: Medal, color: "text-red-400", description: "Complete 1000 spins" },
  "Legendary": { icon: Award, color: "text-purple-500", description: "Reach 50,000 points" },
  "Triple Star": { icon: Star, color: "text-cyan-400", description: "Hit triple stars!" },
  "Win Streak Master": { icon: Flame, color: "text-red-500", description: "Win 10 in a row" },
  "Early Bird": { icon: Clock, color: "text-blue-300", description: "First 10 players" },
  "Persistent": { icon: Users, color: "text-gray-400", description: "Play 10 different days" },
  "Big Winner": { icon: Trophy, color: "text-gold-400", description: "Single win over 200 credits" }
};

const getWinDetails = (symbols, payout) => {
  if (payout === 0) return null;
  
  if (symbols[0] === symbols[1] && symbols[1] === symbols[2]) {
    switch (symbols[0]) {
      case 7: return { 
        name: "STELLAR TRINITY", 
        subtitle: "Triple Star Jackpot!", 
        tier: 'legendary',
        description: "The cosmic alignment is perfect!"
      };
      case 6: return { 
        name: "DIAMOND DYNASTY", 
        subtitle: "Triple Diamond Jackpot!", 
        tier: 'epic',
        description: "Rarest gems in the galaxy!"
      };
      case 5: return { 
        name: "MONEY MACHINE", 
        subtitle: "Triple Money Jackpot!", 
        tier: 'epic',
        description: "The vault has been cracked!"
      };
      case 4: return { 
        name: "BELL BONANZA", 
        subtitle: "Triple Bell Win!", 
        tier: 'rare',
        description: "The bells of fortune ring!"
      };
      case 3: return { 
        name: "GRAPE GREATNESS", 
        subtitle: "Triple Grape Win!", 
        tier: 'rare',
        description: "Sweet victory is yours!"
      };
      case 2: return { 
        name: "ORANGE OVERLOAD", 
        subtitle: "Triple Orange Win!", 
        tier: 'uncommon',
        description: "Citrus power activated!"
      };
      case 1: return { 
        name: "LEMON LIGHTNING", 
        subtitle: "Triple Lemon Win!", 
        tier: 'uncommon',
        description: "Sour power, sweet rewards!"
      };
      case 0: return { 
        name: "CHERRY CHAMPION", 
        subtitle: "Triple Cherry Win!", 
        tier: 'uncommon',
        description: "Classic combination pays off!"
      };
    }
  }
  
  const starCount = symbols.filter(s => s === 7).length;
  const diamondCount = symbols.filter(s => s === 6).length;
  
  if (starCount === 2) {
    return { 
      name: "TWIN STARS", 
      subtitle: "Double Star Bonus!", 
      tier: 'rare',
      description: "Two stars align in your favor!"
    };
  }
  
  if (diamondCount === 2) {
    return { 
      name: "DIAMOND DUO", 
      subtitle: "Double Diamond Bonus!", 
      tier: 'uncommon',
      description: "A pair of precious gems!"
    };
  }
  
  const pairs = [];
  if (symbols[0] === symbols[1]) pairs.push(symbols[0]);
  if (symbols[1] === symbols[2]) pairs.push(symbols[1]);
  if (symbols[0] === symbols[2]) pairs.push(symbols[0]);
  
  if (pairs.length > 0) {
    const maxSymbol = Math.max(...pairs);
    const symbolNames = ['Cherry', 'Lemon', 'Orange', 'Grapes', 'Bell', 'Money', 'Diamond', 'Star'];
    
    if (maxSymbol >= 6) {
      return { 
        name: "PREMIUM PAIR", 
        subtitle: `${symbolNames[maxSymbol]} Pair Win!`, 
        tier: 'uncommon',
        description: "High-value symbols match!"
      };
    } else if (maxSymbol >= 4) {
      return { 
        name: "LUCKY MATCH", 
        subtitle: `${symbolNames[maxSymbol]} Pair Win!`, 
        tier: 'common',
        description: "A solid matching pair!"
      };
    } else {
      return { 
        name: "FRUIT COMBO", 
        subtitle: `${symbolNames[maxSymbol]} Pair Win!`, 
        tier: 'common',
        description: "Fresh fruit combination!"
      };
    }
  }
  
  for (let i = 0; i < 2; i++) {
    if (Math.abs(symbols[i] - symbols[i + 1]) === 1) {
      return { 
        name: "SEQUENCE BONUS", 
        subtitle: "Sequential Symbols!", 
        tier: 'consolation',
        description: "Close call pays off!"
      };
    }
  }
  
  if (symbols.includes(7)) {
    return { 
      name: "LUCKY STAR", 
      subtitle: "Star Consolation Prize!", 
      tier: 'consolation',
      description: "A single star shines bright!"
    };
  }
  
  if (symbols.includes(6)) {
    return { 
      name: "DIAMOND SPARK", 
      subtitle: "Diamond Consolation Prize!", 
      tier: 'consolation',
      description: "One diamond still has value!"
    };
  }
  
  return { 
    name: "MYSTERY WIN", 
    subtitle: "Unexpected Victory!", 
    tier: 'common',
    description: "The reels smiled upon you!"
  };
};

const SlotReel = ({ finalSymbol, isSpinning, stopDelay, onStop, reelIndex }) => {
  const [currentSymbol, setCurrentSymbol] = useState(finalSymbol);
  const [isReelSpinning, setIsReelSpinning] = useState(false);
  const [hasStopped, setHasStopped] = useState(false);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const spinningStarted = useRef(false);

  useEffect(() => {
    if (isSpinning && !spinningStarted.current) {
      spinningStarted.current = true;
      setIsReelSpinning(true);
      setHasStopped(false);
      
      intervalRef.current = setInterval(() => {
        setCurrentSymbol(Math.floor(Math.random() * 8));
      }, 50);

      timeoutRef.current = setTimeout(() => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        
        setCurrentSymbol(finalSymbol);
        setIsReelSpinning(false);
        setHasStopped(true);
        
        if (onStop) {
          onStop(reelIndex);
        }
      }, stopDelay);
    }
    
    if (!isSpinning) {
      spinningStarted.current = false;
      setIsReelSpinning(false);
      setHasStopped(false);
      setCurrentSymbol(finalSymbol);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  }, [isSpinning]);

  useEffect(() => {
    if (!isSpinning) {
      setCurrentSymbol(finalSymbol);
    }
  }, [finalSymbol, isSpinning]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const symbol = SYMBOLS[currentSymbol];
  const isStopped = !isSpinning || hasStopped;

  return (
    <div className={`
      relative w-32 h-32 rounded-xl bg-gradient-to-br from-gray-900 to-black
      border-2 flex items-center justify-center
      ${isReelSpinning 
        ? 'border-cyan-400 shadow-lg shadow-cyan-400/50 animate-pulse' 
        : isStopped 
        ? 'border-cyan-500/70 shadow-md shadow-cyan-500/30' 
        : 'border-cyan-500/50 shadow-sm shadow-cyan-500/20'
      }
      transition-all duration-300 hover:scale-105 hover:border-cyan-400
      backdrop-blur-sm overflow-hidden
    `}>
      
      {isReelSpinning && (
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-purple-500/20 animate-pulse" />
      )}
      
      <div className="absolute inset-2 rounded-lg bg-gradient-to-br from-cyan-500/5 to-purple-500/5" />
      
      <div className={`text-6xl relative z-10 transition-all duration-200 
        ${isReelSpinning ? 'animate-bounce' : 'scale-100'}
        ${symbol.glow} drop-shadow-lg
      `}>
        {symbol.symbol}
      </div>
      
      <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-cyan-400/80 rounded-tl" />
      <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-purple-400/80 rounded-tr" />
      <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-pink-400/80 rounded-bl" />
      <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-blue-400/80 rounded-br" />
      
      {isStopped && !isSpinning && (
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-black animate-pulse" />
      )}
    </div>
  );
};

const AnimatedCredits = ({ credits }) => {
  const [displayCredits, setDisplayCredits] = useState(credits);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (credits !== displayCredits) {
      setIsAnimating(true);
      const increment = credits > displayCredits ? 1 : -1;
      const diff = Math.abs(credits - displayCredits);
      const duration = Math.min(diff * 50, 1000);
      const steps = Math.min(diff, 20);
      const stepValue = Math.ceil(diff / steps);
      
      let currentStep = 0;
      const interval = setInterval(() => {
        currentStep++;
        const newValue = displayCredits + (increment * stepValue * currentStep);
        
        if ((increment > 0 && newValue >= credits) || (increment < 0 && newValue <= credits)) {
          setDisplayCredits(credits);
          setIsAnimating(false);
          clearInterval(interval);
        } else {
          setDisplayCredits(newValue);
        }
      }, duration / steps);

      return () => clearInterval(interval);
    }
  }, [credits, displayCredits]);

  return (
    <div className={`text-2xl font-black text-green-400 transition-all duration-200 ${
      isAnimating ? 'scale-110 drop-shadow-[0_0_10px_rgba(74,222,128,0.6)]' : ''
    }`}>
      {displayCredits.toLocaleString()}
    </div>
  );
};

const WinAnimation = ({ isActive, amount, symbols, pointsEarned, onComplete }) => {
  if (!isActive || !symbols) return null;
  
  const winDetails = getWinDetails(symbols, amount);
  if (!winDetails) return null;
  
  const getTierColors = (tier) => {
    switch (tier) {
      case 'legendary': return {
        bg: 'from-yellow-400 via-yellow-500 to-orange-500',
        text: 'text-yellow-100',
        border: 'border-yellow-400',
        shadow: 'shadow-yellow-400/40',
        accent: 'text-yellow-300'
      };
      case 'epic': return {
        bg: 'from-purple-500 via-pink-500 to-purple-600',
        text: 'text-purple-100',
        border: 'border-purple-400',
        shadow: 'shadow-purple-400/40',
        accent: 'text-purple-300'
      };
      case 'rare': return {
        bg: 'from-blue-500 via-cyan-500 to-blue-600',
        text: 'text-blue-100',
        border: 'border-blue-400',
        shadow: 'shadow-blue-400/40',
        accent: 'text-blue-300'
      };
      case 'uncommon': return {
        bg: 'from-green-500 via-emerald-500 to-green-600',
        text: 'text-green-100',
        border: 'border-green-400',
        shadow: 'shadow-green-400/40',
        accent: 'text-green-300'
      };
      case 'common': return {
        bg: 'from-gray-500 via-slate-500 to-gray-600',
        text: 'text-gray-100',
        border: 'border-gray-400',
        shadow: 'shadow-gray-400/40',
        accent: 'text-gray-300'
      };
      case 'consolation': return {
        bg: 'from-orange-500 via-yellow-500 to-orange-600',
        text: 'text-orange-100',
        border: 'border-orange-400',
        shadow: 'shadow-orange-400/40',
        accent: 'text-orange-300'
      };
      default: return {
        bg: 'from-cyan-500 via-blue-500 to-cyan-600',
        text: 'text-cyan-100',
        border: 'border-cyan-400',
        shadow: 'shadow-cyan-400/40',
        accent: 'text-cyan-300'
      };
    }
  };
  
  const tierStyle = getTierColors(winDetails.tier);
  
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
      <div className="relative text-center max-w-2xl mx-auto px-6">
        <div className={`
          bg-gradient-to-br ${tierStyle.bg} p-8 rounded-2xl 
          border-2 ${tierStyle.border} ${tierStyle.shadow} shadow-xl 
          transform scale-100 transition-all duration-300
          backdrop-blur-sm relative overflow-hidden
        `}>
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>
          
          <div className="relative z-10 space-y-6">
            <div className="flex justify-center gap-6 mb-4">
              {symbols?.map((symbolId, i) => (
                <div key={i} 
                     className="bg-black/30 rounded-xl p-4 border border-white/20 backdrop-blur-sm">
                  <div className="text-6xl">
                    {SYMBOLS[symbolId]?.symbol}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-white tracking-wide">
                {winDetails.name}
              </h1>
              <p className={`text-lg font-medium ${tierStyle.text}`}>
                {winDetails.subtitle}
              </p>
            </div>
            
            <div className="bg-black/20 rounded-xl p-6 border border-white/10">
              <div className="text-5xl font-black text-white mb-2">
                +{amount}
              </div>
              <div className="text-sm text-white/90 uppercase tracking-widest font-medium flex items-center justify-center gap-2">
                <DollarSign className="w-4 h-4" />
                CREDITS WON
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            
            {pointsEarned > 0 && (
              <div className="bg-black/20 rounded-xl p-4 border border-white/10">
                <div className="text-3xl font-black text-cyan-300">
                  +{pointsEarned}
                </div>
                <div className="text-xs text-cyan-200 uppercase tracking-widest font-medium flex items-center justify-center gap-2">
                  <Star className="w-3 h-3" />
                  POINTS EARNED
                  <Star className="w-3 h-3" />
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              <p className={`text-sm ${tierStyle.text} font-medium`}>
                {winDetails.description}
              </p>
              
              <div className="flex items-center justify-center">
                <div className={`
                  inline-flex items-center gap-2 px-4 py-2 
                  bg-black/30 rounded-full border ${tierStyle.border} 
                  backdrop-blur-sm
                `}>
                  <Trophy className={`w-4 h-4 ${tierStyle.accent}`} />
                  <span className={`${tierStyle.accent} font-bold text-sm uppercase tracking-wide`}>
                    {winDetails.tier} WIN
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AchievementNotification = ({ achievement, bonusPoints, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const achievementInfo = ACHIEVEMENT_DATA[achievement] || { icon: Award, color: "text-yellow-400", description: "Achievement unlocked!" };
  const IconComponent = achievementInfo.icon;

  return (
    <div className="fixed top-20 right-6 z-50 animate-bounce">
      <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400/60 rounded-xl p-4 backdrop-blur-sm shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <IconComponent className={`w-6 h-6 ${achievementInfo.color}`} />
          <div>
            <div className="text-yellow-400 font-black text-sm uppercase tracking-wide">Achievement Unlocked!</div>
            <div className="text-white font-bold">{achievement}</div>
          </div>
        </div>
        <div className="text-gray-300 text-sm">{achievementInfo.description}</div>
        <div className="text-green-400 font-bold text-sm mt-2">+{bonusPoints} bonus points!</div>
      </div>
    </div>
  );
};

const CyberpunkSlotMachine = () => {
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin-button-glow {
        0% { 
          box-shadow: 0 0 20px rgba(236, 72, 153, 0.5), 0 0 40px rgba(147, 51, 234, 0.3);
          transform: scale(1);
        }
        100% { 
          box-shadow: 0 0 30px rgba(236, 72, 153, 0.8), 0 0 60px rgba(147, 51, 234, 0.6);
          transform: scale(1.02);
        }
      }
      
      @keyframes slide-highlight {
        0% { transform: translateX(-100%) skewX(-12deg); }
        100% { transform: translateX(300%) skewX(-12deg); }
      }
      
      .animate-slide-highlight {
        animation: slide-highlight 1.5s ease-in-out;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [playerInfo, setPlayerInfo] = useState({ 
    credits: 0, 
    initialized: false,
    totalSpins: 0, 
    totalWins: 0,
    score: 0,
    bestWin: 0,
    winStreak: 0,
    maxWinStreak: 0,
    jackpotWins: 0
  });
  const [reels, setReels] = useState([0, 0, 0]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showWinEffect, setShowWinEffect] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [stoppedReels, setStoppedReels] = useState(0);
  const [pendingResult, setPendingResult] = useState(null);
  const [isSigningTransaction, setIsSigningTransaction] = useState(false);
  
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [playerRank, setPlayerRank] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [showAchievement, setShowAchievement] = useState(false);
  const [newAchievement, setNewAchievement] = useState(null);
  
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);

  const winEffectRef = useRef(null);

  useEffect(() => {
    if (window.ethereum) {
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(web3Provider);
    }
  }, []);

  const connectWallet = async () => {
    if (!provider) {
      setError("Please install MetaMask to play");
      return;
    }

    try {
      setIsConnecting(true);
      setError(null);
      
      await provider.send("eth_requestAccounts", []);
      const web3Signer = await provider.getSigner();
      const address = await web3Signer.getAddress();
      
      setSigner(web3Signer);
      setAccount(address);
      
      const slotContract = new ethers.Contract(CONTRACT_ADDRESS, SLOT_MACHINE_ABI, web3Signer);
      setContract(slotContract);
      
      await loadPlayerInfo(slotContract, address);
      await loadPlayerHistory(slotContract, address);
      await loadLeaderboard(slotContract);
      await loadPlayerRank(slotContract, address);
      await loadPlayerAchievements(slotContract, address);
      
      slotContract.on("AchievementUnlocked", (player, achievement, bonusPoints) => {
        if (player.toLowerCase() === address.toLowerCase()) {
          setNewAchievement({ achievement, bonusPoints });
          setShowAchievement(true);
          setTimeout(() => {
            loadPlayerInfo(slotContract, address);
            loadPlayerAchievements(slotContract, address);
            loadLeaderboard(slotContract);
            loadPlayerRank(slotContract, address);
          }, 2000);
        }
      });
      
    } catch (err) {
      setError(`Connection failed: ${err.message}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const loadPlayerInfo = async (contractInstance, address) => {
    try {
      const info = await contractInstance.getPlayerInfo(address);
      setPlayerInfo({
        credits: Number(info[0]) || 0,
        initialized: Boolean(info[1]),
        totalSpins: Number(info[2]) || 0,
        totalWins: Number(info[3]) || 0,
        score: Number(info[4]) || 0,
        bestWin: Number(info[5]) || 0,
        winStreak: Number(info[6]) || 0,
        maxWinStreak: Number(info[7]) || 0,
        jackpotWins: Number(info[8]) || 0
      });
    } catch (err) {
      console.error("Failed to load player info:", err);
      setPlayerInfo({
        credits: 0,
        initialized: false,
        totalSpins: 0,
        totalWins: 0,
        score: 0,
        bestWin: 0,
        winStreak: 0,
        maxWinStreak: 0,
        jackpotWins: 0
      });
    }
  };

  const loadPlayerHistory = async (contractInstance, address) => {
    try {
      const historyData = await contractInstance.getPlayerHistory(address);
      const formattedHistory = [...historyData]
        .slice(-10)
        .reverse()
        .map(spin => ({
          symbols: [Number(spin.symbols[0]), Number(spin.symbols[1]), Number(spin.symbols[2])],
          payout: Number(spin.payout),
          timestamp: Number(spin.timestamp),
          pointsEarned: Number(spin.pointsEarned || 0),
          isWin: Boolean(spin.isWin || false)
        }));
      setHistory(formattedHistory);
    } catch (err) {
      console.error("Failed to load history:", err);
      setHistory([]);
    }
  };

  const loadLeaderboard = async (contractInstance) => {
    try {
      const leaderboard = await contractInstance.getLeaderboard(10);
      const formattedLeaderboard = leaderboard.map(player => ({
        playerAddress: player.playerAddress,
        score: Number(player.score),
        totalSpins: Number(player.totalSpins),
        totalWins: Number(player.totalWins),
        bestWin: Number(player.bestWin),
        maxWinStreak: Number(player.maxWinStreak),
        jackpotWins: Number(player.jackpotWins)
      }));
      setLeaderboardData(formattedLeaderboard);
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
      setLeaderboardData([]);
    }
  };

  const loadPlayerRank = async (contractInstance, address) => {
    try {
      const rank = await contractInstance.getPlayerRank(address);
      setPlayerRank(Number(rank));
    } catch (err) {
      console.error("Failed to load player rank:", err);
      setPlayerRank(null);
    }
  };

  const loadPlayerAchievements = async (contractInstance, address) => {
    try {
      const playerAchievements = await contractInstance.getPlayerAchievements(address);
      setAchievements([...playerAchievements]);
    } catch (err) {
      console.error("Failed to load achievements:", err);
      setAchievements([]);
    }
  };

  const handleReelStop = (reelIndex) => {
    setStoppedReels(prev => {
      const newCount = prev + 1;
      
      if (newCount >= 3 && pendingResult) {
        setTimeout(() => {
          setLastResult(pendingResult);
          
          if (pendingResult.payout > 0 && pendingResult.isWin) {
            setWinAmount(pendingResult.payout);
            setPointsEarned(pendingResult.pointsEarned || 0);
            setShowWinEffect(true);
          } else {
            completeWinSequence();
          }
          
          setIsSpinning(false);
          setIsSigningTransaction(false);
          setStoppedReels(0); 
        }, 500);
      }
      
      return newCount;
    });
  };

  const completeWinSequence = async () => {
    if (contract && account) {
      await loadPlayerInfo(contract, account);
      await loadPlayerHistory(contract, account);
      await loadLeaderboard(contract);
      await loadPlayerRank(contract, account);
    }
    
    setPendingResult(null);
  };

  const handleWinAnimationComplete = () => {
    setShowWinEffect(false);
    completeWinSequence();
  };

  const spinReels = async () => {
    if (!account) {
      setError("Connect wallet to play");
      return;
    }

    if (!playerInfo.initialized) {
      setError("Player not initialized. Spinning will initialize your account automatically.");
    } else if (playerInfo.credits < 5) {
      setError("Insufficient credits (5 required)");
      return;
    }

    try {
      setIsSigningTransaction(true);
      setStoppedReels(0);
      setError(null);
      setLastResult(null);
      setShowWinEffect(false);
      setPendingResult(null);
      
      if (winEffectRef.current) {
        clearTimeout(winEffectRef.current);
        winEffectRef.current = null;
      }

      const bite = new BITE(SKALE_RPC_URL);
      const encodedData = contract.interface.encodeFunctionData("spin", []);
      
      const txRequest = {
        to: CONTRACT_ADDRESS,
        data: encodedData
      };
      
      const encryptedTx = await bite.encryptTransaction(txRequest);
      
      const tx = await signer.sendTransaction({
        to: encryptedTx.to,
        data: encryptedTx.data,
        gasLimit: 1000000
      });

      const receipt = await tx.wait();

      if (!receipt) {
        throw new Error("Transaction failed");
      }

      let spinEvent = null;
      for (const log of receipt.logs) {
        try {
          const parsedLog = contract.interface.parseLog({
            topics: log.topics,
            data: log.data
          });
          if (parsedLog?.name === 'SpinCompleted') {
            spinEvent = log;
            break;
          }
        } catch (err) {
          continue;
        }
      }

      if (spinEvent && contract) {
        const parsedEvent = contract.interface.parseLog({
          topics: spinEvent.topics,
          data: spinEvent.data
        });
        
        const symbols = parsedEvent.args[1];
        const payout = Number(parsedEvent.args[2]);
        const remainingCredits = Number(parsedEvent.args[3]);
        const earnedPoints = Number(parsedEvent.args[4]);
        const isWin = Boolean(parsedEvent.args[5]);
        
        const finalReels = [Number(symbols[0]), Number(symbols[1]), Number(symbols[2])];
        
        setReels(finalReels);
        
        setPendingResult({ 
          symbols: finalReels, 
          payout,
          remainingCredits,
          pointsEarned: earnedPoints,
          isWin: isWin
        });

        setTimeout(() => {
          setIsSigningTransaction(false);
          setIsSpinning(true);
        }, 100);
        
      } else {
        setIsSpinning(false);
        setIsSigningTransaction(false);
        setError('Spin completed but result not found');
      }

    } catch (err) {
      console.error('Spin error:', err);
      setIsSigningTransaction(false);
      setIsSpinning(false);
      setPendingResult(null);
      setStoppedReels(0);
      
      if (err.message.includes('insufficient funds')) {
        setError('Insufficient funds for gas fees');
      } else if (err.message.includes('user rejected')) {
        setError('Transaction was cancelled');
      } else {
        setError(`Spin failed: ${err.message}`);
      }
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString();
  };

  const winRate = (playerInfo.totalSpins || 0) > 0 
    ? Math.round(((playerInfo.totalWins || 0) / (playerInfo.totalSpins || 1)) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-purple-900/20 to-black" />
      <div className="fixed inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
        <div className="absolute top-40 right-20 w-1 h-1 bg-purple-400 rounded-full animate-pulse" />
        <div className="absolute bottom-20 left-40 w-3 h-3 bg-pink-400 rounded-full animate-bounce" />
        <div className="absolute bottom-40 right-40 w-2 h-2 bg-green-400 rounded-full animate-ping" />
      </div>

      <WinAnimation 
        isActive={showWinEffect} 
        amount={winAmount} 
        symbols={lastResult?.symbols}
        pointsEarned={pointsEarned}
        onComplete={handleWinAnimationComplete}
      />

      <AchievementNotification
        achievement={newAchievement?.achievement}
        bonusPoints={newAchievement?.bonusPoints}
        isVisible={showAchievement}
        onClose={() => setShowAchievement(false)}
      />

      <LeaderboardModal
        isOpen={showLeaderboardModal}
        onClose={() => setShowLeaderboardModal(false)}
        leaderboardData={leaderboardData}
        playerRank={playerRank}
        playerAddress={account}
      />

      <AchievementsModal
        isOpen={showAchievementsModal}
        onClose={() => setShowAchievementsModal(false)}
        achievements={achievements}
        achievementData={ACHIEVEMENT_DATA}
      />

      <div className="relative z-10 max-w-8xl mx-auto p-6">
        
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <img 
                src="/header.png" 
                alt="Cyber Slots" 
                className="w-16 h-16 object-contain rounded-lg"
              />
              <div>
                <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                  CYBER SLOTS
                </h1>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Shield className="w-4 h-4" />
                  <span>Encrypted with BITE</span>
                </div>
              </div>
            </div>

            {!account ? (
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                className="px-6 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 hover:border-gray-500 rounded-lg font-medium transition-all duration-200 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed text-gray-200 hover:text-white"
              >
                {isConnecting ? (
                  <>
                    <Zap className="w-5 h-5 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Wallet className="w-5 h-5" />
                    <span>Connect Wallet</span>
                  </>
                )}
              </button>
            ) : (
              <div className="bg-gradient-to-br from-gray-900/80 to-black/80 rounded-xl p-4 border border-cyan-500/30 backdrop-blur-sm">
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="text-xs text-gray-400 mb-1">Address</div>
                    <div className="font-mono text-cyan-400">
                      {account.slice(0, 6)}...{account.slice(-4)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">Rank</div>
                    <div className="font-bold text-yellow-400">#{playerRank || '—'}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">Score</div>
                    <div className="font-bold text-cyan-400">{(playerInfo.score || 0).toLocaleString()}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">Spins</div>
                    <div className="font-bold text-white">{playerInfo.totalSpins || 0}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">Win Rate</div>
                    <div className="font-bold text-green-400">{winRate}%</div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {error && (
            <div className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-red-400" />
                <span className="text-red-200">{error}</span>
              </div>
            </div>
          )}
        </header>

        <div className="grid grid-cols-12 gap-6">
          
          <div className="col-span-3">
            <div className="bg-gradient-to-br from-gray-900/80 to-black/80 rounded-xl p-6 border border-purple-500/30 backdrop-blur-sm overflow-hidden" style={{height: '880px'}}>
              <div className="flex-shrink-0 mb-6">
                <h3 className="text-xl font-bold text-purple-400 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Games
                </h3>
                <p className="text-xs text-gray-400 mt-1">Your latest spins and points</p>
              </div>
              
              <div className="h-[780px] overflow-hidden flex flex-col">
                {history.length > 0 ? (
                  <div className="space-y-3 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-purple-500 hover:scrollbar-thumb-purple-400">
                    {history.map((spin, index) => (
                      <div key={index} className="bg-gray-800/40 rounded-lg p-4 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex gap-2">
                            {spin.symbols.map((symbol, i) => (
                              <span key={i} className="text-2xl drop-shadow-lg">{SYMBOLS[symbol]?.symbol || '❓'}</span>
                            ))}
                          </div>
                          <div className="text-right">
                            <div className={`font-black text-lg flex items-center gap-1 ${
                              spin.isWin 
                                ? 'text-green-400' 
                                : spin.payout > 0 
                                ? 'text-blue-400' 
                                : 'text-gray-500'
                            }`}>
                              {spin.payout > 0 && <TrendingUp className="w-4 h-4" />}
                              {spin.payout > 0 ? `+${spin.payout}` : '0'}
                            </div>
                            {spin.pointsEarned > 0 && (
                              <div className="text-xs text-cyan-400">
                                +{spin.pointsEarned} pts
                              </div>
                            )}
                            <div className="text-xs mt-1">
                              {spin.isWin && <span className="text-green-300 font-medium">WIN</span>}
                              {!spin.isWin && spin.payout > 0 && <span className="text-blue-300 font-medium">BONUS</span>}
                              {spin.payout === 0 && <span className="text-gray-500">LOSS</span>}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 font-medium">
                          {formatTimestamp(spin.timestamp)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-500 space-y-4">
                    <div className="w-24 h-24 bg-gray-800/30 rounded-full flex items-center justify-center">
                      <Gamepad2 className="w-12 h-12 opacity-50" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-medium mb-2">No Games Played Yet</p>
                      <p className="text-sm text-gray-600">Start spinning to see your game history!</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-span-6">
            <div className="relative bg-gradient-to-br from-gray-900/80 to-black/80 rounded-2xl p-8 
                          border border-cyan-500/30 backdrop-blur-sm flex flex-col" style={{height: '880px'}}>
              
              <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-cyan-400/60" />
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-cyan-400/60" />
              <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-cyan-400/60" />
              <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-cyan-400/60" />

              <div className="text-center mb-8">
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
                  CURRENT REELS
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-400 mx-auto rounded-full" />
              </div>

              {account && playerInfo.initialized && (
                <div className="mb-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl p-4 border border-purple-500/20">
                  <div className="grid grid-cols-4 gap-4 text-center text-sm">
                    <div>
                      <div className="text-yellow-400 font-bold text-lg">{(playerInfo.score || 0).toLocaleString()}</div>
                      <div className="text-gray-400">Score</div>
                    </div>
                    <div>
                      <div className="text-green-400 font-bold text-lg">{playerInfo.bestWin || 0}</div>
                      <div className="text-gray-400">Best Win</div>
                    </div>
                    <div>
                      <div className="text-orange-400 font-bold text-lg">{playerInfo.winStreak || 0}</div>
                      <div className="text-gray-400">Current Streak</div>
                    </div>
                    <div>
                      <div className="text-purple-400 font-bold text-lg">{playerInfo.jackpotWins || 0}</div>
                      <div className="text-gray-400">Jackpots</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="relative bg-black/50 rounded-xl p-12 mb-8 border border-purple-500/30 flex-1 flex flex-col justify-center">
                
                <div className="absolute left-4 top-1/2 -translate-y-1/2 space-y-2">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      isSpinning ? 'bg-green-400 animate-pulse' : 'bg-gray-600'
                    }`} style={{animationDelay: `${i * 100}ms`}} />
                  ))}
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 space-y-2">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      isSpinning ? 'bg-purple-400 animate-pulse' : 'bg-gray-600'
                    }`} style={{animationDelay: `${i * 100}ms`}} />
                  ))}
                </div>

                <div className="flex justify-center items-center gap-8">
                  {reels.map((symbol, index) => (
                    <SlotReel
                      key={index}
                      finalSymbol={symbol}
                      isSpinning={isSpinning}
                      stopDelay={1500 + (index * 800)}
                      onStop={handleReelStop}
                      reelIndex={index}
                    />
                  ))}
                </div>

                {lastResult && !isSpinning && !showWinEffect && (
                  <div className="mt-10 text-center">
                    <div className={`inline-block px-6 py-4 rounded-xl border-2 animate-pulse ${
                      lastResult.isWin 
                        ? 'bg-gradient-to-r from-green-500/20 to-yellow-500/20 border-green-400/60' 
                        : lastResult.payout > 0
                        ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border-blue-400/60'
                        : 'bg-gradient-to-r from-gray-500/20 to-red-500/20 border-gray-400/60'
                    }`}>
                      <div className={`text-2xl font-black flex items-center justify-center gap-3 ${
                        lastResult.isWin 
                          ? 'text-green-400' 
                          : lastResult.payout > 0
                          ? 'text-blue-400'
                          : 'text-gray-400'
                      }`}>
                        {lastResult.isWin ? (
                          <>
                            <Trophy className="w-6 h-6 text-yellow-400" />
                            <span>WIN +{lastResult.payout}</span>
                            <Trophy className="w-6 h-6 text-yellow-400" />
                          </>
                        ) : lastResult.payout > 0 ? (
                          <>
                            <Star className="w-6 h-6 text-blue-400" />
                            <span>BONUS +{lastResult.payout}</span>
                          </>
                        ) : (
                          <span>Try Again</span>
                        )}
                      </div>
                      {lastResult.pointsEarned > 0 && (
                        <div className="text-sm text-cyan-400 mt-2">
                          +{lastResult.pointsEarned} points earned
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-r from-gray-900/60 to-black/60 rounded-xl p-6 border border-cyan-500/20">
                
                <div className="mb-6">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold text-cyan-400 mb-2">Game Stats</h3>
                    <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto"></div>
                  </div>
                  
                  <div className="flex items-center justify-center gap-6">
                    <div className="flex flex-col items-center">
                      <div className="text-sm text-gray-400 mb-2 font-medium">Bet Amount</div>
                      <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 px-4 py-3 rounded-xl border border-blue-500/40 min-w-[100px] h-[50px] backdrop-blur-sm">
                        <DollarSign className="w-4 h-4 text-blue-400" />
                        <span className="text-lg font-bold text-blue-400">5</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="text-sm text-gray-400 mb-2 font-medium">Last Win</div>
                      <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 px-4 py-3 rounded-xl border border-green-500/40 min-w-[100px] h-[50px] backdrop-blur-sm">
                        <Star className="w-4 h-4 text-green-400" />
                        <span className="text-lg font-bold text-green-400">{lastResult?.payout || 0}</span>
                      </div>
                    </div>

                    {account && (
                      <div className="flex flex-col items-center">
                        <div className="text-sm text-gray-400 mb-2 font-medium">Your Credits</div>
                        <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 px-4 py-3 rounded-xl border border-yellow-500/40 min-w-[100px] h-[50px] backdrop-blur-sm">
                          <DollarSign className="w-4 h-4 text-yellow-400" />
                          <span className="text-lg font-bold text-yellow-400">{(playerInfo.credits || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center mb-6">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-cyan-500/30"></div>
                  <div className="px-4">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                  </div>
                  <div className="flex-1 h-px bg-gradient-to-r from-cyan-500/30 to-transparent"></div>
                </div>

                <div className="space-y-4">
                  <div className="relative flex items-center justify-center">
                    
                    {account && (
                      <button
                        type="button"
                        onClick={() => setShowLeaderboardModal(true)}
                        className="absolute left-0 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500/15 to-orange-500/15 hover:from-yellow-500/25 hover:to-orange-500/25 border border-yellow-500/30 hover:border-yellow-400/50 rounded-lg font-medium transition-all duration-300 text-yellow-400 hover:text-yellow-300 transform hover:scale-105 backdrop-blur-sm"
                      >
                        <Trophy className="w-4 h-4" />
                        <span className="text-sm">Rankings</span>
                      </button>
                    )}

                    <div className="relative inline-block">
                      <div className="absolute -inset-2 rounded-xl opacity-75">
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-500/20 to-purple-600/20 animate-pulse"></div>
                      </div>
                      
                      <button
                        type="button"
                        onClick={spinReels}
                        disabled={!account || isSigningTransaction || isSpinning || (playerInfo.initialized && (playerInfo.credits || 0) < 5)}
                        className="relative flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 rounded-xl font-black text-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed shadow-xl hover:shadow-purple-500/50 border-2 border-purple-400/60 hover:border-purple-300/80 overflow-hidden min-w-[250px] h-[60px] group"
                      >
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-500/90 to-purple-600/90"></div>
                        
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                        
                        <div className="relative z-10 flex items-center justify-center gap-3">
                          {isSigningTransaction ? (
                            <>
                              <Wallet className="w-6 h-6 animate-bounce text-white" />
                              <span className="drop-shadow-lg text-white font-black">SIGN TX</span>
                            </>
                          ) : isSpinning ? (
                            <>
                              <Zap className="w-6 h-6 animate-spin text-white" />
                              <span className="drop-shadow-lg text-white font-black animate-pulse">SPINNING...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5 animate-pulse text-white" />
                              <span className="drop-shadow-lg text-white font-black tracking-wide">
                                SPIN TO WIN!
                              </span>
                              <Sparkles className="w-5 h-5 animate-pulse text-white" />
                            </>
                          )}
                        </div>
                      </button>
                    </div>
                    
                    {account && (
                      <button
                        type="button"
                        onClick={() => setShowAchievementsModal(true)}
                        className="absolute right-0 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500/15 to-pink-500/15 hover:from-purple-500/25 hover:to-pink-500/25 border border-purple-500/30 hover:border-purple-400/50 rounded-lg font-medium transition-all duration-300 text-purple-400 hover:text-purple-300 transform hover:scale-105 backdrop-blur-sm"
                      >
                        <Award className="w-4 h-4" />
                        <span className="text-sm">Achievements</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-3">
            <div className="bg-gradient-to-br from-gray-900/90 to-black/90 rounded-xl border border-yellow-500/40 backdrop-blur-sm overflow-hidden" style={{height: '880px'}}>
              
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-6 border-b border-yellow-500/30">
                <h3 className="text-xl font-black text-yellow-400 flex items-center gap-2">
                  <Crown className="w-6 h-6" />
                  Prize Payouts
                </h3>
                <p className="text-xs text-gray-400 mt-1">Match symbols to win credits</p>
              </div>

              <div className="p-6 space-y-6 h-[780px]">
                
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                    <span className="text-yellow-400 font-black text-sm uppercase tracking-widest">Jackpots</span>
                  </div>
                  
                  <div className="space-y-3">
                    {[
                      { symbols: '⭐⭐⭐', payout: '500', color: 'text-cyan-300', bg: 'bg-cyan-500/20' },
                      { symbols: '💎💎💎', payout: '200', color: 'text-blue-300', bg: 'bg-blue-500/20' },
                      { symbols: '💰💰💰', payout: '100', color: 'text-green-300', bg: 'bg-green-500/20' },
                      { symbols: '🔔🔔🔔', payout: '60', color: 'text-yellow-300', bg: 'bg-yellow-500/20' },
                    ].map((item, i) => (
                      <div key={i} className={`${item.bg} border border-gray-600/30 rounded-lg p-3 flex justify-between items-center hover:border-yellow-400/40 transition-colors`}>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{item.symbols}</span>
                        </div>
                        <div className={`${item.color} font-black text-lg flex items-center gap-1`}>
                          <TrendingUp className="w-4 h-4" />
                          {item.payout}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                    <span className="text-purple-400 font-black text-sm uppercase tracking-widest">Bonus Wins</span>
                  </div>
                  
                  <div className="bg-gray-800/40 rounded-lg p-4 space-y-2">
                    {[
                      { desc: 'Two Stars', payout: '25', color: 'text-cyan-400' },
                      { desc: 'Two Diamonds', payout: '15', color: 'text-blue-400' },
                      { desc: 'High Pairs', payout: '12', color: 'text-green-400' },
                      { desc: 'Any Pair', payout: '8-10', color: 'text-green-300' },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center py-1">
                        <span className="text-gray-300 text-sm">{item.desc}</span>
                        <span className={`${item.color} font-bold text-sm`}>{item.payout}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 bg-pink-400 rounded-full animate-pulse"></div>
                    <span className="text-pink-400 font-black text-sm uppercase tracking-widest">Lucky Symbols</span>
                  </div>
                  
                  <div className="bg-gray-800/40 rounded-lg p-4 space-y-2">
                    {[
                      { desc: 'Single ⭐', payout: '2', color: 'text-cyan-300' },
                      { desc: 'Single 💎', payout: '1', color: 'text-blue-300' },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center py-1">
                        <span className="text-gray-400 text-sm">{item.desc}</span>
                        <span className={`${item.color} font-bold text-sm`}>{item.payout}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CyberpunkSlotMachine;