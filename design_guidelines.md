# NBA Scores & News App - Design Guidelines

## Architecture Decisions

### Authentication
**No Authentication Required**
- App is content-consumption focused with public NBA data
- Include Profile/Settings screen with:
  - User avatar (generate 1 preset NBA-themed avatar - basketball silhouette)
  - Display name field
  - Preferences: favorite teams (multi-select), notification settings, theme toggle
  - Default dark mode enabled

### Navigation Structure
**Tab Navigation (4 tabs + FAB)**
- **Tab 1 - Scores**: Live and upcoming games grid
- **Tab 2 - Standings**: League standings table
- **Tab 3 - Teams**: Team directory grid
- **Tab 4 - Profile**: Settings and preferences
- **Floating Action Button**: Quick access to search (players/teams)

### Screen Specifications

#### 1. Scores Screen (Home)
- **Purpose**: Primary game tracking hub
- **Header**: Transparent, fixed position
  - Left: App logo/wordmark
  - Right: Notification bell icon
  - Date selector (horizontal scrollable pill buttons for +/- 3 days)
- **Layout**: 
  - Scrollable list of game cards
  - Top safe inset: headerHeight + Spacing.xl
  - Bottom safe inset: tabBarHeight + Spacing.xl
  - Pull-to-refresh enabled
- **Game Card Components**:
  - Team logos (40x40pt)
  - Team abbreviations + records
  - Live score (large, bold) or game time
  - Game status badge (Live, Final, Scheduled)
  - Progress indicator for live games (quarter + time remaining)
  - Apply winning team's primary color as subtle left border accent (4pt width)

#### 2. Game Detail Screen
- **Purpose**: Deep-dive into single game stats
- **Navigation**: Pushed from Scores screen
- **Header**: Default with back button, share icon right
- **Layout**: Scrollable content
  - Hero section: Team matchup with current/final score
  - Tab switcher: Overview | Box Score | Play-by-Play
  - Quarter-by-quarter scoring table
  - Top performers cards (points/rebounds/assists leaders)
  - Team stats comparison bars
  - Top safe inset: Spacing.xl (opaque header)
  - Bottom safe inset: insets.bottom + Spacing.xl

#### 3. Standings Screen
- **Header**: Transparent
  - Title: "Standings"
  - Right: Filter icon (Conference/Division toggle)
- **Layout**: Scrollable table
  - Conference section headers (Eastern/Western)
  - Rows: Rank | Team Logo | Team Name | W-L | PCT | GB
  - Playoff line separator (top 6/play-in zone visualization)
  - Top safe inset: headerHeight + Spacing.xl
  - Bottom safe inset: tabBarHeight + Spacing.xl

#### 4. Teams Screen
- **Header**: Transparent with search bar
- **Layout**: Grid (2 columns)
  - Team cards with team logo + name
  - Cards use team primary color as background
  - Top safe inset: headerHeight + Spacing.xl
  - Bottom safe inset: tabBarHeight + Spacing.xl

#### 5. Team Detail Screen
- **Navigation**: Pushed from Teams screen or game cards
- **Header**: Default with back button, favorite star icon right
- **Layout**: Scrollable
  - Hero banner with team colors gradient
  - Tab switcher: Roster | Schedule | Stats
  - Top safe inset: Spacing.xl
  - Bottom safe inset: insets.bottom + Spacing.xl

#### 6. Player Profile Screen
- **Navigation**: Pushed from Team Detail or search
- **Header**: Default with back button
- **Layout**: Scrollable
  - Player headshot placeholder (circular, 120x120pt)
  - Name, number, position
  - Season stats grid (PPG, RPG, APG, FG%)
  - Career highlights section
  - Top safe inset: Spacing.xl
  - Bottom safe inset: insets.bottom + Spacing.xl

#### 7. Profile/Settings Screen
- **Header**: Transparent
  - Title: "Profile"
- **Layout**: Scrollable form
  - User avatar (editable)
  - Display name field
  - Favorite Teams section (multi-select chips with team logos)
  - Preferences toggles
  - App info (version, privacy policy, terms)
  - Top safe inset: headerHeight + Spacing.xl
  - Bottom safe inset: tabBarHeight + Spacing.xl

#### 8. Search Modal
- **Navigation**: Triggered by FAB
- **Layout**: Native modal (full screen)
  - Search bar in header
  - Recent searches
  - Results list (Teams and Players sections)

## Design System

### Color Palette
**Dark Mode Primary** (TheScore-inspired):
- Background Primary: #0D1117
- Background Secondary: #161B22
- Surface: #1C2128
- Surface Elevated: #2D333B
- Text Primary: #FFFFFF
- Text Secondary: #8B949E
- Accent: #1E90FF (live game indicator)
- Success: #2EA043 (wins)
- Error: #DA3633 (losses)
- Border: #30363D

**Light Mode** (secondary):
- Background: #FFFFFF
- Surface: #F6F8FA
- Text: #24292F

**Team Colors**: Dynamically apply official NBA team primary colors for accents, borders, and theming

### Typography
- **Headlines**: SF Pro Display, Bold, 28-32pt
- **Scores (Live)**: SF Pro Display, Bold, 36pt
- **Body Text**: SF Pro Text, Regular, 15-17pt
- **Captions**: SF Pro Text, Regular, 13pt
- **Tab Labels**: SF Pro Text, Medium, 11pt

### Visual Design
- **Icons**: Feather icons from @expo/vector-icons, 20-24pt
- **Cards**: 
  - Background: Surface color
  - Border radius: 12pt
  - Padding: Spacing.lg (16pt)
  - NO drop shadows (flat design)
  - Pressed state: Reduce opacity to 0.7
- **FAB** (Search button):
  - 56x56pt circle
  - Background: Accent color
  - Icon: Search (Feather)
  - Position: Bottom-right, 16pt from edges
  - Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- **Status Badges**:
  - Pill shape (fully rounded)
  - LIVE: Red background (#DA3633)
  - FINAL: Text secondary
  - Upcoming: Text with border
- **Lists**: Divider lines using Border color, 1pt thickness

### Assets Required
1. **NBA Team Logos** (30 teams): Official PNG logos, 512x512px minimum
2. **App Icon**: Basketball-themed icon matching dark aesthetic
3. **User Avatar Preset**: Basketball silhouette or court illustration
4. **Placeholder Player Headshot**: Generic player silhouette in team colors

### Spacing Scale
- xs: 4pt
- sm: 8pt
- md: 12pt
- lg: 16pt
- xl: 24pt
- xxl: 32pt

### Interaction Design
- All touchable elements: 0.7 opacity on press
- Pull-to-refresh: Standard iOS/Android refresh control
- Tab transitions: Instant (no animation)
- Screen transitions: Default stack push/pop
- Live score updates: Subtle pulse animation on score change