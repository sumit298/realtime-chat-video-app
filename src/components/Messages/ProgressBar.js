import React from 'react'
import { Progress } from 'semantic-ui-react'

export default function ProgressBar({ uploadPercent, uploadState }) {
  if (uploadState !== 'UPLOADING') return null
  return (
    <div className="mb-2 px-1">
      <Progress inverted percent={uploadPercent} progress indicating size="tiny" className="!mb-0" />
    </div>
  )
}
