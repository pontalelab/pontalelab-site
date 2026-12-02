import { useGameState } from './hooks/useGameState';
import { useBgm } from './hooks/useBgm';
import { HomeScreen } from './components/HomeScreen';
import { DifficultySelectScreen } from './components/DifficultySelectScreen';
import { PlayScreen } from './components/PlayScreen';
import { Icon } from './components/Icon';
import { FoundScreen } from './components/FoundScreen';
import { FishDetailScreen } from './components/FishDetailScreen';
import { ZukanScreen } from './components/ZukanScreen';

export default function App() {
  const {
    screen,
    discoveredFishIds,
    currentFish,
    currentDifficulty,
    isNewDiscovery,
    selectedFish,
    openDifficultySelect,
    startPlay,
    playAgain,
    closeDifficultySelect,
    onFishFound,
    goHome,
    openDetail,
    closeDetail,
    returnHomeFromTrip,
    homeDeepSea,
    newLetters,
    openZukan,
    quitPlay,
    resetGame,
  } = useGameState();

  const { muted, toggleMute } = useBgm();

  return (
    <div className="app-container">
      <button
        className="icon-btn bgm-button"
        onClick={toggleMute}
        aria-label={muted ? 'おんがくを ならす' : 'おんがくを とめる'}
      >
        <Icon name={muted ? 'sound-off' : 'sound-on'} size={24} />
      </button>

      {screen === 'HOME' && (
        <HomeScreen
          discoveredFishIds={discoveredFishIds}
          deepSea={homeDeepSea}
          onStartPlay={openDifficultySelect}
          onFishClick={openDetail}
          onOpenZukan={openZukan}
          onReset={resetGame}
        />
      )}
      {screen === 'DIFFICULTY_SELECT' && (
        <DifficultySelectScreen
          currentDifficultyId={currentDifficulty.id}
          onSelect={startPlay}
          onBack={closeDifficultySelect}
        />
      )}
      {screen === 'PLAY' && currentFish && (
        <PlayScreen
          fish={currentFish}
          difficulty={currentDifficulty}
          onFishFound={onFishFound}
          onQuit={quitPlay}
        />
      )}
      {screen === 'FOUND' && currentFish && (
        <FoundScreen
          fish={currentFish}
          isNewDiscovery={isNewDiscovery}
          newLetters={newLetters}
          onPlayAgain={playAgain}
          onGoHome={returnHomeFromTrip}
        />
      )}
      {screen === 'ZUKAN' && (
        <ZukanScreen
          discoveredFishIds={discoveredFishIds}
          onFishClick={openDetail}
          onBack={goHome}
        />
      )}
      {screen === 'DETAIL' && selectedFish && (
        <FishDetailScreen fish={selectedFish} onBack={closeDetail} />
      )}
    </div>
  );
}
