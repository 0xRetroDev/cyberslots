// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@dirtroad/skale-rng/contracts/RNG.sol";

contract SlotMachine is RNG {
    struct Player {
        uint256 credits;
        bool initialized;
        uint256 totalSpins;
        uint256 totalWins; 
        uint256 score;
        uint256 bestWin;
        uint256 winStreak;
        uint256 maxWinStreak;
        uint256 jackpotWins;
        uint256 lastPlayTime;
        mapping(string => bool) achievements;
    }
    
    struct SpinResult {
        uint8[3] symbols;
        uint256 payout;
        uint256 timestamp;
        uint256 pointsEarned;
        bool isWin; 
    }
    
    struct LeaderboardPlayer {
        address playerAddress;
        uint256 score;
        uint256 totalSpins;
        uint256 totalWins;
        uint256 bestWin;
        uint256 maxWinStreak;
        uint256 jackpotWins;
    }
    
    mapping(address => Player) public players;
    mapping(address => SpinResult[]) public playerHistory;
    address[] public playerAddresses;
    
    uint256 public constant INITIAL_CREDITS = 100;
    uint256 public constant SPIN_COST = 5;
    
    uint256 public totalPlayers;
    uint256 public totalSpins;
    uint256 public totalPayouts;
    
    // Achievement definitions
    string[] public achievements = [
        "First Win",
        "Big Spender", // 100 spins
        "Lucky Streak", // 5 wins in a row
        "High Roller", // 500 spins
        "Jackpot Hunter", // 3 jackpots
        "Diamond Collector", // 10 diamond wins
        "Star Chaser", // 5 star wins
        "Millionaire", // 10000 credits earned
        "Veteran", // 1000 spins
        "Legendary", // 50000 points
        "Triple Star", // Hit triple stars
        "Win Streak Master", // 10 wins in a row
        "Early Bird", // First 10 players
        "Persistent", // Play 10 days
        "Big Winner" // Single win over 200 credits
    ];
    
    event PlayerInitialized(address indexed player, uint256 credits);
    event SpinCompleted(address indexed player, uint8[3] symbols, uint256 payout, uint256 creditsRemaining, uint256 pointsEarned, bool isWin);
    event CreditsAwarded(address indexed player, uint256 amount);
    event AchievementUnlocked(address indexed player, string achievement, uint256 bonusPoints);
    event ScoreUpdated(address indexed player, uint256 newScore, uint256 pointsEarned);
    
    function initializePlayer() external {
        require(!players[msg.sender].initialized, "Player already initialized");
        
        Player storage newPlayer = players[msg.sender];
        newPlayer.credits = INITIAL_CREDITS;
        newPlayer.initialized = true;
        newPlayer.totalSpins = 0;
        newPlayer.totalWins = 0;
        newPlayer.score = 0;
        newPlayer.bestWin = 0;
        newPlayer.winStreak = 0;
        newPlayer.maxWinStreak = 0;
        newPlayer.jackpotWins = 0;
        newPlayer.lastPlayTime = block.timestamp;
        
        playerAddresses.push(msg.sender);
        totalPlayers++;
        
        // Early bird achievement for first 10 players
        if (totalPlayers <= 10) {
            _unlockAchievement(msg.sender, "Early Bird", 500);
        }
        
        emit PlayerInitialized(msg.sender, INITIAL_CREDITS);
    }
    
    function spin() external returns (uint8[3] memory symbols, uint256 payout, uint256 pointsEarned, bool isWin) {
        // Auto-initialize if not initialized
        if (!players[msg.sender].initialized) {
            Player storage newPlayer = players[msg.sender];
            newPlayer.credits = INITIAL_CREDITS;
            newPlayer.initialized = true;
            newPlayer.totalSpins = 0;
            newPlayer.totalWins = 0;
            newPlayer.score = 0;
            newPlayer.bestWin = 0;
            newPlayer.winStreak = 0;
            newPlayer.maxWinStreak = 0;
            newPlayer.jackpotWins = 0;
            newPlayer.lastPlayTime = block.timestamp;
            
            playerAddresses.push(msg.sender);
            totalPlayers++;
            
            if (totalPlayers <= 10) {
                _unlockAchievement(msg.sender, "Early Bird", 500);
            }
            
            emit PlayerInitialized(msg.sender, INITIAL_CREDITS);
        }
        
        require(players[msg.sender].credits >= SPIN_COST, "Insufficient credits");
        
        Player storage player = players[msg.sender];
        
        // Deduct spin cost
        player.credits -= SPIN_COST;
        player.totalSpins++;
        player.lastPlayTime = block.timestamp;
        totalSpins++;
        
        // Generate symbols
        symbols = _generateSymbols();
        payout = _calculatePayout(symbols);
        isWin = _isSignificantWin(symbols, payout);
        
        // Calculate points earned from this spin
        pointsEarned = _calculatePoints(symbols, payout);
        
        // Update player stats
        if (payout > 0) {
            player.credits += payout;
            totalPayouts += payout;
            
            if (payout > player.bestWin) {
                player.bestWin = payout;
            }
        }
        
        // Only count meaningful wins for win tracking
        if (isWin) {
            player.totalWins++;
            player.winStreak++;
            
            if (player.winStreak > player.maxWinStreak) {
                player.maxWinStreak = player.winStreak;
            }
            
            // Check for jackpot
            if (_isJackpot(symbols)) {
                player.jackpotWins++;
            }
        } else {
            player.winStreak = 0;
        }
        
        // Update score
        player.score += pointsEarned;
        
        // Check for achievements
        _checkAchievements(msg.sender, symbols, payout, isWin);
        
        // Store result with win status
        SpinResult memory result = SpinResult({
            symbols: symbols,
            payout: payout,
            timestamp: block.timestamp,
            pointsEarned: pointsEarned,
            isWin: isWin
        });
        
        playerHistory[msg.sender].push(result);
        
        emit SpinCompleted(msg.sender, symbols, payout, player.credits, pointsEarned, isWin);
        emit ScoreUpdated(msg.sender, player.score, pointsEarned);
        
        return (symbols, payout, pointsEarned, isWin);
    }
    
    function _generateSymbols() internal view returns (uint8[3] memory) {
        uint8[3] memory symbols;
        
        for (uint i = 0; i < 3; i++) {
            uint256 randomNum = getNextRandomNumber(i);
            symbols[i] = uint8(randomNum % 8);
        }
        
        return symbols;
    }
    
    function _calculatePayout(uint8[3] memory symbols) internal pure returns (uint256) {
        // Check for three of a kind (JACKPOTS!)
        if (symbols[0] == symbols[1] && symbols[1] == symbols[2]) {
            if (symbols[0] == 7) return 500;       // Triple Star - MEGA WIN!
            if (symbols[0] == 6) return 200;       // Triple Diamond - BIG WIN!
            if (symbols[0] == 5) return 100;       // Triple Money - GREAT WIN!
            if (symbols[0] == 4) return 60;        // Triple Bell
            if (symbols[0] == 3) return 40;        // Triple Grapes  
            if (symbols[0] == 2) return 30;        // Triple Orange
            if (symbols[0] == 1) return 25;        // Triple Lemon
            if (symbols[0] == 0) return 20;        // Triple Cherry
        }
        
        // Special winning patterns
        uint8 starCount = 0;
        uint8 diamondCount = 0;
        for (uint i = 0; i < 3; i++) {
            if (symbols[i] == 7) starCount++;
            if (symbols[i] == 6) diamondCount++;
        }
        
        if (starCount == 2) return 25;           // Two Stars anywhere
        if (diamondCount == 2) return 15;        // Two Diamonds anywhere
        
        // Regular pairs
        if (symbols[0] == symbols[1] || symbols[1] == symbols[2] || symbols[0] == symbols[2]) {
            uint8 maxSymbol = symbols[0];
            if (symbols[1] > maxSymbol) maxSymbol = symbols[1];
            if (symbols[2] > maxSymbol) maxSymbol = symbols[2];
            
            if (maxSymbol >= 6) return 12;         // Diamond/Star pairs
            if (maxSymbol >= 4) return 10;         // Bell/Money pairs  
            return 8;                              // Other pairs
        }
        
        // Near-miss bonuses (PAYOUT BUT NOT WIN)
        for (uint i = 0; i < 2; i++) {
            if (symbols[i] + 1 == symbols[i + 1] || symbols[i] == symbols[i + 1] + 1) {
                return 3;
            }
        }
        
        // High-value symbol bonus (PAYOUT BUT NOT WIN)
        for (uint i = 0; i < 3; i++) {
            if (symbols[i] == 7) return 2;        // Lucky Star consolation
            if (symbols[i] == 6) return 1;        // Diamond consolation  
        }
        
        return 0;
    }
    
    function _isSignificantWin(uint8[3] memory symbols, uint256 payout) internal pure returns (bool) {
        if (payout == 0) return false;
        
        // Three of a kind (jackpots) - always a win
        if (symbols[0] == symbols[1] && symbols[1] == symbols[2]) {
            return true;
        }
        
        // Two stars or two diamonds - significant bonus wins
        uint8 starCount = 0;
        uint8 diamondCount = 0;
        for (uint i = 0; i < 3; i++) {
            if (symbols[i] == 7) starCount++;
            if (symbols[i] == 6) diamondCount++;
        }
        
        if (starCount == 2 || diamondCount == 2) {
            return true;
        }
        
        // Any pairs - meaningful wins
        if (symbols[0] == symbols[1] || symbols[1] == symbols[2] || symbols[0] == symbols[2]) {
            return true;
        }
        
        // Everything else (near-miss, single symbols) - not counted as wins
        return false;
    }
    
    function _calculatePoints(uint8[3] memory symbols, uint256 payout) internal pure returns (uint256) {
        uint256 points = 0;
        
        // Base points for spinning
        points += 1;
        
        // Points based on payout (1 point per credit won)
        points += payout;
        
        // Bonus points for special combinations
        if (_isJackpot(symbols)) {
            if (symbols[0] == 7) points += 1000; // Triple Star bonus
            else if (symbols[0] == 6) points += 500; // Triple Diamond bonus
            else points += 200; // Other jackpots
        }
        
        // Two of high-value symbols
        uint8 starCount = 0;
        uint8 diamondCount = 0;
        for (uint i = 0; i < 3; i++) {
            if (symbols[i] == 7) starCount++;
            if (symbols[i] == 6) diamondCount++;
        }
        
        if (starCount == 2) points += 100;
        if (diamondCount == 2) points += 50;
        
        // Single high-value symbols
        if (starCount >= 1) points += 10;
        if (diamondCount >= 1) points += 5;
        
        return points;
    }
    
    function _isJackpot(uint8[3] memory symbols) internal pure returns (bool) {
        return symbols[0] == symbols[1] && symbols[1] == symbols[2];
    }
    
    function _checkAchievements(address player, uint8[3] memory symbols, uint256 payout, bool isWin) internal {
        Player storage p = players[player];
        
        // First Win
        if (isWin && p.totalWins == 1 && !p.achievements["First Win"]) {
            _unlockAchievement(player, "First Win", 100);
        }
        
        // Big Spender (100 spins)
        if (p.totalSpins >= 100 && !p.achievements["Big Spender"]) {
            _unlockAchievement(player, "Big Spender", 500);
        }
        
        // High Roller (500 spins)
        if (p.totalSpins >= 500 && !p.achievements["High Roller"]) {
            _unlockAchievement(player, "High Roller", 1000);
        }
        
        // Veteran (1000 spins)
        if (p.totalSpins >= 1000 && !p.achievements["Veteran"]) {
            _unlockAchievement(player, "Veteran", 2000);
        }
        
        // Lucky Streak (5 meaningful wins in a row)
        if (p.winStreak >= 5 && !p.achievements["Lucky Streak"]) {
            _unlockAchievement(player, "Lucky Streak", 500);
        }
        
        // Win Streak Master (10 meaningful wins in a row)
        if (p.winStreak >= 10 && !p.achievements["Win Streak Master"]) {
            _unlockAchievement(player, "Win Streak Master", 1500);
        }
        
        // Jackpot Hunter (3 jackpots)
        if (p.jackpotWins >= 3 && !p.achievements["Jackpot Hunter"]) {
            _unlockAchievement(player, "Jackpot Hunter", 1000);
        }
        
        // Triple Star
        if (_isJackpot(symbols) && symbols[0] == 7 && !p.achievements["Triple Star"]) {
            _unlockAchievement(player, "Triple Star", 2000);
        }
        
        // Big Winner (single win over 200)
        if (payout >= 200 && !p.achievements["Big Winner"]) {
            _unlockAchievement(player, "Big Winner", 800);
        }
        
        // Legendary (50000 points)
        if (p.score >= 50000 && !p.achievements["Legendary"]) {
            _unlockAchievement(player, "Legendary", 5000);
        }
        
        // Diamond Collector
        if (symbols[0] == 6 || symbols[1] == 6 || symbols[2] == 6) {
            if (payout > 0 && p.score >= 5000 && !p.achievements["Diamond Collector"]) {
                _unlockAchievement(player, "Diamond Collector", 300);
            }
        }
        
        // Star Chaser
        if (symbols[0] == 7 || symbols[1] == 7 || symbols[2] == 7) {
            if (payout > 0 && p.score >= 3000 && !p.achievements["Star Chaser"]) {
                _unlockAchievement(player, "Star Chaser", 400);
            }
        }
    }
    
    function _unlockAchievement(address player, string memory achievement, uint256 bonusPoints) internal {
        Player storage p = players[player];
        if (!p.achievements[achievement]) {
            p.achievements[achievement] = true;
            p.score += bonusPoints;
            emit AchievementUnlocked(player, achievement, bonusPoints);
        }
    }
    
    function getLeaderboard(uint256 limit) external view returns (LeaderboardPlayer[] memory) {
        require(limit > 0 && limit <= 100, "Invalid limit");
        
        uint256 actualLimit = limit > totalPlayers ? totalPlayers : limit;
        LeaderboardPlayer[] memory leaderboard = new LeaderboardPlayer[](actualLimit);
        
        address[] memory sortedAddresses = new address[](totalPlayers);
        uint256[] memory scores = new uint256[](totalPlayers);
        
        // Copy addresses and scores
        for (uint256 i = 0; i < totalPlayers; i++) {
            sortedAddresses[i] = playerAddresses[i];
            scores[i] = players[playerAddresses[i]].score;
        }
        
        // Bubble sort by score (descending)
        for (uint256 i = 0; i < totalPlayers - 1; i++) {
            for (uint256 j = 0; j < totalPlayers - i - 1; j++) {
                if (scores[j] < scores[j + 1]) {
                    // Swap scores
                    uint256 tempScore = scores[j];
                    scores[j] = scores[j + 1];
                    scores[j + 1] = tempScore;
                    
                    // Swap addresses
                    address tempAddr = sortedAddresses[j];
                    sortedAddresses[j] = sortedAddresses[j + 1];
                    sortedAddresses[j + 1] = tempAddr;
                }
            }
        }
        
        // Build leaderboard
        for (uint256 i = 0; i < actualLimit; i++) {
            address addr = sortedAddresses[i];
            Player storage p = players[addr];
            
            leaderboard[i] = LeaderboardPlayer({
                playerAddress: addr,
                score: p.score,
                totalSpins: p.totalSpins,
                totalWins: p.totalWins,
                bestWin: p.bestWin,
                maxWinStreak: p.maxWinStreak,
                jackpotWins: p.jackpotWins
            });
        }
        
        return leaderboard;
    }
    
    function getPlayerRank(address playerAddress) external view returns (uint256 rank) {
        require(players[playerAddress].initialized, "Player not initialized");
        
        uint256 playerScore = players[playerAddress].score;
        rank = 1;
        
        for (uint256 i = 0; i < totalPlayers; i++) {
            if (players[playerAddresses[i]].score > playerScore) {
                rank++;
            }
        }
        
        return rank;
    }
    
    function getPlayerInfo(address playerAddress) external view returns (
        uint256 credits,
        bool initialized,
        uint256 totalSpins,
        uint256 totalWins,
        uint256 score,
        uint256 bestWin,
        uint256 winStreak,
        uint256 maxWinStreak,
        uint256 jackpotWins
    ) {
        Player storage player = players[playerAddress];
        return (
            player.credits, 
            player.initialized, 
            player.totalSpins, 
            player.totalWins,
            player.score,
            player.bestWin,
            player.winStreak,
            player.maxWinStreak,
            player.jackpotWins
        );
    }
    
    function getPlayerAchievements(address playerAddress) external view returns (string[] memory unlockedAchievements) {
        require(players[playerAddress].initialized, "Player not initialized");
        
        // Count unlocked achievements
        uint256 count = 0;
        for (uint256 i = 0; i < achievements.length; i++) {
            if (players[playerAddress].achievements[achievements[i]]) {
                count++;
            }
        }
        
        // Build array of unlocked achievements
        unlockedAchievements = new string[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < achievements.length; i++) {
            if (players[playerAddress].achievements[achievements[i]]) {
                unlockedAchievements[index] = achievements[i];
                index++;
            }
        }
        
        return unlockedAchievements;
    }
    
    function getPlayerHistory(address playerAddress) external view returns (SpinResult[] memory) {
        return playerHistory[playerAddress];
    }
    
    function addCredits(address playerAddress, uint256 amount) external {
        require(playerAddress != address(0), "Invalid address");
        
        if (!players[playerAddress].initialized) {
            Player storage newPlayer = players[playerAddress];
            newPlayer.credits = INITIAL_CREDITS + amount;
            newPlayer.initialized = true;
            newPlayer.totalSpins = 0;
            newPlayer.totalWins = 0;
            newPlayer.score = 0;
            newPlayer.bestWin = 0;
            newPlayer.winStreak = 0;
            newPlayer.maxWinStreak = 0;
            newPlayer.jackpotWins = 0;
            newPlayer.lastPlayTime = block.timestamp;
            
            playerAddresses.push(playerAddress);
            totalPlayers++;
            emit PlayerInitialized(playerAddress, INITIAL_CREDITS + amount);
        } else {
            players[playerAddress].credits += amount;
        }
        
        emit CreditsAwarded(playerAddress, amount);
    }
    
    function getSymbolName(uint8 symbolId) external pure returns (string memory) {
        string[8] memory symbolNames = [
            "Cherry", "Lemon", "Orange", "Grapes", 
            "Bell", "Money", "Diamond", "Star"
        ];
        
        require(symbolId < 8, "Invalid symbol ID");
        return symbolNames[symbolId];
    }
    
    function getStats() external view returns (
        uint256 _totalPlayers,
        uint256 _totalSpins,
        uint256 _totalPayouts,
        uint256 spinCost,
        uint256 initialCredits
    ) {
        return (totalPlayers, totalSpins, totalPayouts, SPIN_COST, INITIAL_CREDITS);
    }
    
    function getAllAchievements() external view returns (string[] memory) {
        return achievements;
    }
}