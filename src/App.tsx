import React, { useEffect } from 'react';
import { useGame } from './context/GameContext';
import { BackgroundParticles } from './components/BackgroundParticles';
import { BackgroundVideo } from './components/BackgroundVideo';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// 20 UI Views
import { IntroView } from './views/IntroView';
import { LandingView } from './views/LandingView';
import { LoginView } from './views/LoginView';
import { OnboardingView } from './views/OnboardingView';
import { DashboardView } from './views/DashboardView';
import { ProfileView } from './views/ProfileView';
import { CreateRoomView } from './views/CreateRoomView';
import { JoinRoomView } from './views/JoinRoomView';
import { WaitingRoomView } from './views/WaitingRoomView';
import { GameRoomView } from './views/GameRoomView';
import { VideoCallView } from './views/VideoCallView';
import { TruthCardView } from './views/TruthCardView';
import { DareCardView } from './views/DareCardView';
import { SubmissionView } from './views/SubmissionView';
import { ResultsView } from './views/ResultsView';
import { LevelsView } from './views/LevelsView';
import { LeaderboardView } from './views/LeaderboardView';
import { AchievementsView } from './views/AchievementsView';
import { FriendsView } from './views/FriendsView';
import { ShopView } from './views/ShopView';
import { SettingsView } from './views/SettingsView';
import { AdminView } from './views/AdminView';

export const AppContent: React.FC = () => {
  const { currentView, setCurrentView, user } = useGame();

  // Handle URL shareable link `?room=XXXX` or `?join=XXXX`
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room') || params.get('join');
    if (roomParam) {
      setCurrentView('join_room');
    }
  }, [setCurrentView]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'intro':
        return <IntroView />;
      case 'landing':
        return <LandingView />;
      case 'login':
        return <LoginView />;
      case 'onboarding':
        return <OnboardingView />;
      case 'dashboard':
        return <DashboardView />;
      case 'profile':
        return <ProfileView />;
      case 'create_room':
        return <CreateRoomView />;
      case 'join_room':
        return <JoinRoomView />;
      case 'waiting_room':
        return <WaitingRoomView />;
      case 'game_room':
        return <GameRoomView />;
      case 'video_call' as any:
        return <VideoCallView />;
      case 'truth_card' as any:
        return <TruthCardView />;
      case 'dare_card' as any:
        return <DareCardView />;
      case 'submission' as any:
        return <SubmissionView />;
      case 'results' as any:
        return <ResultsView />;
      case 'levels':
        return <LevelsView />;
      case 'leaderboard':
        return <LeaderboardView />;
      case 'achievements':
        return <AchievementsView />;
      case 'friends':
        return <FriendsView />;
      case 'shop':
        return <ShopView />;
      case 'settings':
        return <SettingsView />;
      case 'admin':
        return user.role === 'admin' ? <AdminView /> : <DashboardView />;
      default:
        return <DashboardView />;
    }
  };

  if (currentView === 'intro') {
    return (
      <div className="relative min-h-screen bg-[#0B0716] text-slate-100 overflow-x-hidden">
        <BackgroundParticles />
        <IntroView />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#0B0716] text-slate-100 overflow-x-hidden">
      <BackgroundVideo />
      <BackgroundParticles />
      <Navbar />
      <main className="flex-1 w-full relative z-10">
        {renderCurrentView()}
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
