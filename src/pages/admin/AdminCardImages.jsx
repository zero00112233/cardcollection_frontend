
import { useEffect, useRef, useState } from "react";
import MyAxios from "../../api/MyAxios";

import "./AdminCardImages.css";
import "./AdminCardImagesUpload.css";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function fileSignature(file) {
  return JSON.stringify([file.name, file.size, file.lastModified, file.type]);
}

function validateSelectedFile(file) {
  if (
    !/\.(jpe?g|png|webp)$/i.test(file.name) ||
    (file.type && !ALLOWED_TYPES.includes(file.type))
  ) {
    return "Csak JPG, PNG és WEBP képek tölthetők fel.";
  }
  if (file.size === 0) return "A fájl üres.";
  if (file.size > MAX_FILE_SIZE) {
    return "A fénykép mérete legfeljebb 8 MB lehet.";
  }
  return "";
}

function uploadErrorDetails(error) {
  const status = error.response?.status;
  switch (status) {
    case 401:
      return { message: "A munkameneted lejárt. Jelentkezz be újra.", stop: true };
    case 403:
      return { message: "Nincs jogosultságod a feltöltéshez.", stop: true };
    case 404:
      return { message: "A pakli vagy a feltöltési végpont nem található. Frissítsd az oldalt.", stop: true };
    case 413:
      return { message: "A fájl meghaladja a szerver feltöltési korlátját.", stop: false };
    case 419:
      return { message: "A munkamenet ellenőrzése sikertelen. Próbálkozz újra, vagy jelentkezz be ismét.", stop: true };
    case 422:
      return {
        message: error.response.data?.errors?.image?.[0] ||
          error.response.data?.message ||
          "A kiválasztott fénykép nem megfelelő.",
        stop: false,
      };
    default:
      return {
        message: "A feltöltés eredménye nem ellenőrizhető. Frissítsd az oldalt, és ellenőrizd a galériát, mielőtt újra feltöltenéd ezt a képet.",
        uncertain: true,
        stop: true,
      };
  }
}

function QueuedPhoto({ entry, busy, onRemove }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(entry.file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [entry.file]);

  return (
    <li className={`admin-upload-queue-item ${entry.message ? "has-error" : ""}`}>
      <div className="admin-upload-thumbnail">
        {previewUrl && <img src={previewUrl} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="admin-upload-file-info">
        <p className="admin-upload-file-name">{entry.file.name}</p>
        <p className="admin-upload-file-size">
          {(entry.file.size / 1024 / 1024).toFixed(2)} MB
        </p>
        {entry.message && (
          <p className="admin-upload-file-error">{entry.message}</p>
        )}
      </div>
      <button
        type="button"
        className="admin-upload-remove"
        onClick={() => onRemove(entry.id)}
        disabled={busy}
        aria-label={`Kiválasztásból eltávolítás: ${entry.file.name}`}
      >
        ×
      </button>
    </li>
  );
}

const API_URL = (
  import.meta.env.VITE_API_URL ||
  MyAxios.defaults.baseURL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

/* =========================================
   Kép elérési útja
   ========================================= */

function getImageUrl(path) {
  const filename = String(path ?? "").trim();

  if (
    !filename ||
    filename.toLowerCase() === "card.jpg" ||
    /[\\:]/.test(filename)
  ) {
    return null;
  }

  const parts = filename.split("/");

  if (
    parts.some((part) =>
      ["", ".", ".."].includes(part)
    )
  ) {
    return null;
  }

  return `${API_URL}/img/${
    parts.map(encodeURIComponent).join("/")
  }`;
}

/* =========================================
   Meglévő fényképek összegyűjtése
   ========================================= */

function getPhotos(card) {
  const photos = new Map();

  const cover = String(
    card.cover_image ?? ""
  ).trim();

  if (getImageUrl(cover)) {
    photos.set(cover, {
      path: cover,
      isCover: true,
    });
  }

  for (const image of card.images ?? []) {
    const path = String(
      image.image_path ?? ""
    ).trim();

    if (!getImageUrl(path)) continue;

    if (!photos.has(path)) {
      photos.set(path, {
        path,
        isCover: path === cover,
      });
    }
  }

  return Array.from(photos.values());
}

/* =========================================
   Fénykép megjelenítése
   ========================================= */


function PhotoThumbnail({
  photo,
  index,
  onRemove,
  onSetCover,
  busy,
  removing,
  settingCover,
}) {
  const [failed, setFailed] = useState(false);

  return (
    <article
      className={`admin-photo-item ${
        photo.isCover ? "is-cover" : ""
      }`}
    >

      <label className="admin-photo-choice">

        <input
          type="radio"
          name="admin-cover-photo"
          className="admin-photo-radio"
          checked={photo.isCover}
          onChange={() => onSetCover(photo)}
          disabled={busy || failed}
          aria-label={`${index + 1}. fénykép kiválasztása borítóként`}
        />

        <div className="admin-photo-frame">

          {failed ? (
            <span>Nem elérhető</span>
          ) : (
            <img
              src={getImageUrl(photo.path)}
              alt={`A pakli ${index + 1}. fényképe`}
              loading="lazy"
              onError={() => setFailed(true)}
            />
          )}

        </div>

        <div className="admin-photo-label">

          {photo.isCover ? (
            <span className="admin-photo-cover">
              ★ Borítókép
            </span>
          ) : (
            <span>
              {settingCover
                ? "Beállítás..."
                : `${index + 1}. fénykép`}
            </span>
          )}

        </div>

      </label>

      <button
        type="button"
        className="admin-photo-delete"
        onClick={() => onRemove(photo)}
        disabled={busy}
      >
        {removing ? "Törlés..." : "Törlés"}
      </button>

    </article>
  );
}


/* =========================================
   Fényképkezelő komponens
   ========================================= */

function AdminCardImages({
  card,
  onUploaded,
  onRemoved,
  onCoverChanged,
}) {
  const inputRef = useRef(null);

  const nextId = useRef(0);
  const uploadController = useRef(null);
  const [queue, setQueue] = useState([]);
  const [progress, setProgress] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingPath, setDeletingPath] = useState(null);
  const [removeStatus, setRemoveStatus] = useState(null);
  const [settingCoverPath, setSettingCoverPath] = useState(null);

  const busy =
    uploading ||
    deletingPath !== null ||
    settingCoverPath !== null;
  const photos = getPhotos(card);

  // A komponens elhagyása után ne induljon el újabb feltöltés.
  // A szerveren a már beérkezett kérés ettől még befejeződhet.
  useEffect(() => () => {
    uploadController.current?.abort();
  }, []);

  const hasUncertainUpload = queue.some((entry) => entry.uncertain);

  function handleFileChange(event) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selected.length || busy) return;

    setSuccess("");
    setRemoveStatus(null);

    const validEntries = [];
    const rejected = [];
    const seen = new Set(queue.map((entry) => fileSignature(entry.file)));

    for (const file of selected) {
      const problem = validateSelectedFile(file);
      if (problem) {
        rejected.push(`${file.name}: ${problem}`);
        continue;
      }

      const signature = fileSignature(file);
      if (seen.has(signature)) continue;
      seen.add(signature);

      validEntries.push({
        id: ++nextId.current,
        file,
        message: "",
        uncertain: false,
      });
    }

    setQueue((previous) => {
      const existing = new Set(previous.map((entry) => fileSignature(entry.file)));
      return [
        ...previous,
        ...validEntries.filter((entry) => !existing.has(fileSignature(entry.file))),
      ];
    });

    setError(rejected.join("\n"));
  }

  function removeSelection(id) {
    if (busy) return;
    setQueue((previous) => previous.filter((entry) => entry.id !== id));
  }

  function clearSelection() {
    if (busy) return;
    setQueue([]);
    setError("");
    setSuccess("");
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleUpload(event) {
    event.preventDefault();
    event.stopPropagation();

    if (busy || uploadController.current || !queue.length || hasUncertainUpload) return;
    if (typeof onUploaded !== "function") {
      setError("A galéria frissítéséhez hiányzik az onUploaded visszahívás.");
      return;
    }

    const batch = [...queue];
    const total = batch.length;
    const endpoint = `/api/cards/${encodeURIComponent(card.card_id)}/images`;
    const controller = new AbortController();
    uploadController.current = controller;

    setUploading(true);
    setError("");
    setSuccess("");
    setRemoveStatus(null);
    setQueue((previous) => previous.map((entry) => ({ ...entry, message: "" })));
    setProgress({ total, processed: 0, succeeded: 0, currentName: "" });

    let processed = 0;
    let succeeded = 0;
    let rejected = 0;
    let stopMessage = "";

    try {
      // Egy érvényes CSRF-süti elegendő a teljes adaghoz.
      try {
        await MyAxios.get("/sanctum/csrf-cookie", {
          signal: controller.signal,
          timeout: 15000,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        const details = uploadErrorDetails(error);
        setError(details.uncertain
          ? "Nem sikerült előkészíteni a feltöltést. Egyetlen kép feltöltése sem indult el."
          : details.message);
        return;
      }

      for (const entry of batch) {
        if (controller.signal.aborted) return;

        setProgress({ total, processed, succeeded, currentName: entry.file.name });
        const formData = new FormData();
        formData.append("image", entry.file);

        try {
          // A meglévő API egyetlen képet fogad, ezért megvárjuk
          // az egyes kérések végét. A WebP-konverzió a backend feladata.
          const { data } = await MyAxios.post(endpoint, formData, {
            headers: { "Content-Type": "multipart/form-data" },
            adminRequest: true,
            signal: controller.signal,
            timeout: 60000,
          });

          if (controller.signal.aborted) return;

          if (data?.image?.id == null || !data.image.image_path ||
              !Object.hasOwn(data, "cover_image")) {
            throw new Error("Érvénytelen API-válasz.");
          }

          onUploaded(data);
          succeeded++;

          // Csak a sikeresen visszaigazolt képet vesszük ki a sorból.
          setQueue((previous) => previous.filter((item) => item.id !== entry.id));
        } catch (error) {
          if (controller.signal.aborted) return;

          const details = uploadErrorDetails(error);
          rejected++;

          setQueue((previous) => previous.map((item) =>
            item.id === entry.id
              ? { ...item, message: details.message, uncertain: Boolean(details.uncertain) }
              : item
          ));

          if (details.stop) {
            stopMessage = details.message;
            break;
          }
        } finally {
          processed++;
          if (!controller.signal.aborted) {
            setProgress({ total, processed, succeeded, currentName: "" });
          }
        }
      }

      if (controller.signal.aborted) return;

      if (succeeded > 0) {
        setSuccess(`${succeeded} fénykép sikeresen feltöltve.`);
      }

      if (stopMessage) {
        const remaining = total - processed;
        setError(
          `A feltöltés megállt. ${stopMessage}` +
          (remaining > 0 ? ` A hátralévő ${remaining} kép még nem került elküldésre.` : "")
        );
      } else if (rejected > 0) {
        setError(`${rejected} kép feltöltése sikertelen. A jelzett képek a listában maradtak.`);
      }

    } finally {
      if (uploadController.current === controller) uploadController.current = null;
      if (!controller.signal.aborted) {
        setUploading(false);
        setProgress(null);
      }
    }
  }

/* =====================================
   Fénykép eltávolítása
   ===================================== */

async function handleRemove(photo) {
  if (busy) return;

  const message = photo.isCover
    ? "Biztosan törölni szeretnéd a borítóképet? Ha marad másik fénykép, automatikusan az lesz az új borító."
    : "Biztosan törölni szeretnéd ezt a fényképet?";

  if (!window.confirm(message)) {
    return;
  }

  setDeletingPath(photo.path);
  setRemoveStatus(null);

  try {

    await MyAxios.get("/sanctum/csrf-cookie", {
      timeout: 15000,
    });

    const { data } = await MyAxios.delete(
      `/api/cards/${
        encodeURIComponent(card.card_id)
      }/images`,
      {
        data: {
          image_path: photo.path,
        },
        adminRequest: true,
        timeout: 15000,
      }
    );

    if (
      !Array.isArray(data?.images) ||
      !Object.hasOwn(data, "cover_image")
    ) {
      throw new Error("Érvénytelen API-válasz.");
    }

    // Galéria frissítése

    onRemoved(data);

    setRemoveStatus({
      type: data.warning ? "warning" : "success",
      text: data.warning
        ? `A fénykép eltávolítva. ${data.warning}`
        : "A fénykép sikeresen eltávolítva.",
    });

  } catch (error) {

    let message;

    switch (error.response?.status) {

      case 401:
        message =
          "A munkameneted lejárt. Jelentkezz be újra.";
        break;

      case 403:
        message =
          "Nincs jogosultságod a fénykép törléséhez.";
        break;

      case 404:
        message =
          "A fénykép már nem található. Frissítsd az oldalt.";
        break;

      case 419:
        message =
          "A munkamenet ellenőrzése sikertelen.";
        break;

      default:
        message =
          "A törlés eredménye nem ellenőrizhető. Újabb próbálkozás előtt ellenőrizd a fényképeket.";

    }

    setRemoveStatus({
      type: "danger",
      text: message,
    });

  } finally {
    setDeletingPath(null);
  }
}

  /* =====================================
     Borítókép beállítása
     ===================================== */

  async function handleSetCover(photo) {
    if (busy || photo.isCover) return;

    if (typeof onCoverChanged !== "function") {
      setRemoveStatus({
        type: "danger",
        text: "Hiányzik az onCoverChanged visszahívás az AdminEditCardPage komponensből.",
      });
      return;
    }

    setSettingCoverPath(photo.path);
    setRemoveStatus(null);
    setSuccess("");

    try {
      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      const { data } = await MyAxios.patch(
        `/api/cards/${encodeURIComponent(card.card_id)}/images/cover`,
        { image_path: photo.path },
        {
          adminRequest: true,
          timeout: 15000,
        }
      );

      if (
        !Array.isArray(data?.images) ||
        data.cover_image !== photo.path
      ) {
        throw new Error("Érvénytelen borítókép-válasz.");
      }

      onCoverChanged(data);

      setRemoveStatus({
        type: "success",
        text: "A borítókép sikeresen beállítva.",
      });
    } catch (error) {
      let message;

      switch (error.response?.status) {
        case 401:
          message = "A munkameneted lejárt. Jelentkezz be újra.";
          break;
        case 403:
          message = "Nincs jogosultságod a borítókép módosításához.";
          break;
        case 404:
          message = "A fénykép vagy a borítóváltó végpont nem található.";
          break;
        case 419:
          message = "A munkamenet ellenőrzése sikertelen.";
          break;
        case 422:
          message =
            error.response.data?.errors?.image_path?.[0] ||
            error.response.data?.message ||
            "A fénykép nem állítható be borítóként.";
          break;
        default:
          message = "A borítóváltás eredménye nem ellenőrizhető. Frissítsd az oldalt.";
      }

      setRemoveStatus({
        type: "danger",
        text: message,
      });
    } finally {
      setSettingCoverPath(null);
    }
  }

  /* =====================================
     Megjelenítés
     ===================================== */

  return (
    <section className="admin-card-images">

      <h2>Fényképek kezelése</h2>

      <p className="admin-photo-description">
        A kártyapaklihoz tartozó fényképek feltöltése
        és megtekintése.
      </p>

      <form
        className="admin-photo-upload"
        onSubmit={handleUpload}
      >

        <h3>Új fényképek hozzáadása</h3>

        <p>JPG, PNG, WEBP – maximum 8 MB képenként.</p>

        <label htmlFor="admin-photo-input">
          Fényképek kiválasztása
        </label>

        <input
          ref={inputRef}
          id="admin-photo-input"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={handleFileChange}
          disabled={busy}
        />

        {queue.length > 0 && (
          <div className="admin-upload-queue">
            <div className="admin-upload-queue-header">
              <strong>{queue.length} feltöltésre váró fénykép</strong>
              <button
                type="button"
                className="admin-form-cancel"
                onClick={clearSelection}
                disabled={busy}
              >
                Kijelölés törlése
              </button>
            </div>

            <ul className="admin-upload-queue-list">
              {queue.map((entry) => (
                <QueuedPhoto
                  key={entry.id}
                  entry={entry}
                  busy={busy}
                  onRemove={removeSelection}
                />
              ))}
            </ul>
          </div>
        )}

        {uploading && progress && (
          <div className="admin-upload-progress">
            <p role="status" aria-live="polite">
              {progress.processed} / {progress.total} feldolgozva
              · {progress.succeeded} sikeres
            </p>
            <progress
              max={progress.total}
              value={progress.processed}
              aria-label="Fényképek feltöltési folyamata"
            />
            {progress.currentName && (
              <p>Feltöltés: {progress.currentName}</p>
            )}
          </div>
        )}

        {error && (
          <div className="admin-form-error admin-upload-message" role="alert">
            {error}
          </div>
        )}

        {hasUncertainUpload && (
          <div className="alert alert-warning" role="alert">
            Egy kép feltöltése nem ellenőrizhető. Ellenőrizd a galériát
            oldalfrissítés után, vagy vedd ki az érintett képet a listából,
            mielőtt folytatnád a többi kép feltöltését.
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-collection admin-photo-upload-button"
          disabled={!queue.length || busy || hasUncertainUpload}
        >
          {uploading && (
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
          )}

          {uploading
            ? "Feltöltés folyamatban..."
            : queue.length
              ? `${queue.length} kép feltöltése`
              : "Fényképek feltöltése"}
        </button>

      </form>

      <h3 className="admin-photo-gallery-title">
        Meglévő fényképek ({photos.length})
      </h3>

      {photos.length > 0 && (
        <p className="admin-photo-selection-help">
          Kattints a borítóképként használni kívánt fényképre.
          A képmódosítások azonnal mentődnek.
        </p>
      )}
      {removeStatus && (
  <div
    className={`alert alert-${removeStatus.type}`}
    role={
      removeStatus.type === "success"
        ? "status"
        : "alert"
    }
  >
    {removeStatus.text}
  </div>
)}

      {photos.length === 0 ? (

        <div className="admin-photo-empty">

          <span aria-hidden="true">♠</span>

          <p>Ehhez a paklihoz még nincs fénykép.</p>

        </div>

      ) : (

        <div className="admin-photo-grid">

          {photos.map((photo, index) => (
            <PhotoThumbnail
              key={photo.path}
              photo={photo}
              index={index}
              onRemove={handleRemove}
              onSetCover={handleSetCover}
              busy={busy}
              removing={deletingPath === photo.path}
              settingCover={settingCoverPath === photo.path}
            />
          ))}

        </div>

      )}

    </section>
  );
}

export default AdminCardImages;
