import { useEffect, useRef, useState } from 'react';
import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import { ANALYSIS_DURATION_MS, CAMPUS_SPECIES_COUNT, analysisSteps, easeAnalysis } from '../logic/identification';
import { formatCodexTag, formatNativeStatus, formatPercent } from '../logic/codex';
import { seasonRowLabel } from '../logic/speciesGroup';
import { DEMO_IDENTIFICATION } from '../logic/sampleData';
import { makeOwnSunsetPhoto } from '../logic/sunset';
import { isoDateFor } from '../logic/demoTimeline';
import { findSpot } from '../logic/quests';
import type { CameraPhase, FocusPoint, IdentificationResult } from '../models/Camera';
import type { DetailRowData } from '../models/DetailRow';
import type { CareCondition, CareReportStep } from '../models/CareReport';
import type { PendingPhoto, PhotoReviewStep, PhotoReviewTone } from '../models/PhotoReview';
import { CARE_RECIPIENT, careConditions, formatCareReference, formatCareTitle, formatConditions, makeCareReport, toggledCondition } from '../logic/careReport';
import { canSendRequest, MAX_REQUEST_NOTE_LENGTH } from '../logic/siteReport';
import {
  analyzePhoto,
  formatPhotoCount,
  formatReviewSummary,
  formatQualityDetail,
  formatQualityHeadline,
  isAccepted,
  passesCheck,
  reviewBadge,
  reviewStatusLabel,
  reviewTone,
  type PixelSample,
} from '../logic/photoAnalysis';

const TICK_MS = 50;
const RESULT_DELAY_MS = 450;
const DEFAULT_FOCUS: FocusPoint = { x: 0.5, y: 0.5 };

/** A new photo handed over by the screen: the image plus a small pixel copy for the quality check. */
export interface NewPhoto {
  url: string;
  sample: PixelSample;
}

/** One page of the review pager. */
export interface ReviewPage {
  id: string;
  url: string;
  tone: PhotoReviewTone;
  /** e.g. "Blurry", "Blurry · kept", drawn on the photo. */
  badge: string | null;
}

export function useCameraViewModel() {
  const { state: app, dispatch } = useAppStore();
  const [phase, setPhase] = useState<CameraPhase>('viewfinder');
  const [isFlashOn, setFlashOn] = useState(false);
  const [focusPoint, setFocusPoint] = useState<FocusPoint>(DEFAULT_FOCUS);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<IdentificationResult | null>(null);
  const [careStep, setCareStep] = useState<CareReportStep>('idle');
  const [careSelection, setCareSelection] = useState<CareCondition[]>([]);
  const [careNote, setCareNote] = useState('');
  /** Approved photos of this plant so far, first one is the one identified. Swift: `[UIImage]`. */
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  /** New photos the quality check flagged some of: the student approves its call or edits which are kept. */
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewStep, setReviewStep] = useState<PhotoReviewStep>('suggested');
  const nextPhotoNumber = useRef(1);
  // Opened from a plant's "Add photos", the result is that plant; otherwise the sample identification.
  const targetSpeciesId = app.cameraSpeciesId ?? DEMO_IDENTIFICATION.speciesId;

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
        const entry = app.codex.find((e) => e.speciesId === targetSpeciesId);
        finishTimer = setTimeout(() => {
          const careSigns = [...DEMO_IDENTIFICATION.careSigns];
          setResult({ ...DEMO_IDENTIFICATION, careSigns, speciesId: targetSpeciesId, isNewEntry: entry?.status !== 'collected' });
          // Spotted signs of trouble: the report is filled in already, the student only approves it.
          if (careSigns.length > 0) {
            setCareStep('suggested');
            setCareSelection(careSigns);
          }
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
  const questSpot = app.cameraQuestSpot ? (findSpot(app.quests, app.cameraQuestSpot.spotId)?.spot ?? null) : null;

  const resultDetails: DetailRowData[] = species && result
    ? [
        { id: 'family', label: 'Family', value: species.family },
        { id: 'native', label: 'Native', value: formatNativeStatus(species.nativeStatus) },
        { id: 'blooms', label: seasonRowLabel(species.group), value: species.blooms },
        { id: 'found', label: 'Found', value: `${result.foundAt} · now` },
      ]
    : [];

  const resetCare = () => {
    setCareStep('idle');
    setCareSelection([]);
    setCareNote('');
  };

  const sentReport = app.careReports[app.careReports.length - 1];

  const startAnalysis = (photos: string[]) => {
    setPhotoUrls(photos);
    setProgress(0);
    setResult(null);
    resetCare();
    setPhase('analyzing');
  };

  /** NATIVE: POST the photo, GPS fix and conditions to the backend, which files a Facilities Services work request. */
  const sendCareReport = () => {
    if (!result || !canSendRequest(careSelection.length, careNote)) return;
    const id = `care-${app.careReports.length + 1}`;
    dispatch({ type: 'reportCare', report: makeCareReport(id, result.speciesId, result.foundAt, careSelection, careNote) });
    setCareStep('sent');
  };

  // Back in the viewfinder after a result: new shots join this plant's batch instead of starting over.
  const isAddingToBatch = phase === 'viewfinder' && result !== null;
  const photoCount = photoUrls.length;

  const currentPhoto: PendingPhoto | undefined = pending[reviewIndex];
  const acceptedCount = pending.filter(isAccepted).length;
  const reviewPages: ReviewPage[] = pending.map((photo) => ({
    id: photo.id,
    url: photo.url,
    tone: reviewTone(photo),
    badge: reviewBadge(photo),
  }));

  /** Keeps the given photos: identifies the plant from them, or adds them to the plant already identified. */
  const keepPhotos = (accepted: string[]) => {
    setPending([]);
    if (accepted.length === 0) return setPhase('viewfinder');
    // Opened for tonight's sunset: nothing to identify. The first kept photo is the student's one post for the evening.
    const [firstKept] = accepted;
    if (app.cameraPurpose === 'sunset' && firstKept) {
      const photo = makeOwnSunsetPhoto({
        id: `own-sunset-${app.ownSunsetPhotos.length + 1}`,
        url: firstKept,
        authorHandle: app.user.handle,
        place: DEMO_IDENTIFICATION.foundAt,
        dayOfYear: app.demoTimeline.dayOfYear,
        minuteOfDay: app.demoTimeline.minuteOfDay,
      });
      return dispatch({ type: 'postSunsetPhoto', photo });
    }
    // Opened for a quest spot: nothing to identify either. The first kept photo is the spot's; the last spot awards the badge.
    // NATIVE: check the photo's GPS fix is within reach of the spot before accepting it — see NATIVE_TODO.md.
    if (app.cameraPurpose === 'quest' && app.cameraQuestSpot && firstKept) {
      return dispatch({
        type: 'addQuestPhoto',
        photo: {
          id: `qphoto-own-${app.questPhotos.length + 1}`,
          questId: app.cameraQuestSpot.questId,
          spotId: app.cameraQuestSpot.spotId,
          url: firstKept,
          takenOn: isoDateFor(app.demoTimeline.dayOfYear),
        },
      });
    }
    if (!result) return startAnalysis(accepted);
    // Already identified: more angles of the same plant skip analysis.
    setPhotoUrls((current) => [...current, ...accepted]);
    setPhase('result');
  };

  return {
    state: {
      phase,
      /** The photo being identified. */
      photoUrl: photoUrls[0] ?? null,
      photoUrls,
      photoCountLabel: formatPhotoCount(photoCount),
      isAddingToBatch,
      isFlashOn,
      focusPoint,
      progress,
      progressLabel: formatPercent(progress),
      matchingLabel: `Matching against ${CAMPUS_SPECIES_COUNT} campus species`,
      steps: analysisSteps(progress),
      exposureLabel: 'ISO 200  ·  1/250  ·  ƒ1.8',
      hint:
        app.cameraPurpose === 'sunset'
          ? 'Frame the sky for tonight’s sunset'
          : questSpot
            ? `Spot ${questSpot.number} · ${questSpot.name}`
            : isAddingToBatch
            ? `Another angle · ${photoCount} so far`
            : 'Center your subject in frame',
      reviewPages,
      reviewIndex,
      /** e.g. "2 of 5" */
      reviewPositionLabel: pending.length > 0 ? `${reviewIndex + 1} of ${pending.length}` : '',
      reviewStatus: currentPhoto ? reviewStatusLabel(currentPhoto) : '',
      reviewStatusTone: currentPhoto ? reviewTone(currentPhoto) : ('good' as PhotoReviewTone),
      reviewSummary: formatReviewSummary(pending),
      reviewStep,
      /** e.g. "1 photo won't be saved". */
      qualityHeadline: formatQualityHeadline(pending),
      /** e.g. "Looks like: Blurry. Approve to keep the other 2." */
      qualityDetail: formatQualityDetail(pending),
      toggleKeepTitle: currentPhoto?.isKept ? "Don't keep this photo" : 'Keep this photo',
      finishReviewTitle: acceptedCount === 0 ? 'Take new photos' : `Keep ${formatPhotoCount(acceptedCount)}`,
      result,
      species,
      codexTag: species ? formatCodexTag(species.number) : '',
      confidenceLabel: result ? `${formatPercent(result.confidence)} match` : '',
      resultDetails,
      primaryActionTitle: result?.isNewEntry ? 'Add to Codex' : photoCount > 1 ? `Add ${photoCount} photos` : 'Add photo',
      careStep,
      careOptions: careConditions.map((c) => ({ id: c.id, label: c.label, isSelected: careSelection.includes(c.id) })),
      careNote,
      careNoteMaxLength: MAX_REQUEST_NOTE_LENGTH,
      careRecipient: CARE_RECIPIENT,
      canSendCare: canSendRequest(careSelection.length, careNote),
      /** What the app spotted, e.g. "Dry soil". */
      careDetectedSummary: result ? formatConditions(result.careSigns) : '',
      careSentSummary:
        careStep === 'sent' && sentReport
          ? `${formatCareReference(app.careReports.length)} · ${formatCareTitle(sentReport.conditions, sentReport.note)} · ${sentReport.place}`
          : '',
    },
    actions: {
      close: () => dispatch({ type: 'dismissCamera' }),
      toggleFlash: () => setFlashOn((on) => !on),
      focus: (point: FocusPoint) => setFocusPoint(point),
      /**
       * The screen grabs the frame (or the picked files) and hands them over. The quality check makes the call:
       * if every photo passes they are kept straight away; otherwise the student approves or edits its verdict.
       */
      takePhotos: (photos: NewPhoto[]) => {
        if (photos.length === 0) return;
        const checked: PendingPhoto[] = photos.map((photo) => ({
          id: `photo-${nextPhotoNumber.current++}`,
          url: photo.url,
          analysis: analyzePhoto(photo.sample),
        })).map((photo) => ({ ...photo, isKept: passesCheck(photo) }));
        const firstRejected = checked.findIndex((photo) => !photo.isKept);
        if (firstRejected === -1) return keepPhotos(checked.map((photo) => photo.url));
        setPending(checked);
        setReviewIndex(firstRejected);
        setReviewStep('suggested');
        setPhase('review');
      },
      /** Swiping the pager. */
      showPhoto: (index: number) => setReviewIndex(Math.max(0, Math.min(pending.length - 1, index))),
      /** Takes the quality check's call as is. Also ends Edit with the student's changes. */
      finishReview: () => keepPhotos(pending.filter(isAccepted).map((photo) => photo.url)),
      editQualityCheck: () => setReviewStep('editing'),
      /** Overrides the check for the photo on screen: keep a flagged one anyway, or drop one that passed. */
      toggleCurrentPhotoKept: () => {
        if (!currentPhoto) return;
        setPending((photos) => photos.map((photo) => (photo.id === currentPhoto.id ? { ...photo, isKept: !photo.isKept } : photo)));
      },
      /** Leaves Edit and puts back the quality check's call. */
      cancelQualityEdit: () => {
        setPending((photos) => photos.map((photo) => ({ ...photo, isKept: passesCheck(photo) })));
        setReviewStep('suggested');
      },
      /** Back out of the review: none of the new photos are kept. */
      cancelReview: () => {
        setPending([]);
        setPhase('viewfinder');
      },
      addAnotherPhoto: () => setPhase('viewfinder'),
      backToResult: () => setPhase('result'),
      retake: () => {
        setPhase('viewfinder');
        setProgress(0);
        setResult(null);
        setPhotoUrls([]);
        setPending([]);
        resetCare();
      },
      startCareReport: () => setCareStep('choosing'),
      toggleCareCondition: (id: string) => {
        const condition = careConditions.find((c) => c.id === id);
        if (condition) setCareSelection((selected) => toggledCondition(selected, condition.id));
      },
      /** The report in the student's own words, as well as or instead of the condition chips. */
      setCareNote: (text: string) => setCareNote(text.slice(0, MAX_REQUEST_NOTE_LENGTH)),
      cancelCareReport: resetCare,
      sendCareReport,
      /** The app's suggested report, sent as is. */
      approveCareReport: sendCareReport,
      dismissCareSuggestion: resetCare,
      confirmResult: () => {
        if (!result) return;
        // Dated by the presented day, so the profile calendar files it under the month the demo is showing.
        const photo = { speciesId: result.speciesId, foundAt: result.foundAt, takenOn: isoDateFor(app.demoTimeline.dayOfYear), photoUrls };
        dispatch(result.isNewEntry ? { type: 'collect', ...photo } : { type: 'addPhotos', ...photo });
        // Opened from this plant's profile: drop back to it, where the new photos now lead the grid.
        if (app.cameraSpeciesId === result.speciesId) dispatch({ type: 'dismissCamera' });
        else dispatch({ type: 'revealInCodex', route: makePlantDetailRoute(result.speciesId) });
      },
    },
  };
}
