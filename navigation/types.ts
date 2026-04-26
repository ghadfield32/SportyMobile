export type SharedDetailParams = {
  TeamDetail: { teamId: string };
  PlayerDetail: { playerId: string };
};

export type ScoresStackParamList = {
  Scores: undefined;
  GameDetail: { gameId: string };
} & SharedDetailParams;

export type StandingsStackParamList = {
  Standings: undefined;
  BacktestAnalysis: undefined;
} & SharedDetailParams;

export type TeamsStackParamList = {
  Teams: undefined;
} & SharedDetailParams;

export type SettingsStackParamList = {
  Settings: undefined;
};

export type MainTabParamList = {
  ScoresTab: undefined;
  StandingsTab: undefined;
  TeamsTab: undefined;
  SettingsTab: undefined;
};
