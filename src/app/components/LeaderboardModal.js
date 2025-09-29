import React, { useState } from 'react';
import { X, Trophy, Crown, Medal, Award, Star, ChevronUp, ChevronDown, Eye, TrendingUp, Flame } from 'lucide-react';

const LeaderboardModal = ({ isOpen, onClose, leaderboardData, playerRank, playerAddress }) => {
  const [showMore, setShowMore] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  
  if (!isOpen) return null;

  const currentPlayer = leaderboardData.find(player => 
    player.playerAddress.toLowerCase() === playerAddress?.toLowerCase()
  );


  const otherPlayers = leaderboardData.filter(player => 
    player.playerAddress.toLowerCase() !== playerAddress?.toLowerCase()
  );

  const displayCount = showMore ? otherPlayers.length : Math.min(otherPlayers.length, 20);

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Crown className="w-5 h-5 text-yellow-400" />;
      case 2: return <Medal className="w-5 h-5 text-gray-300" />;
      case 3: return <Award className="w-5 h-5 text-orange-400" />;
      default: return <span className="w-5 h-5 flex items-center justify-center text-gray-400 font-bold text-sm">#{rank}</span>;
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const openPlayerModal = (player, rank) => {
    setSelectedPlayer({ ...player, rank });
    setShowPlayerModal(true);
  };

  const closePlayerModal = () => {
    setSelectedPlayer(null);
    setShowPlayerModal(false);
  };


  const CurrentPlayerCard = ({ player, rank }) => (
    <div className="rounded-xl p-6 border-2 border-cyan-400/80 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 shadow-lg shadow-cyan-500/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center">
            {getRankIcon(rank)}
          </div>
          <div>
            <div className="font-bold font-mono text-lg flex items-center gap-3 text-cyan-400">
              {formatAddress(player.playerAddress)}
              <span className="text-sm text-cyan-300 bg-cyan-500/20 px-3 py-1 rounded-full border border-cyan-500/40">
                You
              </span>
            </div>
            <div className="text-sm text-gray-400">
              Rank #{rank}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-yellow-400 font-black text-2xl flex items-center gap-2">
            <Star className="w-6 h-6" />
            {player.score.toLocaleString()}
          </div>
          <div className="text-sm text-gray-400">
            Total Score
          </div>
        </div>
      </div>
      
      {/* Player Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4 border-t border-gray-700/50">
        <div className="text-center">
          <div className="text-white font-bold text-lg">{player.totalSpins.toLocaleString()}</div>
          <div className="text-xs text-gray-400">Total Spins</div>
        </div>
        <div className="text-center">
          <div className="text-green-400 font-bold text-lg">{player.totalWins.toLocaleString()}</div>
          <div className="text-xs text-gray-400">Total Wins</div>
        </div>
        <div className="text-center">
          <div className="text-blue-400 font-bold text-lg">
            {player.totalSpins > 0 ? Math.round((player.totalWins / player.totalSpins) * 100) : 0}%
          </div>
          <div className="text-xs text-gray-400">Win Rate</div>
        </div>
        <div className="text-center">
          <div className="text-purple-400 font-bold text-lg">{player.bestWin.toLocaleString()}</div>
          <div className="text-xs text-gray-400">Best Win</div>
        </div>
        <div className="text-center">
          <div className="text-orange-400 font-bold text-lg">{player.maxWinStreak}</div>
          <div className="text-xs text-gray-400">Max Streak</div>
        </div>
      </div>
      {player.jackpotWins > 0 && (
        <div className="mt-4 flex items-center justify-center">
          <div className="bg-yellow-500/20 border border-yellow-500/40 rounded-lg px-4 py-2 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span className="text-yellow-300 font-bold text-sm">{player.jackpotWins} Jackpot Wins</span>
          </div>
        </div>
      )}
    </div>
  );


  const LeaderboardRow = ({ player, rank, isEven }) => (
    <div className={`flex items-center justify-between p-4 border-b border-gray-700/30 hover:bg-gray-800/30 transition-colors ${isEven ? 'bg-gray-800/10' : ''}`}>

      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex items-center justify-center w-8 h-8">
          {getRankIcon(rank)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-white font-medium truncate">
            {formatAddress(player.playerAddress)}
          </div>
          <div className="text-xs text-gray-500">
            Rank #{rank}
          </div>
        </div>
      </div>


      <div className="flex items-center gap-8">

        <div className="text-center w-20">
          <div className="text-yellow-400 font-bold">
            {player.score.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500">Score</div>
        </div>
        

        <div className="text-center w-16">
          <div className="text-green-400 font-bold">
            {player.totalSpins > 0 ? Math.round((player.totalWins / player.totalSpins) * 100) : 0}%
          </div>
          <div className="text-xs text-gray-500">Win Rate</div>
        </div>

    
        <div className="text-center w-16">
          <div className="text-yellow-300 font-bold">
            {player.jackpotWins}
          </div>
          <div className="text-xs text-gray-500">Jackpots</div>
        </div>

     
        <button
          onClick={() => openPlayerModal(player, rank)}
          className="flex items-center justify-center w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-gray-300 hover:text-white ml-4"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </div>
  );


  const PlayerDetailModal = () => {
    if (!selectedPlayer) return null;

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-60 flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-gray-900/95 to-black/95 rounded-2xl border border-purple-500/40 max-w-2xl w-full backdrop-blur-sm">
          
      
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 p-6 border-b border-purple-500/30 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {getRankIcon(selectedPlayer.rank)}
              <div>
                <h3 className="text-2xl font-bold text-purple-400">Player Details</h3>
                <p className="text-gray-400 font-mono">{formatAddress(selectedPlayer.playerAddress)}</p>
              </div>
            </div>
            <button
              onClick={closePlayerModal}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

         
          <div className="p-6">
          
            <div className="mb-6 text-center">
              <div className="text-yellow-400 font-black text-4xl flex items-center justify-center gap-3 mb-2">
                <Star className="w-8 h-8" />
                {selectedPlayer.score.toLocaleString()}
              </div>
              <div className="text-gray-400">Total Score</div>
              <div className="text-purple-400 font-bold text-lg mt-1">Rank #{selectedPlayer.rank}</div>
            </div>

       
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-gray-800/40 rounded-lg border border-gray-700/50">
                <div className="text-white font-bold text-2xl">{selectedPlayer.totalSpins.toLocaleString()}</div>
                <div className="text-sm text-gray-400">Total Spins</div>
              </div>
              <div className="text-center p-4 bg-gray-800/40 rounded-lg border border-gray-700/50">
                <div className="text-green-400 font-bold text-2xl">{selectedPlayer.totalWins.toLocaleString()}</div>
                <div className="text-sm text-gray-400">Total Wins</div>
              </div>
              <div className="text-center p-4 bg-gray-800/40 rounded-lg border border-gray-700/50">
                <div className="text-blue-400 font-bold text-2xl">
                  {selectedPlayer.totalSpins > 0 ? Math.round((selectedPlayer.totalWins / selectedPlayer.totalSpins) * 100) : 0}%
                </div>
                <div className="text-sm text-gray-400">Win Rate</div>
              </div>
              <div className="text-center p-4 bg-gray-800/40 rounded-lg border border-gray-700/50">
                <div className="text-purple-400 font-bold text-2xl">{selectedPlayer.bestWin.toLocaleString()}</div>
                <div className="text-sm text-gray-400">Best Win</div>
              </div>
              <div className="text-center p-4 bg-gray-800/40 rounded-lg border border-gray-700/50">
                <div className="text-orange-400 font-bold text-2xl">{selectedPlayer.maxWinStreak}</div>
                <div className="text-sm text-gray-400">Max Streak</div>
              </div>
              <div className="text-center p-4 bg-gray-800/40 rounded-lg border border-gray-700/50">
                <div className="text-yellow-400 font-bold text-2xl">{selectedPlayer.jackpotWins}</div>
                <div className="text-sm text-gray-400">Jackpots</div>
              </div>
            </div>

        
            {selectedPlayer.jackpotWins > 0 && (
              <div className="text-center">
                <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/40 rounded-lg px-6 py-3">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  <span className="text-yellow-300 font-bold">
                    {selectedPlayer.jackpotWins} Jackpot Win{selectedPlayer.jackpotWins > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-gray-900/95 to-black/95 rounded-2xl border border-yellow-500/40 max-w-6xl w-full max-h-[90vh] overflow-hidden backdrop-blur-sm">
          
       
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-6 border-b border-yellow-500/30 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-black text-yellow-400 flex items-center gap-3">
                <Trophy className="w-8 h-8" />
                Leaderboard
              </h2>
              <p className="text-gray-400 mt-1">Top players ranked by score</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

       
          <div className="p-6 max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-yellow-500">
            
            {leaderboardData.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-400 mb-2">No Players Yet</h3>
                <p className="text-gray-500">Be the first to join the leaderboard!</p>
              </div>
            ) : (
              <div className="space-y-6">
                
             
                {currentPlayer && playerRank && (
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex items-center justify-center w-10 h-10 bg-cyan-500/20 rounded-full border-2 border-cyan-400/40">
                        <Star className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-cyan-400">Your Performance</h3>
                        <p className="text-sm text-cyan-300">Current Rank: #{playerRank}</p>
                      </div>
                    </div>
                    
                    <CurrentPlayerCard 
                      player={currentPlayer} 
                      rank={playerRank}
                    />
                  </div>
                )}

              
                {currentPlayer && otherPlayers.length > 0 && (
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent"></div>
                    <span className="text-gray-400 text-sm font-medium px-3 py-1 bg-gray-800/50 rounded-full border border-gray-600/30">
                      All Players
                    </span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent"></div>
                  </div>
                )}

           
                {otherPlayers.length > 0 ? (
                  <div>
                    <div className="bg-gray-800/20 rounded-xl border border-gray-700/50 overflow-hidden">
                 
                      <div className="bg-gray-800/40 px-4 py-3 border-b border-gray-700/30">
                        <div className="flex items-center justify-between text-sm font-medium text-gray-400">
                          <div className="flex-1">Player</div>
                          <div className="flex items-center gap-8">

                            <span className="w-8"></span>
                          </div>
                        </div>
                      </div>

                 
                      <div className="max-h-96 overflow-y-auto">
                        {otherPlayers.slice(0, displayCount).map((player, index) => {
                         
                          const actualRank = leaderboardData.findIndex(p => p.playerAddress === player.playerAddress) + 1;
                          
                          return (
                            <LeaderboardRow
                              key={player.playerAddress}
                              player={player}
                              rank={actualRank}
                              isEven={index % 2 === 0}
                            />
                          );
                        })}
                      </div>
                    </div>


                    {otherPlayers.length > 20 && (
                      <div className="text-center">
                        <button
                          onClick={() => setShowMore(!showMore)}
                          className="px-6 py-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 hover:from-yellow-500/30 hover:to-orange-500/30 rounded-xl text-yellow-400 hover:text-yellow-300 border border-yellow-500/40 hover:border-yellow-400/60 transition-all duration-200 flex items-center justify-center gap-2 mx-auto"
                        >
                          {showMore ? (
                            <>
                              <ChevronUp className="w-5 h-5" />
                              Show Less
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-5 h-5" />
                              Show More ({otherPlayers.length - 20} more players)
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
           
                  currentPlayer && (
                    <div className="text-center py-8">
                      <Trophy className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-400">You're currently the only player!</p>
                      <p className="text-gray-500 text-sm">Invite others to compete.</p>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

      
          <div className="bg-gradient-to-r from-gray-800/50 to-black/50 p-4 border-t border-gray-700/50 text-center">
            <p className="text-gray-400 text-sm">
              Rankings update in real-time • Play more to climb the leaderboard!
            </p>
          </div>
        </div>
      </div>


      {showPlayerModal && <PlayerDetailModal />}
    </>
  );
};

export default LeaderboardModal;