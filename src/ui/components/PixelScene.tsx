import type { ReactNode } from 'react';
import { Image, Positioned, PositionedLayer, Spacer, VStack, ZStack } from '../primitives';
import { critterPose, fieldPoses, type SpritePose } from '../../logic/sceneMotion';
import type { NonEmpty, SceneCritter, SceneField, SceneProp, SceneRecipe } from '../sceneRecipe';
import { pixelScene } from '../motion';
import { metrics, type MetricToken } from '../tokens';

export interface PixelSceneProps {
  recipe: SceneRecipe;
  /** The hills and ground keep their size along the bottom; a taller scene just has more sky. */
  height: MetricToken;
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

function Critter({ critter, time }: { critter: SceneCritter; time: number }) {
  const pose = critterPose(critter.motion, critter.home, pixelScene.loops[critter.loop], time);
  const facing = { ...pose, flipped: pose.flipped !== critter.artFacesLeft };
  return (
    <PositionedLayer>
      <Positioned x={pose.x} y={pose.y}>
        <Image name={critter.asset} scale={critter.scale} style={spriteStyle(facing)} />
      </Positioned>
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
 * A little world in pixels: sky, hills, an animal going about its business, and weather to match (ripples, rain,
 * falling leaves, pollen, fireflies, fog). Used for each quest (`questScenes`) and for today on the feed
 * (`todayScene`). Purely decorative, and hidden from VoiceOver.
 * Draws one frame for `time`; wrap it in a `TimelineView` to animate it. Every sprite is a one-colour template tinted
 * from tokens, so the whole scene follows light and dark mode.
 * Swift: `ZStack(alignment: .bottom) { … }` inside `TimelineView`, sprites placed with `.position` in a `GeometryReader`
 * and drawn with `.interpolation(.none)`; `.accessibilityHidden(true)` on the decoration.
 */
export function PixelScene({ recipe: scene, height, time, children }: PixelSceneProps) {
  return (
    <ZStack frame={{ maxWidth: 'infinity', height }} background={scene.sky} clipped>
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
      {scene.critter && <Critter critter={scene.critter} time={time} />}
      <Fields fields={scene.frontFields} time={time} />
      {/* Labels and buttons on top, so rain and fog never cross the text. */}
      {children}
    </ZStack>
  );
}
