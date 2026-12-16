import { SURVEY_ILLUSTRATIONS } from '../../data/surveyIllustrations'
import { SURVEY_ILLUSTRATION_PATHS } from '../../data/surveyIllustrationPaths'

export default function SurveyOptionArt({ kind, questionId, optionIndex }) {
  const illustration = SURVEY_ILLUSTRATIONS[kind]?.[questionId]?.[optionIndex]
  const drawing = SURVEY_ILLUSTRATION_PATHS[illustration]
  if (!drawing) return null
  return (
    <span className="survey-option-art" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        {drawing.map((layer, index) => <path key={index} {...layer} />)}
      </svg>
    </span>
  )
}
