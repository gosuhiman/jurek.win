import { named } from './modelParts.ts'
import { type Object3D, MathUtils } from 'three'

const { clamp, damp, lerp, smoothstep } = MathUtils
const tau = 2 * Math.PI
const thigh = 0.155,
  shin = 0.14

function bind(model: Object3D, prefix: string) {
  const find = (name: string) => named(model, name)
  const bone = (name: string) => find(prefix + name)
  const limbs = ['L', 'R'].map((side, i) => ({
    sign: i ? 1 : -1,
    hip: bone('Leg' + side),
    knee: bone('Knee' + side),
    foot: bone('Ankle' + side),
    shoulder: bone('Arm' + side),
    elbow: bone('Elbow' + side),
    hand: bone('Wrist' + side),
    eye: find((prefix ? 'Glow' : 'Eye') + side),
  }))
  const body = find(prefix ? 'Shade' : 'Traveler')
  const rig = { body, hips: bone('Hips'), spine: bone('Spine'), neck: bone('Neck'), limbs }
  if (!prefix) {
    const pack = bone('Satchel')
    return { ...rig, pack, packHeight: pack.position.y, braids: bone('Braids'), dress: bone('Dress') }
  }
  return { ...rig, cape: find('Mantle'), mid: find('CapeMid'), hem: find('CapeHem') }
}

// The planted foot moves backwards in local space at the speed of the ground.
// During recovery the heel rises first, then the knee leads the foot forwards.
function footPath(phase: number) {
  const t = phase > 0.5 ? phase - 1 : phase
  if (Math.abs(t) <= 0.08) return { reach: 2 * t, lift: 0, pitch: 0 }
  const u = (phase - 0.08) / 0.84
  const swing = Math.sin(Math.PI * u)
  return {
    reach: 0.16 * Math.cos(Math.PI * u) + 0.14 * Math.sin(tau * u),
    lift: swing * (0.163 + 0.048 * Math.sin(tau * u)),
    pitch: swing * (-0.32 - 0.49 * Math.cos(Math.PI * u)),
  }
}

// Solve the two bone chain in the sagittal plane, then level the sole.
function plant(reach: number, drop: number, pitch: number) {
  const distance = clamp(Math.hypot(reach, drop), 0.059, thigh + shin)
  const bend = Math.acos(
    clamp((distance * distance - thigh * thigh - shin * shin) / (2 * thigh * shin), -1, 1),
  )
  const angle = Math.atan2(reach, drop) + Math.atan2(shin * Math.sin(bend), thigh + shin * Math.cos(bend))
  return { hip: angle, knee: -bend, foot: pitch - angle + bend }
}

type Rig = ReturnType<typeof bind>
type Limb = Rig['limbs'][number]
// Project the tilted sole ellipsoid onto the vertical axis in ankle space.
// The rounded heel can touch first while the landing pose blends in.
function soleDepth(pitch: number, shade: boolean) {
  const c = Math.cos(pitch),
    s = Math.sin(pitch)
  return shade
    ? 0.09 * c - 0.061 * s + Math.hypot(0.045 * c, 0.228 * s)
    : 0.085 * c - 0.055 * s + Math.hypot(0.052 * c, 0.223 * s)
}

function limbPose(rig: Rig, part: Limb, state: Pose) {
  const { phase, run, time, air, rope, climb, slide, boat, win, lead, up, fall, land, turn } = state
  const sign = part.sign
  const t = (phase + (sign > 0 ? 0.5 : 0)) % 1
  const path = footPath(t)
  const swing = Math.sin(tau * t)
  const step = Math.sin(time * 13) * sign
  const front = lead === sign
  const lift = run * path.lift
  const pitch = run * path.pitch
  const drop = rig.hips.position.y - soleDepth(pitch, 'cape' in rig) - lift
  const planted = plant(-run * path.reach, Math.max(0.05, drop), pitch)
  let { hip, knee, foot } = planted
  let arm = -0.13 - 0.36 * run + 0.85 * swing * run + 0.055 * Math.sin(2.4 * time + sign)
  let flex = 0.21 + run * (0.73 + 0.24 * swing)
  let spread = 0.29 + 0.13 * run + 0.044 * Math.cos(time * 2.7 + sign)
  let wrist = 0.08 + 0.21 * run * swing

  // Keep different lead and trailing legs from take-off through the apex.
  const tuck = 1 - up - fall
  hip = lerp(hip, front ? 1.21 + 0.53 * tuck - 0.85 * fall : -0.44 + 0.46 * fall, air)
  knee = lerp(knee, front ? -1.11 - 0.48 * tuck + 0.72 * fall : -0.96 - 0.42 * up + 0.42 * fall, air)
  foot = lerp(foot, front ? -0.19 - 0.31 * tuck : 0.46 - 0.19 * fall, air)
  arm = lerp(arm, (front ? -0.99 : 1.26 + 0.54 * up) * (1 - 0.84 * fall), air)
  flex = lerp(flex, (front ? 0.32 : 0.71) - 0.22 * fall, air)
  spread = lerp(spread, 0.59 + 0.72 * fall + 0.17 * (1 - up), air)
  arm -= 0.55 * land
  spread += 0.36 * land

  spread = lerp(spread, 1.42 + 0.1 * step - sign * state.lean, rope)
  arm = lerp(arm, 0.18 + 0.12 * swing, rope)
  flex = lerp(flex, 0.12, rope)
  wrist = lerp(wrist, -0.23, rope)

  arm = lerp(arm, 1.65 + 0.74 * step, climb)
  flex = lerp(flex, 0.62 - 0.43 * step, climb)
  spread = lerp(spread, 0.48, climb)
  hip = lerp(hip, 1.12 - 0.57 * step, climb)
  knee = lerp(knee, -0.91 + 0.44 * step, climb)
  foot = lerp(foot, -0.24, climb)

  hip = lerp(hip, 1.34 + 0.1 * sign, slide)
  knee = lerp(knee, -0.25, slide)
  foot = lerp(foot, -0.37, slide)
  arm = lerp(arm, -0.46, slide)
  spread = lerp(spread, 1.22 + 0.16 * step, slide)
  flex = lerp(flex, 0.26, slide)

  arm = lerp(arm, 0.74 + 0.1 * sign * turn, boat)
  flex = lerp(flex, 0.85, boat)
  spread = lerp(spread, 0.18, boat)
  arm = lerp(arm, 2.53 + 0.22 * step, win)
  spread = lerp(spread, 0.93 + 0.17 * step, win)
  flex = lerp(flex, 0.38 + 0.22 * step, win)
  wrist = lerp(wrist, 0.31 * step, win)

  part.hip.rotation.set(hip, 0, sign * air * 0.15)
  part.knee.rotation.x = knee
  part.foot.rotation.x = foot
  part.shoulder.rotation.set(arm, 0, sign * spread)
  part.elbow.rotation.x = flex
  part.hand.rotation.set(wrist, 0, sign * 0.08)
  const blink = (time + sign * 0.003) % 3.73
  part.eye.scale.y = 1 - 0.93 * Math.sin(Math.PI * Math.min(1, blink / 0.15))
  return thigh * Math.cos(hip) + shin * Math.cos(hip + knee) + soleDepth(hip + knee + foot, 'cape' in rig)
}

function pose(rig: Rig, state: Pose) {
  const { time, phase, turn, lean, run, air, rope, climb, slide, boat, win, land, up, fall } = state
  const breath = Math.sin(time * 2.85)
  const swing = Math.sin(tau * phase)
  const stride = run * (1 - air) * (1 - climb) * (1 - slide) * (1 - boat)
  const bounce = -Math.cos(2 * tau * phase)
  const twist = -swing * stride
  const balance =
    lean + 0.14 * turn + 0.065 * twist + rope * 0.09 * Math.sin(time * 4) + win * 0.07 * Math.sin(time * 9)
  const bend =
    -0.24 * stride - 0.34 * land - 0.16 * boat + 0.22 * slide + air * (0.11 - 0.27 * up) - 0.06 * win
  const lift = 0.006 * breath + 0.012 * Math.sin(time * 6) * boat
  rig.hips.position.y = 0.417 + lift + 0.064 * bounce * stride - 0.109 * land - 0.071 * boat - 0.163 * slide
  rig.hips.position.x = 0.022 * Math.cos(tau * phase) * stride + 0.047 * Math.sin(time * 13) * climb
  rig.hips.rotation.y = 0.097 * twist
  rig.spine.rotation.set(bend, -0.29 * twist + 0.068 * Math.sin(time * 13) * climb + 0.029 * breath, balance)
  rig.spine.position.y = 0.05 + 0.01 * breath + 0.019 * air - 0.019 * land
  rig.neck.rotation.set(
    -bend * 0.65 + 0.16 * up * air - 0.15 * fall * air + 0.23 * climb + 0.033 * breath,
    0.153 * twist + 0.26 * turn + 0.082 * Math.sin(time * 1.72) * (1 - run),
    -0.54 * balance + 0.032 * Math.sin(time * 1.4),
  )
  let clearance = 0
  for (const limb of rig.limbs) clearance = Math.max(clearance, limbPose(rig, limb, state))
  if (state.supported) rig.hips.position.y = Math.max(rig.hips.position.y, clearance)
  if ('cape' in rig) {
    const wind = 0.24 * stride + 0.39 * air + 0.13 * boat
    rig.cape.rotation.set(-0.04 - wind + 0.032 * Math.sin(time * 4), -0.19 * turn, -0.05 * twist)
    rig.mid.rotation.set(
      -0.12 - wind * 0.57 + 0.12 * Math.sin(time * 6 - 0.7),
      -0.2 * turn,
      0.08 * Math.sin(time * 4),
    )
    rig.hem.rotation.set(
      0.16 * Math.sin(time * 7 - 1.6) - 0.31 * fall * air + 0.19 * land,
      0.11 * Math.sin(time * 4),
      -0.22 * turn,
    )
  } else {
    rig.pack.rotation.x = -0.042 - 0.083 * stride * (1 + bounce) - 0.14 * air
    rig.pack.position.y = rig.packHeight + 0.018 * stride * Math.sin(2 * tau * phase - 0.6) - 0.026 * land
    rig.dress.scale.set(
      1 + 0.06 * stride,
      1 - 0.28 * air - 0.22 * stride - 0.41 * slide - 0.27 * land,
      1 + 0.32 * air + 0.18 * stride,
    )
    rig.dress.rotation.x = 0.16 * slide + 0.06 * stride
    rig.braids.rotation.x = -0.05 - 0.19 * stride - 0.26 * air + 0.062 * Math.sin(time * 6)
    rig.braids.rotation.z = -0.12 * turn - 0.067 * twist
  }
}

const layers = ['rope', 'climb', 'slide', 'boat', 'win'] as const
type Mode = (typeof layers)[number] | 'ground' | 'air'
const rest = {
  phase: 0,
  run: 0,
  turn: 0,
  lean: 0,
  air: 0,
  lead: 1,
  fall: 0,
  up: 0,
  land: 0,
  velocity: 0,
  rope: 0,
  climb: 0,
  slide: 0,
  boat: 0,
  win: 0,
  supported: true,
}
export type Pose = typeof rest & { time: number }

export function makeAnimator(model: Object3D, offset = 0) {
  const traveler = bind(model, '')
  const shade = bind(model, 'Shade')
  const state = { time: 1 + offset, ...rest }
  let mode: Mode = 'ground',
    wasFlying = false
  let pace = 0,
    velocity = 0,
    targetLean = 0,
    facing = 0,
    impact = 0,
    age = 0

  function reset(angle = 0) {
    model.rotation.set(0, angle, 0)
    facing = angle
    mode = 'ground'
    pace = velocity = targetLean = impact = age = 0
    wasFlying = false
    Object.assign(state, rest)
  }
  reset(model.rotation.y)
  function move(next: Mode, dx = 0, ds = 0, vy = 0, lean = 0, heading?: number) {
    mode = next
    velocity = vy
    targetLean = lean
    pace = Math.min(1, Math.hypot(dx, ds))
    if (heading !== undefined) facing = heading
    else if (pace > 0.001) facing = Math.atan2(-dx, ds)
  }
  function tick(dt: number, remoteState?: Pose) {
    const rig = shade.body.visible ? shade : traveler
    if (remoteState) return pose(rig, remoteState)
    state.time += dt
    const walking = mode === 'ground' || mode === 'rope'
    state.supported = walking || mode === 'win'
    const flying = mode === 'air'
    if (flying && !wasFlying) state.lead = state.phase < 0.5 ? 1 : -1
    if (walking && wasFlying) {
      impact = clamp(-state.velocity / 8, 0.26, 1)
      age = 0
    }
    wasFlying = flying
    age += dt
    state.land = impact * Math.sin(Math.PI * Math.min(1, age / 0.216)) ** 2
    state.velocity = velocity
    if (flying) {
      state.up = smoothstep(velocity, 0, 7)
      state.fall = smoothstep(-velocity, 0, 6)
    }
    state.air = damp(state.air, Number(flying), flying ? 24 : 31, dt)
    state.run = damp(state.run, walking ? pace : 0, walking && pace ? 17 : 22, dt)
    if (walking) state.phase = (state.phase + 2.4 * dt * Math.max(pace, state.run)) % 1
    for (const layer of layers) state[layer] = damp(state[layer], Number(layer === mode), 16, dt)
    const delta = Math.atan2(Math.sin(facing - model.rotation.y), Math.cos(facing - model.rotation.y))
    state.turn = damp(state.turn, clamp(delta, -1, 1), 12, dt)
    state.lean = damp(state.lean, targetLean, 12, dt)
    model.rotation.y += clamp(delta, -dt * 17, dt * 17)
    pose(rig, state)
  }
  return { move, tick, reset, state }
}
