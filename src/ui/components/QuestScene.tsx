import type { ReactNode } from 'react';
import { Image, Positioned, PositionedLayer, Spacer, VStack, ZStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { critterPose, fieldPoses, type SpritePose } from '../../logic/sceneMotion';
import { questScenes, type NonEmpty, type SceneField, type SceneProp } from '../questScenes';
import { pixelScene } from '../motion';
import { metrics } from '../tokens';

export interface QuestSceneProps {
  theme: QuestTheme;
  /** Seconds, from the `TimelineView` this is drawn in. Every sprite's pose is worked out from it. */
  time: number;
  /** Hangs in the middle of the scene, in front of the hills and animal and behind the rain or leaves. */
  children?: ReactNode;
}

/** A sprite's pixel nudges, mirroring and quarter turns, as a transform. Swift: `.offset`, `.scaleEffect(x: -1)`, `.rotationEffect`. */
function spriteStyle(pose: Pick<SpritePose, 'shift' | 'lift' | 'flipped' | 'quarterTurns'>) {
  return {
    x: pose.shift * metrics.scenePixel,
    y: -pose.lift * metrics.scenePixel,
    scaleX: pose.flipped ? -1 : 1,
    rotate: pose.quarterTurns * 90,
  };
}

/** One of a short list, by a sprite's stable 0…1 `variant`. */
const pick = <T,>(list: NonEmpty<T>, variant: number): T => list[Math.floor(variant * list.length)] ?? list[0];

function Props({ props }: { props: SceneProp[] }) {
  return (
    <PositionedLayer>
      {props.map((p, i) => (
        <Positioned key={i} x={p.at.x} y={p.at.y}>
          <Image name={p.asset} foreground={p.tint} scale={p.scale} style={{ scaleX: p.flipped ? -1 : 1 }} />
        </Positioned>
      ))}
    </PositionedLayer>
  );
}

function Fields({ fields, time }: { fields: SceneField[]; time: number }) {
  return (
    <PositionedLayer>
      {fields.flatMap((f, fi) =>
        fieldPoses({ ...f, period: pixelScene.loops[f.loop], wanderPeriod: pixelScene.loops.wander }, time).map((pose, i) => (
          <Positioned key={`${fi}-${i}`} x={pose.x} y={pose.y}>
            <VStack spacing="none" opacity={pose.opacity}>
              <Image name={f.asset} foreground={pick(f.tints, pose.variant)} scale={pick(f.scales, pose.variant)} style={spriteStyle(pose)} />
              {f.stem && <Image name={f.stem.asset} foreground={f.stem.tint} />}
            </VStack>
          </Positioned>
        )),
      )}
    </PositionedLayer>
  );
}

/** A strip of the scene along its bottom edge: haze, hills or ground. */
function BottomStrip({ children }: { children: ReactNode }) {
  return (
    <VStack spacing="none" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <Spacer />
      {children}
    </VStack>
  );
}

/**
 * The quest's little world in pixels at the top of its page: sky, hills, the quest's animal going about its business,
 * and weather to match (ripples, rain, falling leaves, pollen, fireflies). Purely decorative, and hidden from VoiceOver.
 * Draws one frame for `time`; wrap it in a `TimelineView` to animate it. Every sprite is a one-colour template tinted
 * from tokens, so the whole scene follows light and dark mode.
 * Swift: `ZStack(alignment: .bottom) { … }` inside `TimelineView`, sprites placed with `.position` in a `GeometryReader`
 * and drawn with `.interpolation(.none)`; `.accessibilityHidden(true)` on the decoration.
 */
export function QuestScene({ theme, time, children }: QuestSceneProps) {
  const scene = questScenes[theme];
  const critter = critterPose(scene.critter.motion, scene.critter.home, pixelScene.loops[scene.critter.loop], time);
  const critterFacing = { ...critter, flipped: critter.flipped !== scene.critter.artFacesLeft };

  return (
    <ZStack frame={{ maxWidth: 'infinity', height: 'questSceneHeight' }} background={scene.sky} clipped>
      <BottomStrip>
        <Image name="sceneHaze" foreground={scene.haze} resizable height="sceneHazeHeight" />
        <VStack frame={{ height: 'sceneGroundHeight' }} />
      </BottomStrip>
      <Props props={scene.backdrop} />
      <Fields fields={scene.skyFields} time={time} />
      <BottomStrip>
        <Image name="sceneHillsFar" foreground={scene.hills} resizable height="sceneHillsHeight" />
      </BottomStrip>
      <BottomStrip>
        <Image name={scene.ground.asset} foreground={scene.ground.tint} resizable height="sceneGroundHeight" />
      </BottomStrip>
      <Props props={scene.props} />
      <PositionedLayer>
        <Positioned x={critter.x} y={critter.y}>
          <Image name={scene.critter.asset} scale={scene.critter.scale} style={spriteStyle(critterFacing)} />
        </Positioned>
      </PositionedLayer>
      {children}
      <Fields fields={scene.frontFields} time={time} />
    </ZStack>
  );
}
