import { useEffect, useState } from 'react';
import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import { ANALYSIS_DURATION_MS, CAMPUS_SPECIES_COUNT, analysisSteps, easeAnalysis } from '../logic/identification';
import { formatCodexTag, formatNativeStatus, formatPercent } from '../logic/codex';
import { DEMO_IDENTIFICATION } from '../logic/sampleData';
import type { CameraPhase, FocusPoint, IdentificationResult } from '../models/Camera';
import type { DetailRowData } from '../models/DetailRow';
import type { CareCondition, CareReportStep } from '../models/CareReport';
import { CARE_RECIPIENT, careConditions, formatCareReference, formatConditions, makeCareReport, toggledCondition } from '../logic/careReport';

const TICK_MS = 50;
const RESULT_DELAY_MS = 450;
const DEFAULT_FOCUS: FocusPoint = { x: 0.5, y: 0.5 };

export function useCameraViewModel() {
  const { state: app, dispatch } = useAppStore();
  const [phase, setPhase] = useState<CameraPhase>('viewfinder');
  const [isFlashOn, setFlashOn] = useState(false);
  const [focusPoint, setFocusPoint] = useState<FocusPoint>(DEFAULT_FOCUS);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<IdentificationResult | null>(null);
  const [careStep, setCareStep] = useState<CareReportStep>('idle');
  const [careSelection, setCareSelection] = useState<CareCondition[]>([]);
  /** The photo just taken or picked. Swift: `UIImage?`. */
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Simulated on-device identification. Swift: a `Task` awaiting the classifier, publishing progress.
  useEffect(() => {
    if (phase !== 'analyzing') return;
    const startedAt = Date.now();
    let finishTimer: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      const value = easeAnalysis((Date.now() - startedAt) / ANALYSIS_DURATION_MS);
      setProgress(value);
      if (value >= 1) {
        clearInterval(interval);
        const entry = app.codex.find((e) => e.speciesId === DEMO_IDENTIFICATION.speciesId);
        finishTimer = setTimeout(() => {
          setResult({ ...DEMO_IDENTIFICATION, isNewEntry: entry?.status !== 'collected' });
          setPhase('result');
        }, RESULT_DELAY_MS);
      }
    }, TICK_MS);
    return () => {
      clearInterval(interval);
      if (finishTimer) clearTimeout(finishTimer);
    };
    // Only (re)start when entering the analyzing phase.
  }, [phase]);

  const species = result ? app.species.find((s) => s.id === result.speciesId) : undefined;

  const resultDetails: DetailRowData[] = species && result
    ? [
        { id: 'family', label: 'Family', value: species.family },
        { id: 'native', label: 'Native', value: formatNativeStatus(species.nativeStatus) },
        { id: 'blooms', label: 'Blooms', value: species.blooms },
        { id: 'found', label: 'Found', value: `${result.foundAt} · now` },
      ]
    : [];

  const resetCare = () => {
    setCareStep('idle');
    setCareSelection([]);
  };

  const sentReport = app.careReports[app.careReports.length - 1];

  const startAnalysis = (photo: string | null) => {
    setPhotoUrl(photo);
    setProgress(0);
    setResult(null);
    resetCare();
    setPhase('analyzing');
  };

  return {
    state: {
      phase,
      photoUrl,
      isFlashOn,
      focusPoint,
      progress,
      progressLabel: formatPercent(progress),
      matchingLabel: `Matching against ${CAMPUS_SPECIES_COUNT} campus species`,
      steps: analysisSteps(progress),
      exposureLabel: 'ISO 200  ·  1/250  ·  ƒ1.8',
      hint: 'Center the leaf in frame',
      result,
      species,
      codexTag: species ? formatCodexTag(species.number) : '',
      confidenceLabel: result ? `${formatPercent(result.confidence)} match` : '',
      resultDetails,
      primaryActionTitle: result?.isNewEntry ? 'Add to Codex' : 'View in Codex',
      careStep,
      careOptions: careConditions.map((c) => ({ id: c.id, label: c.label, isSelected: careSelection.includes(c.id) })),
      careRecipient: CARE_RECIPIENT,
      canSendCare: careSelection.length > 0,
      careSentSummary:
        careStep === 'sent' && sentReport
          ? `${formatCareReference(app.careReports.length)} · ${formatConditions(sentReport.conditions)} · ${sentReport.place}`
          : '',
    },
    actions: {
      close: () => dispatch({ type: 'dismissCamera' }),
      toggleFlash: () => setFlashOn((on) => !on),
      focus: (point: FocusPoint) => setFocusPoint(point),
      /** The screen grabs the frame (or the picked file) and hands it over. */
      analyzePhoto: (photo: string) => startAnalysis(photo),
      retake: () => {
        setPhase('viewfinder');
        setProgress(0);
        setResult(null);
        setPhotoUrl(null);
        resetCare();
      },
      startCareReport: () => setCareStep('choosing'),
      toggleCareCondition: (id: string) => {
        const condition = careConditions.find((c) => c.id === id);
        if (condition) setCareSelection((selected) => toggledCondition(selected, condition.id));
      },
      cancelCareReport: resetCare,
      /** NATIVE: POST the photo, GPS fix and conditions to the backend, which files a Facilities Services work request. */
      sendCareReport: () => {
        if (!result || careSelection.length === 0) return;
        const id = `care-${app.careReports.length + 1}`;
        dispatch({ type: 'reportCare', report: makeCareReport(id, result.speciesId, result.foundAt, careSelection) });
        setCareStep('sent');
      },
      confirmResult: () => {
        if (!result) return;
        if (result.isNewEntry) dispatch({ type: 'collect', speciesId: result.speciesId, foundAt: result.foundAt, photoUrl: photoUrl ?? undefined });
        dispatch({ type: 'revealInCodex', route: makePlantDetailRoute(result.speciesId) });
      },
    },
  };
}
