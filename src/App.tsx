import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AwakeningStage } from './components/AwakeningStage';
import { CompareView } from './components/CompareView';
import { DesktopStage } from './components/DesktopStage';
import { MobileStage } from './components/MobileStage';
import { StudioControlRail } from './components/StudioControlRail';
import { StudioSettingsPanel } from './components/StudioSettingsPanel';
import {
  ANCHOR_VARIATION_ID,
  BASELINE_VARIATIONS,
  CompareMode,
  DEFAULT_DESKTOP_PHOTO,
  DEFAULT_MOBILE_PHOTO,
  DiscPosition,
  ExperiencePhase,
  VariationRecord,
  ViewportMode,
} from './types';
import { analogAudio } from './utils/analogAudio';
import {
  ACCEPTED_AUDIO_INPUT,
  isSupportedSoundtrackFile,
  soundtrackEngine,
  SoundtrackSnapshot,
} from './utils/soundtrackEngine';

const AUDIO_FILE_INPUT_ID = 'studio-soundtrack-file-input';

const BRANCHES_STORAGE_KEY = 'g-studio-experiment-001-branches';

function loadSavedBranches(): VariationRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BRANCHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const reservedIds = new Set(BASELINE_VARIATIONS.map((v) => v.id));
    return parsed.filter(
      (item): item is VariationRecord =>
        item &&
        typeof item.id === 'string' &&
        !reservedIds.has(item.id) &&
        !item.isAnchor
    );
  } catch {
    return [];
  }
}

export default function App() {
  // Experience phase: 'entrance' | 'transition' | 'awakening'
  // Shareable deep links (?reading=<id>) land directly in the exhibition.
  const [experiencePhase, setExperiencePhase] = useState<ExperiencePhase>(() =>
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('reading')
      ? 'awakening'
      : 'entrance'
  );
  const [transitionRunId, setTransitionRunId] = useState<number>(0);

  // Separate collapsible settings panel for dev, soundtrack, and studio controls
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Baseline variations 01, 02, and immutable Anchor Version 03 are always preserved.
  const [branches, setBranches] = useState<VariationRecord[]>(() =>
    loadSavedBranches()
  );

  // Per-baseline disc calibration state (when aligning to a custom uploaded photo)
  const [baselineDiscOverrides, setBaselineDiscOverrides] = useState<
    Record<string, { desktop?: DiscPosition; mobile?: DiscPosition }>
  >({});

  // Default to preserved Anchor Version 03 so it stays immediately visible as the baseline
  const [activeId, setActiveId] = useState<string>(ANCHOR_VARIATION_ID);

  // Comparison state: Anchor Version 03 pinned on the left by default
  const [compareMode, setCompareMode] = useState<CompareMode>('single');
  const [compareLeftId, setCompareLeftId] = useState<string>(ANCHOR_VARIATION_ID);
  const [compareRightId, setCompareRightId] = useState<string>('01');

  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [isNarrowScreen, setIsNarrowScreen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [controlsHidden, setControlsHidden] = useState<boolean>(true);

  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Native Soundtrack Engine snapshot (authorized local file or direct URL, cued at 81s)
  const [soundtrack, setSoundtrack] = useState<SoundtrackSnapshot>(() =>
    soundtrackEngine.getSnapshot()
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!soundtrackEngine.getSnapshot().hasSource) {
      soundtrackEngine.loadDirectUrl(new URL(
        import.meta.env.BASE_URL + 'audio/Feel_Good_Inc_Cut_01m02s.mp3', document.baseURI
      ).href);
    }
    return soundtrackEngine.subscribe(setSoundtrack);
  }, []);

  // Persist user-created branches locally
  useEffect(() => {
    try {
      window.localStorage.setItem(BRANCHES_STORAGE_KEY, JSON.stringify(branches));
    } catch {
      // Ignore storage quota errors
    }
  }, [branches]);

  // Combine immutable baselines + appended branches
  const variations = useMemo<VariationRecord[]>(() => {
    const resolvedBaselines = BASELINE_VARIATIONS.map((base) => {
      const override = baselineDiscOverrides[base.id];
      if (!override) return base;
      return {
        ...base,
        desktopDisc: override.desktop ?? base.desktopDisc,
        mobileDisc: override.mobile ?? base.mobileDisc,
      };
    });
    return [...resolvedBaselines, ...branches];
  }, [baselineDiscOverrides, branches]);

  const activeVariation = useMemo(
    () =>
      variations.find((v) => v.id === activeId) ??
      variations.find((v) => v.id === ANCHOR_VARIATION_ID) ??
      variations[0],
    [variations, activeId]
  );

  const leftVariation = useMemo(
    () =>
      variations.find((v) => v.id === compareLeftId) ??
      variations.find((v) => v.id === ANCHOR_VARIATION_ID) ??
      variations[0],
    [variations, compareLeftId]
  );

  const rightVariation = useMemo(
    () =>
      variations.find((v) => v.id === compareRightId) ??
      variations.find((v) => v.id !== compareLeftId) ??
      variations[0],
    [variations, compareRightId, compareLeftId]
  );

  // Sync responsive breakpoint & reduced-motion media queries
  useEffect(() => {
    const widthMedia = window.matchMedia('(max-width: 767px)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleWidth = () => setIsNarrowScreen(widthMedia.matches);
    const handleMotion = () => setReducedMotion(motionMedia.matches);

    handleWidth();
    handleMotion();
    widthMedia.addEventListener('change', handleWidth);
    motionMedia.addEventListener('change', handleMotion);
    return () => {
      widthMedia.removeEventListener('change', handleWidth);
      motionMedia.removeEventListener('change', handleMotion);
    };
  }, []);

  // Clean up custom photo object URL
  useEffect(() => {
    return () => {
      if (customPhotoUrl) {
        URL.revokeObjectURL(customPhotoUrl);
      }
    };
  }, [customPhotoUrl]);

  // Trigger Act 02 Gravitational Awakening — unlocks both CRT audio and native soundtrack on G. disc tap
  const handleActivateGravitationalTransition = useCallback(() => {
    if (experiencePhase !== 'entrance') return;
    if (compareMode !== 'single') {
      setCompareMode('single');
    }
    setSettingsOpen(false);
    analogAudio.unlock();
    soundtrackEngine.unlockAndPrimeAtCue();
    setTransitionRunId((n) => n + 1);
    setExperiencePhase('transition');
  }, [compareMode, experiencePhase]);

  // Triggered seamlessly right after the 2.00s absolute darkness following CRT shutdown
  const handleAwakeningReady = useCallback(() => {
    setExperiencePhase('awakening');

  }, []);

  const handleSkipIntro = useCallback(() => {
    analogAudio.stopAll();
    setExperiencePhase('awakening');

  }, []);

  const handleReplay = useCallback(() => {
    analogAudio.stopAll();
    soundtrackEngine.stop();
    analogAudio.unlock();
    soundtrackEngine.unlockAndPrimeAtCue();
    setTransitionRunId((n) => n + 1);
    setExperiencePhase('transition');
  }, []);

  const handleReturnToEntrance = useCallback(() => {
    analogAudio.stopAll();
    soundtrackEngine.stop();
    setExperiencePhase('entrance');
  }, []);

  // Create a new non-destructive variation branched from the active variation (or Anchor 03)
  const handleBranchFromActive = useCallback(() => {
    const source = activeVariation;
    const highestNum = variations.reduce((max, item) => {
      const parsed = Number.parseInt(item.id, 10);
      return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
    }, 3);
    const nextId = String(highestNum + 1).padStart(2, '0');

    const newBranch: VariationRecord = {
      id: nextId,
      name: `Study ${nextId}`,
      principle: `Branched from ${
        source.isAnchor ? 'Anchor 03' : `Variation ${source.id}`
      }`,
      layout: source.layout,
      branchedFrom: source.id,
      photoFit: source.photoFit,
      photoPositionY: source.photoPositionY,
      desktopDisc: { ...source.desktopDisc },
      mobileDisc: { ...source.mobileDisc },
    };

    setBranches((prev) => [...prev, newBranch]);
    setActiveId(nextId);
    setCompareLeftId(ANCHOR_VARIATION_ID);
    setCompareRightId(nextId);
    setCompareMode('single');
  }, [activeVariation, variations]);

  const handleUpdateBranch = useCallback(
    (
      id: string,
      patch: Partial<Pick<VariationRecord, 'layout' | 'photoFit' | 'photoPositionY'>>
    ) => {
      if (id === '01' || id === '02' || id === ANCHOR_VARIATION_ID) return;
      setBranches((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const handleDeleteBranch = useCallback(
    (id: string) => {
      if (id === '01' || id === '02' || id === ANCHOR_VARIATION_ID) return;
      setBranches((prev) => prev.filter((item) => item.id !== id));
      if (activeId === id) {
        setActiveId(ANCHOR_VARIATION_ID);
      }
      if (compareRightId === id) {
        setCompareRightId('01');
      }
      if (compareLeftId === id) {
        setCompareLeftId(ANCHOR_VARIATION_ID);
      }
    },
    [activeId, compareLeftId, compareRightId]
  );

  const handleCompareModeChange = useCallback(
    (nextMode: CompareMode) => {
      if (nextMode !== 'single' && compareMode === 'single') {
        setCompareLeftId(ANCHOR_VARIATION_ID);
        if (activeId !== ANCHOR_VARIATION_ID) {
          setCompareRightId(activeId);
        } else if (branches.length > 0) {
          setCompareRightId(branches[branches.length - 1].id);
        } else {
          setCompareRightId('01');
        }
      }
      setCompareMode(nextMode);
    },
    [activeId, branches, compareMode]
  );

  const handleDiscPositionChange = useCallback(
    (variationId: string, target: 'desktop' | 'mobile', next: DiscPosition) => {
      const isBaseline = BASELINE_VARIATIONS.some((b) => b.id === variationId);
      if (isBaseline) {
        setBaselineDiscOverrides((prev) => ({
          ...prev,
          [variationId]: {
            ...prev[variationId],
            [target]: next,
          },
        }));
      } else {
        setBranches((prev) =>
          prev.map((item) =>
            item.id === variationId
              ? {
                  ...item,
                  ...(target === 'desktop'
                    ? { desktopDisc: next }
                    : { mobileDisc: next }),
                }
              : item
          )
        );
      }
    },
    []
  );

  // Keyboard shortcuts across Entrance, Transition, and Awakening
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (settingsOpen && e.key === 'Escape') {
        setSettingsOpen(false);
        return;
      }

      if (experiencePhase === 'transition') {
        if (e.key === 'Escape') {
          handleSkipIntro();
        }
        return;
      }

      if (experiencePhase === 'awakening') {
        if (e.key.toLowerCase() === 'r') {
          handleReplay();
        }
        return;
      }

      // Entrance shortcuts
      if (e.key >= '1' && e.key <= '9') {
        const idx = Number.parseInt(e.key, 10) - 1;
        if (variations[idx]) {
          setActiveId(variations[idx].id);
          setCompareMode('single');
        }
      } else if (e.key.toLowerCase() === 'c') {
        handleCompareModeChange(compareMode === 'single' ? 'split' : 'single');
      } else if (e.key.toLowerCase() === 'b') {
        handleBranchFromActive();
      } else if (e.key.toLowerCase() === 'g') {
        setShowGrid((prev) => !prev);
      } else if (e.key.toLowerCase() === 'm' && !isNarrowScreen) {
        setViewportMode((prev) => (prev === 'desktop' ? 'mobile' : 'desktop'));
      } else if (e.key.toLowerCase() === 'h') {
        setControlsHidden((prev) => !prev);
      } else if (e.key === 'Escape' && controlsHidden) {
        setControlsHidden(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    settingsOpen,
    experiencePhase,
    variations,
    compareMode,
    handleCompareModeChange,
    handleBranchFromActive,
    handleSkipIntro,
    handleReplay,
    isNarrowScreen,
    controlsHidden,
  ]);

  const loadImageFile = useCallback((file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const nextUrl = URL.createObjectURL(file);
    setCustomPhotoUrl(nextUrl);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    loadImageFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleAudioFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isSupportedSoundtrackFile(file)) return;
    soundtrackEngine.loadLocalFile(file);
    if (experiencePhase === 'awakening') {
      void soundtrackEngine.startAtCue();
    }
  };

  const handleResetStudio = () => {
    setCustomPhotoUrl(null);
    setBaselineDiscOverrides({});
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (experiencePhase !== 'entrance') return;
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (experiencePhase !== 'entrance') return;
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    loadImageFile(file);
  };

  const desktopPhotoSrc = customPhotoUrl ?? DEFAULT_DESKTOP_PHOTO;
  const mobilePhotoSrc = customPhotoUrl ?? DEFAULT_MOBILE_PHOTO;

  const activeStageIsMobile = isNarrowScreen || viewportMode === 'mobile';
  const isTransitioning = experiencePhase === 'transition';
  const isAwakening = experiencePhase === 'awakening';

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#070707] text-[#F2EFE9]"
    >
      {/* Hidden exact-photo uploader */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Upload workstation photograph"
      />

      {/* Native iOS Safari-compatible audio/video soundtrack picker (sr-only, never display:none) */}
      <input
        id={AUDIO_FILE_INPUT_ID}
        type="file"
        accept={ACCEPTED_AUDIO_INPUT}
        onChange={handleAudioFileInputChange}
        className="sr-only"
        aria-label="Load audio file"
      />

      {/* Full-viewport drag target hairline indicator */}
      {isDragOver && experiencePhase === 'entrance' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 border-2 border-[#D43522] bg-[#070707]/60 flex items-center justify-center"
        >
          <p className="font-mono-index text-[12px] tracking-[0.16em] text-[#F2EFE9]">
            Release to place workstation photograph
          </p>
        </div>
      )}

      {/* Primary Stage: Awakening OR Entrance / Transition OR Compare */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        {isAwakening ? (
          activeStageIsMobile && !isNarrowScreen ? (
            <div className="flex h-full w-full items-center justify-center bg-[#040404] py-5 px-6">
              <div className="relative h-full max-h-[840px] aspect-[9/16] border border-[#F2EFE9]/14 bg-[#000000] overflow-hidden">
                <AwakeningStage
                  key={`awakening-mobile-${transitionRunId}`}
                  isMobile={true}
                  reducedMotion={reducedMotion}
                  soundtrack={soundtrack}
                  onToggleSoundtrackPlay={() =>
                    void soundtrackEngine.togglePlayPause()
                  }
                  onToggleSoundtrackMute={() => soundtrackEngine.toggleMute()}
                  onReplay={handleReplay}
                  onReturnToEntrance={handleReturnToEntrance}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              </div>
            </div>
          ) : (
            <AwakeningStage
              key={`awakening-full-${transitionRunId}`}
              isMobile={isNarrowScreen}
              reducedMotion={reducedMotion}
              soundtrack={soundtrack}
              onToggleSoundtrackPlay={() =>
                void soundtrackEngine.togglePlayPause()
              }
              onToggleSoundtrackMute={() => soundtrackEngine.toggleMute()}
              onReplay={handleReplay}
              onReturnToEntrance={handleReturnToEntrance}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )
        ) : compareMode !== 'single' && !isTransitioning ? (
          <CompareView
            mode={compareMode}
            viewportMode={viewportMode}
            isNarrowScreen={isNarrowScreen}
            variations={variations}
            leftVariation={leftVariation}
            rightVariation={rightVariation}
            onSelectLeft={setCompareLeftId}
            onSelectRight={setCompareRightId}
            onOpenFullScreen={(id) => {
              setActiveId(id);
              setCompareMode('single');
            }}
            desktopPhotoSrc={desktopPhotoSrc}
            mobilePhotoSrc={mobilePhotoSrc}
            onDiscPositionChange={handleDiscPositionChange}
            showGrid={showGrid}
          />
        ) : !activeStageIsMobile ? (
          <DesktopStage
            key={`desktop-${transitionRunId}`}
            variation={activeVariation}
            totalVariations={variations.length}
            photoSrc={desktopPhotoSrc}
            discPosition={activeVariation.desktopDisc}
            onDiscPositionChange={(next) =>
              handleDiscPositionChange(activeVariation.id, 'desktop', next)
            }
            showGrid={showGrid}
            isTransitioning={isTransitioning}
            sfxEnabled={sfxEnabled}
            reducedMotion={reducedMotion}
            onActivateDisc={handleActivateGravitationalTransition}
            onAwakeningReady={handleAwakeningReady}
            onSkipIntro={handleSkipIntro}
          />
        ) : isNarrowScreen ? (
          <MobileStage
            key={`mobile-native-${transitionRunId}`}
            variation={activeVariation}
            totalVariations={variations.length}
            photoSrc={mobilePhotoSrc}
            discPosition={activeVariation.mobileDisc}
            onDiscPositionChange={(next) =>
              handleDiscPositionChange(activeVariation.id, 'mobile', next)
            }
            showGrid={showGrid}
            isTransitioning={isTransitioning}
            sfxEnabled={sfxEnabled}
            reducedMotion={reducedMotion}
            onActivateDisc={handleActivateGravitationalTransition}
            onAwakeningReady={handleAwakeningReady}
            onSkipIntro={handleSkipIntro}
          />
        ) : (
          /* Desktop inspection of the independently composed 9:16 mobile entrance */
          <div className="flex h-full w-full items-center justify-center bg-[#050505] py-5 px-6">
            <div className="relative h-full max-h-[820px] aspect-[9/16] border border-[#F2EFE9]/14 bg-[#070707] overflow-hidden">
              <MobileStage
                key={`mobile-framed-${transitionRunId}`}
                variation={activeVariation}
                totalVariations={variations.length}
                photoSrc={mobilePhotoSrc}
                discPosition={activeVariation.mobileDisc}
                onDiscPositionChange={(next) =>
                  handleDiscPositionChange(activeVariation.id, 'mobile', next)
                }
                showGrid={showGrid}
                isTransitioning={isTransitioning}
                sfxEnabled={sfxEnabled}
                reducedMotion={reducedMotion}
                onActivateDisc={handleActivateGravitationalTransition}
                onAwakeningReady={handleAwakeningReady}
                onSkipIntro={handleSkipIntro}
              />
            </div>
          </div>
        )}
      </div>

      {/* Preserved Entrance Comparison Rail (hidden completely during Transition & Awakening) */}
      {experiencePhase !== 'awakening' && (
        <div className={isTransitioning ? 'invisible pointer-events-none' : ''} inert={isTransitioning}>
        <StudioControlRail
          variations={variations}
          activeVariation={activeVariation}
          onVariationChange={setActiveId}
          onBranchFromActive={handleBranchFromActive}
          onUpdateBranch={handleUpdateBranch}
          onDeleteBranch={handleDeleteBranch}
          compareMode={compareMode}
          onCompareModeChange={handleCompareModeChange}
          viewportMode={viewportMode}
          onViewportModeChange={setViewportMode}
          isNarrowScreen={isNarrowScreen}
          showGrid={showGrid}
          onToggleGrid={() => setShowGrid((prev) => !prev)}
          sfxEnabled={sfxEnabled}
          onToggleSfx={() => setSfxEnabled((prev) => !prev)}
          hasCustomPhoto={Boolean(customPhotoUrl)}
          onTriggerPhotoUpload={() => fileInputRef.current?.click()}
          onResetStudio={handleResetStudio}
          onOpenSettings={() => setSettingsOpen(true)}
          controlsHidden={controlsHidden}
          onToggleControlsHidden={() => setControlsHidden((prev) => !prev)}
        />
        </div>
      )}

      {/* Separate Collapsible Studio Settings Panel */}
      <StudioSettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        experiencePhase={experiencePhase}
        variations={variations}
        activeVariation={activeVariation}
        onVariationChange={setActiveId}
        onBranchFromActive={handleBranchFromActive}
        compareMode={compareMode}
        onCompareModeChange={handleCompareModeChange}
        viewportMode={viewportMode}
        onViewportModeChange={setViewportMode}
        isNarrowScreen={isNarrowScreen}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((prev) => !prev)}
        hasCustomPhoto={Boolean(customPhotoUrl)}
        onTriggerPhotoUpload={() => fileInputRef.current?.click()}
        onResetStudio={handleResetStudio}
        sfxEnabled={sfxEnabled}
        onToggleSfx={() => setSfxEnabled((prev) => !prev)}
        soundtrack={soundtrack}
        audioInputId={AUDIO_FILE_INPUT_ID}
        onLoadAudioUrl={(url) => {
          soundtrackEngine.loadDirectUrl(url);
          if (experiencePhase === 'awakening') {
            void soundtrackEngine.startAtCue();
          }
        }}
        onCueSecondsChange={(seconds) => soundtrackEngine.setCueSeconds(seconds)}
        onClearAudioSource={() => soundtrackEngine.clearSource()}
        onToggleSoundtrackPlay={() => void soundtrackEngine.togglePlayPause()}
        onCueSoundtrack={() => void soundtrackEngine.startAtCue()}
        onToggleSoundtrackMute={() => soundtrackEngine.toggleMute()}
        onReplay={handleReplay}
        onReturnToEntrance={handleReturnToEntrance}
      />
    </div>
  );
}
