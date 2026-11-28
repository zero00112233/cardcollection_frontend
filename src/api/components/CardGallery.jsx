
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import { Modal } from "react-bootstrap";
import "./CardGallery.css";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

/* Képek elérési útja */

function getImageUrl(path) {
  if (typeof path !== "string") {
    return null;
  }

  const cleanPath = path.trim();

  if (
    !cleanPath ||
    cleanPath.toLowerCase() === "card.jpg"
  ) {
    return null;
  }

  const parts = cleanPath.split("/");

  if (
    parts.some(
      (part) =>
        !part ||
        part === "." ||
        part === ".." ||
        part.includes("\\") ||
        part.includes(":")
    )
  ) {
    return null;
  }

  return `${API_URL}/img/${parts
    .map(encodeURIComponent)
    .join("/")}`;
}

/* Galéria összeállítása */

function getGalleryImages(card) {
  const gallery = new Map();

  const cardName =
    card.name || "Kártyapakli";

  const addImage = (path, alt, caption) => {
    const url = getImageUrl(path);

    if (!url) return;

    const existing = gallery.get(url);

    gallery.set(url, {
      url,

      alt:
        alt?.trim() ||
        existing?.alt ||
        `${cardName} – ${gallery.size + 1}. fénykép`,

      caption:
        caption?.trim() ||
        existing?.caption ||
        "",
    });
  };

  /* Borítókép */

  addImage(
    card.cover_image,
    `${cardName} – borítókép`,
    ""
  );

  /* További képek */

  if (Array.isArray(card.images)) {
    card.images.forEach((image) => {
      addImage(
        image.image_path,
        image.alt_text,
        image.caption
      );
    });
  }

  return Array.from(gallery.values());
}

/* Lapozó vezérlők */

function GalleryControls({
  activeIndex,
  imageCount,
  previousImage,
  nextImage,
}) {
  if (imageCount < 2) {
    return null;
  }

  return (
    <div className="gallery-controls">

      <button
        type="button"
        className="gallery-arrow"
        onClick={previousImage}
        aria-label="Előző fénykép"
      >
        ←
      </button>

      <span
        className="gallery-counter"
        aria-live="polite"
      >
        {activeIndex + 1} / {imageCount}
      </span>

      <button
        type="button"
        className="gallery-arrow"
        onClick={nextImage}
        aria-label="Következő fénykép"
      >
        →
      </button>

    </div>
  );
}

/* Galéria komponens */

function CardGallery({ card }) {
  const [selectedUrl, setSelectedUrl] =
    useState(null);

  const [failedImages, setFailedImages] =
    useState(new Set());

  const [showViewer, setShowViewer] =
    useState(false);

  /* Elérhető fényképek */

  const galleryImages = useMemo(
    () => getGalleryImages(card),
    [card]
  );

  const availableImages = useMemo(
    () =>
      galleryImages.filter(
        (image) => !failedImages.has(image.url)
      ),
    [galleryImages, failedImages]
  );

  const selectedIndex = availableImages.findIndex(
    (image) => image.url === selectedUrl
  );

  const activeIndex =
    selectedIndex >= 0 ? selectedIndex : 0;

  const activeImage =
    availableImages[activeIndex];

  const imageCount = availableImages.length;

  const viewerOpen =
    showViewer && Boolean(activeImage);

  /* Hibás képek kezelése */

  const handleImageError = (url) => {
    setFailedImages((previous) => {
      if (previous.has(url)) {
        return previous;
      }

      const updated = new Set(previous);
      updated.add(url);

      return updated;
    });
  };

  /* Lapozás */

  const stepImage = useCallback(
    (direction) => {
      const count = availableImages.length;

      if (count < 2) return;

      setSelectedUrl((previousUrl) => {
        const previousIndex =
          availableImages.findIndex(
            (image) => image.url === previousUrl
          );

        const currentIndex =
          previousIndex >= 0
            ? previousIndex
            : 0;

        const nextIndex =
          (currentIndex + direction + count) %
          count;

        return availableImages[nextIndex].url;
      });
    },
    [availableImages]
  );

  const previousImage = () => {
    stepImage(-1);
  };

  const nextImage = () => {
    stepImage(1);
  };

  /* Képnézegető megnyitása és bezárása */

  const openViewer = () => {
    if (activeImage) {
      setShowViewer(true);
    }
  };

  const closeViewer = () => {
    setShowViewer(false);
  };

  /* Billentyűzetes lapozás */

  useEffect(() => {
    if (!viewerOpen || imageCount < 2) {
      return;
    }

    const handleKeyDown = (event) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepImage(-1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepImage(1);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };

  }, [viewerOpen, imageCount, stepImage]);

  return (
    <div className="card-gallery">

      {/* Nagyméretű fénykép */}

      <figure className="detail-cover">

        <div className="detail-cover-frame">

          {activeImage ? (

            <button
              type="button"
              className="gallery-image-button"
              onClick={openViewer}
              aria-label={`Fénykép nagyítása: ${activeImage.alt}`}
            >

              <img
                key={activeImage.url}
                src={activeImage.url}
                alt={activeImage.alt}
                className="detail-cover-image"
                onError={() =>
                  handleImageError(activeImage.url)
                }
              />

              <span className="gallery-zoom-hint">

                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="6" />
                  <path d="m15 15 6 6" />
                  <path d="M7 10h6M10 7v6" />
                </svg>

                Nagyítás

              </span>

            </button>

          ) : (

            <div className="detail-cover-placeholder">

              <span
                className="detail-placeholder-symbol"
                aria-hidden="true"
              >
                ♠
              </span>

              <span>
                Fénykép nem áll rendelkezésre
              </span>

            </div>

          )}

        </div>

        {/* Képfelirat */}

        {activeImage?.caption && (
          <figcaption className="gallery-caption">
            {activeImage.caption}
          </figcaption>
        )}

      </figure>

      {/* Lapozógombok */}

      <GalleryControls
        activeIndex={activeIndex}
        imageCount={imageCount}
        previousImage={previousImage}
        nextImage={nextImage}
      />

      {/* Bélyegképek */}

      {imageCount > 1 && (

        <div
          className="gallery-thumbnails"
          aria-label="További fényképek"
        >

          {availableImages.map((image, index) => (

            <button
              type="button"
              key={image.url}
              className={`gallery-thumbnail ${
                index === activeIndex
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setSelectedUrl(image.url)
              }
              aria-label={`${index + 1}. fénykép: ${image.alt}`}
              aria-pressed={index === activeIndex}
            >

              <img
                src={image.url}
                alt=""
                loading="lazy"
                onError={() =>
                  handleImageError(image.url)
                }
              />

            </button>

          ))}

        </div>

      )}

      {/* Teljes képernyős képnézegető */}

      <Modal
        show={viewerOpen}
        onHide={closeViewer}
        fullscreen
        keyboard
        restoreFocus
        className="gallery-viewer"
        aria-labelledby="gallery-viewer-title"
      >

        <Modal.Header>

          <Modal.Title
            as="h2"
            id="gallery-viewer-title"
            className="gallery-viewer-title"
          >
            {card.name || "Kártyapakli"}
          </Modal.Title>

          <button
            type="button"
            className="gallery-viewer-close"
            onClick={closeViewer}
            aria-label="Képnézegető bezárása"
          >
            ×
          </button>

        </Modal.Header>

        <Modal.Body>

          {activeImage && (

            <>
              <div className="gallery-viewer-stage">

                <img
                  key={activeImage.url}
                  src={activeImage.url}
                  alt={activeImage.alt}
                  className="gallery-viewer-image"
                  onError={() =>
                    handleImageError(activeImage.url)
                  }
                />

              </div>

              {activeImage.caption && (
                <p className="gallery-viewer-caption">
                  {activeImage.caption}
                </p>
              )}

              <GalleryControls
                activeIndex={activeIndex}
                imageCount={imageCount}
                previousImage={previousImage}
                nextImage={nextImage}
              />

            </>

          )}

        </Modal.Body>

      </Modal>

    </div>
  );
}

export default CardGallery;
