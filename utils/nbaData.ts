import { NBATeams } from "@/constants/theme";

export interface Team {
  id: string;
  name: string;
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
  conference: "Eastern" | "Western";
  division: string;
  wins: number;
  losses: number;
  winPct: number;
  gamesBack: number;
  streak: string;
  lastTen: string;
}

export interface Player {
  id: string;
  name: string;
  number: string;
  position: string;
  height: string;
  weight: string;
  teamId: string;
  ppg: number;
  rpg: number;
  apg: number;
  fgPct: number;
  threePct: number;
  ftPct: number;
}

export interface Game {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  status: "scheduled" | "live" | "final";
  quarter: number;
  timeRemaining: string;
  startTime: string;
  date: string;
  homeQuarterScores: number[];
  awayQuarterScores: number[];
}

export interface TopPerformer {
  playerId: string;
  playerName: string;
  teamId: string;
  points: number;
  rebounds: number;
  assists: number;
}

const generateTeams = (): Team[] => {
  const standings: Record<string, { wins: number; losses: number }> = {
    BOS: { wins: 24, losses: 6 },
    CLE: { wins: 23, losses: 7 },
    NYK: { wins: 20, losses: 10 },
    MIL: { wins: 18, losses: 11 },
    ORL: { wins: 18, losses: 12 },
    MIA: { wins: 16, losses: 13 },
    IND: { wins: 15, losses: 15 },
    ATL: { wins: 14, losses: 16 },
    CHI: { wins: 13, losses: 17 },
    PHI: { wins: 12, losses: 17 },
    BKN: { wins: 11, losses: 18 },
    TOR: { wins: 10, losses: 20 },
    DET: { wins: 9, losses: 21 },
    CHA: { wins: 7, losses: 22 },
    WAS: { wins: 5, losses: 24 },
    OKC: { wins: 25, losses: 5 },
    MEM: { wins: 22, losses: 9 },
    HOU: { wins: 21, losses: 9 },
    DAL: { wins: 19, losses: 11 },
    DEN: { wins: 18, losses: 11 },
    LAC: { wins: 17, losses: 12 },
    MIN: { wins: 17, losses: 13 },
    LAL: { wins: 16, losses: 13 },
    GSW: { wins: 15, losses: 14 },
    SAS: { wins: 15, losses: 15 },
    PHX: { wins: 14, losses: 15 },
    SAC: { wins: 13, losses: 17 },
    POR: { wins: 10, losses: 19 },
    UTA: { wins: 7, losses: 22 },
    NOP: { wins: 5, losses: 25 },
  };

  const streaks: Record<string, string> = {
    BOS: "W5", CLE: "W3", NYK: "W2", MIL: "L1", ORL: "W1",
    MIA: "W2", IND: "L2", ATL: "L1", CHI: "W1", PHI: "L3",
    BKN: "L2", TOR: "L4", DET: "W1", CHA: "L5", WAS: "L6",
    OKC: "W8", MEM: "W4", HOU: "W3", DAL: "W1", DEN: "L1",
    LAC: "W2", MIN: "L2", LAL: "W1", GSW: "L1", SAS: "W2",
    PHX: "L3", SAC: "L1", POR: "L2", UTA: "L4", NOP: "L7",
  };

  const lastTen: Record<string, string> = {
    BOS: "8-2", CLE: "7-3", NYK: "7-3", MIL: "6-4", ORL: "6-4",
    MIA: "5-5", IND: "4-6", ATL: "4-6", CHI: "5-5", PHI: "3-7",
    BKN: "4-6", TOR: "3-7", DET: "4-6", CHA: "2-8", WAS: "1-9",
    OKC: "9-1", MEM: "8-2", HOU: "7-3", DAL: "6-4", DEN: "6-4",
    LAC: "5-5", MIN: "5-5", LAL: "6-4", GSW: "4-6", SAS: "5-5",
    PHX: "3-7", SAC: "4-6", POR: "3-7", UTA: "2-8", NOP: "1-9",
  };

  return Object.entries(NBATeams).map(([id, team]) => {
    const record = standings[id] || { wins: 15, losses: 15 };
    const winPct = record.wins / (record.wins + record.losses);
    
    const conferenceTeams = Object.entries(NBATeams)
      .filter(([_, t]) => t.conference === team.conference)
      .map(([tid]) => standings[tid] || { wins: 15, losses: 15 });
    
    const sortedTeams = conferenceTeams.sort((a, b) => {
      const pctA = a.wins / (a.wins + a.losses);
      const pctB = b.wins / (b.wins + b.losses);
      return pctB - pctA;
    });

    const topTeam = sortedTeams[0];
    const topWinPct = topTeam.wins / (topTeam.wins + topTeam.losses);
    const gamesBack = ((topWinPct - winPct) * (record.wins + record.losses)) / 2;

    return {
      id,
      ...team,
      wins: record.wins,
      losses: record.losses,
      winPct: Math.round(winPct * 1000) / 1000,
      gamesBack: Math.round(gamesBack * 10) / 10,
      streak: streaks[id] || "W1",
      lastTen: lastTen[id] || "5-5",
    };
  });
};

const generatePlayers = (): Player[] => {
  const playerData = [
    { id: "1", name: "Jayson Tatum", number: "0", position: "SF", height: "6-8", weight: "210", teamId: "BOS", ppg: 27.2, rpg: 8.3, apg: 4.8, fgPct: 47.1, threePct: 38.2, ftPct: 83.5 },
    { id: "2", name: "Jaylen Brown", number: "7", position: "SG", height: "6-6", weight: "223", teamId: "BOS", ppg: 23.1, rpg: 5.8, apg: 3.6, fgPct: 49.2, threePct: 36.8, ftPct: 71.2 },
    { id: "3", name: "Donovan Mitchell", number: "45", position: "SG", height: "6-1", weight: "215", teamId: "CLE", ppg: 24.8, rpg: 4.2, apg: 5.1, fgPct: 46.5, threePct: 37.9, ftPct: 86.2 },
    { id: "4", name: "Evan Mobley", number: "4", position: "C", height: "7-0", weight: "215", teamId: "CLE", ppg: 18.2, rpg: 9.4, apg: 3.2, fgPct: 57.8, threePct: 35.1, ftPct: 72.4 },
    { id: "5", name: "Jalen Brunson", number: "11", position: "PG", height: "6-2", weight: "190", teamId: "NYK", ppg: 26.3, rpg: 3.5, apg: 7.2, fgPct: 48.1, threePct: 39.4, ftPct: 84.7 },
    { id: "6", name: "Karl-Anthony Towns", number: "32", position: "C", height: "7-0", weight: "248", teamId: "NYK", ppg: 25.1, rpg: 13.8, apg: 3.1, fgPct: 54.2, threePct: 42.1, ftPct: 85.3 },
    { id: "7", name: "Giannis Antetokounmpo", number: "34", position: "PF", height: "6-11", weight: "243", teamId: "MIL", ppg: 31.2, rpg: 11.8, apg: 6.4, fgPct: 61.4, threePct: 26.8, ftPct: 65.2 },
    { id: "8", name: "Damian Lillard", number: "0", position: "PG", height: "6-2", weight: "195", teamId: "MIL", ppg: 25.8, rpg: 4.1, apg: 7.8, fgPct: 43.2, threePct: 35.6, ftPct: 91.8 },
    { id: "9", name: "Shai Gilgeous-Alexander", number: "2", position: "PG", height: "6-6", weight: "195", teamId: "OKC", ppg: 31.8, rpg: 5.5, apg: 6.2, fgPct: 53.5, threePct: 35.4, ftPct: 87.4 },
    { id: "10", name: "Chet Holmgren", number: "7", position: "C", height: "7-1", weight: "208", teamId: "OKC", ppg: 16.5, rpg: 8.2, apg: 2.4, fgPct: 53.2, threePct: 36.8, ftPct: 79.6 },
    { id: "11", name: "Ja Morant", number: "12", position: "PG", height: "6-3", weight: "174", teamId: "MEM", ppg: 22.4, rpg: 4.8, apg: 8.1, fgPct: 45.8, threePct: 31.2, ftPct: 75.8 },
    { id: "12", name: "Jaren Jackson Jr.", number: "13", position: "PF", height: "6-11", weight: "242", teamId: "MEM", ppg: 21.8, rpg: 6.2, apg: 1.8, fgPct: 48.5, threePct: 33.4, ftPct: 78.2 },
    { id: "13", name: "LeBron James", number: "23", position: "SF", height: "6-9", weight: "250", teamId: "LAL", ppg: 23.8, rpg: 7.2, apg: 8.8, fgPct: 52.4, threePct: 40.2, ftPct: 75.4 },
    { id: "14", name: "Anthony Davis", number: "3", position: "PF", height: "6-10", weight: "253", teamId: "LAL", ppg: 25.6, rpg: 12.4, apg: 3.2, fgPct: 55.8, threePct: 28.4, ftPct: 81.6 },
    { id: "15", name: "Stephen Curry", number: "30", position: "PG", height: "6-2", weight: "185", teamId: "GSW", ppg: 22.8, rpg: 4.8, apg: 6.4, fgPct: 45.2, threePct: 40.8, ftPct: 92.4 },
    { id: "16", name: "Luka Doncic", number: "77", position: "PG", height: "6-7", weight: "230", teamId: "DAL", ppg: 28.4, rpg: 8.2, apg: 8.8, fgPct: 46.8, threePct: 34.2, ftPct: 78.6 },
    { id: "17", name: "Jimmy Butler", number: "22", position: "SF", height: "6-7", weight: "230", teamId: "MIA", ppg: 20.8, rpg: 5.8, apg: 5.2, fgPct: 49.8, threePct: 36.4, ftPct: 86.8 },
    { id: "18", name: "Bam Adebayo", number: "13", position: "C", height: "6-9", weight: "255", teamId: "MIA", ppg: 19.4, rpg: 10.2, apg: 4.8, fgPct: 52.4, threePct: 24.2, ftPct: 72.6 },
    { id: "19", name: "Joel Embiid", number: "21", position: "C", height: "7-0", weight: "280", teamId: "PHI", ppg: 27.8, rpg: 8.6, apg: 3.8, fgPct: 52.8, threePct: 38.6, ftPct: 88.2 },
    { id: "20", name: "Tyrese Maxey", number: "0", position: "PG", height: "6-2", weight: "200", teamId: "PHI", ppg: 26.4, rpg: 3.8, apg: 6.2, fgPct: 45.8, threePct: 37.2, ftPct: 86.4 },
  ];
  return playerData;
};

const getDateString = (daysFromToday: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split("T")[0];
};

const generateGames = (): Game[] => {
  const games: Game[] = [
    {
      id: "1",
      homeTeamId: "BOS",
      awayTeamId: "CLE",
      homeScore: 112,
      awayScore: 108,
      status: "live",
      quarter: 4,
      timeRemaining: "3:24",
      startTime: "7:30 PM",
      date: getDateString(0),
      homeQuarterScores: [28, 32, 26, 26],
      awayQuarterScores: [30, 25, 28, 25],
    },
    {
      id: "2",
      homeTeamId: "NYK",
      awayTeamId: "MIL",
      homeScore: 98,
      awayScore: 102,
      status: "live",
      quarter: 3,
      timeRemaining: "8:15",
      startTime: "7:00 PM",
      date: getDateString(0),
      homeQuarterScores: [24, 28, 46],
      awayQuarterScores: [32, 26, 44],
    },
    {
      id: "3",
      homeTeamId: "LAL",
      awayTeamId: "GSW",
      homeScore: 0,
      awayScore: 0,
      status: "scheduled",
      quarter: 0,
      timeRemaining: "",
      startTime: "10:00 PM",
      date: getDateString(0),
      homeQuarterScores: [],
      awayQuarterScores: [],
    },
    {
      id: "4",
      homeTeamId: "MIA",
      awayTeamId: "PHI",
      homeScore: 118,
      awayScore: 105,
      status: "final",
      quarter: 4,
      timeRemaining: "",
      startTime: "7:30 PM",
      date: getDateString(0),
      homeQuarterScores: [32, 28, 30, 28],
      awayQuarterScores: [25, 28, 26, 26],
    },
    {
      id: "5",
      homeTeamId: "OKC",
      awayTeamId: "DAL",
      homeScore: 124,
      awayScore: 118,
      status: "final",
      quarter: 4,
      timeRemaining: "",
      startTime: "8:00 PM",
      date: getDateString(0),
      homeQuarterScores: [30, 32, 28, 34],
      awayQuarterScores: [28, 30, 32, 28],
    },
    {
      id: "6",
      homeTeamId: "DEN",
      awayTeamId: "MIN",
      homeScore: 0,
      awayScore: 0,
      status: "scheduled",
      quarter: 0,
      timeRemaining: "",
      startTime: "9:00 PM",
      date: getDateString(0),
      homeQuarterScores: [],
      awayQuarterScores: [],
    },
    {
      id: "7",
      homeTeamId: "PHX",
      awayTeamId: "LAC",
      homeScore: 0,
      awayScore: 0,
      status: "scheduled",
      quarter: 0,
      timeRemaining: "",
      startTime: "9:30 PM",
      date: getDateString(0),
      homeQuarterScores: [],
      awayQuarterScores: [],
    },
    {
      id: "8",
      homeTeamId: "MEM",
      awayTeamId: "HOU",
      homeScore: 0,
      awayScore: 0,
      status: "scheduled",
      quarter: 0,
      timeRemaining: "",
      startTime: "8:00 PM",
      date: getDateString(1),
      homeQuarterScores: [],
      awayQuarterScores: [],
    },
    {
      id: "9",
      homeTeamId: "ATL",
      awayTeamId: "CHI",
      homeScore: 0,
      awayScore: 0,
      status: "scheduled",
      quarter: 0,
      timeRemaining: "",
      startTime: "7:30 PM",
      date: getDateString(1),
      homeQuarterScores: [],
      awayQuarterScores: [],
    },
    {
      id: "10",
      homeTeamId: "BKN",
      awayTeamId: "TOR",
      homeScore: 0,
      awayScore: 0,
      status: "scheduled",
      quarter: 0,
      timeRemaining: "",
      startTime: "7:30 PM",
      date: getDateString(1),
      homeQuarterScores: [],
      awayQuarterScores: [],
    },
    {
      id: "11",
      homeTeamId: "SAS",
      awayTeamId: "SAC",
      homeScore: 108,
      awayScore: 112,
      status: "final",
      quarter: 4,
      timeRemaining: "",
      startTime: "8:30 PM",
      date: getDateString(-1),
      homeQuarterScores: [26, 28, 28, 26],
      awayQuarterScores: [28, 30, 26, 28],
    },
    {
      id: "12",
      homeTeamId: "POR",
      awayTeamId: "UTA",
      homeScore: 98,
      awayScore: 92,
      status: "final",
      quarter: 4,
      timeRemaining: "",
      startTime: "10:00 PM",
      date: getDateString(-1),
      homeQuarterScores: [24, 26, 24, 24],
      awayQuarterScores: [22, 24, 22, 24],
    },
  ];
  return games;
};

export const teams = generateTeams();
export const players = generatePlayers();
export const games = generateGames();

export const getTeamById = (id: string): Team | undefined => {
  return teams.find((team) => team.id === id);
};

export const getPlayerById = (id: string): Player | undefined => {
  return players.find((player) => player.id === id);
};

export const getPlayersByTeam = (teamId: string): Player[] => {
  return players.filter((player) => player.teamId === teamId);
};

export const getGameById = (id: string): Game | undefined => {
  return games.find((game) => game.id === id);
};

export const getGamesByDate = (date: string): Game[] => {
  return games.filter((game) => game.date === date);
};

export const getTeamsByConference = (conference: "Eastern" | "Western"): Team[] => {
  return teams
    .filter((team) => team.conference === conference)
    .sort((a, b) => b.winPct - a.winPct);
};

export const getUpcomingDates = (): { date: string; label: string }[] => {
  const dates = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  for (let i = -3; i <= 3; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];
    
    let label = "";
    if (i === 0) {
      label = "Today";
    } else if (i === -1) {
      label = "Yesterday";
    } else if (i === 1) {
      label = "Tomorrow";
    } else {
      label = `${dayNames[date.getDay()]} ${monthNames[date.getMonth()]} ${date.getDate()}`;
    }
    
    dates.push({ date: dateStr, label });
  }
  
  return dates;
};

export const getTopPerformers = (gameId: string): TopPerformer[] => {
  const game = getGameById(gameId);
  if (!game) return [];

  const homePlayers = getPlayersByTeam(game.homeTeamId);
  const awayPlayers = getPlayersByTeam(game.awayTeamId);
  const allPlayers = [...homePlayers, ...awayPlayers];

  if (allPlayers.length === 0) {
    return [
      { playerId: "mock1", playerName: "Player A", teamId: game.homeTeamId, points: 28, rebounds: 8, assists: 5 },
      { playerId: "mock2", playerName: "Player B", teamId: game.awayTeamId, points: 24, rebounds: 6, assists: 8 },
      { playerId: "mock3", playerName: "Player C", teamId: game.homeTeamId, points: 22, rebounds: 12, assists: 3 },
    ];
  }

  return allPlayers
    .slice(0, 3)
    .map((player) => ({
      playerId: player.id,
      playerName: player.name,
      teamId: player.teamId,
      points: Math.round(player.ppg + (Math.random() * 10 - 5)),
      rebounds: Math.round(player.rpg + (Math.random() * 4 - 2)),
      assists: Math.round(player.apg + (Math.random() * 3 - 1.5)),
    }));
};
