import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (!window.matchMedia) {
      return undefined
    }

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event) => setReduced(event.matches)

    media.addEventListener?.('change', handleChange)
    return () => media.removeEventListener?.('change', handleChange)
  }, [])

  return reduced
}

export function HeroCarousel({
  slides,
  label = 'Homepage visual',
  interval = 6000,
  onActiveChange,
}) {
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [firstReady, setFirstReady] = useState(false)
  const [cycleToken, setCycleToken] = useState(0)
  const reducedMotion = useReducedMotion()
  const hasMultiple = slides.length > 1

  useEffect(() => {
    onActiveChange?.(active)
  }, [active, onActiveChange])

  useEffect(() => {
    if (active >= slides.length) {
      setActive(0)
    }
  }, [active, slides.length])

  useEffect(() => {
    if (!slides.length) {
      return undefined
    }

    let cancelled = false
    const image = new Image()

    const markReady = () => {
      if (!cancelled) {
        setFirstReady(true)
      }
    }

    image.onload = markReady
    image.onerror = markReady
    image.decoding = 'async'
    image.src = slides[0].src

    if (image.complete) {
      markReady()
    }

    return () => {
      cancelled = true
      image.onload = null
      image.onerror = null
    }
  }, [slides])

  useEffect(() => {
    if (
      !firstReady ||
      !hasMultiple ||
      hovered ||
      focused ||
      reducedMotion
    ) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % slides.length)
    }, interval)

    return () => window.clearTimeout(timer)
  }, [
    active,
    cycleToken,
    firstReady,
    focused,
    hasMultiple,
    hovered,
    interval,
    reducedMotion,
    slides.length,
  ])

  useEffect(() => {
    if (!firstReady || !hasMultiple) {
      return undefined
    }

    const next = slides[(active + 1) % slides.length]
    if (!next) {
      return undefined
    }

    const image = new Image()
    image.decoding = 'async'
    image.src = next.src

    return () => {
      image.src = ''
    }
  }, [active, firstReady, hasMultiple, slides])

  const goTo = (index) => {
    const next = (index + slides.length) % slides.length
    setActive(next)
    setCycleToken((token) => token + 1)
  }

  const goPrevious = () => goTo(active - 1)
  const goNext = () => goTo(active + 1)

  const handleKeyDown = (event) => {
    if (!hasMultiple) {
      return
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrevious()
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    }
  }

  if (slides.length === 0) {
    return null
  }

  const activeSlide = slides[active] ?? slides[0]

  return (
    <>
      <link rel="preload" as="image" href={slides[0].src} fetchPriority="high" />

      <div
        className="ph-hero-carousel"
        role="region"
        aria-roledescription={hasMultiple ? 'carousel' : 'image'}
        aria-label={label}
        tabIndex={hasMultiple ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={(event) => {
          if (event.target.matches?.(':focus-visible')) {
            setFocused(true)
          }
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false)
          }
        }}
      >
        <div
          className="ph-hero-carousel__ambient"
          aria-hidden="true"
          style={{
            backgroundImage: `url("${activeSlide.src}")`,
            backgroundPosition:
              activeSlide.ambientPosition ??
              activeSlide.objectPosition ??
              'center',
            opacity: activeSlide.ambientOpacity ?? 0.42,
          }}
        />

        <div className="ph-hero-carousel__stage">
          {slides.map((slide, index) => {
            const isActive = index === active
            const slideStyle = {
              '--ph-slide-mask':
                slide.maskImage ?? `url("${slide.src}")`,
              '--ph-slide-mask-mode':
                slide.maskMode ?? 'luminance, alpha',
              '--ph-slide-composite': slide.maskComposite ?? 'add',
              '--ph-slide-webkit-composite':
                slide.webkitMaskComposite ?? 'source-over',
              '--ph-slide-object-fit': slide.objectFit ?? 'contain',
              '--ph-slide-object-position':
                slide.objectPosition ?? 'center',
              '--ph-slide-object-position-mobile':
                slide.mobileObjectPosition ??
                slide.objectPosition ??
                'center',
              ...(slide.edgeMask
                ? { '--ph-slide-edge-mask': slide.edgeMask }
                : {}),
            }

            return (
              <div
                key={slide.id ?? slide.src}
                className={`ph-hero-slide${isActive ? ' is-active' : ''}${
                  slide.kind === 'photo' ? ' ph-hero-slide--photo' : ''
                }`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}`}
                aria-hidden={!isActive}
                style={slideStyle}
              >
                <img
                  className="ph-hero-slide__image"
                  src={slide.src}
                  alt={slide.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  decoding="async"
                  draggable="false"
                  onLoad={
                    index === 0 ? () => setFirstReady(true) : undefined
                  }
                  onError={
                    index === 0 ? () => setFirstReady(true) : undefined
                  }
                />
                {slide.kind === 'photo' && slide.showGrade !== false ? (
                  <div
                    className="ph-hero-slide__grade"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            )
          })}
        </div>

        {hasMultiple ? (
          <>
            <button
              type="button"
              className="ph-hero-carousel__nav ph-hero-carousel__nav--previous"
              aria-label="Previous slide"
              onClick={goPrevious}
            >
              <ChevronLeft aria-hidden="true" />
            </button>

            <button
              type="button"
              className="ph-hero-carousel__nav ph-hero-carousel__nav--next"
              aria-label="Next slide"
              onClick={goNext}
            >
              <ChevronRight aria-hidden="true" />
            </button>

            <div className="ph-hero-carousel__indicators">
              {slides.map((slide, index) => (
                <button
                  type="button"
                  key={slide.id ?? slide.src}
                  className={`ph-hero-carousel__dot${
                    index === active ? ' is-active' : ''
                  }`}
                  aria-label={`Show slide ${index + 1}: ${slide.alt}`}
                  aria-current={index === active ? 'true' : undefined}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </>
  )
}
