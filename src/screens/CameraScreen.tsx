import { AnimatePresence, motion } from 'framer-motion';
import { HStack, SafeAreaInset, ScrollView, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { CameraViewfinder } from '../ui/components/CameraViewfinder';
import { CameraControlButton } from '../ui/components/CameraControlButton';
import { ShutterButton } from '../ui/components/ShutterButton';
import { ScanPreview } from '../ui/components/ScanPreview';
import { ProgressBar } from '../ui/components/ProgressBar';
import { AnalysisStepRow } from '../ui/components/AnalysisStepRow';
import { ResultBadge } from '../ui/components/ResultBadge';
import { DetailTable } from '../ui/components/DetailTable';
import { FieldNoteCard } from '../ui/components/FieldNoteCard';
import { PillButton } from '../ui/components/PillButton';
import { CareReportCard } from '../ui/components/CareReportCard';
import { colorVar } from '../ui/theme';
import { spring } from '../ui/motion';
import { useCameraViewModel } from '../viewmodels/useCameraViewModel';

/** Figma: "CAMERA", "CAMERA 2", "CAMERA 3". Presented as a full screen cover. */
export function CameraScreen() {
  const { state, actions } = useCameraViewModel();
  const header = <ScreenHeader actionTitle="CLOSE CAMERA ×" onAction={actions.close} />;

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={state.phase}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={spring('smooth')}
          style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minHeight: 0, alignSelf: 'stretch' }}
        >
          {state.phase === 'viewfinder' && (
            <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              <SafeAreaInset edge="top" />
              {header}
              <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'l', top: 'm' }}>
                <CameraViewfinder
                  hint={state.hint}
                  exposureLabel={state.exposureLabel}
                  focusPoint={state.focusPoint}
                  onFocus={actions.focus}
                />
              </VStack>
              <Spacer />
              <HStack alignment="top" frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'huge', bottom: 'xl' }}>
                <VStack padding={{ top: 'm' }}>
                  <CameraControlButton icon="iconGallery" label="LIBRARY" onTap={actions.pickFromLibrary} />
                </VStack>
                <Spacer />
                {/* NATIVE: haptic — UIImpactFeedbackGenerator(style: .medium) on shutter */}
                <ShutterButton onTap={actions.capture} />
                <Spacer />
                <VStack padding={{ top: 'm' }}>
                  <CameraControlButton icon="iconFlash" label="FLASH" isActive={state.isFlashOn} onTap={actions.toggleFlash} />
                </VStack>
              </HStack>
              <SafeAreaInset edge="bottom" />
            </VStack>
          )}

          {state.phase === 'analyzing' && (
            <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              <SafeAreaInset edge="top" />
              {header}
              <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'l', top: 'm' }}>
                <ScanPreview progress={state.progress} isLeafDetected={state.steps[0]?.state === 'done'} />
              </VStack>
              <VStack alignment="leading" frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'xxl', top: 'xxl' }}>
                <Text style="title">Analyzing photo</Text>
                <HStack alignment="lastTextBaseline" frame={{ maxWidth: 'infinity' }} padding={{ bottom: 's' }}>
                  <Text style="caption2" tracking="button">
                    {state.matchingLabel}
                  </Text>
                  <Spacer />
                  <Text style="subheadline" weight="light">
                    {state.progressLabel}
                  </Text>
                </HStack>
                <ProgressBar value={state.progress} />
                <VStack spacing="s" frame={{ maxWidth: 'infinity' }} padding={{ top: 'xxl' }}>
                  {state.steps.map((step, index) => (
                    <AnalysisStepRow
                      key={step.id}
                      label={step.label}
                      state={step.state}
                      showsDivider={index < state.steps.length - 1}
                    />
                  ))}
                </VStack>
              </VStack>
            </VStack>
          )}

          {state.phase === 'result' && state.species && (
            <ScrollView>
              <VStack spacing="m" padding={{ horizontal: 'xxl', bottom: 'xxl' }}>
                <SafeAreaInset edge="top" />
                <ResultBadge
                  glyph={state.species.glyph}
                  topLabel={state.result?.isNewEntry ? 'NEW ENTRY ✦' : 'ALREADY COLLECTED'}
                  bottomLabel={state.codexTag}
                />
                <VStack spacing="xxs">
                  <Text style="caption2" tracking="title">
                    {state.confidenceLabel}
                  </Text>
                  <Text style="title" multilineTextAlignment="center">
                    {state.species.commonName}
                  </Text>
                  <Text style="subheadline" italic>
                    {state.species.scientificName}
                  </Text>
                </VStack>
                <VStack spacing="m" frame={{ maxWidth: 'infinity' }} padding={{ top: 'xs' }}>
                  <DetailTable rows={state.resultDetails} />
                  <FieldNoteCard text={state.species.fieldNote} />
                  <CareReportCard
                    step={state.careStep}
                    conditions={state.careOptions}
                    recipient={state.careRecipient}
                    sentSummary={state.careSentSummary}
                    canSend={state.canSendCare}
                    onStart={actions.startCareReport}
                    onToggle={actions.toggleCareCondition}
                    onSend={actions.sendCareReport}
                    onCancel={actions.cancelCareReport}
                  />
                  <PillButton title={state.primaryActionTitle} size="large" fullWidth onTap={actions.confirmResult} />
                  <Text style="caption" tracking="label" onTap={actions.retake}>
                    RETAKE
                  </Text>
                </VStack>
                <SafeAreaInset edge="bottom" />
              </VStack>
            </ScrollView>
          )}
        </motion.div>
      </AnimatePresence>

      {state.phase === 'result' && (
        <VStack frame={{ maxWidth: 'infinity' }}>
          <SafeAreaInset edge="top" />
          {header}
        </VStack>
      )}

      <AnimatePresence>
        {state.phase === 'analyzing' && (
          <motion.div
            key="flash"
            aria-hidden
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={spring('smooth')}
            style={{ alignSelf: 'stretch', flex: '1 1 0', backgroundColor: colorVar('overlayText'), pointerEvents: 'none' }}
          />
        )}
      </AnimatePresence>
    </ZStack>
  );
}
