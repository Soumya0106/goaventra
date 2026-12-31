import React, { useState } from 'react'
import { srcSetFor } from '../../lib/images'

const ERROR_IMG_SRC =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="800" fill="%23e3ebe7"/><text x="600" y="385" text-anchor="middle" font-family="Georgia, serif" font-size="68" fill="%23063d3b">GoAventra</text><text x="600" y="455" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="%2312605e">Photo unavailable</text></svg>'

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  // Remember which URL failed, so a reused element recovers when src changes.
  const [failedSrc, setFailedSrc] = useState<string>()

  const {
    src,
    alt,
    style,
    className,
    loading,
    decoding,
    srcSet,
    sizes,
    ...rest
  } = props
  const didError = failedSrc !== undefined && failedSrc === src
  const loadingStrategy = loading ?? "lazy"
  const decodingStrategy = decoding ?? "async"

  return didError ? (
    <img
      src={ERROR_IMG_SRC}
      alt={alt || 'Package image unavailable'}
      className={className}
      style={style}
      loading="lazy"
      decoding="async"
      data-original-url={src}
      {...rest}
    />
  ) : (
    <img
      // sizes and srcSet come before src so the browser picks one file, once.
      sizes={sizes ?? "(max-width: 767px) 100vw, 400px"}
      srcSet={srcSet ?? srcSetFor(src)}
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={loadingStrategy}
      decoding={decodingStrategy}
      {...rest}
      onError={() => setFailedSrc(src)}
    />
  )
}
