import { type Beam } from './courses.ts'
import { element } from './dom.ts'
import { cloudDuration } from './clouds.ts'
import { courses as courseSpecs, beamX, isStage, type CourseId } from './levels.ts'
import { round } from './round.ts'

function center(beam: Beam) {
  return beam.platform.position.x
}
const cloudTimer = element<HTMLProgressElement>('#cloudTimer')
cloudTimer.max = cloudDuration
function moveBeams(dt: number) {
  round.motionTime += dt
  for (let i = 1; i < round.course.length - 1; i++) {
    const position = round.course[i].platform.position
    const next = beamX(courseSpecs[activeCourse()].motion, round.motionTime, i)
    if (round.grounded && round.checkpoint === i) round.x += next - position.x
    position.x = next
  }
}
function activeCourse(): CourseId {
  if (isStage(round.level)) throw new Error('Brak trasy dla ' + round.level)
  return round.level
}
export { activeCourse, center, cloudTimer, moveBeams }
