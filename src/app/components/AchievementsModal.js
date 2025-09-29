import React, { useState } from 'react';
import { X, Award, Lock, CheckCircle, Star, Trophy, Target, Crown } from 'lucide-react';

const AchievementsModal = ({ isOpen, onClose, achievements, achievementData }) => {
  const [filter, setFilter] = useState('all'); // 'all', 'unlocked', 'locked'
  
  if (!isOpen) return null;


  const allAchievements = [
    "First Win",
    "Big Spender", 
    "Lucky Streak",
    "High Roller",
    "Jackpot Hunter",
    "Diamond Collector",
    "Star Chaser",
    "Millionaire",
    "Veteran",
    "Legendary",
    "Triple Star",
    "Win Streak Master",
    "Early Bird",
    "Persistent",
    "Big Winner"
  ];

  const unlockedAchievements = achievements || [];
  const lockedAchievements = allAchievements.filter(ach => !unlockedAchievements.includes(ach));

  const getFilteredAchievements = () => {
    switch (filter) {
      case 'unlocked':
        return unlockedAchievements;
      case 'locked':
        return lockedAchievements;
      default:
        return allAchievements;
    }
  };

  const filteredAchievements = getFilteredAchievements();
  const unlockedCount = unlockedAchievements.length;
  const totalCount = allAchievements.length;
  const completionPercentage = Math.round((unlockedCount / totalCount) * 100);

  const getAchievementInfo = (achievement) => {
    return achievementData[achievement] || { 
      icon: Award, 
      color: "text-yellow-400", 
      description: "Achievement description" 
    };
  };

  const isUnlocked = (achievement) => unlockedAchievements.includes(achievement);

  const getRarityInfo = (achievement) => {
    
    const rarities = {
      "First Win": { rarity: "Common", color: "text-gray-400", bg: "bg-gray-500/20" },
      "Big Spender": { rarity: "Uncommon", color: "text-green-400", bg: "bg-green-500/20" },
      "Lucky Streak": { rarity: "Rare", color: "text-blue-400", bg: "bg-blue-500/20" },
      "High Roller": { rarity: "Rare", color: "text-blue-400", bg: "bg-blue-500/20" },
      "Jackpot Hunter": { rarity: "Epic", color: "text-purple-400", bg: "bg-purple-500/20" },
      "Diamond Collector": { rarity: "Rare", color: "text-blue-400", bg: "bg-blue-500/20" },
      "Star Chaser": { rarity: "Rare", color: "text-blue-400", bg: "bg-blue-500/20" },
      "Millionaire": { rarity: "Epic", color: "text-purple-400", bg: "bg-purple-500/20" },
      "Veteran": { rarity: "Epic", color: "text-purple-400", bg: "bg-purple-500/20" },
      "Legendary": { rarity: "Legendary", color: "text-yellow-400", bg: "bg-yellow-500/20" },
      "Triple Star": { rarity: "Epic", color: "text-purple-400", bg: "bg-purple-500/20" },
      "Win Streak Master": { rarity: "Legendary", color: "text-yellow-400", bg: "bg-yellow-500/20" },
      "Early Bird": { rarity: "Rare", color: "text-blue-400", bg: "bg-blue-500/20" },
      "Persistent": { rarity: "Uncommon", color: "text-green-400", bg: "bg-green-500/20" },
      "Big Winner": { rarity: "Epic", color: "text-purple-400", bg: "bg-purple-500/20" }
    };
    
    return rarities[achievement] || { rarity: "Common", color: "text-gray-400", bg: "bg-gray-500/20" };
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-gray-900/95 to-black/95 rounded-2xl border border-purple-500/40 max-w-5xl w-full max-h-[90vh] overflow-hidden backdrop-blur-sm">
        
      
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 p-6 border-b border-purple-500/30 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-purple-400 flex items-center gap-3">
              <Award className="w-8 h-8" />
              Achievements
            </h2>
            <p className="text-gray-400 mt-1">Your gaming accomplishments</p>
            <div className="mt-3 flex items-center gap-4">
              <div className="text-lg">
                <span className="text-gray-300">Progress: </span>
                <span className="text-cyan-400 font-bold">{unlockedCount}/{totalCount}</span>
                <span className="text-gray-400 ml-2">({completionPercentage}%)</span>
              </div>
              
        
              <div className="flex-1 max-w-xs">
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 ease-out"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

  
        <div className="px-6 py-4 border-b border-gray-700/50">
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'All', count: totalCount },
              { key: 'unlocked', label: 'Unlocked', count: unlockedCount },
              { key: 'locked', label: 'Locked', count: lockedAchievements.length }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                  filter === tab.key
                    ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                    : 'bg-gray-800/40 text-gray-400 border border-gray-700/50 hover:bg-gray-700/50 hover:text-gray-300'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs bg-gray-600/50 px-2 py-1 rounded-full">{tab.count}</span>
              </button>
            ))}
          </div>
        </div>

    
        <div className="p-6 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-purple-500">
          
          {filteredAchievements.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-400 mb-2">No Achievements Found</h3>
              <p className="text-gray-500">
                {filter === 'unlocked' 
                  ? 'Keep playing to unlock your first achievement!'
                  : 'All achievements unlocked! Amazing work!'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAchievements.map((achievement, index) => {
                const achievementInfo = getAchievementInfo(achievement);
                const IconComponent = achievementInfo.icon;
                const unlocked = isUnlocked(achievement);
                const rarityInfo = getRarityInfo(achievement);
                
                return (
                  <div key={achievement} 
                       className={`relative rounded-xl p-6 border transition-all duration-300 hover:scale-[1.02] ${
                         unlocked 
                           ? 'bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-purple-500/40 shadow-lg shadow-purple-500/10' 
                           : 'bg-gray-800/30 border-gray-700/50 opacity-75'
                       }`}>
                    
              
                    <div className="absolute top-3 right-3">
                      {unlocked ? (
                        <CheckCircle className="w-6 h-6 text-green-400" />
                      ) : (
                        <Lock className="w-6 h-6 text-gray-500" />
                      )}
                    </div>

             
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`p-3 rounded-xl ${unlocked ? achievementInfo.color.replace('text-', 'bg-').replace('-400', '-500/20') : 'bg-gray-700/50'} border ${unlocked ? 'border-' + achievementInfo.color.replace('text-', '').replace('-400', '-500/40') : 'border-gray-600/50'}`}>
                        <IconComponent className={`w-8 h-8 ${unlocked ? achievementInfo.color : 'text-gray-500'}`} />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className={`text-lg font-bold mb-1 ${unlocked ? 'text-white' : 'text-gray-400'}`}>
                          {achievement}
                        </h3>
                        <p className={`text-sm ${unlocked ? 'text-gray-300' : 'text-gray-500'}`}>
                          {achievementInfo.description}
                        </p>
                      </div>
                    </div>

                  
                    <div className="flex items-center justify-between">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${rarityInfo.bg} ${rarityInfo.color} border border-current border-opacity-30`}>
                        {rarityInfo.rarity}
                      </div>
                      
                      {unlocked && (
                        <div className="text-xs text-green-400 font-medium flex items-center gap-1">
                          <Trophy className="w-3 h-3" />
                          Unlocked
                        </div>
                      )}
                    </div>

                  
                    {unlocked && (
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-purple-400/10 to-transparent animate-pulse pointer-events-none" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

   
        <div className="bg-gradient-to-r from-gray-800/50 to-black/50 p-4 border-t border-gray-700/50">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span>Unlocked achievements earn bonus points</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-400" />
                <span>Complete challenges to unlock more</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-purple-400 font-medium">{completionPercentage}% Complete</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AchievementsModal;