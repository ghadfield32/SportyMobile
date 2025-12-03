import { Platform } from "react-native";

const tintColorLight = "#1E90FF";
const tintColorDark = "#1E90FF";

export const Colors = {
  light: {
    text: "#24292F",
    textSecondary: "#57606A",
    buttonText: "#FFFFFF",
    tabIconDefault: "#57606A",
    tabIconSelected: tintColorLight,
    link: "#1E90FF",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F6F8FA",
    backgroundSecondary: "#E6E8EB",
    backgroundTertiary: "#D0D7DE",
    border: "#D0D7DE",
    accent: "#1E90FF",
    success: "#2EA043",
    error: "#DA3633",
    live: "#DA3633",
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#8B949E",
    buttonText: "#FFFFFF",
    tabIconDefault: "#8B949E",
    tabIconSelected: tintColorDark,
    link: "#1E90FF",
    backgroundRoot: "#0D1117",
    backgroundDefault: "#161B22",
    backgroundSecondary: "#1C2128",
    backgroundTertiary: "#2D333B",
    border: "#30363D",
    accent: "#1E90FF",
    success: "#2EA043",
    error: "#DA3633",
    live: "#DA3633",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 56,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
  },
  score: {
    fontSize: 36,
    fontWeight: "700" as const,
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const NBATeams: Record<string, { name: string; abbreviation: string; primaryColor: string; secondaryColor: string; conference: "Eastern" | "Western"; division: string }> = {
  ATL: { name: "Atlanta Hawks", abbreviation: "ATL", primaryColor: "#E03A3E", secondaryColor: "#C1D32F", conference: "Eastern", division: "Southeast" },
  BOS: { name: "Boston Celtics", abbreviation: "BOS", primaryColor: "#007A33", secondaryColor: "#BA9653", conference: "Eastern", division: "Atlantic" },
  BKN: { name: "Brooklyn Nets", abbreviation: "BKN", primaryColor: "#000000", secondaryColor: "#FFFFFF", conference: "Eastern", division: "Atlantic" },
  CHA: { name: "Charlotte Hornets", abbreviation: "CHA", primaryColor: "#1D1160", secondaryColor: "#00788C", conference: "Eastern", division: "Southeast" },
  CHI: { name: "Chicago Bulls", abbreviation: "CHI", primaryColor: "#CE1141", secondaryColor: "#000000", conference: "Eastern", division: "Central" },
  CLE: { name: "Cleveland Cavaliers", abbreviation: "CLE", primaryColor: "#860038", secondaryColor: "#FDBB30", conference: "Eastern", division: "Central" },
  DAL: { name: "Dallas Mavericks", abbreviation: "DAL", primaryColor: "#00538C", secondaryColor: "#002B5E", conference: "Western", division: "Southwest" },
  DEN: { name: "Denver Nuggets", abbreviation: "DEN", primaryColor: "#0E2240", secondaryColor: "#FEC524", conference: "Western", division: "Northwest" },
  DET: { name: "Detroit Pistons", abbreviation: "DET", primaryColor: "#C8102E", secondaryColor: "#1D42BA", conference: "Eastern", division: "Central" },
  GSW: { name: "Golden State Warriors", abbreviation: "GSW", primaryColor: "#1D428A", secondaryColor: "#FFC72C", conference: "Western", division: "Pacific" },
  HOU: { name: "Houston Rockets", abbreviation: "HOU", primaryColor: "#CE1141", secondaryColor: "#000000", conference: "Western", division: "Southwest" },
  IND: { name: "Indiana Pacers", abbreviation: "IND", primaryColor: "#002D62", secondaryColor: "#FDBB30", conference: "Eastern", division: "Central" },
  LAC: { name: "LA Clippers", abbreviation: "LAC", primaryColor: "#C8102E", secondaryColor: "#1D428A", conference: "Western", division: "Pacific" },
  LAL: { name: "Los Angeles Lakers", abbreviation: "LAL", primaryColor: "#552583", secondaryColor: "#FDB927", conference: "Western", division: "Pacific" },
  MEM: { name: "Memphis Grizzlies", abbreviation: "MEM", primaryColor: "#5D76A9", secondaryColor: "#12173F", conference: "Western", division: "Southwest" },
  MIA: { name: "Miami Heat", abbreviation: "MIA", primaryColor: "#98002E", secondaryColor: "#F9A01B", conference: "Eastern", division: "Southeast" },
  MIL: { name: "Milwaukee Bucks", abbreviation: "MIL", primaryColor: "#00471B", secondaryColor: "#EEE1C6", conference: "Eastern", division: "Central" },
  MIN: { name: "Minnesota Timberwolves", abbreviation: "MIN", primaryColor: "#0C2340", secondaryColor: "#236192", conference: "Western", division: "Northwest" },
  NOP: { name: "New Orleans Pelicans", abbreviation: "NOP", primaryColor: "#0C2340", secondaryColor: "#C8102E", conference: "Western", division: "Southwest" },
  NYK: { name: "New York Knicks", abbreviation: "NYK", primaryColor: "#006BB6", secondaryColor: "#F58426", conference: "Eastern", division: "Atlantic" },
  OKC: { name: "Oklahoma City Thunder", abbreviation: "OKC", primaryColor: "#007AC1", secondaryColor: "#EF3B24", conference: "Western", division: "Northwest" },
  ORL: { name: "Orlando Magic", abbreviation: "ORL", primaryColor: "#0077C0", secondaryColor: "#C4CED4", conference: "Eastern", division: "Southeast" },
  PHI: { name: "Philadelphia 76ers", abbreviation: "PHI", primaryColor: "#006BB6", secondaryColor: "#ED174C", conference: "Eastern", division: "Atlantic" },
  PHX: { name: "Phoenix Suns", abbreviation: "PHX", primaryColor: "#1D1160", secondaryColor: "#E56020", conference: "Western", division: "Pacific" },
  POR: { name: "Portland Trail Blazers", abbreviation: "POR", primaryColor: "#E03A3E", secondaryColor: "#000000", conference: "Western", division: "Northwest" },
  SAC: { name: "Sacramento Kings", abbreviation: "SAC", primaryColor: "#5A2D81", secondaryColor: "#63727A", conference: "Western", division: "Pacific" },
  SAS: { name: "San Antonio Spurs", abbreviation: "SAS", primaryColor: "#C4CED4", secondaryColor: "#000000", conference: "Western", division: "Southwest" },
  TOR: { name: "Toronto Raptors", abbreviation: "TOR", primaryColor: "#CE1141", secondaryColor: "#000000", conference: "Eastern", division: "Atlantic" },
  UTA: { name: "Utah Jazz", abbreviation: "UTA", primaryColor: "#002B5C", secondaryColor: "#F9A01B", conference: "Western", division: "Northwest" },
  WAS: { name: "Washington Wizards", abbreviation: "WAS", primaryColor: "#002B5C", secondaryColor: "#E31837", conference: "Eastern", division: "Southeast" },
};
