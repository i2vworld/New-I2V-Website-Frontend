import { useEffect, useMemo, useState } from 'react'

function layoutClass(index, total) {
  if (total === 1) {
    return ' is-feature is-solo'
  }

  if (total === 2) {
    return ' is-half'
  }

  if (total === 3) {
    return index === 0
      ? ' is-feature is-feature--three'
      : ' is-third'
  }

  if (index === 0) {
    return ' is-feature'
  }

  if (index === 3) {
    return ' is-wide'
  }

  return ''
}

export function GalleryGrid({ images, showFilters = true }) {
  const categories = useMemo(
    () => ['All', ...new Set(images.map((image) => image.category))],
    [images],
  )
  const [filter, setFilter] = useState('All')
  const [activeIndex, setActiveIndex] = useState(null)

  const filtered = useMemo(
    () =>
      filter === 'All'
        ? images
        : images.filter((image) => image.category === filter),
    [filter, images],
  )

  const activeImage =
    activeIndex === null ? null : filtered[activeIndex] ?? null

  useEffect(() => {
    if (activeIndex === null) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveIndex(null)
      }

      if (event.key === 'ArrowRight') {
        setActiveIndex((index) => (index + 1) % filtered.length)
      }

      if (event.key === 'ArrowLeft') {
        setActiveIndex(
          (index) => (index - 1 + filtered.length) % filtered.length,
        )
      }
    }

    document.body.classList.add('is-scroll-locked')
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.classList.remove('is-scroll-locked')
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeIndex, filtered.length])

  const closeLightbox = () => setActiveIndex(null)
  const goPrevious = () =>
    setActiveIndex(
      (index) => (index - 1 + filtered.length) % filtered.length,
    )
  const goNext = () =>
    setActiveIndex((index) => (index + 1) % filtered.length)

  return (
    <div className="pg-gallery">
      {showFilters ? (
        <div className="pg-gallery__filters" aria-label="Filter gallery">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`pg-gallery__filter${
                filter === category ? ' is-active' : ''
              }`}
              onClick={() => {
                setFilter(category)
                setActiveIndex(null)
              }}
            >
              {category}
            </button>
          ))}
        </div>
      ) : null}

      <div className="pg-gallery__grid">
        {filtered.map((image, index) => (
          <button
            key={image.id}
            type="button"
            className={`pg-gallery__item${layoutClass(
              index,
              filtered.length,
            )}`}
            onClick={() => setActiveIndex(index)}
            aria-label={`Open image: ${image.alt}`}
          >
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
            />
            <span className="pg-gallery__overlay">
              <span className="pg-gallery__category">{image.category}</span>
              <span className="pg-gallery__expand" aria-hidden="true">
                View image
              </span>
            </span>
          </button>
        ))}
      </div>

      {activeImage ? (
        <div
          className="pg-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt}
          onClick={closeLightbox}
        >
          <div
            className="pg-lightbox__panel"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pg-lightbox__close"
              onClick={closeLightbox}
              aria-label="Close gallery"
            >
              ×
            </button>
            <img
              className="pg-lightbox__image"
              src={activeImage.src}
              alt={activeImage.alt}
            />
            <div className="pg-lightbox__footer">
              <button
                type="button"
                className="pg-lightbox__nav"
                onClick={goPrevious}
                aria-label="Previous image"
              >
                ←
              </button>
              <p>{activeImage.alt}</p>
              <button
                type="button"
                className="pg-lightbox__nav"
                onClick={goNext}
                aria-label="Next image"
              >
                →
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
